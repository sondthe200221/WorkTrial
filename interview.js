'use strict';
const rounds=['Truy vấn SQL','Python','Phân tích','Bảo vệ quyết định'];
const plans={
 da:[['da-1','py-1','visual-1'],['da-3','py-2','ml-1'],['da-8','py-3','concept-3']],
 de:[['de-1','py-4','visual-2'],['de-5','py-6','concept-2'],['de-7','py-5','ml-2']],
 ds:[['ds-1','py-7','stats-1'],['ds-5','py-8','stats-2'],['ds-7','py-9','ml-3']]
};
for(const [k,py] of [['da',10],['de',15],['ds',20]]){
 for(let i=0;i<5;i++)plans[k].push([k+'-'+[9,10,11,12,14][i],'py-'+(py+i),'ma-'+k+'-'+(i+1)])
}
function interviewTask(s){return skillBank().find(d=>d.id===s.tasks[s.results.length])}
function finishInterview(s,reason){
 if(profile.liveInterview!==s)return;
 clearInterval(practiceClock);
 const time=Date.now();
 const report={...s,time,reason,score:s.results.reduce((n,r)=>n+r.points,0)};
 delete report.input;delete report.pick;delete report.defenses;
 profile.interviews=[report,...(profile.interviews||[])].slice(0,6);
 delete profile.liveInterview;saveProfile()
}
function interviewReport(s,i){
 const c=INTERVIEW_BANK[s.key][s.plan],final=s.results[3],prior=profile.interviews.slice(i+1).find(x=>x.key===s.key&&x.plan===s.plan&&x.minutes===s.minutes);
 const delta=prior?s.score-prior.score:0;
 const heading=`${title(s.key)} · ${s.score}/100 · ${date(s.time)}`;
 return `<details class="box" ${i?'':'id="debrief" open'}><summary>${heading}</summary>
 <p>Đề ${s.plan+1} · ${s.minutes} phút · ${s.reason} · ${Math.ceil((Math.min(s.time,s.ends)-s.start)/60000)} phút đã dùng.${prior?` So với cùng đề và thời lượng trước đó ${delta>=0?'+':''}${delta} điểm.`:''}</p>
 <div class="question"><b>${final?.points?'Phương án nghiệp vụ phù hợp':'Cần kiểm tra lại quyết định nghiệp vụ'}</b><p>Điểm tự động chỉ xét mã, kết quả tính và lựa chọn. Phần giải thích cần người đọc đánh giá.</p></div>
 ${rounds.map((label,j)=>{
 const r=s.results[j],d=skillBank().find(x=>x.id===s.tasks[j]);
 return `<div class="check ${r?.points===25?'':'miss'}"><b>${j+1}. ${label} · ${r?.points||0}/25</b><p>${h(r?.feedback||'Chưa nộp vòng này.')}</p>
 ${r?`<details><summary>Xem lại bài và thời gian · ${r.seconds} giây</summary><p>${h(d?.title||c.title)}</p><pre>${h(r.input)}</pre>${r.pick!==''?`<p>${h((d||c).options?.[r.pick])}</p>`:''}</details>`:''}
 ${d?link('practice/'+d.id,(r?.points===25?'Ôn lại':'Luyện lại')+' · '+h(d.title)+' →','go'):''}</div>`
 }).join('')}
 <h3>${h(c.title)}</h3><p>${h(c.brief)}</p>
 ${final?.pick?`<b>${h(c.followups[final.pick])}</b><p class="copy">${h(final.input)}</p>${Progress.available?`<button type="button" class="light" data-coach="${i}">Hỏi Qwen nên đào sâu điểm nào</button><p role="status"></p>`:''}`:''}
 <h3>Đối chiếu lập luận</h3><ul>${c.rubric.map(x=>`<li>${h(x)}</li>`).join('')}</ul>
 ${link('paths/'+s.key,'Xem lộ trình cá nhân →','go')}</details>`
}
function interviewPage(a){
 const s=profile.liveInterview;
 if(s&&Date.now()>=s.ends)finishInterview(s,'Hết giờ');
 if(profile.liveInterview)return activeInterview(s);
 const k=keys.includes(a)?a:keys.includes(profile.target)?profile.target:'da';
 const logs=profile.interviews||[];
 return `<h1>Phỏng vấn thử</h1><div class="tabs">${keys.map(x=>link('interview/'+x,title(x),k===x?'here':'')).join('')}</div>
 <div class="split"><section class="box"><small>ỨNG TUYỂN · ${title(k)}</small><h2>Chọn phiên phỏng vấn</h2>
 <label>Đề thi<select id="testPlan">${plans[k].map((ids,i)=>`<option value="${i}">Đề ${i+1} · ${h(INTERVIEW_BANK[k][i].title)}</option>`).join('')}</select></label>
 <label>Thời lượng<select id="duration">${[30,45,60,90,120].map(n=>`<option value="${n}" ${n===60?'selected':''}>${n} phút</option>`).join('')}</select></label>
 <p>Mỗi vòng 25 điểm. Bạn được chạy thử mã. Sau khi nộp vòng, câu trả lời được khóa. Đồng hồ vẫn chạy khi đóng trang. Hết giờ chỉ tính các vòng đã nộp.</p>
 ${btn('beginMock','Bắt đầu phỏng vấn →','primary').replace('<button','<button id="startInterview" data-key="'+k+'"')}</section>
 <section class="box"><h2>Trình tự phỏng vấn</h2><div id="roundPlan"></div></section></div>
 <h2>Lịch sử · ${logs.length} phiên gần nhất</h2>${logs.map(interviewReport).join('')||'<p>Sau phiên đầu tiên, bạn có thể xem lại mã, lý do sai và bài cần luyện.</p>'}`
}
function activeInterview(s){
 const n=s.results.length,d=interviewTask(s),c=INTERVIEW_BANK[s.key][s.plan];
 let brief='',editor='';
 if(d){
  brief=`<p class="copy">${h(d.brief)}</p>`;
  if(!n){
   job=jobFor(d);
   brief+=`<b>Cột trả về</b><pre>${h(d.columns.join(', '))}</pre>${tableControls()}${job.tables.map(t=>`<details><summary>${h(t.name)}</summary><p>${h(t.columns.join(', '))}</p></details>`).join('')}`
  }else if(n===1){
   brief+=`<b>Ví dụ đầu vào → đầu ra</b><pre>${h(JSON.stringify(d.cases[0].input))}\n→ ${h(JSON.stringify(d.cases[0].expected))}</pre><p>Python 3 cơ bản · Không import · Trả về từ hàm solve(rows).</p>`
  }else brief+=(d.type==='visual'?barChart(d):'')+grid(d.columns,d.rows);
  editor=n<2?`<textarea id="query" maxlength="5000" aria-label="${rounds[n]}" spellcheck="false">${h(s.input??d.starter??'')}</textarea><button type="button" class="light" id="tryRound">Chạy thử</button>`:
  `<label>${h(d.question)}<input id="query" maxlength="50" value="${h(s.input)}" inputmode="decimal"></label><small>Sai số cho phép ±${d.tolerance}</small><label>${h(d.decision)}${mockSelect('decision',d,s)}</label>`
 }else{
  brief=`<p>${h(c.brief)}</p><b>${h(c.question)}</b><ol>${c.options.map(o=>`<li>${h(o)}</li>`).join('')}</ol>`;
  editor=`<label>Phương án${mockSelect('verdictPick',c,s)}</label><label><span id="challenge"></span><textarea id="defense" maxlength="512" rows="7" placeholder="Nêu căn cứ, giới hạn và cách kiểm tra.">${h(s.input)}</textarea></label>`
 }
 return `<div class="row spread"><h1>${title(s.key)} · Vòng ${n+1}/4</h1><b class="pill" id="remaining"></b></div>
 <div class="split drillsplit" id="mock"><section class="box"><small>${rounds[n]}</small><h2>${h((d||c).title)}</h2>${brief}</section><section class="box">
 ${editor}<div id="mockOutput" role="status"></div><div class="actions"><button class="primary" id="commitRound">${n===3?'Nộp và xem kết quả':'Nộp vòng và tiếp tục →'}</button><button class="light" id="skipRound">Bỏ qua · 0 điểm</button></div>
 <small>Nộp xong không thể sửa. Khi bỏ qua, bạn vẫn được làm vòng sau.</small><div id="saved"></div></section></div>`
}
function mockSelect(id,d,s){
 return `<select id="${id}"><option value="">Chọn phương án</option>${d.options.map((o,i)=>`<option value="${i}" ${s.pick===String(i)?'selected':''}>${i+1}. ${h(o)}</option>`).join('')}</select>${id==='decision'?`<ol>${d.options.map(o=>`<li>${h(o)}</li>`).join('')}</ol>`:''}`
}
async function coach(button){
 const s=profile.interviews[+button.dataset.coach],r=s.results[3],out=button.nextElementSibling;
 button.disabled=true;out.textContent='Qwen đang đọc lập luận…';
 try{
  const res=await fetch('/api/dialogue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'review-'+s.key,role:String(s.plan),history:[INTERVIEW_BANK[s.key][s.plan].followups[r.pick].slice(0,512)],message:r.input,session:'interview'}),signal:AbortSignal.timeout(78000)});
  if(!res.ok)throw Error();
  out.textContent='Qwen đề nghị tự kiểm lại tiêu chí sau. '+(await res.json()).reply
 }catch{out.textContent='Qwen chưa phản hồi. Bạn có thể tự kiểm theo các tiêu chí bên dưới.'}
 finally{button.disabled=false}
}
function bindInterview(){
 const s=profile.liveInterview;
 if(!s){
  const start=$('#startInterview'),k=start.dataset.key,sel=$('#testPlan');
  sel.onchange=()=>{
   const items=plans[k][sel.value].map(id=>skillBank().find(d=>d.id===id));
   $('#roundPlan').innerHTML=[...items.map(d=>d.skill),'Phản biện theo phương án đã chọn'].map((x,i)=>`<h3>0${i+1} · ${rounds[i]}</h3><p>${h(x)}</p>`).join('')
  };sel.onchange();
  start.onclick=()=>{
   const plan=+sel.value,minutes=+$('#duration').value,start=Date.now();
   profile.liveInterview={key:k,plan,minutes,start,roundStart:start,ends:start+minutes*60000,tasks:plans[k][plan],results:[],pick:''};
   saveProfile();render()
  };
  $$('[data-coach]').forEach(b=>b.onclick=()=>coach(b));return
 }
 const n=s.results.length,d=interviewTask(s),c=INTERVIEW_BANK[s.key][s.plan],editor=$('#query')||$('#defense'),pick=$('#decision')||$('#verdictPick'),output=$('#mockOutput');
 if(n===0){showTable();$('#tablePick').onchange=()=>showTable(true);$('#findRow').oninput=()=>showTable()}
 const update=()=>{if(n===3)$('#challenge').textContent=c.followups[pick.value]||'Chọn phương án để nhận câu hỏi phản biện.'};
 const save=()=>{s.input=editor.value;s.pick=pick?.value??'';output.textContent='';Progress.save('profile',profile);update()};
 editor.oninput=save;
 if(pick)pick.onchange=()=>{
  if(n===3){s.defenses??={};s.defenses[s.pick??'']=editor.value;editor.value=s.defenses[pick.value]??''}
  save()
 };
 update();
 const expire=()=>{
  if(!editor.isConnected)return;
  const left=Math.ceil((s.ends-Date.now())/1000);
  if(left<=0){finishInterview(s,'Hết giờ');render();$('#debrief')?.scrollIntoView();return}
  $('#remaining').textContent='Còn '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 };
 practiceClock=setInterval(expire,500);expire();
 async function run(tryOnly,skip){
  if(editor.disabled)return;
  const input=editor.value,p=pick?.value??'';
  if(!skip&&(!input.trim()||(pick&&p==='')||(n===3&&!/\p{L}/u.test(input)))){output.textContent='Hãy hoàn thành câu trả lời trước khi nộp.';return}
  if(!skip&&n===2&&!/^[+-]?\d+(?:[.,]\d+)?$/.test(input.trim())){output.textContent='Cần một giá trị số.';return}
  if(Date.now()>=s.ends)return expire();
  editor.disabled=true;if(pick)pick.disabled=true;
  let points=0,feedback='Đã bỏ qua.',preview='';
  output.textContent='Đang kiểm tra…';
  try{
   if(!skip&&n===0){
    if(!/^(select|with)\b/i.test(input.trim()))throw Error('Mở đầu bằng SELECT hoặc WITH.');
    await sqlLibrary();
    const base=jobFor(d).tables;
    for(const tables of [base,variantFor(d,base)]){
     if(!editor.isConnected)return;
     const got=await workerQuery(input,tables);if(!editor.isConnected)return;
     if(tryOnly){preview=grid(got.columns,got.rows.slice(0,50));break}
     const diff=compareResults(got,await workerQuery(d.sql,tables));
     if(diff){feedback=(tables===base?'Dữ liệu gốc. ':'Dữ liệu biến thể. ')+diff;break}
     if(tables!==base){points=25;feedback='SQL khớp cả hai tập dữ liệu. '+d.why}
    }
   }else if(!skip&&n===1){
    const cases=tryOnly?d.cases.slice(0,1):d.cases;
    const {values}=await runPython(input,cases.map(x=>x.input));
    const count=cases.filter((x,i)=>sameValue(values[i],x.expected)).length;
    preview='<pre>'+h(JSON.stringify(values[0]))+'</pre>';points=Math.round(25*count/cases.length);
    feedback=`Đạt ${count}/${cases.length} ca. `+(count===cases.length?d.why:d.hints[0])
   }else if(!skip&&n===2){
    const good=Math.abs(Number(input.trim().replace(',','.'))-d.value)<=d.tolerance+1e-10;
    points=(good?10:0)+(+p===d.correct?15:0);
    feedback=(good?'Tính đúng. ':'Cần tính lại. ')+d.explain[p]
   }else if(!skip){
    points=+p===c.correct?25:0;feedback=c.feedback[p]
   }
   if(!editor.isConnected||profile.liveInterview!==s)return;
   if(Date.now()>=s.ends)return expire();
   if(tryOnly){output.innerHTML=preview;return}
   const now=Date.now();
   s.results.push({input,pick:p,points,feedback,seconds:Math.floor((now-s.roundStart)/1000)});
   s.roundStart=now;s.pick='';delete s.input;
   if(n===3)finishInterview(s,'Đã kết thúc');else saveProfile();
   render();if(n===3)$('#debrief')?.scrollIntoView()
  }catch(e){output.textContent=e.message}
  finally{editor.disabled=false;if(pick)pick.disabled=false}
 }
 $('#commitRound').onclick=()=>run(false,false);$('#skipRound').onclick=()=>run(false,true);
 if($('#tryRound'))$('#tryRound').onclick=()=>run(true,false)
}
