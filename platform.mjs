// Account service for a single WorkTrial process. The HTTP server validates
// Host and same-origin requests before routing /api/account/* here.
import {randomBytes, scrypt, timingSafeEqual, createHash} from 'node:crypto';
import {mkdir, open, readFile, rename, unlink} from 'node:fs/promises';
import {resolve, join} from 'node:path';
import {homedir} from 'node:os';
import {promisify} from 'node:util';
import {openDatabase,postgresStore} from './database.mjs';

const derive = promisify(scrypt);
const kdf = {N:32768, r:8, p:3, maxmem:64 * 1024 * 1024};
const stateLimit = 1024 * 1024;
const ttl = 8 * 3600;
const digest = s => createHash('sha256').update(s).digest();
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const pending = new Map();

class Failure extends Error {
  constructor(status, code) { super(code); this.status = status; }
}

// Serialize the read/check/write sequence only for requests to the same file.
async function exclusively(path, action) {
  const previous = pending.get(path);
  let release;
  const gate = new Promise(done => { release = done; });
  pending.set(path,gate);
  try {
    await previous;
    return await action();
  } finally {
    if (pending.get(path) === gate) pending.delete(path);
    release();
  }
}

async function read(path) {
  try { return JSON.parse(await readFile(path,'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

async function write(path, text) {
  const tmp = path + '.' + randomBytes(12).toString('hex') + '.tmp';
  const fd = await open(tmp,'wx',0o600);
  try {
    try { await fd.writeFile(text,'utf8'); await fd.sync(); }
    finally { await fd.close(); }
    await rename(tmp,path);
  } catch (error) {
    await unlink(tmp).catch(() => {});
    throw error;
  }
}

async function jsonBody(req,limit) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || ''))
    throw new Failure(415,'json_required');
  if (+req.headers['content-length'] > limit) throw new Failure(413,'too_large');
  const pieces = [];
  let bytes = 0;
  for await (const chunk of req.iterator({destroyOnReturn:false})) {
    bytes += chunk.length;
    if (bytes > limit) throw new Failure(413,'too_large');
    pieces.push(chunk);
  }
  try {
    const parsed = JSON.parse(Buffer.concat(pieces).toString('utf8'));
    if (record(parsed)) return parsed;
  } catch {}
  throw new Failure(400,'invalid_input');
}

// Treat drafts as opaque, locally graded data. Bound nesting before re-encoding.
function safeTree(value, depth=0) {
  if (depth > 32) return false;
  if (Array.isArray(value)) return value.every(v => safeTree(v, depth+1));
  if (record(value)) {
    for (const key of Object.keys(value)) {
      if (['constructor','__proto__','prototype'].includes(key) || !safeTree(value[key], depth+1)) return false;
    }
  }
  return typeof value !== 'number' || Number.isFinite(value);
}

// Keep large bodies outside application memory until a worker is available.
function limit(concurrency,backlog) {
  let active = 0;
  const queue = [];
  return async action => {
    if (queue.length >= backlog) throw new Failure(503,'busy');
    if (active < concurrency) active++;
    else await new Promise(done => queue.push(done));
    try { return await action(); }
    finally { if (queue.length) queue.shift()(); else active--; }
  };
}

function guardAuth() {
  const windows = new Map();
  const calculate = limit(4,128);
  function count(key, limit) {
    const now = Date.now();
    let counter = windows.get(key);
    if (!counter || counter.until <= now) {
      if (windows.size >= 8192) {
        for (const [k,v] of windows) if (v.until <= now) windows.delete(k);
        if (windows.size >= 8192) throw new Failure(503,'busy');
      }
      counter = {count:0,until:now+60000};
      windows.set(key,counter);
    }
    if (++counter.count > limit) throw new Failure(429,'rate_limited');
    return counter;
  }
  return {
    count,
    hash: (password,salt) => calculate(()=>derive(password,salt,32,kdf))
  };
}

function legacyStore(root) {
  const accountPath = name => join(root,'user-'+name+'.json');
  const statePath = (name,task) => join(root,'state-'+name+'.'+task+'.json');
  return {
    close(){},
    getAccount(name){ return read(accountPath(name)); },
    async replacePassword(name,oldHash,salt,hash){
      const file=accountPath(name);
      return exclusively(file,async()=>{
        if((await read(file))?.hash!==oldHash)return false;
        await write(file,JSON.stringify({salt,hash}));
        return true;
      });
    },
    async createAccount(name,salt,hash){
      await mkdir(root,{recursive:true,mode:0o700});
      const file = accountPath(name);
      return exclusively(file,async () => {
        if (await read(file)) return false;
        await write(file,JSON.stringify({salt,hash}));
        return true;
      });
    },
    getState(name,task){ return read(statePath(name,task)); },
    saveState(name,task,version,json,checkSession){
      const file = statePath(name,task);
      return exclusively(file,async () => {
        const current = await read(file);
        checkSession();
        if ((current?.version ?? 0) !== version) return false;
        await write(file,'{"version":'+(version+1)+',"data":'+json+'}');
        return true;
      });
    }
  };
}

// File-backed local demo. Shared classes use createPostgresPlatform.
export function createPlatform({dataDir=process.env.WORKTRIAL_DATA_DIR || join(homedir(),'.worktrial','classroom'), ...opts}={}) {
  return createHandler(legacyStore(resolve(dataDir)), 'json', opts);
}

export async function createPostgresPlatform({databaseUrl=process.env.WORKTRIAL_DATABASE_URL, ...opts}={}) {
  const pool = await openDatabase(databaseUrl);
  const store = postgresStore(pool);
  try {
    const handle = createHandler(store,'postgres',opts);
    handle.ready = async () => { await pool.query('SELECT 1'); };
    return handle;
  }
  catch (error) { await store.close(); throw error; }
}

function createHandler(store,storage,{
  secure = false,
  invite = process.env.WORKTRIAL_INVITE || ''
}={}) {
  const sessions = new Map();
  const auth = guardAuth();
  const readState = limit(64,2048);
  const writeState = limit(32,512);
  const cookieName = secure ? '__Host-wt_sid' : 'wt_sid';
  const dummySalt = randomBytes(16);
  if (typeof invite !== 'string' || invite.length > 256) throw new Error('Invalid WORKTRIAL_INVITE');
  handle.storage = storage;
  handle.close = () => {sessions.clear();return store.close()};

  function sessionId(req) {
    const pair = (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='));
    const sid = pair?.slice(cookieName.length+1);
    const session = sessions.get(sid);
    if (session && session.expires <= Date.now()) sessions.delete(sid);
    return sid;
  }
  handle.authenticated = req => sessions.has(sessionId(req));
  return handle;

  async function handle(req,res) {
    res.setHeader('Cache-Control','no-store');
    const route = req.url.split('?')[0];
    const send = (status,body) => {
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(body));
    };
    const cookie = (value,seconds) => res.setHeader('Set-Cookie',
      cookieName + '=' + value + '; HttpOnly; Path=/; SameSite=Strict; Max-Age=' + seconds + (secure?'; Secure':''));
    const sid = sessionId(req);
    const user = sessions.get(sid)?.user || null;
    const expected = req.headers['x-worktrial-user'];
    try {
      if (req.method !== 'GET' && !req.headers.origin) throw new Failure(403,'origin_required');
      if (route === '/api/account/me' && req.method === 'GET') return send(200,{user});
      if (route === '/api/account/logout' && req.method === 'POST') {
        if (expected && expected !== user) throw new Failure(401,'unauthorized');
        req.resume();
        sessions.delete(sid);
        cookie('',0);
        return send(200,{});
      }
      if(route==='/api/account/team'){
        if(!user||expected!==user)throw new Failure(401,'unauthorized');
        const active=()=>{if(sessions.get(sessionId(req))?.user!==user)throw new Failure(401,'unauthorized')};
        if(req.method==='GET'){
          const inbox=await store.getState(user,'inbox');
          active();return send(200,{items:inbox?.data?.items||[]})
        }
        if(req.method!=='POST')throw new Failure(405,'method_not_allowed');
        auth.count('team:'+user,15);
        const {to,task,stage,content,reply,remove}=await jsonBody(req,40000);
        const recipient=remove?user:to;
        if(!remove){
          if(typeof to!=='string'||!/^[a-z0-9_-]{3,32}$/.test(to)||to===user||
            !['da','de','ds'].includes(task)||![0,1,2].includes(stage)||typeof content!=='string'||!content.trim()||Buffer.byteLength(content)>32000)
            throw new Failure(400,'invalid_input');
          if(!await store.getAccount(to))throw new Failure(404,'recipient_unknown');
        }
        for(let attempt=0;attempt<6;attempt++){
          const current=await store.getState(recipient,'inbox'),items=current?.data?.items||[];
          if(remove){
            const idx=items.findIndex(x=>x.id===remove);if(idx<0)throw new Failure(404,'not_found');
            items.splice(idx,1);
          }else{
            if(items.length>=25)throw new Failure(409,'inbox_full');
            items.unshift({id:randomBytes(12).toString('hex'),from:user,task,stage,content,reply:reply===true,time:Date.now()})
          }
          const encoded=JSON.stringify({items});
          if(Buffer.byteLength(encoded)>stateLimit)throw new Failure(409,'inbox_full');
          active();
          if(await store.saveState(recipient,'inbox',current?.version||0,encoded,active))return send(200,{ok:true});
        }
        throw new Failure(409,'conflict')
      }
      const registering = route === '/api/account/register';
      const changing=route==='/api/account/password';
      if ((registering || changing || route === '/api/account/login') && req.method === 'POST') {
        // A single classroom can register and then sign in behind the same IP.
        // Keep the existing shared per-account limit on unsuccessful attempts.
        auth.count((registering?'register:':'login:')+req.socket.remoteAddress,120);
        const {username,password,invite:submitted,newPassword} = await jsonBody(req,4096);
        if(changing){
          if(!user||user!==expected||username!==user)throw new Failure(401,'unauthorized');
          if(typeof newPassword!=='string'||newPassword.length<10||newPassword.length>128||!newPassword.trim()||newPassword===password)throw new Failure(400,'invalid_input');
        }
        if (typeof username !== 'string' || !/^[a-zA-Z0-9_-]{3,32}$/.test(username) ||
            typeof password !== 'string' || password.length<10 || password.length>128 || !password.trim())
          throw new Failure(400,'invalid_input');
        if (registering && invite && (typeof submitted !== 'string' || !timingSafeEqual(digest(invite),digest(submitted))))
          throw new Failure(403,'invite_required');
        const name = username.toLowerCase();
        const attempts = auth.count('account:'+name,10);
        const account = await store.getAccount(name);
        if (registering && account) throw new Failure(409,'username_taken');
        const salt = registering ? randomBytes(16) : account ? Buffer.from(account.salt,'hex') : dummySalt;
        const hash = await auth.hash(password,salt);
        if (registering) {
          if (!await store.createAccount(name,salt.toString('hex'),hash.toString('hex')))
            throw new Failure(409,'username_taken');
        } else if (!account || !timingSafeEqual(hash,Buffer.from(account.hash,'hex'))) {
          throw new Failure(401,'invalid_credentials');
        }
        if(changing){
          const fresh=randomBytes(16),next=await auth.hash(newPassword,fresh);
          if(sessions.get(sessionId(req))?.user!==user||!await store.replacePassword(name,account.hash,fresh.toString('hex'),next.toString('hex')))throw new Failure(401,'unauthorized');
          for(const [key,session] of sessions)if(session.user===user)sessions.delete(key);
        }else if(!registering&&(await store.getAccount(name))?.hash!==account.hash)throw new Failure(401,'invalid_credentials');
        attempts.count--;
        sessions.delete(sid);
        const now = Date.now();
        // All sessions have the same TTL, so insertion order is expiry order.
        for (const [token,s] of sessions) {
          if (sessions.size < 4096 && s.expires > now) break;
          sessions.delete(token);
        }
        const token = randomBytes(32).toString('hex');
        sessions.set(token,{user:name,expires:now+ttl*1000});
        cookie(token,ttl);
        return send(200,{user:name});
      }

      const statePath = /^\/api\/account\/state\/((?:analyst|ba|qa|marketing|operations)2?|da|de|ds|profile)$/.exec(route);
      if (!statePath) throw new Failure(404,'not_found');
      if (!user || expected !== user) throw new Failure(401,'unauthorized');
      const task = statePath[1];
      const checkSession = () => {
        if (sessions.get(sessionId(req))?.user !== user) throw new Failure(401,'unauthorized');
      };
      if (req.method === 'GET') return await readState(async () => {
        checkSession();
        const snapshot = await store.getState(user,task);
        // Login can expire or be revoked while the storage read is in flight.
        checkSession();
        return send(200,snapshot ?? {version:0,data:null});
      });
      if (req.method !== 'PUT') throw new Failure(405,'method_not_allowed');
      return await writeState(async () => {
        const {version,data} = await jsonBody(req,stateLimit+128);
        if (!Number.isSafeInteger(version) || version<0 || version>=Number.MAX_SAFE_INTEGER ||
            (data !== null && !record(data)) || !safeTree(data)) throw new Failure(400,'invalid_state');
        const encoded = JSON.stringify(data);
        if (Buffer.byteLength(encoded)>stateLimit) throw new Failure(413,'too_large');
        checkSession();
        if (!await store.saveState(user,task,version,encoded,checkSession))
          throw new Failure(409,'conflict');
        return send(200,{version:version+1});
      });
    } catch (error) {
      req.resume();
      if (res.headersSent || res.destroyed) return;
      if (error instanceof Failure) {
        if(error.status===429) res.setHeader('Retry-After','60');
        return send(error.status,{error:error.message});
      }
      return send(500,{error:'storage_error'});
    }
  }
}
