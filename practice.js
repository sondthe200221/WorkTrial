'use strict';
// Independent of display order and of any answer text saved by a learner.
function changedData(key,tables){
 // Resample intact orders or users. For CDC, inject a replay and scale money
 // consistently across source and control. Reverse input order to surface missing ORDER BY.
 const keep=new Set(tables[0].rows.filter((_,i)=>i%7!==1&&i%11!==0).map(r=>r[0]));
 return tables.map(t=>{
  let rows=t.rows.slice().reverse();
  if(key==='de'){
   rows=rows.map(row=>row.map((v,i)=>t.columns[i]==='net_vnd'&&v!==null?v*2:v));
   // DN-13077 is live at v18, deleted by 07:30. Remove its entire stream and its v18 contribution.
   if(t.name==='mart_v18')rows=rows.map(r=>r[0]==='2026-11-13'&&r[1]==='DN'?[r[0],r[1],r[2]-1,r[3]-576000]:r);
   if(t.name==='order_cdc'){
    rows=rows.filter(r=>!(r[2]==='DN'&&r[3]===13077));
    const duplicate=rows.find(r=>r[3]!==null&&r[8]<'2026-11-18 07:00:00');
    rows.push([Math.max(...rows.map(r=>r[0]))+1,...duplicate.slice(1)])
   }
  }else{
   const i=t.columns.indexOf(key==='da'?'order_id':'uid');
   rows=rows.filter(r=>keep.has(r[i]))
  }
  return {...t,rows}
 })
}
function compareResults(got,expected){
 const cell=(a,b)=>a===b||(typeof a==='number'&&typeof b==='number'&&Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<1e-7);
 if(got.columns.length!==expected.columns.length||got.columns.some((s,i)=>s!==expected.columns[i]))return 'Tên hoặc thứ tự cột cần là '+expected.columns.join(', ')+'.';
 if(got.rows.length!==expected.rows.length)return `Bạn trả ${got.rows.length} dòng, cần ${expected.rows.length}. Kiểm tra khóa nối, điều kiện lọc và số nhóm.`;
 for(let i=0;i<expected.rows.length;i++)for(let j=0;j<expected.columns.length;j++){
  const a=got.rows[i][j],b=expected.rows[i][j];
  if(!cell(a,b))return `Dòng ${i+1}, cột ${expected.columns[j]} nhận ${JSON.stringify(a)}. Cần ${JSON.stringify(b)}. Kiểm tra kiểu, đơn vị và thứ tự sắp xếp.`
 }
 return ''
}
let practiceWorker,practiceClock,practiceCancel,editorItem;
function resetPractice(){
 clearInterval(practiceClock);practiceCancel?.();editorItem=null
}
function drillState(){return profile.drills??={}}
function statFor(d){return drillState()[d.id]||{}}
function practiceNext(d,items=skillBank()){
 const score=x=>Number(x.key===(d?.key||profile.target))*16+Number(d?.type===x.type)*8+Number(!!statFor(x).attempts)*4-x.level;
 return items.filter(x=>!statFor(x).done).sort((a,b)=>score(b)-score(a))[0]
}
const difficulty=['','Cơ bản','Trung cấp','Nâng cao'];
function practicePage(id){
 editorItem=skillBank().find(d=>d.id===id);
 if(!editorItem){
  return `<div class="row spread"><h1>Câu hỏi phỏng vấn</h1><span id="resumeSkill"></span></div>${skillTracks()}
  <div class="tools filters"><input id="term" type="search" aria-label="Tìm bài" placeholder="Tìm đề, kỹ năng…"><select id="roleFilter" aria-label="Vị trí"><option value="">Mọi vị trí</option>${keys.map(k=>`<option value="${k}">${title(k)}</option>`).join('')}</select>
  <select id="levelFilter" aria-label="Độ khó"><option value="">Mọi độ khó</option>${difficulty.slice(1).map((v,i)=>`<option value="${i+1}">${v}</option>`).join('')}</select>
  <select id="solvedFilter" aria-label="Trạng thái bài"><option value="">Mọi trạng thái</option><option>Chưa đạt</option><option>Đã đạt</option><option>Đã lưu</option></select></div><div id="drillList" class="box"></div>`
 }
 const d=editorItem,r=statFor(d);
 if(d.type!=='sql')return skillEditor(d,r);
 job=jobFor(d);
 return `<div class="row spread">${link('practice','← Câu hỏi phỏng vấn','go')}<div class="row">${btn('bookmark',icon('saved'),r.star?'pinned square':'square','Lưu bài')}<span id="saved"></span></div></div>
 <h1>${h(d.title)}</h1><div class="split drillsplit"><div class="box">
 <div class="row spread"><b class="level l${d.level}">${difficulty[d.level]}</b><small>${title(d.key)} · ${h(d.skill)} · ${d.minutes} phút</small></div>
 <p class="copy">${h(d.brief)}</p><b>Cột kết quả theo thứ tự</b><pre>${h(d.columns.join(' · '))}</pre>
 <h3>Bảng làm việc</h3>${tableControls()}
 <div id="schema">${job.tables.map(t=>`<details><summary>${t.name}</summary><code>${t.columns.join(', ')}</code></details>`).join('')}</div>
 <h3>Gợi ý từng bước</h3>${d.hints.map((s,i)=>`<details><summary>Gợi ý ${i+1}</summary><p>${h(s)}</p></details>`).join('')}
 <h3>Liên hệ công việc</h3><p>${h(d.why)}</p>${shiftLink(d)}</div>
 <div class="box"><div class="row spread"><h2>Trình soạn SQL</h2><div class="row">${btn('timer',icon('clock',15)+' Tính giờ','light')}<b id="clock"></b></div></div>
 <p>SQLite · Một câu lệnh · Ctrl + Enter để chạy</p>
 <textarea id="query" aria-label="SQL luyện tập" maxlength="5000" spellcheck="false" placeholder="SELECT …">${h(r.query??'')}</textarea>
 <div class="actions">${btn('preview','Chạy thử','light')}${btn('grade','Nộp và kiểm tra','primary')}</div>
 <div id="verdict" role="status"></div><div id="answers"></div><div id="past"></div>
 </div></div>`
}
function showDrills(){
 const term=$('#term').value.toLowerCase().trim(),role=$('#roleFilter').value,lvl=$('#levelFilter').value,n=$('#solvedFilter').selectedIndex;
 const items=skillBank().filter(d=>{const r=statFor(d);return (!selection.track||selection.track===d.type)&&(!role||role===d.key)&&(!lvl||Number(lvl)===d.level)&&[true,!r.done,r.done,r.star][n]&&[d.title,d.skill,d.brief,tracks[d.type],...(d.columns||[])].join(' ').toLowerCase().includes(term)});
 const next=practiceNext(null,items);
 $('#resumeSkill').innerHTML=next?link('practice/'+next.id,'Luyện tiếp '+icon('arrow'),'primary'):items.length?'Đã đạt tất cả bài trong bộ lọc':'';
 $('#drillList').innerHTML=`<small>${items.length} bài phù hợp</small>`+items.map(d=>{
   const r=statFor(d);return link('practice/'+d.id,`<span><strong>${r.star?'★ ':''}${h(d.title)}</strong><small>${tracks[d.type]} · ${title(d.key)} · ${h(d.skill)} · ${d.minutes} phút</small></span><span class="level l${d.level}">${difficulty[d.level]}</span><span>${r.done?'✓ Đã đạt':r.attempts?'Thử lại':'Bắt đầu →'}</span>`,'drillRow')
 }).join('')
}
function showAttempts(d,r){
 $('#past').innerHTML=`<h3>${r.attempts||0} lần nộp · ${r.done?'Đã đạt':'Chưa đạt'}</h3>`+
 (r.log||[]).map((t,i)=>`<details><summary>${date(t.time)} · ${t.ok?'Đạt':'Thử lại'}</summary><p>${h(t.feedback)}</p><pre>${h(t.query)}</pre>${d.options?'<p>'+h(d.options[t.pick])+'</p>':''}${btn('previousSql:'+i,'Dùng lại bài này','light')}</details>`).join('')+
 (r.attempts?`<details><summary>Xem một lời giải</summary><pre>${h(d.sql??d.solution)}</pre><p>${h(d.why)}</p></details>`:'')
}
function workerQuery(query,tables){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(new Blob([window.sqliteWorkerSource,'\n(',queryWorker.toString(),')()'],{type:'text/javascript'}));
  const w=practiceWorker=new Worker(url);URL.revokeObjectURL(url);
  const stop=()=>{clearTimeout(timer);w.terminate();if(w===practiceWorker)practiceCancel=null};
  const fail=msg=>{stop();reject(Error(msg))};
  const timer=setTimeout(()=>fail('Quá 10 giây. Kiểm tra điều kiện JOIN.'),10000);
  practiceCancel=()=>fail('Đã chuyển bài.');
  w.onmessage=({data})=>{stop();data.error?reject(Error(data.error)):resolve(data)};
  w.onerror=()=>fail('Không mở được môi trường SQL.');
  w.postMessage({tables,query})
 })
}
async function gradePractice(d,r,graded){
 const editor=$('#query'),query=editor.value.trim(),box=$('#verdict'),buttons=$$('.drillsplit [data-act=grade],.drillsplit [data-act=preview]');
 if(buttons[0].disabled)return;
 $('#answers').innerHTML='';
 if(!/^(select|with)\b/i.test(query)){box.textContent='Mở đầu bằng SELECT hoặc WITH.';return}
 const current=()=>editor.isConnected&&editor.value.trim()===query;
 buttons.forEach(b=>b.disabled=true);
 try{
  box.textContent='Đang chạy trên dữ liệu gốc…';await sqlLibrary();if(!current())return;
  const tables=jobFor(d).tables,got=await workerQuery(query,tables);
  if(!current())return;
  $('#answers').innerHTML='<h3>Kết quả trên dữ liệu gốc</h3>'+grid(got.columns,got.rows.slice(0,100));
  if(!graded){box.textContent=`${got.rows.length>100?'100 dòng đầu':got.rows.length+' dòng'}. Nộp bài để kiểm tra.`;return}
  const ref=await workerQuery(d.sql,tables);if(!current())return;
  let diff=compareResults(got,ref),first=!diff;
  if(first){
   box.textContent='Đã khớp dữ liệu gốc. Kiểm tra biến thể…';
   const changed=variantFor(d,tables),ref2=await workerQuery(d.sql,changed);
   if(!current())return;
   const variant=await workerQuery(query,changed);if(!current())return;
   diff=compareResults(variant,ref2)
   if(diff)$('#answers').insertAdjacentHTML('afterbegin','<h3>Kết quả trên biến thể</h3><p>'+(d.dataset==='field'?'Thay đổi phạm vi mẫu và đảo thứ tự dòng.':{de:'Đảo thứ tự, bỏ một đơn và cập nhật sổ tương ứng, đổi giá trị tiền và phát lại một sự kiện.',da:'Đổi tập đơn hàng và đảo thứ tự, giữ liên kết theo đơn.',ds:'Đổi mẫu người dùng và đảo thứ tự, giữ liên kết theo người dùng.'})[d.key]+'</p>'+grid(variant.columns,variant.rows.slice(0,100)));
  }
  const ok=!diff;
  const feedback=ok?'Đạt cả hai tập dữ liệu. '+d.why:(first?'Khớp dữ liệu gốc nhưng sai khi thay dữ liệu. ':'Dữ liệu gốc chưa khớp. ')+diff;
  box.className='check'+(ok?'':' miss');box.textContent=feedback;
  r.attempts=(r.attempts||0)+1;r.done=!!r.done||ok;
  r.log=[{time:Date.now(),ok,feedback:feedback.slice(0,550),query},...(r.log||[])].slice(0,2);
  if(ok)afterPass(d,r);
  saveProfile();showAttempts(d,r);
 }catch(err){if(current())box.textContent='SQL · '+err.message}
 finally{buttons.forEach(b=>b.disabled=false);if(editor.isConnected&&!current())box.textContent='Truy vấn đã sửa. Chạy lại để xem kết quả.'}
}
function bindPractice(){
 const d=editorItem;
 if(!d){bindFilters();return}
 const r=drillState()[d.id]??={};
 if(d.type==='sql'){
 showTable();$('#tablePick').onchange=()=>showTable(true);$('#findRow').oninput=()=>showTable();
 }
 const run=graded=>d.type==='sql'?gradePractice(d,r,graded):gradeSkill(d,r,graded);
 $('#query').oninput=e=>{r.query=e.target.value;Progress.save('profile',profile);$('#answers').innerHTML='';$('#verdict').textContent='';$('#verdict').className=''};
 if($('#decision'))$('#decision').onchange=e=>{r.pick=e.target.value;$('#query').dispatchEvent(new Event('input'))};
 $('#query').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run(false)}};
 const tick=()=>{const seconds=Math.ceil((r.deadline-Date.now())/1000);$('#clock').textContent=seconds>0?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Hết giờ · vẫn có thể nộp';if(seconds<=0)clearInterval(practiceClock)};
 const start=()=>{clearInterval(practiceClock);practiceClock=setInterval(tick,1000);tick()};
 if(r.deadline)start();
 $('.drillsplit').onclick=e=>{
  const action=e.target.closest('[data-act]')?.dataset.act;if(!action)return;
  if(['preview','grade'].includes(action))run(action==='grade');
  if(action==='timer'){if(!r.deadline||Date.now()>=r.deadline){r.deadline=Date.now()+d.minutes*60000;saveProfile();start()}}
  if(action.startsWith('previousSql:')){const item=r.log[+action.split(':')[1]];$('#query').value=item.query;if($('#decision'))$('#decision').value=r.pick=item.pick;$('#query').dispatchEvent(new Event('input'));$('#query').focus()}
 };
 $('[data-act=bookmark]').onclick=e=>{r.star=!r.star;saveProfile();e.currentTarget.classList.toggle('pinned',r.star)};
 showAttempts(d,r);Progress.status()
}
