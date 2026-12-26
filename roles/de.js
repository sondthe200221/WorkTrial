(()=>{
 'use strict';
 // Snapshot frozen for reproducible exercises. Money is always integer VND.
 const raw=[],mart=[],ledger=[],runs=[],clock=(h,m,s)=>'2026-11-18 '+[h,m,s].map(v=>String(v).padStart(2,'0')).join(':');
 const put=(id,shop,order,seq,op,day,net,time)=>raw.push([id,shop,order,seq,op,day,net,time]);
 const shops=['HN','DN'];
 for(let d=12;d<=17;d++){
  const date='2026-11-'+d,stale=[13,15,17].includes(d);
  runs.push([date,'v18',stale?'05:00':'06:10','SUCCESS','order_day = run_day']);
  for(const [s,shop] of shops.entries()){
   let rows=0,total=0,sourceRows=0,sourceTotal=0;
   for(let n=1;n<=130;n++){
    const id=d*1000+n,base=(130+((id*37+s*113)%801))*1000;
    const event=shop+'-'+id+'-',original=[event+'1',shop,id,1,'UPSERT',date,base];
    put(...original, date+' '+String(10+n%10).padStart(2,'0')+':00:00');
    let net=base;
    if((id+s)%7===0||(id+2*s)%29===0){
     net=(id+2*s)%29===0?null:base+((id%9)-4)*3000;
     put(event+'2',shop,id,2,net===null?'DELETE':'UPSERT',date,net,clock(5,n%60,s));
     if((id+s)%3===0)put(...original,clock(6,21,n%60));
    }
    if((id+s)%41===0)put(...original,clock(6,35,n%60));
    const published=stale?base:net;
    if(published!==null){rows++;total+=published}
    // Legitimate late updates, including replay of an older value after a correction.
    if((d===14&&[7,23,45].includes(n))||(d===17&&n===19&&s===0)){
     net=base+(s?-1:1)*n*2400;
     put(event+'3',shop,id,3,'UPSERT',date,net,clock(7,14,n));
     if(n===23)put(...original,clock(7,18,s));
    }
    if(net!==null){sourceRows++;sourceTotal+=net}
   }
   mart.push([date,shop,rows,total]);
   // Two offsetting source adjustments absent from the CDC export. Their cause is unknown to the learner.
   ledger.push([date,shop,sourceRows,sourceTotal+(d===16?(s?-1:1)*91000:0)]);
  }
 }
 for(let i=0;i<3;i++)put('TEST-'+i,'HN',null,1,'UPSERT','2026-11-17',123000,clock(6,44,i));
 raw.sort((a,b)=>a[7]<b[7]?-1:a[7]>b[7]?1:0);
 raw.forEach((r,i)=>r.unshift(i+1));
 const tables=[
  {name:'order_cdc',columns:['offset_no','event_id','shop','order_id','seq','op','order_day','net_vnd','arrived_at'],rows:raw,description:'Một lần nhận sự kiện. offset_no tăng theo thứ tự nạp. event_id có thể lặp. Khóa đơn (shop, order_id), seq là phiên bản nguồn. op là UPSERT hoặc DELETE. order_day cố định. net_vnd là số đồng của toàn đơn, không phải mức thay đổi. arrived_at theo giờ Việt Nam.'},
  {name:'mart_v18',columns:['order_day','shop','orders','net_vnd'],rows:mart,description:'Báo cáo đang hiển thị. Mỗi cặp (order_day, shop) có số đơn còn hiệu lực orders và tổng tiền net_vnd, gồm hai cửa hàng HN và DN trong sáu ngày.'},
  {name:'control_0730',columns:['order_day','shop','orders','net_vnd'],rows:ledger,description:'Sổ đối soát độc lập tại 07:30 ngày 18/11, chỉ dùng từ chặng 3. Một dòng mỗi ngày và cửa hàng. orders và net_vnd cùng định nghĩa với mart_v18.'},
  {name:'refresh_log',columns:['order_day','model','cutoff','status','predicate'],rows:runs,description:'Nhật ký phiên bản đang hiển thị. Mỗi dòng ứng với lần xây phân vùng ngày gần nhất. cutoff là mốc loại trừ HH:MM ngày 18/11/2026. predicate là điều kiện chọn phân vùng, run_day bằng order_day của dòng log. SUCCESS chỉ xác nhận tác vụ đã chạy xong.'}
 ];
 const num=(id,label)=>({id,type:'number',label,placeholder:'Nhập số nguyên, giữ dấu nếu có'});
 const note=(id,label,placeholder)=>({id,type:'textarea',label,placeholder});
 const row=(field,title,pass,yes,no)=>({field,title,pass,feedback:pass?yes:no});
 function count(v,field,title,n,yes,no){
  const val=String(v[field]??'').trim();
  return row(field,title,/^[+-]?\d+(?:\.0+)?$/.test(val)&&Number(val)===n,yes,no);
 }
 function dates(value){
  const s=String(value??'').trim();
  const days=s.split(/[,;\s]+/);
  return days.length===3&&days.every(x=>/^(?:2026-11-)?\d\d(?:\/11(?:\/2026)?)?$/.test(x))&&
   days.map(x=>x.replace('2026-11-','').split('/')[0]).sort().join(',')==='13,15,17';
 }
 const releases=['Mở toàn bộ bảng điều hành','Mở các ngày đã khớp, giữ riêng ngày lỗi','Giữ bản dựng mới và báo sự cố cho bên sở hữu nguồn'];
 const job={
  role:'Data Engineer',title:'Sự cố đồng bộ đơn hàng trước giờ chốt sổ',minutes:150,
  summary:'Lần theo sự kiện đến trễ, dựng lại bảng doanh thu và chứng minh chạy bù hai lần có cho cùng kết quả trước khi mở báo cáo.',
  tables,
  stages:[
   {
    title:'Khoanh vùng sự cố',sender:'Khánh · Trưởng ca dữ liệu',
    message:'07:00 ngày 18/11/2026. Tác vụ đều báo thành công nhưng cửa hàng thấy đơn đã xóa xuất hiện trở lại. Tôi tạm ngừng gửi báo cáo cho Tài chính. Kiểm tra luồng thay đổi đơn hàng (CDC) trước 07:00 và gửi phiếu sự cố DE-284 trước 07:10. Chưa sửa trực tiếp bảng đang phục vụ.',
    docs:[
     {title:'DE-284 · Hợp đồng sự kiện',body:'Giờ Việt Nam. Chỉ dùng arrived_at trước 2026-11-18 07:00:00. Trước tiên cách ly các dòng thiếu order_id. Các cửa hàng dùng chung dải mã đơn. Với mỗi cặp shop và order_id, phiên bản seq cao nhất là trạng thái cuối. Số phiên bản có thể nhảy cóc. Cùng một phiên bản lặp lại có nội dung nghiệp vụ giống nhau, giữ offset_no lớn nhất để truy vết.'},
     {title:'Đặc tả bảng đích',body:'UPSERT là toàn bộ trạng thái đơn. Nếu phiên bản cuối là DELETE, đơn không còn trong bảng đích. Phiên bản UPSERT cao hơn sau đó có thể khôi phục đơn. Bản sao dư của một sự kiện là số lần nhận cùng event_id vượt quá lần đầu. Chỉ đếm trên dữ liệu có khóa.'},
     {title:'Nhận xét trên đề nghị sửa mã',body:'Một đồng nghiệp muốn giữ bản có offset_no lớn nhất cho mỗi khóa để giảm chi phí. Đối chiếu với quy tắc nguồn theo seq. Tính số khóa chọn sai phiên bản dù số tiền có thể giữ nguyên. Đính kèm truy vấn chứng minh, có thể dùng ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...).'}
    ],
    contacts:[
     {name:'Hà · Phụ trách nguồn',question:'Dòng thiếu khóa có chặn cả đợt không?',answer:'Đây là sự kiện kiểm thử có tiền tố TEST-. Đã có duyệt cách ly nhóm này. Nếu thấy khóa rỗng ở sự kiện thật, dừng phát hành và báo tôi.'},
     {name:'Minh · Hạ tầng',question:'Thứ tự vào kho có đáng tin?',answer:'Khi kết nối lại, bộ nhận có thể phát lại sự kiện cũ. offset_no ghi thứ tự lần nhận, mỗi lần nhận có một số riêng. Đừng đánh đồng với thứ tự thay đổi tại nguồn.'}
    ],
    starter:`SELECT shop, COUNT(*) AS deliveries, COUNT(DISTINCT event_id) AS events
FROM order_cdc
WHERE arrived_at < '2026-11-18 07:00:00'
GROUP BY shop`,
    fields:[
     num('nulls','Bao nhiêu dòng cần cách ly vì thiếu mã đơn?'),
     num('retries','Số bản sao dư sau khi cách ly'),
     num('deleted','Số khóa có trạng thái cuối là DELETE lúc 07:00'),
     num('wrong','Số khóa sẽ chọn sai phiên bản nếu lấy lần nhận cuối'),
     note('ticket','Phiếu sự cố DE-284','Gửi Khánh phạm vi, ảnh hưởng, bằng chứng, cách xử lý tạm thời và điều chưa thể kết luận. Phản biện đề nghị sửa mã.')
    ],
    check(v){
     return [
      count(v,'nulls','Cách ly',3,'Ba sự kiện thử được tách khỏi đường tính chính.','Kiểm tra order_id IS NULL trên lần nhận, trước khi nhóm.'),
      count(v,'retries','Phát lại',126,'Đã đếm từng bản sao vượt quá lần nhận đầu.','Lấy số dòng trừ số event_id khác nhau sau khi cách ly. Một mã đơn có thể có nhiều sự kiện hợp lệ.'),
      count(v,'deleted','Trạng thái cuối',54,'Đã xét xóa trên khóa ghép sau khi chọn phiên bản.','Xếp hạng trên cả UPSERT và DELETE theo từng cửa hàng và mã đơn rồi mới xét thao tác.'),
      count(v,'wrong','Thứ tự sự kiện',93,'93 khóa có bản nhận cuối mang phiên bản thấp hơn.','So seq của lần nhận cuối với MAX(seq) của chính khóa đó. Không chỉ so tiền hay trạng thái xóa.')
     ];
    },
    sample:'Khánh, DE-284 lúc 07:00 có 3 dòng TEST- thiếu khóa cần cách ly và 126 bản sao dư trên luồng hợp lệ. Có 54 đơn kết thúc ở trạng thái xóa. Đề nghị lấy lần nhận cuối sẽ chọn sai phiên bản của 93 khóa. Đây là rủi ro của bản sửa, chưa chứng minh 93 đơn trong báo cáo sai. Giữ cảnh báo dữ liệu cũ, chụp phiên bản đầu vào và kiểm tra riêng từng ngày trước khi thay bảng.',
    challenge:'Nếu một đơn có DELETE phiên bản 8 rồi nhận lại UPSERT phiên bản 7, điều gì xảy ra khi bạn lọc DELETE trước lúc xếp hạng?'
   },
   {
    title:'Dựng bản chạy bù',sender:'Hạnh · Phụ trách kho dữ liệu',
    message:'07:12. Tài chính cần biết bảng v18 đang lệch bao nhiêu. Kho chỉ cho phép thay tối đa ba phân vùng ngày trong lần chạy đầu. Hãy xây bảng ứng viên ở mốc 07:00 và bàn giao phạm vi nhỏ nhất cùng kế hoạch chạy lại an toàn.',
    docs:[
     {title:'Quy tắc xây bảng v19a',body:'Giữ nguyên mốc 07:00 và quy tắc ở phiếu DE-284. Dùng toàn bộ lịch sử hợp lệ đến mốc này. Chọn một phiên bản cuối theo (shop, order_id), chỉ sau đó giữ UPSERT. Đếm số đơn và cộng net_vnd theo order_day và shop. Xử lý bằng một truy vấn WITH hoặc SELECT, trả đủ 12 dòng, có thể thêm tổng bằng SUM(...) OVER ().'},
     {title:'Quy trình chạy bù',body:'Đối chiếu từng dòng với mart_v18. Một phân vùng là cả ngày của hai cửa hàng. Ngày cần thay nếu ít nhất một cửa hàng lệch số đơn hoặc tổng tiền. Luôn tính chênh lệch bằng bản dựng mới trừ v18. Chỉ đề xuất chạy bù trong bảng tạm. Chưa đổi bảng sản xuất.'},
     {title:'Yêu cầu khi duyệt thay đổi',body:'Đọc refresh_log để giải thích vì sao trạng thái thành công không đảm bảo đúng dữ liệu. Ghi rõ mốc đọc, cách ngăn chạy song song và trùng khi thử lại, kiểm tra ngoài phạm vi, điều kiện đổi phiên bản và cách quay về v18 nếu phát hiện sai.'}
    ],
    contacts:[
     {name:'Duy · Điều phối lịch chạy',question:'Có thể chỉ chạy lại các tác vụ FAILED?',answer:'Bộ lập lịch xét trạng thái chạy. Muốn tính lại một ngày đã thành công cần chỉ rõ ngày và cho phép xử lý lại tác vụ thành công. Kiểm tra trước danh sách ngày và tránh mở rộng cả khoảng.'},
     {name:'Hạnh · Kho dữ liệu',question:'Có được ghi đè từng cửa hàng ngay không?',answer:'Dựng bản riêng của cả ngày, đối chiếu hai cửa hàng rồi mới xét chuyển phiên bản. Lưu liên kết phiên bản cũ để quay lại.'}
    ],
    starter:`SELECT m.order_day, m.shop, m.orders, m.net_vnd, l.cutoff, l.status
FROM mart_v18 m JOIN refresh_log l USING (order_day)
ORDER BY m.order_day, m.shop`,
    fields:[
     num('orders','Tổng số đơn còn hiệu lực toàn kỳ lúc 07:00'),
     num('total','Tổng tiền của bảng v19a (đồng)'),
     num('delta','Chênh lệch tiền toàn kỳ, v19a trừ v18 (đồng, có dấu)'),
     {id:'days',type:'text',label:'Những ngày tối thiểu cần chạy bù trong tháng 11',placeholder:'Ví dụ 12,14,16'},
     note('plan','Kế hoạch thay đổi gửi Hạnh','Nêu nguyên nhân nghi ngờ từ log, danh sách ngày, cách dựng bảng tạm, chống ghi lặp, kiểm tra và quay lui. Phân biệt đề xuất với thao tác đã chạy.')
    ],
    check(v){
     return [
      count(v,'orders','Số đơn',1506,'Đúng số khóa còn hiệu lực ở mốc đầu.','Đếm khóa ghép còn UPSERT từ cả sáu ngày sau khi khử trùng và áp dụng xóa.'),
      count(v,'total','Giá trị v19a',797238000,'Tổng hợp đúng giá trị cuối của từng đơn.','Tính net_vnd của bản cuối theo seq. Sự kiện điều chỉnh đã chứa toàn bộ giá trị đơn.'),
      count(v,'delta','Chiều và độ lệch',-13065000,'Bản v18 ghi cao hơn bản dựng lại 13.065.000 đồng.','Lấy tổng mới trừ tổng đang hiển thị. Tránh nối bảng gộp vào từng sự kiện thô trước phép cộng.'),
      row('days','Phân vùng chạy bù',dates(v.days),'Đúng ba ngày rời nhau có lệch ở ít nhất một cửa hàng.','Tìm các cặp ngày và cửa hàng lệch về tiền hoặc số đơn, rồi lấy các ngày riêng biệt ở mốc 07:00.')
     ];
    },
    sample:'Hạnh, v19a có 1.506 đơn, tổng 797.238.000 đồng, giảm 13.065.000 đồng so với v18. Ba ngày 13, 15, 17/11 cùng dùng mốc 05:00 nên bỏ sót thay đổi tới sau. Đề xuất chốt đầu vào trước 07:00, chạy thử danh sách ba ngày rời, khóa từng ngày và thay nguyên phân vùng tạm theo cùng khóa phiên bản khi chạy lại. Đối chiếu cả hai cửa hàng, xác nhận ba ngày còn lại không đổi. Chờ sổ độc lập trước khi chuyển con trỏ một lần. Nếu hậu kiểm lỗi, trả con trỏ về v18 kèm cảnh báo cũ.',
    challenge:'Vì sao chỉ cập nhật hoặc thêm các khóa còn lại có thể giữ nhầm đơn đã bị xóa? Khi nào phải xây lại cả phân vùng?'
   },
   {
    title:'Quyết định phát hành',sender:'Mai · Kiểm soát tài chính',
    message:'07:32. Có thêm dữ liệu sau mốc đầu. Tổng tiền toàn kỳ nhìn có vẻ khớp sổ 07:30. Chị có thể gửi bảng cho giám đốc lúc 08:00 không? Hãy chạy thử khi dữ liệu bị phát lại, kiểm tra sổ từng cửa hàng và phản hồi trước 07:45.',
    docs:[
     {title:'Khóa sổ lần hai · v19b',body:'Tạo lại ứng viên cho cả sáu ngày bằng mọi sự kiện có arrived_at trước 2026-11-18 07:30:00. Quy tắc phiên bản vẫn như DE-284. Lần này có UPSERT cao hơn khôi phục đơn từng bị xóa. Sổ control_0730 là số do Tài chính nhận riêng, một dòng mỗi cặp ngày và cửa hàng.'},
     {title:'Kiểm tra phát lại',body:'Trong cùng một truy vấn, so ứng viên với bản dựng từ đầu vào nhân đôi bằng UNION ALL. Gắn mã thử riêng cho bản gốc và bản phát lại rồi xếp hạng theo mã thử và khóa ghép. Đếm số cặp lệch về số đơn hoặc tiền giữa hai bản dựng. Đây là phép thử biến đổi, chưa mô phỏng thao tác ghi vật lý.'},
     {title:'Điều kiện duyệt lúc 08:00',body:'Phải có đủ 12 cặp duy nhất. Từng cặp phải bằng sổ về số đơn lẫn tiền và không thay đổi sau phát lại. Không phát hành từng phần. Tính chênh tiền v19b trừ sổ tại từng cặp. Khi có lỗi, nêu phạm vi cần truy vết, người nhận, thời điểm cập nhật và dữ kiện còn thiếu. Tách điều quan sát được khỏi giả thuyết.'}
    ],
    contacts:[
     {name:'Mai · Tài chính',question:'Chị chấp nhận bù trừ giữa hai cửa hàng không?',answer:'Hai bên nhận báo cáo riêng. Tôi cần số lệch có dấu từng bên và tổng trị tuyệt đối để hiểu quy mô điều tra, không coi nó là số tiền thực mất.'},
     {name:'Hà · Phụ trách nguồn',question:'Bảng nào cho biết chính xác đơn lệch?',answer:'Sổ giao ở mức tổng hợp. Tôi có thể trích lịch sử từng đơn và mốc đồng bộ cho đúng cửa hàng, ngày và giờ chốt nếu em báo rõ phạm vi.'}
    ],
    starter:`SELECT shop, op, COUNT(*) AS arrivals, COUNT(DISTINCT event_id) AS events
FROM order_cdc
WHERE arrived_at >= '2026-11-18 07:00:00'
  AND arrived_at < '2026-11-18 07:30:00'
GROUP BY shop, op`,
    fields:[
     num('drift','Số cặp ngày và cửa hàng thay đổi sau phát lại'),
     num('mismatch','Số cặp lệch tiền hoặc số đơn so với sổ 07:30'),
     num('net','Chênh tiền toàn kỳ của v19b trừ sổ (đồng, có dấu)'),
     num('absolute','Tổng trị tuyệt đối chênh tiền của từng cặp (đồng)'),
     {id:'release',type:'select',label:'Quyết định trước 08:00',options:releases},
     note('memo','Thông báo cho Tài chính và phụ trách nguồn','Ghi rõ từng ngày và cửa hàng bị ảnh hưởng, số lệch có dấu, kết quả phát lại, giới hạn của phép thử, quyết định và người theo dõi.')
    ],
    check(v){
     return [
      count(v,'drift','Chạy lại',0,'Cùng dữ liệu đầu vào cho kết quả tổng hợp ổn định. Việc ghi thật vẫn cần kiểm thử riêng.','Mỗi lượt thử cần một nhóm xếp hạng riêng. So cả số đơn và tiền sau khi khử trùng.'),
      count(v,'mismatch','Đối soát chi tiết',2,'Đã phát hiện sai lệch bị che khuất ở mức tổng.','So từng cặp ngày và cửa hàng với control_0730, dùng mọi sự kiện trước 07:30.'),
      count(v,'net','Chênh thuần',0,'Các sai lệch tiền bù trừ chính xác.','Cộng chênh có dấu của từng cặp, không dùng v19a ở mốc cũ.'),
      count(v,'absolute','Quy mô đối soát',182000,'Đây là tổng độ lớn sai lệch cần truy vết, chưa chứng minh tổn thất.','Tính SUM(ABS(chênh)) từng cặp, không lấy ABS của tổng.'),
      row('release','Chốt phát hành',v.release===releases[2],'Đúng điều kiện phát hành nguyên báo cáo.','Xem lại yêu cầu đối soát ở cấp cửa hàng và chính sách không phát hành một phần.')
     ];
    },
    sample:'Mai và Hà, đề nghị giữ v19b. Dù tổng tiền khớp và phát lại không đổi số của 12 cặp, ngày 16/11 HN thấp hơn sổ 91.000 đồng và DN cao hơn 91.000 đồng. Tổng mức lệch tuyệt đối 182.000 đồng chưa nói lên thiệt hại. Chưa xác định được đơn hay nguồn gây lỗi. Hà đối chiếu nhật ký CDC với trích xuất từng đơn hai cửa hàng trước 07:30, Mai xác nhận mốc sổ. Tôi cập nhật lúc 07:50 và chỉ xin mở khi khớp đủ từng cặp cùng kiểm thử ghi lại trên bảng tạm.',
    challenge:'Nếu mọi tổng tiền và số đơn đều khớp, bạn cần đối chiếu thêm điều gì để loại trừ hai mã đơn bị tráo giá trị?'
   }
  ]
 };
 (typeof module==='object'?module.exports:window.LABS).de=job;
})();
