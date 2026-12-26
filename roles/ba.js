(() => {
  'use strict';
  const outcomes = [
    'Từ chối hủy, giữ nguyên đơn',
    'Hủy đơn, không tạo yêu cầu hoàn tiền',
    'Hủy đơn, tạo một yêu cầu hoàn tiền',
    'Hủy đơn, ghi nhận đã hoàn tiền'
  ];
  const decision = (code, label) => ({id:code, type:'select', label:code.toUpperCase()+' · '+label, options:outcomes});
  const scope = ['Chủ đơn đã đăng nhập','Nhân viên kho','Bất kỳ ai có mã đơn','Tổng đài viên'];
  const start = ['Lúc thanh toán thành công','Lúc tạo đơn','Lúc kho nhận đơn'];
  const stop = ['Khi đơn đã giao','Khi bắt đầu đóng gói','Khi bàn giao cho tài xế'];
  const lock = ['Dùng trạng thái khi mở trang','Kiểm tra lại trên máy chủ ngay khi ghi thay đổi','Chờ khách tải lại trước khi ghi'];
  const duplicate = ['Gửi lại lệnh hoàn tiền','Trả kết quả cũ, không tạo thêm lệnh','Đánh dấu tiền đã về tài khoản'];
  const pending = ['Cam kết trong 24 giờ','Chờ đối tác xác nhận thời hạn, hiển thị trạng thái chờ','Cam kết hoàn ngay khi hủy'];
  const keys = ['b01','b02','b03','b04','b05'];
  const cases = [
    ['B01','10:00:00','10:30:00','Chờ xử lý','COD'],
    ['B02','10:00:00','10:30:01','Chờ xử lý','Đã thu tiền'],
    ['B03','10:00:00','10:08:03','Đang đóng gói','Đã thu tiền'],
    ['B04','10:00:00','10:12:01','Chờ xử lý','Đã thu tiền'],
    ['B05','10:00:00','10:25:02','Đã bàn giao','COD']
  ];
  const evidence = [
    'B01 đúng giây cuối. Khách chưa trả tiền nên không có khoản cần hoàn.',
    'B02 vượt hạn đúng một giây. Hủy ở đây sẽ phá vỡ thời hạn đã công bố.',
    'B03 đang đóng gói. Đơn vẫn còn trong hạn nhưng kho đã giữ hàng cho chuyến đi.',
    'B04 đã thu tiền. Nếu chỉ hủy đơn, khách sẽ phải chủ động đòi tiền. Cần một yêu cầu hoàn và chờ kết quả.',
    'B05 đã bàn giao. Cho hủy sẽ khiến hệ thống và tài xế nhận hai chỉ thị trái nhau.'
  ];
  (typeof module === 'object' ? module.exports : window.CASES).ba = {
    title:'Business Analyst', subtitle:'Khách còn được hủy đơn đến khi nào?',
    intro:'Gỡ mâu thuẫn giữa bán hàng và kho, rồi viết tiêu chí để đội phát triển và kiểm thử cùng dùng.',
    minutes:30, sender:'Mai · Chủ sản phẩm',
    brief:'Trước buổi lập kế hoạch chiều nay, em giúp chị chốt yêu cầu ORD-218. Kinh doanh muốn khách tự hủy ngay trên web. Kho lo đơn vừa hủy vẫn được giao, còn kế toán lo hoàn tiền hai lần. Hãy hỏi các bên rồi gửi quy tắc, ví dụ nghiệm thu và phần còn phải xác nhận.',
    sources:[
      {title:'ORD-218 · Yêu cầu ban đầu',body:'Hiện khách phải gọi tổng đài. Nhân viên mở trang quản trị, gọi kho để xác nhận, hủy đơn rồi chuyển thông tin cho kế toán.\n\nĐề xuất của kinh doanh “Cho khách hủy đơn trong 30 phút nếu tài xế chưa lấy hàng. Báo tiền về ngay để khách yên tâm.”\n\nMai duyệt phạm vi sản phẩm. Kho và thanh toán chịu trách nhiệm về giới hạn vận hành. Đề xuất trên chưa được duyệt.'},
      {title:'Nhật ký kho · Trường hợp cần làm rõ',body:'10:00:00 • Khách đặt đơn B03 và trả tiền.\n10:07:40 • Khách mở chi tiết đơn, thấy trạng thái Chờ xử lý.\n10:08:00 • Kho chuyển đơn sang Đang đóng gói.\n10:08:03 • Máy chủ nhận thao tác xác nhận hủy.\n\nCả ba hệ thống dùng chung giờ máy chủ. Trạng thái trên trình duyệt có thể cập nhật muộn.'},
      {title:'Năm ví dụ cho buổi nghiệm thu',body:'Mỗi dòng là một đơn riêng, cùng ngày. Người bấm xác nhận là chủ đơn đã đăng nhập. Trạng thái được ghi nhận ngay khi máy chủ xử lý. COD nghĩa là khách trả tiền khi nhận hàng.',file:'ord-218.csv',columns:['Mã','Tạo lúc','Xác nhận hủy','Trạng thái','Thanh toán'],rows:cases}
    ],
    contacts:[
      {name:'Mai',role:'Chủ sản phẩm',qa:[
        ['Ai được hủy và nhóm muốn cải thiện điều gì?','Bản web này chỉ cho chủ đơn đã đăng nhập tự hủy toàn bộ đơn để giảm cuộc gọi đến tổng đài. Hủy từng món và màn hình của nhân viên làm sau.'],
        ['Mốc 30 phút tính từ đâu, có tính đúng phút cuối?','Tính từ lúc tạo đơn. Máy chủ chấp nhận đến hết giây thứ 1.800, kể cả đúng giây đó, với điều kiện kho vẫn cho phép. Quá hạn thì giữ nguyên đơn và nêu lý do.']
      ]},
      {name:'Hòa',role:'Điều phối kho',qa:[
        ['Kho có thể dừng xử lý đến bước nào?','Chỉ Chờ xử lý mới hủy được. Từ lúc bắt đầu đóng gói, phiếu lấy hàng đã in, không thể hứa dừng kiện trước lúc tài xế đến. Mai đã đồng ý giới hạn này.'],
        ['Nếu người mua mở trang trước khi kho đổi trạng thái thì sao?','Phải kiểm tra lại cả hạn và trạng thái hiện tại trên máy chủ khi ghi thay đổi. Nếu kho đã đóng gói thì giữ nguyên đơn, báo lý do và không phát lệnh hoàn.']
      ]},
      {name:'Linh',role:'Phụ trách thanh toán',qa:[
        ['Hủy thành công có nghĩa là tiền đã về không?','COD chưa thu thì chỉ hủy đơn. Với đơn đã thu, tạo một yêu cầu hoàn, hiển thị Đang chờ hoàn. Đối tác chưa xác nhận thời hạn, chỉ báo đã hoàn sau khi nhận kết quả thành công.'],
        ['Nếu mất mạng và trình duyệt gửi lại lệnh cũ?','Cùng mã yêu cầu phải nhận lại kết quả trước. Không phát sinh thêm lệnh hoàn hay thay đổi trạng thái lần nữa.']
      ]}
    ],
    steps:[
      {title:'Chốt phạm vi',description:'Đọc ORD-218 và đối chiếu đề xuất với từng người phụ trách. Viết câu chuyện người dùng để mở đầu phiếu công việc.',fields:[
        {id:'story',type:'textarea',label:'Nhu cầu và lợi ích của người dùng',placeholder:'Là …, tôi muốn …, để …',help:'Người hướng dẫn đọc phần viết này. Điểm tự động dựa trên các quyết định bên dưới.'},
        {id:'actor',type:'select',label:'Người được dùng tính năng trên web',options:scope},
        {id:'start',type:'select',label:'Bắt đầu tính hạn',options:start},
        {id:'seconds',type:'number',label:'Số giây tối đa vẫn cho phép hủy',help:'Tính theo giây nguyên từ mốc bắt đầu, kể cả giây cuối cùng.'},
        {id:'stop',type:'select',label:'Bước đầu tiên kho chặn tự hủy',options:stop}
      ]},
      {title:'Lập bảng quyết định',description:'Dùng bảng năm ví dụ nghiệm thu. Xác định kết quả ngay sau khi máy chủ xử lý, trước khi nhận phản hồi của đối tác thanh toán.',fields:cases.map(([code,created,time,state,pay],i)=>decision(keys[i],time+' · '+state+' · '+pay))},
      {title:'Bàn giao cho kỹ sư và QA',description:'Dùng nhật ký kho và các tình huống gửi lại yêu cầu để bổ sung tiêu chí nghiệm thu.',fields:[
        {id:'lock',type:'radio',label:'Cách xử lý nếu kho đổi trạng thái khi khách đang xem đơn',options:lock},
        {id:'duplicate',type:'select',label:'Gửi lại cùng mã yêu cầu sau khi đã hủy thành công',options:duplicate},
        {id:'pending',type:'select',label:'Nội dung gửi cho khách khi chờ hoàn tiền',options:pending},
        {id:'acceptance',type:'textarea',label:'Viết tiêu chí nghiệm thu B03 và câu hỏi còn mở',placeholder:'Cho trước … Khi … Thì …\nViệc còn chờ xác nhận, người phụ trách …',help:'Phần tự luận dành cho người hướng dẫn. Nêu tác động tới đơn và khoản tiền.'}
      ]}
    ],
    grade(v){
      const check=(title,points,pass,ok,fix)=>({title,points,pass,feedback:pass?ok:fix});
      return [
        check('Phạm vi người dùng',8,v.actor===scope[0],'Đúng phạm vi web dành cho chủ đơn.','Người có mã đơn có thể không phải người mua. Xác nhận đối tượng của đợt triển khai với Mai.'),
        check('Cửa sổ hủy',12,v.start===start[1]&&Number(v.seconds)===1800,'Thời hạn tính từ lúc tạo đơn đến đúng giây 1.800.','Tính từ khi thanh toán sẽ cho hai đơn tạo cùng lúc hai hạn khác nhau. Hãy xác nhận mốc gốc và giây cuối với Mai.'),
        check('Trạng thái kho',10,v.stop===stop[1],'Đã chốt giới hạn khi bắt đầu đóng gói.','Đợi đến lúc bàn giao cho tài xế sẽ bỏ qua cả giai đoạn phiếu lấy hàng đã in. Kiểm tra lại với Hòa.'),
        ...[1,0,0,2,0].map((n,i)=>check(cases[i][0]+' · '+cases[i][3],8,v[keys[i]]===outcomes[n],evidence[i],evidence[i]+' Hãy sửa dòng '+cases[i][0]+'.')),
        check('Thời điểm kiểm tra',10,v.lock===lock[1],'Đã xét tình huống kho cập nhật trước khi ghi lệnh hủy.','B03 đổi trạng thái sau khi khách mở trang. Dùng dữ liệu cũ có thể khiến đơn đã hủy vẫn được đóng hàng.'),
        check('Gửi lặp',10,v.duplicate===duplicate[1],'Gửi lại cùng mã yêu cầu không làm phát sinh lệnh hoàn thứ hai.','Khách có thể gửi lại khi mạng yếu. Đối chiếu cách xử lý cùng mã yêu cầu với Linh.'),
        check('Cam kết với khách',10,v.pending===pending[1],'Đã để thời hạn hoàn cho đối tác xác nhận. Nhờ người hướng dẫn đọc lại câu chuyện và tiêu chí B03.','Hủy đơn và nhận tiền là hai sự kiện. Thời hạn hoàn vẫn cần đối tác xác nhận.')
      ];
    }
  };
})();

