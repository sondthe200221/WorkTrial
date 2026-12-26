'use strict';
// Each goal is a question the learner should be able to answer at that level.
// Progress is cumulative. Review needs use the most recent graded attempt only.
const pathGoals={
 da:[
  'Bạn tính doanh thu theo ngày nào? Kiểm tra lại một đơn qua biên tuần và một đơn có nhiều dòng hàng.',
  'Sau khi nối bảng, số đơn và tổng tiền thay đổi thế nào? Thử một đơn có hai lần hoàn cùng số tiền.',
  'Nếu hai sai lệch trái dấu triệt tiêu nhau, bạn sẽ gửi danh sách nào cho người chốt sổ?'
 ],
 de:[
  'Sau khi nhận lại một bản tin, số sự kiện và số đơn biến động ra sao? Kiểm đếm riêng các dòng thiếu khóa.',
  'Khi bản tin cũ đến sau lệnh xóa, phiên bản nào được giữ? Kiểm tra cả khóa cửa hàng và thứ tự tại nguồn.',
  'Nếu chỉ có một cửa sổ chạy bù, bạn chọn những ngày nào? Nêu cách xác nhận kết quả trước khi đổi phiên bản.'
 ],
 ds:[
  'Ai nằm trong mẫu số thử nghiệm? So sánh tập được phân nhóm với tập có ghi nhận lượt xem.',
  'Một người thử thanh toán nhiều lần nhưng thành công một lần. Họ xuất hiện ở chỉ số nào, trong cửa sổ nào?',
  'Lợi ích dự kiến tăng nhưng lỗi thanh toán cũng tăng. Ngưỡng rủi ro nào sẽ khiến bạn hoãn phát hành?'
 ]
};
function pathReport(role){
 const k=keys.includes(role)?role:keys.includes(profile.target)?profile.target:keys[0];
 const items=skillBank().filter(d=>d.key===k).map(d=>{
  const r=statFor(d),last=r.log?.[0],done=!!r.done;
  const review=last?.ok===false||(!done&&r.attempts>0);
  const pending=!done||review;
  const status=review?(done?'Ôn lại':'Thử lại'):done?'Đã đạt':r.query?.trim()?'Đang làm':'Chưa làm';
  return {d,done,review,pending,status,when:last?.time||0,repeat:review&&r.log?.[1]?.ok===false}
 }).sort((a,b)=>a.d.level-b.d.level||a.d.stage-b.d.stage||a.d.minutes-b.d.minutes);
 // Prefer a concrete failure, then an open draft, then the next untried item.
 const needs=items.filter(x=>x.review).sort((a,b)=>Number(b.repeat)-Number(a.repeat)||a.d.level-b.d.level||b.when-a.when);
 const next=needs[0]||items.find(x=>x.status==='Đang làm')||items.find(x=>x.pending);
 const sessions=(profile.interviews||[]).filter(s=>s.key===k&&Number.isFinite(s.score));
 const groups=[1,2,3].map(level=>{
  const list=items.filter(x=>x.d.level===level);
  return {level,list,reviews:list.filter(x=>x.review).length,done:list.filter(x=>x.done).length,
   minutes:list.reduce((n,x)=>n+(x.pending?x.d.minutes:0),0)}
 }).filter(group=>group.list.length);
 const topics=Object.keys(tracks).map(type=>{
  const set=items.filter(x=>x.d.type===type),reviews=needs.filter(x=>x.d.type===type);
  const focus=reviews[0]||set.find(x=>x.status==='Đang làm')||set.find(x=>x.pending);
  return {type,focus,size:set.length,done:set.filter(x=>x.done).length,reviews:reviews.length}
 }).filter(t=>t.size).sort((a,b)=>b.reviews-a.reviews||Number(!!b.focus)-Number(!!a.focus));
 return {k,items,groups,topics,needs,next,sessions,done:items.filter(x=>x.done).length}
}
function pathsPage(role){
 const {k,items,groups,topics,needs,next,sessions,done}=pathReport(role);
 const latest=sessions[0],previous=sessions.slice(1).find(s=>s.plan===latest.plan&&s.minutes===latest.minutes);
 const delta=previous?latest.score-previous.score:null;
 const reason=!next?'':next.repeat?'Hai lượt gần nhất chưa đạt. Hãy thử một ca biên trước khi nộp lại.':
  next.review?(next.done?'Bạn từng đạt, nhưng lần nộp gần nhất chưa đạt. Hãy thử lại mà không xem lời giải.':'Lần nộp gần nhất chưa đạt. Xem lại phản hồi và kiểm tra một giả định trong bài.') :
  next.status==='Đang làm'?'Bạn còn bản nháp chưa nộp.':'Bắt đầu từ bài chưa làm ở mức dễ nhất còn lại.';
 const practiceRow=({d,status})=>link('practice/'+d.id,`<span><strong>${h(d.title)}</strong><small>${h(d.skill)} · ${d.minutes} phút</small></span><span>${h(tracks[d.type])}</span><span>${status} →</span>`,'drillRow');
 const recommended=next?`<small>GỢI Ý TIẾP THEO · ${h(tracks[next.d.type])} · ${next.d.minutes} phút</small><h2>${h(next.d.title)}</h2><p>${reason}</p>${link('practice/'+next.d.id,'Mở bài luyện →','primary')}`:
  `<h2>Đã đạt toàn bộ bài ${title(k)}</h2><p>Hãy thử bảo vệ kết luận khi có người chất vấn hoặc áp dụng vào một ca làm việc.</p>${link('interview/'+k,'Vào phỏng vấn →','primary')}`;
 return `<div class="row spread"><h1>Lộ trình cá nhân</h1>${link('practice','Tất cả bài luyện →','go')}</div>
 <div class="tabs">${keys.map(key=>link('paths/'+key,title(key),key===k?'here':'')).join('')}</div>
 <section class="box">${recommended}
 ${needs.length?`<details><summary>${needs.length} bài cần ôn theo lần nộp gần nhất</summary><p>Một bài đã đạt vẫn được tính vào tiến độ nếu bạn làm sai khi ôn lại.</p>${needs.map(practiceRow).join('')}</details>`:''}</section>
 <div class="row spread"><h2>${title(k)} · ${done}/${items.length} bài đã đạt</h2><small>Thời lượng gợi ý gồm cả bài cần ôn</small></div>
 <div class="stats">${groups.map(({level,list,minutes,done,reviews})=>`<section class="box"><div class="row spread"><strong>${difficulty[level]}</strong><span>${done}/${list.length}</span></div><progress aria-label="${difficulty[level]}" value="${done}" max="${list.length}"></progress><small>${minutes} phút còn lại · ${reviews} bài ôn</small></section>`).join('')}</div>
 <details class="box"><summary>Tiến độ theo nhóm kỹ năng · ${topics.length} nhóm</summary>
 <p>Nhóm có nhiều bài vừa làm sai xếp trước. Chọn một nhóm để mở bài cần ưu tiên.</p>
 ${topics.map(({type,focus,size,done,reviews})=>{
  const row=`<span><strong>${h(tracks[type])}</strong><small>${focus?h(focus.d.title):'Đã hoàn thành mọi bài trong nhóm'}</small></span><span>${done}/${size} bài đạt</span><span>${reviews?reviews+' bài ôn →':focus?'Luyện tiếp →':'✓ Đã đạt'}</span>`;
  return focus?link('practice/'+focus.d.id,row,'drillRow'):`<div class="drillRow">${row}</div>`
 }).join('')}</details>
 <section class="box"><div class="row spread"><h2>Phỏng vấn · ${title(k)}</h2>${link('interview/'+k,'Luyện phỏng vấn →','light')}</div>
 ${latest?`<p>${sessions.length} phiên đã lưu · Gần nhất <strong>${latest.score}/100</strong>${previous?` (${delta>0?'+':''}${delta} điểm so với phiên trước cùng cấu hình)`:''} · Cao nhất ${Math.max(...sessions.map(s=>s.score))}/100</p><small>Độ chênh điểm chỉ xét cùng vai trò, bộ đề và thời lượng. Điểm cao nhất tính trên các phiên còn lưu của vai trò này.</small>`:
  '<p>Chưa có phiên nào cho vai trò này. Hãy thử một buổi có tính giờ để lấy mốc so sánh.</p>'}</section>
 <div class="row spread"><h2>Bài theo mức độ</h2>${link('cases','Áp dụng vào ca làm việc →','go')}</div>
 ${groups.map(({level,list,done})=>`<details class="box" ${next?.d.level===level?'open':''}><summary>${difficulty[level]} · ${done}/${list.length} bài đạt</summary>
 <p>${pathGoals[k][level-1]}</p>${list.map(practiceRow).join('')}</details>`).join('')}`
}
