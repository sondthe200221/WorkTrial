'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=n=>n.toLocaleString('vi-VN');
const main=$('main'),modal=$('dialog'),keys=['da','de','ds'];
const icons={home:'M3 10 12 3l9 7v10h-6v-7H9v7H3Z',cases:'M3 6h7l2 2h9v12H3Z M3 11h18',folder:'M4 4h16v16H4z M8 8h8M8 12h8M8 16h4',person:'M4 21v-3a8 5 0 0 1 16 0v3 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 0-1 1-1 2M12 17h.01',
 da:'M4 3v17h17M8 16v-4m5 4V6m5 10V9',de:'M4 6q8-6 16 0v12q-8 6-16 0zM4 6q8 6 16 0M4 12q8 6 16 0',ds:'M5 17 9 7l10 6-14 4 M7 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0M11 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M21 13a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 saved:'M6 3h12v18l-6-4-6 4z',alert:'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3zM10 20q2 2 4 0',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',arrow:'M4 12h16m-6-6 6 6-6 6',close:'M6 6l12 12M6 18 18 6',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',trial:'M12 3v18M4 6h16M7 6 3 15h8L7 6M17 6l-4 9h8l-4-9M8 21h8'};
const icon=(i,size=20)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>`;
const btn=(act,label,cls='',title='')=>`<button type="button" data-act="${act}" class="${cls}" ${title?`aria-label="${h(title)}" title="${h(title)}"`:''}>${label}</button>`;
const link=(to,label,cls='')=>`<a href="#${to}" class="${cls}">${label}</a>`;
function popup(title,content){
 modal.innerHTML=`<div class="row spread"><h2>${h(title)}</h2>${btn('close',icon('close'),'square','Đóng')}</div>${content}`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
let timer;
function toast(s){clearTimeout(timer);$('#toast').textContent=s;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3400)}
function download(file,text){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
let profile,projects={},page,key,index,job,stage,draft,project;
const date=t=>new Date(t).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
const submitted=k=>projects[k].work.filter(w=>w.history.length).length;
const total=()=>keys.reduce((n,k)=>n+submitted(k),0);
const title=k=>LABS[k].role;
const fullname=()=>profile.name||Progress.user||'Khách';
const nav=[['home','Tổng quan'],['practice','Câu hỏi phỏng vấn'],['labspace','Phòng thí nghiệm dữ liệu'],['interview','Phỏng vấn thử'],['cases','Trải nghiệm công việc thực tế'],['paths','Lộ trình'],['trial','Thử quyết định'],['saved','Đã lưu'],['folder','Hồ sơ bài làm'],['team','Bàn giao nhóm'],['person','Tài khoản'],['help','Hướng dẫn']];
icons.team='M2 4h20v16H2z M2 4l10 9L22 4';
icons.practice='M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16';
icons.labspace='M8 3h8M10 3v7L4 20h16l-6-10V3M8 14h8';
icons.interview='M3 4h18v13H9l-6 4z M7 9h10 M7 13h6';
icons.paths='M3 18h5v-5h5V8h5V3h3';
const tags={da:'Đối soát doanh thu',de:'Sự cố đường ống dữ liệu',ds:'Thử nghiệm A/B'};
function accountButtons(){
 return Progress.user?link('person',`<b class="avatar">${h(fullname()[0]?.toUpperCase())}</b><strong>${h(fullname())}</strong>`,'row user'):btn('login','Đăng nhập','plain')+btn('register','Tạo tài khoản','primary')
}
function shell(){
 $('#rail').innerHTML=link('home',`<svg width="34" height="34" viewBox="0 0 34 34"><rect width="34" height="34" rx="10" fill="#7ce5be"/><path d="m6 10 6 14 5-11 5 11 6-14" stroke="#102f32" stroke-width="3.4" stroke-linejoin="round" fill="none"/></svg>WorkTrial`,'brand')+
 `<small>DATA LAB</small><nav>${nav.map(([p,name])=>link(p,icon(p)+name,p===(key?'cases':page)?'active':'')).join('')}</nav>
 <div class="railfoot"><div class="row spread">Tiến độ <strong>${total()}/9</strong></div><progress max="9" value="${total()}"></progress><span>${Progress.user?'Đồng bộ theo tài khoản':Progress.available?'Chế độ khách':'Bản ngoại tuyến'}</span></div>`;
 $('header').innerHTML=`<div class="row crumb">${key?link('cases/projects','Dự án')+' / '+title(key):Progress.available?'Phòng thực hành':'Bản ngoại tuyến · Bài khách lưu trên máy'}</div><div class="row">
 ${btn('search',icon('search'),'square','Tìm kiếm')}${btn('alerts',icon('alert'),'square','Thông báo')}${accountButtons()}</div>`;
}
function auth(mode){
 if(!Progress.available){
  popup('Đăng nhập trên bản web',`<p>Bạn đang mở tệp ngoại tuyến. Bài làm khách lưu riêng trong trình duyệt.</p><p>Mở <b>WorkTrial-Web.cmd</b> trong thư mục demo, chờ cửa sổ báo sẵn sàng rồi truy cập địa chỉ bên dưới.</p><a class="primary" href="http://127.0.0.1:4273/#${mode}">Mở WorkTrial Web ${icon('arrow')}</a>`);return
 }
 const reg=mode==='register',change=mode==='password',label=reg?'Tạo tài khoản':change?'Đổi mật khẩu':'Đăng nhập';
 const password=(name,text,auto)=>`<label>${text}<input name="${name}" type="password" minlength="10" maxlength="128" autocomplete="${auto}" required></label>`;
 popup(label,`<p>${change?'Đổi mật khẩu sẽ đăng xuất các phiên khác.':'Tiếp tục dự án trên máy khác bằng cùng tài khoản. Bài khách giữ riêng trên máy này.'}</p><form id="auth">
 ${change?'':'<label>Tên đăng nhập<input name="username" autocomplete="username" required minlength="3" maxlength="32" pattern="[A-Za-z0-9_\\-]{3,32}" placeholder="Ví dụ minh_anh"></label><small>3–32 ký tự, chữ không dấu, số, gạch dưới hoặc gạch ngang.</small>'}
 ${password('password',change?'Mật khẩu hiện tại':'Mật khẩu',reg?'new-password':'current-password')}
 ${change?password('newPassword','Mật khẩu mới','new-password'):''}
 ${reg||change?'<small>Tối thiểu 10 ký tự.</small>'+password('confirm','Nhập lại mật khẩu','new-password'):''}
 ${reg?'<label>Mã mời nếu lớp yêu cầu<input name="invite" maxlength="256"></label>':''}
 <div role="alert"></div><div class="actions"><button class="primary">${label}</button>${change?'':btn(reg?'login':'register',reg?'Đã có tài khoản':'Đăng ký mới','plain')}</div></form>`);
 $('#auth').onsubmit=async e=>{
  e.preventDefault();const f=e.target,o=Object.fromEntries(new FormData(f)),msg=f.querySelector('[role=alert]'),submit=f.querySelector('.primary');
  if((reg||change)&&o.confirm!==(change?o.newPassword:o.password)){msg.textContent='Mật khẩu nhập lại chưa khớp.';return}
  delete o.confirm;
  if(change){o.username=Progress.user;if(o.newPassword===o.password){msg.textContent='Hãy chọn mật khẩu khác mật khẩu hiện tại.';return}}
  submit.disabled=true;msg.textContent='Đang xác nhận…';
  try{await Progress.account(mode,o)}catch(err){msg.textContent=err.message;submit.disabled=false}
 }
}
function saveProfile(){Progress.save('profile',profile,true)}
function saveWork(now=false){project.updated=Date.now();project.last=index;Progress.save(key,project,now)}
function card(k){
 const j=LABS[k],done=submitted(k),saved=profile.saved.includes(k);
 return `<article class="card ${k}"><div class="row spread"><span class="badge">${icon(k,25)}</span>${btn('pin:'+k,icon('saved'),saved?'square pinned':'square',saved?'Bỏ lưu':'Lưu dự án')}</div>
 <small>${h(tags[k])}</small><h2>${link(k,j.role)}</h2><p>${h(j.summary)}</p>
 <div class="row meta">${icon('clock',16)} ${j.minutes} phút · ${num(j.tables.reduce((s,t)=>s+t.rows.length,0))} dòng</div>
 <div class="row spread cardfoot"><span>${done}/3 chặng</span>${link(k,(done===3?'Xem lại':projects[k].updated?'Tiếp tục':'Bắt đầu')+' '+icon('arrow',16),'go')}</div></article>`
}
function art(){
 return `<svg class="art" viewBox="0 0 360 200" aria-hidden="true">
 <defs><pattern id="mesh" width="23" height="23" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.2" fill="#b9ffde" opacity=".35"/></pattern></defs>
 <rect width="360" height="195" fill="url(#mesh)"/>
 <g transform="rotate(-6 180 100)"><rect x="64" y="26" width="222" height="144" rx="14" fill="#c6fae5"/><path d="M80 57h190M80 96h190M80 132h190" stroke="#9cccb7"/><path d="M84 43h83" stroke="#254340" stroke-width="6"/>
 ${[0,1,2].map((i)=>`<circle cx="91" cy="${77+i*36}" r="8" fill="#54b98e"/><rect x="110" y="${74+i*36}" width="${64-i*8}" height="6" rx="3" fill="#77bfa7"/>`).join('')}
 <g fill="#105345" font-size="15" font-weight="700"><text x="188" y="82">+7.000 ₫</text><text x="188" y="118">−7.000 ₫</text></g></g>
 <circle cx="237" cy="104" r="54" fill="#ffffff17" stroke="#fff" stroke-width="6"/><path d="M274 144l34 35" stroke="#f7bf67" stroke-width="14" stroke-linecap="round"/></svg>`
}
function dashboard(){
 const last=[...keys].sort((a,b)=>(projects[b].updated||0)-(projects[a].updated||0)).find(k=>projects[k].updated&&submitted(k)<3);
 const order=keys.slice().sort((a,b)=>Number(b===profile.target)-Number(a===profile.target));
 return `<div class="row spread"><h1>${Progress.user||profile.name?'Chào '+h(fullname())+'!':'Thực hành nghề Data'}</h1>${link('folder',icon('folder')+' '+total()+'/9 chặng đã nộp','pill')}</div>
 ${fourPaths()}
 <section class="hero"><div><small>THỬ QUYẾT ĐỊNH &nbsp; / &nbsp; DATA ANALYST</small>
 <h2>Tổng tiền khớp. Bạn có duyệt cả lô?</h2><p>537 đơn hàng đang chờ chốt sổ. Đọc bằng chứng, quyết định và xem ai sẽ chịu ảnh hưởng sau khi bạn bấm duyệt.</p>${link('trial','Vào tình huống '+icon('arrow'),'primary')}</div>${art()}</section>
 ${last?`<div class="box row spread"><b>${title(last)} · ${h(LABS[last].stages[projects[last].last].title)}</b>${link(last,'Tiếp tục →','go')}</div>`:''}
 <div class="row spread sectionhead"><h2>Chọn vai trò của bạn</h2>${link('cases/projects','Tất cả dự án '+icon('arrow',17),'go')}</div><div class="cards">${order.map(card).join('')}</div>`
}
function catalogue(){
 return `<h1>${page==='saved'?'Dự án đã lưu':'Trải nghiệm công việc thực tế'}</h1>${page==='saved'?'':shiftIntro()}<div class="row tools"><input id="search" type="search" aria-label="Tìm dự án" placeholder="Tìm theo vai trò hoặc chủ đề…"><select aria-label="Trạng thái" id="filter"><option>Tất cả trạng thái</option><option>Chưa bắt đầu</option><option>Đang làm</option><option>Đã nộp đủ</option></select></div><div class="cards" id="cards"></div>`;
}
function filterCards(){
 const q=$('#search').value.toLowerCase(),n=$('#filter').selectedIndex;
 const ks=keys.filter(k=>(page!=='saved'||profile.saved.includes(k))&&(!n||n===(submitted(k)===3?3:projects[k].updated?2:1))&&[title(k),LABS[k].title,tags[k],LABS[k].summary].join(' ').toLowerCase().includes(q));
 $('#cards').innerHTML=ks.map(card).join('')||`<section class="box">Chưa có dự án phù hợp. ${link('home','Xem các vai trò →','go')}</section>`;
}
function historyRows(){
 return keys.flatMap(k=>projects[k].work.flatMap((w,i)=>w.history.map((entry,n)=>({entry,k,i,n})))).sort((a,b)=>b.entry.time-a.entry.time)
}
function asText(k,i,e){
 const s=LABS[k].stages[i],proofs=e.proofs.map((p,n)=>`SQL ${n+1}\n${p.query}\n${[p.columns,...p.rows].map(r=>r.join('\t')).join('\n')}`);
 return [title(k)+' · '+LABS[k].title,s.title+' · '+(e.time?date(e.time):'Bản nháp'),'Gửi '+s.sender,
 ...s.fields.map(f=>f.label+'\n'+(e.values[f.id]??'')),
 'Cơ sở quyết định\n'+(e.reason||''),...proofs,
 ...(e.time?['Quyết định · '+e.impact.label,'Hệ quả mô phỏng · '+e.impact.message,e.impact.action,e.repair||'','Đối chiếu tự động',...s.check(e.values).map(r=>(r.pass?'✓ ':'↻ ')+r.title+' · '+r.feedback),'Tự phản biện · '+s.challenge]:['SQL đang soạn',e.query||''])].join('\n\n')
}
function portfolio(){
 const latest=historyRows().filter(x=>!x.n);
 download('WorkTrial-Data.txt',['WORKTRIAL DATA · '+fullname(),'Hồ sơ dự án mô phỏng',...latest.map(x=>asText(x.k,x.i,x.entry))].join('\n\n────────────────────────────\n\n'))
}
function folder(){
 const list=historyRows();
 return `<div class="row spread"><h1>Hồ sơ bài làm</h1>${list.length?btn('export',icon('download')+' Tải hồ sơ','primary'):''}</div>
 <p>Mỗi chặng giữ 3 lần nộp gần nhất. Hồ sơ tổng hợp lấy bản mới nhất cùng truy vấn và bằng chứng.</p>
 ${list.length?btn('journal','Tải nhật ký trước và sau khi sửa','light'):''}
 ${list.length?list.map(({entry:e,k,i,n})=>`<section class="box row spread record"><div><small>${title(k)} · ${date(e.time)} · ${n?'Bản trước':'Mới nhất'}</small><h3>${h(LABS[k].stages[i].title)}</h3><span>${e.proofs.length} truy vấn · ${e.passed}/${e.count} mục đạt · ${h(e.impact.title)}</span></div><div class="actions">${btn(`report:${k}:${i}:${n}`,'Xem bài','light')}${link(`${k}/${i}/deliver`,'Sửa nháp →','go')}</div></section>`).join(''):
 `<section class="box"><h2>Chưa có bài nộp</h2><p>Nhận một dự án và ghim kết quả đầu tiên để bắt đầu hồ sơ.</p>${link('cases/projects','Tìm dự án','primary')}</section>`}
 ${logbook()}`
}
function person(){
 return `<h1>Tài khoản</h1><section class="box narrow"><div class="row"><b class="avatar">${h(fullname()[0]?.toUpperCase())}</b><div><h2>${h(fullname())}</h2><small>${Progress.user?'@'+h(Progress.user)+' · Đã đăng nhập':'Chế độ khách · Dữ liệu trên trình duyệt'}</small></div></div>
 <div class="actions">${Progress.user?btn('password','Đổi mật khẩu','light')+btn('logout','Đăng xuất','plain'):accountButtons()}</div><hr>
 <form id="prefs"><label>Tên hiển thị<input name="name" value="${h(profile.name)}" maxlength="48" placeholder="Bạn muốn được gọi là gì?"></label>
 <label>Vị trí ưu tiên trên trang chủ<select name="target"><option value="">Chưa chọn</option>${keys.map(k=>`<option value="${k}" ${profile.target===k?'selected':''}>${title(k)}</option>`).join('')}</select></label>
 <button class="primary">Lưu hồ sơ</button></form></section>`
}
function help(){
 return `<h1>Hướng dẫn thực hành</h1><section class="box narrow prose">
 <h2>Chọn mục phù hợp</h2>
 <h3>${link('practice','Câu hỏi phỏng vấn →','go')}</h3><p>Lọc theo kỹ năng, độ khó hoặc vai trò. Chạy thử trước khi nộp. Mở lịch sử để so hai lần làm gần nhất. Bộ đếm từng bài là gợi ý thời gian.</p>
 <h3>${link('labspace','Phòng thí nghiệm dữ liệu →','go')}</h3><p>Chọn đề ngắn hoặc dài. Dùng kết quả SQL làm đầu vào Python bằng cách chọn nguồn của ô thứ hai. Chạy lại các ô khi mở lại sổ trước khi xuất báo cáo. Python cơ bản chạy trong trình duyệt, không có pandas hay thư viện ngoài.</p>
 <h3>${link('interview','Phỏng vấn thử →','go')}</h3><p>Chọn vai trò, đề và thời lượng. Chỉ tính vòng đã nộp. Khi hết giờ, mở lại mục này để xem điểm, phản hồi và tiêu chí tự đánh giá. Điểm dùng cho luyện tập cá nhân.</p>
 <h3>${link('cases','Trải nghiệm công việc thực tế →','go')}</h3><p>Thử một ca đầy đủ hoặc bắt đầu bằng ${link('trial','quyết định nhanh','go')}. Qwen trên máy có thể chọn thông tin từ câu trả lời của đồng nghiệp và tài liệu trong chặng. Kiểm tra lại nguồn trước khi bàn giao.</p>
 <h2>Từ yêu cầu đến quyết định</h2>
 <h3>01 · Nhận việc</h3><p>Đọc tin nhắn, mở tài liệu và trao đổi với đồng nghiệp mô phỏng. Tìm người ra quyết định, thời điểm chốt và đơn vị của từng chỉ số. Xem yêu cầu bàn giao trước khi truy vấn.</p>
 <h3>02 · Phân tích</h3><p>Chọn bảng để xem định nghĩa, mẫu dữ liệu hoặc tải CSV. Chạy lệnh gợi ý bằng Ctrl + Enter, sau đó tự viết truy vấn để kiểm tra giả thuyết. Kiểm tra số dòng trước và sau JOIN. Mỗi lần chạy một câu SELECT hoặc WITH. Tách các truy vấn trước khi ghim.</p>
 <pre>SELECT COUNT(*) AS n,\n       COUNT(DISTINCT order_id) AS unique_ids\nFROM orders</pre>
 <p>Ví dụ trên dùng bảng orders của Data Analyst. Chọn “Ghim làm bằng chứng” để đính kèm SQL và tối đa 12 dòng kết quả. SQL chạy trong trình duyệt trên dữ liệu mô phỏng, tách khỏi cơ sở dữ liệu tài khoản.</p>
 <h3>03 · Bàn giao và xử lý hậu quả</h3><p>Điền chỉ số và giải thích quyết định bằng bằng chứng đã ghim. Đọc phản hồi sau khi nộp. Nếu hành động gây sự cố, ghi cách khắc phục và nộp lại để thấy tác động thay đổi. Máy chỉ đối chiếu các đáp án có cấu trúc. Người hướng dẫn cần đọc riêng truy vấn, lập luận và rủi ro.</p>
 <h3>Lưu và chuyển máy</h3><p>Đăng nhập trước khi làm việc để lưu trên máy chủ. Bài khách và bài tài khoản tách biệt. Trước khi đổi máy hãy chờ trạng thái “Đã đồng bộ”. Khi có xung đột, tải nháp trước khi mở lại.</p>
 ${link('trial','Thử quyết định','primary')}</section>`
}
const scenarios={
 da:['Kế toán · 15:40','Tổng ví 104.038.070 đ khớp với báo cáo. Hà muốn khóa sổ 537 đơn trước 16h. Bạn có xác nhận không?',
 [['Đơn đã ghi ví','520 / 537'],['Tổng kỳ vọng − tổng ví','0 đ'],['DH18532 · ví so với kỳ vọng','+7.000 đ'],['DH18884 · ví so với kỳ vọng','−7.000 đ']]],
 de:['Điều phối dữ liệu · 07:30','Bản chạy bù trả cùng kết quả khi chạy hai lần. Tổng báo cáo đã khớp. Mai đang cần gửi sổ lúc 08:00.',
 [['Cặp ngày và cửa hàng','12'],['HN · 16/11','−91.000 đ'],['DN · 16/11','+91.000 đ'],['Chênh lệch toàn hệ thống','0 đ']]],
 ds:['Sản phẩm · Họp phát hành','Phương án B tăng chuyển đổi. Với 20.000 khách tiếp theo, nhóm dự báo lợi ích ròng 1,4 triệu đồng. Bạn sẽ khuyến nghị gì?',
 [['Tỷ lệ thanh toán A → B','20% → 25%'],['Tỷ lệ gặp lỗi A → B','2% → 3,2%'],['Cận trên mức tăng lỗi','2,37 điểm %'],['Ngưỡng an toàn tối đa','2 điểm %']]]
};
let sim='da',trialResult;
function consequence(x,prev){
 const source=keys.find(k=>IMPACTS[k][2].choices.some(c=>c.label===x.label));
 return `<section class="consequence ${x.ok?'good':'bad'}"><small>HỆ QUẢ MÔ PHỎNG · ${x.ok?'PHƯƠNG ÁN PHÙ HỢP':'CẦN XỬ LÝ'}</small><h2>${h(x.metric)}</h2>
 <ol class="chain"><li><b>Bạn đã chọn</b><p>${h(x.label)}</p></li><li><b>${h(x.owner)} · ${h(x.title)}</b><p>${h(x.message)}</p></li><li><b>Việc phát sinh</b><p>${h(x.action)}</p></li></ol>
 ${prev?`<div class="comparison"><div><small>LẦN TRƯỚC</small><b>${h(prev.metric)}</b></div><span>→</span><div><small>LẦN NÀY</small><b>${h(x.metric)}</b></div></div>`:''}
 ${source?btn('trace:'+source,source==='ds'?'Thay quy mô, xem tác động':'Truy vết từng dòng dữ liệu','light'):''}</section>`
}
function logbook(){
 return profile.trials.length?`<section class="box"><h2>Nhật ký thử quyết định</h2>${profile.trials.map(t=>`<details><summary>${title(t.k)} · ${h(t.x.metric)} · ${date(t.time)}</summary>${consequence(t.x)}</details>`).join('')}</section>`:''
}
function trial(){
 const [who,message,rows]=scenarios[sim],c=IMPACTS[sim][2],prior=profile.trials.filter(t=>t.k===sim);
 return `<h1>Thử quyết định</h1><div class="tabs">${keys.map(k=>btn('sim:'+k,title(k),sim===k?'here':'')).join('')}</div>
 <div class="split"><section class="box"><small>TÌNH HUỐNG ĐỘC LẬP · CHẶNG 3</small><h2>${who}</h2><p>${message}</p>${grid(['Đối chiếu','Kết quả'],rows)}
 <h3>${h(c.question)}</h3>${c.choices.map((o,i)=>btn('choose:'+i,h(o.label),'choice')).join('')}
 <p class="hint">Quyết định ở đây chỉ ghi vào nhật ký thử. Kết quả dự án đầy đủ được đánh giá riêng.</p></section>
 <div>${trialResult?consequence(trialResult,prior[1]?.x)+`<div class="actions">${btn('rewind','↶ Quay lại trước quyết định','light')}${link(sim,'Làm dự án đầy đủ →','primary')}</div>`:`<section class="box"><h2>${prior.length?'Thử một cách xử lý khác':'Sau khi bạn quyết định'}</h2><p>${prior.length?'Kết quả trước được giữ nguyên. Thử thay đổi phạm vi hoặc cách xử lý và đối chiếu tác động.':'Đồng nghiệp sẽ hành động theo đề nghị của bạn. Xem số liệu nào thay đổi, bộ phận nào bị ảnh hưởng và việc cần làm tiếp.'}</p>${prior.length?`<p><b>Lần trước</b> · ${h(prior[0].x.metric)}</p>`:''}</section>`}</div></div>${logbook()}`
}
function brief(){
 return `<section class="box prose"><small>TIN GIAO VIỆC</small><h2>${h(stage.sender)}</h2><p class="copy">${h(stage.message)}</p>
 <h3>Tài liệu đính kèm</h3>${stage.docs.map((d,i)=>`<details ${!i?'open':''}><summary>${h(d.title)}</summary><p class="copy">${h(d.body)}</p></details>`).join('')}
 <h3>Hỏi đồng nghiệp</h3><p>Chọn câu hỏi để xác nhận yêu cầu trước khi quyết định.</p>${stage.contacts.map((c,i)=>`<details data-contact="${i}" ${draft.asked.includes(i)?'open':''}><summary><small>${h(c.name)}</small><br>${h(c.question)}</summary><p class="copy">${h(c.answer)}</p></details>`).join('')}
 <div id="ask"></div></section>`
}
function previous(){
 return job.stages.slice(0,index).map((s,i)=>`<details><summary>${i+1}. ${h(s.title)}</summary><p>${h(s.message)}</p>
 ${s.docs.map(d=>`<b>${h(d.title)}</b><p class="copy">${h(d.body)}</p>`).join('')}${btn(`report:${key}:${i}:0`,'Xem bài đã nộp','light')}</details>`).join('')
}
function objectives(sql=false){
 return `<section class="box"><h2>Đầu ra cần giao</h2><ol>${stage.fields.map(f=>`<li>${h(f.label)}</li>`).join('')}</ol><p>Ghim ít nhất một kết quả SQL và giải thích cách kiểm tra.</p>
 ${link(`${key}/${index}/${sql?'deliver':'sql'}`,(sql?'Soạn bàn giao ':'Mở bàn SQL ')+icon('arrow'),'primary')}${index?'<h3>Hồ sơ chặng trước</h3>'+previous():''}</section>`
}
function field(f){
 const v=draft.values[f.id]??'',attrs=`name="${f.id}" required placeholder="${h(f.placeholder)}"`;
 return `<label>${h(f.label)}${f.type==='select'?`<select ${attrs}><option value="">Chọn phương án</option>${f.options.map(o=>`<option ${o===v?'selected':''}>${h(o)}</option>`).join('')}</select>`:f.type==='textarea'?`<textarea ${attrs} maxlength="5000" rows="7">${h(v)}</textarea>`:`<input ${attrs} type="${f.type}" maxlength="300" ${f.type==='number'?'step="any"':''} value="${h(v)}">`}</label>`
}
function delivery(){
 const scenario=IMPACTS[key][index],last=draft.history[0];
 return `<section class="box"><h2>Bài bàn giao</h2><p>Gửi ${h(stage.sender)} · ${last?'Đã có bài nộp':'Chưa nộp'}</p>
 ${last?recoveryPanel(key,index,0):''}
 <form id="delivery">${stage.fields.map(field).join('')}
 <label>Bằng chứng nào dẫn tới quyết định này?<textarea name="reason" maxlength="1800" required rows="4" placeholder="Nêu bảng, cách lọc hoặc đối chứng và giới hạn của kết quả.">${h(draft.reason)}</textarea></label>
 ${scenario.field?'':field({id:'decisionExtra',type:'select',label:scenario.question,options:scenario.choices.map(x=>x.label)})}
 ${last&&!last.impact.ok?`<div class="question"><b>Yêu cầu xử lý từ ${h(last.impact.owner)}</b><p>${h(last.impact.action)}</p><label>Phản hồi khắc phục<textarea name="repair" required maxlength="1200" placeholder="Ai cần nhận đính chính, cần sửa gì và khi nào kiểm lại?">${h(draft.repair)}</textarea></label></div>`:''}
 <div role="alert"></div><div class="actions"><button class="primary" id="submit">Nộp bài ${icon('arrow')}</button>${last?btn(`report:${key}:${index}:0`,'Xem lần nộp gần nhất','light'):''}</div></form></section>`
}
function evidencePanel(e){
 return e.proofs.map((p,i)=>`<details><summary>SQL ${i+1} · ${p.rows.length} dòng đính kèm</summary><pre>${h(p.query)}</pre>${grid(p.columns,p.rows)}</details>`).join('')
}
function workspace(tab){
 const tabs=[['brief','Nhận việc'],['sql','Bàn SQL'],['deliver','Bàn giao']],prev=project.work[index-1]?.history[0];
 return `<div class="row spread"><div><small>${job.role} &nbsp; / &nbsp; ${job.minutes} phút</small><h1>${h(job.title)}</h1></div><span id="saved"></span></div>
 <div class="steps">${job.stages.map((s,i)=>{
 const done=project.work[i].history.length>0,locked=i>0&&!project.work[i-1].history.length;
 const label=`<b>${done?'✓':'0'+(i+1)}</b>${h(s.title)}`;
 return locked?`<span title="Nộp bài trước để mở">${label}</span>`:link(`${key}/${i}/brief`,label,index===i?'here':'')
 }).join('')}</div>
 ${prev&&tab==='brief'?`<div class="question"><b>Bàn giao trước · ${h(prev.impact.metric)}</b><p>${h(prev.impact.action)}</p>${!prev.impact.ok?link(`${key}/${index-1}/deliver`,'Quay lại xử lý sự cố →','go'):''}</div>`:''}
 <div class="row spread tabrow"><div class="tabs">${tabs.map(([name,label])=>link(`${key}/${index}/${name}`,label,tab===name?'here':'')).join('')}</div>${btn('draft',icon('download',16)+' Nháp','plain')}</div>
 <div class="split">${tab==='brief'?brief()+objectives():tab==='sql'?notebook()+`<div class="side">${objectives(true)}${brief()}</div>`:
 delivery()+`<div class="side"><section class="box"><h2>Bằng chứng · ${draft.proofs.length}/4</h2>${evidencePanel(draft)}<div class="actions">${link(`${key}/${index}/sql`,'← Mở bàn SQL','go')}</div></section>${brief()}${index?`<section class="box">${previous()}</section>`:''}</div>`}</div>`
}
function submit(e){
 e.preventDefault();
 const form=e.target,warn=t=>form.querySelector('[role=alert]').textContent=t;
 if(!draft.proofs.length)return warn('Hãy chạy SQL và ghim ít nhất một kết quả ở Bàn SQL.');
 if(!draft.proofs.some(p=>p.query.trim()!==stage.starter.trim()))return warn('Truy vấn gợi ý chỉ để khám phá. Hãy ghim thêm truy vấn do bạn điều chỉnh để kiểm tra quyết định.');
 // Reject punctuation-only submissions without treating a syntax check as a quality grade.
 const missing=[...form.querySelectorAll('textarea[required], input[type="text"][required]')].find(el=>{
  const visible=el.value.replace(/\p{Default_Ignorable_Code_Point}/gu,'');
  return el.tagName==='TEXTAREA'?!/\p{L}/u.test(visible):!/[\p{L}\p{N}]/u.test(visible);
 });
 if(missing){
  warn(missing.tagName==='TEXTAREA'?'Phần giải thích cần có chữ. Hãy mô tả cách kiểm tra hoặc xử lý.':'Hãy nhập mã hoặc giá trị cần đối chiếu.');
  missing.focus();return;
 }
 if(!draft.reason?.trim()||stage.fields.some(f=>!String(draft.values[f.id]??'').trim()))return warn('Hãy điền đủ các trường và giải thích bằng chứng.');
 const checks=stage.check(draft.values),sim=IMPACTS[key][index],impact=sim.choices.find(x=>x.label===draft.values[sim.field||'decisionExtra']);
 if(!impact)return warn('Chọn quyết định cuối cùng.');
 // Keep file names stable even when two submissions share a millisecond.
 const ref=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
 const entry=structuredClone({ref,values:draft.values,reason:draft.reason,proofs:draft.proofs,asked:draft.asked,repair:draft.repair,time:Date.now(),passed:checks.filter(r=>r.pass).length,count:checks.length,impact});
 draft.history=[entry,...draft.history].slice(0,3);draft.repair='';
 saveWork(true);render();report(key,index,0)
}
function report(k,i,n){
 const s=LABS[k].stages[i],w=projects[k].work[i],e=w.history[n],old=w.history[n+1],checks=s.check(e.values);
 const wrong=checks.find(r=>!r.pass),next=LABS[k].stages[i+1];
 popup('Quyết định của bạn · '+s.title,consequence(e.impact,old?.impact)+recoveryPanel(k,i,n)+
 `<div class="actions">${btn(`edit:${k}:${i}:${n}`,'↶ Quay lại và sửa','light')}${btn(`download:${k}:${i}:${n}`,'Tải bài','light')}
 ${next?link(`${k}/${i+1}/brief`,'Chặng tiếp →','primary'):link('folder','Mở hồ sơ','primary')}</div>
 <h3>Đánh giá bàn giao</h3><p>${date(e.time)} · Đã hỏi ${e.asked.length}/${s.contacts.length} ý · ${e.passed}/${e.count} mục tự động đạt · ${e.proofs.length} truy vấn. Truy vấn và lập luận cần người hướng dẫn đọc.</p>
 <div class="question"><strong>${!e.impact.ok?'Ưu tiên xử lý sự cố':wrong?'Quyết định phù hợp, cần sửa bằng chứng':'Tự phản biện'}</strong><p>${h(wrong?.feedback||s.challenge)}</p>${e.repair?`<b>Phản hồi khắc phục</b><p>${h(e.repair)}</p>`:''}</div>
 <details><summary>Bài và bằng chứng đã nộp</summary>${s.fields.map(f=>`<b>${h(f.label)}</b><p class="copy">${h(e.values[f.id])}</p>`).join('')}<p>${h(e.reason)}</p>${evidencePanel(e)}</details>
 ${old?`<details><summary>So với lần nộp trước</summary><p>Đã hỏi ${old.asked.length} → ${e.asked.length} ý · Mục đạt ${old.passed} → ${e.passed}</p>${s.fields.map(f=>{const a=old.values[f.id],b=e.values[f.id];return a===b?'':`<b>${h(f.label)}</b><p>${h(a)} → ${h(b)}</p>`}).join('')}<p>${JSON.stringify(e.proofs)===JSON.stringify(old.proofs)?'Giữ nguyên':'Đã đổi'} bằng chứng SQL.</p></details>`:''}
 <details><summary>Đọc ví dụ bàn giao sau khi tự kiểm</summary><p class="copy">${h(s.sample)}</p></details>
 ${checks.map(r=>`<div class="check ${r.pass?'':'miss'}"><b>${r.pass?'✓':'↻'} ${h(r.title)}</b><p>${h(r.feedback)}</p></div>`).join('')}`)
}
let health='offline',probing;
const pendingChat=new Set(),chatErrors=new Map();
const aiLabels={online:'Qwen cục bộ đang trực',checking:'Đang kiểm tra Qwen…',offline:'AI tắt · Có câu hỏi sẵn',failed:'Không kết nối được AI'};
function statusBar(){
 const target=key||(page==='trial'?sim:'da');
 const path=projects[target].work.findIndex(w=>!w.history.length);
 const n=key?index:path<0?2:path;
 const label=key?'Hỏi đồng nghiệp':`Hỏi đồng nghiệp · ${title(target)} · Chặng ${n+1}`;
 ($('main h1').closest('main > .row.spread')||$('main h1')).insertAdjacentHTML('afterend',
 `<div class="ai-bar"><span id="aiStatus" role="status"></span>${btn('open-chat:'+target,label+' ↗','go')}</div>`);
 updateHealth();
}
function updateHealth(){
 const badge=$('#aiStatus');
 if(badge){badge.dataset.state=health;badge.textContent=aiLabels[health]}
 const form=$('#ask form');
 if(!form)return;
 const waiting=pendingChat.has(threadId());
 const online=health==='online';
 form.querySelector('[type=submit]').disabled=!online||waiting;
 form.elements.message.disabled=waiting;
 form.querySelector('[data-retry]').disabled=health==='checking'||waiting;
 form.querySelector('[data-retry]').hidden=!Progress.available||online;
 form.querySelector('[data-mode]').textContent=waiting?'Đang đợi trả lời…':online?'Hỏi tự do · Qwen cục bộ':Progress.available?aiLabels[health]:'Câu hỏi có sẵn · Mở bản web để dùng AI';
}
async function checkAI(){
 if(!Progress.available)return;
 if(probing)return probing;
 health='checking';updateHealth();
 probing=(async()=>{
  try{
   const r=await fetch('/api/ai-health',{cache:'no-store',signal:AbortSignal.timeout(5500)});
   if(!r.ok)throw Error();
   const state=await r.json();
   health=state.enabled===true&&state.provider==='qwen4'?'online':'offline';
  }catch{health='failed'}
  finally{probing=null;updateHealth()}
 })();
 return probing
}
function jumpToChat(){
 const panel=$('#ask');if(!panel)return;
 panel.scrollIntoView({block:'start'});
 panel.querySelector('[name=person]').focus({preventScroll:true});
}
function markContact(i){
 if(!draft.asked.includes(i)){draft.asked.push(i);saveWork()}
}
function threadId(){return key+':'+index+':'+$('#ask select').value}
function showThread(){
 const form=$('#ask form');if(!form)return;
 const role=form.elements.person.value,log=$('#chatLog');
 const items=(draft.dialogue||[]).filter(t=>t.role===role);
 log.innerHTML=items.map(t=>`<div class="chat-turn"><small>Bạn · ${h(date(t.time))}</small><p class="copy">${h(t.message)}</p>
 <div class="chat-answer"><b>${h(stage.contacts[role].name)}</b><p class="copy">${h(t.reply)}</p>
 <small>${t.confirmed?'Đã xác nhận':'Cần làm rõ'}${t.source?' · '+h(t.source):''}</small></div></div>`).join('')||'<small>Chưa có cuộc trao đổi với người này trong chặng này.</small>';
 log.scrollTop=log.scrollHeight;
 form.elements.message.value=draft.chatDrafts?.[role]||'';
 form.querySelector('[role=alert]').textContent=chatErrors.get(threadId())||'';
 form.querySelector('[data-example]').textContent='Xem câu hỏi có sẵn của '+stage.contacts[role].name.split(' · ')[0];
 updateHealth()
}
function contactPanel(){
 $$('[data-contact]').forEach(el=>el.ontoggle=()=>{if(el.isConnected&&el.open)markContact(+el.dataset.contact)});
 const host=$('#ask');
 host.innerHTML=`<form><div class="row spread"><strong data-mode></strong><button data-retry type="button" class="go">Kiểm tra lại AI</button></div>
 <label>Trao đổi với<select name="person">${stage.contacts.map((c,i)=>`<option value="${i}">${h(c.name)}</option>`).join('')}</select></label>
 <div id="chatLog" role="log" aria-label="Lịch sử trao đổi"></div>
 ${Progress.available?'<label>Câu hỏi của bạn<textarea name="message" rows="3" maxlength="512" required placeholder="Điều gì trong hồ sơ cần làm rõ?"></textarea></label><small>Chỉ dùng dữ liệu mô phỏng. Giữ 10 lượt gần nhất mỗi chặng. AI nhận tối đa 3 câu hỏi trước với cùng người.</small>':'<textarea hidden name="message"></textarea>'}
 <div role="alert"></div><div class="row spread"><button type="button" class="go" data-example></button><button type="submit" class="primary" ${Progress.available?'':'hidden'}>Gửi câu hỏi</button></div></form>`;
 const form=host.querySelector('form'),input=form.elements.message,person=form.elements.person;
 if(stage.contacts[draft.chatPerson])person.value=draft.chatPerson;
 person.onchange=()=>{draft.chatPerson=person.value;saveWork();showThread()};
 input.oninput=()=>{
  draft.chatDrafts??={};draft.chatDrafts[person.value]=input.value;
  chatErrors.delete(threadId());form.querySelector('[role=alert]').textContent='';saveWork();
 };
 input.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();form.requestSubmit()}};
 form.querySelector('[data-retry]').onclick=()=>checkAI();
 form.querySelector('[data-example]').onclick=()=>{
  const details=$('[data-contact="'+person.value+'"]');details.open=true;details.scrollIntoView({block:'center'});details.querySelector('summary').focus({preventScroll:true})
 };
 form.onsubmit=sendDialogue;
 showThread()
}
async function sendDialogue(e){
 e.preventDefault();
 const form=e.target,id=threadId(),role=form.elements.person.value,message=form.elements.message.value.trim();
 if(pendingChat.has(id)||health!=='online')return;
 if(!message){form.querySelector('[role=alert]').textContent='Hãy nhập câu hỏi trước khi gửi.';return}
 const k=key,n=index,w=draft,task=k+(n+1);
 w.chatDrafts??={};w.chatDrafts[role]=message;
 const history=(w.dialogue||[]).filter(t=>t.role===role).slice(-3).map(t=>t.message);
 pendingChat.add(id);chatErrors.delete(id);showThread();saveWork(true);
 try{
  const r=await fetch('/api/dialogue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task,role,message,session:'wt-local',history}),signal:AbortSignal.timeout(78000)});
  const data=await r.json();
  if(!r.ok)throw Error(data.error||'network');
  if(typeof data.reply!=='string'||!data.reply.trim()||data.reply.length>900)throw Error('bad_reply');
  const confirmed=data.confirmed===true;
  const item={time:Date.now(),role,message,reply:data.reply,source:typeof data.source==='string'?data.source.slice(0,180):'',confirmed};
  w.dialogue=[...(w.dialogue||[]),item].slice(-10);
  delete w.chatDrafts[role];
  if(confirmed&&!w.asked.includes(+role))w.asked.push(+role);
 }catch(err){
  const reason={no_match:'Chưa nhận ra ý hỏi. Hãy nêu rõ chỉ số hoặc chọn câu có sẵn.',busy:'AI đang bận. Vui lòng gửi lại sau.',offline:'AI chưa bật. Hãy dùng câu hỏi có sẵn.',timeout:'AI chưa kịp trả lời. Hãy thử gửi lại.',provider_unavailable:'AI tạm mất kết nối.',unauthorized:'Phiên đã hết hạn. Lưu bài trước khi đăng nhập lại.'};
  chatErrors.set(id,reason[err.message]||'Chưa nhận được phản hồi. Câu hỏi vẫn còn trong ô nhập.');
  if(['offline','provider_unavailable'].includes(err.message)||err.name==='TypeError')health='failed';
 }finally{
  pendingChat.delete(id);
  Progress.save(k,projects[k],true);
  if($('#ask form')&&id===threadId())showThread();else updateHealth()
 }
}
function recommend(){
 const item=historyRows().find(({n,entry:e,k,i})=>!n&&(!e.impact.ok||e.asked.length<LABS[k].stages[i].contacts.length||e.passed<e.count));
 if(!item)return '';
 const {entry:e,k,i}=item;
 const goal=!e.impact.ok?['deliver','Xử lý tác động · '+e.impact.metric]:e.passed<e.count?['sql','Đối chiếu lại số liệu sai với truy vấn']:['brief','Hỏi thêm đồng nghiệp trước khi kết luận'];
 return `<div class="question"><b>Đề xuất luyện tiếp · ${title(k)}</b><p>${h(goal[1])}</p>${link(`${k}/${i}/${goal[0]}`,'Về đúng bước cần luyện →','go')}</div>`
}
function render(){
 resetPractice();
 modal.close();stopRun();
 const [p,a,b]=location.hash.slice(1).split('/'),old=key,prior=index;
 page=nav.some(x=>x[0]===p)?p:'home';key=keys.includes(p)?p:null;
 if(Progress.blocked){page='home';key=null}
 if(key){
  job=LABS[key];project=projects[key];index=/^[012]$/.test(a)?+a:project.last||0;
  while(index>0&&!project.work[index-1].history.length)index--;
  draft=project.work[index];stage=job.stages[index];
  if(key!==old||index!==prior)output=null;
 }
 shell();
 if(Progress.blocked){
  main.innerHTML='<section class="box"><h1>WorkTrial · Lớp thực hành Data</h1><p>Đăng nhập để nhận dự án, xử lý tình huống và lưu tiến độ.</p>'+accountButtons()+'</section>';
 }else if(key){
  const tab=['sql','deliver'].includes(b)?b:'brief';
  main.innerHTML=workspace(tab);contactPanel();
  if(tab==='sql')bindNotebook();
  if(tab==='deliver'){
   $('#delivery').oninput=e=>{
    const el=e.target;if(!el.name)return;
    if(['reason','repair'].includes(el.name))draft[el.name]=el.value;else draft.values[el.name]=el.value;
    saveWork()
   };
   $('#delivery').onsubmit=submit;
  }
  Progress.status()
 }else{
  main.innerHTML=({home:dashboard,cases:()=>caseHub(a),saved:catalogue,person,help,trial,folder,team:teamPage,practice:()=>practicePage(a),paths:()=>pathsPage(a),interview:()=>interviewPage(a),labspace:()=>labspacePage(a)})[page]();
  if(page==='labspace')bindLabspace(a);
  if(page==='cases')bindIncidents(a);
  if(page==='interview')bindInterview();
  if(page==='practice')bindPractice(a);
  if(page==='team'&&Progress.user)loadInbox();
  if(page==='home')$('.hero').insertAdjacentHTML('afterend',recommend());
  if($('#search')){$('#search').oninput=filterCards;$('#filter').onchange=filterCards;filterCards()}
  if($('#prefs'))$('#prefs').onsubmit=async e=>{
   e.preventDefault();Object.assign(profile,Object.fromEntries(new FormData(e.target)));profile.name=profile.name.trim();saveProfile();render();toast(await Progress.flush()?'Đã lưu hồ sơ':'Chưa lưu được')
  }
 }
 document.title=(key?job.role:nav.find(x=>x[0]===page)[1])+' · WorkTrial Data';
 window.scrollTo(0,0);
 if(!Progress.blocked&&(key||page==='trial'||page==='home')){
  statusBar();
  if(key&&b==='chat')jumpToChat();
 }
 if(['login','register'].includes(p)&&!Progress.user)auth(p)
}
document.addEventListener('click',async e=>{
 const anchor=e.target.closest('a');
 if(anchor&&anchor.hash){modal.close();if(anchor.hash===location.hash&&anchor.closest('#rail'))render()}
 const button=e.target.closest('button[data-act]');if(!button)return;
 const [act,a,b,c]=button.dataset.act.split(':');
 switch(act){
 case 'open-chat':{
  if(key){jumpToChat();break}
  const next=projects[a].work.findIndex(w=>!w.history.length);
  location.hash=a+'/'+(next===-1?2:next)+'/chat';break
 }
 case 'close':modal.close();break;
 case 'login':case 'register':case 'password':auth(act);break;
 case 'logout':try{history.replaceState(null,'','#home');await Progress.account('logout',{})}catch(err){toast(err.message)}break;
 case 'alerts':popup('Thông báo',recommend()+historyRows().slice(0,5).map(({entry:t,k,i,n})=>`<p>${btn(`report:${k}:${i}:${n}`,h(t.impact.owner)+' · '+h(t.impact.metric),'choice')}</p>`).join('')+`<p>${link('trial','Kế toán cần chốt 537 đơn · Xem tình huống →','go')}</p>`);break;
 case 'search':{
  const field=$('#incidentSearch,#labSearch,#term,#search');
  if(field)field.focus();
  else{location.hash='cases';setTimeout(()=>$('#incidentSearch')?.focus(),100)}
  break
 }
 case 'pin':{
   const pinned=profile.saved.includes(a);profile.saved=pinned?profile.saved.filter(k=>k!==a):[...profile.saved,a];saveProfile();
   if($('#cards'))filterCards();else button.closest('.card').outerHTML=card(a);
   toast(pinned?'Đã bỏ lưu':'Đã lưu dự án');break
 }
 case 'sim':sim=a;trialResult=null;render();break;
 case 'choose':{
  trialResult=IMPACTS[sim][2].choices[+a];
  profile.trials=[{k:sim,x:trialResult,time:Date.now()},...profile.trials].slice(0,15);saveProfile();render();$('.consequence').scrollIntoView({block:'nearest'});break
 }
 case 'rewind':trialResult=null;render();$('.choice').focus();break;
 case 'run':execute();break;
 case 'refresh':loadInbox();break;
 case 'share':shareForm();break;
 case 'reply':shareForm(mail[+a]);break;
 case 'discard':popup('Xóa thư này khỏi hộp nhận?',btn('remove:'+a,'Xóa thư','light')+btn('close','Giữ thư','plain'));break;
 case 'remove':try{await Progress.team({remove:a});modal.close();loadInbox()}catch{toast('Chưa xóa được thư. Hãy tải lại hộp nhận.')}break;
 case 'trace':explainImpact(a);break;
 case 'ledger':csv('doi-soat-W2',{columns:['Mã đơn','Kỳ vọng','Ví','Lệch','Xử lý'],rows:ledger()});break;
 case 'starter':popup('Truy vấn gợi ý','<pre>'+h(stage.starter)+'</pre>'+btn('restore','Đưa vào trình soạn thảo','primary'));break;
 case 'restore':case 'reuse':modal.close();$('#query').value=act==='reuse'?draft.proofs[+a].query:stage.starter;$('#query').dispatchEvent(new Event('input'));$('#query').focus();break;
 case 'attach':attach();break;
 case 'unpin':draft.proofs.splice(+a,1);saveWork(true);$('#proofs').innerHTML=savedQueries();break;
 case 'csv':{const t=job.tables[+$('#tablePick').value];csv(t.name,t);break}
 case 'resultCsv':csv('ket-qua',output);break;
 case 'draft':download(`nhap-${key}-${index+1}.txt`,asText(key,index,draft));break;
 case 'download':{
  const entry=projects[a].work[b].history[c];
  download(`${a}-${+b+1}-${entry.ref||entry.time}.txt`,asText(a,+b,entry));break
 }
 case 'report':report(a,+b,+c);break;
 case 'edit':{
  const w=projects[a].work[b],chosen=w.history[c];
  popup('Quay về trước quyết định?',`<p>Bản nháp hiện tại sẽ được thay bằng nội dung đã nộp lúc ${date(chosen.time)}. Lịch sử nộp được giữ lại.</p>${btn(`restoreWork:${a}:${b}:${c}`,'Quay lại quyết định','primary')}`);break
 }
 case 'restoreWork':{
  const w=projects[a].work[b],chosen=structuredClone(w.history[c]);
  Object.assign(w,{values:chosen.values,asked:chosen.asked,reason:chosen.reason,proofs:chosen.proofs,repair:'',query:chosen.proofs[0]?.query});
  Progress.save(a,projects[a],true);modal.close();output=null;
  const route=`#${a}/${b}/deliver`;
  if(location.hash===route)render();else location.hash=route;
  setTimeout(()=>document.getElementsByName(IMPACTS[a][b].field||'decisionExtra')[0]?.focus(),100);break
 }
 case 'export':portfolio();break
 case 'journal':download('WorkTrial-Hanh-trinh.txt',['NHẬT KÝ MÔ PHỎNG · Tối đa 3 bản mỗi chặng',...historyRows().reverse().map(x=>asText(x.k,x.i,x.entry))].join('\n\n────────────\n\n'));break
 }
});
Progress.init([...keys,'profile']).then(async()=>{
 profile={saved:[],trials:[],...Progress.read('profile')};
 for(const k of keys)projects[k]={work:LABS[k].stages.map(()=>({history:[],values:{},proofs:[],asked:[]})),...Progress.read(k)};
 addEventListener('hashchange',render);render();
 if(Progress.available){
  await checkAI();
  addEventListener('online',checkAI);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkAI()})
 }
}).catch(err=>{console.error(err);Progress.failed()});
function sourceRows(k,table){return LABS[k].tables.find(t=>t.name===table).rows}
function ledger(){
 const orders=new Map();
 for(const [id,,date,,status] of sourceRows('da','orders'))if(status==='delivered'&&date>='2026-11-09'&&date<='2026-11-15')orders.set(id,{id,date,sale:0,refund:0,paid:null});
 for(const [id,,,price,qty,reduction] of sourceRows('da','lines'))if(orders.has(id))orders.get(id).sale+=price*qty-reduction;
 for(const [,id,date,status,amount] of sourceRows('da','refunds')){
  const item=orders.get(id);
  if(item&&status==='approved'&&date>=item.date&&Date.parse(date)-Date.parse(item.date)<604800000)item.refund+=amount;
 }
 for(const [,id,,amount,date] of sourceRows('da','wallet'))if(date&&orders.has(id))orders.get(id).paid+=amount;
 return [...orders.values()].map(o=>{
   const expected=o.sale*92/100-o.refund,gap=o.paid===null?null:o.paid-expected;
   return [o.id,expected,o.paid,gap,gap===null?'Chờ ví':gap?'Phúc · Xác minh phí':'Hà · Xác nhận']
 })
}
function reconcile(){
 const latest=new Map();
 for(const row of sourceRows('de','order_cdc')){
  const [, ,shop,id,seq,,,,arrived]=row,k=shop+'-'+id;
  if(id!=null&&arrived<'2026-11-18 07:30:00'&&(!latest.has(k)||latest.get(k)[4]<seq))latest.set(k,row)
 }
 return sourceRows('de','control_0730').map(([date,shop,n,amount])=>{
  const items=[...latest.values()].filter(r=>r[2]===shop&&r[6]===date&&r[5]!=='DELETE');
  const net=items.reduce((s,x)=>s+x[7],0);
  return [date,shop,items.length-n,net,amount,net-amount]
 })
}
function projection(size){
 const people=new Map(sourceRows('ds','allocation').map(([uid,arm,,start])=>[uid,{arm,start}]));
 for(const [,uid,status,time,loaded] of sourceRows('ds','payment_log')){
  const p=people.get(uid);if(p&&time>=p.start&&time<p.start+2880&&loaded<=24480)p[status]=true
 }
 const rate=(arm,type)=>{const rows=[...people.values()].filter(p=>p.arm===arm);return rows.filter(p=>p[type]).length/rows.length};
 const diff=type=>Math.round(size*(rate('B',type)-rate('A',type)));
 const gain=diff('paid'),risk=diff('technical_error');
 return [[`Chuyển đổi tăng thêm`,gain,gain*5000],['Người gặp lỗi tăng thêm',risk,-risk*15000],['Đóng góp ròng dự kiến','—',gain*5000-risk*15000]]
}
function tracePanel(k){
 if(k==='da'){
  const data=ledger(),mismatch=data.filter(r=>r[3]!==null&&r[3]!==0),pending=data.filter(r=>r[3]===null),clean=data.filter(r=>r[3]===0);
  return `<h3>Từ ví đến sổ kế toán</h3><p>Đối chiếu từng đơn đã giao tuần 2. Tiền kỳ vọng bằng 92% tiền hàng sau giảm, trừ hoàn được duyệt trong 7 ngày.</p>
  ${grid(['Phân loại','Số đơn','Việc phát sinh'],[['Khớp',clean.length,'Chốt '+num(clean.reduce((s,r)=>s+r[2],0))+' đ'],['Lệch phí',mismatch.length,'Đối chiếu với Phúc'],['Chờ ví',pending.length,'Kiểm tra ngày 27/11']])}
  <p>Tổng chênh ${num(mismatch.reduce((s,r)=>s+r[3],0))} đ, tổng trị tuyệt đối ${num(mismatch.reduce((s,r)=>s+Math.abs(r[3]),0))} đ. Hai khoản có thể triệt tiêu nhau khi cộng gộp.</p>
  ${grid(['Mã đơn','Kỳ vọng','Ví','Lệch','Xử lý'],[...mismatch,...pending].map(r=>r.map(v=>v===null?'Chờ ví':typeof v==='number'?num(v):v)))}
  ${btn('ledger','Tải bảng đối soát 537 đơn','light')}`
 }
 if(k==='de'){
  const rows=reconcile(),wrong=rows.filter(r=>r[2]||r[5]);
  return `<h3>Đối soát tới từng phân vùng</h3><p>Lấy phiên bản cao nhất cho mỗi cặp cửa hàng và đơn trước 07:30, sau đó loại bản ghi xóa. ${wrong.length}/${rows.length} cặp có chênh lệch. Độ lệch tuyệt đối ${num(wrong.reduce((s,r)=>s+Math.abs(r[5]),0))} đ.</p>${grid(['Ngày','Cửa hàng','Lệch đơn','Bản dựng','Tài chính','Lệch tiền'],rows.map(r=>r.map(v=>typeof v==='number'?num(v):v)))}`
 }
 return `<h3>Nếu mở B cho nhiều khách hơn?</h3><p>Thay quy mô để thử tác động lên doanh thu và đội hỗ trợ. Giữ nguyên tỷ lệ quan sát 48 giờ, 5.000 đ mỗi chuyển đổi tăng thêm và 15.000 đ mỗi khách gặp lỗi tăng thêm. Đây là dự báo, không phải kết quả đã xảy ra.</p><label>Quy mô giả định · <output id="size">20.000</output> khách<input type="range" id="scale" min="1000" max="50000" step="1000" value="20000"></label><div id="simulation"></div><p>Thay quy mô triển khai không làm thay đổi độ chắc chắn của thí nghiệm đã chạy. Cận trên vẫn là 2,37 điểm %, cao hơn giới hạn 2 điểm %.</p>`
}
function explainImpact(k){
 if(modal.open){
  modal.querySelector('#trace')?.remove();
  modal.querySelector('.consequence').insertAdjacentHTML('afterend','<section id="trace">'+tracePanel(k)+'</section>');
  $('#trace').scrollIntoView()
 }else popup('Kiểm tra nguồn gốc tác động',tracePanel(k));
 if($('#scale')){
  const slider=$('#scale');
  slider.oninput=()=>{$('#size').textContent=num(+slider.value);$('#simulation').innerHTML=grid(['Kịch bản','Người','Đồng'],projection(+slider.value).map(row=>row.map(v=>typeof v==='number'?num(v):v)))};
  slider.oninput();
 }
}
let mail=[];
function teamPage(){
 return '<div class="row spread"><h1>Bàn giao nhóm</h1>'+(Progress.user?btn('refresh','Làm mới hộp nhận','light'):'')+'</div>'+
 '<section class="box"><h2>Nhờ đồng nghiệp kiểm tra quyết định</h2><p>Chia sẻ bản nộp với một tài khoản cùng máy chủ. Người nhận có thể rà lại câu SQL, kiểm tra tác động và trả lời trước khi bạn sửa bài.</p>'+
 (Progress.user?(historyRows().length?btn('share','Gửi bài để phản biện','primary'):link('cases/projects','Nộp một bài trước khi chia sẻ →','go')):'<p>Cần đăng nhập để trao đổi với thành viên khác.</p>'+accountButtons())+
 '</section><div id="inbox"></div>';
}
async function loadInbox(){
 const target=$('#inbox');target.textContent='Đang tải thư…';
 try{
  const {items}=await Progress.team();if(!target.isConnected)return;
  mail=items;
  target.innerHTML='<h2>Hộp nhận · '+items.length+'/25</h2>'+items.map((m,i)=>'<section class="box"><small>'+h(m.from)+' · '+date(m.time)+' · '+(m.reply?'Phản hồi':'Đề nghị kiểm tra')+'</small><h3>'+h(LABS[m.task].stages[m.stage].title)+'</h3><details><summary>Đọc nội dung</summary><p class="copy">'+h(m.content)+'</p></details><div class="actions">'+btn('reply:'+i,'Phản hồi','light')+link(m.task,'Mở dự án','go')+btn('discard:'+m.id,'Xóa thư','plain')+'</div></section>').join('')+
  (!items.length?'<p>Chưa có thư. Tên nhận bài của bạn là <b>'+h(Progress.user)+'</b>.</p>':'');
 }catch{target.textContent='Không tải được hộp nhận. Hãy kiểm tra phiên đăng nhập.'}
}
function shareForm(incoming){
 const list=historyRows();
 popup(incoming?'Gửi phản hồi':'Yêu cầu phản biện','<form id="peer"><label>Tài khoản nhận<input name="to" required maxlength="32" '+(incoming?'readonly value="'+h(incoming.from)+'"':'')+'></label>'+
 (incoming?'':'<label>Bản nộp<select name="item">'+list.map(({entry,k,i},n)=>'<option value="'+n+'">'+title(k)+' · Chặng '+(i+1)+' · '+date(entry.time)+'</option>').join('')+'</select></label>')+
 '<label>'+(incoming?'Bạn phát hiện gì và cần sửa ra sao?':'Điều bạn muốn đối chiếu')+'<textarea name="note" maxlength="2500" rows="4" required></textarea></label><details><summary>Xem nội dung đính kèm</summary><p class="copy"></p></details><div role="alert"></div><button class="primary">Gửi cho đồng nghiệp</button></form>');
 const f=$('#peer'),attachment=f.querySelector('.copy');
 function preview(){
  if(incoming){attachment.textContent='Phản hồi cho thư ngày '+date(incoming.time);return}
  const {k,i,entry:e}=list[+f.elements.namedItem('item').value];
  attachment.textContent=asText(k,i,e).split('Đối chiếu tự động')[0];
 }
 preview();if(!incoming)f.elements.namedItem('item').onchange=preview;
 f.onsubmit=async e=>{
  e.preventDefault();const button=f.querySelector('button'),msg=f.querySelector('[role=alert]');
  const rec=incoming?{k:incoming.task,i:incoming.stage}:list[+f.elements.namedItem('item').value];
  button.disabled=true;
  try{
   await Progress.team({to:f.elements.to.value.trim().toLowerCase(),task:rec.k,stage:rec.i,content:f.elements.note.value+'\n\n'+attachment.textContent,reply:!!incoming});
   modal.close();toast('Đã gửi phản hồi đến hộp nhận của đồng nghiệp.')
  }catch(err){msg.textContent=({recipient_unknown:'Không có tài khoản nhận này.',inbox_full:'Hộp thư người nhận đã đầy.',invalid_input:'Kiểm tra tài khoản khác với tài khoản của bạn và kích thước thư dưới 32 KB.',too_large:'Bản nộp quá lớn để gửi. Hãy tải bài về máy.'})[err.code]||'Chưa gửi được. Kiểm tra kết nối và thử lại.';button.disabled=false}
 }
}
