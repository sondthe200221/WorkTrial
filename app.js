'use strict';
const $=s=>document.querySelector(s);
const paths={
  search:'M17 17l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
  arrow:'M4 12h16m-6-6 6 6-6 6', next:'m9 6 6 6-6 6', check:'m4 12 5 5L20 6',
  clock:'M12 6v6l4 2 M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v5l3 2',
  help:'M9 9a3 3 0 1 1 4 2.8c-1 .3-1 1.2-1 2.2m0 3h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
  home:'M3 10l9-7 9 7v10H3zM9 20v-7h6v7',menu:'M3 5h18M3 12h18M3 19h18',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  table:'M3 3h18v18H3zM3 9h18M3 15h18M9 9v12',
  chat:'M5 4h14q2 0 2 2v10q0 2-2 2H9l-5 4v-4q-2 0-2-2V6q0-2 3-2zm2 5h9m-9 4h5',
  filter:'M3 6h6m4 0h8M3 17h10m4 0h4M9 4v4h4V4zM13 15v4h4v-4z',
  send:'M3 4l18 8-18 8 3-8zM6 12h14',close:'M5 5l14 14M19 5 5 19',spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9zm9-3v6m-3-3h6',
};
const icon=k=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const roles={lead:['Mai Anh','Quản lý','#f6d8bd','#352433','#eb936d'],ops:['Quang','Vận hành','#cae0fa','#172940','#3861aa'],care:['Linh','CSKH','#e8dbfd','#4b2a37','#8867d4']};
function avatar(id) {
  const [,,bg,hair,shirt]=roles[id];
  return `<svg width="38" height="38" viewBox="0 0 48 48" aria-hidden="true" style="border-radius:50%;background:${bg}">
  ${id==='care'?'<circle cx="34" cy="10" r="8" fill="'+hair+'"/>':''}
  <rect x="10" y="6" rx="14" width="28" height="${id==='ops'?19:35}" fill="${hair}"/>
  <path fill="${shirt}" d="M4 50Q4 34 24 34t20 16"/>
  <path fill="#efae87" d="M20 28v8q4 6 8 0v-8"/>
  <rect x="13" y="10" width="22" height="23" rx="11" fill="#ffc7a3"/>
  <path fill="${hair}" d="${id==='lead'?'M12 21Q20 20 25 12L36 20Q38 6 23 6T12 21':id==='ops'?'M11 19L17 14 20 17 28 14 36 18 35 9 28 6 22 7 14 5Z':'M12 19Q12 4 24 7T36 19L30 15 29 18 19 18 18 15Z'}"/>
  <g fill="#342333"><circle cx="19.5" cy="22" r="1.1"/><circle cx="28.5" cy="22" r="1.1"/></g>
  <path fill="none" d="M21 27q3 3 6 0" stroke="#a8504b" stroke-width="1.4" stroke-linecap="round"/>
  ${id==='ops'?'<path d="M15 20h8v5h-8zm8 1h2m0-1h8v5h-8z" stroke="#25324d" fill="none"/>':''}</svg>`;
}
const STORE='worktrial-practice-1';
function empty(){return {task:1,records:WT.tasks.map(()=>({picked:[],tries:[],passed:false}))};}
function restore(){
  try{
    const data=Progress.read('operations');
    if (data?.records?.length!==5||!Number.isInteger(data.task)||!WT.tasks[data.task-1]) return empty();
    data.records.forEach((r,i)=>{
      if(typeof r.passed!=='boolean'||!Array.isArray(r.tries)||r.tries.length>30) throw Error();
      for(const ids of [r.picked,...r.tries]){
        if(!Array.isArray(ids)||ids.length>12||new Set(ids).size!==ids.length) throw Error();
        WT.grade(i+1,ids);
      }
    });
    return data;
  }catch{return empty();}
}
let state=empty(), role, chat={},provider='offline', orderBy='', asc=true, pending=null, toastId;
const task=()=>WT.tasks[state.task-1],record=()=>state.records[state.task-1];
const visible=()=>WT.orders(state.task).filter(r=>(!$('#filter').value||r.state===$('#filter').value)&&r.id.includes($('#search').value.toUpperCase().trim()));
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(toastId);toastId=setTimeout(()=>$('#toast').classList.remove('show'),3500);}
function save(){Progress.save('operations',state)}
function nav(){
  const n=state.records.filter(r=>r.passed).length;
  $('.meter i').style.width=n*20+'%';
  $('#progress').textContent=n+' / 5 nhiệm vụ hoàn thành';
  $('nav').innerHTML=WT.tasks.map((t,i)=>`<button data-task="${i+1}" class="${state.records[i].passed?'passed':''}" ${state.task===i+1?'aria-current="step"':''}><b>${state.records[i].passed?icon('check'):'0'+(i+1)}</b>${t.short}</button>`).join('');
}
const common={id:'Mã đơn',due:'Giờ hẹn',state:'Trạng thái'};
function columns(){
  return {...common,...(state.task===4?{pay:'Thanh toán'}:[2,5].includes(state.task)?{called:'Đã gọi'}:{done:'Giờ giao'})};
}
function value(r,k){
  if(k==='state')return WT.status[r.state];
  if(k==='due'||k==='done')return WT.time(r[k]);
  if(k==='pay')return WT.payLabels[r.pay];
  if(k==='called')return r.called?'Rồi':'Chưa';
  return r[k];
}
function table(){
  const rows=visible(), cols=columns(), picked=record().picked;
  if(orderBy)rows.sort((a,b)=>String(a[orderBy]??'zz').localeCompare(String(b[orderBy]??'zz'),'vi',{numeric:true})*(asc?1:-1));
  $('thead').innerHTML='<tr><th><input type="checkbox" aria-label="Chọn tất cả đơn đang hiện" id="all"></th>'+Object.entries(cols).map(([k,v])=>`<th><button data-sort="${k}">${v} ${orderBy===k?(asc?'↑':'↓'):''}</button></th>`).join('')+'</tr>';
  $('tbody').innerHTML=rows.map(r=>`<tr data-id="${r.id}"><td><input type="checkbox" aria-label="Chọn ${r.id}" value="${r.id}"></td>${Object.keys(cols).map(k=>'<td>'+(k==='state'?'<span class="pill '+r.state+'">'+value(r,k)+'</span>':value(r,k))+'</td>').join('')}</tr>`).join('')||'<tr><td colspan="5">Không có đơn phù hợp. Hãy thử bỏ bộ lọc.</td></tr>';
  $('#count').textContent=rows.length+' / 12 đơn';
  refreshChecks();
}
function refreshChecks(){
  const selected=record().picked, rows=visible();
  document.querySelectorAll('[data-id]').forEach(row=>{
    const yes=selected.includes(row.dataset.id);
    row.classList.toggle('marked',yes);row.querySelector('input').checked=yes;
  });
  const count=rows.filter(r=>selected.includes(r.id)).length;
  $('#all').checked=!!rows.length&&count===rows.length;
  $('#all').disabled=!rows.length;
  $('#all').indeterminate=count>0&&count<rows.length;
  $('#picked').textContent='Đã chọn '+selected.length+(selected.length>count?' ('+(selected.length-count)+' ẩn)':' đơn');
  $('[data-action="clear"]').hidden=!selected.length;
  $('#send').disabled=!selected.length;
  save();
}
function changeSelection(ids,add){
  const set=new Set(record().picked);
  ids.forEach(id=>add?set.add(id):set.delete(id));
  record().picked=[...set];refreshChecks();
}
function download(selectedOnly){
  const cols=columns(), rows=WT.orders(state.task).filter(r=>!selectedOnly||record().picked.includes(r.id));
  const values=[Object.values(cols),...rows.map(r=>Object.keys(cols).map(k=>value(r,k)))];
  const url=URL.createObjectURL(new Blob(['\ufeff'+values.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=task().file+(selectedOnly?'-ban-giao':'')+'.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function render(){
  nav();
  const t=task(), author=roles[t.by];
  $('#crumb').textContent='Nhiệm vụ 0'+state.task;
  $('h1').textContent=t.title;
  $('#action').textContent=t.action;
  $('#now').textContent=WT.time(t.now);
  $('#file').textContent=t.file+'.csv';
  $('.brief').innerHTML=`<div>${avatar(t.by)}<strong>${author[0]}</strong><small>${author[1]}</small></div><p>${t.brief}</p>`;
  $('#filter').value='';$('#search').value='';$('#msg').value='';
  role=t.by;orderBy='';table();conversation();
  $('.tableWrap').scrollTop=0;
}
const key=()=>state.task+'-'+role;
function conversation(){
  const logs=chat[key()]||[];
  $('#people').innerHTML=Object.keys(roles).map(k=>`<button data-role="${k}" aria-pressed="${role===k}">${avatar(k)}<strong>${roles[k][1]}</strong></button>`).join('');
  const thread=$('.thread');
  thread.innerHTML=logs.map(e=>`<div class="you">${esc(e.q)}</div>${e.a?'<div class="them"><b>'+roles[role][0]+'</b>'+esc(e.a)+'</div>':''}${e.tip?'<div class="hint"><b>AI gợi ý</b>'+esc(e.tip)+'</div>':''}${e.note?'<small>'+esc(e.note)+'</small>':''}`).join('')||
    '<div class="prompt">'+icon('spark')+'<div><strong>Em cần hỏi thêm gì?</strong><p>Chọn một đồng nghiệp để làm rõ yêu cầu trước khi gửi danh sách.</p></div></div>';
  if(!logs.length&&state.task===1) thread.insertAdjacentHTML('beforeend','<div class="quick"><b>Thử một cách lọc</b><p>Chỉ nhìn giờ hẹn thì danh sách có đúng không?</p><button data-action="baseline">Chọn đơn hẹn trước 14:00</button></div>');
  if(!logs.length&&state.task===2&&state.records[0].tries.length) thread.insertAdjacentHTML('beforeend','<div class="quick"><b>Bàn giao từ nhiệm vụ 01</b><p>Kiểm tra lại từng đơn theo nhật ký gọi.</p><button data-action="reuse">Lấy danh sách đã gửi gần nhất</button></div>');
  if(pending?.key===key())thread.insertAdjacentHTML('beforeend','<small class="loading">'+(provider==='qwen4'?'Qwen4':'AI')+' đang xử lý…</small>');
  thread.scrollTop=thread.scrollHeight;
  $('.suggestions').innerHTML=WT.prompts(state.task,role).map((item,i)=>`<button data-q="${i}">${esc(item.q)}${icon('next')}</button>`).join('');
  $('#msg').placeholder='Hỏi '+roles[role][0]+'…';
  $('form button').disabled=!!pending;
}
const labels={offline:'Kịch bản có sẵn',qwen4:'Qwen4 · Cục bộ',gateway:'Cổng AI · Tùy chọn',ollama:'Ollama · Tùy chọn'};
let available='offline';
function badge(){
  const b=$('#provider');
  b.classList.toggle('active',provider!=='offline');
  b.textContent=available!==provider?labels[available]+' · Tắt':labels[provider];
}
async function detect(){
  if(!['http:','https:'].includes(location.protocol))return;
  try{
    const r=await fetch('/api/status');const data=await r.json();
    if(data.enabled&&Object.hasOwn(labels,data.provider)){
      available=data.provider;
      if(available==='qwen4')provider=available;
      badge();
    }
  }catch{/* Static hosting, offline rules remain available. */}
}
async function ask(message){
  if(pending){toast('Hãy đợi phản hồi hiện tại.');return;}
  const q=message.trim();
  if(!q)return;
  if(/@|(?:\d[\s.-]*){8}/.test(q)){toast('Hãy bỏ thông tin liên hệ hoặc chuỗi số dài.');return;}
  const k=key(), log=chat[k]??=[], request={q}, local=WT.ask(state.task,role,q);
  const canSend=provider==='qwen4'||(provider!=='offline'&&WT.prompts(state.task,role).some(i=>i.q===q));
  const fallback='Mình chưa rõ ý này. Em thử chọn câu gợi ý hoặc hỏi đồng nghiệp khác nhé.';
  const vetted=WT.prompts(state.task,role);
  log.push(request);if(log.length>25)log.shift();
  $('#msg').value='';
  if(local)request.a=local.a;
  if(canSend){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),65000);
    pending={key:k,controller};
    conversation();
    try{
      const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:state.task,role,message:q,session:'practice'}),signal:controller.signal});
      if(r.status===422)request.a=local?.a||fallback;
      else{
        if(!r.ok)throw Error();
        const result=await r.json();
        if(!vetted.some(i=>i.a===result.reply))throw Error();
        request.a=result.reply;request.tip=result.tip;
      }
    }catch{
      request.a=local?.a||fallback;
      request.note='AI chưa phản hồi. Đang dùng kịch bản có sẵn.';
    }finally{
      clearTimeout(timer);
      if(pending?.controller===controller)pending=null;
    }
  }else request.a=local?.a||fallback;
  conversation();
}
const dialog=$('dialog');
function modal(title,content,footer=''){
  dialog.innerHTML='<div class="dialogHead"><h2 id="title">'+title+'</h2><button aria-label="Đóng" class="plain" data-action="close">'+icon('close')+'</button></div><div class="body">'+content+'</div><div class="dialogFoot">'+footer+'</div>';
  if(!dialog.open)dialog.showModal();$('.body').scrollTop=0;
}
const btn=(label,action,style='')=>'<button class="'+style+'" data-action="'+action+'">'+label+'</button>';
function result(index){
  const {tries}=record(), result=WT.grade(state.task,tries[index]), last=index===tries.length-1;
  const {extra,missing,correct,pass}=result;
  const mistakes=extra.length+missing.length;
  const previous=index?WT.grade(state.task,tries[index-1]):null;
  const changes=previous?previous.extra.length+previous.missing.length-mistakes:0;
  const issues=(list,kind)=>list.map(row=>'<div class="issue"><b class="'+kind+'">'+(kind==='wrong'?'Thừa':'Thiếu')+' '+row.id+'</b><p>'+row.reason+'</p></div>').join('');
  const tip=['Xác định người còn chờ hàng trước khi so giờ hẹn.','Loại người đã được gọi sau khi lọc theo trạng thái và giờ hẹn.','So sánh giờ giao với giờ hẹn trên cùng một dòng.','Kiểm tra cả trạng thái giao và hình thức thanh toán.','Loại đơn không đủ điều kiện trước khi sắp xếp theo giờ hẹn.'][state.task-1];
  modal(pass?'Bàn giao chính xác':task().outcome+' cần điều chỉnh',
    `<p>Nhiệm vụ ${state.task} · Kết quả mô phỏng · F1 ${Math.round(result.f1*100)}%</p>
     <div class="stats"><div><b>${correct.length}</b>Chọn đúng</div><div><b>${extra.length}</b>Chọn thừa</div><div><b>${missing.length}</b>Bỏ sót</div></div>
     ${previous?`<div class="diff">So với lần trước, số lỗi ${changes>0?'giảm '+changes:changes<0?'tăng '+(-changes):'không đổi'}. Thừa ${previous.extra.length} → ${extra.length}, sót ${previous.missing.length} → ${missing.length}.</div>`:''}
     <p><b>Hãy nhớ</b> · ${tip}</p>
     ${correct.length?'<p>Đúng · '+correct.join(', ')+'</p>':''}
     ${issues(extra,'wrong')}${issues(missing,'miss')}
     ${pass&&state.records.every(r=>r.passed)?'<div class="diff">Bạn đã hoàn thành cả 5 nhiệm vụ. Mở lịch sử để xem kết quả lần đầu và sau khi sửa.</div>':''}`,
    (last&&samePick(tries[index])?btn('Tải bài nộp','export'):'')+
    (last&&samePick(tries[index])?(pass?(state.task<5?btn('Nhiệm vụ tiếp theo →','next','primary'):btn('Xem lịch sử','history','primary')):btn('Sửa danh sách','retry','primary')):btn('Về lịch sử','history','primary')));
}
function samePick(ids){return ids.length===record().picked.length&&ids.every(id=>record().picked.includes(id));}
function history(){
  modal('Lịch sử làm bài','<p>Chọn một lượt để xem lại từng mã đơn. Mỗi nhiệm vụ lưu 30 lượt gần nhất trên trình duyệt này.</p>'+
    WT.tasks.map((t,i)=>{
      const rec=state.records[i];
      return '<div class="past"><strong>0'+(i+1)+' · '+t.short+(rec.passed?' ✓':'')+'</strong><div>'+
        (rec.tries.map((ids,j)=>`<button data-review="${i+1},${j}">F1 ${Math.round(WT.grade(i+1,ids).f1*100)}%</button>`).join('')||'<small>Chưa gửi lần nào</small>')+'</div></div>';
    }).join('')+'<p>F1 là điểm cân bằng giữa chọn đúng và tìm đủ. Để hoàn thành, danh sách phải khớp toàn bộ.</p>',
    btn('Xóa tiến độ','reset')+btn('Tiếp tục','close','primary'));
}
function switchTask(n){
  if(dialog.open)dialog.close();
  state.task=n;document.body.classList.remove('open');render();window.scrollTo(0,0);
}
function prefill(ids){
  $('#search').value='';$('#filter').value='';
  record().picked=[...ids];table();$('.tableWrap').scrollTop=0;
  toast('Đã chọn '+ids.length+' đơn. Kiểm tra hoặc gửi thử để xem hệ quả.');
  if(window.innerWidth<=865)$('.data').scrollIntoView({block:'start'});
}
const actions={
  baseline:()=>prefill(WT.orders(1).filter(r=>r.due<840).map(r=>r.id)),
  reuse:()=>prefill(state.records[0].tries.at(-1)),
  help:()=>modal('Ca thực tập đầu tiên',
    '<p>Bạn là thực tập sinh điều phối đơn hàng của một cửa hàng trực tuyến. Mỗi yêu cầu có thể thiếu điều kiện. Hãy tìm hiểu trước khi giao kết quả.</p>'+
    '<ol><li>Đọc tin nhắn trong <b>Trao đổi với nhóm</b>. Chọn Quản lý, Vận hành hoặc CSKH để hỏi. CSKH là đội chăm sóc khách hàng.</li><li>Nhấn tiêu đề cột để sắp xếp, chọn từng dòng hoặc đánh dấu tất cả dòng đang hiện. Dấu gạch ngang nghĩa là chưa ghi nhận giờ giao. Giờ trong bảng thuộc cùng một ngày.</li><li>Bấm <b>Gửi danh sách</b> để xem điều gì có thể xảy ra. Sửa và gửi lại để so sánh. Bài cuối dùng một lô đơn mới.</li></ol>'+
    '<p>Toàn bộ dữ liệu và tác động đều là giả lập. Không có cuộc gọi thật. Trình duyệt chỉ lưu mã đơn đã chọn, lượt nộp và tiến độ. Tin nhắn mất khi tải lại trang.</p>',btn('Bắt đầu','close','primary')),
  model:()=>modal('Hội thoại trong bài tập',
    '<p>Phần chấm điểm chạy trên máy theo quy tắc cố định. Vai mô phỏng trả lời từ bộ dữ kiện của từng bài. Gợi ý AI có thể sai, hãy kiểm tra với bảng.</p><p>'+
    (available==='offline'?'Chế độ kịch bản khớp từ khóa và câu hỏi mẫu. Mở WorkTrial.cmd trên máy đã cài Qwen4 để dùng thêm AI.':available==='qwen4'?'Máy chủ được cấu hình dùng Qwen4-35B-A3B qua llama.cpp tại máy này. Câu tự gõ chưa khớp có thể được chuyển đến mô hình cục bộ. Nhãn trên màn hình cho biết cấu hình, khả năng phản hồi được kiểm tra mỗi khi hỏi.':'Khi bật, chỉ những câu mẫu được gửi đến '+(available==='gateway'?'cổng AI bên ngoài':'Ollama trên máy')+'. Câu tự viết được đối chiếu trên trình duyệt.')+'</p>',
    btn('Đóng','close')+(available!=='offline'?btn(provider==='offline'?'Bật AI':'Chỉ dùng kịch bản','toggleAI','primary'):'')),
  toggleAI:()=>{pending?.controller.abort();provider=provider==='offline'?available:'offline';badge();dialog.close();},
  menu:()=>document.body.classList.toggle('open'),
  history,clear:()=>{record().picked=[];refreshChecks();},download:()=>download(false),export:()=>download(true),
  close:()=>dialog.close(),next:()=>switchTask(state.task+1),
  reset:()=>modal('Xóa tiến độ trên máy này?','Bạn sẽ mất toàn bộ lịch sử, lựa chọn và tin nhắn của phiên này.',btn('Giữ lại','history')+btn('Xóa và bắt đầu lại','confirm','primary')),
  confirm:()=>{pending?.controller.abort();chat={};state=empty();switchTask(1);},
  retry:()=>{dialog.close();$('#search').value='';$('#filter').value='';table();$('.tableWrap').scrollTop=0;},
  submit:()=>{
    const rec=record();
    if(!rec.picked.length)return;
    rec.tries.push([...rec.picked]);if(rec.tries.length>30)rec.tries.shift();
    rec.passed ||= WT.grade(state.task,rec.picked).pass;
    save();nav();result(rec.tries.length-1);
  }
};
document.addEventListener('click',e=>{
  const el=e.target.closest('button'), row=e.target.closest('[data-id]');
  if(document.body.classList.contains('open')&&!e.target.closest('aside,#toggle')){document.body.classList.remove('open');return;}
  if(e.target===dialog){dialog.close();return;}
  if(row){const id=row.dataset.id;changeSelection([id],!record().picked.includes(id));return;}
  if(!el)return;
  const d=el.dataset;
  if(d.action)actions[d.action]();
  if(d.task)switchTask(Number(d.task));
  if(d.review){const [n,i]=d.review.split(',').map(Number);switchTask(n);result(i);}
  if(d.role){role=d.role;$('#msg').value='';conversation();}
  if(d.q!==undefined)ask(WT.prompts(state.task,role)[Number(d.q)].q);
  if(d.sort){asc=orderBy===d.sort?!asc:true;orderBy=d.sort;table();}
});
$('thead').addEventListener('change',e=>changeSelection(visible().map(r=>r.id),e.target.checked));
$('#filter').insertAdjacentHTML('beforeend',Object.entries(WT.status).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join(''));
$('#search').oninput=table;$('#filter').onchange=table;
$('form').onsubmit=e=>{e.preventDefault();ask($('#msg').value);};
$('#msg').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('form').requestSubmit();}};
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('open');});
Progress.init(['operations']).then(()=>{
 if(Progress.blocked){location.replace('index.html');return}
 state=restore();
 render();detect();Progress.status();
}).catch(Progress.failed);

