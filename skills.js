'use strict';
const tracks={sql:'SQL',python:'Python',algorithm:'Thuật toán',stats:'Thống kê',ml:'Machine Learning',visual:'Biểu đồ',concept:'Tư duy dữ liệu'};
const selection={track:''};
function skillBank(){
 return [...DRILLS.map(x=>({...x,type:'sql'})),...PY_TASKS,...SKILL_TASKS]
}
function fourPaths(){
 const all=skillBank(),n=all.filter(d=>statFor(d).done).length;
 const cards=[
  ['practice',n+'/'+all.length+' bài đạt','Viết SQL, sửa mã Python, đọc biểu đồ và đánh giá mô hình qua từng bài riêng.'],
  ['labspace',LAB_PROJECTS.filter(x=>!x.mini).length+' dự án · '+LAB_PROJECTS.filter(x=>x.mini).length+' phân tích ngắn','Tự khám phá dữ liệu trong notebook, kết hợp truy vấn, Python và nhận định của bạn.'],
  ['interview',profile.liveInterview?'Đang tính giờ':Object.values(plans).flat().length+' bộ đề · 4 vòng','Thử sức dưới áp lực thời gian, bảo vệ phương án và xem lại điểm từng vòng.'],
  ['cases',FIELD_CASES.length+' ca độc lập · 9 chặng dự án','Hỏi đồng nghiệp, kiểm tra số liệu và bàn giao. Theo dõi hậu quả rồi quay lại xử lý.']
 ];
 return '<div class="pathways">'+cards.map(([p,info,desc],i)=>link(p,`<small>${icon(p,18)} &nbsp; 0${i+1} &nbsp; / &nbsp; ${info}</small><h2>${nav.find(row=>row[0]===p)[1]} ${icon('arrow')}</h2><p>${desc}</p>`,'pathway')).join('')+'</div>'
}
function shiftIntro(){
 return `<section class="practiceBar row spread"><div><strong>Bắt đầu từ một quyết định</strong><p>Thử chốt sổ trong vài phút hoặc chọn một vai trò để đi qua cả ba chặng.</p></div>${link('trial','Diễn tập nhanh →','light')}</section>`+recommend()
}
function shiftLink(d){
 const w=projects[d.key].work;
 let i=d.stage;while(i>0&&!w[i-1].history.length)i--;
 const back=i===d.stage&&w[i].history.length;
 return `<div class="returnShift"><small>CA LÀM VIỆC · ${title(d.key)}</small><p>Chặng ${d.stage+1} · ${h(LABS[d.key].stages[d.stage].title)}${i!==d.stage?`<br>Nộp các chặng trước để mở. Bạn có thể tiếp tục từ chặng ${i+1}.`:''}</p>${link(`${d.key}/${i}/${back?'deliver':'brief'}`,back?'Quay lại kiểm tra bàn giao →':`Vào chặng ${i+1} →`,'go')}</div>`
}
function skillTracks(){
 const all=skillBank();
 return `<section class="practiceBar row spread"><div><b>Luyện theo mục tiêu</b><p>Tìm điểm cần cải thiện hoặc thử một phiên có giới hạn thời gian.</p></div><div class="actions">${link('paths','Lộ trình cá nhân','light')}${link('interview','Phỏng vấn thử →','primary')}</div></section><section class="tracks">${Object.entries({'':'Tất cả',...tracks}).map(([k,name])=>{
  const list=all.filter(d=>!k||d.type===k),n=list.filter(d=>statFor(d).done).length;
  return `<button type="button" data-track="${k}" aria-pressed="${selection.track===k}"><strong>${name}</strong><span>${n}/${list.length}</span><progress max="${list.length}" value="${n}"></progress></button>`
 }).join('')}</section>`
}
function bindFilters(){
 for(const el of $$('.filters input,.filters select')){
  el.value=selection[el.id]||'';
  el.oninput=()=>{selection[el.id]=el.value;showDrills()}
 }
 for(const button of $$('[data-track]'))button.onclick=()=>{
  selection.track=button.dataset.track;
  for(const b of $$('[data-track]'))b.setAttribute('aria-pressed',String(b===button));
  showDrills()
 };
 showDrills()
}
function afterPass(d,r){
 r.deadline=0;clearInterval(practiceClock);$('#clock').textContent='Đạt';
 const next=practiceNext(d);
 $('#answers').insertAdjacentHTML('beforeend',shiftLink(d)+(next?link('practice/'+next.id,'Bài tiếp theo · '+h(next.title)+' →','go'):link('practice','Đã hoàn thành ngân hàng bài →','go')))
}
function barChart(d){
 const max=Math.max(1,...d.rows.flatMap(row=>row.slice(1)));
 return `<figure class="chart"><figcaption>${d.columns.slice(1).map((c,i)=>`<span class="series s${i}">${h(c)}</span>`).join('')}</figcaption>${d.rows.map(row=>`<div><b>${h(row[0])}</b>${row.slice(1).map((v,i)=>`<div class="bars"><i class="s${i}" style="width:${v/max*100}%"></i>${h(v)}</div>`).join('')}</div>`).join('')}<small>Trục từ 0 đến ${h(max)} · ${h(d.columns[0])}</small></figure>`
}
function skillEditor(d,r){
 const code=!!d.cases;
 return `<div class="row spread">${link('practice','← Câu hỏi phỏng vấn','go')}<div class="row">${btn('bookmark',icon('saved'),r.star?'pinned square':'square','Lưu bài')}<span id="saved"></span></div></div>
 <h1>${h(d.title)}</h1><div class="split drillsplit"><section class="box"><div class="row spread"><b class="level l${d.level}">${difficulty[d.level]}</b><small>${title(d.key)} · ${tracks[d.type]} · ${d.minutes} phút</small></div>
 <p class="copy">${h(d.brief)}</p>
 ${code?`<h3>Dữ liệu mẫu</h3><pre>${h(JSON.stringify(d.cases[0].input))}</pre><b>Kết quả cần trả về</b><pre>${h(JSON.stringify(d.cases[0].expected))}</pre>`:(d.type==='visual'?barChart(d):'')+grid(d.columns,d.rows)}
 <h3>Gợi ý từng bước</h3>${d.hints.map((s,i)=>`<details><summary>Gợi ý ${i+1}</summary><p>${h(s)}</p></details>`).join('')}${shiftLink(d)}</section>
 <section class="box"><div class="row spread"><h2>${code?'Python 3':'Phiếu phân tích'}</h2><div class="row">${btn('timer',icon('clock',15)+' Tính giờ','light')}<b id="clock"></b></div></div>
 ${code?`<p>Skulpt · Python cơ bản, không import. Trả kết quả bằng return. Ctrl + Enter để thử.</p><textarea id="query" maxlength="5000" aria-label="Mã Python" spellcheck="false">${h(r.query??d.starter)}</textarea>`:
 `<label>${h(d.question)}<input id="query" type="text" inputmode="decimal" maxlength="40" placeholder="Nhập số" value="${h(r.query||'')}"></label><small>Sai số cho phép ±${h(d.tolerance)}</small><label>${h(d.decision)}<select id="decision"><option value="">Chọn phương án</option>${d.options.map((o,i)=>`<option value="${i}" ${String(i)===r.pick?'selected':''}>${i+1}. ${h(o)}</option>`).join('')}</select></label><ol>${d.options.map(o=>`<li>${h(o)}</li>`).join('')}</ol>`}
 <div class="actions">${code?btn('preview','Chạy thử','light'):''}${btn('grade','Nộp và kiểm tra','primary')}</div>
 <div id="verdict" role="status"></div><div id="answers"></div><div id="past"></div></section></div>`
}
// Each run uses a fresh worker, no stdlib, no browser DOM, no server evaluation.
function pythonWorker(){
 self.onmessage=({data:{query,inputs}})=>{
  try{
   let log='';
   Sk.configure({__future__:Sk.python3,execLimit:1800,output:s=>{if(log.length<1000)log+=s.slice(0,1000)},read:()=>{throw Error('Không hỗ trợ import.')}});
   const values=inputs.map(rows=>{
    Sk.builtins.wtrows=Sk.ffi.remapToPy(rows);
    const mod=Sk.importMainWithBody('<stdin>',false,query+'\nwtresult = solve(wtrows)',false);
    return Sk.ffi.remapToJs(mod.$d.wtresult)
   });
   if(JSON.stringify(values).length>16000)throw Error('Kết quả quá dài.');
   postMessage({values,log})
  }catch(e){postMessage({error:String(e).slice(0,500)})}
 }
}
function runPython(query,inputs){
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(new Blob([window.pythonRuntime,'\n;(',pythonWorker.toString(),')()'],{type:'text/javascript'}));
  const w=practiceWorker=new Worker(url);URL.revokeObjectURL(url);
  const stop=()=>{clearTimeout(timer);w.terminate();if(w===practiceWorker)practiceCancel=null};
  const fail=msg=>{stop();reject(Error(msg))};
  const timer=setTimeout(()=>fail('Quá 5 giây. Kiểm tra vòng lặp.'),5000);
  practiceCancel=()=>fail('Đã chuyển bài.');
  w.onmessage=({data})=>{stop();data.error?reject(Error(data.error)):resolve(data)};
  w.onerror=()=>fail('Không khởi động được Python.');
  w.postMessage({query,inputs})
 })
}
function sameValue(x,y){
 if(Array.isArray(y))return Array.isArray(x)&&x.length===y.length&&y.every((v,i)=>sameValue(x[i],v));
 return x===y||typeof y==='number'&&typeof x==='number'&&Math.abs(x-y)<1e-7
}
async function gradeSkill(d,r,graded){
 const editor=$('#query'),query=editor.value,box=$('#verdict'),answers=$('#answers'),buttons=$$('.drillsplit [data-act=grade],.drillsplit [data-act=preview]');
 if(buttons[0].disabled)return;
 buttons.forEach(b=>b.disabled=true);box.className='';answers.innerHTML='';
 try{
  let ok=false,feedback='',pick='';
  if(d.cases){
   if(!query.trim())throw Error('Hãy viết hàm solve(rows).');
   const cases=graded?d.cases:d.cases.slice(0,1);
   box.textContent='Đang chạy Python…';
   const {values,log}=await runPython(query,cases.map(c=>c.input));
   if(!editor.isConnected||editor.value!==query)return;
   const passed=cases.map((c,i)=>sameValue(values[i],c.expected)),n=passed.filter(Boolean).length;
   ok=n===cases.length;
   const bad=passed.indexOf(false);
   feedback=`${n}/${cases.length} ca kiểm tra đạt. `+(ok?(graded?d.why:'Nộp để thử các trường hợp khác.'):`Ca ${bad+1} chưa khớp. Kiểm tra dữ liệu đầu vào bên dưới.`);
   answers.innerHTML=grid(['Ca','Nhận được','Cần trả về'],cases.map((c,i)=>[i+1,JSON.stringify(values[i]),JSON.stringify(c.expected)]))+(bad<0?'':`<pre>${h(JSON.stringify(cases[bad].input))}</pre>`)+(log?`<pre>${h(log)}</pre>`:'');
   if(!graded){box.textContent=feedback;return}
  }else{
   pick=$('#decision').value;
   if(!/^[+-]?\d+(?:[.,]\d+)?$/.test(query.trim())||!pick)throw Error('Nhập kết quả dạng số và chọn hành động.');
   const valid=Math.abs(Number(query.trim().replace(',','.'))-d.value)<=d.tolerance+1e-10;
   ok=valid&&+pick===d.correct;
   feedback=(valid?'Số liệu đạt. ':'Kiểm tra lại số liệu và đơn vị. ')+(+pick===d.correct?'Lựa chọn phù hợp. ':'Cần xem lại quyết định. ')+d.explain[+pick];
  }
  box.className='check'+(ok?'':' miss');box.textContent=feedback;
  r.query=query;r.attempts=(r.attempts||0)+1;r.done=!!r.done||ok;
  r.log=[{time:Date.now(),ok,feedback:feedback.slice(0,550),query,pick},...(r.log||[])].slice(0,2);
  if(ok)afterPass(d,r);
  showAttempts(d,r);saveProfile()
 }catch(e){if(editor.isConnected&&editor.value===query)box.textContent=e.message}
 finally{buttons.forEach(b=>b.disabled=false)}
}
