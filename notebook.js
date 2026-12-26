'use strict';
// Dedicated disposable worker. Only the synthetic case tables enter its database.
function queryWorker(){
 self.onmessage=async({data:{tables,query}})=>{
 try{
 const SQL=await initSqlJs(),db=new SQL.Database();
 db.run('BEGIN');
 for(const t of tables){
   db.run('CREATE TABLE "'+t.name+'" ('+t.columns.map((k,i)=>'"'+k+'" '+(typeof t.rows.find(r=>r[i]!=null)?.[i]==='number'?'NUMERIC':'TEXT')).join(',')+')');
   const ins=db.prepare('INSERT INTO "'+t.name+'" VALUES ('+t.columns.map(()=>'?').join(',')+')');
   for(const r of t.rows)ins.run(r);
   ins.free();
 }
 db.run('COMMIT');db.run('PRAGMA query_only=ON');
 const statements=db.iterateStatements(query);
 const stmt=statements.next().value,columns=stmt.getColumnNames(),rows=[];
 while(rows.length<201&&stmt.step())rows.push(stmt.get().map(x=>typeof x==='string'?x.slice(0,1200):x));
 // An evidence snapshot must describe one statement, even with comments or quoted semicolons.
 if(!statements.next().done)throw Error('Mỗi lần chỉ chạy một truy vấn. Hãy tách riêng từng câu rồi ghim từng kết quả.');
 db.close();postMessage({columns,rows});
 }catch(e){postMessage({error:e.message})}
 };
}
let currentWorker,runTimer,libPromise;
function stopRun(){
 currentWorker?.terminate();currentWorker=null;clearTimeout(runTimer)
}
function sqlLibrary(){
 if(window.sqliteWorkerSource)return Promise.resolve();
 return libPromise??=new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src='dist/sql-asm.js';el.onload=resolve;el.onerror=()=>{libPromise=null;reject(Error('Chưa tải được thư viện SQL.'))};document.head.append(el)
 })
}
function grid(columns,rows){
 return `<div class="scroll"><table><thead><tr>${columns.map(c=>`<th>${h(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${h(v??'NULL')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}
function csv(name,{columns,rows}){
 const quote=x=>'"'+(typeof x==='string'&&/^[\s]*[=+@-]/.test(x)?"'":"")+String(x??'').replaceAll('"','""')+'"';
 download(name+'.csv',[columns,...rows].map(row=>row.map(quote).join(',')).join('\r\n'))
}
function tableControls(){
 return `<div class="row tools"><select id="tablePick" aria-label="Bảng dữ liệu">${job.tables.map((t,i)=>`<option value="${i}">${h(t.name)} · ${num(t.rows.length)} dòng</option>`).join('')}</select>${btn('csv',icon('download',16)+' CSV','light')}</div><p id="dictionary" class="copy"></p><details class="source"><summary>Xem mẫu dữ liệu</summary><input type="search" id="findRow" placeholder="Tìm trong tất cả các dòng…" aria-label="Tìm trong bảng"><div id="grid"></div></details>`
}
function showTable(reset=false){
 const t=job.tables[+$('#tablePick').value];
 $('#dictionary').textContent=t.description;
 if(reset)$('#findRow').value='';
 const q=$('#findRow').value.trim().toLowerCase(),rows=t.rows.filter(r=>r.join(' ').toLowerCase().includes(q));
 $('#grid').innerHTML=`<small>Hiện ${Math.min(20,rows.length)} / ${num(rows.length)} dòng khớp</small>`+grid(t.columns,rows.slice(0,20))
}
function savedQueries(){
 return draft.proofs.length?`<details><summary>Truy vấn đã ghim (${draft.proofs.length}/4)</summary>${draft.proofs.map((p,i)=>`<div class="proof"><pre>${h(p.query)}</pre>${grid(p.columns,p.rows)}<div class="actions">${btn('reuse:'+i,'Soạn lại','light')}${btn('unpin:'+i,'Bỏ ghim','plain')}</div></div>`).join('')}</details>`:'';
}
function notebook(){
 return `<section class="box notebook">
 <div class="row spread"><h2>Kho dữ liệu</h2><small>${job.tables.length} bảng · Chỉ đọc</small></div>${tableControls()}
 <div class="row spread editorhead"><h3>Truy vấn SQL</h3>${btn('starter','Xem lệnh gợi ý','plain')}</div>
 <textarea spellcheck="false" id="query" aria-label="Truy vấn SQL" maxlength="8000">${h(draft.query??stage.starter)}</textarea>
 <div class="row spread tools"><small>SQLite · Ctrl + Enter</small>${btn('run','▶ &nbsp; Chạy truy vấn','primary')}</div>
 <div id="results" aria-live="polite"></div><div id="proofs">${savedQueries()}</div></section>`
}
let output;
function bindNotebook(){
 showTable();
 $('#tablePick').onchange=()=>showTable(true);
 $('#findRow').oninput=()=>showTable();
 $('#query').oninput=e=>{draft.query=e.target.value;saveWork();if(output)markStale()};
 $('#query').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();execute()}};
 if(output)results();
}
function markStale(){
 const stale=output.query!==$('#query').value.trim();
 $('#stale').hidden=!stale;
 const csvButton=$('[data-act="resultCsv"]');
 if(csvButton)csvButton.disabled=stale;
}
async function execute(){
 const query=$('#query').value.trim(),target=$('#results'),button=$('[data-act="run"]');
 if(button.disabled)return;
 output=null;
 if(!/^(select|with)\b/i.test(query)){target.textContent='Bắt đầu bằng SELECT hoặc WITH. Mỗi lần chỉ chạy một câu.';return}
 button.disabled=true;target.textContent='Đang tính trên dữ liệu mô phỏng…';
 const fail=msg=>{if(!target.isConnected)return;stopRun();button.disabled=false;target.textContent=msg};
 try{
  await sqlLibrary();if(!target.isConnected)return;
  const url=URL.createObjectURL(new Blob([window.sqliteWorkerSource,'\n(',queryWorker.toString(),')()'],{type:'text/javascript'}));
  const w=currentWorker=new Worker(url);URL.revokeObjectURL(url);
  runTimer=setTimeout(()=>fail('Quá 10 giây. Kiểm tra điều kiện JOIN và thử lọc dữ liệu.'),10000);
  w.onerror=()=>fail('Công cụ SQL gặp lỗi. Hãy thử lại.');
  w.onmessage=({data:r})=>{
   if(!target.isConnected||w!==currentWorker)return;
   if(r.error){fail('Lỗi SQL · '+r.error);return}
   stopRun();button.disabled=false;output={query,columns:r.columns,rows:r.rows.slice(0,200),more:r.rows.length>200};results()
  };
  w.postMessage({tables:job.tables,query});
 }catch(e){fail(e.message)}
}
function results(){
 const {columns,rows,more,query}=output;
 const series=columns.map((name,i)=>({name,i})).filter(({i})=>rows.length>1&&rows.every(r=>typeof r[i]==='number'));
 $('#results').innerHTML=`<p id="stale" class="warning" ${$('#query').value.trim()===query?'hidden':''}>Đang xem kết quả của truy vấn trước khi sửa.</p>
 <h3>${more?'200 dòng đầu':rows.length+' dòng kết quả'}</h3>${grid(columns,rows)}
 ${series.length?`<details><summary>Biểu đồ so sánh · tối đa 15 dòng</summary><select id="series" aria-label="Chỉ số">${series.map(s=>`<option value="${s.i}">${h(s.name)}</option>`).join('')}</select><div id="plot"></div></details>`:''}
 ${rows.length?`<div class="actions">${btn('attach','＋ Ghim làm bằng chứng','primary')}${btn('resultCsv','Xuất CSV','light')}</div><small>Ghim câu SQL và tối đa 12 dòng đầu vào bài bàn giao. Tối đa 4 truy vấn mỗi chặng.</small>`:''}`;
 markStale();
 if(series.length){
  const picker=$('#series');
  picker.selectedIndex=series.length-1;
  picker.onchange=()=>{
   const i=+picker.value,subset=rows.slice(0,15),max=Math.max(1,...subset.map(r=>Math.abs(r[i])));
   $('#plot').innerHTML=subset.map((r,n)=>`<div class="plot"><span>${h(r[i?0:1]??n+1)}</span><div><i style="width:${Math.abs(r[i])/max*100}%;background:${r[i]<0?'#bc6141':'#157969'}"></i></div><b>${num(r[i])}</b></div>`).join('')
  };picker.onchange()
 }
}
function attach(){
 if(!output||output.query!==$('#query').value.trim())return toast('Chạy lại truy vấn đang soạn trước khi ghim.');
 const existing=draft.proofs.findIndex(p=>p.query===output.query);
 if(existing<0&&draft.proofs.length===4)return toast('Bỏ ghim một truy vấn trước khi thêm.');
 const proof={query:output.query,columns:output.columns,rows:output.rows.slice(0,12)};
 if(new TextEncoder().encode(JSON.stringify(proof)).length>12000)return toast('Hãy rút gọn kết quả hoặc giảm số cột trước khi ghim.');
 if(existing<0)draft.proofs.push(proof);else draft.proofs[existing]=proof;
 saveWork(true);$('#proofs').innerHTML=savedQueries();toast('Đã ghim kết quả vào bài bàn giao.');
}
