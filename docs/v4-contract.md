Trong roles/da.js, de.js, ds.js dùng IIFE (()=>{...; (typeof module==='object'?module.exports:window.LABS).da=job;})(); (đổi da theo key)
job = {
 role:'Data Analyst', title:'tên dự án ngắn', minutes:120, summary:'1 câu mô tả thách thức',
 tables:[{name:'orders',description:'grain, khóa, bẫy và data dictionary',columns:['id','amount'],rows:[[1,500],...] }], // tên cột & bảng SQL hợp lệ, chỉ chữ số Latin và _, row kiểu number/string/null. Tối đa 6000 dòng tổng, tránh truy vấn đệ quy. SQL worker chỉ nhận SELECT hoặc WITH một truy vấn, số liệu thực hành SQLite
 stages:[{ title:'ngắn', sender:'Lan · CFO', message:'tin giao việc, yêu cầu sản phẩm, thay đổi mới, bối cảnh', docs:[{title:'...',body:'tài liệu nghiệp vụ, điều kiện ...'}], contacts:[{name:'...', question:'...',answer:'...'}], starter:'SELECT ...', 
 fields:[{id:'x',label:'...',type:'number'|'select'|'textarea'|'text',options:['x','y'],placeholder:'...'}], // 3-6 mục/chặng, đúng 1 textarea cuối cho đầu ra chuyên sâu, id duy nhất toàn dự án
 check(values){return [{pass:boolean,title:'...',feedback:'hướng sửa cụ thể hoặc giải thích',field:'x'}]}, // kiểm tra các đáp án cấu trúc, không chấm tự luận, không chấm theo từ khoá
 sample:'đầu ra tham khảo chuyên môn sau khi nộp',
 challenge:'câu phản biện dành cho phần viết',
 }], // đúng 3 chặng, bắt buộc người học chạy và đính kèm một truy vấn có kết quả mỗi chặng, giải thích lý do (tôi làm phần đó). Dữ liệu cùng truy cập từ đầu, docs và contacts mở theo chặng
}
tests/da.json dạng MẢNG [{query:'SELECT ...',values:{x:'500',memo:'ghi chú ...'}}, ...] mỗi phần tử đúng chặng tương ứng. Giá trị inputs trả về string. query phải có kết quả chứng minh, thực thi <6s sql.js. Tất cả user-facing text tiếng Việt có dấu. Không chứa HTML. Chạy test kiểm tra dữ liệu, ghi dẫn nguồn vào docs riêng.
