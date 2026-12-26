'use strict';
// Independent, synthetic practice data. Stage links indicate related skills, not the same observations.
window.SKILL_TASKS=[
{
 id:'stats-1',type:'stats',key:'ds',stage:0,title:'Mẫu số nào cho tỷ lệ thanh toán?',level:1,skill:'Phân tích theo nhóm được gán',minutes:6,
 brief:'Ở một đợt thử nút mua nhanh, thiết bị chỉ gửi log sau khi tải xong màn hình. Máy chủ ghi đủ người dùng được gán và người thanh toán. Mỗi người chỉ thuộc một nhóm. Product cần hiệu quả trên toàn bộ người được gán trong 48 giờ.',
 columns:['Nhóm','Được gán','Có log','Đã trả tiền','Trả tiền và có log'],rows:[['A',1200,1080,240,230],['B',1200,840,270,255]],
 question:'Tỷ lệ thanh toán của B cao hơn A bao nhiêu điểm phần trăm trên toàn bộ người được gán?',value:2.5,tolerance:0.01,
 decision:'Bạn gửi báo cáo nào để đội tăng trưởng dùng cho cuộc họp?',
 options:['Chỉ tính người có log ở cả hai nhóm để đồng nhất nguồn','Dùng toàn bộ người được gán và báo riêng mức mất log','Loại khách mất log ở B rồi lấy bù cùng số khách ngẫu nhiên từ A'],
 correct:1,explain:[
 'Điều kiện có log hình thành sau khi gán phiên bản. B mất nhiều log hơn nên phép lọc có thể biến thay đổi về ghi nhận thành tăng trưởng.',
 'Gán nhóm được ghi trước hành vi. Báo thêm tỷ lệ thiếu log giúp đội nền tảng điều tra sai lệch đo lường.',
 'Đổi thành viên giữa hai nhóm phá vỡ phép so sánh ban đầu và không khôi phục quan sát bị mất.'
 ],
 why:'Một lỗi ghi nhận có thể khiến đội tăng trưởng ưu tiên nhầm phiên bản.',
 hints:['Bắt đầu từ sổ phân nhóm rồi nối giao dịch máy chủ theo người.','Tính hiệu hai tỷ lệ và nhân 100 để đổi ra điểm phần trăm.'],
 solution:'A đạt 240/1.200 = 20%, B đạt 270/1.200 = 22,5%. Chênh lệch là 2,5 điểm phần trăm. Tỷ lệ thiếu log tương ứng 10% và 30%, cần điều tra riêng.'
},
{
 id:'stats-2',type:'stats',key:'ds',stage:1,title:'Cận dưới có đủ để cam kết KPI?',level:2,skill:'Khoảng tin cậy cho hiệu hai tỷ lệ',minutes:10,
 brief:'Hai nhóm khách độc lập được gán ngẫu nhiên. Chỉ số chính là tỷ lệ khách trả tiền trong 48 giờ, mỗi khách tính một lần. Đội kinh doanh chỉ cam kết tăng tối thiểu 1 điểm phần trăm khi cận dưới 95% cho B trừ A đạt mức đó. Dùng khoảng Wald hai phía với hệ số 1,96.',
 columns:['Nhóm','Khách','Trả tiền'],rows:[['A',2000,440],['B',2000,500]],
 question:'Cận dưới của chênh lệch B trừ A bằng bao nhiêu điểm phần trăm? Làm tròn hai chữ số thập phân.',value:0.37,tolerance:0.005,
 decision:'Kết luận nào phù hợp với điều kiện cam kết?',
 options:['Cam kết tăng 3 điểm vì đó là ước lượng trên mẫu','Kết luận hai nhóm bằng nhau vì chưa đạt mức cam kết','Báo tín hiệu tăng nhưng chưa cam kết tối thiểu 1 điểm'],
 correct:2,explain:[
 'Ước lượng điểm bỏ qua dao động lấy mẫu. Cam kết ở mức này có thể làm kế hoạch doanh thu quá cao.',
 'Cận dưới dương vẫn cho thấy tín hiệu tăng theo phép tính đã chọn. Không đạt ngưỡng kinh doanh chưa chứng minh hai tỷ lệ bằng nhau.',
 'Cận dưới cao hơn 0 và thấp hơn 1 điểm. Đây là hai ngưỡng trả lời hai câu hỏi khác nhau.'
 ],
 why:'Ngưỡng có ý nghĩa kinh doanh có thể cao hơn ngưỡng để phát hiện thay đổi.',
 hints:['Với mỗi nhóm, đặt p = số trả tiền / số khách và tính p × (1 − p) / số khách.','Lấy căn bậc hai của tổng hai phương sai. Trừ 1,96 lần sai số chuẩn khỏi hiệu tỷ lệ rồi nhân 100.'],
 solution:'Hiệu là 0,25 − 0,22 = 0,03. Sai số chuẩn bằng √(0,25 × 0,75 / 2.000 + 0,22 × 0,78 / 2.000) ≈ 0,01340. Cận dưới là 100 × (0,03 − 1,96 × 0,01340) ≈ 0,37 điểm.'
},
{
 id:'stats-3',type:'stats',key:'ds',stage:2,title:'Chốt ngưỡng an toàn trước giờ phát hành',level:3,skill:'Kiểm định không thua kém',minutes:11,
 brief:'B tăng doanh số. Quy ước đã ký chỉ cho phép mở rộng nếu cận trên Wald một phía 95% của phần tăng tỷ lệ khách gặp lỗi kỹ thuật thấp hơn 1 điểm phần trăm. Mỗi nhóm độc lập, đếm khách duy nhất có ít nhất một lỗi. Sử dụng hệ số 1,645.',
 columns:['Nhóm','Khách','Khách gặp lỗi'],rows:[['A',4000,72],['B',4000,96]],
 question:'Cận trên cho tỷ lệ lỗi B trừ A bằng bao nhiêu điểm phần trăm? Làm tròn hai chữ số thập phân.',value:1.13,tolerance:0.005,
 decision:'Bạn kiến nghị gì cho phiên bản B?',
 options:['Giữ phạm vi hiện tại, điều tra lỗi và lập kế hoạch xác nhận mới','Mở toàn bộ vì mức tăng quan sát dưới 1 điểm','Đổi ngưỡng lên 1,5 điểm và phê duyệt ngay trên cùng số liệu'],
 correct:0,explain:[
 'Cận trên vượt giới hạn. Chưa đủ bằng chứng về an toàn, cần tìm nguyên nhân và kiểm tra lại theo kế hoạch.',
 'Ước lượng trên mẫu ở dưới ngưỡng nhưng chưa loại trừ mức tăng lỗi lớn hơn giới hạn đã ký.',
 'Nới ngưỡng sau khi thấy kết quả khiến tiêu chí bảo vệ người dùng mất tác dụng.'
 ],
 why:'Tăng trưởng dương vẫn có thể đi cùng rủi ro hỗ trợ vượt khả năng phục vụ.',
 hints:['Tính chênh lệch lỗi theo người được gán, giữ dạng tỷ lệ đến bước cuối.','Cộng 1,645 × √(pA × (1 − pA) / nA + pB × (1 − pB) / nB) vào chênh lệch.'],
 solution:'Tỷ lệ là 1,8% và 2,4%. Cận trên bằng 100 × (0,006 + 1,645 × √((0,018 × 0,982 + 0,024 × 0,976) / 4.000)) ≈ 1,13 điểm. Chưa đạt yêu cầu dưới 1 điểm.'
},
{
 id:'ml-1',type:'ml',key:'da',stage:1,title:'Dự báo hoàn tiền trong giới hạn nhân sự',level:2,skill:'Chọn ngưỡng phân loại',minutes:8,
 brief:'Đội LIVE có thể rà tối đa 80 đơn mỗi ngày. Bảng là kết quả trên một ngày kiểm định đã đủ bảy ngày theo dõi. Mỗi đơn dự báo có rủi ro đều phải rà. So sánh các ngưỡng trọn vẹn, không lấy ngẫu nhiên một phần danh sách. Ưu tiên bắt được nhiều đơn hoàn thật nhất.',
 columns:['Ngưỡng','Báo đúng','Báo nhầm','Bỏ sót'],rows:[['0,30',72,88,8],['0,55',60,20,20],['0,80',42,6,38]],
 question:'Ở ngưỡng tối ưu theo yêu cầu, bao nhiêu phần trăm đơn bị cảnh báo thực sự hoàn tiền (precision)?',value:75,tolerance:0.01,
 decision:'Bạn đưa ngưỡng nào vào thử nghiệm với đội rà soát?',
 options:['0,30 để giảm số đơn bỏ sót','0,55 để dùng đủ công suất và bắt nhiều đơn hoàn','0,80 để có danh sách chính xác nhất'],
 correct:1,explain:[
 '160 cảnh báo gấp đôi công suất. Nếu không có bước xếp hạng tiếp theo, một nửa danh sách không được rà.',
 '80 cảnh báo nằm trong công suất và bắt được 60 đơn hoàn. Nên theo dõi lượng cảnh báo khi quy mô đơn thay đổi.',
 'Tỷ lệ báo đúng cao hơn nhưng chỉ bắt được 42 đơn hoàn và còn dư 32 lượt rà.'
 ],
 why:'Một mô hình có điểm đẹp vẫn có thể tạo hàng đợi mà đội vận hành không xử lý kịp.',
 hints:['Số cần rà bằng báo đúng cộng báo nhầm.','Trong các ngưỡng khả thi, chọn số báo đúng lớn nhất rồi chia cho tổng số cảnh báo.'],
 solution:'Các ngưỡng lần lượt tạo 160, 80 và 48 cảnh báo. Ngưỡng 0,55 bắt được 60 đơn hoàn trong 80 cảnh báo, precision = 75%.'
},
{
 id:'ml-2',type:'ml',key:'de',stage:1,title:'Dữ liệu tương lai lọt vào bản chạy bù',level:2,skill:'Đối chiếu đặc trưng theo thời điểm',minutes:8,
 brief:'Bạn dựng lại dữ liệu huấn luyện mô hình cảnh báo đơn trễ. Tất cả mốc dưới đây cùng ngày, cùng múi giờ. Mỗi đơn dùng một giá trị đặc trưng. Hệ thống dự báo chỉ thấy dữ liệu đã xảy ra và đã vào kho chậm nhất vào phút chấm điểm, bao gồm phút đó.',
 columns:['Đơn','Sự kiện','Vào kho','Chấm điểm'],rows:[['D1','07:55','07:58','08:00'],['D2','07:59','08:03','08:00'],['D3','08:02','08:03','08:00'],['D4','08:00','08:00','08:00'],['D5','08:04','08:06','08:10']],
 question:'Bao nhiêu phần trăm đơn đang dùng giá trị đặc trưng chưa có lúc dự báo?',value:40,tolerance:0.01,
 decision:'Cách nào tái tạo đúng điều kiện dự báo khi chạy bù?',
 options:['Chọn bản cuối ngày vì đã đủ dữ liệu','Chỉ lọc sự kiện xảy ra trước hoặc đúng giờ dự báo','Đối chiếu cả hai mốc và dùng chính sách thiếu dữ liệu như lúc phục vụ'],
 correct:2,explain:[
 'Trạng thái cuối ngày có thể chứa thông tin chưa có lúc chấm điểm, khiến kết quả kiểm định lạc quan.',
 'D2 xảy ra trước giờ dự báo nhưng vào kho muộn. Mô hình thực tế chưa đọc được giá trị này.',
 'Hai điều kiện thời gian giúp mô phỏng đúng dữ liệu khả dụng. Giữ đơn thiếu đặc trưng để đo hiệu quả trên quần thể phục vụ.'
 ],
 why:'Một lần chạy bù có thể tạo ra chất lượng mô hình không tái lập được khi triển khai.',
 hints:['So sánh từng mốc với thời điểm dự báo trên chính dòng đó.','Đếm mỗi đơn vi phạm một lần, kể cả khi cả hai mốc đều muộn.'],
 solution:'D2 vào kho muộn. D3 vừa xảy ra muộn vừa vào kho muộn. D4 hợp lệ tại mốc biên. Tỷ lệ vi phạm là 2/5 = 40%.'
},
{
 id:'ml-3',type:'ml',key:'ds',stage:2,title:'Chi phí thật của việc chặn thanh toán',level:3,skill:'Hàm mất mát theo chi phí',minutes:10,
 brief:'Hai mô hình được đánh giá trên cùng giao dịch đã đủ nhãn. Mỗi giao dịch gian lận bị bỏ sót gây thiệt hại mô phỏng 300 nghìn đồng. Mỗi giao dịch hợp lệ bị chặn nhầm tốn 25 nghìn đồng. Chi phí khác bằng nhau. Hợp đồng thử nghiệm giới hạn tối đa 100 giao dịch chặn nhầm mỗi ngày.',
 columns:['Mô hình','Chặn nhầm','Bỏ sót'],rows:[['Hiện tại',35,18],['Ứng viên',125,8]],
 question:'Chưa xét hạn mức, mô hình ứng viên giảm bao nhiêu nghìn đồng chi phí trong ngày so với mô hình hiện tại?',value:750,tolerance:0.01,
 decision:'Đề xuất nào tôn trọng cả chi phí và hợp đồng?',
 options:['Giữ mô hình hiện tại, hiệu chỉnh ngưỡng trên tập phát triển rồi đánh giá độc lập','Thay ngay bằng ứng viên vì tổng chi phí thấp hơn','Bỏ 25 giao dịch chặn nhầm khỏi báo cáo rồi duyệt'],
 correct:0,explain:[
 'Ứng viên tiết kiệm chi phí mô phỏng nhưng vượt giới hạn. Kiểm định lại trên mẫu chưa dùng để chọn ngưỡng giúp tránh lạc quan giả.',
 '125 giao dịch hợp lệ bị chặn vượt hạn mức, làm gián đoạn trải nghiệm thanh toán.',
 'Loại các trường hợp bất lợi khiến kết quả đánh giá sai lệch, còn giao dịch thật vẫn bị chặn.'
 ],
 why:'Chi phí trung bình thấp chưa đủ để đáp ứng giới hạn về trải nghiệm khách hàng.',
 hints:['Tính riêng hai loại tổn thất cho từng mô hình, cùng đơn vị nghìn đồng.','Trừ chi phí ứng viên khỏi chi phí hiện tại. Kiểm tra hạn mức riêng sau khi tính.'],
 solution:'Chi phí hiện tại là 35 × 25 + 18 × 300 = 6.275 nghìn đồng. Ứng viên tốn 125 × 25 + 8 × 300 = 5.525 nghìn đồng, giảm 750 nghìn đồng nhưng vượt 25 lượt chặn nhầm.'
},
{
 id:'visual-1',type:'visual',key:'da',stage:0,title:'Cột tăng trưởng che khuất chiết khấu',level:1,skill:'Đọc cột nhóm theo tuần',minutes:5,
 brief:'Biểu đồ của một gian hàng hiển thị doanh số theo giá niêm yết và sau ưu đãi, cùng đơn vị triệu đồng. Cả hai dãy đều tính trên đơn đã giao, chưa trừ hoàn tiền hoặc chi phí. Nhóm truyền thông muốn công bố tăng trưởng tuần 2 so với tuần 1.',
 columns:['Tuần','Niêm yết','Sau ưu đãi'],rows:[['Tuần 1',200,180],['Tuần 2',240,189]],
 question:'Doanh số sau ưu đãi tuần 2 tăng bao nhiêu phần trăm so với tuần 1?',value:5,tolerance:0.01,
 decision:'Bạn đặt tiêu đề nào để người đọc hiểu đúng biểu đồ?',
 options:['Tiền thực nhận tăng 20%','Lợi nhuận tăng 5% sau chiến dịch','Doanh số sau ưu đãi tăng 5%, trước hoàn tiền'],
 correct:2,explain:[
 '20% là tăng trưởng theo giá niêm yết. Gọi đó là tiền thực nhận còn bỏ qua phần hoàn và phí.',
 'Chưa có chi phí hay giá vốn để suy ra lợi nhuận. Con số 5% đang đo doanh số.',
 'Tiêu đề chỉ rõ loại doanh số và phạm vi khấu trừ, tránh diễn giải vượt dữ liệu.'
 ],
 why:'Đọc sai dãy cột có thể tạo căn cứ sai cho một đề xuất tăng chi.',
 hints:['So sánh hai tuần trên cùng dãy doanh số sau ưu đãi.','Chia phần tăng tuyệt đối cho doanh số sau ưu đãi tuần đầu.'],
 solution:'Sau ưu đãi, doanh số tăng 189 − 180 = 9 triệu đồng. Tốc độ tăng là 9/180 × 100 = 5%.'
},
{
 id:'visual-2',type:'visual',key:'de',stage:2,title:'Tổng khớp nhưng cửa hàng phản ánh thiếu',level:2,skill:'Đọc chênh lệch giữa hai nguồn',minutes:7,
 brief:'Mỗi cặp cột là doanh số trong bảng ứng viên và sổ đối chứng của một cửa hàng tại cùng mốc khóa. Đơn vị là triệu đồng. Từng cửa hàng nhận báo cáo riêng. Chỉ phát hành toàn bộ khi mọi cửa hàng đều khớp.',
 columns:['Cửa hàng','Ứng viên','Sổ'],rows:[['Hà Nội',72,69],['Đà Nẵng',54,58],['Huế',51,50],['Cần Thơ',47,47]],
 question:'Tổng trị tuyệt đối các chênh lệch theo cửa hàng là bao nhiêu triệu đồng?',value:8,tolerance:0.01,
 decision:'Bạn xử lý bản phát hành thế nào?',
 options:['Tạm giữ, điều tra ba cửa hàng lệch và lưu chiều chênh','Phát hành vì tổng chiều cao hai dãy bằng nhau','Ghi toàn bộ trị tuyệt đối là doanh thu thất thoát'],
 correct:0,explain:[
 'Ba cửa hàng cần đối chiếu riêng. Giữ dấu từng sai khác để lần về nguồn trước khi thay bản.',
 'Lệch dương và âm triệt tiêu ở tổng. Báo cáo của từng cửa hàng vẫn sai.',
 'Tổng trị tuyệt đối đo quy mô chênh lệch cần kiểm tra. Nó chưa đo tiền mất thật.'
 ],
 why:'Biểu đồ tổng hợp một cột cho toàn hệ thống có thể che các sai khác ngược chiều.',
 hints:['Tính ứng viên trừ sổ cho từng cặp cột.','Bỏ dấu từng hiệu trước khi cộng, kể cả hiệu âm lớn nhất.'],
 solution:'Chênh lệch theo thứ tự là +3, −4, +1 và 0 triệu. Tổng có dấu bằng 0. Tổng trị tuyệt đối là 3 + 4 + 1 = 8 triệu đồng.'
},
{
 id:'visual-3',type:'visual',key:'ds',stage:0,title:'Lỗi ghi log tập trung ở thiết bị nào?',level:2,skill:'Phân rã theo phân khúc',minutes:8,
 brief:'Biểu đồ đếm người có log mở màn hình ở hai phiên bản A và B. Mỗi cột có cùng mẫu số 600 người được gán trên nền tảng tương ứng. Mỗi tài khoản đã được khử trùng lặp. Lỗi trên 10 điểm phần trăm chênh lệch tỷ lệ có log giữa hai phiên bản cần được ưu tiên điều tra.',
 columns:['Nền tảng','A','B'],rows:[['iOS',564,558],['Android',552,402],['Web',576,576]],
 question:'Trên nền tảng lệch nhiều nhất, tỷ lệ có log ở B thấp hơn A bao nhiêu điểm phần trăm?',value:25,tolerance:0.01,
 decision:'Bạn giao việc gì cho đội nền tảng?',
 options:['Kết luận Android B mất khách vì số người có log giảm','Kiểm tra luồng phát log Android B và đối chiếu sự kiện máy chủ','Gộp cả ba nền tảng rồi chỉ áp ngưỡng trên mức gộp'],
 correct:1,explain:[
 'Giảm số log có thể do đổi cách ghi nhận hoặc thay đổi hành vi. Chưa thể kết luận nguyên nhân từ biểu đồ.',
 'Android vượt ngưỡng. So sánh với tín hiệu độc lập giúp kiểm tra giả thuyết lỗi ghi nhận.',
 'Gộp lại cho mức lệch khoảng 8,67 điểm và che vấn đề lớn riêng trên Android.'
 ],
 why:'Tỷ lệ tổng thể có thể trông ổn dù một nhóm thiết bị đang mất tín hiệu nghiêm trọng.',
 hints:['Tìm khoảng cách lớn nhất giữa hai cột trong từng nhóm.','Chia chênh lệch số người cho số được gán trên một nền tảng ở một phiên bản.'],
 solution:'Android lệch 552 − 402 = 150 người. Tỷ lệ có log giảm từ 92% xuống 67%, tức 25 điểm phần trăm. iOS chỉ lệch 1 điểm và Web khớp.'
},
{
 id:'concept-1',type:'concept',key:'da',stage:1,title:'Một đơn có nhiều dòng hoàn tiền',level:1,skill:'Mức chi tiết và phép nối',minutes:6,
 brief:'Bảng tóm tắt số dòng theo đơn ở hai nguồn. Báo cáo cũ nối trực tiếp các dòng hàng với các lần hoàn theo mã đơn bằng LEFT JOIN. Bên trái là dòng hàng. Mỗi lần hoàn là một giao dịch riêng, kể cả khi số tiền trùng nhau.',
 columns:['Đơn','Dòng hàng','Lần hoàn'],rows:[['A',3,2],['B',2,0],['C',1,3]],
 question:'Phép nối cũ tạo bao nhiêu dòng trước khi cộng tiền?',value:11,tolerance:0,
 decision:'Cách nào tính được doanh số sau hoàn ở cấp đơn?',
 options:['Tổng hợp hai nguồn riêng theo mã đơn, nối trái và điền 0 cho đơn không hoàn','Cộng DISTINCT theo số tiền trên bảng đã nối','Chuyển sang INNER JOIN để loại dòng trống'],
 correct:0,explain:[
 'Mỗi nguồn còn một dòng mỗi đơn trước khi nối. Đơn không hoàn vẫn đóng góp doanh số.',
 'Hai giao dịch hợp lệ bằng tiền nhau sẽ bị gộp. DISTINCT theo giá trị không xác định được giao dịch trùng.',
 'Đơn B biến mất, trong khi đơn A và C vẫn bị nhân dòng.'
 ],
 why:'Phép nối nhiều với nhiều có thể làm sai cả doanh số lẫn mức hoàn.',
 hints:['Khi có hoàn, mỗi dòng hàng ghép với mọi lần hoàn của cùng đơn.','LEFT JOIN giữ một dòng cho mỗi dòng hàng không ghép được.'],
 solution:'Đơn A có 3 × 2 = 6 dòng, B giữ 2 dòng, C có 1 × 3 = 3 dòng. Tổng là 11 dòng. Phải kiểm soát mức chi tiết trước khi tính tiền.'
},
{
 id:'concept-2',type:'concept',key:'de',stage:0,title:'Đơn đã xóa xuất hiện trở lại',level:2,skill:'CDC và phát lại sự kiện',minutes:7,
 brief:'Các sự kiện được liệt kê theo thứ tự kho nhận. Khóa nghiệp vụ là cửa hàng và mã đơn. seq tăng tại nguồn theo từng khóa. Một bản tin có thể được nhận lại. UPSERT ghi trạng thái còn hiệu lực, DELETE đánh dấu xóa.',
 columns:['Cửa hàng','Đơn','seq','Thao tác'],rows:[['HN',71,1,'UPSERT'],['DN',71,1,'UPSERT'],['HN',71,2,'DELETE'],['HN',71,1,'UPSERT'],['DN',72,3,'UPSERT'],['DN',72,2,'DELETE']],
 question:'Sau khi xử lý toàn bộ luồng, còn bao nhiêu đơn có hiệu lực?',value:2,tolerance:0,
 decision:'Quy tắc nào giữ kết quả ổn định khi nhận lại lô cũ?',
 options:['Chọn lần nhận cuối theo từng cửa hàng và đơn','Bỏ mọi dòng DELETE rồi lấy seq lớn nhất','Giữ seq lớn nhất theo khóa ghép, kể cả dấu xóa, bỏ qua bản cũ'],
 correct:2,explain:[
 'Lần nhận cuối có thể là phiên bản cũ. HN-71 sẽ sống lại và DN-72 sẽ biến mất dù đã có bản mới hơn.',
 'Bỏ dấu xóa trước khi xét phiên bản khiến các đơn đã xóa xuất hiện trên báo cáo.',
 'Lưu phiên bản mới nhất kể cả với khóa đã xóa giúp chặn việc áp dụng lại trạng thái cũ.'
 ],
 why:'Đếm đúng tổng đơn vẫn có thể đi kèm danh sách đơn sai.',
 hints:['Mã 71 có mặt ở hai cửa hàng khác nhau.','Chọn phiên bản mới nhất ở nguồn trước khi xét UPSERT hay DELETE.'],
 solution:'HN-71 đã xóa ở seq 2. DN-71 còn ở seq 1 và DN-72 còn ở seq 3. Có 2 đơn. Chọn lần nhận cuối cũng cho 2 đơn nhưng sai thành phần.'
},
{
 id:'concept-3',type:'concept',key:'da',stage:2,title:'Đơn nào thật sự lệch ví?',level:2,skill:'Đối soát theo trạng thái',minutes:7,
 brief:'Kế toán chỉ kiểm tra sai lệch tiền ở các đơn đã quyết toán. Đơn chờ được theo dõi riêng cho kỳ sau. Với đơn hoàn toàn bộ, ví có thể âm do phí không hoàn lại. Tất cả số tiền trong bảng tính bằng nghìn đồng.',
 columns:['Đơn','Trạng thái','Dự kiến','Thực ghi'],rows:[['V1','Đã chốt',250,246],['V2','Chờ',180,'Chưa có'],['V3','Đã chốt',-8,-8],['V4','Đã chốt',112,116],['V5','Đã chốt',305,305]],
 question:'Có bao nhiêu đơn đã quyết toán cần mở yêu cầu điều tra sai lệch tiền?',value:2,tolerance:0,
 decision:'Bạn bàn giao gì cho kế toán?',
 options:['Đóng toàn bộ vì tổng các đơn đã chốt khớp','Gửi mã và chiều lệch từng đơn đã chốt, đặt lịch kiểm lại đơn chờ','Ghi nhận đơn chờ là thiếu tiền và loại đơn âm'],
 correct:1,explain:[
 'Hai sai khác ngược chiều bị bù trừ. Đóng sổ ngay có thể bỏ lỡ hạn khiếu nại.',
 'Kế toán có đủ thông tin để chuyển yêu cầu điều tra và giữ được danh sách cần theo dõi ở kỳ tiếp.',
 'Chưa có số ví khác với ví bằng 0. Loại đơn âm có thể bỏ mất phí hợp lệ.'
 ],
 why:'Một ngoại lệ về thời điểm ghi nhận cần cách xử lý khác với sai lệch tiền đã chốt.',
 hints:['Lọc trạng thái trước khi so sánh hai cột số tiền.','Đếm từng hiệu khác 0. Giữ cả giá trị âm khi so sánh.'],
 solution:'Thực ghi trừ dự kiến của V1 là −4, V4 là +4 nghìn đồng. V3 và V5 khớp. V2 chờ kỳ sau. Tổng cộng 2 đơn cần điều tra.'
}
];
