(() => {
  'use strict';
  // Synthetic daily snapshots. Counts in the three outcome columns do not overlap.
  const rows = [
    [1,'02/11','Nội thành',1,186,9,2], [1,'02/11','Ngoại thành',1,37,8,1],
    [1,'03/11','Nội thành',1,193,12,0], [1,'03/11','Ngoại thành',1,45,10,0],
    [1,'04/11','Nội thành',0,184,8,36], [1,'04/11','Ngoại thành',1,36,9,1],
    [1,'05/11','Nội thành',1,226,14,1], [1,'05/11','Ngoại thành',1,49,11,0],
    [1,'06/11','Nội thành',1,254,11,2], [1,'06/11','Ngoại thành',1,59,16,1],
    [1,'07/11','Nội thành',1,243,12,0], [1,'07/11','Ngoại thành',1,56,14,0],
    [1,'08/11','Nội thành',1,204,11,2], [1,'08/11','Ngoại thành',1,38,12,1],
    [1,'04/11','Nội thành',1,214,11,1],
    [2,'09/11','Nội thành',1,73,2,1], [2,'09/11','Ngoại thành',1,128,27,3],
    [2,'10/11','Nội thành',1,77,3,1], [2,'10/11','Ngoại thành',1,150,30,4],
    [2,'11/11','Nội thành',1,91,4,2], [2,'11/11','Ngoại thành',1,168,42,4],
    [2,'12/11','Nội thành',1,95,5,0], [2,'12/11','Ngoại thành',0,123,30,52],
    [2,'13/11','Nội thành',1,91,4,1], [2,'13/11','Ngoại thành',1,205,45,6],
    [2,'14/11','Nội thành',1,81,4,1], [2,'14/11','Ngoại thành',1,187,38,5],
    [2,'15/11','Nội thành',1,68,2,2], [2,'15/11','Ngoại thành',1,145,35,5],
    [2,'12/11','Ngoại thành',1,165,35,5]
  ];
  const conclusions = [
    'Cả hai tuyến đều giảm chất lượng.',
    'Tỷ trọng đơn chuyển sang tuyến có tỷ lệ đúng hẹn thấp hơn.',
    'Chỉ do số đơn thiếu dữ liệu tăng lên.',
    'Sản lượng đơn đủ dữ liệu tăng nhanh hơn năng lực giao.'
  ];
  const actions = [
    'Đề nghị phạt ngay dựa trên tỷ lệ gộp.',
    'Bỏ số thực tế và công bố tỷ lệ chuẩn hóa làm kết quả tuần.',
    'Gửi cả hai góc nhìn, xác minh đơn thiếu giờ và rà soát năng lực tuyến trước khi xử lý đối tác.'
  ];
  const number = (id,label) => ({id,label,type:'number'});
  const matches = (value,expected) => {
    const clean = String(value ?? '').trim().replace(',', '.').replace(/\s*%$/, '');
    return /^[-+]?\d+(\.\d+)?$/.test(clean) && Math.abs(Number(clean)-expected)<0.00001;
  };
  (typeof module === 'object' ? module.exports : window.CASES).analyst = {
    title:'Data Analyst',subtitle:'Tỷ lệ giao đúng hẹn giảm vì đâu?',minutes:35,
    intro:'Kiểm tra dữ liệu hai tuần, tách ảnh hưởng của cơ cấu đơn và đề xuất cách làm việc với đối tác giao hàng.',
    sender:'Lan · Trưởng nhóm vận hành',
    brief:'Chị thấy tỷ lệ giao đúng hẹn trên bảng điều hành tụt dưới 90%. Trong cuộc họp 10 giờ, chị cần quyết định có đề xuất phạt đối tác vì giao kém đi không. Em kiểm tra lại số, xem điều gì thay đổi và gửi chị một tin ngắn kèm cách kiểm chứng nhé.',
    sources:[
      {title:'Sổ giao hàng · 02–15/11/2026',file:'delivery.csv',
        body:'Mỗi bản ghi tổng hợp một ngày giao và một tuyến của cùng đối tác. week là tuần so sánh, day là ngày/tháng, zone là tuyến. on_time, late, unknown lần lượt là số đơn đúng hẹn, trễ và thiếu giờ đối chiếu. Ba nhóm tách biệt. File có cả bản cũ khi kho dữ liệu chạy lại.',
        columns:['week','day','zone','is_current','on_time','late','unknown'],rows},
      {title:'Đối chiếu từ kho · 08:15',body:'Sổ ký nhận độc lập ghi 2.012 đơn giao thành công tuần 1 và 2.040 đơn tuần 2, gồm cả đơn thiếu giờ. Số chốt tính theo ngày giao, giờ Việt Nam. Kho đã loại hủy và hoàn. Khi nhận nhiều phiên bản của một ngày và tuyến, chỉ dùng dòng is_current = 1. Mỗi khóa ngày và tuyến phải còn đúng một dòng.'},
      {title:'Quy ước báo cáo',body:'Tỷ lệ đúng hẹn = số đơn đúng hẹn / số đơn có thể đối chiếu giờ, tính theo tổng số đơn. Báo riêng số thiếu giờ. Ngưỡng 90% dùng để mở rà soát. Phòng mua hàng chưa cung cấp điều khoản phạt.\n\nĐể so sánh khi cơ cấu đơn thay đổi, giữ tỷ trọng từng tuyến trong số đơn đủ dữ liệu tuần 1 rồi áp tỷ lệ đúng hẹn của từng tuyến tuần 2. Ví dụ với hai tuyến có trọng số 60% và 40%, tỷ lệ chuẩn hóa là 0,6 × tỷ lệ tuyến A + 0,4 × tỷ lệ tuyến B.'}
    ],
    sql:{tables:[{name:'delivery',source:0}],starter:'SELECT * FROM delivery'},
    contacts:[
      {name:'Lan',role:'Trưởng nhóm vận hành',qa:[
        ['Chị cần quyết định gì tại cuộc họp?', 'Chị muốn phân biệt trải nghiệm chung của khách và hiệu suất trên từng tuyến. Nếu chưa đủ bằng chứng phạt thì cho chị biết nên kiểm tra việc gì trước.'],
        ['Có thay đổi gì về địa bàn bán hàng?', 'Tuần 2 có chương trình mở rộng vùng giao. Chị chưa biết chương trình đóng góp bao nhiêu đơn. Em kiểm tra theo từng tuyến trước nhé.']
      ]},
      {name:'Minh',role:'Kỹ sư dữ liệu',qa:[
        ['Vì sao có nhiều dòng cùng ngày và tuyến?', 'Kho đồng bộ lại một số lượt ký nhận. Mỗi lần chạy tạo bản tổng hợp đầy đủ, chỉ giữ bản hiện hành. Đừng cộng dồn các lần chạy.'],
        ['Nhóm unknown có phải giao trễ?', 'Đã giao nhưng thiếu mốc thời gian. Anh có thể đối chiếu log quét với đối tác. Khi chưa xác minh, em thử tính cả trường hợp tất cả đều đúng hẹn và tất cả đều trễ.']
      ]}
    ],
    steps:[
      {title:'Kiểm tra nguồn',description:'Dùng bảng hoặc tải CSV để làm trong bảng tính. Đối chiếu số giao thành công với sổ ký nhận trước khi công bố số liệu.',
        fields:[number('stale','Số dòng phiên bản cũ cần loại trong cả hai tuần'),number('known','Số đơn đủ dữ liệu tính tỷ lệ tuần 2'),number('missing','Số đơn thiếu giờ tuần 2')]},
      {title:'Phân tích biến động',description:'Lập bảng tổng theo tuần và tuyến. Nhập tỷ lệ theo thang 0–100, làm tròn đến một chữ số thập phân. Biến động ghi theo điểm phần trăm, giữ dấu âm nếu giảm.',
        fields:[number('w1','Tỷ lệ đúng hẹn tuần 1 (%)'),number('w2','Tỷ lệ đúng hẹn tuần 2 (%)'),number('delta','Tuần 2 trừ tuần 1 (điểm phần trăm)'),number('urban','Tuần 2 · Nội thành (%)'),number('outer','Tuần 2 · Ngoại thành (%)'),number('fixed','Tuần 2 nếu giữ cơ cấu tuyến của tuần 1 (%)'),{id:'cause',type:'radio',label:'Yếu tố nào giải thích mức giảm chung theo phép tính trên?',options:conclusions}]},
      {title:'Bàn giao trước cuộc họp',description:'Kiểm tra kết luận khi dữ liệu thiếu có lợi nhất cho đối tác. Soạn thông điệp để chị Lan có thể chuyển tiếp cho nhóm mua hàng.',
        fields:[number('ceiling','Tỷ lệ tuần 2 nếu toàn bộ đơn thiếu giờ đều đúng hẹn (%, một chữ số thập phân)'),{id:'action',type:'radio',label:'Đề xuất xử lý',options:actions},{id:'memo',type:'textarea',label:'Tin nhắn gửi chị Lan',help:'Nêu tỷ lệ thực tế tuần 2, tỷ lệ chuẩn hóa, ý nghĩa của thay đổi cơ cấu, điểm chưa chắc chắn và ai cần kiểm tra gì. Hệ thống chỉ đối chiếu hai con số trong tin nhắn. Người hướng dẫn đánh giá lập luận.'}]}
    ],
    grade(v) {
      const ok = (key,n) => matches(v[key],n);
      const numbers = String(v.memo || '').match(/[-+]?\d+(?:[.,]\d+)?/g) || [];
      const check = (title,points,pass,good,bad) => ({title,points,pass,feedback:pass?good:bad});
      return [
        check('Phiên bản dữ liệu',8,ok('stale',2),'Còn 28 dòng cho 14 ngày và hai tuyến.','Tìm các bản cũ theo cờ is_current. Cộng cả bản cũ sẽ đếm lặp đơn.'),
        check('Đối chiếu mẫu số',12,ok('known',2000)&&ok('missing',40),'2.000 đơn có giờ và 40 đơn thiếu khớp sổ tuần 2.','Cộng on_time và late rồi đối chiếu phần còn thiếu với tổng ký nhận.'),
        check('Tỷ lệ thực tế',15,ok('w1',92)&&ok('w2',86.2),'Tuần 1 có 1.840 đơn đúng hẹn, tuần 2 có 1.724 trên cùng mẫu số 2.000.','Chia tổng đúng hẹn cho tổng đủ dữ liệu theo tuần. Trung bình đơn giản theo dòng sẽ làm sai trọng số.'),
        check('Mức thay đổi',7,ok('delta',-5.8),'Giảm 5,8 điểm phần trăm.','Lấy tỷ lệ sau trừ tỷ lệ trước trên thang 100. Không chia tiếp cho kỳ gốc.'),
        check('Hiệu suất từng tuyến',12,ok('urban',96)&&ok('outer',82),'Nội thành tăng từ 95% lên 96%, ngoại thành từ 80% lên 82%.','Nhóm theo tuyến ở tuần 2. Mỗi tuyến có mẫu số riêng và đều phải loại phần thiếu giờ.'),
        check('Chuẩn hóa cơ cấu',15,ok('fixed',93.2),'Nếu dùng tỷ trọng 80% và 20% của tuần 1, kết quả tăng 1,2 điểm.','Lấy tỷ trọng từng tuyến trong các đơn có giờ tuần 1 nhân với tỷ lệ cùng tuyến tuần 2 rồi cộng lại.'),
        check('Giải thích chênh lệch',8,v.cause===conclusions[1],'Tỷ trọng ngoại thành tăng từ 20% lên 70%. Thay đổi trọng số làm giảm 7 điểm so với mức chuẩn hóa.','So sánh tỷ trọng của tuyến có tỷ lệ thấp hơn qua hai tuần. Phân biệt kết quả theo tuyến và kết quả gộp.'),
        check('Độ nhạy với đơn thiếu',8,ok('ceiling',86.5),'Ngay cả cận trên cũng chưa đạt 90%.','Khi giả định mọi đơn thiếu đều đúng hẹn, thêm chúng vào cả tử và mẫu rồi làm tròn một chữ số.'),
        check('Hành động đề xuất',10,v.action===actions[2],'Có cơ sở để mở rà soát. Cần kiểm tra hợp đồng và năng lực từng tuyến trước khi quy trách nhiệm.','Mức thực tế phản ánh trải nghiệm chung. Kiểm tra mục đích của ngưỡng 90% và giới hạn của dữ liệu trước khi quyết định.'),
        check('Số liệu trong tin nhắn',5,numbers.some(n=>matches(n,86.2))&&numbers.some(n=>matches(n,93.2)),'Đã có hai con số. Nhờ người đọc kiểm tra cách diễn giải, giới hạn và đề xuất.','Nêu cả tỷ lệ quan sát tuần 2 và kết quả nếu giữ cơ cấu cũ, ghi rõ ý nghĩa từng số.')
      ];
    }
  };
})();

