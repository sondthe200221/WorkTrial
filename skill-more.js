'use strict';
// Original simulated snapshots. The role link points to a transferable skill, not the same dataset.
(()=>{
const kinds=['visual','concept','stats','ml','stats','visual','concept','ml'];
const levels=[1,1,2,2,3,2,3,3],stages=[0,0,1,1,2,1,2,2];
function task(key,n,title,skill,brief,columns,rows,question,value,tolerance,decision,correct,choices,hints,solution,why){
 const level=levels[n-1];
 window.SKILL_TASKS.push({key,id:'ma-'+key+'-'+n,type:kinds[n-1],stage:stages[n-1],level,minutes:[0,6,9,13][level],title,skill,brief,
  columns,rows,question,value,tolerance,decision,correct,options:choices.map(c=>c[0]),explain:choices.map(c=>c[1]),hints,solution,why});
}
task('da',1,'Kênh nào kéo biên lợi nhuận xuống?','Phân tích đóng góp',
'Bộ phận bán lẻ muốn tìm kênh làm lợi nhuận gộp giảm mạnh nhất. Hai tuần đã khóa đủ đơn và quy đổi cùng đơn vị triệu đồng.',
['Kênh','Tuần trước','Tuần này'],[['Sàn',90,81],['Cửa hàng',300,276],['Website',25,15],['Đại lý',70,88]],
'Lợi nhuận gộp toàn mạng giảm bao nhiêu triệu đồng? Nhập số dương.',25,0,
'Đội nào cần rà soát đầu tiên theo số tiền giảm tuyệt đối?',1,[
 ['Website vì giảm 40%','Tỷ lệ giảm lớn nhất nhưng số tiền giảm chỉ 10 triệu đồng.'],
 ['Cửa hàng vì giảm 24 triệu','Cửa hàng đóng góp phần giảm lớn nhất trước khi bù trừ giữa các kênh.'],
 ['Đại lý vì biến động 18 triệu','Đại lý đang bù một phần mức giảm ở ba kênh còn lại.']
],['Tính thay đổi có dấu của từng cặp cột.','Cộng cả phần tăng của đại lý trước khi lấy độ lớn.'],
'Tổng từ 485 xuống 460 triệu đồng. Ba kênh giảm 9, 24 và 10 triệu, đại lý tăng 18 triệu.',
'Xếp theo tỷ lệ phần trăm có thể điều nhóm phân tích tới kênh ảnh hưởng ít hơn.');

task('da',2,'Tồn cuối ngày khi kho ngừng gửi tin','Chỉ số tồn tại một thời điểm',
'Đây là số thùng tồn cuối ngày theo kho. Kho Tây mất kết nối ngày 3, chưa xác định số tồn của ngày đó. Chỉ công bố tổng toàn hệ thống nếu tất cả kho có ảnh chụp cùng ngày.',
['Ngày','Kho','Thùng'],[[2,'Đông',70],[2,'Tây',55],[3,'Đông',61]],
'Tổng số thùng của ngày gần nhất đủ cả hai kho là bao nhiêu?',125,0,
'Bạn ghi gì trên bảng điều hành ngày 3?',2,[
 ['61 thùng, phần thiếu coi là 0','Bộ phận mua hàng có thể đặt bù thừa lượng hàng còn trong kho Tây.'],
 ['116 thùng, thay bằng tồn mới nhất mỗi kho','Hai mốc khác nhau tạo ra con số chưa được xác nhận cho ngày 3.'],
 ['Hiện tổng ngày 2 kèm ngày đo và cảnh báo thiếu kho Tây ngày 3','Người xem có mốc đủ dữ liệu và biết tổng hiện tại chưa sẵn sàng.']
],['Tìm ngày có số kho phân biệt bằng hai.','Chỉ cộng các kho trong cùng ngày đã chọn.'],
'Ngày 2 có 70 + 55 = 125 thùng. Ngày 3 chỉ biết 61 thùng tại kho Đông.',
'Cộng tồn qua nhiều ngày sẽ đếm lặp những thùng chưa xuất.');

task('da',3,'Tỷ lệ giao đúng hẹn và biến động địa bàn','Chuẩn hóa theo cơ cấu',
'Một thay đổi về địa bàn làm tỷ trọng đơn vùng xa tăng mạnh. Để đánh giá chất lượng theo cùng cơ cấu, dùng tỷ trọng đơn của kỳ trước cho cả hai kỳ.',
['Vùng','Đơn cũ','Đúng hẹn cũ','Đơn mới','Đúng hẹn mới'],[['Nội thành',800,760,300,291],['Xa',200,140,700,525]],
'Tỷ lệ đúng hẹn mới sau chuẩn hóa trừ tỷ lệ cũ là bao nhiêu điểm phần trăm?',2.6,0.01,
'Bạn giải thích thế nào khi tỷ lệ gộp giảm?',0,[
 ['Báo cả hai tỷ lệ và nêu ảnh hưởng của cơ cấu vùng','Hai vùng đều cải thiện nhưng tỷ trọng đơn xa tăng nên tỷ lệ gộp giảm.'],
 ['Đánh giá cả hai vùng giao kém hơn','Điều chuyển nhân lực dựa trên tổng gộp sẽ bỏ qua cải thiện trong từng vùng.'],
 ['Kết luận thay đổi quy trình gây ra cải thiện','Chuẩn hóa xử lý một khác biệt quan sát được, chưa xác lập nguyên nhân.']
],['Tính tỷ lệ từng vùng mỗi kỳ.','Dùng trọng số cũ 80% và 20%, rồi lấy hiệu hai kỳ.'],
'Tỷ lệ cũ 90%. Tỷ lệ mới gộp 81,6%, nhưng với cơ cấu cũ là 0,8 × 97% + 0,2 × 75% = 92,6%. Chênh 2,6 điểm.',
'Cơ cấu đơn thay đổi có thể làm đánh giá chất lượng đảo chiều.');

task('da',4,'Dự báo nhu cầu ở cửa hàng chưa bán được hàng','Đánh giá WAPE',
'Đội bổ sung hàng ưu tiên sai số theo số sản phẩm toàn chuỗi. Dùng WAPE bằng tổng sai số tuyệt đối chia tổng lượng bán thực tế, tính cả điểm bán không có giao dịch.',
['Điểm','Thực bán','Dự báo A','Dự báo B'],[['Ga',0,15,1],['Chợ',100,95,90],['Khu phố',50,45,43]],
'WAPE của A là bao nhiêu phần trăm? Làm tròn hai chữ số.',16.67,0.005,
'Chọn dự báo nào theo mục tiêu đã nêu?',2,[
 ['A sau khi loại điểm Ga','Xóa điểm không bán được hàng bỏ sót 15 sản phẩm dự báo thừa của A.'],
 ['A vì sai số có dấu gần 0 hơn','Sai số trái chiều bù trừ dù hàng dư ở Ga không đáp ứng thiếu hụt ở Chợ.'],
 ['B vì tổng sai số tuyệt đối là 18 sản phẩm','WAPE của B là 12%, thấp hơn A trên cùng phạm vi.']
],['Lấy trị tuyệt đối trước khi cộng sai số.','Điểm bán bằng 0 vẫn tham gia tử số.'],
'A sai 15 + 5 + 5 = 25 trên 150 sản phẩm. B sai 1 + 10 + 7 = 18 trên 150.',
'Loại các điểm có doanh số bằng 0 sẽ che chi phí tồn hàng do dự báo thừa.');

task('da',5,'Khảo sát chỉ có khách hài lòng trả lời?','Cận dưới và trên khi thiếu phản hồi',
'Hai chi nhánh đã mời toàn bộ khách trong kỳ. Mỗi khách có thể phản hồi một lần. Thưởng nếu chứng minh ít nhất 80% toàn bộ khách hài lòng. Không có giả định về người chưa trả lời.',
['Chi nhánh','Được mời','Trả lời','Hài lòng'],[['A',400,320,300],['B',600,480,420]],
'Cận trên có thể có của tỷ lệ hài lòng trên toàn bộ khách là bao nhiêu phần trăm?',92,0,
'Có thể quyết định thưởng cho toàn hệ thống ngay không?',1,[
 ['Có, vì 90% người phản hồi hài lòng','Nếu cả 200 người im lặng không hài lòng thì tỷ lệ chỉ còn 72%.'],
 ['Chưa thể, cần xác minh thêm phản hồi để thu hẹp khoảng','Khoảng có thể có chứa cả hai phía của mốc 80%, cần thêm ít nhất 80 xác nhận hài lòng để chắc chắn đạt.'],
 ['Không thưởng vì người không trả lời chắc chắn bất mãn','Đó chỉ là tình huống xấu nhất. Quyết định này có thể loại sai đơn vị được xét thưởng.']
],['Tính số khách chưa phản hồi trong từng chi nhánh.','Ở cận trên, giả định tất cả khách chưa phản hồi đều hài lòng.'],
'Có 720 khách hài lòng và 200 chưa phản hồi trên 1.000 khách. Hai cận lần lượt là 72% và 92%.',
'Người tự nguyện phản hồi có thể khác đáng kể với toàn bộ khách.');

task('da',6,'Hàng bị trả lại giữa các dòng sản phẩm','Đọc tỷ lệ theo quy mô',
'Ba dòng hàng đã qua cùng cửa sổ đổi trả. Mỗi đơn chỉ thuộc một dòng và có nhiều nhất một lần trả. Đội chất lượng kiểm tra dòng có tỷ lệ trả cao nhất trong các dòng đã bán ít nhất 200 đơn.',
['Dòng hàng','Đơn bán','Đơn trả'],[['Phụ kiện',800,48],['Thử nghiệm',40,8],['Đồ bếp',300,33]],
'Tỷ lệ trả cao nhất trong các dòng đủ điều kiện là bao nhiêu phần trăm?',11,0.01,
'Nên kiểm tra dòng nào trước?',0,[
 ['Đồ bếp','33 đơn trả trên 300 đơn bán vượt tỷ lệ của Phụ kiện.'],
 ['Phụ kiện','48 đơn trả là nhiều nhất, nhưng tỷ lệ chỉ 6%.'],
 ['Thử nghiệm','Tỷ lệ 20% đáng theo dõi riêng, song 40 đơn chưa đạt quy mô quy định.']
],['Lọc theo cột đơn bán trước.','Chia đơn trả cho đơn bán của chính dòng hàng đó.'],
'Hai dòng đủ quy mô có tỷ lệ 48/800 = 6% và 33/300 = 11%.',
'Ưu tiên theo chiều cao cột số đơn trả có thể bỏ sót tỷ lệ lỗi cao.');

task('da',7,'Nhân viên chuyển vùng đúng ngày chốt','Khoảng hiệu lực của dữ liệu lịch sử',
'Nhân viên M bán 120 triệu vào ngày 6, 80 triệu ngày 10 và 60 triệu ngày 14. Dùng vùng có hiệu lực tại ngày bán. Ngày đầu được tính và ngày kết thúc bị loại.',
['Nhân viên','Vùng','Từ ngày','Đến trước ngày'],[['M','Tây',1,10],['M','Đông',10,15],['M','Nam',15,31]],
'Vùng Đông được ghi nhận bao nhiêu triệu đồng?',140,0,
'Kiểm tra nào cần có trước khi tính thưởng?',2,[
 ['Nối theo vùng mới nhất của M','Cả 260 triệu bị dồn vào Nam sau khi chuyển vùng.'],
 ['Cho phép ngày 10 khớp cả hai bản ghi','Bản ghi ngày chuyển vùng bị tính hai lần, tổng thưởng tăng sai.'],
 ['Kiểm tra mỗi giao dịch khớp đúng một khoảng của M','Bắt cả lỗ hổng và giao nhau ở ranh giới trước khi cộng tiền.']
],['Điều kiện ngày bán phải nhỏ hơn mốc kết thúc.','Ngày 10 thuộc vùng mới.'],
'Đông có hiệu lực từ ngày 10 đến hết ngày 14 nên được ghi nhận 80 + 60 = 140 triệu.',
'Dùng vùng hiện tại để gán doanh thu cũ có thể làm sai thưởng của nhiều bộ phận.');

task('da',8,'Dùng dự đoán tăng thêm để chia ngân sách','Tối ưu theo lợi ích gia tăng',
'Ba phân khúc rời nhau, mỗi phân khúc có 1.000 khách. Chỉ mua được một gói gửi cho toàn bộ một phân khúc. Mỗi đơn tăng thêm tạo 50 nghìn đồng lợi nhuận trước chi phí gửi. Ước lượng từ thử nghiệm ngẫu nhiên được coi là cố định trong bài.',
['Nhóm','Mua có gửi (%)','Mua nếu không gửi (%)','Phí gói (nghìn đồng)'],[['Vàng',70,68,300],['Bạc',44,35,2500],['Mới',28,22,600]],
'Lợi nhuận tăng thêm sau phí của gói tốt nhất là bao nhiêu nghìn đồng?',2400,0,
'Gửi cho phân khúc nào nếu tối đa hóa lợi nhuận tăng thêm kỳ vọng?',1,[
 ['Vàng vì xác suất mua cao nhất','Nhiều khách vốn đã mua. Chênh 20 đơn chỉ còn 700 nghìn đồng sau phí.'],
 ['Mới vì giá trị tăng thêm sau phí cao nhất','60 đơn tăng thêm mang về 3.000 nghìn đồng trước khi trừ 600 nghìn phí.'],
 ['Bạc vì tăng tỷ lệ mua nhiều nhất','90 đơn tăng thêm nhưng chi phí 2.500 nghìn khiến lợi nhuận ròng chỉ 2.000 nghìn.']
],['Ước lượng số đơn có thêm so với không gửi.','Nhân với lợi nhuận mỗi đơn rồi trừ đúng phí gói.'],
'Vàng, Bạc và Mới có lợi nhuận tăng thêm lần lượt là 700, 2.000 và 2.400 nghìn đồng.',
'Tối đa hóa số đơn dự báo có thể tiêu ngân sách vào người vốn đã định mua.');
task('de',1,'Hàng đợi nạp ảnh sắp chạm ngưỡng','Theo dõi tồn đọng',
'Đầu giờ thứ nhất hàng đợi có 200 ảnh. Biểu đồ cho biết số ảnh vào và số đã xử lý xong từng giờ. Không có mất dữ liệu hay gửi lặp. Báo trực ca nếu cuối giờ thứ ba còn trên 300 ảnh.',
['Giờ','Ảnh vào','Đã xử lý'],[['08–09',600,550],['09–10',800,650],['10–11',500,530]],
'Cuối giờ thứ ba còn bao nhiêu ảnh?',370,0,
'Đội trực cần làm gì?',0,[
 ['Báo vượt ngưỡng và kiểm tra tốc độ giải phóng hàng đợi','Còn 370 ảnh, cao hơn ngưỡng 70 dù giờ cuối đã xử lý nhanh hơn lượng vào.'],
 ['Đóng cảnh báo vì giờ cuối ra nhiều hơn vào','Tốc độ đã cải thiện nhưng lượng tồn trước đó chưa được giải phóng hết.'],
 ['Báo còn 170 ảnh','Đây chỉ là mức tăng ròng trong ba giờ, chưa tính 200 ảnh đầu kỳ.']
],['Bắt đầu từ lượng tồn trước 08 giờ.','Sau mỗi giờ, cộng lượng vào và trừ lượng đã xử lý.'],
'Ba mốc tồn lần lượt là 250, 400 và 370 ảnh.',
'Theo dõi tốc độ mà quên số tồn có thể khiến vận hành bỏ qua một đợt trễ kéo dài.');

task('de',2,'Ba nguồn cùng lên lịch nhưng khác độ mới','Kiểm tra thời điểm nạp',
'Báo cáo chạy lúc 09:00, tức phút 540 từ đầu ngày. Các nguồn cùng múi giờ. Cảnh báo khi tuổi dữ liệu trên 30 phút, dừng báo cáo nếu có nguồn trên 60 phút. Tuổi tính từ lần nạp thành công gần nhất.',
['Nguồn','Phút nạp thành công','Phút thử gần nhất'],[['CRM',510,535],['POS',479,539],['Kho',495,495]],
'Tuổi của nguồn cũ nhất bằng bao nhiêu phút?',61,0,
'Bạn xử lý lịch xuất báo cáo thế nào?',2,[
 ['Vẫn xuất vì mọi lần thử đều trong vòng một giờ','Lần thử lúc phút 539 của POS chưa tạo ra dữ liệu mới.'],
 ['Dừng và yêu cầu nạp lại cả ba nguồn vì đều lỗi','CRM đúng mốc 30 phút, Kho mới ở mức cảnh báo. Nạp lại đồng loạt gây tải dư.'],
 ['Giữ bản đã xác nhận, báo lỗi POS và theo dõi Kho','POS vượt mốc dừng, Kho ở mức cảnh báo và CRM chưa vượt mốc.']
],['Dùng cột thành công, bỏ qua lần thử mới nhất.','Lấy 540 trừ mốc nhỏ nhất.'],
'Tuổi CRM, POS và Kho lần lượt là 30, 61 và 45 phút.',
'Trạng thái đã chạy không có nghĩa là dữ liệu đủ mới.');

task('de',3,'Phân vị độ trễ từ bảng tần suất','Phân vị hạng gần nhất',
'Theo dõi 200 yêu cầu. Mỗi dòng là số yêu cầu có đúng độ trễ ghi trong bảng. P95 dùng hạng làm tròn lên của 0,95 × số yêu cầu, sắp độ trễ tăng dần. Mục tiêu là P95 không vượt 500 ms.',
['Độ trễ (ms)','Số yêu cầu'],[[110,125],[230,60],[480,5],[900,10]],
'P95 của toàn bộ yêu cầu là bao nhiêu mili giây?',480,0,
'Bạn ghi nhận kết quả thế nào?',1,[
 ['Đánh dấu vi phạm vì có yêu cầu tới 900 ms','Độ trễ cực đại thuộc nhóm 5% cuối, không phải P95 theo quy ước.'],
 ['Đạt P95, mở điều tra riêng 10 yêu cầu ở đuôi','Hạng 190 vừa hết nhóm 480 ms. Các yêu cầu chậm vẫn cần theo dõi.'],
 ['Đạt và cam kết mọi yêu cầu dưới 500 ms','Còn 10 yêu cầu phản bác cam kết dù P95 đạt.']
],['Tính hạng trên 200 quan sát thay vì 4 mức.','Cộng dồn số yêu cầu theo độ trễ tăng dần.'],
'Hạng 190 thuộc nhóm 480 ms vì tần suất tích lũy đạt 125, 185, 190 rồi 200.',
'Tính phân vị trên danh sách các mức thay vì từng quan sát có thể kích hoạt sai quy trình xử lý sự cố.');

task('de',4,'Đặc trưng online lệch bản huấn luyện','Đối chiếu đặc trưng theo khóa',
'Một đặc trưng số lượt truy cập bảy ngày được tính hai lần cho cùng người và cùng thời điểm chốt. Mỗi dòng đại diện một nhóm yêu cầu có kết quả giống nhau. Chặn phát hành nếu hơn 1% số yêu cầu lệch giá trị.',
['Nhóm','Yêu cầu','Tính theo lô','Phục vụ trực tuyến'],[['A',780,8,8],['B',14,0,1],['C',200,2,2],['D',6,4,3]],
'Bao nhiêu phần trăm yêu cầu có giá trị lệch?',2,0.01,
'Bạn đề xuất gì trước khi tăng lưu lượng?',0,[
 ['Giữ phiên bản cũ và truy vết cửa sổ đếm của B, D','20 yêu cầu trên 1.000 bị lệch. Cần kiểm định lại sau khi tìm nguyên nhân.'],
 ['Chấp nhận vì sai lệch chỉ một lượt mỗi dòng','Quy tắc tính tỷ lệ lệch bất kỳ, không xét độ lớn từng chênh lệch.'],
 ['Báo 50% yêu cầu lệch vì hai trong bốn nhóm sai','Các nhóm có số yêu cầu chênh nhau rất lớn.']
],['So sánh hai giá trị trên cùng dòng trước khi tổng hợp.','Cộng số yêu cầu của những dòng bất đồng.'],
'B có 14 và D có 6 yêu cầu lệch. Tỷ lệ (14 + 6)/1.000 = 2%.',
'Mô hình có thể nhận đầu vào khác với dữ liệu huấn luyện dù dùng cùng tên cột.');

task('de',5,'Tốc độ tiêu hao ngân sách lỗi','Độ tin cậy theo lưu lượng',
'Cam kết 99,9% yêu cầu thành công trong tháng. Tính tốc độ tiêu hao trong giờ bằng tỷ lệ lỗi của toàn bộ giờ chia tỷ lệ lỗi cho phép. Phải gọi trực nếu tốc độ vượt 3 lần. Các dòng là các dịch vụ thành phần với tập yêu cầu rời nhau.',
['Dịch vụ','Yêu cầu','Lỗi'],[['Đọc',90000,90],['Ghi',9000,180],['Đồng bộ',1000,60]],
'Tốc độ tiêu hao tổng hợp là bao nhiêu lần?',3.3,0.01,
'Báo cáo trực ca nên nói gì?',2,[
 ['Đã hết ngân sách cả tháng vì vượt 3 lần','Tốc độ trong một giờ chưa cho biết ngân sách còn lại của tháng.'],
 ['Không gọi vì dịch vụ Đọc đạt cam kết','Chỉ nhìn luồng nhiều yêu cầu nhất bỏ qua 240 lỗi còn lại.'],
 ['Gọi trực, báo tốc độ giờ và kiểm tra Ghi trước theo số lỗi','Tổng vượt ngưỡng. Ghi có 180 lỗi, đóng góp nhiều nhất vào tổng lỗi.']
],['Tính tỷ lệ lỗi trên tổng số yêu cầu của cả ba dịch vụ.','Mốc được phép là 0,1%.'],
'Tổng lỗi 330 trên 100.000 yêu cầu = 0,33%. Chia cho 0,1% được 3,3 lần.',
'Trung bình ba tỷ lệ dịch vụ sẽ cho sai kết quả khi lưu lượng không bằng nhau.');

task('de',6,'Phân vùng chậm bất thường trong bước nối','Phát hiện lệch tải',
'Mỗi tác vụ xử lý một phân vùng và bắt đầu cùng lúc. Biểu đồ ghi số triệu dòng vào tác vụ. Cảnh báo nếu phân vùng lớn nhất vượt ba lần trung vị. Với bốn giá trị, lấy trung bình hai giá trị ở giữa.',
['Phân vùng','Triệu dòng'],[['P0',10],['P1',12],['P2',8],['P3',55]],
'Tỷ số lớn nhất trên trung vị bằng bao nhiêu lần?',5,0.01,
'Bước điều tra nào nên làm trước khi đổi hạ tầng?',1,[
 ['Thêm máy và giữ nguyên phân vùng mà không đo lại','Nếu một khóa chiếm ưu thế, một tác vụ vẫn phải xử lý phần lớn dữ liệu.'],
 ['Xem tần suất khóa nối, khóa trống và thời lượng tác vụ P3','Số dòng xác định nơi cần kiểm tra nhưng chưa đủ để khẳng định nguyên nhân.'],
 ['Bỏ toàn bộ P3 để đảm bảo hoàn tất đúng giờ','55 triệu dòng bị mất sẽ làm bảng cuối thiếu dữ liệu.']
],['Sắp quy mô tăng dần trước khi chọn hai phần tử giữa.','So giá trị 55 với trung vị.'],
'Thứ tự 8, 10, 12, 55. Trung vị 11 triệu, nên tỷ số 55/11 = 5.',
'Phân phối dòng cần được xem cùng số byte và thời lượng để tránh tối ưu nhầm.');

task('de',7,'Chọn đúng phạm vi chạy bù','Xử lý lại theo trạng thái',
'Đã sửa phép biến đổi từ ngày 1 đến ngày 6. Chế độ thử cho phép tạo lần chạy nếu chưa có lần nào, đã lỗi hoặc đã thành công. Không tạo thêm khi lần mới nhất đang chạy hoặc đang chờ. Tối đa hai lần chạy bù cùng lúc.',
['Ngày','Trạng thái cuối'],[[1,'failed'],[2,'running'],[3,'success'],[4,'queued'],[5,'missing'],[6,'success']],
'Có bao nhiêu ngày đủ điều kiện tạo lần chạy bù, kể cả các ngày phải chờ chỗ?',4,0,
'Kế hoạch nào tuân thủ hạn mức và tránh tranh ghi?',0,[
 ['Xếp ngày 1, 3, 5, 6 với giới hạn hai lần đồng thời. Kiểm lại ngày 2 và 4 sau','Tách điều kiện đủ để tạo lịch khỏi số vị trí xử lý.'],
 ['Chỉ xếp ngày 1 và 5','Hai ngày thành công vẫn đang dùng logic cũ nên cần tính lại.'],
 ['Tạo ngay sáu lần để chắc chắn không sót','Hai ngày còn hoạt động có thể tranh ghi và số chạy vượt giới hạn.']
],['Loại các trạng thái đang hoạt động.','Giới hạn đồng thời không giới hạn tổng số ngày.'],
'Ngày 2 và 4 chưa được tạo thêm. Bốn ngày còn lại có thể vào hàng đợi với tối đa hai vị trí chạy.',
'Chạy bù thiếu phạm vi để lại số liệu cũ, còn chạy trùng có thể ghi đè kết quả mới.');

task('de',8,'Tra cứu phiên bản mô hình từ nhật ký triển khai','Tái hiện luồng dự báo',
'Phiên bản A nhận yêu cầu trước phút 20, B nhận từ phút 20 đến trước phút 35, sau đó quay lại A. Định tuyến theo phút nhận yêu cầu. Mỗi dòng là một truy vấn có ghi phiên bản thực thi.',
['Mã','Nhận','Hoàn tất','Đã ghi'],[['Q1',19,23,'A'],['Q2',20,24,'A'],['Q3',34,36,'B'],['Q4',35,37,'B'],['Q5',39,40,'A']],
'Bao nhiêu phần trăm yêu cầu có phiên bản đã ghi khác phiên bản dự kiến?',40,0.01,
'Những yêu cầu nào cần xác minh trước khi gán chỉ số theo phiên bản?',2,[
 ['Q1 và Q3 vì hoàn tất sau mốc chuyển','Cả hai nhận trước mốc chuyển nên vẫn khớp phiên bản dự kiến.'],
 ['Chỉ Q4 vì A là phiên bản hiện tại','So với phiên bản hiện tại làm mất khoảng chạy B và bỏ sót Q2.'],
 ['Q2 và Q4, đối chiếu quyết định định tuyến và log','Hai mốc biên đều sai. Chưa thể kết luận lỗi nằm ở bộ định tuyến hay bước ghi log.']
],['Dùng thời điểm nhận, không dùng thời điểm trả kết quả.','Nhớ phút 20 thuộc B còn phút 35 thuộc A.'],
'Phiên bản dự kiến theo Q1–Q5 là A, B, B, A, A. Q2 và Q4 lệch, chiếm 2/5.',
'Gán sai phiên bản có thể khiến nhóm mô hình rút nhầm bản hoạt động tốt.');
task('ds',1,'Lớp thiểu số biến mất sau làm sạch','Kiểm tra tỷ trọng nhãn',
'Đội phân loại nội dung chỉ nhận bộ dữ liệu mới nếu lớp cần kiểm duyệt chiếm ít nhất 5% số mẫu còn lại. Mỗi mẫu thuộc duy nhất một lớp.',
['Nhãn','Trước làm sạch','Sau làm sạch'],[['Thông thường',9200,8730],['Cần kiểm duyệt',800,270]],
'Tỷ trọng lớp cần kiểm duyệt sau làm sạch là bao nhiêu phần trăm?',3,0.01,
'Hành động nào phù hợp trước khi huấn luyện?',1,[
 ['Tiếp tục vì chỉ mất 10% tổng số mẫu','Phần mất tập trung ở lớp thiểu số nên tỷ trọng đã xuống dưới mức yêu cầu.'],
 ['Giữ bộ cũ và kiểm tra điều kiện loại mẫu theo nhãn','Còn 270 mẫu cần kiểm duyệt trong tổng 9.000. Cần tìm lý do lớp này bị loại mạnh hơn.'],
 ['Sao chép ngẫu nhiên lớp thiểu số rồi chia lại tập kiểm tra','Bản sao có thể xuất hiện ở cả hai tập và làm chỉ số đánh giá lạc quan.']
],['Dùng số lượng sau làm sạch của hai nhãn.','Chia 270 cho tổng số mẫu còn lại.'],
'270/(8.730 + 270) = 3%, giảm từ 8% ban đầu.',
'Biểu đồ quy mô tổng có thể che mất thay đổi thành phần dữ liệu.');

task('ds',2,'Nhãn rời dịch vụ chưa đủ thời gian','Độ trễ của nhãn',
'Chốt dữ liệu cuối tuần 12. Mỗi dự báo đầu tuần cần trọn hai tuần sau tuần dự báo để có nhãn, nên dự báo ở tuần t chỉ sẵn sàng cuối tuần t + 2. Dấu gạch là chưa có nhãn.',
['Tuần','Dự báo','Đã rời'],[[9,400,20],[10,600,48],[11,800,'—'],[12,700,'—']],
'Tỷ lệ rời dịch vụ trên các dự báo đủ nhãn là bao nhiêu phần trăm?',6.8,0.01,
'Bạn xuất số theo tuần nào?',0,[
 ['Chốt tuần 9–10, đánh dấu hai tuần tiếp theo đang chờ','Hai tuần đầu có 1.000 dự báo đủ nhãn tại mốc chốt.'],
 ['Chốt tất cả và gán 0 cho nhãn trống','Tỷ lệ sẽ thấp giả tạo vì chưa thể quan sát đủ hai tuần cuối.'],
 ['Chỉ dùng tuần 9 vì tuần 10 sát mốc chốt','Cuối tuần 12 đã đủ điều kiện quan sát cho cả tuần 10.']
],['Giải điều kiện t + 2 không vượt tuần 12.','Cộng số rời trước khi chia tổng số dự báo hợp lệ.'],
'Có 20 + 48 = 68 ca rời trên 400 + 600 = 1.000 dự báo đủ nhãn.',
'Chỉ số giảm giả tạo dễ dẫn tới kết luận sai rằng mô hình mới tốt hơn.');

task('ds',3,'Kiểm tra tỷ lệ phân nhóm trước khi đọc kết quả','Kiểm định tỷ lệ phân nhóm',
'Thử nghiệm dự kiến phân ngẫu nhiên 50/50 theo người dùng. Kiểm tra bằng tổng (quan sát − kỳ vọng)² / kỳ vọng cho hai nhóm, không hiệu chỉnh liên tục. Dừng đọc hiệu quả nếu thống kê vượt 6,63.',
['Nhánh','Người dùng'],[['A',5200],['B',4800]],
'Giá trị thống kê kiểm định bằng bao nhiêu?',16,0.01,
'Bạn khuyến nghị bước nào trước khi công bố?',2,[
 ['Tiếp tục vì hai nhóm đều lớn','Quy mô lớn không bù được dấu hiệu phân bổ bất thường.'],
 ['Lấy bớt 400 người nhóm A rồi công bố','Cân lại số lượng không giải thích nguyên nhân lệch, có thể làm mất thêm bằng chứng.'],
 ['Tạm dừng kết luận, đối chiếu sổ phân nhóm với dữ liệu phân tích','Thống kê vượt ngưỡng. Cần tìm bước phát sinh sai lệch trước khi diễn giải.']
],['Số kỳ vọng bằng nửa tổng quan sát.','Mỗi nhóm lệch 200 người, bình phương độ lệch trước khi chia.'],
'Hai kỳ vọng đều 5.000. Mỗi nhóm góp 200²/5.000 = 8, tổng bằng 16.',
'Lệch tỷ lệ có thể do lọc dữ liệu sau phân nhóm hoặc lỗi ghi nhận, không xác định được nguyên nhân chỉ từ phép kiểm.');

task('ds',4,'Dự báo xác suất có phù hợp để lập kế hoạch?','Sai lệch hiệu chỉnh theo khoảng',
'Trong mỗi nhóm, mọi dự báo có cùng xác suất. Đo độ lệch bằng trung bình có trọng số của trị tuyệt đối giữa xác suất dự báo và tỷ lệ thật trong từng nhóm. Trọng số theo số người. Chỉ dùng lập ngân sách nếu kết quả không vượt 3 điểm phần trăm.',
['Dự báo (%)','Người','Thực sự mua'],[[10,500,20],[50,300,165],[80,200,158]],
'Sai lệch có trọng số là bao nhiêu điểm phần trăm?',4.7,0.01,
'Đội vận hành nên làm gì?',1,[
 ['Cấp ngân sách vì có nhóm dự báo thấp và nhóm dự báo cao bù nhau','Sai số có dấu che mức lệch từng nhóm, trái tiêu chí đã thống nhất.'],
 ['Chưa dùng, hiệu chỉnh trên tập riêng rồi đo lại ngoài mẫu','Độ lệch 4,7 điểm vượt ngưỡng, phải giữ tập kiểm tra độc lập.'],
 ['Đổi thứ tự xếp hạng để tăng xác suất mua','Xếp hạng và độ chính xác của xác suất là hai yêu cầu khác nhau.']
],['Tính tỷ lệ thật ở từng nhóm.','Đo khoảng cách tuyệt đối trước khi lấy trung bình có trọng số.'],
'Ba tỷ lệ thật là 4%, 55% và 79%. Sai lệch bằng 0,5 × 6 + 0,3 × 5 + 0,2 × 1 = 4,7 điểm.',
'Một mô hình xếp hạng khách tốt vẫn có thể ước lượng sai tổng nhu cầu.');

task('ds',5,'Nhiều chỉ số cùng báo thắng','Điều chỉnh kiểm định đồng thời',
'Nhóm sản phẩm đã đăng ký trước bốn kiểm định cải thiện theo chiều kỳ vọng. Dùng Bonferroni để giữ xác suất mắc ít nhất một lỗi loại I không quá 5%. Điều chỉnh từng p bằng cách nhân với số kiểm định và chặn ở 1. Chỉ số chính là mua lại, phải có p đã điều chỉnh không quá 0,05 mới mở rộng.',
['Chỉ số','p thô'],[['Mua lại',0.014],['Lưu sản phẩm',0.008],['Đọc đánh giá',0.032],['Chia sẻ',0.42]],
'Giá trị p đã điều chỉnh của mua lại là bao nhiêu? Nhập dạng thập phân.',0.056,0.0001,
'Kết luận nào phù hợp với quy tắc đã đăng ký?',0,[
 ['Chưa mở rộng. Báo riêng tín hiệu lưu sản phẩm','Mua lại có p điều chỉnh 0,056. Lưu sản phẩm đạt 0,032 nhưng là chỉ số phụ.'],
 ['Mở rộng vì mua lại có p thô dưới 0,05','Cách này bỏ quy tắc kiểm định đồng thời đã chốt.'],
 ['Đổi chỉ số chính thành lưu sản phẩm để mở rộng','Chọn lại sau khi xem kết quả làm mất ý nghĩa của điều kiện ra quyết định.']
],['Tính cả chỉ số có p lớn trong số kiểm định đã đăng ký.','Nhân 0,014 với bốn rồi so với 0,05.'],
'p mua lại bằng 0,014 × 4 = 0,056. Chỉ một chỉ số phụ qua điều kiện sau điều chỉnh.',
'Đổi tiêu chí sau khi xem nhiều kết quả có thể tạo ra một chiến thắng do ngẫu nhiên.');

task('ds',6,'Bao nhiêu sự cố được tìm thấy trong ca trực?','Độ bao phủ ở giới hạn K',
'Mô hình xếp hạng 1.000 cảnh báo. Mỗi cảnh báo tương ứng tối đa một sự cố khác nhau. Kết quả xác minh toàn bộ đã có sau một tuần. Ca trực chỉ xem được 100 cảnh báo đứng đầu.',
['Hạng','Sự cố thật'],[['1–50',35],['51–100',25],['101–200',20],['201–1000',40]],
'Recall của 100 cảnh báo đầu bằng bao nhiêu phần trăm?',50,0.01,
'Báo cáo nào giúp trưởng ca hiểu giới hạn hiện tại?',2,[
 ['Tìm được 60% sự cố vì có 60 trường hợp đúng trong 100 cảnh báo','Đây là precision, mẫu số không phải tổng sự cố.'],
 ['Chỉ bỏ sót 20 sự cố ở hạng 101–200','Còn 40 sự cố phía sau hạng 200.'],
 ['Tìm thấy 60 trên 120 sự cố, cần đánh giá thêm lợi ích khi tăng công suất','Xem thêm 100 cảnh báo kế tiếp chỉ tăng 20 ca phát hiện, cần cân nhắc chi phí.']
],['Cộng số sự cố trong hai nhóm đầu.','Chia cho tổng sự cố thật ở mọi nhóm.'],
'Recall@100 = (35 + 25)/(35 + 25 + 20 + 40) = 50%.',
'Nhầm tỷ lệ đúng trong danh sách với độ bao phủ dễ khiến kế hoạch nhân sự thiếu người.');

task('ds',7,'Khách cũ xuất hiện trong tập đánh giá khách mới','Tách dữ liệu theo thực thể',
'Mục tiêu là dự đoán cho khách hoàn toàn mới. Bảng cho số phiên của từng khách trong hai tập. Một phiên kiểm tra bị nhiễm nếu khách đó có bất kỳ phiên huấn luyện nào.',
['Khách','Phiên huấn luyện','Phiên kiểm tra'],[['K1',8,3],['K2',0,9],['K3',12,5],['K4',0,3],['K5',4,0]],
'Bao nhiêu phần trăm phiên kiểm tra bị nhiễm?',40,0.01,
'Bạn thiết kế lại phép đánh giá thế nào?',1,[
 ['Xóa cột mã khách nhưng giữ cách chia','Các đặc trưng hành vi vẫn có thể nhận diện khách đã gặp.'],
 ['Chia theo khách và chỉ học bước tiền xử lý từ tập huấn luyện','Hai tập tách biệt ở cấp đơn vị cần tổng quát hóa, tránh dùng dữ liệu kiểm tra để học phép biến đổi.'],
 ['Trộn các phiên và chia ngẫu nhiên lại','Một khách có nhiều phiên vẫn dễ xuất hiện cả hai phía.']
],['Tìm khách có số phiên huấn luyện dương.','Tử số đếm phiên kiểm tra của các khách đó, không đếm khách.'],
'K1 và K3 đóng góp 3 + 5 = 8 phiên bị nhiễm trên tổng 20 phiên kiểm tra.',
'Chia sai đơn vị có thể làm chất lượng ngoài thực tế thấp hơn nhiều so với báo cáo.');

task('ds',8,'Cùng tỷ lệ phân loại đúng, chọn dự báo nào?','Điểm Brier nhị phân',
'Hai mô hình dự báo khả năng quay lại. Ngưỡng phân loại là 0,5. Chọn mô hình theo Brier thấp hơn trên tập xác minh này. Brier là trung bình (xác suất − nhãn)², tính riêng cho xác suất lớp 1.',
['Mã','Nhãn','A','B'],[['C1',1,0.9,0.7],['C2',0,0.1,0.3],['C3',1,0.1,0.4],['C4',0,0.2,0.3]],
'Điểm Brier của A trừ điểm Brier của B bằng bao nhiêu? Ghi bốn chữ số thập phân.',0.06,0.00005,
'Bạn chọn phương án nào theo phép đo đã đặt?',0,[
 ['Ưu tiên B trong phép thử này và kiểm lại với mẫu lớn hơn','B ít tự tin sai hơn ở C3, giúp giảm sai số bình phương trung bình trên mẫu này.'],
 ['Xếp hai mô hình ngang nhau vì cả hai đúng ba trên bốn','Tỷ lệ đúng không phản ánh mức độ tự tin của dự báo sai.'],
 ['Ưu tiên A vì tự tin hơn ở những dự báo đúng','Lợi ích trên dự báo đúng không đủ bù sai số rất lớn tại C3.']
],['Ghi sai số bình phương riêng cho mỗi cột dự báo.','Tính chênh lệch hai tổng rồi chia cho bốn.'],
'A có tổng 0,87 và B có tổng 0,63. Hai điểm là 0,2175 và 0,1575, nên chênh 0,0600.',
'Điểm trên mẫu nhỏ không đủ để tuyên bố mô hình vượt trội khi vận hành.');
})();
