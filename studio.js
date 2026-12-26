'use strict';
const $=s=>document.querySelector(s);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const main=$('main'),modal=$('dialog');
const tracks={
 analyst:['Phân tích dữ liệu','SQL · CSV','M4 18V9h4v9zM10 18V3h4v15zM16 18v-6h4v6z'],
 ba:['Phân tích nghiệp vụ','Đặc tả · Nghiệm thu','M4 3h11l5 5v13H4zM14 3v6h6M8 13h8M8 17h5'],
 qa:['Kiểm thử phần mềm','Giỏ hàng · Phiếu lỗi','M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6M6 10l3 3 5-6'],
 marketing:['Tiếp thị hiệu suất','Quảng cáo · CRM','M3 9h5l12-5v15L8 14H3zM6 14l2 6h4l-2-5'],
 operations:['Điều phối đơn hàng','5 nhiệm vụ · Qwen tùy chọn','M2 7l10-5 10 5v11l-10 4-10-4zM2 7l10 5 10-5M12 12v10M7 5l10 5']
};
const icon=key=>{const id=key.replace(/2$/,'');return '<span class="icon '+id+'"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+tracks[id][2]+'"/></svg></span>';}
function load(id){return Progress.read(id)}
function button(action,label,cls=''){return '<button type="button" class="'+cls+'" data-do="'+action+'">'+label+'</button>'}
function download(name,text){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:name.endsWith('.csv')?'text/csv':'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function grid(columns,rows){
 return '<div class="scroll"><table><thead><tr>'+columns.map(c=>'<th>'+h(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+h(x??'NULL')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function show(title,html){
 modal.innerHTML='<div class="line"><h2>'+h(title)+'</h2>'+button('close','Đóng')+'</div>'+html;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
/* CLASSROOM */
let id,c,state,fields,worker,sqlTimer;
function save(now=false){Progress.save(id,state,now)}
function route(){
 if(Progress.blocked)return welcome();
 Progress.refreshGuest('operations');
 if(modal.open)modal.close();
 worker?.terminate();clearTimeout(sqlTimer);window.scrollTo(0,0);
 id=location.hash.slice(1);c=Object.hasOwn(CASES,id)?CASES[id]:null;
 if(id==='operations'&&window.embeddedOps){
   $('#actions').innerHTML='';
   main.innerHTML='<iframe title="Điều phối đơn hàng" style="display:block;border:0;position:fixed;inset:0;width:100%;height:100%;background:white"></iframe>';
   main.firstChild.srcdoc=window.embeddedOps;return;
 }
 if(!c)return home();
 document.title=c.title+' · WorkTrial';
 state=load(id);if(!Number.isInteger(state.step)||!c.steps[state.step])state.step=0;state.values??={};state.history??=[];state.asked??=[];
 fields=c.steps.flatMap(t=>t.fields);
 fields.forEach(f=>state.values[f.id]??=f.type==='checkboxes'?[]:'');
 $('#actions').innerHTML='<a href="#">← Vị trí</a>'+button('history','Lịch sử')+button('export','Tải bài','primary');
 main.innerHTML='<section class="desk"><div class="row heading">'+icon(id)+'<div><small>'+h(c.title)+' &nbsp; / &nbsp; '+c.minutes+' phút</small><h1>'+h(c.subtitle)+'</h1></div></div>'+
 '<section class="brief"><strong>'+h(c.sender)+'</strong><p>'+h(c.brief)+'</p></section>'+
 '<div class="split"><section class="panel resources"><div class="line"><h2>Hồ sơ công việc</h2><span>Mô phỏng</span></div><div class="tabs">'+[...c.sources.map((s,i)=>[i,s.title]),...(c.sql?[["sql","Chạy SQL"]]:[]),["team","Hỏi đồng nghiệp"]].map(([v,t])=>'<button data-source="'+v+'">'+h(t)+'</button>').join('')+'</div><div id="source"></div></section>'+
 '<section class="panel task"><div class="line"><h2>Bài bàn giao</h2><span id="saved">Lưu trên máy</span></div><nav></nav><div id="step"></div></section></div></section>';
 $('.brief').insertAdjacentHTML('beforeend',button('toTask','Đến bài bàn giao ↓','jump'));
 $('.task').insertAdjacentHTML('afterbegin',button('toSources','Xem hồ sơ ↑','jump'));
 addShift();source(0);step(state.step);Progress.status();
 if(id==='marketing'&&!state.forecastSnapshot)document.querySelector('[data-source="3"]').disabled=true;
}
async function enableQuestions(panel){
 if(!/^https?:$/.test(location.protocol))return;
 try{
 const status=await (await fetch('/api/status')).json();
 if(!panel.isConnected||!status.enabled||status.provider!=='qwen4')return;
 const people=c.contacts;
 panel.insertAdjacentHTML('afterbegin','<form><p>Qwen trên máy sẽ tìm câu trả lời phù hợp trong kịch bản của đồng nghiệp bạn chọn.</p><select aria-label="Người nhận">'+people.map((p,i)=>'<option value="'+i+'">'+h(p.name)+' · '+h(p.role)+'</option>').join('')+'</select><textarea required maxlength="300" aria-label="Câu hỏi" placeholder="Bạn muốn làm rõ điều gì?"></textarea><button class="primary">Hỏi đồng nghiệp</button><p role="status"></p></form>');
 const form=panel.querySelector('form'),out=form.querySelector('p[role=status]');
 form.onsubmit=async e=>{
 e.preventDefault();const role=Number(form.querySelector('select').value),message=form.querySelector('textarea').value.trim();
 if(!message||/@|(?:\d[\s.-]*){8}/.test(message)){out.textContent='Nhập câu hỏi và bỏ thông tin liên hệ.';return}
 const btn=form.querySelector('button');btn.disabled=true;out.textContent='Đang tìm câu trả lời…';
 try{
 const res=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:id,role,message,session:'practice'}),signal:AbortSignal.timeout(65000)});
 if(res.status===422){out.textContent='Chưa rõ ý. Hãy thử hỏi cách khác hoặc chọn câu bên dưới.';return}
 if(!res.ok)throw Error();
 const {reply}=await res.json(),j=people[role].qa.findIndex(pair=>pair[1]===reply);
 if(j<0||!panel.isConnected)return;
 panel.querySelector('[data-q="'+role+'-'+j+'"]').open=true;out.textContent=people[role].name+' · '+reply;
 }catch{out.textContent='Qwen chưa phản hồi. Bạn có thể dùng các câu bên dưới.'}finally{btn.disabled=false}
 };
 }catch{/* The question bank remains available offline. */}
}
function source(n){
 document.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source===String(n))));
 const box=$('#source');let panel=document.getElementById('src-'+n);
 for(const el of box.children)el.hidden=true;
 if(panel){panel.hidden=false;return}
 panel=document.createElement('div');panel.id='src-'+n;box.append(panel);
 if(n==='team'){
 panel.innerHTML=c.contacts.map((p,i)=>'<h3>'+h(p.name)+' · '+h(p.role)+'</h3>'+p.qa.map(([q,a],j)=>'<details '+(state.asked.includes(i+'-'+j)?'open':'')+' data-q="'+i+'-'+j+'"><summary>'+h(q)+'</summary><p>'+h(a)+'</p></details>').join('')).join('');
 panel.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(d.isConnected&&d.open&&!state.asked.includes(d.dataset.q)){state.asked.push(d.dataset.q);save()}});
 enableQuestions(panel);
 return;
 }
 if(n==='sql'){
 panel.innerHTML='<p>SQLite · '+c.sql.tables.map(t=>h(t.name)).join(', ')+' · Chỉ đọc</p><textarea id="sql" aria-label="Truy vấn SQL" spellcheck="false">'+h(state.query??c.sql.starter)+'</textarea><button class="primary" id="runSql">Chạy truy vấn</button><div id="sqlResult" aria-live="polite"></div>';
 if(state.result)$('#sqlResult').innerHTML='<details><summary>Kết quả đã lưu từ lần chạy trước</summary><pre>'+h(state.result)+'</pre></details>';
 $('#sql').oninput=e=>{state.query=e.target.value;save()};$('#runSql').onclick=runSql;return
 }
 const s=c.sources[n];panel.innerHTML='<h3>'+h(s.title)+'</h3><p class="copy">'+h(s.body)+'</p>';
 if(s.rows){
 panel.insertAdjacentHTML('beforeend','<div class="line toolbar"><input type="search" aria-label="Tìm trong bảng" placeholder="Tìm trong bảng"><button>Tải CSV</button></div><div class="dataset"></div>');
 const render=q=>{const rs=s.rows.filter(r=>r.join(' ').toLowerCase().includes(q.toLowerCase()));panel.querySelector('.dataset').innerHTML=grid(s.columns,rs)+'<p>'+rs.length+' / '+s.rows.length+' dòng</p>'};
 render('');panel.querySelector('input').oninput=e=>render(e.target.value);
 panel.querySelector('button').onclick=()=>csv(s.file||'data.csv',s.columns,s.rows)
 }
 if(s.mount){const widget=document.createElement('div');panel.append(widget);s.mount(widget,line=>{state.runs=[...(state.runs||[]),line].slice(-20);save()})}
}
function csv(name,columns,rows){
 download(name,[columns,...rows].map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n'))
}
function field(f){
 const v=state.values[f.id],name=h(f.id),attrs=' name="'+name+'" aria-label="'+h(f.label)+'" ',ph=' placeholder="'+h(f.placeholder)+'"';
 let html='';
 if(f.type==='radio'||f.type==='checkboxes')html=f.options.map(o=>'<label class="choice"><input name="'+name+'" type="'+(f.type==='radio'?'radio':'checkbox')+'" value="'+h(o)+'" '+((Array.isArray(v)?v.includes(o):v===o)?'checked':'')+'>'+h(o)+'</label>').join('');
 else if(f.type==='select')html='<select'+attrs+'><option value="">Chọn phương án</option>'+f.options.map(o=>'<option '+(v===o?'selected':'')+'>'+h(o)+'</option>').join('')+'</select>';
 else if(f.type==='textarea')html='<textarea'+attrs+ph+'>'+h(v)+'</textarea>';
 else html='<input'+attrs+ph+' type="'+(f.type==='number'?'number" step="any':'text')+'" value="'+h(v)+'">';
 return '<fieldset><legend>'+h(f.label)+'</legend>'+(f.help?'<p>'+h(f.help)+'</p>':'')+html+'</fieldset>'
}
function step(n){
 state.step=n;const t=c.steps[n];
 $('nav').innerHTML=c.steps.map((s,i)=>'<button data-step="'+i+'" aria-pressed="'+(i===n)+'">'+(i+1)+'. '+h(s.title)+'</button>').join('');
 $('#step').innerHTML='<p class="copy">'+h(t.description)+'</p>'+t.fields.map(field).join('')+'<div class="line controls">'+(n?button('back','← Quay lại'):'<span></span>')+(n===c.steps.length-1?'<button id="submit" class="primary" data-do="submit">Nộp bài</button>':button('next','Tiếp tục →','primary'))+'</div>';
 if(n===c.steps.length-1&&state.history.length){
  $('#step .controls').insertAdjacentHTML('beforebegin','<label>Vì sao bạn sửa bài? (tùy chọn)<textarea id="revisionNote" maxlength="600" placeholder="Bằng chứng nào khiến bạn đổi ý?">'+h(state.revisionNote)+'</textarea></label>');
  $('#revisionNote').oninput=e=>{state.revisionNote=e.target.value;save()};
 }
 $('#step').oninput=e=>{const el=e.target;if(!el.name)return;state.values[el.name]=el.type==='checkbox'?[...el.closest('fieldset').querySelectorAll(':checked')].map(x=>x.value):el.value;save()};
}

function sqlWorker(){
 self.onmessage=async({data:{tables,query}})=>{
 try{
 const SQL=await initSqlJs(),db=new SQL.Database();
 for(const t of tables){
 db.run('CREATE TABLE '+t.name+' ('+t.columns.map(k=>'"'+k+'"').join(',')+')');
 const stmt=db.prepare('INSERT INTO '+t.name+' VALUES ('+t.columns.map(()=>'?').join(',')+')');
 for(const row of t.rows)stmt.run(row);
 stmt.free();
 }
 db.run('PRAGMA query_only=ON');
 const stmt=db.prepare(query),columns=stmt.getColumnNames(),rows=[];
 while(rows.length<201&&stmt.step())rows.push(stmt.get());
 stmt.free();db.close();postMessage({columns,rows});
 }catch(e){postMessage({error:e.message})}
 };
}
async function runSql(){
 const out=$('#sqlResult'),btn=$('#runSql'),query=$('#sql').value.trim();
 if(!/^(select|with)\b/i.test(query)){out.textContent='Hãy bắt đầu bằng SELECT hoặc WITH.';return}
 btn.disabled=true;out.textContent='Đang chạy…';
 const done=msg=>{btn.disabled=false;out.textContent=msg;clearTimeout(sqlTimer);worker?.terminate()};
 try{
 if(!window.sqliteWorkerSource)await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='dist/sql-asm.js';s.onload=resolve;s.onerror=reject;document.head.append(s)});
 if(!out.isConnected)return;
 const url=URL.createObjectURL(new Blob([window.sqliteWorkerSource,'\n(',sqlWorker.toString(),')()'],{type:'text/javascript'}));
 worker=new Worker(url);URL.revokeObjectURL(url);
 sqlTimer=setTimeout(()=>done('Truy vấn quá lâu. Hãy thu hẹp dữ liệu.'),8000);
 worker.onerror=()=>done('Không tải được SQLite. Hãy kiểm tra thư mục dist hoặc tải CSV.');
 worker.onmessage=({data:{error,columns,rows}})=>{
 if(error)return done('SQLite · '+error);
 done('');const limited=rows.slice(0,200);
 state.result=[query,columns.join('\t'),...limited.map(row=>row.join('\t'))].join('\n').slice(0,16000);save();
 out.innerHTML='<div class="line toolbar">'+(rows.length>200?'200 dòng đầu':rows.length+' dòng')+'<button>Tải kết quả</button></div>'+grid(columns,limited);
 out.querySelector('button').onclick=()=>csv('ket-qua.csv',columns,limited);
 const metrics=columns.map((name,i)=>({name,i})).filter(({i})=>limited.length&&limited.every(r=>typeof r[i]==='number'&&r[i]>=0));
 if(metrics.length&&limited.length>1&&limited.length<=30){
   out.insertAdjacentHTML('beforeend','<label class="metric">Biểu đồ theo cột<select>'+metrics.map(m=>'<option value="'+m.i+'">'+h(m.name)+'</option>').join('')+'</select></label><div class="bars"></div>');
   const select=out.querySelector('select');
   select.selectedIndex=metrics.length-1;
   select.onchange=()=>{
     const i=+select.value, max=Math.max(...limited.map(r=>r[i]))||1;
     out.querySelector('.bars').innerHTML=limited.map((r,k)=>'<div><span>'+h(r.filter((x,j)=>j!==i).slice(0,2).join(' · ')||k+1)+'</span><div><i style="width:'+100*r[i]/max+'%"></i></div><b>'+h(+r[i].toFixed(3))+'</b></div>').join('');
   };select.onchange();
 }
 };
 worker.postMessage({query,tables:c.sql.tables.map(t=>({...c.sources[t.source],name:t.name}))})
 }catch{done('Chưa mở được SQLite. Giải nén cả thư mục rồi thử lại.')}
}
function report(entry){
 const rows=c.grade(entry.values);
 show('Điểm tự động · '+entry.score+'/100',reviewPanel(entry,rows)+'<h3>Đối chiếu đáp án</h3>'+rows.map(r=>'<article class="'+(r.pass?'yes':'no')+'"><strong>'+(r.pass?'✓ ':'↻ ')+h(r.title)+' · '+(r.pass?r.points:0)+'/'+r.points+'</strong><p>'+h(r.feedback)+'</p></article>').join('')+'<div class="line controls"><button id="revise" data-do="revise">Sửa bài hiện tại</button>'+button('snapshot','Tải lượt này','primary')+'</div><p>'+dayLink()+'</p>');
 addReview(entry);
}
function exportWork(entry){
 const answers=entry?.values??state.values;
 const lines=[c.title+' · '+c.subtitle,'Gửi '+c.sender,'Người học · '+(Progress.user||'Khách'),'Ca · '+id+' · '+(entry?.date||'Bản nháp')+' · '+(entry?.ref||'')];
 for(const f of fields.filter(f=>f.type==='textarea'))lines.push('',f.label,String(answers[f.id]||'—'));
 lines.push('','## Dữ kiện và quyết định',c.brief);
 for(const t of c.steps){
 lines.push('','## '+t.title);
 for(const f of t.fields.filter(f=>f.type!=='textarea'))lines.push('',f.label,String(answers[f.id]||'—'));
 }
 const record=entry||state;
 if(record.forecastSnapshot)lines.push('','Phương án trước khi nhận tin 72 giờ',record.forecastSnapshot);
 if(record.runs?.length)lines.push('','## Nhật ký thử giỏ hàng',...record.runs);
 if(record.query)lines.push('','Truy vấn đang soạn',record.query);
 if(record.result)lines.push('','Kết quả truy vấn gần nhất',record.result);
 if(record.asked?.length){
   lines.push('','## Xác nhận với đồng nghiệp · Câu trả lời đã xem từ đồng nghiệp');
   for(const pair of record.asked){
     const [i,j]=pair.split('-'),person=c.contacts[i];
     lines.push(person.name+' · '+person.role,...person.qa[j]);
   }
 }
 if(entry)lines.push('','## Tự kiểm · Phần viết chờ nhận xét bên ngoài hệ thống',evidenceOf(entry),'Điểm tự động '+entry.score+'/100',...c.grade(answers).map(r=>r.title+' · '+r.feedback),'',...changeLines(entry));
 else if(state.revisionNote)lines.push('','Lý do sửa · '+state.revisionNote);
 download(id+'-'+(entry?.ref||'nhap')+'.txt',lines.join('\r\n'));
}
const handlers={
 portfolio,
 login:()=>auth(false),register:()=>auth(true),logout:()=>Progress.account('logout',{}).catch(e=>show('Đăng xuất','<p>'+h(e.message)+'</p>')),previous:viewPrevious,
 toTask:()=>$('.task').scrollIntoView(),toSources:()=>$('.resources').scrollIntoView(),
 close:()=>modal.close(),
 guide:()=>show('Cách thực hành','<p>Mỗi ca có dữ liệu giả lập và người nhận cụ thể. Đọc tin giao việc, mở tài liệu và hỏi đồng nghiệp bằng câu hỏi có sẵn. Bạn có thể tải bảng CSV để tự phân tích.</p><p>Nhập kết quả từng bước rồi nộp bài. Xem lý do từng mục, sửa và so sánh các lượt. Tải bản bàn giao để gửi cho người hướng dẫn.</p><p>Tài khoản lưu tiến độ trên máy chủ. Khi học với tư cách khách, hãy dùng cùng trình duyệt và địa chỉ để mở lại. Điểm tự động chỉ phản ánh phần có đáp án. Người hướng dẫn cần xem bản viết.</p>'),
 history:()=>show('10 lượt nộp gần nhất',state.history.map((e,i)=>'<p><button data-entry="'+i+'">'+h(e.date)+' · '+h(e.score)+'/100 tự động · Chờ nhận xét →</button></p>').join('')+'<p>'+(!state.history.length?'Chưa nộp bài. ':'')+'Bài nháp hiện tại được lưu riêng.</p>'+button('reset','Xóa dữ liệu ca này')),
 reset:()=>show('Xóa bài nháp và các lượt nộp của ca này?',button('clear','Xác nhận xóa')+button('close','Giữ lại')),
 clear:async()=>{Progress.save(id,{},true);if(await Progress.flush())route();else modal.close()},
 export:()=>exportWork(),
 submit:()=>{
 const missing=fields.find(f=>!String(state.values[f.id]).trim()||f.type==='textarea'&&!/\p{L}/u.test(state.values[f.id]));
 if(missing){
   go(c.steps.findIndex(t=>t.fields.includes(missing)));
   const el=document.getElementsByName(missing.id)[0];
   el.closest('fieldset').insertAdjacentHTML('afterbegin','<p role="alert" class="no">'+(missing.type==='textarea'?'Hãy viết phần giải thích của bạn trước khi nộp.':'Hãy điền mục này trước khi nộp bài.')+'</p>');
   el.addEventListener('input',()=>el.closest('fieldset').querySelector('[role=alert]')?.remove(),{once:true});
   el.focus();return
 }
 const rows=c.grade(state.values);
 const e={date:new Date().toLocaleString('vi-VN'),values:structuredClone(state.values),asked:[...state.asked],query:state.query||'',result:state.result||'',score:rows.reduce((s,r)=>s+(r.pass?r.points:0),0)};
 e.ref=Date.now().toString(36);e.runs=[...(state.runs||[])];
 e.forecastSnapshot=state.forecastSnapshot||'';
 e.note=state.revisionNote?.trim()||'';state.revisionNote='';
 if($('#revisionNote'))$('#revisionNote').value='';
 state.history=[e,...state.history.slice(0,9)];save(true);report(e)
 },
 revise:()=>{modal.close();go(0)},next:()=>go(state.step+1),back:()=>go(state.step-1)
};
function go(n){
 if(id==='marketing'&&n===2&&!state.forecastSnapshot){
   const plan=c.steps[1].fields;
   const missing=plan.find(f=>!String(state.values[f.id]).trim()||
     f.type==='textarea'&&!/\p{L}/u.test(String(state.values[f.id]).replace(/\p{Default_Ignorable_Code_Point}/gu,'')));
   if(missing){
     step(1);
     const input=document.getElementsByName(missing.id)[0];
     input.closest('fieldset').insertAdjacentHTML('afterbegin','<p role="alert" class="no">'+(missing.type==='textarea'?'Hãy viết giải thích bằng chữ cho trưởng nhóm trước khi nhận tin sau 72 giờ.':'Chốt dự báo và ngân sách trước khi nhận tin sau 72 giờ.')+'</p>');
     input.focus();return;
   }
   state.forecastSnapshot=plan.map(f=>f.label+' · '+state.values[f.id]).join('\n');
   document.querySelector('[data-source="3"]').disabled=false;
   source(3);
   displayPlan();
 }
 step(n);save();$('.task').scrollIntoView({block:'start'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(d.do&&handlers[d.do])handlers[d.do]();
 if(d.step!=null)go(+d.step);
 if(d.source!=null)source(d.source);
 if(d.entry!=null)report(state.history[+d.entry]);
});
Progress.init(Object.keys(tracks).flatMap(k=>[k,k+'2'])).then(()=>{window.addEventListener('hashchange',route);route()}).catch(Progress.failed);
