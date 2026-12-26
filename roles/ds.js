(()=>{
 'use strict';
 // Synthetic mobile checkout trial. Shuffle separately from the event generator.
 let seed=14731;
 const random=n=>{seed=(1664525*seed+1013904223)>>>0;return Math.floor(n*seed/4294967296)};
 function mix(rows){
   for(let i=rows.length-1;i>0;i--){const j=random(i+1);[rows[i],rows[j]]=[rows[j],rows[i]]}
   return rows;
 }
 const roster=[],views=[],events=[];
 const ids=mix(Array.from({length:2000},(_,i)=>'U'+String(70000+i)));
 let counter=0;
 for(const arm of ['A','B']){
   for(const os of ['iOS','Android']){
     const counted=os==='iOS'?480:arm==='A'?470:270;
     const paid=arm==='A'?(os==='iOS'?105:95):(os==='iOS'?120:130);
     const failed=os==='iOS'?8:arm==='A'?12:24;
     // Unequal loss of client-side observations; attempts are measured independently.
     const candidates=mix(Array.from({length:500},(_,i)=>i));
     const observed=new Set(arm==='B'&&os==='Android'
       ? [...candidates.filter(i=>i<paid).slice(0,120),...candidates.filter(i=>i>=paid).slice(0,counted-120)]
       : candidates.slice(0,counted));
     for(let i=0;i<500;i++){
       const uid=ids.pop(),start=360+random(19800);
       roster.push([uid,arm,os,start]);
       if(observed.has(i)){
         views.push([uid,start+random(2)]);
         if(i%9===0)views.push([uid,start+2]);
       }
       function attempt(outcome,delay,retry=false){
         const ref='E'+(++counter),at=start+delay,lag=5+random(160);
         events.push([ref,uid,outcome,at,at+lag]);
         if(retry)events.push([ref,uid,outcome,at,at+lag+10]);
       }
       if(i<paid)attempt('paid',20+random(2740),i%11===0);
       if(i<5)attempt('paid',2780+random(80));
       if(i>=paid-4&&i<paid+failed-4)attempt('technical_error',3+random(13),i%2===0);
       if(i>=paid&&i<paid+4)attempt('technical_error',18);
       if(i>=300&&i<311)attempt('paid',-180);
       if(i>=320&&i<330)attempt('paid',2880);
       if(i>=330&&i<339)attempt('paid',3010);
       if(i>=340&&i<347)attempt('technical_error',2880);
       if(i>=350&&i<440)attempt('declined',12+random(900));
     }
   }
 }
 const base=['Chỉ người có bản ghi hiển thị','Tất cả người được phân nhóm ban đầu','Chỉ khách có ít nhất một lần thanh toán'];
 const surface=['iOS','Android','Cả hai như nhau'];
 const verdict=['Mở B cho toàn bộ khách ngay','Giữ A, sửa lỗi rồi chạy một thử nghiệm mới','Chỉ phát hành B cho iOS dựa trên lát cắt này'];
 const number=(id,label,placeholder='Số nguyên')=>({id,label,type:'number',placeholder});
 const choose=(id,label,options)=>({id,label,options,type:'select'});
 const note=(id,label,placeholder)=>({id,label,placeholder,type:'textarea'});
 const review=(field,title,pass,success,hint)=>({field,title,pass,feedback:pass?success:hint});
 const near=(value,want,tolerance=0)=>value!==undefined&&value!==null&&String(value).trim().length>0&&Math.abs(Number(value)-want)<=tolerance;
 const job={
  role:'Data Scientist',title:'Có nên mở thanh toán một chạm?',minutes:150,
  summary:'Điều tra vì sao hai báo cáo A/B mâu thuẫn, ước lượng tác động sau 48 giờ và bảo vệ quyết định phát hành trước nhóm sản phẩm.',
  tables:[
   {name:'allocation',description:'Sổ phân nhóm từ máy chủ. Một hàng cho mỗi uid đủ điều kiện, khóa uid. arm là A hoặc B, os là nền tảng lúc phân nhóm, start_min là phút phân nhóm tính từ 00 giờ ngày 01/11 theo UTC. Các bảng dùng cùng mốc thời gian.',columns:['uid','arm','os','start_min'],rows:mix(roster)},
   {name:'screen_log',description:'Một hàng mỗi lần ứng dụng ghi nhận màn thanh toán. uid có thể lặp hoặc vắng mặt. seen_min là phút phát tín hiệu. Đây là nhật ký phía thiết bị, tách khỏi sổ máy chủ.',columns:['uid','seen_min'],rows:mix(views)},
   {name:'payment_log',description:'Một hàng mỗi lần kho nhận bản tin thanh toán. event_id định danh một lần thử, có thể gửi lại. uid có thể thử nhiều lần. outcome gồm paid, technical_error và declined. event_min là phút sự kiện xảy ra, loaded_min là phút kho nhận. Có sự kiện ngoài kỳ đo.',columns:['event_id','uid','outcome','event_min','loaded_min'],rows:mix(events)}
  ],
  stages:[
   {
    title:'Điều tra lệch mẫu',sender:'Vy · Quản lý sản phẩm',
    message:'Đội tăng trưởng muốn bật nút một chạm cho toàn bộ khách sáng mai. Biểu đồ chỉ tính khách có tín hiệu mở màn thanh toán cho thấy 20,32% ở A và 31,33% ở B đã trả tiền trong 48 giờ. Sổ phân nhóm lại cho số khách khác. Trước cuộc họp, giúp tôi xác định nên dùng tập nào và vì sao hai nguồn lệch nhau.',
    docs:[
     {title:'Phiếu thử nghiệm PAY-17',body:'A là luồng xác nhận cũ, B rút bớt một bước. Máy chủ phân ngẫu nhiên theo tài khoản, mục tiêu 50/50. Tuyển khách trong 14 ngày, không đổi nhóm. Mục tiêu là tác động của việc được cấp luồng mới tới toàn bộ người đủ điều kiện. Không yêu cầu họ phải hoàn thành một lần thử.'},
     {title:'Quy ước cảnh báo',body:'Kiểm tra riêng sổ phân nhóm và người có tín hiệu hiển thị. Dùng số người khác nhau của hai nhánh, tính χ² = (nA − nB)² / (nA + nB). Trên 10,828 thì cảnh báo lệch mẫu ở mức 0,1% với một bậc tự do. Phân rã theo hệ điều hành, kiểm tra tỷ lệ ghi nhận trong mỗi nhánh. SQL cần nhân 1.0 trước khi chia để giữ số lẻ.'}
    ],
    contacts:[
     {name:'Quân · Kỹ sư di động',question:'Hai bản phát tín hiệu hiển thị cùng lúc chứ?',answer:'Android B đưa lệnh ghi log sang sau khi nạp tài nguyên. Chưa có dấu vết để phân biệt người đóng màn sớm với sự kiện bị mất. iOS giữ nguyên cách ghi.'},
     {name:'Minh · Nền tảng dữ liệu',question:'Nhật ký giao dịch có phụ thuộc vào log trên điện thoại?',answer:'Sổ phân nhóm và giao dịch đều do máy chủ phát theo cùng mã tài khoản. Hệ thống đã đối soát đủ giao dịch toàn kỳ.'}
    ],
    starter:'SELECT arm, os, COUNT(*) AS assigned FROM allocation GROUP BY arm, os',
    fields:[
     number('seenA','Số người khác nhau có tín hiệu hiển thị ở A'),number('seenB','Số người khác nhau có tín hiệu hiển thị ở B'),
     number('srm','χ² của tập có tín hiệu, gộp cả hai nền tảng','Làm tròn hai chữ số thập phân'),
     choose('platform','Nền tảng đóng góp phần lớn chênh lệch',surface),choose('population','Mẫu số cho đánh giá tác động chính',base),
     note('audit','Gửi Vy biên bản kiểm tra chất lượng','Đối chiếu cả hai tập, định lượng phần bị mất, nêu rủi ro chọn mẫu, điều đã biết và bước điều tra tiếp theo.')
    ],
    check(v){return [
     review('seenA','Người ở A',near(v.seenA,950),'A ghi nhận 950 người.','Đếm uid riêng biệt. Một người có thể vào lại màn.'),
     review('seenB','Người ở B',near(v.seenB,750),'B ghi nhận 750 người.','Đếm uid của bảng màn hình sau khi nối nhánh, không đếm uid còn giữ từ sổ phân nhóm.'),
     review('srm','Kiểm tra tỷ lệ',near(v.srm,23.53,.006),'χ² xấp xỉ 23,53, đủ để điều tra.','Dùng hai số người đã có tín hiệu làm đầu vào. Mẫu số là tổng của chính hai số đó.'),
     review('platform','Khoanh vùng',v.platform===surface[1],'Chênh lệch 200 người đều nằm trên Android.','Lập bốn dòng theo arm và os, so tỷ lệ gửi tín hiệu trong từng nhóm.'),
     review('population','Đúng đối tượng',v.population===base[1],'Giữ cả những người không phát tín hiệu sau phân nhóm.','Việc có hiển thị hoặc giao dịch đều xảy ra sau khi nhận phiên bản.')
    ]},
    sample:'Vy, tạm gỡ biểu đồ chỉ tính người có log màn hình. Sổ máy chủ có 1.000 người mỗi nhánh, χ² bằng 0. Tập hiển thị còn 950 và 750, χ² bằng 23,53. iOS ghi nhận 480/500 ở cả hai bên, Android giảm từ 470/500 xuống 270/500. Chưa thể kết luận 200 người chênh lệch đều mất log. Quân kiểm tra thứ tự sự kiện và lượt thoát sớm trên Android B. Tôi sẽ đo theo phân nhóm ban đầu bằng nguồn máy chủ.',
    challenge:'Nếu nút mới khiến chính người gặp trục trặc không phát được tín hiệu, việc chỉ giữ người có tín hiệu sẽ làm thay đổi kết luận thế nào?'
   },
   {
    title:'Đo tác động sau 48 giờ',sender:'Hạnh · Trưởng nhóm khoa học dữ liệu',
    message:'Vy đã dừng dùng biểu đồ cũ. Bộ phận thanh toán vừa xác nhận có bản tin gửi lại, có người thanh toán nhiều lần. Hãy bàn giao truy vấn tái lập được và ước lượng chênh lệch tuyệt đối kèm độ bất định. Giải thích vì sao kết quả khác mức tăng khoảng 11 điểm trên biểu đồ.',
    docs:[
     {title:'Chỉ số đã chốt trước thử nghiệm',body:'Một người chuyển đổi nếu có ít nhất một paid trong khoảng từ start_min trở đi tới trước start_min + 2.880 phút. Mỗi người chỉ góp 0 hoặc 1 vào tử số. Mẫu số là tất cả người được phân vào mỗi nhánh. Mốc đóng dữ liệu ở phút 24.480, sau khi khách cuối cùng đủ 48 giờ và kho nhận đủ bản tin. Chỉ đọc kết quả một lần khi hết kỳ.'},
     {title:'Khoảng tin cậy 95% cho chênh lệch',body:'Với tỷ lệ pA và pB dạng 0 đến 1 và số người nA, nB, đặt D = pB − pA. Sai số chuẩn SE = SQRT(pA × (1 − pA) / nA + pB × (1 − pB) / nB). Khoảng hai phía theo xấp xỉ chuẩn là 100 × (D ± 1,96 × SE) điểm phần trăm. Ngưỡng kinh doanh yêu cầu cận dưới vượt +1 điểm. Không làm tròn trung gian. Dùng dấu chấm thập phân trong SQL.'}
    ],
    contacts:[
     {name:'Minh · Nền tảng dữ liệu',question:'Có nên tính theo giờ kho nhận tin?',answer:'Tính cửa sổ đo theo event_min, thời điểm xảy ra sự kiện thanh toán. loaded_min là lúc kho nhận tin, dùng để tái tạo ảnh chụp tại thời điểm khóa. Bản tin trùng event_id là gửi lại, không phải một lần thử khác.'},
     {name:'Hạnh · Trưởng nhóm',question:'Người gặp lỗi rồi trả được tiền tính thế nào?',answer:'Nếu có một lần thành công trong kỳ, họ được tính là đã chuyển đổi. Trải nghiệm lỗi vẫn được theo dõi độc lập.'}
    ],
    starter:'SELECT outcome, COUNT(*) AS messages, COUNT(DISTINCT event_id) AS attempts, COUNT(DISTINCT uid) AS users FROM payment_log GROUP BY outcome',
    fields:[
     number('paidA','Số người đã trả tiền hợp lệ ở A'),number('paidB','Số người đã trả tiền hợp lệ ở B'),
     number('effect','B trừ A, điểm phần trăm','Nhập số điểm, không thêm ký hiệu %'),number('lower','Cận dưới 95%, điểm phần trăm','Hai chữ số thập phân'),number('upper','Cận trên 95%, điểm phần trăm','Hai chữ số thập phân'),
     note('readout','Viết đoạn kết luận cho báo cáo thử nghiệm','Ghi rõ đơn vị, quy tắc cửa sổ, cách kiểm tra trùng, cỡ mẫu, chênh lệch tuyệt đối và tương đối, kết luận theo ngưỡng.')
    ],
    check(v){return [
     review('paidA','Chuyển đổi A',near(v.paidA,200),'A đạt 200/1.000.','Gộp về mỗi uid một cờ 0 hoặc 1. Đừng cộng số lần trả tiền.'),
     review('paidB','Chuyển đổi B',near(v.paidB,250),'B đạt 250/1.000.','Loại sự kiện trước phân nhóm và tại đúng phút 2.880 trở đi.'),
     review('effect','Chênh lệch tuyệt đối',near(v.effect,5,.001),'Tăng 5 điểm phần trăm.','Lấy hiệu hai tỷ lệ rồi nhân 100. Phân biệt với mức tăng tương đối.'),
     review('lower','Cận dưới',near(v.lower,1.35,.006),'Cận dưới vượt ngưỡng kinh doanh.','Dùng p từng nhóm riêng, tính sai số cho hiệu hai tỷ lệ rồi trừ 1,96 lần sai số.'),
     review('upper','Cận trên',near(v.upper,8.65,.006),'Cận trên khoảng 8,65 điểm.','Cộng 1,96 lần sai số trước khi đổi sang điểm phần trăm.')
    ]},
    sample:'Trong 48 giờ đầu sau phân nhóm, mỗi tài khoản chỉ đóng góp một cờ trả tiền. Tôi giữ người không có giao dịch, loại sự kiện trước kỳ và đúng biên kết thúc, gộp cả bản tin gửi lại lẫn nhiều lần trả tiền. A đạt 200/1.000 và B đạt 250/1.000. B tăng 5 điểm phần trăm, tương đương tăng 25% so với A. Biểu đồ cũ bỏ 250 người ở B, trong đó chỉ 15 người trả tiền, nên phóng đại tỷ lệ của B. Khoảng tin cậy 95% từ +1,35 đến +8,65 điểm vượt ngưỡng +1 điểm. Vẫn cần kiểm tra tác dụng phụ trước khi mở rộng.',
    challenge:'Nếu một người có ba lần thanh toán nhưng hai bản tin bị gửi lặp, vì sao đếm event_id khác nhau vẫn không trả lời câu hỏi của Vy?'
   },
   {
    title:'Họp quyết định phát hành',sender:'Trang · Giám đốc sản phẩm',
    message:'Bộ phận hỗ trợ vừa báo khách Android phải thử lại nhiều lần. Kinh doanh muốn mở rộng vì chuyển đổi tăng. Kiểm tra tiêu chí an toàn đã ký, tính lợi ích dự kiến và gửi tôi quyết định kèm phương án xử lý.',
    docs:[
     {title:'Điều kiện bắt buộc thứ hai',body:'Một người bị ảnh hưởng nếu gặp ít nhất một technical_error trong cùng cửa sổ 48 giờ, kể cả khi trả thành công sau đó. declined là bị từ chối theo nghiệp vụ, không tính là lỗi kỹ thuật. Mẫu số giữ nguyên. Dùng công thức SE ở chặng trước cho tỷ lệ gặp lỗi. Cận trên một phía 95% bằng 100 × (D + 1,645 × SE). Chỉ mở rộng khi cận này dưới +2 điểm phần trăm và điều kiện chuyển đổi cùng đạt. Không được chọn riêng nền tảng sau khi xem kết quả.'},
     {title:'Mô hình đóng góp trong tháng tới',body:'Dự kiến có 20.000 khách đủ điều kiện, cơ cấu tương tự thử nghiệm. Mỗi người chuyển đổi tăng thêm đem lại 5.000 đồng. Mỗi người gặp lỗi tăng thêm tốn 15.000 đồng hỗ trợ. Hai khoản độc lập về cách hạch toán, có thể cùng phát sinh cho một người. Dùng hiệu tỷ lệ quan sát giữa B và A cho cả hai khoản. Đây là ước tính theo kịch bản, chưa tính chi phí cố định.'}
    ],
    contacts:[
     {name:'Trang · Giám đốc sản phẩm',question:'Có thể đợi thêm vài ngày rồi kiểm tra lại mỗi sáng không?',answer:'Thời hạn phân tích đã cố định. Nếu đề nghị chạy lại, cần thay đổi sản phẩm, duyệt cỡ mẫu và thời điểm đọc kết quả mới.'},
     {name:'Quân · Kỹ sư di động',question:'Phân nhóm theo OS có thể dùng để quyết định mở một phần?',answer:'OS có trước khi nhận phiên bản, phù hợp để khoanh vùng lỗi. Kế hoạch ban đầu không có quyết định phát hành độc lập từng nền tảng.'}
    ],
    starter:'SELECT outcome, COUNT(*) AS messages, COUNT(DISTINCT uid) AS users FROM payment_log WHERE outcome <> \'paid\' GROUP BY outcome',
    fields:[
     number('errA','Người gặp lỗi kỹ thuật hợp lệ ở A'),number('errB','Người gặp lỗi kỹ thuật hợp lệ ở B'),
     number('risk','Cận trên một phía của chênh lệch tỷ lệ lỗi, điểm phần trăm','Hai chữ số thập phân'),
     number('net','Đóng góp tăng thêm dự kiến nếu thay A bằng B trên 20.000 khách (đồng)','Không dùng dấu phân cách hàng nghìn'),
     choose('decision','Khuyến nghị phát hành',verdict),
     note('ship','Soạn bản ghi quyết định để Trang ký','Mở đầu bằng quyết định. Đối chiếu hai ngưỡng, tác động tiền, điều chưa chắc chắn, người chịu trách nhiệm, tiêu chí và kế hoạch thử lại.')
    ],
    check(v){return [
     review('errA','Lỗi A',near(v.errA,20),'20 người gặp lỗi ở A.','Loại declined, tính một cờ mỗi uid và kiểm tra biên 48 giờ.'),
     review('errB','Lỗi B',near(v.errB,32),'32 người gặp lỗi ở B.','Giữ cả người sau đó đã thanh toán thành công.'),
     review('risk','Cận an toàn',near(v.risk,2.37,.006),'Chưa loại trừ mức tăng lỗi trên 2 điểm.','So chênh lệch tỷ lệ lỗi bằng cận một phía với hệ số 1,645.'),
     review('net','Đóng góp theo kịch bản',near(v.net,1400000,.01),'Thêm 1.000 người chuyển đổi và 240 người gặp lỗi, đóng góp ròng dự kiến 1,4 triệu đồng.','Nhân số khách dự kiến với hiệu xác suất và giá trị mỗi đầu người cho từng khoản, sau đó trừ chi phí.'),
     review('decision','Quyết định theo cam kết',v.decision===verdict[1],'Phải đạt đồng thời hai tiêu chí đã duyệt.','Cân nhắc cận trên của lỗi, tránh chọn phân khúc sau khi biết kết quả.')
    ]},
    sample:'Giữ A. Chuyển đổi tăng 5 điểm, cận dưới 1,35 vượt ngưỡng 1. Tuy nhiên, lỗi tăng từ 20/1.000 lên 32/1.000. Ước lượng +1,2 điểm có cận trên một phía +2,37, chưa đủ bằng chứng để loại trừ mức tăng 2 điểm. Lợi ích ước tính 5 triệu trừ 3,6 triệu chi phí hỗ trợ còn 1,4 triệu đồng nếu cơ cấu khách giữ nguyên. Quân điều tra 24 so với 12 khách lỗi trên Android, sửa luồng và đồng bộ thời điểm ghi log. Hạnh chốt cỡ mẫu theo cả hai chỉ số, định trước một lần đọc ở kỳ mới sau khi đủ 48 giờ và kho đã đóng. Chỉ phát hành khi cả hai ngưỡng đạt.',
    challenge:'Nếu lợi ích dự kiến dương nhưng cận trên lỗi vượt ngưỡng, cần bằng chứng mới nào để thay đổi quyết định mà vẫn tôn trọng kế hoạch ban đầu?'
   }
  ]
 };
 (typeof module==='object'?module.exports:window.LABS).ds=job;
})();
