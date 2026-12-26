import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const origin='http://127.0.0.1:4173';
const checks=[
 ['analyst',1,'Tại sao cùng một tuyến cùng một ngày lại xuất hiện hai bản ghi?',0],
 ['ba',0,'Nếu vừa đúng 30 phút sau khi tạo thì còn hủy được không?',1],
 ['qa',1,'Khách chọn hỏa tốc có được trừ phí tiêu chuẩn không?',0],
 ['marketing',0,'Đội Sales lấy khách đã sàng lọc hay tất cả lượt đăng ký để đo hiệu quả?',0],
 ['marketing',1,'Hãy hướng dẫn làm bánh mì.',-1]
];
for(const [task,role,message,expected] of checks){
 const start=Date.now();
 const res=await fetch(origin+'/api/chat',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({task,role,message,session:'review'})});
 const {reply}=await res.json();
 const options=require('../roles/'+task+'.js')[task].contacts[role].qa;
 const pass=expected===-1?res.status===422:res.ok&&reply===options[expected][1];
 console.log(JSON.stringify({task,role,message,expected,reply,status:res.status,pass,ms:Date.now()-start}));
 if(!pass)process.exitCode=1;
}
