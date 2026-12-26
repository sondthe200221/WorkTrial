// All orders are fictional. Minutes from midnight, same business day, local time.
(function (root) {
  'use strict';
  const time = m => m == null ? '—' : [Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':');
  const status = {road:'Đang giao', wait:'Chờ lấy', done:'Đã giao', cancel:'Đã hủy', refund:'Đã hoàn'};
  const data = [
    [101,750,'road',null,false,'cod'], [102,705,'done',766,false,'paid'],
    [103,870,'road',null,false,'paid'], [104,690,'cancel',null,false,'cod'],
    [105,785,'wait',null,true,'paid'], [106,840,'road',null,false,'cod'],
    [107,735,'done',735,true,'cod'], [108,660,'refund',null,false,'paid'],
    [109,795,'road',null,false,'paid'], [110,810,'done',780,false,'closed'],
    [111,720,'wait',null,false,'cod'], [112,735,'done',790,false,'cod']
  ];
  const tasks = [
    {title:'Đơn nào cần gọi ngay?',short:'Tìm đơn trễ', file:'don-hang', now:840, by:'lead',
      brief:'Em lọc giúp chị các đơn giao trễ để chiều nay đội chăm sóc khách hàng gọi nhé.',
      action:'Chọn các đơn cần chuyển cho đội chăm sóc khách hàng.', outcome:'Danh sách gọi', miss:'Một khách còn chờ đơn quá hẹn có thể không được hỗ trợ.'},
    {title:'Khách nào chưa được gọi?',short:'Tránh gọi trùng', file:'nhat-ky-goi', now:840, by:'care',
      brief:'Bên mình vừa ghép nhật ký liên hệ vào bảng. Em rà lại danh sách đơn giao trễ trước khi gọi nhé.',
      action:'Bàn giao danh sách gọi sau khi đối chiếu nhật ký.', outcome:'Hàng đợi gọi mới', miss:'Một đơn trễ chưa được liên hệ sẽ bị bỏ qua.'},
    {title:'Đơn nào đã giao muộn?',short:'Báo cáo giao muộn', file:'giao-thanh-cong', now:840, by:'ops',
      brief:'Mình cần số liệu trễ để đánh giá các đơn giao thành công. Em gửi những đơn làm giảm tỷ lệ đúng hẹn nhé.',
      action:'Chọn bằng chứng cho báo cáo giao muộn.', outcome:'Báo cáo vận hành', miss:'Báo cáo sẽ thiếu một lần giao muộn và đánh giá quá cao hiệu suất.'},
    {title:'Tiền thu hộ nào còn treo?',short:'Đối soát thu hộ', file:'doi-soat', now:840, by:'lead',
      brief:'Chị cần nhắc đối tác chuyển tiền thu hộ. Em xem có những đơn nào cần đối soát nhé.',
      action:'Chọn đơn cần nhắc đối tác chuyển tiền thu hộ.', outcome:'Phiếu đối soát', miss:'Đội đối soát có thể quên theo dõi khoản thu hộ đã phát sinh.'},
    {title:'Chỉ còn hai lượt gọi',short:'Ưu tiên cuối ca', file:'ca-chieu', now:960, by:'care',
      brief:'Đây là lô đơn mới lúc 16 giờ. Trước khi hết ca bên mình chỉ kịp gọi hai khách. Em chọn giúp nhé.',
      action:'Chọn hai đơn cần ưu tiên trên dữ liệu ca mới.', outcome:'Hai lượt gọi cuối', miss:'Khách chờ lâu hơn có thể mất lượt hỗ trợ cuối ca.'}
  ];
  function orders(task) {
    const source = task === 5 ? [
      [201,825,'road',null,true,'cod'], [202,905,'road',null,false,'paid'],
      [203,730,'done',845,false,'cod'], [204,855,'wait',null,false,'paid'],
      [205,960,'road',null,false,'cod'], [206,840,'road',null,false,'cod'],
      [207,735,'cancel',null,false,'paid'], [208,885,'wait',null,false,'cod'],
      [209,770,'refund',null,false,'paid'], [210,985,'road',null,false,'paid'],
      [211,810,'wait',null,true,'cod'], [212,820,'done',800,false,'closed']
    ] : data;
    return source.map(([num,due,state,done,called,pay])=>({id:'DH'+num,due,state,done,called,pay}));
  }
  const payLabels = {cod:'COD · Chưa chuyển', paid:'Trả trước', closed:'COD · Đã chuyển'};
  function reason(task,r,all) {
    if (task===3) {
      if (r.state!=='done') return 'Chưa có lần giao thành công. Tính đơn này sẽ sai mẫu báo cáo.';
      if (r.done<=r.due) return 'Giao lúc '+time(r.done)+', kịp hẹn '+time(r.due)+'. Ghi trễ sẽ làm giảm sai tỷ lệ đúng hẹn.';
      return '';
    }
    if (task===4) {
      if (r.pay==='paid') return 'Đơn trả trước. Đối tác không thu hộ, gửi nhắc sẽ sai đối tượng.';
      if (r.state!=='done') return 'Chưa giao thành công nên chưa phát sinh khoản phải chuyển.';
      if (r.pay==='closed') return 'Đối tác đã chuyển tiền. Gửi lại sẽ gây đối soát trùng.';
      return '';
    }
    if (r.state==='done') return 'Đã nhận lúc '+time(r.done)+'. Gọi để hỏi về đơn đang chờ sẽ gây phiền.';
    if (r.state==='refund'||r.state==='cancel') return status[r.state]+'. Đưa vào hàng đợi sẽ làm phát sinh cuộc gọi sai mục đích.';
    if (r.due>=tasks[task-1].now) return 'Hẹn '+time(r.due)+', chưa quá hạn lúc '+time(tasks[task-1].now)+'. Cuộc gọi sẽ quá sớm.';
    if (task!==1 && r.called) return 'Đã liên hệ trong ngày. Khách sẽ có nguy cơ bị gọi trùng.';
    if (task===5 && all.filter(x=>x.due<r.due && ['wait','road'].includes(x.state) && !x.called).length>=2) return 'Có ít nhất hai khách chưa được gọi đã chờ lâu hơn.';
    return '';
  }
  function grade(task,selected) {
    if (!Number.isInteger(task)||!tasks[task-1]) throw new RangeError('task');
    const all=orders(task), chosen=new Set(selected);
    if ([...chosen].some(id=>!all.some(r=>r.id===id))) throw new RangeError('unknown_id');
    const correct=[], extra=[], missing=[];
    for (const r of all) {
      const error=reason(task,r,all);
      if (chosen.has(r.id)) {
        if (error) extra.push({id:r.id,reason:error});
        else correct.push(r.id);
      } else if (!error) {
        const fact=task===3?'Giao '+time(r.done)+' sau hạn '+time(r.due):task===4?'Đã giao, COD chưa chuyển':'Hẹn '+time(r.due)+', '+status[r.state].toLowerCase()+(task===1?'':', chưa gọi');
        missing.push({id:r.id,reason:fact+'. '+tasks[task-1].miss});
      }
    }
    const n=correct.length, fp=extra.length, fn=missing.length;
    return {correct,extra,missing,f1:2*n/(2*n+fp+fn),pass:!(fp+fn)};
  }
  const shared = {
    lead:[
      ['Gọi cho ai, có tính khách đã nhận hàng?','Mình tìm người còn đang chờ hàng để chủ động hỗ trợ. Đơn đã nhận, kể cả giao muộn, để riêng cho báo cáo.', 'cam duoc buu kien|nhan duoc hang|muc dich|lam gi|dung de|dung vao|da nhan|da giao|giao roi|goi ai|doi tuong|cho ai|muc tieu|can gi|nhan roi|nhu cau|ly do'],
      ['Em cần bàn giao những gì?', 'Em đánh dấu từng mã đơn trong bảng rồi bấm gửi. Có thể tải danh sách đã chọn về dạng CSV.', 'ban giao|nop|gui|file|dinh dang|csv|danh sach|lam sao|cach lam|bao nhieu cot']
    ],
    ops:[
      ['Trễ tính từ thời điểm nào?', 'Chốt lúc 14:00 hôm nay. Giờ hẹn phải sớm hơn 14:00. Đúng 14:00 vẫn chưa trễ.', 'tre|gio|han|qua han|da qua han|thoi diem|khi nao|thoi gian|tinh tu|moc|luc nao|muon'],
      ['Những trạng thái nào còn chờ hàng?', 'Chỉ “Chờ lấy” và “Đang giao” là còn chờ. Đã hủy, đã hoàn hay đã giao thì không nằm trong nhóm này.', 'trang thai|da giao|huy|hoan|cho lay|dang giao|cho hang|da nhan|loai nao|don nao']
    ],
    care:[
      ['Khách nhận trễ rồi có gọi không?', 'Đợt này chỉ hỗ trợ người chưa nhận được hàng. Giao muộn nhưng khách đã nhận rồi thì bỏ qua.', 'nhan|da giao|giao roi|doi tuong|goi ai|giao muon|giao tre|cho hang'],
      ['Đã có nhật ký gọi chưa?', 'Bước này cần toàn bộ đơn còn chờ quá hẹn. Bên mình sẽ ghép nhật ký ở bước tiếp theo.', 'goi|nhat ky|lien he|trung|truoc do|danh sach|xu ly']
    ]
  };
  const custom = {
    2:{care:[
      ['Đã liên hệ hôm nay thì sao?', 'Đã gọi hôm nay thì loại khỏi lượt này. Mỗi dòng ở đây ứng với một khách khác nhau.', 'lien he|goi|trung|nhat ky|hom nay|khach cu'],
      ['Giữ điều kiện nào của lượt trước?', 'Vẫn chỉ lấy đơn đang chờ, đã quá giờ hẹn lúc 14:00. Đơn đã giao, hủy hoặc hoàn đều bỏ qua.', 'dieu kien|giu|truoc|tre|trang thai|da giao|huy|hoan']
    ]},
    3:{lead:[['Báo cáo dùng để đo gì?', 'Đo đúng hẹn trên các đơn đã giao thành công. Chỉ gửi các trường hợp giao muộn.', 'do gi|bao cao|muc dich|dung|tieu chi|yeu cau|muc tieu|danh sach'],shared.lead[1]],
      ops:[['So giờ nào với giờ nào?', 'So giờ giao thực tế với giờ hẹn của chính đơn đó. Chỉ tính muộn khi giao sau giờ hẹn.', 'so|gio|tinh|muon|tre|han|thoi gian|dung phut da hua|dung hen|dung luc hen|dung phut hen'],['Có tính đơn đang giao không?', 'Không. Chỉ xét trạng thái “Đã giao”, kể cả khi các đơn chưa giao đã quá hạn.', 'dang|cho|trang thai|huy|hoan|chua giao|loai']],
      care:[['Lịch sử gọi có ảnh hưởng không?', 'Không, lần này chỉ xét kết quả giao hàng.', 'goi|lien he|trung|lich su'],['Đã nhận hàng còn tính không?', 'Có, chỉ các đơn đã nhận mới đo được thời điểm giao thực tế.', 'nhan|giao|trang thai']]},
    4:{lead:[['COD nghĩa là gì?', 'COD nghĩa là đơn vị giao hàng thu tiền hộ khi giao thành công. Chỉ theo dõi khoản họ chưa chuyển lại.', 'cod|thu ho|la gi|muc dich|khoan|the nao'],shared.lead[1]],
      ops:[['Khi nào phát sinh khoản thu?', 'Chỉ khi đơn COD đã giao thành công. Đang giao, chờ lấy, hủy hoặc hoàn đều chưa đủ điều kiện trong bài này.', 'giao|khi nao|trang thai|phat sinh|thu ho|huy'],['Đã chuyển tiền thì sao?', 'Bỏ qua “COD · Đã chuyển” và “Trả trước”. Cần kiểm tra các đơn “COD · Chưa chuyển”.', 'chuyen|tra truoc|tien|cod|doi soat']],
      care:[['Có cần gọi khách không?', 'Không. Danh sách này để làm việc với đối tác giao hàng.', 'goi|khach|lien he|doi tac'],['Khách trả trước thì sao?', 'Khoản trả trước không do đơn vị giao hàng thu hộ.', 'tra truoc|thanh toan|tien']]},
    5:{lead:[['Mục tiêu cuối ca là gì?', 'Hỗ trợ hai khách còn chờ quá hẹn lâu nhất mà hôm nay chưa được gọi.', 'muc tieu|muc dich|uu tien|bao nhieu|lam gi|yeu cau'],shared.lead[1]],
      ops:[['Giờ chốt ca này là mấy giờ?', '16:00 cùng ngày. Chỉ xét đơn có giờ hẹn trước 16:00 còn ở trạng thái chờ lấy hoặc đang giao.', 'gio|han|thoi gian|chot|moc|trang thai'],['Đo thời gian chờ thế nào?', 'Lấy 16:00 trừ giờ hẹn. Trong nhóm đủ điều kiện, giờ hẹn càng sớm thì càng ưu tiên.', 'cho|thoi gian cho|do thoi gian cho|cach tinh|uu tien|xep|lau']],
      care:[['Ưu tiên theo tiêu chí nào?', 'Chỉ có hai lượt. Lấy hai đơn còn chờ quá hạn lâu nhất trong nhóm chưa gọi hôm nay.', 'tieu chi|uu tien|xep|dieu kien|bao nhieu|lau|chon'],['Có gọi lại khách cũ không?', 'Đã gọi trong ngày thì bỏ qua dù chờ lâu. Mỗi đơn trong bảng này thuộc một khách riêng.', 'goi|lien he|cu|trung|nhat ky']]}
  };
  function prompts(task,role) {
    const bank=custom[task]?.[role] || shared[role];
    return Array.isArray(bank) && tasks[task-1] ? bank.map(([q,a])=>({q,a})) : [];
  }
  const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]+/g,' ').trim();
  function ask(task,role,message) {
    const options=prompts(task,role), query=norm(message);
    const exact=options.find(p=>norm(p.q)===query);
    if (exact) return exact;
    const bank=custom[task]?.[role] || shared[role];
    let best=null, score=0;
    options.forEach((item,i)=>{
      for(const keyword of bank[i][2].split('|')) {
        if ((' '+query+' ').includes(' '+keyword+' ') && keyword.length>score) {score=keyword.length;best=item;}
      }
    });
    return best;
  }
  const api={time,status,tasks,orders,payLabels,grade,prompts,ask};
  root.WT=api;
  if (typeof module!=='undefined') module.exports=api;
})(globalThis);
