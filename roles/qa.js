(() => {
  'use strict';
  const methods=['Tiêu chuẩn','Hỏa tốc'];
  const releases=['RC1','RC2'];
  const format=n=>n.toLocaleString('vi-VN')+' đ';

  // Staging builds deliberately contain different regressions. Users test the observable fee.
  function staging(build,method,amount) {
    const normal=method===methods[0];
    const discount=build==='RC1' ? normal && amount>300000 : amount>=300000;
    return (normal?25000:45000)-(discount?25000:0);
  }

  function mount(el,record=()=>{}){
    const panel=document.createElement('div');
    panel.style.cssText='display:grid;gap:12px;padding:14px;border:1px solid #cbd5e1;border-radius:12px;background:#f7fafc;color:#162b3a';
    panel.innerHTML=`
      <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr))">
        <label>Bản thử<select aria-label="Bản thử"><option>RC1</option><option>RC2</option></select></label>
        <label>Giao hàng<select aria-label="Giao hàng"><option>Tiêu chuẩn</option><option>Hỏa tốc</option></select></label>
        <label>Tiền hàng (đ)<input aria-label="Tiền hàng (đ)" type="number" min="1" max="99999999" step="1" value="275000"></label>
      </div>
      <button type="button" style="background:#14534d;color:white;padding:10px 14px;border-radius:8px;cursor:pointer;justify-self:start">Tính phí giao hàng</button>
      <div role="status" aria-live="polite">Nhập tiền hàng bằng số nguyên, không có dấu phân cách.</div>
      <details><summary style="cursor:pointer">Lịch sử thử trong lần mở này</summary><ol style="padding-left:22px"></ol></details>`;
    const [build,method]=panel.querySelectorAll('select');
    const amount=panel.querySelector('input');
    const output=panel.querySelector('[role="status"]');
    const history=panel.querySelector('ol');
    panel.querySelectorAll('select,input').forEach(field=>{
      field.style.cssText='display:block;box-sizing:border-box;min-width:0;width:100%;padding:8px;border:1px solid #b5c7d3;border-radius:6px;background:white;color:#162b3a;font:inherit';
      field.addEventListener('input',()=>{output.textContent='Dữ liệu vừa thay đổi. Hãy tính phí lại.';});
    });
    function run(){
      const total=amount.valueAsNumber;
      if(!Number.isInteger(total)||total<1||total>99999999){
        output.textContent='Nhập số nguyên từ 1 đến 99.999.999 đồng.';
        return;
      }
      const fee=staging(build.value,method.value,total);
      const row=document.createElement('li');
      row.textContent=[build.value,method.value,format(total),'Phí '+format(fee),'Tổng '+format(total+fee)].join(' · ');
      output.textContent=row.textContent;
      record(row.textContent);
      history.prepend(row);
      if(history.children.length>20)history.lastChild.remove();
    }
    panel.querySelector('button').addEventListener('click',run);
    amount.addEventListener('keydown',event=>{
      if(event.key==='Enter'){event.preventDefault();run();}
    });
    el.replaceChildren(panel);
  }

  const field=(id,label)=>({id,label,type:'number',help:'Nhập số đồng, không dùng dấu phân cách.'});
  const severity=['Nhẹ · Lỗi hiển thị','Cao · Sai tiền khách phải trả','Nghiêm trọng · Mọi khách đều không thể đặt hàng'];
  const decision=['Cho phát hành cả hai phương thức','Đề nghị giữ bản RC2 và mở lỗi mới','Đóng lỗi cũ rồi cho phát hành ngay'];
  const verify=['Đã sửa trên RC2','Vẫn tái hiện trên RC2','Không thể kiểm tra'];
  const same=(value,n)=>typeof value==='string' && value.trim()!=='' && Number(value)===n;
  (typeof module === 'object' ? module.exports : window.CASES).qa={
    title:'QA Tester',subtitle:'Có nên phát hành bản sửa phí giao hàng?',
    intro:'Thử hai bản thanh toán, tái hiện sai lệch ở ngưỡng ưu đãi và gửi bằng chứng cho lập trình viên.',
    minutes:25,sender:'Dương · Trưởng nhóm kiểm thử',
    brief:'Khách báo lúc được miễn phí, lúc vẫn bị tính tiền. Hãy kiểm tra bản RC1 trên giỏ hàng thử, ghi phiếu lỗi rồi đối chiếu bản sửa RC2. Chị cần biết nên phát hành tối nay hay giữ lại và vì sao. Chỉ ghi phí giao hàng vào các ô kết quả.',
    sources:[
      {title:'Giỏ hàng thử · Thanh toán web',body:'Đổi bản, phương thức và tiền hàng rồi bấm Tính phí giao hàng. Các lần thử độc lập, không tạo đơn. Hãy ghi lại kết quả trước khi rời tài liệu.',mount},
      {title:'SHIP-42 · Quy tắc đã duyệt',body:'AC1 • Giao tiêu chuẩn có phí 25.000 đ. Đơn từ 300.000 đ trở lên được miễn toàn bộ phí này.\nAC2 • Giao hỏa tốc luôn thu 45.000 đ.\nAC3 • Tổng thanh toán bằng tiền hàng cộng phí. Giỏ thử dùng tiền hàng sau giảm giá, đã gồm thuế, đơn vị nhỏ nhất là 1 đồng. Chương trình đang hoạt động trên cả hai bản.'},
      {title:'SUP-76 · Phản ánh và bản sửa',body:'09:20 • Khách nói “Tiền hàng vừa chạm mốc khuyến mãi nhưng vẫn có phí.” Chưa rõ phương thức giao hàng.\n11:10 • Nhóm phát triển gửi RC2, thay điều kiện áp dụng ưu đãi. Cả hai phương thức dùng chung hàm tính phí. Cần kiểm tra lỗi ban đầu cùng ít nhất một luồng liên quan.',file:'ship-42.csv',columns:['Bản','Phương thức','Tiền hàng','Phí mong đợi','Phí thực tế','Kết luận'],rows:[['RC1','Tiêu chuẩn','','','',''],['RC1','Tiêu chuẩn','','','',''],['RC1','Tiêu chuẩn','','','',''],['RC2','Tiêu chuẩn','','','',''],['RC2','Hỏa tốc','','','','']]}
    ],
    contacts:[
      {name:'Dương',role:'Trưởng nhóm kiểm thử',qa:[
        ['Em cần báo cáo đến mức nào?','Thử ba mức sát nhau quanh ngưỡng ở RC1. Ghi từng bước tái hiện, mã yêu cầu, phí đúng và phí thu thực tế. Với RC2, ghi riêng kết quả kiểm tra lại và kiểm thử hồi quy.'],
        ['Nhóm phân loại và quyết định phát hành thế nào?','Sai số tiền là lỗi mức cao và phải giữ bản cho tới khi sửa xong. Mức nghiêm trọng dành cho trường hợp mọi người đều không thể đặt hàng. Người phụ trách phát hành sẽ quyết định sau khi đọc khuyến nghị của em.']
      ]},
      {name:'Vy',role:'Chủ sản phẩm',qa:[
        ['Có phải hỏa tốc trả phần chênh lệch sau khi giảm?','Chương trình chỉ miễn phí giao tiêu chuẩn. Hỏa tốc không được trừ phần phí tiêu chuẩn.'],
        ['Có cần xét mã khuyến mãi khác hoặc phân hạng thành viên?','Đợt này chỉ kiểm tra SHIP-42. Không có mã khác hoặc phân hạng khách trong môi trường thử.']
      ]}
    ],
    steps:[
      {title:'Thiết kế và chạy thử',description:'Đọc SHIP-42. Mở Giỏ hàng thử, chọn RC1 và Tiêu chuẩn. Tìm ba số tiền liên tiếp với ngưỡng ưu đãi nằm chính giữa. Nhập cả ba để so sánh phí.',fields:[
        field('below','Tiền hàng của ca ngay dưới ngưỡng'),
        field('at','Tiền hàng của ca đúng ngưỡng'),
        field('above','Tiền hàng của ca ngay trên ngưỡng'),
        field('lowerFee','Phí thực tế ngay dưới ngưỡng · RC1'),
        field('upperFee','Phí thực tế ngay trên ngưỡng · RC1')
      ]},
      {title:'Lập phiếu lỗi RC1',description:'Ghi đủ thông tin để một lập trình viên có thể tự tái hiện lỗi mà không cần hỏi lại. Đối chiếu phí ở đúng ngưỡng với yêu cầu.',fields:[
        {id:'report',type:'textarea',label:'Tiêu đề và các bước tái hiện',placeholder:'[Bản thử] Điều gì xảy ra ở đâu?\n1. Mở …\n2. Chọn …\n3. Nhập … rồi …',help:'Người hướng dẫn đọc nội dung phiếu. Các ô có cấu trúc bên dưới được đối chiếu tự động.'},
        {id:'ac',type:'select',label:'Tiêu chí bị vi phạm trực tiếp',options:['AC1','AC2','AC3']},
        field('expected','Phí mong đợi ở đúng ngưỡng · Tiêu chuẩn'),
        field('actual','Phí thực tế ở đúng ngưỡng · RC1, Tiêu chuẩn'),
        {id:'severity',type:'radio',label:'Mức ảnh hưởng theo quy ước của nhóm',options:severity}
      ]},
      {title:'Kiểm tra bản sửa và báo cáo',description:'Chuyển sang RC2. Lặp lại ca ở đúng ngưỡng, sau đó chỉ thay đổi phương thức giao hàng. Phân biệt kết quả sửa lỗi cũ với rủi ro của cả bản phát hành.',fields:[
        field('fixed','Phí thực tế · RC2, Tiêu chuẩn, đúng ngưỡng'),
        {id:'confirmed',type:'select',label:'Trạng thái lỗi RC1 sau khi kiểm tra lại',options:verify},
        field('expressExpected','Phí mong đợi · Hỏa tốc, đúng ngưỡng'),
        field('expressActual','Phí thực tế · RC2, Hỏa tốc, đúng ngưỡng'),
        {id:'ship',type:'radio',label:'Khuyến nghị gửi người phụ trách phát hành',options:decision},
        {id:'note',type:'textarea',label:'Tin nhắn bàn giao',placeholder:'Dẫn mã yêu cầu, luồng bị ảnh hưởng, mức chênh lệch và đề xuất kiểm tra tiếp.',help:'Nội dung tin nhắn dành cho người hướng dẫn nhận xét.'}
      ]}
    ],
    grade(v){
      const check=(title,points,pass,ok,fix)=>({title,points,pass,feedback:pass?ok:fix});
      return [
        check('Ba giá trị biên',15,same(v.below,299999)&&same(v.at,300000)&&same(v.above,300001),'Đã cô lập ngưỡng đến từng đồng.','Dùng mức nhỏ nhất đủ điều kiện tại AC1, rồi lấy hai giá trị cách nó đúng một đồng.'),
        check('Đối chứng RC1',10,same(v.lowerFee,25000)&&same(v.upperFee,0),'Hai phía hoạt động đúng. Vấn đề nằm ở điểm chuyển tiếp.','Chạy lại hai giá trị hai bên ngưỡng. Giữ nguyên bản RC1 và cách giao tiêu chuẩn. Đọc phí, không lấy tổng thanh toán.'),
        check('Phiếu lỗi và tiêu chí',20,v.ac==='AC1'&&same(v.expected,0)&&same(v.actual,25000),'AC1 bao gồm cả 300.000 đ. RC1 thu thừa 25.000 đ ở mốc này.','So sánh chữ “từ” trong AC1 với phí giỏ RC1 trả về khi tiền hàng bằng ngưỡng. Ghi tách biệt yêu cầu và quan sát.'),
        check('Ảnh hưởng',10,v.severity===severity[1],'Khách bị thu sai tiền dù vẫn đặt được hàng.','Kiểm tra quy ước của Dương. Sai tiền ảnh hưởng thanh toán, chưa có bằng chứng mọi đơn bị chặn.'),
        check('Xác nhận bản sửa',15,same(v.fixed,0)&&v.confirmed===verify[0],'RC2 đã miễn phí đúng cho ca từng lỗi trên RC1.','Chọn RC2 và giữ nguyên dữ liệu tái hiện. Đánh giá riêng luồng tiêu chuẩn.'),
        check('Hồi quy',20,same(v.expressExpected,45000)&&same(v.expressActual,20000),'RC2 chỉ thu 20.000 đ cho giao hỏa tốc. Mỗi đơn như vậy hụt 25.000 đ so với AC2.','Ở đúng ngưỡng, chuyển RC2 sang hỏa tốc rồi tính lại. Đối chiếu phí với AC2 dù lỗi ban đầu đã được sửa.'),
        check('Khuyến nghị phát hành',10,v.ship===decision[1],'Tách lỗi hỏa tốc thành phiếu mới và kiểm tra cả hai phương thức trên bản tiếp theo.','Giao tiêu chuẩn đúng chưa đủ để phát hành. Xem ảnh hưởng của ca hỏa tốc và quy ước xử lý sai tiền.')
      ];
    }
  };
})();

