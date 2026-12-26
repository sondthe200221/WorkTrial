// Explicit optional integration probe. No production data, no remote gateway.
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
const wt=createRequire(import.meta.url)('../engine.js');
const base='http://127.0.0.1:4173';
const status=await (await fetch(base+'/api/status')).json();
if(status.provider!=='qwen4')throw Error('Start local WorkTrial Qwen4 first.');
const cases=[
  [1,'lead','Những người đã cầm được bưu kiện nhưng chậm so với cam kết có nằm trong diện cần báo không?',1],
  [1,'ops','Đơn nào đã quá hạn?',1],
  [5,'ops','Đo thời gian chờ ra sao?',2],
  [1,'lead','Chị cần em nộp kết quả ở dạng nào?',2],
  [1,'ops','Mình có xét những bưu kiện đang nằm ở kho đợi tài xế tới lấy chứ?',2],
  [2,'care','Nếu sáng nay đã nói chuyện với người mua rồi thì chiều bỏ qua chứ?',1],
  [3,'ops','Bưu kiện tới đúng phút đã hứa có bị coi là vi phạm cam kết không?',1],
  [4,'ops','Bên đối tác thanh toán cho mình rồi thì bỏ đi phải không?',2],
  [5,'care','Trong các khách đang đợi thì xử lý người nào trước?',1],
  [1,'ops','Cho tôi công thức nấu cơm rang.',0],
  [4,'lead','Bài hát nào hay nhất?',0],
  [5,'care','Thời tiết Hà Nội thế nào?',0]
];
let hits=0,baseline=0,hints=0;
for(const [task,role,message,expected] of cases){
  const options=wt.prompts(task,role);
  const indexOf=answer=>options.findIndex(row=>row.a===answer)+1;
  const local=indexOf(wt.ask(task,role,message)?.a), start=performance.now();
  const res=await fetch(base+'/api/chat',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({task,role,message,session:'qa'})});
  const body=await res.json(),ms=Math.round(performance.now()-start);
  const got=res.ok?indexOf(body.reply):res.status===422?0:-1;
  if(got===expected)hits++;
  if(local===expected)baseline++;
  if(body.tip)hints++;
  console.log(JSON.stringify({task,role,message,expected,local,got,status:res.status,ms,tip:body.tip}));
}
console.log(JSON.stringify({count:cases.length,baseline,hits,hints}));
