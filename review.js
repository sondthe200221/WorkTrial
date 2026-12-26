'use strict';
// Field order follows each case's automated grading rows.
const destinations={
 analyst:'stale known w1 delta urban fixed cause ceiling action memo',
 ba:'actor seconds stop b01 b02 b03 b04 b05 lock duplicate pending',
 qa:'below lowerFee report severity fixed expressExpected ship',
 marketing:'search move s forecast note newcost experiment',
 analyst2:'known ontime rate best decision',ba2:'rule c1 c2 c3 c4 c5',
 qa2:'a b1 c scope release',marketing2:'a pct wait meaning action',operations2:'count first orders remaining route'
};
const outcomes={
 analyst:'Gửi Lan bảng đối soát tỷ lệ giao đúng hẹn và đề xuất có nên yêu cầu xử lý đối tác.',
 ba:'Gửi Mai quy tắc hủy đơn và tiêu chí nghiệm thu để đội kỹ thuật triển khai.',
 qa:'Gửi Dương phiếu lỗi, kết quả thử lại và khuyến nghị có nên phát hành.',
 marketing:'Gửi Thảo phương án phân bổ ngân sách và điều kiện tăng hoặc dừng chi.',
 operations:'Bàn giao danh sách ưu tiên gọi khách và xử lý đơn còn tồn cho trưởng ca.'
};
function evidenceOf(entry){
 const runs=entry.runs||[];
 if(id==='qa2'){
   const direct=runs.some(line=>line.endsWith('Hỏa tốc · 300000 đ · Phí 45000 đ · Giỏ mới'));
   const changed=total=>runs.some((line,i)=>{
     const first=line.split(' · '),next=runs[i+1]?.split(' · ');
     return first[5]==='Giỏ mới'&&first[2]==='Tiêu chuẩn'&&first[3]===total+' đ'&&next?.length===5&&
       next[1]===first[1]&&next[2]==='Hỏa tốc'&&next[3]===first[3];
   });
   const missing=[!direct&&'A · chọn Hỏa tốc ngay trên giỏ mới',!changed(300000)&&'B · đổi phương thức ở 300.000 đ',!changed(299999)&&'C · đổi phương thức ở 299.999 đ'].filter(Boolean);
   return missing.length?'Trong 20 lần tính gần nhất, chưa thấy đủ thao tác. Hãy thử lại từng ca sau trên giỏ mới. '+missing.join('. ')+'.':'Nhật ký có cả ba chuỗi A, B, C. Hãy đối chiếu số tiền trên phiếu với lần tính đầu sau khi đổi.';
 }
 if(id==='qa')return ['RC1','RC2'].every(v=>runs.some(s=>s.startsWith(v)))?'Đã có lượt chạy cả hai phiên bản. Kiểm tra giá trị biên và phương thức trong phiếu lỗi.':'Nhật ký chưa có đủ RC1 và RC2. Hãy thử cả hai trước khi khuyến nghị phát hành.';
 if(c.sql)return !entry.result?'Chưa có kết quả SQL. Nếu dùng CSV, ghi rõ phiên bản dữ liệu và phép tính để đồng nghiệp kiểm tra.':
   entry.query&&!entry.result.startsWith(entry.query.trim()+'\n')?'Truy vấn đang soạn khác lần đã chạy. Chạy lại trước khi dùng số liệu.':'Đã đính kèm lần chạy SQL gần nhất. Kiểm tra nguồn, mẫu số và đơn bị loại.';
 return (c.review||window.initialReviews[id])[0];
}
function compareEntry(entry){
 const i=state.history.indexOf(entry);
 const old=i<0?null:state.history[i+1];
 if(!old)return null;
 return {ref:old.ref||old.date,delta:entry.score-old.score,changes:fields.filter(f=>
   JSON.stringify(entry.values[f.id])!==JSON.stringify(old.values[f.id])
 ).map(f=>({label:f.label,before:old.values[f.id],after:entry.values[f.id]}))};
}
function changeLines(entry){
 const info=compareEntry(entry);
 if(!info)return entry.note?['Lý do sửa · '+entry.note]:[];
 return ['So với lượt '+info.ref+' · '+(info.delta>0?'+':'')+info.delta+' điểm tự động',
   ...(entry.note?['Lý do sửa · '+entry.note]:[]),
   ...(info.changes.length?info.changes.flatMap(x=>[x.label,'Trước · '+x.before,'Sau · '+x.after]):['Các câu trả lời không đổi.'])];
}
function reviewPanel(entry,rows){
 const mentor=window.mentorNotes[id],review=c.review||window.initialReviews[id];
 const changes=changeLines(entry);
 const first=rows.findIndex(r=>!r.pass);
 const target=first<0?fields.filter(f=>f.type==='textarea').at(-1).id:destinations[id].split(' ')[first];
 const field=fields.find(f=>f.id===target);
 const proof=evidenceOf(entry);
 const text=fields.filter(f=>f.type==='textarea').map(f=>'<b>'+h(f.label)+'</b><p class="copy">'+h(entry.values[f.id])+'</p>').join('');
 return '<small>'+h(entry.date)+' · '+h(entry.ref)+'</small><article class="evidence"><strong>Kiểm tra bằng chứng</strong><p>'+h(proof)+'</p></article>'+
  '<p>Điểm chỉ tính các câu có đáp án. Để nhận góp ý về lập luận, tải lượt này và gửi cho người hướng dẫn.</p>'+
  '<button data-fix="'+h(target)+'">'+(first<0?'Rà lại phần viết':'Sửa trong bản nháp')+' · '+h(field.label)+' →</button>'+
  (changes.length?'<details class="changes"><summary>So sánh với lần nộp trước</summary><p class="copy">'+h(changes.join('\n'))+'</p></details>':'')+
  '<details class="submittedWork"><summary>Đọc lại bài đã nộp</summary>'+fields.map(f=>'<p><b>'+h(f.label)+'</b></p><p class="copy">'+h(entry.values[f.id])+'</p>').join('')+'</details>'+
  '<h3>Người nhận sẽ hỏi gì?</h3><ul>'+review.filter(s=>s!==proof).map(s=>'<li>'+h(s)+'</li>').join('')+'</ul>'+
  '<details class="mentor"><summary>Mở ví dụ bàn giao và lời giải thích</summary><div class="compare"><div><h3>Bài của bạn</h3>'+text+'</div><div><h3>Ví dụ tham khảo</h3><p class="copy">'+h(mentor.sample)+'</p></div></div><ul>'+mentor.why.map(s=>'<li>'+h(s)+'</li>').join('')+'</ul><b>Dễ nhầm</b><p>'+h(mentor.pitfall)+'</p><b>Nếu tình huống thay đổi</b><p>'+h(mentor.challenge)+'</p></details>';
}
