(() => {
  'use strict';
  const node = typeof module === 'object';
  const cases = node ? module.exports : window.CASES;
  const initialReviews = {
    analyst:['Nếu gửi cho phòng mua hàng, em giải thích thế nào về hai tuyến cùng cải thiện nhưng tỷ lệ chung giảm?', 'Nêu rõ 40 đơn thiếu giờ có thể làm đổi kết luận nào và ai cần xác nhận điều khoản phạt.'],
    ba:['Kỹ sư đọc tiêu chí B03 có biết phải lấy trạng thái vào lúc nào và có phát lệnh hoàn hay không?', 'Ai xác nhận thời hạn nhận tiền và cách xử lý lệnh gửi lặp?'],
    qa:['Một người khác có tái hiện được lỗi chỉ từ phiếu và số tiền em ghi không?', 'Đối chiếu riêng việc sửa lỗi cũ và rủi ro phát hành khi có lỗi mới.'],
    marketing:['Nếu mỗi kênh thu hút thêm khách với chi phí cao hơn trước, dự báo có còn đáng tin?', 'Nêu chỉ số chính, khoảng chờ và điều kiện dừng thử nghiệm.'],
    operations:['Một khách có hai đơn cùng trễ thì cần thay đổi cách xếp hàng gọi thế nào?']
  };
  Object.defineProperty(node ? module.exports : window, 'initialReviews', {value:initialReviews, configurable:true});

  const num = (id,label,help='')=>({id,label,type:'number',help});
  const select = (id,label,options)=>({id,label,type:'select',options});
  const memo = (label,help)=>({id:'memo',type:'textarea',label,help:help+' Người hướng dẫn đọc phần này.'});
  const same = (v,n)=>/^-?\d+(?:[.,]\d+)?$/.test(String(v??'').trim()) && Number(String(v).replace(',','.'))===n;
  const code = (v,s)=>String(v??'').trim().toUpperCase()===s;
  const mark = (title,points,pass,yes,no)=>({title,points,pass,feedback:pass?yes:no});

  const escalate = ['Đóng theo dõi vì đã đạt ngưỡng','Báo động nội bộ, tiếp tục xác minh','Áp phạt hợp đồng ngay'];
  cases.analyst2={
    title:'Data Analyst',subtitle:'Có cần đính chính báo cáo hôm qua?',minutes:25,
    intro:'Đối soát lô quét bổ sung, kiểm tra giới hạn của chỉ số và soạn thông báo đính chính.',
    sender:'Lan · Vận hành',
    brief:'Phòng mua hàng đang dùng con số 86,2% trong bản tin hôm qua. Kho vừa gửi bổ sung. Em kiểm tra xem cần kích hoạt cảnh báo chưa, rồi viết giúp chị bản cập nhật trước 11 giờ.',
    sources:[
      {title:'Lô bổ sung lúc 09:00',body:'Mỗi lô batch thuộc 40 đơn thiếu giờ của tuần 2. Các lô khác mã không trùng đơn. Trong cùng lô, bản rev cao nhất thay toàn bộ bản trước. on_time là đúng hẹn, late là trễ, pending vẫn chưa đủ giờ. Bảng SQL mang tên scans.',
        file:'scans.csv',columns:['batch','rev','zone','on_time','late','pending'],
        rows:[['A',1,'Nội thành',7,1,0],['B',1,'Ngoại thành',8,4,0],['C',1,'Ngoại thành',8,1,11],['C',2,'Ngoại thành',10,5,5]]},
      {title:'Bàn giao tuần 2',body:'Sổ ký nhận giữ nguyên 2.040 đơn. Trong 2.000 đơn đủ giờ đã có 1.724 đơn đúng hẹn. Còn 40 đơn thiếu giờ. Bảng điều hành chia tổng đúng hẹn cho tổng đủ giờ. Sau buổi họp, nhóm thống nhất ngưỡng cảnh báo khẩn riêng. Hỏi Lan về tiêu chí kích hoạt.'}
    ],
    sql:{tables:[{name:'scans',source:0}],starter:'SELECT * FROM scans ORDER BY batch, rev'},
    contacts:[
      {name:'Minh',role:'Kỹ sư dữ liệu',qa:[
        ['Lô C về hai lần thì giữ những dòng nào?', 'Bản 2 đã bao gồm cả số của bản 1. Nếu giữ cả hai, em sẽ có nhiều đơn hơn số trên sổ.'],
        ['Có thể chốt những đơn pending chưa?', 'Chưa. Anh sẽ đối chiếu với đối tác trước 15 giờ. Em để riêng trong báo cáo hiện tại.']]},
      {name:'Lan',role:'Vận hành',qa:[
        ['Khi nào kích hoạt cảnh báo khẩn?', 'Khi tỷ lệ tốt nhất có thể đạt vẫn dưới 86%. So trước khi làm tròn. Đây là mức khẩn riêng, bên cạnh mốc rà soát 90% hôm qua.'],
        ['Đã có căn cứ phạt hợp đồng chưa?', 'Chưa. Mua hàng vẫn đang xác minh hợp đồng. Báo động nội bộ chỉ để điều phối nhân sự.']]}
    ],
    steps:[
      {title:'Đối soát',description:'Ghép bản bổ sung vào báo cáo cũ và kiểm tra tổng có khớp sổ ký nhận không.',fields:[
        num('known','Số đơn đủ giờ sau cập nhật'),num('ontime','Tổng đơn đúng hẹn sau cập nhật'),num('pending','Số còn thiếu giờ')]},
      {title:'Đính chính',description:'Nhập tỷ lệ theo thang 0–100, giữ hai chữ số thập phân. Hỏi Lan về mức cảnh báo mới.',fields:[
        num('rate','Tỷ lệ đúng hẹn hiện tại (%)'),num('best','Tỷ lệ tốt nhất nếu xác minh xong toàn bộ (%)'),
        select('decision','Hành động trước cuộc họp',escalate),memo('Tin đính chính cho Lan và mua hàng','Nêu số cũ, số mới, nguyên nhân, rủi ro làm tròn và lịch chốt dữ liệu.')]}
    ],
    grade:v=>[
      mark('Sổ ký nhận',25,same(v.known,2035)&&same(v.pending,5),'2.035 đủ giờ và 5 đang chờ khớp 2.040 đơn.','Mỗi lô chỉ giữ phiên bản mới nhất. Đơn vừa xác minh chuyển nhóm trong cùng sổ.'),
      mark('Tử số',15,same(v.ontime,1749),'Có thêm 25 đơn đúng hẹn.','Chỉ cộng on_time của các bản hiệu lực vào tử số cũ.'),
      mark('Kết quả hiện tại',20,same(v.rate,85.95),'1.749 trên 2.035 đơn đủ giờ.','Trừ số còn thiếu giờ khỏi mẫu số và làm tròn đúng hai chữ số.'),
      mark('Cận trên',20,same(v.best,85.98),'Nếu cả 5 đều đúng hẹn thì có 1.754 trên 2.040 đơn.','Giả định có lợi nhất làm tăng cả tử số và mẫu số.'),
      mark('Cảnh báo',20,v.decision===escalate[1],'Ngay ở cận trên, tỷ lệ vẫn dưới 86%. Mua hàng cần xác minh riêng điều khoản phạt.','Làm tròn đến một chữ số có thể che mất cảnh báo. Hỏi Lan về thẩm quyền xử lý.')],
    review:['Người nhận có nhận ra bản báo cáo nào bị thay và phần nào chưa chốt?', 'Kiểm tra thông báo có yêu cầu Minh xác minh lúc 15 giờ và tránh quy trách nhiệm khi thiếu căn cứ.']
  };

  const outcomes=['Cho hủy theo quy tắc mới','Cho hủy theo quy tắc cũ','Từ chối vì quá giờ','Từ chối vì trạng thái kho'];
  const rollout=['Áp dụng cho toàn bộ đơn từ lúc bấm hủy','Chọn chính sách theo lúc tạo và nhóm dịch vụ','Chỉ căn cứ nhóm dịch vụ hiện tại'];
  const gap=['Mặc định mọi đơn là Thường','Mặc định mọi đơn là Nhanh','Tách trường hợp này, xin chủ sản phẩm duyệt quy tắc trước khi mở'];
  cases.ba2={
    title:'Business Analyst',subtitle:'Đổi hạn hủy giữa lúc khách đang đặt hàng',minutes:25,
    intro:'Đánh giá thay đổi ORD-219, sửa bảng quyết định và nhận diện trường hợp còn thiếu chính sách.',
    sender:'Mai · Chủ sản phẩm',
    brief:'Hôm qua đội đã chốt ORD-218. Kho muốn rút ngắn thời gian hủy của dịch vụ Nhanh ngay hôm nay. Em xác định ảnh hưởng tới đơn đang mở và gửi kỹ sư tiêu chí nghiệm thu trước khi đổi cấu hình nhé.',
    sources:[
      {title:'Các lượt xác nhận',body:'Cùng ngày, mọi đơn đã thanh toán, chủ đơn đã đăng nhập. Giờ hủy là lúc máy chủ nhận xác nhận. Xem yêu cầu và hỏi các bên trước khi kết luận.',
        columns:['Mã','Dịch vụ','Giờ tạo','Giờ hủy','Kho lúc hủy'],file:'ord219.csv',
        rows:[['C1','Nhanh','09:59:59','10:20:00','Chờ xử lý'],['C2','Nhanh','10:00:00','10:10:00','Chờ xử lý'],['C3','Nhanh','10:02:00','10:12:01','Chờ xử lý'],['C4','Thường','10:03:00','10:14:00','Đóng gói'],['C5','Chưa rõ','10:04:00','10:19:00','Chờ xử lý']]},
      {title:'ORD-218 và đề xuất từ kho',body:'Bản cũ cho hủy toàn bộ đến hết 30 phút sau tạo nếu vẫn Chờ xử lý. Máy chủ kiểm tra khi ghi thay đổi. Hủy đơn đã trả tiền tạo một yêu cầu hoàn, gửi lặp cùng mã không tạo thêm.\nĐề xuất từ kho lúc 09:00 muốn đổi toàn bộ đơn Nhanh sang 10 phút kể từ lúc triển khai. Mai là người duyệt phạm vi cuối cùng.'}
    ],
    contacts:[
      {name:'Mai',role:'Chủ sản phẩm',qa:[
        ['Phạm vi và mốc áp dụng đã chốt thế nào?', 'Chỉ đơn Nhanh tạo từ đúng 10:00:00 hôm nay mới có hạn 10 phút tính từ lúc tạo, gồm cả giây cuối. Đơn cũ và đơn Thường vẫn 30 phút.'],
        ['Nếu chưa rõ dịch vụ thì xử lý thế nào?', 'Chưa thống nhất cho dữ liệu thiếu. Tách trường hợp đó để tôi quyết định trước khi triển khai cho nhóm này.']]},
      {name:'Hòa',role:'Kho',qa:[
        ['Có đổi điều kiện kho và hoàn tiền không?', 'Giữ nguyên ORD-218 về trạng thái khi ghi lệnh và cách hoàn. Đóng gói rồi phải từ chối ngay cả khi còn giờ.'],
        ['Lấy nhóm dịch vụ ở thời điểm nào?', 'Dùng nhóm lưu trên đơn lúc tạo. Cấu hình giao hàng hiện tại của cửa hàng có thể đã thay đổi.']]}
    ],
    steps:[
      {title:'Phân tích thay đổi',description:'Hỏi Mai và Hòa để phân biệt đề xuất và quyết định đã duyệt.',fields:[
        select('rule','Cách xác định chính sách',rollout),select('c1','C1 · Đơn mở trước triển khai',outcomes),select('c2','C2 · Đúng mốc triển khai',outcomes)]},
      {title:'Bàn giao cho Dev và QA',description:'Đừng tự bổ sung chính sách cho dữ liệu thiếu.',fields:[
        select('c3','C3 · Xác nhận sau mốc mới',outcomes),select('c4','C4 · Kho đã xử lý',outcomes),select('c5','C5 · Dịch vụ chưa rõ',gap),
        memo('Bản thay đổi ORD-219','Viết tiêu chí cho C1 và C3, tác động đến tiền, một phép thử gửi lại và người chốt C5.')]}
    ],
    grade:v=>[
      mark('Phiên bản',20,v.rule===rollout[1],'Có thể truy ngược chính sách theo bản ghi đơn hàng.','Kiểm tra thời điểm tạo và loại dịch vụ. Áp sai có thể rút hạn khách đã được hứa.'),
      mark('Quyền của đơn cũ',15,v.c1===outcomes[1],'C1 còn trong 30 phút.','C1 được tạo trước khi chính sách mới có hiệu lực.'),
      mark('Giây cuối',15,v.c2===outcomes[0],'C2 đủ điều kiện ở đúng 600 giây.','Kiểm tra cả hai dấu bằng ở lúc triển khai và lúc hết hạn.'),
      mark('Một giây sau',15,v.c3===outcomes[2],'C3 hết hạn, không phát lệnh hoàn.','Chênh lệch ở C3 là 601 giây.'),
      mark('Kho',15,v.c4===outcomes[3],'C4 vẫn trong hạn nhưng không còn được phép dừng kiện.','ORD-219 giữ điều kiện kho của bản cũ.'),
      mark('Khoảng trống',20,v.c5===gap[2],'C5 có thể cho hai kết quả khác nhau. Cần người có quyền chốt.','So sánh 15 phút với cả hai hạn trước khi tự mặc định một nhóm.')],
    review:['Kỹ sư có phân biệt được lúc tra chính sách và lúc kiểm tra trạng thái kho?', 'Người kiểm thử có biết số lệnh hoàn mong đợi sau lần xác nhận thứ hai và ai cần chốt ngoại lệ?']
  };

  // RC3 has a state-dependent regression. A new cart must start with no cached fee.
  function mountCart(el,record=()=>{}){
    el.innerHTML='<div style="display:grid;gap:10px"><label>Tiền hàng (đ)<input type="number" min="1" max="99999999" step="1" value="300000"></label><label>Phương thức giao<select><option>Tiêu chuẩn</option><option>Hỏa tốc</option></select></label><button type="button" class="primary">Xem phí RC3</button><button type="button">Tạo giỏ mới</button><p role="status"></p><ol></ol></div>';
    const amount=el.querySelector('input'), method=el.querySelector('select');
    const [run,reset]=el.querySelectorAll('button');
    const out=el.querySelector('p'), history=el.querySelector('ol');
    let previous=null, cart=1;
    function ready(){out.textContent='Giỏ '+cart+' · Xem phí để ghi nhận kết quả.'}
    function quote(){
      const total=amount.valueAsNumber;
      if(!amount.checkValidity()||!Number.isInteger(total)){out.textContent='Nhập số nguyên từ 1 đến 99.999.999 đồng.';return}
      const fee=method.selectedIndex===0 ? (total>=300000?0:25000) :
        previous?.free && previous.total===total ? 20000 : 45000;
      const fresh=previous===null;
      previous={total,free:fee===0};
      const text=['RC3','Giỏ '+cart,method.value,total+' đ','Phí '+fee+' đ'].join(' · ')+(fresh?' · Giỏ mới':'');
      const row=document.createElement('li');row.textContent=text;history.prepend(row);
      if(history.children.length>10)history.lastChild.remove();
      out.textContent=text;record(text);
    }
    amount.oninput=method.onchange=ready;
    reset.onclick=()=>{previous=null;cart++;ready()};
    run.onclick=quote;ready();
  }
  const release=['Cho phát hành vì từng phương thức đều đúng khi thử riêng','Giữ RC3 và mở lỗi chuyển phương thức','Đổi tài liệu để giữ mức phí trên màn hình'];
  const symptom=['Hỏa tốc luôn sai','Chỉ phát hiện sai khi đổi từ Tiêu chuẩn đã miễn phí sang Hỏa tốc trong cùng giỏ ở các ca đã thử','Sai với mọi giỏ dưới ngưỡng'];
  cases.qa2={
    title:'QA Tester',subtitle:'Giỏ hàng đã sửa có còn tính sai phí?',minutes:20,
    intro:'Chạy bản RC3, so sánh giỏ mới và giỏ đã có lịch sử chọn phương thức.',
    sender:'Dương · Trưởng nhóm kiểm thử',
    brief:'Đội kỹ thuật báo đã sửa lỗi phí hỏa tốc của RC2. Hỗ trợ lại nhận phản ánh khi khách đổi ý ở bước cuối. Em thử có đối chứng và gửi chị quyết định trước đợt phát hành.',
    sources:[
      {title:'Giỏ RC3',body:'Giỏ mới xóa lịch sử tính phí của giỏ hiện tại và giữ các ô nhập. Bấm Xem phí sau mỗi thay đổi. Mỗi lần bấm là một lần tính lại. Đọc kịch bản trước khi chạy.',mount:mountCart},
      {title:'SHIP-42 · Kịch bản',body:'Giao Tiêu chuẩn có phí 25.000 đ, miễn từ 300.000 đ. Hỏa tốc luôn 45.000 đ. RC2 từng thu thiếu ở Hỏa tốc. RC3 dự kiến sửa lỗi này.\nA · Giỏ mới, 300.000 đ, Hỏa tốc.\nB · Giỏ mới, 300.000 đ, tính Tiêu chuẩn rồi đổi sang Hỏa tốc và tính lại đúng một lần.\nC · Giỏ mới, 299.999 đ, lặp đúng chuỗi B.\nGhi kết quả theo lần tính chỉ định, kể cả khi lần tiếp theo có giá khác.'}
    ],
    contacts:[
      {name:'Vy',role:'Chủ sản phẩm',qa:[
        ['Đổi phương thức có được giữ miễn phí từ trước?', 'Tính lại hoàn toàn theo phương thức mới. Ưu đãi Tiêu chuẩn không áp dụng cho Hỏa tốc.'],
        ['Phản ánh có cho biết tiền đã bị trừ không?', 'Mới chỉ thấy phí hiển thị. Chưa kiểm tra số đã thu trên giao dịch.']]},
      {name:'Dương',role:'Kiểm thử',qa:[
        ['Sai phí một lần có cần giữ bản không?', 'Có. Đội cần giải quyết mọi sai lệch phí tái hiện được trước khi phát hành.'],
        ['Cần bằng chứng gì để giao cho kỹ sư?', 'Ghi phiên bản, trình tự từng lần xem phí, số tiền, phương thức và kết quả trên giỏ mới so với cùng giỏ.']]}
    ],
    steps:[
      {title:'Chạy ba kịch bản',description:'Nhập phí bằng đồng, bỏ dấu phân cách. Đừng dùng tổng tiền hàng.',fields:[
        num('a','A · Hỏa tốc'),num('b1','B · Lần đầu ở Tiêu chuẩn'),num('b2','B · Ngay sau khi chuyển sang Hỏa tốc'),num('c','C · Ngay sau khi chuyển sang Hỏa tốc')]},
      {title:'Báo cáo phát hành',description:'Giới hạn kết luận trong các ca đã quan sát.',fields:[
        num('loss','Số tiền hiển thị thiếu trong B so với quy định (đ)'),select('scope','Phạm vi sai lệch quan sát được',symptom),select('release','Khuyến nghị gửi Dương',release),
        memo('Phiếu lỗi RC3','Viết các bước tái hiện và đối chứng. Nêu phí kỳ vọng, phí thực tế, phần chưa xác minh và việc cần thử ở bản kế tiếp.')]}
    ],
    grade:v=>[
      mark('Đối chứng giỏ mới',15,same(v.a,45000),'Hỏa tốc trực tiếp trên giỏ mới đúng phí.','Tạo giỏ mới rồi chọn thẳng Hỏa tốc, không tính Tiêu chuẩn trước.'),
      mark('Chuyển trạng thái',30,same(v.b1,0)&&same(v.b2,20000),'RC3 vẫn hiển thị thiếu khi đổi ngay sau một lần miễn phí.','Mỗi lần tính có thể đổi trạng thái. Đọc lần Hỏa tốc đầu tiên ngay sau Tiêu chuẩn.'),
      mark('Đối chứng dưới ngưỡng',15,same(v.c,45000),'Không tái hiện cùng sai lệch ở 299.999 đ.','Giữ nguyên chuỗi thao tác B, chỉ giảm tiền hàng một đồng ở giỏ mới.'),
      mark('Phạm vi và ảnh hưởng',20,v.scope===symptom[1]&&same(v.loss,25000),'Chênh lệch hiển thị 25.000 đ. Chưa xác nhận sai số thu thực tế.','So sánh A, B, C với cùng phương thức cuối. Không kết luận toàn bộ giao dịch đều sai.'),
      mark('Phát hành',20,v.release===release[1],'Tách lỗi chuyển phương thức khỏi lần thử độc lập.','Hỏi Dương về điều kiện giữ bản khi lỗi chỉ xuất hiện trong một chuỗi thao tác.')],
    review:['Kỹ sư có biết chính xác khi nào phải tạo giỏ mới và khi nào phải giữ nguyên giỏ?', 'Phiếu có phân biệt tiền hiển thị và tiền đã thu không? Đề xuất thử cả hướng chuyển ngược.']
  };

  const next=['Tăng toàn bộ ngân sách cho B','Giữ trần, chờ lô cuối và kiểm tra độ cân bằng hai nhóm','Dừng B vì gộp mọi dòng cho kết quả xấu'];
  const test=['Cả hai thay đổi chắc chắn do nội dung','Có tín hiệu tốt ở lô đã chốt, chưa chứng minh quan hệ nhân quả','Hai phiên bản chắc chắn như nhau'];
  cases.marketing2={
    title:'Performance Marketing',subtitle:'Đã đủ căn cứ để tăng chi cho mẫu B?',minutes:20,
    intro:'Đọc kết quả thử quảng cáo theo độ trễ xác minh và kiểm tra điều kiện tăng ngân sách.',
    sender:'Thảo · Trưởng nhóm tăng trưởng',
    brief:'Sau lần rà soát Tìm kiếm, đội thử hai mẫu tiêu đề. Một bạn muốn chuyển hết tiền sang B, một bạn lại muốn dừng B. Em đối chiếu CRM với chi phí và viết khuyến nghị trước giờ duyệt.',
    sources:[
      {title:'Chi theo lô',body:'Lô cũ và lô mới của từng mẫu là các nhóm riêng. Chi phí theo nghìn đồng. Ghép bằng mã lô. Dữ liệu tại 09:00 thứ Năm.',
        file:'spend.csv',columns:['Lô','Mẫu','Tuổi lô (giờ)','Chi'],rows:[['A1','A',96,1200],['B1','B',96,1200],['A2','A',72,600],['B2','B',72,600],['A3','A',24,200],['B3','B',24,1600]]},
      {title:'CRM lúc 09:00',body:'Đã loại trùng. Mỗi lô có tổng khách đủ chuẩn ghi nhận đến thời điểm báo cáo. Hỏi Sales về thời gian chờ trước khi dùng để so sánh.',
        file:'crm.csv',columns:['Lô','Đủ chuẩn'],rows:[['B2',5],['A3',2],['B1',10],['A1',8],['B3',0],['A2',4]]},
      {title:'Điều kiện thử nghiệm',body:'Tiếp nối quyết định tạm dừng tăng chi khi đơn giá Tìm kiếm vượt 160 nghìn đồng. Hai mẫu được phân phối trong cùng kênh. Chỉ xin tăng sau khi tất cả các lô đủ tuổi, mỗi mẫu có ít nhất 20 khách đủ chuẩn, đơn giá B không quá 160 và thấp hơn A ít nhất 15%. Đây là tiêu chí quản trị của đội.'}
    ],
    contacts:[
      {name:'Như',role:'Sales',qa:[
        ['Lô nào được tính khi so sánh?', 'Chỉ dùng lô từ đủ 72 giờ. Loại cả chi phí và khách của lô chưa đủ tuổi khỏi phép so sánh.'],
        ['Số 0 ở B3 có phải đã chốt?', 'Chưa. Lô này còn chờ gọi lại. Hẹn kiểm tra vào đúng lúc lô đạt 72 giờ.']]},
      {name:'Thảo',role:'Tăng trưởng',qa:[
        ['Khách được chia ngẫu nhiên không?', 'Chưa. Nền tảng phân phối tự động, tỷ trọng thiết bị có thể khác nhau giữa hai mẫu.'],
        ['Mức tiết kiệm so với mẫu nào?', 'Dùng đơn giá mẫu A làm gốc. Cần phân biệt tín hiệu sớm với điều kiện xin tăng chi.']]}
    ],
    steps:[
      {title:'Tách các lô đủ tuổi',description:'Tính tổng chi chia tổng khách đủ chuẩn theo mẫu trên cùng phạm vi so sánh.',fields:[
        num('a','A · Chi phí mỗi khách đủ chuẩn (nghìn đ)'),num('b','B · Chi phí mỗi khách đủ chuẩn (nghìn đ)'),num('pct','B tiết kiệm bao nhiêu phần trăm so với A?'),num('excluded','Chi chưa đưa vào so sánh của cả hai mẫu (nghìn đ)')]},
      {title:'Ra quyết định',description:'Dùng điều kiện đội đã chốt. Kiểm tra cách phân phối mẫu với trưởng nhóm.',fields:[
        num('wait','Số giờ còn chờ để lô cuối đủ tuổi'),select('meaning','Cách đọc kết quả',test),select('action','Việc cần làm bây giờ',next),
        memo('Tin nhắn cho Thảo','Giải thích vì sao kết luận có thể đảo khi gộp lô mới. Nhắc quyết định trước, điều kiện còn thiếu, người kiểm tra và giờ đọc lại.')]}
    ],
    grade:v=>[
      mark('Đơn giá đủ tuổi',30,same(v.a,150)&&same(v.b,120),'Cùng chi 1.800 nghìn, A có 12 và B có 15 khách đủ chuẩn.','Ghép bằng mã lô, kể cả lô đúng 72 giờ. Đừng lấy trung bình đơn giá từng dòng.'),
      mark('Tiết kiệm',15,same(v.pct,20),'B thấp hơn A 20% trong phần đã chốt.','Lấy chênh lệch chia cho đơn giá gốc của A rồi nhân 100.'),
      mark('Độ trễ',20,same(v.excluded,1800)&&same(v.wait,48),'1.800 nghìn vẫn phải theo dõi. Đọc lại lúc 09:00 thứ Bảy.','Tách hai lô mới, không xóa khoản chi khỏi báo cáo tài chính.'),
      mark('Diễn giải',15,v.meaning===test[1],'Tự phân phối có thể dẫn đến hai nhóm khác nhau.','Hỏi Thảo về cách chia khách trước khi kết luận tiêu đề gây ra chênh lệch.'),
      mark('Quyền tăng chi',20,v.action===next[1],'Cả hai mẫu chưa đủ 20 khách đã chốt, lô cuối chưa đủ tuổi.','Đạt điều kiện đơn giá vẫn phải kiểm tra số khách và thời gian xác minh.')],
    review:['Nếu gộp toàn bộ, A khoảng 143 nghìn và B khoảng 227 nghìn. Người đọc có hiểu vì sao dấu so sánh đảo không?', 'Chỉ rõ ai kiểm tra cơ cấu thiết bị, ai đối soát CRM và lúc nào xem lại.']
  };

  const queue=['K01','K02','K03','K04','K05','K06','K07'];
  const route=['Gọi lần nữa theo mã đơn','Gửi điều phối hãng vận chuyển để cập nhật giờ, CSKH theo dõi','Đóng xử lý vì khách đã nghe máy'];
  cases.operations2={
    title:'Order Operations',subtitle:'Hai lượt gọi cho những ai sau khi đồng bộ?',minutes:15,
    intro:'Đổi từ xử lý theo đơn sang theo khách, đối chiếu nhật ký và chuyển ngoại lệ cho hãng.',
    sender:'An · Trưởng ca',
    brief:'Hôm qua mỗi dòng là một khách. Ca này một người có thể đặt nhiều đơn. Trước 16:00, em chốt hai lượt gọi lúc 15:30, rồi chuyển ca những đơn còn kẹt. Chỉ dùng mã giả lập.',
    sources:[
      {title:'Bảng lúc 15:20',body:'Các giờ cùng ngày. Xếp theo giờ hẹn sớm nhất của các đơn còn chờ quá hẹn, sau khi áp dụng tin mới và loại khách đã gọi. Mỗi lượt chỉ dành cho một khách.',
        file:'orders.csv',columns:['Đơn','Khách','Hẹn','Trạng thái'],rows:[['D01','K01','12:30','Đang giao'],['D02','K02','13:10','Chờ lấy'],['D03','K03','13:25','Đang giao'],['D04','K02','13:15','Đang giao'],['D05','K04','12:10','Đang giao'],['D06','K05','13:40','Chờ lấy'],['D07','K06','15:30','Đang giao'],['D08','K07','12:20','Đã hủy'],['D09','K01','14:00','Đang giao']]},
      {title:'Tin mới trước 15:30',body:'15:22 · Hãng xác nhận D05 đã giao.\n15:25 · CSKH xác nhận đã nói chuyện với K01 về D09.\n15:28 · Hãng xác nhận D01 chưa có dự kiến giao mới, cần điều phối xử lý. Những dòng khác giữ nguyên trạng thái. Hỏi nhóm cách xử lý khách đã liên hệ.'}
    ],
    contacts:[
      {name:'An',role:'Trưởng ca',qa:[
        ['Đúng giờ hẹn có cần gọi?', 'Chỉ khi hẹn trước 15:30 và đang giao hoặc chờ lấy.'],
        ['Khách có hai đơn trễ thì chọn đơn nào?', 'Xếp theo đơn hẹn sớm nhất, nhưng bàn giao tất cả đơn trễ còn chờ của khách trong cùng lượt.']]},
      {name:'Hà',role:'Chăm sóc khách hàng',qa:[
        ['Nếu nhật ký chỉ ghi đã gọi về một đơn?', 'Không gọi lại khách đó trong ngày, kể cả đơn khác. Đơn thiếu giờ mới vẫn phải báo điều phối hãng và theo dõi.'],
        ['Khi hết lượt thì bàn giao thế nào?', 'Ghi khách chưa được gọi, mã đơn chờ hãng và hẹn kiểm tra lại lúc 16:00. Đừng cam kết giờ giao chưa được xác nhận.']]}
    ],
    steps:[
      {title:'Lập hàng đợi',description:'Đếm sau khi cập nhật trạng thái và loại khách đã gọi, trước khi dùng hai lượt cuối.',fields:[
        num('count','Số khách đủ điều kiện'),select('first','Khách thứ nhất',queue),select('second','Khách thứ hai',queue),
        {id:'orders',label:'Các mã đơn cần nhắc trong lượt thứ nhất',type:'text',help:'Nhập các mã cách nhau bằng dấu phẩy.'}]},
      {title:'Chuyển ca',description:'Khách đã liên hệ vẫn có thể cần một hành động nội bộ.',fields:[
        select('remaining','Khách đủ điều kiện còn chờ sau hai lượt',queue),select('route','Cách xử lý D01',route),
        memo('Ghi chú cho Hà và điều phối hãng','Ghi mã khách, đơn chưa xử lý, lý do không gọi lại, người theo dõi và mốc cập nhật.')]}
    ],
    grade:v=>[
      mark('Đếm khách',15,same(v.count,3),'Bốn đơn đủ điều kiện thuộc ba người.','Xử lý D05 và nhật ký K01 trước khi đếm khách duy nhất. Đúng 15:30 chưa trễ.'),
      mark('Hai lượt gọi',30,v.first==='K02'&&v.second==='K03','Mốc sớm nhất là 13:10, kế đến ở khách khác là 13:25.','Xếp theo khách. Gọi cùng một người hai lần sẽ làm mất lượt của người khác.'),
      mark('Nội dung cuộc gọi',20,code(String(v.orders).toUpperCase().split(/[,;\s]+/).filter(Boolean).sort().join(','),'D02,D04'),'Hai đơn của K02 được nhắc cùng lúc.','Tra lại toàn bộ mã còn chờ của khách đứng đầu.'),
      mark('Tồn cuối ca',15,v.remaining==='K05','D06 của K05 còn chờ tiếp nhận.','Loại hai khách ưu tiên khỏi nhóm đủ điều kiện.'),
      mark('Ngoại lệ',20,v.route===route[1],'Theo dõi D01 nội bộ để không quấy rầy K01.','Nhật ký liên hệ áp dụng cho khách. Đơn chưa có giờ mới vẫn cần người giải quyết.')],
    review:['Người nhận có thể tiếp tục với K05 và D01 mà không cần hỏi lại em?', 'Phân biệt mốc kiểm tra 16:00 và giờ giao mà hãng chưa xác nhận.']
  };
})();
