// Offline fixtures only. No user sessions or running AI server required.
import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {get} from 'node:http';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {setTimeout as delay} from 'node:timers/promises';
import fc from 'fast-check';
import WT from '../engine.js';
import {acceptsGzip,createWorkTrialServer,renderPage,validateReply} from '../server.mjs';

const seed=Number(process.env.WT_CORE_SEED||150314);
const params=numRuns=>({seed,numRuns});
const variation=fc.record({
  form:fc.constantFrom('NFC','NFD','plain'),upper:fc.boolean(),
  gap:fc.constantFrom(' ', '  ', '\t','\n', ', ', ' — ', '...'),
  end:fc.constantFrom('?','!', ' ?!','…','')
});
function rephrase(text,{form,upper,gap,end}){
  const accents=form==='plain'?text.normalize('NFD').replace(/\p{M}/gu,'').replace(/[đĐ]/gu,'d'):text.normalize(form);
  return ' '+(upper?accents.toUpperCase():accents.toLowerCase()).replace(/\s+/gu,gap)+end+' ';
}

for(const [id,task,phrase,expected] of [
  ['P01',1,'Đơn nào đã quá hạn',/14:00/],
  ['P02',5,'Đo thời gian chờ ra sao',/trừ giờ hẹn/],
  ['P03a',3,'Bưu kiện tới đúng phút đã hứa có bị coi là vi phạm cam kết không',/giao sau giờ hẹn/],
  ['P03b',3,'Đơn chưa giao có tính không',/Chỉ xét trạng thái/]
]){
  test(id+' · '+phrase,()=>{
    fc.assert(fc.property(variation,style=>{
      const query=rephrase(phrase,style);
      assert.match(WT.ask(task,'ops',query)?.a,expected);
      for(const role of ['care','lead','unknown']){
        const answer=WT.ask(task,role,query);
        if(answer)assert.ok(WT.prompts(task,role).some(p=>p.q===answer.q&&p.a===answer.a));
        if(role==='unknown')assert.equal(answer,null);
      }
    }),params(100));
  });
}

async function serve(t,opts={}){
  const server=createWorkTrialServer(opts);
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(()=>new Promise(done=>{server.close(done);server.closeAllConnections()}));
  return 'http://127.0.0.1:'+server.address().port;
}

test('P14 · gzip negotiation honors q=0, case, weights and token boundaries',()=>{
  for(const token of ['','gzip;q=0','gzip; q=0.000','gzip;q=0.0, br','identity','gzip2','xgzip','x-gzip-test']){
    assert.equal(acceptsGzip(token),false,token);
  }
  fc.assert(fc.property(
    fc.constantFrom('gzip','GZip','GZIP'),fc.integer({min:0,max:1000}),
    fc.constantFrom(0,1,2,3),fc.constantFrom('',' ','  ','\t'),(gzip,n,places,s)=>{
      const weight=(n/1000).toFixed(places);
      const header='br,'+s+gzip+s+';'+s+'q='+weight+s+', identity';
      assert.equal(acceptsGzip(header),Number(weight)>0,header);
    }),params(200));
});

const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8');
function rawGet(url,encoding){
  // fetch transparently inflates gzip, making wire errors hard to diagnose.
  return new Promise((resolve,reject)=>{
    get(url,{headers:{'Accept-Encoding':encoding}},res=>{
      const chunks=[];
      res.on('data',c=>chunks.push(c));
      res.on('error',reject);
      res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}));
    }).on('error',reject);
  });
}
test('P14 · inlined pages include every original script in order and preserve bytes on the wire',async t=>{
  const origin=await serve(t);
  const pages=new Map();
  for(const name of ['lab.html','index.html','operations.html']){
    const template=await read(name);
    const page=await renderPage(name);
    const html=page.toString('utf8');
    assert.doesNotMatch(html,/<script\b[^>]*\bsrc=|<link rel="stylesheet"/i);
    const css=template.match(/<link rel="stylesheet" href="([^"]+)"/)[1];
    assert.ok(html.includes('<style>'+await read(css)+'</style>'));
    let pos=0;
    for(const [,file] of template.matchAll(/<script [^>]*src="([^"]+)"/g)){
      const script='<script>'+(await read(file)).replace(/<\/script/gi,'<\\/script')+'</script>';
      const start=html.indexOf(script,pos);
      assert.ok(start>=pos,file+' missing or out of order');
      pos=start+script.length;
    }
    assert.ok(pos);
    pages.set('/'+name,page);
  }
  pages.set('/',pages.get('/lab.html'));
  const check=async(path,encoding,zipped)=>{
    const {status,headers,body}=await rawGet(origin+path,encoding);
    assert.equal(status,200);
    assert.equal(headers.vary,'Accept-Encoding');
    assert.equal(headers['content-encoding'],zipped?'gzip':undefined);
    assert.ok((zipped?gunzipSync(body):body).equals(pages.get(path.split('?')[0])),path);
  };
  for(const path of pages.keys()){
    await check(path,'br, gzip;q=0',false);
    await check(path,'gzip',true);
  }
  await fc.assert(fc.asyncProperty(fc.constantFrom(...pages.keys()),fc.boolean(),fc.nat(999),async(path,zipped,v)=>{
    await check(path+'?v='+v,zipped?'identity, GZIP;q=0.001':'br, gzip;q=0.00',zipped);
  }),params(12));
});

const require=createRequire(import.meta.url);
const contacts=[];
for(const key of ['da','de','ds']){
  for(const [n,stage] of require('../roles/'+key+'.js')[key].stages.entries()){
    for(const [index,c] of stage.contacts.entries()){
      contacts.push({task:key+(n+1),role:String(index),c,docs:stage.docs});
    }
  }
}
const fakeReply='event_min là lúc kho nhận tin... <test>';
const badSource=fc.oneof(fc.integer({max:0}),fc.integer({min:10}),fc.constantFrom('1',1.5,null,false,true,{},[]));
test('P15 · prose supplied by a model cannot overwrite the selected evidence',()=>{
  const sources=[
    {title:'Minh',body:'Câu hỏi và phản hồi',answer:'event_min là lúc xảy ra sự kiện.'},
    {title:'Tài liệu',body:'loaded_min là lúc kho nhận tin.'}
  ];
  fc.assert(fc.property(fc.constantFrom(1,2),fc.jsonValue(),badSource,(source,reply,invalid)=>{
    const doc=sources[source-1];
    assert.deepEqual(validateReply({source,reply},sources),{
      reply:doc.answer??doc.body,source:doc.title,confirmed:source===1
    });
    assert.equal(validateReply({source:invalid,reply},sources),null);
  }),params(120));
  for(const content of [null,undefined,{},'','  ','a'.repeat(901)]){
    assert.equal(validateReply({source:1,reply:fakeReply},[{title:'test',body:content}]),null);
  }
});
async function dialogue(t,handler,timeoutMs=5000){
  const tutor=Object.assign(()=>{},{provider:'qwen4',dialogue:handler});
  const origin=await serve(t,{tutor,prompts:()=>[],timeoutMs});
  return async({task,role,c},overrides={})=>{
    const response=await fetch(origin+'/api/dialogue',{
      method:'POST',headers:{origin,'content-type':'application/json'},
      body:JSON.stringify({task,role,message:c.question,session:'fixture-only',history:[],...overrides}),
      signal:AbortSignal.timeout(4000)
    });
    return [response.status,await response.json()];
  };
}
test('P15 · each Data contact can only cite its own reply or current stage documents',async t=>{
  let submitted,chosen;
  const post=await dialogue(t,data=>{
    submitted=data;
    return {source:chosen,reply:fakeReply};
  });
  const check=async(row,source,history)=>{
    const {c,docs}=row;
    const other=contacts.find(x=>x.task===row.task&&x.role!==row.role);
    chosen=source;
    submitted=null;
    const result=await post(row,{message:other.c.question,history});
    // Even if the model chooses the contact when it should abstain, the other
    // contact's reply must never be present among the selectable sources.
    assert.equal(submitted.name,c.name);
    assert.equal(submitted.message,other.c.question);
    assert.deepEqual(submitted.history,history);
    const [first,...rest]=submitted.sources;
    assert.equal(first.title,c.name);
    assert.ok(first.body.includes(c.answer));
    assert.deepEqual(rest,docs);
    const doc=docs[source-2];
    assert.deepEqual(result,[200,{reply:doc?doc.body:c.answer,source:doc?doc.title:c.name,confirmed:source===1,provider:'qwen4'}]);
  };
  for(const row of contacts){
    await check(row,1,[]);
    await check(row,row.docs.length+1,['A','B','C'.repeat(512)]);
  }
  await fc.assert(fc.asyncProperty(fc.constantFrom(...contacts),fc.nat(100),fc.array(fc.string({maxLength:40}),{maxLength:3}),
    (row,n,history)=>check(row,1+n%(row.docs.length+1),history.map(s=>'Q '+s))),params(40));
});
test('P15 · invalid history and contact are blocked before inference, invalid citations abstain',async t=>{
  let calls=0,source;
  const post=await dialogue(t,()=>{calls++;return {source,reply:fakeReply}});
  const invalid=fc.oneof(
    fc.record({role:fc.constantFrom(0,'00','01','2','3','-1','ops','0.0',null)}),
    fc.record({history:fc.oneof(fc.constantFrom(null,'',{},[null],['  '],[0],['a'.repeat(513)]),
      fc.array(fc.constant('Q'),{minLength:4,maxLength:10}))}),
    fc.record({task:fc.constantFrom('ds0','ds4','da01','da',2,'ops')})
  );
  await fc.assert(fc.asyncProperty(fc.constantFrom(...contacts),invalid,badSource,async(row,patch,id)=>{
    const before=calls;
    assert.deepEqual(await post(row,patch),[400,{error:'invalid_request'}]);
    assert.equal(calls,before);
    source=id;
    assert.deepEqual(await post(row),[422,{error:'no_match'}]);
    assert.equal(calls,before+1);
  }),params(48));
});
test('P15 · expired inference cannot commit a reply, and the next turn recovers',async t=>{
  let mode,wait;
  const post=await dialogue(t,async(_,signal)=>{
    const operation=mode;
    if(operation==='hung')return new Promise(()=>{});
    if(operation==='late')await delay(wait);
    if(operation==='cooperative')await delay(wait,null,{signal});
    if(operation==='error')throw Error('fixture confidential details');
    return {source:1,reply:fakeReply};
  },15);
  const check=async(row,scenario,ms)=>{
    mode=scenario;
    wait=ms;
    assert.deepEqual(await post(row),mode==='error'?[502,{error:'provider_unavailable'}]:[504,{error:'timeout'}]);
    mode='ready';
    assert.equal((await post(row))[0],200);
  };
  for(const scenario of ['cooperative','error','late','hung'])await check(contacts[0],scenario,75);
  await fc.assert(fc.asyncProperty(fc.constantFrom(...contacts),
    fc.constantFrom('late','cooperative','error','hung'),fc.integer({min:50,max:90}),check),params(12));
});
