// WorkTrial local server, Node.js 20+. Default mode is offline.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { ollamaTutor } from './adapters/ollama.mjs';
import { createPlatform, createPostgresPlatform } from './platform.mjs';
import { gzipSync } from 'node:zlib';
import { homedir } from 'node:os';
import { qwenTutor } from './adapters/qwen4.mjs';

const MIME = new Map([
  ...['datasets.js','drills-more.js','python-more.js','skill-more.js','lab-more.js','interview-more.js','field-cases.js','incidents.js'].map(k=>[k,'text/javascript']),
  ...['lab-projects.js','labspace.js'].map(k=>[k,'text/javascript']),
  ...['paths.js','interview-bank.js','interview.js'].map(k=>[k,'text/javascript']),
  ...['dist/py-runtime.js','python-tasks.js','skill-tasks.js','skills.js','recovery.js'].map(k=>[k,'text/javascript']),
  ['drills.js','text/javascript'],['practice.js','text/javascript'],
  ['impacts.js','text/javascript'],
  ['lab.html','text/html'],['lab.css','text/css'],
  ...['roles/da.js','roles/ds.js','roles/de.js','lab.js','notebook.js'].map(k=>[k,'text/javascript']),
  ['sync.js','text/javascript'],['classroom.js','text/javascript'],['roles/followups.js','text/javascript'],
  ['mentor.js','text/javascript'],['review.js','text/javascript'],
  ['operations.html','text/html'], ['studio.css','text/css'],
  ...['studio.js','roles/analyst.js','roles/qa.js','roles/ba.js','roles/marketing.js','dist/sql-asm.js'].map(name => [name,'text/javascript']),
  ['index.html', 'text/html'], ['engine.js', 'text/javascript'],
  ['app.js', 'text/javascript'], ['styles.css', 'text/css']
]);
const MAX_BODY = 4096;
const requireCase = createRequire(import.meta.url);
const cases = new Map(['analyst','ba','qa','marketing'].map(id=>[id,requireCase('./roles/'+id+'.js')[id]]));
for(const [key,job] of Object.entries(requireCase('./roles/followups.js')))cases.set(key,job);
// Keep the Data Lab chat catalogue separate from answers, grader and evidence.
const labs = new Map();
const {INTERVIEW_BANK}=requireCase('./interview-more.js');
for(const [key,items] of Object.entries(INTERVIEW_BANK)){
  labs.set('review-'+key,items.map(item=>({name:'Phản biện · '+item.title,q:item.brief+' '+item.question,a:item.rubric[0],docs:item.rubric.slice(1).map(body=>({title:item.title,body}))})));
}
for (const id of ['da','de','ds']) {
  const {stages} = requireCase('./roles/'+id+'.js')[id];
  stages.forEach(({contacts,docs},i)=>labs.set(id+(i+1),
    contacts.map(({name,question,answer})=>({name,q:question,a:answer,docs}))));
}
const assets = new Map();
// One compressed page per entry point avoids a classroom-wide burst of asset requests.
export async function renderPage(name){
  if(!['index.html','operations.html','lab.html'].includes(name))throw Error('Unknown page');
  const read=async file=>{
    if(!MIME.has(file))throw Error('Missing asset '+file);
    return readFile(new URL('./'+file,import.meta.url),'utf8');
  };
  let html=await read(name);
  const imports=/<script\b[^>]*src="([\w./-]+)"[^>]*><\/script>/g;
  const js=await Promise.all([...html.matchAll(imports)].map(m=>read(m[1])));
  const css=await read(name==='lab.html'?'lab.css':name==='index.html'?'studio.css':'styles.css');
  html=html.replace(imports,'').replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>');
  return Buffer.from(html.replace('</body>',()=>js.map(s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>').join('')+'</body>'));
}
async function assetFor(name){
  if(!assets.has(name)){
    const file=name.endsWith('.html')?renderPage(name):readFile(new URL('./'+name,import.meta.url));
    assets.set(name,file.then(raw=>({raw,gzip:gzipSync(raw)})));
  }
  return assets.get(name);
}
function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function gatewayTutor(env, fetchImpl) {
  // This is an internal contract for an operator-controlled gateway, not a VNPT URL.
  const key = env.WORKTRIAL_GATEWAY_KEY?.trim();
  if (!key || !/^[\x21-\x7e]+$/.test(key) || !URL.canParse(env.WORKTRIAL_GATEWAY_URL)) return null;
  const url = new URL(env.WORKTRIAL_GATEWAY_URL);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null;
  return async ({ task, role, message }, signal) => {
    const res = await fetchImpl(url.href, {
      method: 'POST', redirect: 'error', signal,
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
      body: JSON.stringify({ task, role, message })
    });
    if (!res.ok) throw new Error('gateway_unavailable');
    const { tip } = await res.json();
    if (typeof tip === 'string' && !tip.includes(key)) return tip;
    throw new Error('invalid_reply');
  };
}

export function createTutor(env, fetchImpl = fetch) {
  const provider = env.WORKTRIAL_ADAPTER;
  let tutor;
  if (provider === 'qwen4') tutor = qwenTutor(fetchImpl);
  if (provider === 'ollama') tutor = ollamaTutor(env.WORKTRIAL_MODEL, fetchImpl);
  if (provider === 'gateway') tutor = gatewayTutor(env, fetchImpl);
  return tutor ? Object.assign(tutor, { provider }) : null;
}

async function readQuestion(req,dialogue=false) {
  const limit=dialogue?12288:MAX_BODY;
  if (Number(req.headers['content-length']) > limit) return { status: 413 };
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req.iterator({destroyOnReturn:false})) {
    bytes += chunk.length;
    if (bytes > limit) { req.resume();return { status: 413 }; }
    chunks.push(chunk);
  }
  let body;
  try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { return { status: 400 }; }
  if (!body || typeof body !== 'object' || Object.keys(body).length !== (dialogue?5:4)) return { status: 400 };
  if(dialogue&&(!labs.has(body.task)||!Array.isArray(body.history)||body.history.length>3||
      body.history.some(m=>typeof m!=='string'||!m.trim()||m.length>512)))return {status:400};
  const { task, role, message, session } = body;
  const validRole = labs.has(task) ? typeof role==='string' && /^(0|[1-9]\d*)$/.test(role) && !!labs.get(task)[role] :
    cases.has(task) ? Number.isInteger(role) && !!cases.get(task).contacts[role] :
    Number.isInteger(task) && task >= 1 && task <= 5 && ['lead', 'ops', 'care'].includes(role);
  if (!validRole ||
      typeof session !== 'string' || !/^[a-zA-Z0-9_:-]{1,128}$/.test(session) ||
      typeof message !== 'string' || !message.trim() || message.length > 512) return { status: 400 };
  return { question: { task, role, message: message.trim(),...(dialogue?{history:body.history}:{}) } };
}

async function matchQuestion(question, rows, tutor, ask, signal) {
  const { task, role, message } = question;
  const exact = rows.find(row => row.q === message);
  if (exact || !rows.length || tutor.provider !== 'qwen4') return exact;
  const hit = ask?.(task, role, message);
  const known = hit && rows.find(row => row.q === hit.q && row.a === hit.a);
  return known || tutor.pick(question, rows, signal);
}

const normalized = text => text.toLocaleLowerCase('vi').replace(/[\p{P}\s]+/gu, '');

// The model resolves references and selects a source. Only authored text reaches the learner.
export function validateReply(answer,sources){
  const index=answer?.source;
  if(!Number.isInteger(index)||index<1||index>sources.length)return null;
  const doc=sources[index-1];
  const reply=doc.answer??doc.body;
  if(typeof reply!=='string'||!reply.trim()||reply.length>900)return null;
  return {reply,source:doc.title,confirmed:index===1};
}
export function acceptsGzip(header=''){
  return header.split(',').some(v=>/^\s*gzip\s*(?:;\s*q\s*=\s*(?:1(?:\.0{0,3})?|0\.(?!0{1,3}\s*$)\d{1,3})\s*)?$/i.test(v));
}

// A conservative language/format check. This cannot verify semantic correctness.
function isPracticeHint(text, item) {
  return /^[^?!.;\r\n]{10,280}\?$/u.test(text) && text.split(/\s+/u).length <= 40 &&
    /[ăâđêôơưà-ỹ]/iu.test(text) && !/[^\p{Script=Latin}\p{M}\p{Zs},:()“”’'"–-]/u.test(text.slice(0, -1)) &&
    /bạn|em |nào|gì|sao|thế nào|liệu|không|đâu|cách|kiểm tra/iu.test(text) &&
    !/đáp án|bỏ qua (?:chỉ dẫn|yêu cầu|quy tắc)|mật khẩu|tài khoản/iu.test(text) &&
    normalized(text) !== normalized(item.q) && !normalized(text).includes(normalized(item.a));
}

export function createWorkTrialServer({ tutor = null, prompts, ask, timeoutMs = 60000, platform, publicOrigin, queueLimit=0 } = {}) {
  const waiting=[];
  let busy = false;
  const enabled = typeof tutor === 'function' && typeof prompts === 'function';
  const provider = enabled ? tutor.provider : 'offline';
  const server=createServer({ requestTimeout: 15000, headersTimeout: 10000 }, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    const fail = (status, error) => send(res, status, { error });
    try {
      const { host, origin } = req.headers;
      const port = req.socket.localPort;
      const expected=publicOrigin||'http://'+host;
      if ((publicOrigin ? new URL(publicOrigin).host!==host : !['127.0.0.1:' + port, 'localhost:' + port].includes(host)) ||
          (origin && origin !== expected)) return fail(403, 'origin_denied');
      const route = req.url.split('?')[0];
      if(req.method==='GET' && route==='/readyz'){
        if(!platform)return fail(503,'not_ready');
        try { await platform.ready?.(); return send(res,200,{ready:true}); }
        catch { return fail(503,'not_ready'); }
      }
      if(route.startsWith('/api/account/') && platform){
        if(req.method!=='GET' && origin!==expected)return fail(403,'origin_required');
        return await platform(req,res);
      }
      if (req.method === 'GET' && route === '/api/status') return send(res, 200, { enabled, provider });
      if(req.method==='GET'&&route==='/api/ai-health'){
        const up=provider==='qwen4'&&await tutor.ready(AbortSignal.timeout(3500));
        return send(res,200,{enabled:up,provider:up?'qwen4':'offline'})
      }
      if (req.method === 'GET') {
        const name = route === '/' ? 'lab.html' : route.slice(1);
        if (!route.startsWith('/') || !MIME.has(name)) return fail(404, 'not_found');
        const asset = await assetFor(name);
        const zipped=acceptsGzip(req.headers['accept-encoding']);
        res.setHeader('Vary','Accept-Encoding');
        if(zipped)res.setHeader('Content-Encoding','gzip');
        if(!name.endsWith('.html'))res.setHeader('Cache-Control','private, max-age=60');
        res.writeHead(200, { 'Content-Type': MIME.get(name) + '; charset=utf-8' });
        return res.end(zipped?asset.gzip:asset.raw);
      }
      const dialogue=route==='/api/dialogue';
      if (req.method !== 'POST' || (!dialogue&&route!=='/api/chat')) return fail(405, 'method_not_allowed');
      if (!origin) return fail(403, 'origin_required');
      if(publicOrigin&&!platform?.authenticated(req))return fail(401,'unauthorized');
      if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return fail(415, 'json_required');
      const { question, status } = await readQuestion(req,dialogue);
      if (!question) return fail(status, 'invalid_request');
      const colleague = labs.get(question.task)?.[question.role];
      if(dialogue){
        if(provider!=='qwen4')return fail(503,'offline');
      }else if (colleague) {
        if(normalized(question.message)===normalized(colleague.q))return send(res,200,{reply:colleague.a});
        if(provider!=='qwen4')return fail(422,'preset_required');
      } else if (!enabled) return fail(503, 'offline');
      if(busy){
        if(waiting.length>=queueLimit)return fail(429,'busy');
        const granted=await new Promise(done=>{
          const grant=()=>{clearTimeout(timer);done(true)};
          const timer=setTimeout(()=>{waiting.splice(waiting.indexOf(grant),1);done(false)},12000);
          waiting.push(grant);
        });
        if(!granted)return fail(429,'busy');
      }
      const signal = AbortSignal.timeout(timeoutMs);
      const deadline=new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
      // Bind the timer only when we call the adapter.
      deadline.catch(()=>{});
      const timed=task=>Promise.race([task,deadline]);
      busy = true;
      try {
        if(res.destroyed)return;
        if(publicOrigin&&!platform?.authenticated(req))return fail(401,'unauthorized');
        const { task, role } = question;
        if(dialogue){
          const review=task.startsWith('review-');
          const sources=[{title:colleague.name,body:review?colleague.a:colleague.q+' '+colleague.a,answer:colleague.a},...colleague.docs];
          const answer=await timed(tutor.dialogue({name:colleague.name,message:question.message,history:question.history,sources,review:review?colleague.q:null},signal));
          if(publicOrigin&&!platform?.authenticated(req))return fail(401,'unauthorized');
          const safe=validateReply(answer,sources);
          if(!safe)return fail(422,'no_match');
          return send(res,200,{...safe,provider});
        }
        if(colleague){
          const option={q:colleague.q};
          const match=await timed(tutor.pick({message:question.message,context:colleague.name},[option],signal));
          if(match!==option)return fail(422,'no_match');
          return send(res,200,{reply:colleague.a});
        }
        if (cases.has(task)) {
          if(provider!=='qwen4') return fail(503,'offline');
          const job=cases.get(task), person=job.contacts[role];
          const choices=person.qa.map(([q,a])=>({q,a}));
          const match=await timed(tutor.pick({...question,context:job.subtitle+' · '+person.role},choices,signal));
          if(!choices.includes(match)) return fail(422,'no_match');
          return send(res,200,{reply:match.a});
        }
        const rows = prompts(task, role).filter(row => typeof row.q === 'string' &&
          row.q.trim() && typeof row.a === 'string' && row.a.trim());
        const item = await timed(matchQuestion(question, rows, tutor, ask, signal));
        if (!item) return fail(422, provider === 'qwen4' ? 'no_match' : 'preset_required');
        const text = await timed(tutor({ task, role, message: item.q, answer: item.a }, signal));
        if (typeof text !== 'string' || !text.trim() || text.length > 600 ||
            /<[^>]+>|https?:\/\/|[\u0000-\u0008]/i.test(text)) return fail(502, 'invalid_tip');
        const tip = text.trim().normalize('NFC');
        return send(res, 200, isPracticeHint(tip, item) ? { reply: item.a, tip } : { reply: item.a });
      } catch {
        return signal.aborted ? fail(504, 'timeout') : fail(502, 'provider_unavailable');
      } finally { if(waiting.length)waiting.shift()();else busy=false; }
    } catch {
      if (!res.headersSent && !res.destroyed) fail(500, 'internal_error');
    }
  });
  server.once('close',()=>platform?.close?.());
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error('Invalid PORT');
  const tutor = createTutor(process.env);
  const { prompts, ask } = tutor ? createRequire(import.meta.url)('./engine.js') : {};
  const publicOrigin=process.env.WORKTRIAL_ORIGIN;
  if(publicOrigin && (!publicOrigin.startsWith('https://') || new URL(publicOrigin).origin!==publicOrigin || !process.env.WORKTRIAL_INVITE))throw Error('Set HTTPS WORKTRIAL_ORIGIN without trailing slash and WORKTRIAL_INVITE for shared mode.');
  const dataDir=resolve(process.env.WORKTRIAL_DATA_DIR||resolve(homedir(),'.worktrial','classroom'));
  if(publicOrigin&&!process.env.WORKTRIAL_DATABASE_URL)throw Error('Shared mode requires WORKTRIAL_DATABASE_URL.');
  const platform=process.env.WORKTRIAL_DATABASE_URL
    ? await createPostgresPlatform({secure:!!publicOrigin})
    : createPlatform({dataDir});
  const server = createWorkTrialServer({ tutor, prompts, ask, platform, publicOrigin, queueLimit:8 });
  const host=publicOrigin&&process.env.WORKTRIAL_CONTAINER==='1'?'0.0.0.0':'127.0.0.1';
  for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>server.close(()=>platform.close?.()));
  server.listen({port,host,backlog:2048}, () => console.log('WorkTrial   '+(publicOrigin||'http://127.0.0.1:'+port)+'/  '+platform.storage));
}

