'use strict';
function accountLinks(){
 if(!Progress.available)return '<span class="mode">Ngoại tuyến</span>';
 return Progress.user?'<span class="mode">'+h(Progress.user)+'</span>'+button('logout','Đăng xuất'):
 button('login','Đăng nhập')+button('register','Tạo tài khoản','primary');
}
function welcome(){
 $('#actions').innerHTML=accountLinks();
 main.innerHTML='<div class="home"><section class="hero"><div><small>WORKTRIAL · LỚP THỰC HÀNH</small><h1>Bắt đầu ca làm việc</h1><p>Đăng nhập để nhận nhiệm vụ và xem lại bài đã nộp. Nếu đây là lần đầu, dùng mã tham gia do người tổ chức cung cấp để tạo tài khoản.</p></div></section></div>';
}
function auth(register){
 const label=register?'Tạo tài khoản':'Đăng nhập';
 show(label,'<p>Lưu bài theo tài khoản để tiếp tục ở thiết bị khác. Bài làm ở chế độ khách được giữ riêng trên máy này.</p>'+
 '<form id="account"><label>Tên đăng nhập<input name="username" autocomplete="username" required pattern="[a-zA-Z0-9_\\-]{3,32}" minlength="3" maxlength="32"></label><small>3–32 ký tự gồm chữ không dấu, số, gạch ngang hoặc gạch dưới.</small>'+
 '<label>Mật khẩu<input name="password" type="password" autocomplete="'+(register?'new':'current')+'-password" required minlength="10" maxlength="128"></label><small>Tối thiểu 10 ký tự.</small>'+
 (register?'<label>Mã tham gia nếu lớp yêu cầu<input name="invite" autocomplete="off" maxlength="256"></label>':'')+
 '<p role="alert"></p><div class="line"><button class="primary" type="submit">'+label+'</button>'+button(register?'login':'register',register?'Đã có tài khoản':'Tạo tài khoản')+'</div></form>');
 const form=$('#account');form.onsubmit=async e=>{
  e.preventDefault();const submit=form.querySelector('[type=submit]');submit.disabled=true;
  form.querySelector('[role=alert]').textContent='Đang xử lý…';
  try{await Progress.account(register?'register':'login',Object.fromEntries(new FormData(form) ))}
  catch(err){form.querySelector('[role=alert]').textContent=err.message;submit.disabled=false}
 };
}
const operationsLink=()=>window.embeddedOps?'#operations':'operations.html';
function home(){
 document.title='WorkTrial · Chọn vị trí';
 $('#actions').innerHTML=button('guide','Hướng dẫn')+accountLinks();
 const roles={...CASES,operations:{title:'Order Operations',subtitle:'Lên danh sách gọi khách',minutes:20}};
 let done=0;
 const cards=Object.keys(tracks).map(k=>{
  const first=roles[k];
  if(!first)return '';
  const shifts=[k,k+'2'].map((slug,i)=>{
   const job=roles[slug];if(!job)return '';
   const saved=load(slug),previous=saved.history?.[0],count=saved.records?.filter(r=>r.passed).length;
   const submitted=!!previous||count===5;
   if(submitted)done++;
   const status=previous?'Đã nộp · '+h(previous.score)+'/100':count?count+'/5 bài':saved.values?'Tiếp tục':job.minutes+' phút';
   return '<a class="shift '+(submitted?'submitted':'')+'" href="'+(slug==='operations'?operationsLink():'#'+slug)+'"><span>Ngày '+(i+1)+'</span><strong>'+h(job.subtitle)+'</strong><span>'+status+' →</span></a>'
  }).join('');
  return '<article class="card"><div class="row">'+icon(k)+'<div><h2>'+h(first.title)+'</h2><span>'+tracks[k][0]+'</span></div></div><p class="outcome">'+h(outcomes[k])+'</p>'+shifts+'</article>';
 }).join('');
 main.innerHTML='<section class="home"><div class="hero"><div><small>5 VỊ TRÍ &nbsp; / &nbsp; 10 CA LÀM VIỆC</small><h1>Hôm nay bạn thử việc gì?</h1><p>Ngày đầu, nhận việc và gửi kết quả. Ngày thứ hai, xử lý thay đổi dựa trên hồ sơ mới và bài bạn đã bàn giao.</p></div><div class="figure" aria-hidden="true"><div><b>↗</b><i></i><i></i><i></i><i></i><i></i></div><span>✓</span></div></div>'+
 '<div class="line group"><h2>Ca thực hành</h2><b>'+done+'/10 ca đã nộp</b></div><div class="track"><i style="width:'+done*10+'%"></i></div><p>'+(Progress.user?'Học với tài khoản '+h(Progress.user)+' · Lưu trên máy chủ':'Chế độ khách · Lưu riêng trên trình duyệt này')+' · Điểm chỉ tính phần tự động. Tải bài để gửi người hướng dẫn.</p><div class="cards">'+cards+
 '<aside class="panel portfolio"><small>HỒ SƠ THỰC HÀNH</small><h2>'+(done?'Bài bàn giao của bạn':'Từ ca làm đến hồ sơ cá nhân')+'</h2><p>'+(done?'Tải bản tổng hợp của '+done+' ca đã hoàn thành, gồm quyết định, nội dung gửi đồng nghiệp và minh chứng của lần nộp gần nhất. Bản nháp và bài mẫu được giữ riêng.':'Chọn nghề và đọc tin giao việc. Bạn có thể bắt đầu ngay ở ngày 2 bằng hồ sơ mô phỏng. Sau khi nộp, quay lại đây để tải các bài đã làm trong một tệp.')+'</p>'+(done?button('portfolio','Tải hồ sơ · TXT','primary'):button('guide','Xem cách thực hành'))+'</aside></div></section>';
}
function portfolio(){
 const lines=['WORKTRIAL · HỒ SƠ THỰC HÀNH',Progress.user||'Khách','Tình huống mô phỏng. Điểm tự động chỉ phản ánh các mục có đáp án.'];
 for(const k of Object.keys(tracks).flatMap(key=>[key,key+'2'])){
  const data=load(k),entry=data.history?.[0];
  if(k==='operations'){
   if(data.records?.filter(x=>x.passed).length===5){
    lines.push('','## Điều phối đơn hàng · Ngày 1',...data.records.map((r,i)=>'Nhiệm vụ '+(i+1)+' · '+r.tries.at(-1).join(', ')));
   }
  }else if(entry){
   const job=CASES[k];
   lines.push('','## '+job.title+' · '+job.subtitle,'Gửi '+job.sender+' · '+entry.date+' · '+entry.score+'/100 tự động');
   for(const f of job.steps.flatMap(t=>t.fields).sort((a,b)=>Number(b.type==='textarea')-Number(a.type==='textarea')))lines.push('',f.label,String(entry.values[f.id]??''));
   if(entry.note)lines.push('Lý do sửa · '+entry.note);
   if(entry.result)lines.push('Truy vấn và kết quả gần nhất',entry.result);
   if(entry.runs?.length)lines.push('Nhật ký thử',...entry.runs);
   if(entry.forecastSnapshot)lines.push('Phương án trước tin 72 giờ',entry.forecastSnapshot);
  }
 }
 download('WorkTrial-ho-so.txt',lines.join('\r\n'));
}
function dayLink(){
 return id.endsWith('2')?'<a href="'+(id==='operations2'?operationsLink():'#'+id.slice(0,-1))+'">← Ngày 1</a>':'<a href="#'+id+'2">Ngày 2 →</a>';
}
function displayPlan(){
 if(id==='marketing'&&state.forecastSnapshot) $('.brief').insertAdjacentHTML('beforeend','<details><summary>Phương án trước khi nhận tin 72 giờ</summary><p class="copy">'+h(state.forecastSnapshot)+'</p></details>');
}
function addShift(){
 displayPlan();
 const second=id.endsWith('2');
 $('.heading small').prepend('Ngày '+(second?'2':'1')+'   /   ');
 $('.heading').insertAdjacentHTML('beforeend','<div class="dayLinks">'+(second?button('previous','Bài ngày 1'):'')+dayLink()+'</div>');
 if(Progress.user)$('#actions').insertAdjacentHTML('afterbegin','<span class="mode">'+h(Progress.user)+'</span>');
 if(state.runs?.length)$('#step').parentElement.insertAdjacentHTML('beforeend','<details><summary>Nhật ký đã lưu khi mở bài</summary><p class="copy">'+h(state.runs.join('\n'))+'</p></details>');
}
function viewPrevious(){
 const k=id.slice(0,-1),data=load(k),e=data.history?.[0];
 let html='<p>Bạn chưa nộp ca đầu. Có thể dùng hồ sơ mô phỏng trong ngày 2 hoặc trở về ngày 1 để bắt đầu.</p>';
 if(e){
  html='<p>'+h(e.date)+' · '+h(e.score)+'/100 tự động · Bài viết chờ nhận xét</p>'+
   CASES[k].steps.map(t=>'<h3>'+h(t.title)+'</h3>'+t.fields.map(f=>'<b>'+h(f.label)+'</b><p class="copy">'+h(e.values[f.id])+'</p>').join('')).join('');
 }else if(data.records?.some(r=>r.tries.length)){
  html=data.records.map((r,i)=>'<p>Nhiệm vụ '+(i+1)+' · '+h(r.tries.at(-1)?.join(', ')||'Chưa chọn mã')+'</p>').join('');
 }
 show('Bàn giao ngày 1',html+dayLink());
}
function addReview(entry){
 const fix=modal.querySelector('[data-fix]');
 fix.onclick=()=>{
  modal.close();
  go(c.steps.findIndex(t=>t.fields.some(f=>f.id===fix.dataset.fix)));
  document.getElementsByName(fix.dataset.fix)[0]?.focus();
 };
 modal.querySelector('[data-do=snapshot]').onclick=()=>exportWork(entry);
}
