'use strict';
// Mốc lấy theo phiếu giao việc. Mỗi nhánh là giả định diễn tập, không phải
// đồng hồ thời gian thực. Chỉ số nhánh khớp thứ tự lựa chọn trong impacts.js.
const recoveryRoutes={
 da:[
  {
   when:'Trước khi Nhi ký tờ trình',
   late:[
    'Đội bán hàng có thể cam kết chi theo giá niêm yết. Khi ấy cần xin sửa cả tờ trình lẫn bản trình chiếu.',
    'Kế hoạch bị lùi dù kho đã chốt số đơn. Duy cần khôi phục bảng và đánh dấu riêng phần còn chờ hoàn tiền.'
   ],
   verify:'Đối chiếu số đơn theo ngày giao với kho. Nhi cần thấy cầu nối từ giá niêm yết qua chiết khấu tới doanh số trước hoàn của từng tuần.',
   drill:3
  },
  {
   when:'Trước khi chốt lịch LIVE và đặt ngân sách',
   late:[
    'Nếu khoản tăng đã được đặt, An phải rà phần chi có thể hủy. Doanh số giảm chưa cho biết số tiền hủy được.',
    null,
    'Nếu đã nhường khung phát sóng, Nhi cần kiểm tra lịch thay thế với đội bán hàng. Không thể dùng số đơn quá khứ để tính đơn mất trong tương lai.'
   ],
   verify:'Bàn giao bảng tuần × kênh theo cùng cửa sổ D7. Đối chiếu tổng hoàn theo từng refund_id, kể cả các khoản trùng số tiền. Kiểm tra riêng từng điều kiện duyệt chi.',
   drill:6
  },
  {
   when:'Trước 16h hôm nay và lúc 09h ngày 27/11',
   late:[
    'Phúc có thể bỏ lỡ lượt kiểm phí. Sổ sáng mai vẫn cần tách đơn chờ khỏi đơn đã xác nhận thay vì mặc định các khoản chưa ghi ví bằng 0.',
    null,
    'Hà phải tiếp tục giải trình vì sao phần đã khớp vẫn bị treo. Đợi sổ mới cũng không tự giải quyết hai khoản lệch phí.'
   ],
   verify:'Bàn giao ba danh sách không giao nhau và phủ đủ W2. Hà kiểm nhóm khớp, Phúc xác nhận phí từng mã. Đối chiếu lại các đơn chờ bằng sổ mới.',
   drill:8
  }
 ],
 de:[
  {
   when:'Trước 07:10 · phiếu DE-284',
   late:[
    null,
    'Nếu quy tắc sai đi vào lần chạy bù, một đợt phát lại có thể làm thay đổi trạng thái cũ. Khánh phải chặn đổi bảng và dựng lại ứng viên.',
    'Nếu đơn đã xóa đi vào bảng tạm, cửa hàng có thể thấy doanh số của đơn hủy. Hà cần cung cấp lịch sử phiên bản cho những khóa bị ảnh hưởng.'
   ],
   verify:'Đính kèm một khóa có sự kiện đến sai thứ tự và một khóa kết thúc bằng DELETE. Phát lại dữ liệu đến mốc 07:00, so trạng thái cuối cho từng khóa ghép.',
   drill:2
  },
  {
   when:'Trước khi duyệt chạy bù · mốc dữ liệu 07:00',
   late:[
    'Nếu dùng hết lượt chạy, Duy cần xếp lại lịch sửa ngày còn sót. Tài chính có thể phải đợi bản dựng tiếp theo.',
    null,
    'Nếu lệnh vẫn vượt hạn mức, Duy không thể cấp lịch. Cần báo Tài chính rằng v18 còn đang phục vụ và chưa có bản thay được duyệt.'
   ],
   verify:'Gửi Hạnh chênh lệch theo từng ngày và cửa hàng. Chạy thử lại đúng phạm vi, kiểm tra vùng ngoài kế hoạch không đổi và giữ đường quay về v18.',
   drill:7
  },
  {
   when:'Phản hồi trước 07:45 · cập nhật 07:50 · lịch gửi 08:00',
   late:[
    'Nếu cả hai cửa hàng đã dùng số sai, Mai phải thu hồi từng bản đã gửi. Sửa tổng toàn kỳ sẽ không sửa được hai báo cáo riêng.',
    'Nếu giám đốc đã nhận bản thiếu ngày, Mai phải đính chính phạm vi và ngăn so sánh kỳ thiếu với kỳ đủ.'
   ],
   verify:'Hà cung cấp sổ cấp đơn, Mai xác nhận cùng mốc 07:30. Chỉ xét phát hành khi đủ 12 cặp, từng cặp khớp cả số đơn lẫn tiền và không đổi khi phát lại.',
   drill:8
  }
 ],
 ds:[
  {
   when:'Trước cuộc họp chọn mẫu phân tích',
   late:[
    'Vy có thể dùng ngay chênh lệch của nhóm có tín hiệu để quyết định cho mọi người. Quân vẫn chưa biết ai thiếu log và ai thật sự rời màn hình.',
    null,
    'Vy có thể bỏ qua tác động của nút mới tới chính việc thử thanh toán. Báo cáo chỉ về người đã thử không đủ để duyệt mở rộng.'
   ],
   verify:'Từ allocation, đối chiếu số tài khoản mỗi nhánh trước và sau phép nối. Tách tín hiệu hiển thị theo hệ điều hành cho Quân, giữ đủ mẫu phân nhóm để đo tác động.',
   drill:3
  },
  {
   when:'Khi khóa dữ liệu sau cửa sổ 48 giờ',
   late:[
    null,
    'Hạnh có thể nhận một khoảng tin cậy tính bằng số bản tin. Giả định mỗi người đóng góp một kết quả nhị phân khi ấy đã sai.',
    'Vy có thể dùng tỷ lệ gốc bị thổi phồng để dự báo dù chênh lệch giữa hai nhánh vẫn đúng. Cần đính chính cả hai tỷ lệ.'
   ],
   verify:'Đính kèm một tài khoản có nhiều lần thanh toán. Kiểm tra cờ chuyển đổi theo uid, các mốc biên event_min và tính lại sai số chuẩn từ tỷ lệ theo người.',
   drill:4
  },
  {
   when:'Trước khi bật luồng mới · sau đó chốt kế hoạch đo lại',
   late:[
    'Nếu B đã mở rộng, Trang cần phối hợp dừng cấp mới và rà số người thực tế gặp lỗi với đội hỗ trợ. Dự báo theo mẫu không thay thế được nhật ký thực tế.',
    null,
    'Nếu đã bật riêng cho iOS, Trang phải ghi nhận thay đổi phạm vi. Không thể dùng ngay kết quả của một lát cắt chọn sau để xác nhận an toàn.'
   ],
   verify:'Quân kiểm lại lỗi kể cả với người thanh toán thành công sau đó. Hạnh chốt cỡ mẫu, mốc đọc và điều kiện an toàn trước thử nghiệm mới.',
   drill:7
  }
 ]
};

function recoveryReview(history,n){
 const e=history[n],prior=history[n+1];
 if(!e)return null;
 // Never read a newer submission when opening an older report.
 const incident=history.slice(n).find(x=>!x.impact.ok);
 const checksOk=e.count>0&&e.passed===e.count;
 if(!incident&&checksOk)return null;
 const hasRepair=Boolean(e.repair?.trim());
 // Compare the saved excerpts, not full query semantics. Reordering snapshots,
 // removing one or attaching a duplicate isn't new evidence.
 const snapshot=p=>JSON.stringify([p.columns,p.rows]);
 const previousResults=new Set((prior?.proofs||[]).map(snapshot));
 const previousQueries=new Set((prior?.proofs||[]).map(p=>p.query.trim()));
 const newOutput=e.proofs.some(p=>!previousResults.has(snapshot(p)));
 const newSql=e.proofs.some(p=>!previousQueries.has(p.query.trim()));
 return {incident,prior,checksOk,hasRepair,newOutput,newSql};
}

function recoveryPanel(k,i,n=0){
 const history=projects[k].work[i].history,e=history[n],state=recoveryReview(history,n);
 if(!state)return '';
 const route=recoveryRoutes[k][i],{incident,prior,checksOk,hasRepair,newOutput,newSql}=state;
 const choice=incident&&IMPACTS[k][i].choices.findIndex(x=>x.label===incident.impact.label);
 const late=incident&&route.late[choice];
 const status=!e.impact.ok?'Cần thu hồi hoặc đính chính':!checksOk?'Đã chọn đúng hướng, còn mục chưa đạt':'Chờ người nhận kiểm tra lại';
 // An unchanged score can conceal a regression on a different criterion.
 const check=LABS[k].stages[i].check;
 const before=prior?check(prior.values):[];
 const after=check(e.values);
 const changed=(pass)=>after.filter(c=>c.pass===pass&&before.some(p=>p.title===c.title&&p.pass!==pass)).map(c=>h(c.title)).join(', ');
 const fixed=changed(true),lost=changed(false);
 const results=newOutput?'Có kết quả ghim mới':newSql?'Đã đổi SQL, chưa thấy kết quả ghim mới':'Chưa bổ sung bằng chứng mới';
 const drills=skillBank().filter(d=>d.key===k&&d.stage===i);
 const sql=drills.find(d=>d.id===`${k}-${route.drill}`);
 const code=drills.find(d=>['algorithm','python'].includes(d.type));
 const extra=drills.find(d=>['stats','visual','concept'].includes(d.type))||drills.find(d=>d.type==='ml');
 return `<section class="question" data-recovery="${k}-${i}">
 <small>THEO DÕI KHẮC PHỤC · MÔ PHỎNG</small><br><strong>${status}</strong>
 ${incident?`<p>${e===incident?'Cần phản hồi':'Người cần xác nhận lại'} <b>${h(incident.impact.owner)}</b> · ${h(incident.impact.metric)}</p>
 ${e===incident?`<p><b>${route.when}</b></p>${late?`<p><b>Nếu chậm xử lý</b> · ${late}</p>`:''}`:''}`:''}
 <p><b>Kiểm chứng</b> · ${route.verify}</p>
 ${prior?`<p><b>So với lần trước</b> · ${prior.impact.ok?'Chọn đúng':'Chọn sai'} → ${e.impact.ok?'chọn đúng':'chọn sai'} · Mục đạt ${h(prior.passed)}/${h(prior.count)} → ${h(e.passed)}/${h(e.count)}</p>
 ${fixed?`<p>Đã sửa được · ${fixed}</p>`:''}${lost?`<p><b>Mục vừa sai lại</b> · ${lost}</p>`:''}
 <p>${results}. ${hasRepair?'Đã đính kèm phản hồi khắc phục.':!prior.impact.ok?'Thiếu phản hồi khắc phục.':''} Cần người nhận xem SQL và lập luận trước khi xác nhận.</p>`:''}
 <details><summary>Luyện lại kỹ năng của chặng này</summary>${[sql,code,extra].filter(Boolean).map(d=>`<p>${link('practice/'+d.id,h(tracks[d.type])+' · '+h(d.title)+' →','go')}</p>`).join('')}<small>Điểm luyện tập được lưu riêng. Quay lại ca để cập nhật bằng chứng và nộp lại.</small></details></section>`
}
