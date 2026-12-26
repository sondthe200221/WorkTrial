// Set WORKTRIAL_TEST_DATABASE_URL for a fresh PostgreSQL schema, otherwise test the JSON demo.
import {Agent,request} from 'node:http';
import {tmpdir,cpus,totalmem} from 'node:os';
import {once} from 'node:events';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {join,resolve,dirname,basename} from 'node:path';
import {randomBytes} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {createWorkTrialServer,renderPage} from '../server.mjs';
import {createPlatform,createPostgresPlatform} from '../platform.mjs';

const keys=['da','de','ds','profile'];
const originals=new Map();
const [example]=JSON.parse(await readFile(new URL('./da.json',import.meta.url)));
const people=Array.from({length:100},(_,i)=>({
  username:'student'+i,password:randomBytes(18).toString('hex'),version:0,data:null
}));
const parent=resolve(tmpdir());
const root=await mkdtemp(join(parent,'worktrial-load-'));
const invite=randomBytes(12).toString('hex');
let server,origin,measure,platform,admin,created=false;
const schema='wt_load_'+randomBytes(12).toString('hex');
const testUrl=process.env.WORKTRIAL_TEST_DATABASE_URL;
const socketsPerUser=Number(process.argv[2]||4);
assert.ok([2,4].includes(socketsPerUser),'Choose 2 or 4 TCP sockets per user');
const results=[];
const round=n=>Number(n.toFixed(2));
const percentile=(sorted,p)=>round(sorted[Math.ceil(sorted.length*p)-1]);

async function start(){
  for (const u of people)u.agent=new Agent({keepAlive:true,maxSockets:socketsPerUser,maxFreeSockets:socketsPerUser});
  if (testUrl) {
    const {default:pg}=await import('pg');
    const url=new URL(testUrl);
    url.searchParams.set('options','-c search_path='+schema);
    admin=new pg.Pool({connectionString:url.href,max:1,connectionTimeoutMillis:10000});
    await admin.query('CREATE SCHEMA '+schema);
    created=true;
    assert.equal((await admin.query('SELECT current_schema() AS name')).rows[0].name,schema);
    platform=await createPostgresPlatform({databaseUrl:url.href,invite});
    await platform.ready();
  } else platform=createPlatform({dataDir:root,invite});
  console.log(JSON.stringify({storage:platform.storage,restartBetweenRegisterAndLogin:false}));
  server=createWorkTrialServer({platform});
  server.listen({port:0,host:'127.0.0.1',backlog:2048});
  await once(server,'listening');
  origin='http://127.0.0.1:'+server.address().port;
}
async function stop(){
  for(const u of people)u.agent?.destroy();
  if(server?.listening)await new Promise(done=>server.close(done));
  await platform?.close();
  if(admin){
    try{if(created)await admin.query('DROP SCHEMA '+schema+' CASCADE')}
    finally{await admin.end()}
  }
}
async function phase(name,work){
  measure={n:0,rx:0,tx:0,delays:[],errors:0};
  const begin=performance.now();
  const outcomes=await Promise.allSettled(people.map(async u=>{
    const start=performance.now();
    await work(u);
    return performance.now()-start;
  }));
  const elapsed=performance.now()-begin;
  const failed=outcomes.filter(r=>r.status==='rejected');
  const times=outcomes.filter(r=>r.status==='fulfilled').map(r=>r.value).sort((a,b)=>a-b);
  const lat=measure.delays.sort((a,b)=>a-b);
  const record={name,users:times.length,req:measure.n,errors:measure.errors,seconds:round(elapsed/1000),
    rps:round(1000*measure.n/elapsed),rx:measure.rx,tx:measure.tx};
  if(times.length)Object.assign(record,{userP50:percentile(times,.5),userP95:percentile(times,.95),userMax:round(times.at(-1))});
  if(lat.length)Object.assign(record,{reqP50:percentile(lat,.5),reqP95:percentile(lat,.95),reqMax:round(lat.at(-1))});
  results.push(record);
  console.log(JSON.stringify(record));
  if(failed.length)throw Error(name+' failed for '+failed.length+' users. First cause: '+failed[0].reason.message);
}
async function send(u,route,body,asset){
  const m=measure,start=performance.now();
  const payload=body?Buffer.from(JSON.stringify(body)):null;
  const method=body?(route.includes('/state/')?'PUT':'POST'):'GET';
  const headers={'Accept-Encoding':'gzip',Origin:origin,'X-WorkTrial-User':u.username};
  if(u.cookie)headers.Cookie=u.cookie;
  if(payload){
    headers['Content-Type']='application/json';
    headers['Content-Length']=payload.length;
    m.tx+=payload.length;
  }
  m.n++;
  try{
    const res=await new Promise((done,fail)=>{
      const req=request(origin+route,{method,headers,agent:u.agent,signal:AbortSignal.timeout(22000)},done);
      req.on('error',fail);
      req.end(payload);
    });
    const chunks=[];
    for await(const part of res)chunks.push(part);
    const raw=Buffer.concat(chunks);
    m.rx+=raw.length;
    assert.equal(res.statusCode,200,method+' '+route+' HTTP '+res.statusCode);
    if(asset){
      assert.equal(res.headers['content-encoding'],'gzip');
      assert.ok(gunzipSync(raw).equals(originals.get(asset)),asset+' does not match source');
      return;
    }
    if(res.headers['set-cookie'])u.cookie=res.headers['set-cookie'][0].split(';')[0];
    return JSON.parse(raw);
  }catch(err){m.errors++;throw err}
  finally{m.delays.push(performance.now()-start)}
}
async function batch(items,work){
  const out=await Promise.allSettled(items.map(work));
  const error=out.find(o=>o.status==='rejected');
  if(error)throw error.reason;
}
async function authenticate(u,action){
  const {username,password}=u;
  const oldCookie=u.cookie;
  const result=await send(u,'/api/account/'+action,{username,password,invite});
  assert.equal(result.user,username);
  assert.ok(u.cookie);
  assert.notEqual(u.cookie,oldCookie);
}
async function reload(u){
  const who=await send(u,'/api/account/me');
  assert.equal(who.user,u.username);
  const queue=[...keys];
  await batch([0,1],async ()=>{
    while(queue.length){
      const key=queue.shift();
      const snapshot=await send(u,'/api/account/state/'+key);
      const expected=key==='da'?{version:u.version,data:u.data}:{version:0,data:null};
      assert.ok(JSON.stringify(snapshot)===JSON.stringify(expected),u.username+' mismatched state '+key);
    }
  });
}
async function write(u,submit){
  const values={...example.values,auditNote:example.values.auditNote+' · '+u.username+' · '+(u.version+1)};
  const proofs=[{query:example.query,columns:['week','orders'],rows:[[1,462],[2,537]]}];
  const asked=[0],reason='Đối soát theo tuần giao thành công, đã loại trừ giảm giá.';
  const history=submit?[{values,proofs,asked,reason,time:Date.now(),passed:4,count:4,impact:{ok:true,metric:'+8,84%'}}]:[];
  const blank={values:{},proofs:[],asked:[],history:[]};
  const data={last:0,work:[{query:example.query,values,proofs,asked,reason,history},blank,blank]};
  const saved=await send(u,'/api/account/state/da',{version:u.version,data});
  assert.equal(saved.version,u.version+1);
  u.version=saved.version;u.data=data;
}
try{
  console.log(JSON.stringify({socketsPerUser,node:process.version,os:process.platform,cpu:cpus()[0]?.model,threads:cpus().length,
    ramGiB:round(totalmem()/2**30),time:new Date().toISOString()}));
  await start();
  await phase('register',u=>authenticate(u,'register'));
  await phase('login',u=>authenticate(u,'login'));
  assert.equal(new Set(people.map(u=>u.cookie)).size,people.length);
  const index=await renderPage('lab.html');
  assert.ok(index.includes('WorkTrial') && index.includes('window.Progress') && index.includes('window.IMPACTS'));
  originals.set('index.html',index);
  assert.doesNotMatch(index.toString(),/<(?:script|link) [^>]*(?:src|href)="[\w./-]+\.(?:css|js)"/);
  originals.set('dist/sql-asm.js',await readFile(new URL('../dist/sql-asm.js',import.meta.url)));
  console.log(JSON.stringify({rawPageBytes:index.length,rawSqlBytes:originals.get('dist/sql-asm.js').length}));
  await phase('page',u=>send(u,'/',undefined,'index.html'));
  await phase('load',reload);
  await phase('sql',u=>send(u,'/dist/sql-asm.js',undefined,'dist/sql-asm.js'));
  await phase('draft',async u=>{for(let i=0;i<5;i++)await write(u,false)});
  if(process.argv.includes('--minute')){
    await phase('active60',async u=>{
      const start=performance.now();
      for(let i=0;i<30;i++){
        await new Promise(done=>setTimeout(done,Math.max(0,start+2000*(i+1)-performance.now())));
        await write(u,false);
        const read=await send(u,'/api/account/state/da');
        assert.deepEqual(read,{version:u.version,data:u.data});
      }
    });
  }
  await phase('submit',u=>write(u,true));
  await phase('verify',reload);
  console.log(JSON.stringify({totalRequests:results.reduce((n,r)=>n+r.req,0),verified:people.length,errors:results.reduce((n,r)=>n+r.errors,0)}));
}finally{
  await stop();
  assert.equal(dirname(root),parent);
  assert.match(basename(root),/^worktrial-load-[A-Za-z0-9]+$/);
  await rm(root,{recursive:true,force:true,maxRetries:3});
}
