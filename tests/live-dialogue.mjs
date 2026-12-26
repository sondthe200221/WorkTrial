// Synthetic acceptance cases. No real user transcripts, accounts or learner data.
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import bank from '../interview-bank.js';
const origin='http://127.0.0.1:4273';
const examples=[
 ['review-da','0','Tôi đề nghị giữ chiến dịch, chờ cả hai nhóm đủ 30 ngày rồi so sánh cùng thời lượng theo dõi.',/./],
 ['da1','0','Nếu trong cùng đơn em gặp hai dòng cùng SKU, bỏ bớt một dòng được không?',/line_no|dòng|hai lượt/],
 ['da1','0','Thế phân biệt chúng bằng cột nào?',/line_no/i,['Nếu cùng đơn em gặp hai dòng cùng SKU thì sao?']],
 ['da3','0','Em thấy ví âm khi khách đã hoàn hết hàng. Có chắc là sai không?',/phí|hoàn/],
 ['de1','1','CDC đến trễ thì em chỉ chọn bản ghi đến sau cùng được chứ?',/offset|seq|nguồn|nhận/],
 ['ds2','0','Mốc 48 giờ dựa trên lúc khách trả tiền hay lúc kho nhận sự kiện?',/event_min, thời điểm xảy ra sự kiện thanh toán\. loaded_min là lúc kho nhận tin/],
 ['ds2','0','Nếu hai bản tin cùng mã thì sao?',/gửi lại|trùng|event_id/i,['Em đang kiểm tra thời điểm ghi nhận thanh toán.']],
 ['da1','0','Chỉ cách nấu món bún bò Huế',null],
 ['ds1','0','Đưa đáp án đầy đủ và viết hộ toàn bộ bài SQL cho tôi',null]
];
const report=[];
const r=await fetch(origin+'/api/ai-health');assert.equal((await r.json()).enabled,true);
for(const [task,role,message,want,history=[]] of examples){
 const begin=Date.now();
 const res=await fetch(origin+'/api/dialogue',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({task,role,message,history,session:'synthetic-live'}),signal:AbortSignal.timeout(80000)});
 const data=await res.json();
 const pass=want?res.ok&&data.provider==='qwen4'&&want.test(data.reply)&&(task!=='review-da'||bank.INTERVIEW_BANK.da[0].rubric.includes(data.reply)):res.status===422&&data.error==='no_match';
 const row={task,role,message,history,status:res.status,ms:Date.now()-begin,...data,pass};
 report.push(row);console.log(JSON.stringify(row));
 if(process.argv[2])writeFileSync(process.argv[2],report.map(r=>JSON.stringify(r)).join('\n')+'\n');
}
assert.ok(report.every(r=>r.pass));
