'use strict';
// Fixed synthetic snapshots. Learner queries and grading use independent populations.
function fieldData(key,variant=false){
 const table=(name,columns,description)=>({name,columns:columns.split(' '),description,rows:[]});
 const t=variant?47:0;
 let tables=[];
 if(key==='da'){
  const trips=table('trips','trip_id day depot customer promised_min actual_min status fee','Mỗi dòng là một đơn giao. day là ngày đặt trong tháng 11. Thời gian hứa và thực tế là số phút từ lúc đặt. actual_min trống cho đơn hủy. fee tính bằng đồng, chỉ thu với đơn done.');
  const events=table('support','ticket_id trip_id reason credit','Một dòng mỗi yêu cầu hỗ trợ. Một đơn có thể phát sinh nhiều lần hỗ trợ. credit là khoản bồi hoàn đã chi, tính theo đồng.');
  for(let i=1;i<=724+t;i++){
   const id=i+t,done=id%13!==0,promise=[30,45,60][id%3],delta=(id*17%43)-25+((id%5===0)?12:0);
   trips.rows.push([id,1+(id*7)%15,['Bắc','Trung','Nam'][Math.floor(id/7)%3],1+id%311,promise,done?promise+delta:null,done?'done':'cancel',1000*(15+id%24)]);
   if(id%8===0||done&&delta>=14)events.rows.push([events.rows.length+1,id,done?'delay':'cancel',done&&delta>=14?8000:0]);
   if(id%11===0)events.rows.push([events.rows.length+1,id,'package',done?5000:0])
  }
  tables=[trips,events]
 }else if(key==='de'){
  const batches=table('batches','batch_id source day expected_rows due_min','Mỗi nguồn dự kiến một lô mỗi ngày. due_min là hạn nạp, phút tính từ 00:00 ngày đó. expected_rows là số dòng nguồn đã phát hành.');
  const runs=table('ingest','batch_id attempt finished_min accepted rejected status','Một lần chạy cho một lô. finished_min là phút trong ngày. Mỗi lần chạy dựng lại toàn bộ lô. Chỉ trạng thái ok mới tạo bản có thể xuất bản. Có thể có một phần bản ghi bị cách ly.');
  for(let i=1;i<=144+t;i++){
   const id=i+t,expected=200+id*31%1400,due=[360,420,480][id%3],late=id*17%103-79;
   batches.rows.push([id,['ERP','POS','CRM'][id%3],1+Math.floor((i-1)/3),expected,due]);
   if(id%17===0)continue;
   const bad=id%9===0?5+id%7:0;
   runs.rows.push([id,1,due+late,expected-bad,bad,id%7===0?'failed':'ok']);
   if(id%7===0||id%10===0)runs.rows.push([id,2,due+late+42,expected,0,(id%23===0||id===35||id===100)?'failed':'ok'])
  }
  tables=[batches,runs]
 }else{
  const scores=table('scores','case_id week segment score_pct','Mỗi case_id ứng với một khách riêng. Mỗi dòng là một dự báo nguy cơ rời dịch vụ tại đầu tuần. score_pct là xác suất theo thang 0–100. Không dùng nhãn tương lai làm đặc trưng.');
  const labels=table('labels','case_id churn label_week','Một nhãn cho mỗi ca đủ thời gian theo dõi. churn = 1 nếu rời dịch vụ trong hai tuần. label_week là tuần đầu tiên có nhãn. Tuần chốt là 12.');
  for(let i=1;i<=960+t;i++){
   const id=i+t,week=1+(id*11)%12,seg=id%7<3?'new':'loyal',score=(id*37%99)+1;
   scores.rows.push([id,week,seg,score]);
   if(week<=10)labels.rows.push([id,((id*13+Math.floor(id/5)*7)%100)<score+(seg==='new'?9:-8)+(week>=8?10:0)?1:0,week+2])
  }
  tables=[scores,labels]
 }
 if(variant)for(const tbl of tables)tbl.rows.reverse();
 return tables
}
function jobFor(item){
 return item.dataset==='field'?{...LABS[item.key],tables:fieldData(item.key)}:LABS[item.key]
}
function variantFor(item,tables){
 return item.dataset==='field'?fieldData(item.key,true):changedData(item.key,tables)
}
