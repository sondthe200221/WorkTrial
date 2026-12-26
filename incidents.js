'use strict';
const incidentById=id=>FIELD_CASES.find(c=>c.id===id);
const incidentLog=id=>profile.incidents?.[id]||{};
const incidentPassed=r=>!!r?.verified&&r.actionOK&&r.followOK;
function incidentStatus(r){
 if(r.pending)return 'Chờ xử lý tiếp';
 if(r.editing)return 'Đang phân tích';
 if(r.last)return incidentPassed(r.last)?'Đã kiểm tra':'Cần sửa';
 return r.query?'Đang phân tích':'Chưa bắt đầu'
}
function caseHub(id){
 const c=incidentById(id);
 if(c)return incidentPage(c);
 const n=FIELD_CASES.filter(c=>incidentPassed(incidentLog(c.id).last)).length;
 return `<div class="row spread"><h1>Trải nghiệm công việc thực tế</h1>${link('trial','Thử quyết định nhanh →','light')}</div>
 <div class="tabs">${link('cases','Ca độc lập · '+FIELD_CASES.length,id==='projects'?'':'here')}${link('cases/projects','Dự án dài · 9 chặng',id==='projects'?'here':'')}</div>`+
 (id==='projects'?catalogue().replace(/<h1>.*?<\/h1>/,''):`<section class="practiceBar"><div class="row spread"><strong>${n}/${FIELD_CASES.length} ca vượt kiểm tra</strong><span>15–25 phút mỗi ca</span></div><p>Kiểm chứng số liệu bằng SQL, chọn phương án rồi xử lý tin mới từ đồng nghiệp. Các con số về hậu quả là mô phỏng.</p></section>
 <div class="tools filters"><input type="search" id="incidentSearch" placeholder="Tìm theo vấn đề hoặc người giao việc…" aria-label="Tìm ca">
 <select id="incidentRole" aria-label="Chọn nghề"><option value="">Mọi vị trí</option>${keys.map(k=>`<option value="${k}">${title(k)}</option>`).join('')}</select>
 <select id="incidentProgress" aria-label="Lọc tiến độ"><option value="">Mọi trạng thái</option>${['Chưa bắt đầu','Đang phân tích','Chờ xử lý tiếp','Cần sửa','Đã kiểm tra'].map(x=>`<option>${x}</option>`).join('')}</select></div>
 <section class="box" id="incidentList"></section>`)
}
function incidentHistory(c,m){
 return `<div class="check ${incidentPassed(m)?'':'miss'}"><b>${date(m.time)} · ${incidentPassed(m)?'Đã qua kiểm tra tự động':'Còn điểm cần sửa'}</b>
 <p>${m.verified?'Số liệu khớp trên cả hai tập.':'Số liệu chưa được chứng minh trên cả hai tập.'} ${m.actionOK?'Xử lý ban đầu phù hợp.':'Xem lại xử lý ban đầu.'} ${m.followOK?'Cập nhật đúng theo tin mới.':'Cần đổi cách ứng phó với tin mới.'}</p></div>
 <h3>${h(c.owner)} · Sau bàn giao</h3>
 <p><b>${h(c.choices[m.action])}</b></p><p>${h(c.impacts[m.action])}</p><p class="copy">${h(m.memo)}</p>
 <details><summary>Truy vấn đã nộp · Kết quả ${h(m.amount)}</summary><pre>${h(m.query)}</pre></details>
 <h3>Thông tin phát sinh</h3><p>${h(c.arrival)}</p><b>${h(c.follow[m.follow])}</b><p class="copy">${h(m.repair)}</p>
 <div class="question">${h(c.check)}</div>
 <details><summary>Đối chiếu cách tính và phương án đề xuất</summary><pre>${h(c.sql)}</pre><p>Kết quả gốc ${num(c.expected)}. ${h(c.choices[c.correct])}. ${h(c.follow[c.answer])}.</p></details>
 <p>Phần giải trình cần người đọc đánh giá. Việc qua kiểm tra không có nghĩa người nhận đã xác nhận bản sửa.</p>`
}
function incidentPage(c){
 const r=incidentLog(c.id),m=r.pending;
 job=jobFor(c);
 const head=`<div class="row spread">${link('cases','← Danh sách ca','go')}<span id="saved"></span></div><h1>${h(c.title)}</h1>`;
 const send=(choices,label)=>`<label>${label}<select id="incidentPick"><option value="">Chọn phương án</option>${choices.map((o,i)=>`<option value="${i}" ${r.pick===String(i)?'selected':''}>${i+1}. ${h(o)}</option>`).join('')}</select></label><ol>${choices.map(o=>`<li>${h(o)}</li>`).join('')}</ol>
 <label>${m?'Gửi bản cập nhật cho người nhận':'Giải thích căn cứ của quyết định'}<textarea id="incidentMemo" rows="4" maxlength="700" placeholder="Nêu căn cứ, rủi ro và việc tiếp theo.">${h(r.memo)}</textarea></label>
 <div class="actions"><button class="primary" id="incidentSubmit">${m?'Gửi bản cập nhật':'Bàn giao và xem hậu quả'}</button></div><p role="alert" id="incidentAlert"></p>`;
 if(m)return head+`<div class="split drillsplit"><section class="box"><small>BƯỚC 2 / 2 · HỆ QUẢ MÔ PHỎNG</small><h2>${h(c.owner)}</h2>
 <p>${h(c.choices[m.action])}</p><div class="check ${m.actionOK?'':'miss'}">${h(c.impacts[m.action])}</div>
 <p>${m.verified?'Kết quả đã khớp trên hai tập dữ liệu.':`Bạn gửi ${h(m.amount)}. ${h(m.problem)} Người nhận cần kiểm chứng lại trước khi chốt.`}</p><pre>${h(m.query)}</pre><p class="copy">${h(m.memo)}</p></section>
 <section class="box"><small>TIN NHẮN MỚI</small><h2>${h(c.owner)}</h2><p>${h(c.arrival)}</p>${send(c.follow,'Bạn cập nhật đề xuất thế nào?')}</section></div>`;
 if(r.last&&!r.editing)return head+`<section class="box" id="incidentResult">${incidentHistory(c,r.last)}
 ${r.before?`<h3>So với lần trước</h3><p>Trước ${r.before.amount===r.last.amount?'và sau cùng kết quả':h(r.before.amount)+' → '+h(r.last.amount)}. ${r.before.query===r.last.query?'Giữ truy vấn cũ.':'Đã thay truy vấn.'}</p><details><summary>Xem bản trước</summary>${incidentHistory(c,r.before)}</details>`:''}
 <div class="actions"><button class="primary" id="incidentRetry">Làm lại từ đầu ca</button>${link('labspace/field-'+c.key+'-1','Mở sổ phân tích →','light')}${link('cases','Ca tiếp theo →','go')}</div></section>`;
 return head+`<div class="split drillsplit"><section class="box"><small>BƯỚC 1 / 2 · ${title(c.key)}</small><h2>${h(c.owner)}</h2>
 <p>${h(c.question)}</p><div class="question">${h(c.rule)}</div><h3>Nguồn dữ liệu</h3>${tableControls()}
 ${job.tables.map(t=>`<details><summary>${t.name}</summary><pre>${h(t.columns.join(', '))}</pre></details>`).join('')}</section>
 <section class="box"><h2>Kiểm chứng bằng SQL</h2><p>Trả một dòng, một số. Truy vấn sẽ được đối chiếu trên hai bộ dữ liệu.</p>
 <textarea id="query" maxlength="2400" aria-label="SQL xử lý ca" spellcheck="false" placeholder="SELECT ...">${h(r.query)}</textarea>
 <button id="incidentRun" class="light">Chạy thử SQL</button><div role="status" id="incidentOutput"></div>${send(c.choices,'Đề xuất ban đầu')}</section></div>`
}
function bindIncidents(id){
 const c=incidentById(id);
 if(!c){
  if(id==='projects')return;
  const display=()=>{
   const q=$('#incidentSearch').value.trim().toLowerCase(),k=$('#incidentRole').value,status=$('#incidentProgress').value;
   const items=FIELD_CASES.filter(x=>(!k||x.key===k)&&(!status||status===incidentStatus(incidentLog(x.id)))&&[x.title,x.owner,x.question,title(x.key)].join(' ').toLowerCase().includes(q));
   $('#incidentList').innerHTML=items.map(x=>link('cases/'+x.id,`<span><b>${h(x.title)}</b><small>${title(x.key)} · ${h(x.owner)}</small></span><small>${incidentStatus(incidentLog(x.id))}</small><span>Mở ca →</span>`,'drillRow')).join('')||'Không có ca phù hợp.'
  };
  $$('.filters input,.filters select').forEach(el=>el.oninput=display);display();return
 }
 const r=(profile.incidents??={})[c.id]??={};
 const reload=()=>{saveProfile();render()};
 if($('#incidentRetry')){
  $('#incidentRetry').onclick=()=>{r.editing=true;r.query=r.last.query;reload()};return
 }
 const submit=$('#incidentSubmit'),pick=$('#incidentPick'),memo=$('#incidentMemo'),warn=$('#incidentAlert'),edit=$('#query'),out=$('#incidentOutput'),preview=$('#incidentRun');
 const save=()=>{r.memo=memo.value;r.pick=pick.value;if(edit)r.query=edit.value;Progress.save('profile',profile);warn.textContent=''};
 pick.onchange=save;memo.oninput=save;
 async function calculate(commit){
  const query=edit.value.trim();
  if(!/^(select|with)\b/i.test(query)){warn.textContent='Hãy bắt đầu bằng SELECT hoặc WITH.';return}
  submit.disabled=preview.disabled=pick.disabled=memo.disabled=edit.disabled=true;
  out.textContent='Đang chạy…';warn.textContent='';
  try{
   await sqlLibrary();if(!edit.isConnected)return;
   const got=await workerQuery(query,fieldData(c.key));if(!edit.isConnected)return;
   out.innerHTML=grid(got.columns,got.rows.slice(0,20));
   if(!commit)return;
   const one=x=>x.columns.length===1&&x.rows.length===1&&Number.isFinite(x.rows[0][0]);
   if(!one(got))throw Error('Cần trả một dòng và một cột số.');
   const amount=got.rows[0][0];
   let problem=amount===c.expected?'':`Sổ gốc cho kết quả ${num(c.expected)}.`;
   if(!problem){
    const changed=fieldData(c.key,true),ref=await workerQuery(c.sql,changed);if(!edit.isConnected)return;
    const variant=await workerQuery(query,changed);if(!edit.isConnected)return;
    if(!one(variant)||variant.rows[0][0]!==ref.rows[0][0])problem='Kết quả không còn khớp khi đổi mẫu.'
   }
   r.pending={query,amount,problem,verified:!problem,action:+pick.value,actionOK:+pick.value===c.correct,memo:memo.value};
   delete r.query;delete r.memo;delete r.pick;reload()
  }catch(e){out.textContent='';warn.textContent=e.message}
  finally{submit.disabled=preview.disabled=pick.disabled=memo.disabled=edit.disabled=false}
 }
 if(edit){
  showTable();$('#tablePick').onchange=()=>showTable(true);$('#findRow').oninput=()=>showTable();
  edit.oninput=()=>{out.innerHTML='';save()};preview.onclick=()=>calculate(false)
 }
 submit.onclick=()=>{
  if(!pick.value||!/\p{L}/u.test(memo.value)){warn.textContent='Chọn một phương án và viết lời giải thích.';return}
  if(!r.pending)return calculate(true);
  r.before=r.last;r.last={...r.pending,follow:+pick.value,followOK:+pick.value===c.answer,repair:memo.value,time:Date.now()};
  delete r.pending;delete r.memo;delete r.pick;delete r.editing;reload()
 };
 Progress.status()
}
