(() => {
const plan=['Tăng Tìm kiếm, giảm Mạng xã hội','Tăng Mạng xã hội, giảm Tìm kiếm','Giữ nguyên tỷ trọng tuần trước'];
const pause=['Tạm dừng tăng ngân sách, kiểm tra truy vấn và chất lượng khách với Sales','Tăng thêm ngân sách vì lượt đăng ký vẫn cao','Dừng tất cả chiến dịch ngay khi có một khách trùng'];
const money=(id,label)=>({id,label,type:'number',help:'Nhập số nguyên theo đơn vị nghìn đồng. Ví dụ 125 tương ứng 125.000 đ.'});
(typeof module === 'object' ? module.exports : window.CASES).marketing={
 title:'Performance Marketing',subtitle:'Kênh nào nên nhận thêm ngân sách?',minutes:25,
 intro:'Đối chiếu số đăng ký với kết quả của Sales, chia ngân sách và xử lý tín hiệu xấu giữa tuần.',
 sender:'Thảo · Trưởng nhóm tăng trưởng',
 brief:'Bên mạng xã hội vừa báo chi phí đăng ký rất thấp. Trước cuộc họp sáng mai, em kiểm tra giúp chị nên chuyển tiền về kênh nào để có thêm khách phù hợp cho khóa học. Gửi cả phương án nếu chất lượng giảm nhé.',
 sources:[
 {title:'Chi phí quảng cáo',body:'Tuần 12–18/10. Mỗi dòng là một nhóm quảng cáo. Chi phí tính bằng nghìn đồng. Số đăng ký do nền tảng ghi nhận trước khi lọc trùng.',file:'ads.csv',columns:['Mã','Kênh','Chi phí (nghìn đ)','Đăng ký'],rows:[['S01','Tìm kiếm',2400,40],['S02','Tìm kiếm',1200,20],['M01','Mạng xã hội',1800,90],['M02','Mạng xã hội',600,30]]},
 {title:'Kết quả từ Sales',body:'Cùng tuần, dữ liệu đã chốt sau 72 giờ. Ghép theo mã nhóm. Mỗi đăng ký chỉ ở một cột kết quả. Khách đủ chuẩn đã loại trùng, xác nhận nhu cầu và lịch học.',file:'sales.csv',columns:['Mã','Trùng','Không phù hợp','Đủ chuẩn'],rows:[['M02',10,17,3],['S02',1,9,10],['S01',2,18,20],['M01',18,63,9]]},
 {title:'Hạn mức tuần tới',body:'Dùng đủ 6.000 nghìn đồng, phân bổ theo bội số 100. Không kênh nào được tăng quá 25% so với chi phí tuần trước. Mỗi kênh giữ tối thiểu 1.500 để tiếp tục đo. Lập dự báo cơ sở theo chi phí mỗi khách đủ chuẩn tuần trước. Mục tiêu là ít nhất 44 khách trong dự báo này.'},
 {title:'Tin mới sau 72 giờ',body:'Kịch bản giả định sau khi phương án đã chạy. Lô khách đầu kỳ của Tìm kiếm đã đủ thời gian xác minh. Chi phí 1.600 nghìn, 50 đăng ký nhưng chỉ 8 khách đủ chuẩn. Ngưỡng dừng tăng của nhóm là 160 nghìn mỗi khách đủ chuẩn khi chi từ 1.500 nghìn. Chưa có kết quả điều tra nguyên nhân.'}],
 contacts:[{name:'Như',role:'Sales',qa:[['Tính theo lượt điền form hay khách đủ chuẩn?','Chị cần khách đủ chuẩn trong CRM. Đừng trừ số trùng lần hai.'],['Số liệu mới có dùng để lập kế hoạch tuần tới?','Tách riêng nhé. Đó là tình huống để thử cách em phản ứng sau khi chạy.']]},{name:'Thảo',role:'Growth',qa:[['Giả định khi dự báo là gì?','Tạm giữ nguyên chi phí mỗi khách của từng kênh. Khi mở rộng tệp, số thực tế có thể khác.'],['Em có quyền đổi ngân sách thật không?','Chỉ cần nộp kế hoạch cho chị duyệt. Hãy ghi rõ điều kiện dừng tăng.']]}],
 steps:[
 {title:'Đối chiếu hiệu quả',description:'Dùng hai tệp tuần cũ. Tính chi phí trên mỗi khách đủ chuẩn theo từng kênh.',fields:[money('search','Tìm kiếm · chi phí mỗi khách đủ chuẩn'),money('social','Mạng xã hội · chi phí mỗi khách đủ chuẩn'),{id:'move',label:'Đề xuất thay đổi',type:'radio',options:plan}]},
 {title:'Lập kế hoạch tuần',description:'Đối chiếu hạn mức. Không làm tròn từng kênh trước khi cộng.',fields:[money('s','Ngân sách Tìm kiếm'),money('m','Ngân sách Mạng xã hội'),{id:'forecast',type:'number',label:'Số khách đủ chuẩn dự kiến',help:'Tổng hai kênh, làm tròn đến một chữ số thập phân.'},{id:'note',type:'textarea',label:'Tin gửi trưởng nhóm',help:'Giải thích bằng chi phí của hai kênh và nêu một rủi ro khi tăng chi.'}]},
 {title:'Phản ứng sau 72 giờ',description:'Đọc tin mới sau 72 giờ. Tách dữ liệu mới khỏi dự báo ở bước trước.',fields:[money('newcost','Chi phí mới trên mỗi khách đủ chuẩn của Tìm kiếm'),{id:'action',label:'Đề xuất gửi trưởng nhóm',type:'radio',options:pause},{id:'experiment',label:'Đề xuất một thử nghiệm tiếp theo',type:'textarea',help:'Thay đổi gì, giữ cố định gì, theo dõi chỉ số nào và trong bao lâu?'}]}],
 grade(v){
 const a=+v.s,b=+v.m,f=a/120+b/200,ok=a+b===6000&&a>=1500&&b>=1500&&a<=4500&&b<=3000&&a%100===0&&b%100===0;
 const row=(title,pass,points,yes,no)=>({title,pass:!!pass,points,feedback:pass?yes:no});
 return [row('Đối chiếu CRM',+v.search===120&&+v.social===200,20,'30 và 12 khách đủ chuẩn. Chi phí tương ứng 120 và 200 nghìn.','Cộng chi phí và số đủ chuẩn theo kênh trước khi chia. Nếu lấy số form, bạn sẽ ưu tiên nhầm kênh.'),
 row('Hướng phân bổ',v.move===plan[0],10,'Tìm kiếm mang về nhiều khách đủ chuẩn hơn cho cùng mức chi theo dữ liệu cũ.','So chi phí với khách đủ chuẩn. Mạng xã hội có nhiều lượt đăng ký trùng hoặc sai nhu cầu.'),
 row('Giới hạn ngân sách',ok,15,'Tổng chi và giới hạn từng kênh hợp lệ.','Kiểm tra tổng 6.000, bội 100, sàn mỗi kênh 1.500 và trần tăng 25%.'),
 row('Dự báo',ok&&f>=44&&Math.abs(+v.forecast-f)<.051,15,'Ước tính '+f.toFixed(1)+' khách so với 42 tuần trước nếu đơn giá giữ nguyên.',ok?'Phương án hiện cho khoảng '+f.toFixed(1)+' khách. Kiểm tra mục tiêu tối thiểu và tổng hai thương số.':'Cần một phương án hợp lệ trước khi duyệt dự báo.'),
 row('Lập luận gửi nhóm',/120/.test(v.note)&&/200/.test(v.note)&&/rủi ro|có thể|giả định|nếu|chưa chắc|biến động/i.test(v.note),10,'Có nhắc hai đơn giá và điều kiện dự báo. Người duyệt cần đọc lại lập luận.','Ghi hai đơn giá theo nghìn đồng và nêu điều có thể khiến dự báo lệch.'),
 row('Kiểm soát chi',+v.newcost===200&&v.action===pause[0],20,'Chi đã qua 1.500 và đơn giá vượt ngưỡng 160. Tạm giữ mức tăng để kiểm tra.','Dùng 8 khách đã xác minh và kiểm tra đồng thời hai ngưỡng trước khi tăng tiếp.'),
 row('Thiết kế thử nghiệm',/giữ|cố định|cùng /i.test(v.experiment)&&/giờ|ngày|tuần/i.test(v.experiment)&&/đủ chuẩn|CPA|CPQL/i.test(v.experiment)&&v.experiment.trim().length>=55,10,'Đã có dấu hiệu của biến kiểm soát, thời gian và chỉ số. Cần người đọc xét độ hợp lý.','Nêu yếu tố cần đổi, biến giữ cố định, thời gian đo và chi phí khách đủ chuẩn.')]
 }};
})();

