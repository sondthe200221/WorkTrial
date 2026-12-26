(() => {
  'use strict';
  // Synthetic shop, stable across browser refreshes and test runs.
  let seed=5647;
  function pick(n){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(seed/4294967296*n);
  }
  const day=n=>new Date(Date.UTC(2026,10,2+n)).toISOString().slice(0,10);
  const orders=[],lines=[],refunds=[],wallet=[];
  function record(id,kind,value,posted){
    wallet.push(['T'+(501000+wallet.length),id,kind,value,posted]);
  }
  for(let n=0;n<1120;n++){
    const id='DH'+(18001+n);
    const delta=n<500?pick(7):n<1080?7+pick(7):n<1100?-1:14;
    const live=n<240||n>=500&&n<820||n>=1080&&pick(2)===0;
    const sale=live&&delta>=7;
    const state=n%19===0?'cancelled':n%43===0?'in_transit':'delivered';
    orders.push([id,day(delta-1-pick(4)),state==='delivered'?day(delta):null,live?'LIVE':'SHOP',state]);
    const size=1+pick(3);
    let gross=0;
    for(let i=1;i<=size;i++){
      const sku=1+pick(14);
      const price=(49+sku*10)*1000;
      const qty=1+Number(pick(5)===0);
      const discount=(sale?22:0)*1000+pick(4)*2000;
      lines.push([id,i,'SKU'+String(sku).padStart(2,'0'),price,qty,discount]);
      gross+=price*qty-discount;
    }
    if(state!=='delivered')continue;
    const open=n%31===0;
    const payout=open?null:day(delta+8+pick(3));
    record(id,'merchandise',gross,payout);
    // Equal but opposite discrepancies in two unrelated orders.
    const adjustment=n===531?7000:n===883?-7000:0;
    record(id,'commission',-gross*8/100+adjustment,payout);
    if(pick(100)<(sale?58:9)){
      const value=pick(4)===0?Math.round(gross/2):gross;
      const parts=pick(4)===0?2:1;
      for(let j=0;j<parts;j++){
        const amount=value/parts;
        const age=pick(10);
        const state=pick(10)===0?'review':'approved';
        refunds.push(['R'+(67201+refunds.length),id,day(delta+age),state,amount]);
        if(age<7&&state==='approved')record(id,'refund',-amount,payout);
      }
    }
  }
  const tables=[
    {name:'orders',rows:orders,columns:['order_id','placed_on','delivered_on','channel','status'],
      description:'Mỗi đơn một dòng, khóa order_id. placed_on là ngày tạo, delivered_on là ngày giao thành công theo giờ Việt Nam. Kênh channel gồm LIVE (phát trực tiếp) và SHOP (gian hàng). status gồm delivered, in_transit, cancelled. Đơn đang giao và hủy thiếu ngày giao.'},
    {name:'lines',rows:lines,columns:['order_id','line_no','sku','unit_vnd','qty','discount_vnd'],
      description:'Một dòng sản phẩm, khóa (order_id, line_no). Cùng mã sản phẩm sku có thể có nhiều dòng. unit_vnd là giá niêm yết mỗi sản phẩm, qty là số lượng, discount_vnd là tổng tiền cửa hàng giảm cho cả dòng. Bao gồm cả đơn hủy.'},
    {name:'refunds',rows:refunds,columns:['refund_id','order_id','event_on','decision','amount_vnd'],
      description:'Mỗi yêu cầu hoàn có refund_id riêng. Một đơn có thể được hoàn nhiều phần. amount_vnd là số tiền dương sau giảm giá. event_on là ngày duyệt nếu decision là approved, hoặc ngày tiếp nhận nếu đang review. Một số đơn không phát sinh yêu cầu.'},
    {name:'wallet',rows:wallet,columns:['entry_id','order_id','kind','signed_vnd','posted_on'],
      description:'Một bút toán cho mỗi entry_id. kind gồm merchandise (tiền hàng), commission (phí), refund (hoàn). signed_vnd có dấu theo chiều vào hoặc ra khỏi ví. posted_on là ngày ghi ví, NULL khi chờ. Các bút toán của một đơn được ghi cùng lúc.'}
  ];
  const num=(id,label,placeholder='Số nguyên, không tách hàng nghìn')=>({id,label,type:'number',placeholder});
  const memo=(id,label,placeholder)=>({id,label,type:'textarea',placeholder});
  const checks=(v,list)=>list.map(([field,expected,title,hint,explain])=>{
    const raw=String(v[field]??'').trim();
    const pass=typeof expected==='number'?/^[+-]?\d+(?:\.0+)?$/.test(raw)&&Number(raw)===expected:raw.toUpperCase()===expected.toUpperCase();
    return {pass,field,title,feedback:pass?explain:hint};
  });
  const job={
    role:'Data Analyst',title:'Giải mã tăng trưởng sau phiên live',minutes:110,
    summary:'Đối soát hai tuần bán hàng, tư vấn ngân sách phát trực tiếp và truy tìm sai lệch trong ví nhà bán hàng.',
    tables,stages:[
      {
        title:'Kiểm tra doanh số',sender:'Nhi · Giám đốc thương mại',
        message:'08:30 · 26/11/2026. Đội LIVE xin tăng ngân sách 20% vì bảng điều hành báo doanh số toàn cửa hàng tăng gần 19%. Trước cuộc họp, em kiểm tra giúp chị số này tính theo giá nào, sau ưu đãi còn bao nhiêu và nên sửa nhãn báo cáo ra sao.',
        docs:[
          {title:'Ảnh chụp số liệu · Nhà Mơ',body:'Bảng “Doanh số” ghi W1 là 134.773.000 đ và W2 là 159.894.000 đ. Kho xác nhận đã giao lần lượt 462 và 537 đơn. Cần tái tạo hai dòng của bảng, đối chiếu với kho và kiểm tra chênh lệch so với giá sau ưu đãi.'},
          {title:'Định nghĩa báo cáo tuần',body:'W1 gồm ngày 02–08/11 và W2 gồm 09–15/11/2026, tính cả hai đầu theo ngày giao tại Việt Nam. Chỉ tính đơn delivered. Doanh số sau ưu đãi bằng tiền hàng theo giá niêm yết trừ giảm giá của cửa hàng, trước hoàn và phí. Các số tiền dùng đồng Việt Nam.'},
          {title:'Yêu cầu bàn giao',body:'Gửi bảng mỗi tuần một dòng, gồm số đơn duy nhất, tiền niêm yết, giảm giá và doanh số sau ưu đãi. Trong tin gửi Nhi, so sánh hai tỷ lệ tăng trưởng và nêu giới hạn của kết luận. Truy vấn khởi đầu chỉ kiểm đếm đơn theo ngày.'}
        ],
        contacts:[
          {name:'Duy · Kỹ sư BI',question:'Đơn nhiều sản phẩm có thể trùng mã SKU không?',answer:'Hai dòng cùng mã nhưng khác line_no vẫn có thể là hai lượt mua hợp lệ. Hãy kiểm tra mức chi tiết của phép nối trước khi đếm.'},
          {name:'Vy · Vận hành',question:'Vì sao có đơn tạo từ tháng 10?',answer:'Xuất kho theo ngày giao. Gói dữ liệu còn có đơn giao trước và sau kỳ để kiểm tra bộ lọc thời gian.'}
        ],
        starter:"SELECT delivered_on, COUNT(*) AS orders\nFROM orders\nWHERE status='delivered'\n  AND delivered_on BETWEEN '2026-11-02' AND '2026-11-15'\nGROUP BY delivered_on ORDER BY delivered_on",
        fields:[num('w2orders','W2 · Số đơn đã giao','Số đơn duy nhất'),num('w1sales','W1 · Doanh số sau ưu đãi (đ)'),num('w2sales','W2 · Doanh số sau ưu đãi (đ)'),num('discount','W2 · Tổng giảm giá của cửa hàng (đ)'),memo('auditNote','Tin đính chính gửi Nhi','Đối chiếu kho, hai mức tăng trưởng, đề xuất đổi nhãn và điều còn bỏ ngỏ.')],
        check(v){return checks(v,[
          ['w2orders',537,'Đối chiếu kho','Kiểm tra ngày giao và số đơn duy nhất sau khi nối dòng sản phẩm.','Số đơn giao khớp nguồn kho độc lập.'],
          ['w1sales',132069000,'Mốc so sánh','Cố định W1 theo ngày giao, nhân đơn giá với số lượng trước khi trừ giảm giá cả dòng.','Đã trừ đúng ưu đãi của tuần gốc.'],
          ['w2sales',143748000,'Doanh số W2','Kiểm tra cận ngày 09 và 15. Giai đoạn này chưa trừ tiền hoàn và phí.','Chỉ tiêu dùng cùng định nghĩa với W1.'],
          ['discount',16146000,'Kiểm tra chênh lệch','Đối chiếu chênh giữa giá niêm yết và số sau ưu đãi với SUM(discount_vnd).','Chênh lệch được giải thích bằng tổng giảm giá.']
        ])},
        sample:'Chị Nhi, bảng của đội bán hàng dùng giá niêm yết nên tăng 18,64%. Chốt theo ngày giao, W1 có 462 đơn, W2 có 537 đơn, khớp sổ kho. Sau giảm giá của cửa hàng, hai tuần đạt 132.069.000 và 143.748.000 đ, tăng 8,84%. Riêng W2 có 16.146.000 đ giảm giá. Em đề nghị đổi nhãn hiện tại thành “Giá niêm yết hàng giao thành công”, thêm chỉ tiêu sau giảm và chờ đối chiếu hoàn trước khi chốt ngân sách.',
        challenge:'Nếu cửa hàng tăng số lượng sản phẩm trong mỗi đơn, truy vấn của bạn có làm tăng nhầm số đơn và trừ ưu đãi hai lần không?'
      },
      {
        title:'Đánh giá kênh LIVE',sender:'An · Trưởng nhóm tăng trưởng',
        message:'10:15 · Anh vừa nhận báo cáo hoàn tiền. Khách có bảy ngày để phản hồi trong chương trình này. Hãy so sánh công bằng hai tuần sau hoàn D7, chỉ ra kênh đóng góp nhiều nhất vào phần giảm và đề xuất có tăng ngân sách LIVE không.',
        docs:[
          {title:'Quy ước hoàn D7',body:'Giữ nhóm đơn theo tuần giao như chặng trước. Trừ các khoản approved từ ngày giao đến hết ngày thứ sáu sau giao, tức 0 ≤ tuổi hoàn < 7 ngày. Ví dụ giao 09/11 thì nhận hoàn 09–15/11. Cộng mọi khoản hợp lệ theo đơn. Đơn không hoàn vẫn có mặt.'},
          {title:'Quyết định ngân sách',body:'Chỉ tăng nếu doanh số sau hoàn D7 của LIVE tăng so với W1 và tỷ trọng tiền hoàn W2 không vượt 15%. Nếu không, giữ ngân sách và điều tra. Tỷ trọng tiền hoàn là tiền hoàn D7 chia doanh số sau ưu đãi trước hoàn. Chưa có giá vốn hoặc chi phí quảng cáo.'},
          {title:'Bảng phân tích cần gửi',body:'Tạo bốn dòng theo tuần và kênh, có số đơn, doanh số trước hoàn, tiền hoàn D7, số sau hoàn và tỷ trọng tiền hoàn. Giải thích thay đổi số đơn, số tiền trên đơn và phần đóng góp vào mức giảm. Nêu dữ liệu cần xin để kiểm tra nguyên nhân.'}
        ],
        contacts:[
          {name:'Chi · Chăm sóc khách hàng',question:'Hai khoản bằng nhau có phải ghi trùng?',answer:'Có khách trả nhiều kiện nên được duyệt nhiều lần bằng nhau. Kiểm tra mã refund_id, không loại theo số tiền.'},
          {name:'Nhi · Giám đốc thương mại',question:'Có thể kết luận ưu đãi khiến khách hoàn nhiều hơn không?',answer:'Chưa có nhóm đối chứng. Cần xem cả sản phẩm và tệp khách. Tách điều quan sát được khỏi giả thuyết khi báo cáo.'}
        ],
        starter:"SELECT o.order_id, o.delivered_on, r.event_on, r.decision,\n       julianday(r.event_on)-julianday(o.delivered_on) AS age_days, r.amount_vnd\nFROM orders o JOIN refunds r USING(order_id)\nORDER BY o.order_id, r.event_on LIMIT 30",
        fields:[num('w1net','W1 · Toàn cửa hàng sau hoàn D7 (đ)'),num('w2net','W2 · Toàn cửa hàng sau hoàn D7 (đ)'),
          {id:'mainChannel',label:'Kênh đóng góp nhiều nhất vào mức giảm tuyệt đối',type:'select',options:['SHOP','LIVE','Hai kênh bằng nhau']},
          num('liveDelta','LIVE · Sau hoàn W2 trừ W1 (đ)','Giữ nguyên dấu của chênh lệch'),
          {id:'advice',label:'Phê duyệt theo quy tắc ngân sách',type:'select',options:['Tăng ngân sách 20%','Giữ ngân sách và điều tra','Cắt toàn bộ kênh LIVE']},
          memo('growthMemo','Ghi chú họp tăng trưởng','Nêu kênh, mức đóng góp, tỷ trọng hoàn, kết luận và cách kiểm chứng giả thuyết.')],
        check(v){return checks(v,[
          ['w1net',122297500,'Tuần cơ sở','Gom dòng hàng và khoản hoàn riêng theo đơn rồi dùng LEFT JOIN.','Đã giữ đủ cả đơn không hoàn.'],
          ['w2net',118673750,'Cửa sổ đồng nhất','Theo ngày giao của đơn, không cắt hoàn ngày 15/11. Bỏ review và hoàn từ ngày +7.','Đã đối chiếu cùng cửa sổ cho cả hai tuần.'],
          ['mainChannel','LIVE','Phân rã thay đổi','Đối chiếu thay đổi sau hoàn bằng đồng cho từng kênh, không chỉ tỷ lệ.','Hai phần thay đổi theo kênh cộng lại bằng thay đổi toàn cửa hàng.'],
          ['liveDelta',-3289250,'Tác động LIVE','Lấy số sau hoàn của LIVE ở tuần sau trừ tuần đầu. Đừng bỏ dấu âm.','Số đơn tăng nhưng tiền trên mỗi đơn giảm.'],
          ['advice','Giữ ngân sách và điều tra','Điều kiện tăng chi','Đối chiếu đồng thời tăng trưởng LIVE và trần tỷ trọng tiền hoàn.','Cần điều tra trước khi giải ngân thêm.']
        ])},
        sample:'Chị Nhi, em đề nghị giữ ngân sách. Sau hoàn D7, tổng giảm 3.623.750 đ, từ 122.297.500 còn 118.673.750 đ. LIVE giảm 3.289.250 đ, chiếm 90,77% mức giảm, dù số đơn tăng từ 222 lên 296. Tỷ trọng tiền hoàn LIVE tăng từ 10,09% lên 30,55%. SHOP giảm 334.500 đ. Chưa đủ cơ sở quy nguyên nhân cho voucher vì cơ cấu SKU và tệp khách có thể thay đổi. Trước 16h, nhờ CS gửi lý do hoàn theo SKU, đội tăng trưởng thiết kế nhóm đối chứng cùng kỳ và bổ sung giá vốn trước khi đánh giá lợi nhuận.',
        challenge:'Nếu W2 bán nhiều SKU giá thấp hơn, bạn sẽ thiết kế bảng so sánh nào để phân biệt tác động cơ cấu và mức hoàn trên cùng SKU?'
      },
      {
        title:'Đối soát ví sàn',sender:'Hà · Kế toán đối soát',
        message:'14:00 · Báo cáo quyết toán đầu tiên vừa về. Tổng ví trông có vẻ khớp. Chị cần biết có thể đóng toàn bộ W2 chưa. Kiểm tra đến từng đơn và gửi danh sách ngoại lệ để chị chuyển cho vận hành sàn.',
        docs:[
          {title:'Phụ lục phí của sàn mô phỏng',body:'Chỉ lấy đơn delivered giao 09–15/11/2026. Kỳ đầu tiên trả toàn bộ tiền sau ưu đãi, trừ phí cố định 8% trên tiền sau ưu đãi trước hoàn, rồi trừ hoàn D7 như chặng hai. Phí không được hoàn lại. Hoàn muộn thuộc kỳ khác. Bộ số liệu này không có phí vận chuyển, thuế hay điều chỉnh khác.'},
          {title:'Sổ ví đến hết 25/11',body:'Chỉ cộng signed_vnd khi posted_on có ngày. Các khoản có dấu sẵn. Không giới hạn ngày ghi ví theo tuần giao. Đơn chưa ghi ví cần theo dõi riêng. Sai lệch = thực ghi trừ kỳ vọng. Bất kỳ khoản lệch khác 0 nào cũng cần xác minh theo đơn, kể cả khi tổng khớp.'},
          {title:'Tệp chuyển vận hành',body:'Một dòng tổng kiểm soát gồm số đơn chờ, số đơn đã ghi, tiền thực ghi, tổng lệch và tổng trị tuyệt đối lệch theo đơn. Thêm từng đơn lệch, số tiền có dấu và thành phần gây lệch. Trong thư nêu phạm vi có thể đóng, đầu mối và thời điểm kiểm tra lại.'}
        ],
        contacts:[
          {name:'Phúc · Vận hành sàn',question:'Ví âm trên một đơn có luôn là sai?',answer:'Với đơn đã hoàn toàn bộ mà vẫn chịu phí thì kỳ đầu có thể ghi âm. So sánh từng cấu phần với phụ lục.'},
          {name:'Hà · Kế toán đối soát',question:'Khi nào kiểm tra lô đang chờ?',answer:'Gửi danh sách sai khác cho Phúc trước 16h hôm nay. Chị sẽ tải sổ tiếp theo vào 09h ngày 27/11 để kiểm tra đơn chờ.'}
        ],
        starter:"SELECT kind, COUNT(*) AS entries, COUNT(posted_on) AS posted,\n       SUM(CASE WHEN posted_on IS NOT NULL THEN signed_vnd END) AS actual\nFROM wallet GROUP BY kind",
        fields:[num('pendingOrders','W2 · Đơn chưa ghi ví','Số đơn duy nhất'),num('walletSum','W2 · Số tiền thực ghi (đ)'),
          {id:'excess',type:'text',label:'Mã đơn ghi cao hơn kỳ vọng',placeholder:'Mã đơn trong orders'},
          {id:'shortfall',type:'text',label:'Mã đơn ghi thấp hơn kỳ vọng',placeholder:'Mã đơn trong orders'},
          num('absGap','Tổng trị tuyệt đối sai lệch trên các đơn đã ghi (đ)'),
          memo('financeMemo','Thư gửi kế toán và vận hành','Đối chiếu số đơn, tổng, từng khoản lệch, cấu phần, phạm vi đóng và hạn xác minh.')],
        check(v){return checks(v,[
          ['pendingOrders',17,'Lô đang chờ','Đếm đơn giao W2 không có bút toán đã ghi. Mỗi đơn có thể có nhiều dòng ví.','Tách riêng lô chờ khỏi danh sách sai lệch.'],
          ['walletSum',104038070,'Số tiền thực ghi','Cộng bút toán đã ghi có dấu ở đúng nhóm đơn, không nhân lên theo số dòng sản phẩm.','Tổng tiền đã ghi khớp sổ ví.'],
          ['excess','DH18532','Khoản ghi cao','Lọc sai lệch dương. Phí ghi âm ít hơn mức dự kiến làm tăng tiền thực nhận.','Phí thực tế bị khấu trừ thấp hơn dự kiến.'],
          ['shortfall','DH18884','Khoản ghi thấp','Lọc sai lệch âm và kiểm tra riêng phần phí.','Phí thực tế bị khấu trừ nhiều hơn dự kiến.'],
          ['absGap',14000,'Quy mô cần xác minh','Lấy trị tuyệt đối từng chênh lệch rồi mới cộng, không lấy trị tuyệt đối của tổng.','Hai khoản bù trừ không xóa nghĩa vụ đối soát từng đơn.']
        ])},
        sample:'Chị Hà, W2 có 520 đơn đã ghi ví, tổng 104.038.070 đ đúng kỳ vọng, còn 17 đơn chờ. Em đề nghị giữ riêng hai đơn có phí sai, đối chiếu tiếp 518 đơn khớp. DH18532 ghi phí −25.640 đ thay vì −32.640 đ, ví cao hơn 7.000 đ. DH18884 ghi −26.120 đ thay vì −19.120 đ, ví thấp hơn 7.000 đ. Hai khoản bù nhau, chưa có cơ sở kết luận mất 14.000 đ. Nhờ vận hành sàn xác minh biểu phí theo hai mã trước 16h. Kế toán kiểm lại 17 đơn khi ví cập nhật ngày 27/11.',
        challenge:'Nếu phí và tiền hoàn sai bằng nhau theo hai chiều ngay trên cùng một đơn, kiểm tra tổng theo đơn có phát hiện được không? Đề xuất thêm phép kiểm soát.'
      }
    ]
  };
  (typeof module==='object'?module.exports:window.LABS).da=job;
})();
