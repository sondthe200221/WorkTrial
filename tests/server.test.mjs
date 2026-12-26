import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { createTutor, createWorkTrialServer } from '../server.mjs';

const q = 'Cần gọi cho nhóm nào?';
const answer = 'Chỉ gọi nhóm đang chờ giao quá hẹn.';
const sample = { task: 1, role: 'lead', message: q, session: 'local-practice-456' };
const tips = 'Bạn sẽ lọc theo trạng thái nào?';
const gateway = {
  WORKTRIAL_ADAPTER: 'gateway', WORKTRIAL_GATEWAY_URL: 'https://test.invalid/tutor',
  WORKTRIAL_GATEWAY_KEY: 'example-only-secret'
};
const local = { WORKTRIAL_ADAPTER: 'ollama', WORKTRIAL_MODEL: 'qwen2.5:3b' };
const qwen = { WORKTRIAL_ADAPTER: 'qwen4' };
const completion = content => Response.json({ choices: [{ finish_reason: 'stop', message: { content } }] });

test('Data Lab supports preset questions offline, with a separate contact list per stage',async t=>{
  const {get,post}=await fixture(t,null);
  const require=createRequire(import.meta.url);
  const asset=await get('/impacts.js');
  assert.equal(asset.status,200);
  assert.match(asset.headers.get('content-type'),/^text\/javascript/);
  await asset.text();
  for(const key of ['da','de','ds']){
    const {stages}=require('../roles/'+key+'.js')[key];
    assert.equal(stages.length,3);
    for(const [i,s] of stages.entries()){
      const task=key+(i+1);
      for(const [index,c] of s.contacts.entries()){
        const role=String(index);
        const response=await post({...sample,task,role,message:c.question.toUpperCase()});
        assert.equal(response.status,200);
        assert.deepEqual(await response.json(),{reply:c.answer});
      }
      const wrong=await post({...sample,task,role:'0',message:s.contacts[1].question});
      assert.equal(wrong.status,422);
      assert.deepEqual(await wrong.json(),{error:'preset_required'});
      for(const role of [0,'00','-1','length',String(s.contacts.length)]){
        assert.equal((await post({...sample,task,role})).status,400);
      }
    }
  }
  for(const task of ['de0','de4','ds01','da']){
    assert.equal((await post({...sample,task,role:'0'})).status,400);
  }
});

test('Data Lab paraphrases send only the chosen contact and question to Qwen, never grading material',async t=>{
  const calls=[];
  const tutor=createTutor(qwen,async (_,options)=>{
    calls.push(JSON.parse(JSON.parse(options.body).messages[1].content));
    return completion(calls.length===1?'{"id":1}':'{"id":0}');
  });
  const {post}=await fixture(t,tutor);
  const c=createRequire(import.meta.url)('../roles/de.js').de.stages[2].contacts[1];
  const req={...sample,task:'de3',role:'1',message:'Em truy vết từng đơn từ sổ này được không ạ?'};
  assert.deepEqual(await (await post(req)).json(),{reply:c.answer});
  assert.deepEqual(calls,[{vai:c.name,danhSach:[{id:1,q:c.question}],cauHoi:req.message}]);
  assert.deepEqual(await (await post({...req,message:'Bao giờ được nghỉ lễ?'})).json(),{error:'no_match'});
  assert.deepEqual(await (await post({...req,message:c.question})).json(),{reply:c.answer});
  assert.equal(calls.length,2);
});

test('Shared mode checks origin and readiness without leaking connection details',async t=>{
 let down=false;
 const platform={ready:async()=>{if(down)throw Error('sensitive details')}};
 const server=createWorkTrialServer({platform,publicOrigin:'https://class.example'});
 server.listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(()=>server.close());
 const {request}=await import('node:http');
 const check=(path,host='class.example')=>new Promise((resolve,reject)=>{
   request({host:'127.0.0.1',port:server.address().port,path,headers:{host}},res=>{
     let body='';res.on('data',chunk=>body+=chunk);
     res.on('end',()=>resolve([res.statusCode,body]));
   }).on('error',reject).end();
 });
 assert.equal((await check('/readyz','other.example'))[0],403);
 assert.equal((await check('/readyz'))[0],200);
 assert.equal((await check('/database.mjs'))[0],404);
 down=true;
 const [status,body]=await check('/readyz');
 assert.equal(status,503);
 assert.doesNotMatch(body,/sensitive/);
});

test('Bốn nghề chỉ trả lời từ vai được chọn, không gửi đáp án cho Qwen', async t => {
  const require = createRequire(import.meta.url);
  let sent;
  const tutor=createTutor(qwen,async (_,options)=>{
    sent=JSON.parse(JSON.parse(options.body).messages[1].content);
    return completion('{"id":2}');
  });
  const {post}=await fixture(t,tutor);
  for(const task of ['ba','analyst','qa','marketing']){
    const contacts=require('../roles/'+task+'.js')[task].contacts;
    for(const [role,contact] of contacts.entries()){
      const response=await post({...sample,task,role});
      assert.deepEqual(await response.json(),{reply:contact.qa[1][1]});
      assert.deepEqual(sent.danhSach,contact.qa.map(([q],index)=>({q,id:index+1})));
    }
    assert.equal((await post({...sample,task,role:contacts.length})).status,400);
  }
});

async function fixture(t, tutor, timeoutMs, ask, prompts = (task, role) =>
  task === 1 && role === 'lead' ? [{ q, a: answer }] : []) {
  const server = createWorkTrialServer({ tutor, prompts, ask, timeoutMs });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = 'http://127.0.0.1:' + server.address().port;
  const get = route => fetch(url + route);
  const post = (payload, headers = {}) => fetch(url + '/api/chat', {
    method: 'POST', headers: { 'content-type': 'application/json', origin: url, ...headers },
    body: JSON.stringify(payload)
  });
  return { get, post };
}

test('missing credentials, unknown provider or insecure destination keep the service offline', async t => {
  for (const env of [{}, { ...gateway, WORKTRIAL_GATEWAY_KEY: '' },
    { ...gateway, WORKTRIAL_GATEWAY_URL: 'http://test.invalid' },
    { ...gateway, WORKTRIAL_GATEWAY_URL: 'https://test.invalid?token=example' },
    { ...local, WORKTRIAL_MODEL: 'demo-cloud' }, { ...local, WORKTRIAL_MODEL: '' }])
    assert.equal(createTutor(env), null);
  const { get, post } = await fixture(t, null);
  assert.deepEqual(await (await get('/api/status')).json(), { enabled: false, provider: 'offline' });
  assert.equal((await post(sample)).status, 503);
  for (const path of ['/server.mjs', '/adapters/ollama.mjs', '/adapters/qwen4.mjs', '/.env', '/docs/05-tich-hop.md'])
    assert.equal((await get(path)).status, 404);
});

test('gateway receives the approved request only, answer remains bound to the exercise', async t => {
  const calls = [];
  const tutor = createTutor(gateway, async (url, options) => {
    calls.push({ url, options });
    return Response.json({ tip: tips, reply: 'ignored' });
  });
  const { get, post } = await fixture(t, tutor);
  assert.deepEqual(await (await get('/api/status')).json(), { enabled: true, provider: 'gateway' });
  const response = await post(sample);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { reply: answer, tip: tips });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, gateway.WORKTRIAL_GATEWAY_URL);
  assert.equal(calls[0].options.redirect, 'error');
  assert.deepEqual(JSON.parse(calls[0].options.body), { task: 1, role: 'lead', message: q });
});

test('rejects extra data, cross-site requests, invalid context and unapproved questions before calls', async t => {
  let calls = 0;
  const { post } = await fixture(t, () => { calls++; return tips; });
  for (const [extra, expected] of [[{ task: 0 }, 400], [{ task: '1' }, 400], [{ history: [] }, 400],
    [{ role: 'admin' }, 400], [{ role: 'ops' }, 422], [{ task: 2 }, 422],
    [{ message: 'private@example.invalid' }, 422], [{ message: 'a'.repeat(5000) }, 413]]) {
    assert.equal((await post({ ...sample, ...extra })).status, expected);
  }
  assert.equal((await post(sample, { origin: 'https://test.invalid' })).status, 403);
  assert.equal((await post(sample, { 'content-type': 'text/plain' })).status, 415);
  assert.equal(calls, 0);
});

test('provider faults and malformed hints cannot leak details into the reply', async t => {
  for (const fake of [
    () => { throw new Error(gateway.WORKTRIAL_GATEWAY_KEY); },
    () => Response.json({ tip: gateway.WORKTRIAL_GATEWAY_KEY }),
    () => Response.json({ tip: '<img src=example>' }),
    () => Response.json({ tip: '' })
  ]) {
    const { post } = await fixture(t, createTutor(gateway, fake));
    const res = await post(sample);
    assert.equal(res.status, 502);
    assert.doesNotMatch(await res.text(), /example|img/);
  }
});

test('timeout aborts the tutor and frees the next turn', async t => {
  let first = true;
  const { post } = await fixture(t, (_, signal) => {
    if (!first) return tips;
    first = false;
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  }, 25);
  assert.equal((await post(sample)).status, 504);
  assert.equal((await post(sample)).status, 200);
});

test('Ollama sees one approved question and its reference answer on loopback', async t => {
  const calls = [];
  const tutor = createTutor(local, async (url, options) => {
    calls.push({ url, data: JSON.parse(options.body) });
    if (url.endsWith('/show')) return Response.json({ details: { format: 'gguf' }, model_info: { 'general.architecture': 'qwen2' } });
    return Response.json({ done: true, message: { content: tips } });
  });
  const { post } = await fixture(t, tutor);
  assert.deepEqual(await (await post(sample)).json(), { reply: answer, tip: tips });
  assert.deepEqual(calls.map(c => c.url), ['http://127.0.0.1:11434/api/show', 'http://127.0.0.1:11434/api/chat']);
  assert.equal(calls[1].data.messages.length, 2);
  assert.equal(JSON.parse(calls[1].data.messages[1].content).daXacNhan, answer);
  assert.ok(!JSON.stringify(calls).includes(sample.session));
});

test('remote model metadata stops local mode before a chat request', async t => {
  const calls = [];
  const { post } = await fixture(t, createTutor(local, async url => {
    calls.push(url);
    return Response.json({ remote_host: 'https://test.invalid', details: { format: 'gguf' }, model_info: { 'general.architecture': 'test' } });
  }));
  assert.equal((await post(sample)).status, 502);
  assert.deepEqual(calls, ['http://127.0.0.1:11434/api/show']);
});

test('Qwen first checks WT.ask, then generates a hint using only the approved match', async t => {
  const calls = [];
  const message = 'Nhóm khách nào cần gọi ạ?';
  const tutor = createTutor(qwen, async (url, options) => {
    assert.equal(url, 'http://127.0.0.1:18081/v1/chat/completions');
    assert.equal(options.redirect, 'error');
    calls.push(JSON.parse(options.body));
    return completion(tips);
  });
  const { get, post } = await fixture(t, tutor, undefined, (task, role, text) => {
    assert.deepEqual([task, role, text], [1, 'lead', message]);
    return { q, a: answer };
  });
  assert.deepEqual(await (await get('/api/status')).json(), { enabled: true, provider: 'qwen4' });
  assert.deepEqual(await (await post({ ...sample, message })).json(), { reply: answer, tip: tips });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].model, 'mentor-qwen');
  assert.deepEqual(calls[0].chat_template_kwargs, { enable_thinking: false });
  assert.equal(calls[0].max_tokens, 128);
  assert.ok(!JSON.stringify(calls).includes(message));
  assert.equal(JSON.parse(calls[0].messages[1].content).daXacNhan, answer);
});

test('Qwen classifies unknown wording locally with no answers or session, then generates a separate tip', async t => {
  const message = 'Em nên gọi cho ai vậy ạ?';
  const calls = [];
  const tutor = createTutor(qwen, async (_, options) => {
    calls.push(JSON.parse(options.body));
    return completion(calls.length === 1 ? '{"id":1}' : tips);
  });
  const { post } = await fixture(t, tutor, undefined, () => null);
  assert.deepEqual(await (await post({ ...sample, message })).json(), { reply: answer, tip: tips });
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0].response_format.schema.properties.id.enum, [0, 1]);
  assert.equal(JSON.parse(calls[0].messages[1].content).cauHoi, message);
  assert.ok(!JSON.stringify(calls[0]).includes(answer));
  assert.ok(!JSON.stringify(calls[1]).includes(message));
  assert.ok(!JSON.stringify(calls).includes(sample.session));
});

test('Qwen refuses off-topic, invalid IDs and results not bound to this task and role', async t => {
  for (const result of ['{"id":0}', '{"id":2}', '{"id":"1"}', '{"id":1,"answer":"fake"}', 'junk']) {
    let calls = 0;
    const tutor = createTutor(qwen, async () => { calls++; return completion(result); });
    const { post } = await fixture(t, tutor, undefined, () => ({ q, a: 'invented' }));
    const response = await post({ ...sample, message: 'Hôm nay là thứ mấy?' });
    assert.equal(response.status, 422);
    assert.deepEqual(await response.json(), { error: 'no_match' });
    assert.equal((await post({ ...sample, role: 'ops' })).status, 422);
    assert.equal(calls, 1);
  }
});

test('unusable hints are omitted without overriding reference content', async t => {
  for (const hint of ['How would you verify this order?', 'Bạn làm gì? Tiếp đến thế nào?',
    'Bạn nên lấy thêm 100 mã đơn?', 'Bạn đoán đáp án là gì?', 'Bạn cần thực hiện bước này.', q,
    'Bạn có nghĩ rằng chỉ gọi nhóm đang chờ giao quá hẹn?']) {
    const { post } = await fixture(t, createTutor(qwen, async () => completion(hint)));
    assert.deepEqual(await (await post(sample)).json(), { reply: answer });
  }
});

test('concurrent requests are refused while inference is in progress', async t => {
  let begin, finish;
  const started = new Promise(resolve => { begin = resolve; });
  const result = new Promise(resolve => { finish = resolve; });
  const { post } = await fixture(t, () => { begin(); return result; });
  const first = post(sample);
  await started;
  try { assert.equal((await post(sample)).status, 429); }
  finally { finish(tips); }
  assert.equal((await first).status, 200);
});

test('real exercise engine preserves every answer across all five tasks and three roles', async t => {
  const { prompts, ask } = createRequire(import.meta.url)('../engine.js');
  const tutor = createTutor(qwen, async (_, options) => {
    const data = JSON.parse(options.body);
    assert.equal(data.response_format, undefined);
    return completion(tips);
  });
  const { post } = await fixture(t, tutor, undefined, ask, prompts);
  for (const task of [1, 2, 3, 4, 5]) {
    for (const role of ['lead', 'ops', 'care']) {
      const rows = prompts(task, role);
      assert.ok(rows.length);
      for (const { q, a } of rows) {
        const res = await post({ ...sample, task, role, message: q });
        assert.equal(res.status, 200);
        assert.equal((await res.json()).reply, a);
      }
    }
  }
});
