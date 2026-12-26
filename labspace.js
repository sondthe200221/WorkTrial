'use strict';
// Persist the code and notes, never the derived data or a running worker.
function labspacePage(a){
 const d=LAB_PROJECTS.find(item=>item.id===a);
 if(!d)return `<h1>Phòng thí nghiệm dữ liệu</h1>
 <p>Chọn một đề bài, khám phá dữ liệu bằng SQL và Python rồi xuất báo cáo. Sổ làm việc lưu riêng cho từng đề.</p>
 <div class="tools row"><input id="labSearch" type="search" aria-label="Tìm sổ" placeholder="Tìm đề, nghiệp vụ…"><select id="labFilter" aria-label="Loại dự án"><option value="all">Tất cả đề bài</option><option value="full">Dự án dài</option><option value="mini">Phân tích nhanh</option><option value="mine">Sổ đang làm</option></select>
 <select id="labRole" aria-label="Vị trí"><option value="">Mọi vị trí</option>${keys.map(k=>`<option value="${k}">${h(title(k))}</option>`).join('')}</select></div>
 <div id="labList" class="cards"></div>`;
 const r=profile.labspaces?.[d.id]||{};
 job=jobFor(d);
 const opts=job.tables.map((t,i)=>`<option value="${i}">${h(t.name)} · ${num(t.rows.length)} dòng</option>`).join('');
 return `<div class="row spread">${link('labspace','← Phòng thí nghiệm','go')}<span id="saved"></span></div>
 <h1>${h(d.title)}</h1>
 <div class="split drillsplit" id="labBook"><section class="box">
 <small>${h(title(d.key))} · ${d.mini?'Phân tích nhanh':'Dự án dài'} · ${d.minutes} phút</small>
 <p class="copy">${h(d.brief)}</p><h3>Sản phẩm cần bàn giao</h3><ol>${d.deliverables.map(t=>`<li>${h(t)}</li>`).join('')}</ol>
 <h3>Từ điển dữ liệu</h3>${tableControls()}
 <p>Thay đổi bảng xem trước không làm đổi đầu vào của ô Python.</p>
 <div class="returnShift"><small>CA LÀM VIỆC LIÊN QUAN</small><p>${h(job.title)}</p>${link(d.key,'Vào ca '+title(d.key)+' →','go')}</div></section>
 <section class="box"><h2>Sổ phân tích</h2>
 <p>Mã, ghi chú và mục tự kiểm được lưu tự động. Sau khi mở lại sổ, hãy chạy lại các ô để tái tạo kết quả.</p>
 <div class="labCell"><h3>01 · Truy vấn SQL</h3>
 <textarea class="labCode" rows="7" spellcheck="false" maxlength="5200" id="labSql" aria-label="Truy vấn SQL">${h(r.sql??d.starter)}</textarea>
 <div class="row spread"><small>SQLite · Ctrl + Enter</small><button id="runLabSql" class="primary">Chạy SQL</button></div>
 <div id="labSqlOut" role="status"></div></div>
 <div class="labCell"><h3>02 · Phân tích Python</h3>
 <label>Đầu vào của solve(rows)<select id="labInput">${opts}<option value="sql">Kết quả của ô SQL</option></select></label>
 <p>Python cơ bản, không import. Mỗi phần tử của rows là một danh sách theo thứ tự cột bên dưới. Dùng return để trả kết quả.</p>
 <pre id="labColumns"></pre>
 <textarea class="labCode" rows="9" spellcheck="false" maxlength="5200" id="labPy" aria-label="Mã Python">${h(r.py??d.python)}</textarea>
 <div class="row spread"><small>Skulpt · Ctrl + Enter</small><button id="runLabPy" class="primary">Chạy Python</button></div>
 <div id="labPyOut" role="status"></div></div>
 <div class="labCell"><h3>03 · Kết luận và đề xuất</h3>
 <textarea id="labNote" rows="7" maxlength="4600" aria-label="Ghi chú phân tích" placeholder="Kết luận nào có bằng chứng? Ai cần hành động? Nêu giới hạn và cách kiểm lại.">${h(r.note)}</textarea>
 <h3>Tự kiểm trước khi gửi</h3>
 <div id="labReview">${d.rubric.map((item,i)=>`<label class="row"><input type="checkbox" style="width:auto" ${r.review?.[i]?'checked':''}><span style="flex:1">${h(item)}</span></label>`).join('')}</div>
 <p id="labScore"></p><div role="alert" id="labWarning"></div>
 <div class="actions"><button id="exportLab" class="primary">${icon('download',16)} Xuất báo cáo .txt</button></div></div>
 </section></div>`
}
function bindLabspace(a){
 const d=LAB_PROJECTS.find(item=>item.id===a);
 const drafts=profile.labspaces??={};
 if(!d){
  const filter=()=>{
   const mode=$('#labFilter').value,k=$('#labRole').value;
   const term=$('#labSearch').value.trim().toLowerCase();
   const items=LAB_PROJECTS.filter(x=>[x.title,x.brief,...x.deliverables].join(" ").toLowerCase().includes(term)&&(!k||x.key===k)&&(mode==='mine'?!!drafts[x.id]:mode==='all'||x.mini===(mode==='mini')));
   if(mode==='mine')items.sort((x,y)=>drafts[y.id].time-drafts[x.id].time);
   $('#labList').innerHTML=items.map(item=>{
    const draft=drafts[item.id];
    return `<article class="card"><small>${h(title(item.key))} · ${item.dataset==='field'?'Bộ mới · ':''} ${item.mini?'Phân tích nhanh':'Dự án dài'}</small>
    <h2>${link('labspace/'+item.id,h(item.title))}</h2><p>${h(item.brief)}</p>
    ${draft?`<small>Đã lưu ${date(draft.time)} · Tự kiểm ${draft.review.filter(Boolean).length}/${item.rubric.length}</small>`:''}
    <div class="row spread cardfoot"><span>${item.minutes} phút</span>${link('labspace/'+item.id,draft?'Mở lại sổ →':'Mở đề →','go')}</div></article>`
   }).join('')||'<p>Chưa có sổ phù hợp. Thử chọn tất cả đề bài.</p>'
  };
  $('#labSearch').oninput=filter;$('#labFilter').onchange=$('#labRole').onchange=filter;filter();return
 }
 const root=$('#labBook'),tables=job.tables,sql=$('#labSql'),py=$('#labPy'),note=$('#labNote'),input=$('#labInput');
 const sqlBox=$('#labSqlOut'),pyBox=$('#labPyOut'),runSql=$('#runLabSql'),runPy=$('#runLabPy'),review=$$('#labReview input');
 let data=null,analysis=null,sqlRevision=0,pyRevision=0;
 input.value=drafts[d.id]?.input??String(d.table);
 if(!input.value)input.value=String(d.table);
 $('#tablePick').value=String(d.table);showTable();
 $('#tablePick').onchange=()=>showTable(true);$('#findRow').oninput=()=>showTable();
 const source=()=>input.value==='sql'?data:tables[Number(input.value)];
 function columns(){
  $('#labColumns').textContent=source()?.columns.map((s,i)=>`[${i}] ${s}`).join(' · ')||'Chạy SQL trước khi phân tích.'
 }
 function score(){
  $('#labScore').textContent=`Đã tự kiểm ${review.filter(el=>el.checked).length}/${review.length} mục. Cần người nhận đánh giá lập luận.`
 }
 function save(now=false){
  const draft={sql:sql.value,py:py.value,input:input.value,note:note.value,review:review.map(el=>el.checked),time:Date.now()};
  const tooLarge=new TextEncoder().encode(JSON.stringify({...drafts,[d.id]:draft})).byteLength>=320*1024;
  $('#labWarning').textContent=tooLarge?'Sổ quá dung lượng lưu. Xuất báo cáo và rút gọn mã hoặc ghi chú. Mọi thay đổi kể từ bản lưu cuối chỉ còn trên màn hình.':'';
  if(tooLarge){$('#saved').textContent='Chưa lưu';return}
  drafts[d.id]=draft;
  if(now)saveProfile();else Progress.save('profile',profile)
 }
 function invalidatePy(message='Đầu vào đã đổi. Hãy chạy lại Python.'){
  pyRevision++;analysis=null;pyBox.textContent=message
 }
 function invalidateSql(message='Truy vấn đã sửa. Hãy chạy lại SQL.'){
  sqlRevision++;data=null;sqlBox.textContent=message;
  if(input.value==='sql'){invalidatePy();columns()}
 }
 sql.oninput=()=>{invalidateSql();save()};
 py.oninput=()=>{invalidatePy('Mã đã sửa. Hãy chạy lại Python.');save()};
 input.onchange=()=>{invalidatePy();columns();save()};
 note.oninput=()=>save();
 review.forEach(el=>el.onchange=()=>{score();save(true)});
 function displaySql(){
  const {rows,columns:cols}=data;
  const message=rows.length>200?'Kết quả vượt 200 dòng. Hãy lọc hoặc tổng hợp trước khi chuyển sang Python.':`${rows.length} dòng.`;
  sqlBox.innerHTML=`<p>${message} Hiện ${Math.min(20,rows.length)} dòng đầu.</p>`+grid(cols,rows.slice(0,20));
  const measures=cols.map((c,i)=>i).filter(i=>rows.length&&rows.every(row=>Number.isFinite(row[i])&&row[i]>=0));
  if(cols.length<2||!measures.length){sqlBox.insertAdjacentHTML('beforeend','<small>Để vẽ biểu đồ, trả về một cột nhãn và một cột số không âm.</small>');return}
  const options=ids=>ids.map(i=>`<option value="${i}">${h(cols[i])}</option>`).join('');
  sqlBox.insertAdjacentHTML('beforeend',`<div class="row tools"><select id="labX" aria-label="Nhãn biểu đồ">${options(cols.map((c,i)=>i))}</select><select id="labY" aria-label="Giá trị biểu đồ">${options(measures)}</select></div><div id="labChart"></div>`);
  const x=$('#labX'),y=$('#labY');
  y.value=String(measures.find(i=>i!==0)??0);x.value=y.value==='0'?'1':'0';
  const plot=()=>{
   const i=+x.value,j=+y.value;
   $('#labChart').innerHTML=i===j?'Hãy chọn hai cột khác nhau.':(rows.length>12?'<small>Biểu đồ 12 dòng đầu</small>':'')+barChart({columns:[cols[i],cols[j]],rows:rows.slice(0,12).map(row=>[row[i],row[j]])})
  };
  x.onchange=y.onchange=plot;plot()
 }
 async function run(kind){
  if(runSql.disabled||runPy.disabled)return;
  const isSql=kind==='sql',editor=isSql?sql:py,box=isSql?sqlBox:pyBox,code=editor.value;
  if(isSql)invalidateSql('Đang chạy SQL…');else invalidatePy('Đang chạy Python…');
  const rev=isSql?sqlRevision:pyRevision;
  const current=()=>root.isConnected&&editor.value===code&&rev===(isSql?sqlRevision:pyRevision);
  runSql.disabled=runPy.disabled=true;
  try{
   if(isSql){
    if(!/^(select|with)\b/i.test(code.trim()))throw Error('Chỉ chạy một câu SELECT hoặc WITH.');
    await sqlLibrary();if(!current())return;
    const result=await workerQuery(code.trim(),tables);if(!current())return;
    data=result;displaySql();columns()
   }else{
    if(!source())throw Error('Hãy chạy SQL trước hoặc chọn bảng gốc.');
    if(input.value==='sql'&&data.rows.length>200)throw Error('Thu gọn kết quả SQL còn tối đa 200 dòng.');
    if(!code.trim())throw Error('Hãy viết hàm solve(rows).');
    const result=await runPython(code,[source().rows]);if(!current())return;
    analysis={result:result.values[0],log:result.log};
    pyBox.innerHTML=`<p>Đã xử lý ${num(source().rows.length)} dòng.</p><pre>${h(JSON.stringify(analysis.result,null,2)??'None')}</pre>`+(analysis.log?`<pre>${h(analysis.log)}</pre>`:'')
   }
   save(true)
  }catch(e){if(current()){if(isSql)data=null;else analysis=null;box.textContent=e.message}}
  finally{runSql.disabled=runPy.disabled=false}
 }
 for(const [editor,button,kind] of [[sql,runSql,'sql'],[py,runPy,'py']]){
  button.onclick=()=>run(kind);
  editor.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run(kind)}}
 }
 $('#exportLab').onclick=()=>{
  save(true);
  const empty='Chưa có kết quả hiện hành. Cần chạy lại ô.';
  const sqlText=data?[data.rows.length>200?'Trích 200 dòng đầu':'Số dòng '+data.rows.length,JSON.stringify(data.columns),...data.rows.slice(0,200).map(r=>JSON.stringify(r))].join('\n'):empty;
  download(`WorkTrial-${d.id}-${Date.now()}.txt`,[
   d.title,title(d.key),date(Date.now()),d.brief,...d.deliverables,
   '\n01 · SQL',sql.value,sqlText,
   '\n02 · Python',input.selectedOptions[0].textContent,py.value,analysis?JSON.stringify(analysis.result)??'None':empty,analysis?.log||'',
   '03 · Kết luận và đề xuất',note.value,'\nTự kiểm của người học',...d.rubric.map((s,i)=>(review[i].checked?'[x] ':'[ ] ')+s)
  ].join('\n'))
 };
 columns();score();Progress.status()
}
