'use strict';
// Original interview scenarios. The first three indices per role belong to v5.
// Sources and teaching context: docs/27-content.md. All quantities are synthetic.
(()=>{
 const bank=typeof window==='undefined'?require('./interview-bank.js').INTERVIEW_BANK:window.INTERVIEW_BANK;
 bank.da.push(
  {
   title:"Tồn kho cuối ngày lặp lại trên từng phiếu",
   brief:"Lúc 23 giờ, SKU M còn 40 thùng ở kho Bắc và 25 ở kho Nam. Báo cáo ghép tồn cuối ngày vào từng phiếu xuất cùng ngày. Kho Bắc phát 3 phiếu và kho Nam phát 2. Kinh doanh cần biết có đủ 80 thùng giao ngay không. Không có giữ chỗ hay hàng đang về.",
   question:"Bạn xác nhận số lượng nào với đội bán?",
   options:["Cam kết đủ theo 170 thùng sau phép nối","Chỉ xác nhận 65 thùng và đề nghị xử lý phần thiếu","Lấy trung bình 34 thùng theo năm phiếu để tránh cộng lặp"],
   correct:1,
   feedback:["170 là tồn bị nhân với số phiếu. Kho không thể xuất lượng đã hứa.","Cộng một ảnh chụp mỗi kho cho thấy thiếu 15 thùng.","Cách này gán trọng số lớn cho kho xuất nhiều phiếu và không cho tổng hàng khả dụng."],
   followups:["Nếu tách đôi một phiếu xuất thì số tồn trên báo cáo thay đổi thế nào?","Nếu thêm một kho không có phiếu xuất, bạn giữ nó trong báo cáo bằng cách nào?","Trung bình theo phiếu trả lời câu hỏi nào và vì sao không dùng được để nhận đơn?"],
   rubric:["Chọn khóa kho, SKU, thời điểm chốt và kiểm tra tính duy nhất.","Phân biệt 40 × 3 + 25 × 2 = 170 với tồn thật 65, thiếu 15 thùng.","Dùng bảng tồn làm gốc và ghép tổng xuất đã gom theo kho, SKU, ngày."]
  },
  {
   title:"Duyệt chỉ tiêu bán kèm theo đơn",
   brief:"Báo cáo ghi 600 đơn mua máy, 350 đơn mua bao da và 210 đơn mua cả hai. Các số đã đếm theo mã đơn riêng trong từng nhóm. Quản lý yêu cầu tỷ lệ đơn mua máy có kèm bao da, ngưỡng thưởng là 40%.",
   question:"Bạn trình bày chỉ tiêu nào?",
   options:["350 trên 600, đủ thưởng","210 trên số đơn mua ít nhất một loại, chưa đủ thưởng","210 trên 600, chưa đủ thưởng"],
   correct:2,
   feedback:["Tử số gồm 140 đơn mua bao da mà không mua máy.","Tập hợp hai dòng sản phẩm dùng được cho độ phủ chung, lệch mẫu số thưởng.","Tỷ lệ bán kèm là 35%, thấp hơn ngưỡng 5 điểm phần trăm."],
   followups:["Bạn sẽ truy tìm các đơn làm phồng tỷ lệ bằng phép kiểm tra nào?","Có bao nhiêu đơn trong hợp hai tập, và nhóm nào không được vào mẫu số?","Nếu 30 đơn mua máy có thêm bao da trước giờ chốt, kết quả thay đổi thế nào?"],
   rubric:["Tử số là giao hai tập đơn. Mẫu số chỉ gồm 600 đơn mua máy.","Xác nhận 35%, còn thiếu 30 đơn bán kèm nếu mẫu số cố định.","Kiểm tra giao 210, hợp 740 và 140 đơn chỉ mua bao da."]
  },
  {
   title:"Mất dấu khách khi chuyển hệ thống",
   brief:"CRM cũ có 1.200 khách, hệ mới có 900. Mỗi hệ có khóa duy nhất. Đã đối chiếu chắc chắn 500 cặp một-một. Trong phần còn lại có 80 cặp nghi trùng, không giao nhau. Ngoài 80 cặp này không còn khả năng trùng. Quảng cáo chỉ bật khi có ít nhất 1.550 khách duy nhất.",
   question:"Bạn chốt phạm vi khách thế nào?",
   options:["Báo khoảng 1.520–1.600 và kiểm thêm trước khi bật","Dùng 1.600 vì chỉ loại các cặp chắc chắn trùng","Gộp ngay cả 80 cặp và báo chắc chắn hụt chỉ tiêu"],
   correct:0,
   feedback:["Cả hai phía ngưỡng đều có thể xảy ra. Cần xác minh thêm một phần cặp.","Mức trần có thể làm chiến dịch bật sai.","Gộp nhầm hai khách làm mất khách thật và có thể loại oan chiến dịch."],
   followups:["Xác minh tối thiểu bao nhiêu cặp chắc chắn khác nhau thì có thể bật dù tất cả cặp còn lại trùng?","Nếu 60 trong 80 cặp là trùng, đội quảng cáo có được phép bật không?","Nếu hai người cùng số liên hệ, bạn cần bằng chứng nào trước khi gộp?"],
   rubric:["Tính trần 1.600 khách và sàn 1.520 khách theo số cặp có thể trùng.","Chứng minh 30 cặp khác nhau là đủ để đạt sàn 1.550. Xác nhận 51 cặp trùng thì chắc chắn thiếu.","Dùng quy trình đối chiếu có thể kiểm toán và giữ nguyên ID gốc khi chưa chắc chắn."]
  },
  {
   title:"Tuyến giao đông nhất có nên được ưu tiên?",
   brief:"Hai tuyến có cùng chi phí bổ sung một xe. Tuyến A giao 2.000 đơn, trễ 5%. Tuyến B giao 500 đơn, trễ 14%. Thử nghiệm nội bộ ước tính thêm xe sẽ giảm tương đối 30% số đơn trễ ở A và 50% ở B. Mục tiêu duy nhất tuần tới là giảm số đơn trễ toàn mạng. Giả định sản lượng không đổi.",
   question:"Với một xe, bạn đề xuất phương án nào?",
   options:["Chọn A vì có nhiều đơn trễ hơn","Chia nửa tuần cho mỗi tuyến vì luôn tốt hơn cả hai phương án riêng","Chọn B theo số đơn trễ dự kiến tránh được"],
   correct:2,
   feedback:["100 đơn trễ ở A chỉ giảm được khoảng 30.","Chưa có dữ liệu về hiệu quả khi chia xe hay chi phí đổi tuyến.","B dự kiến tránh 35 đơn trễ, hơn A 5 đơn. Cần theo dõi liệu chênh lệch này có bền."],
   followups:["Nếu hiệu quả tại A chỉ đạt 30%, cần bao nhiêu đơn trễ ban đầu để vượt B?","Nếu hiệu quả tuyến tính theo số ngày, bạn ước tính phần giảm khi chia đều xe ra sao?","Nếu hiệu quả tại B chỉ đạt 40%, bạn đổi đề xuất thế nào và kiểm tra điều gì?"],
   rubric:["Đổi tỷ lệ thành 100 và 70 đơn trễ ban đầu.","So 30 với 35 đơn tránh được. Khi hiệu quả B còn 40%, B chỉ tránh được 28.","Nêu bất định của ước tính và theo dõi sản lượng cùng số trễ sau can thiệp."]
  },
  {
   title:"Khảo sát hài lòng chỉ đến được một nhóm",
   brief:"Đội chăm sóc có 800 lượt chat và 200 cuộc gọi. Chat nhận 80 phản hồi với 72 hài lòng. Điện thoại nhận 100 phản hồi với 60 hài lòng. Mục tiêu là ước lượng tỷ lệ hài lòng theo lượt liên hệ nếu người trả lời đại diện cho từng kênh.",
   question:"Bạn báo số nào kèm giới hạn nào?",
   options:["73,33% và coi mọi lượt đều có khả năng trả lời như nhau","84% theo cơ cấu lượt liên hệ, còn rủi ro không phản hồi trong mỗi kênh","75% vì mỗi kênh cần một phiếu ngang nhau"],
   correct:1,
   feedback:["Đây là tỷ lệ trong người trả lời. Cuộc gọi có tỷ trọng lớn bất thường trong mẫu.","Trọng số 80% và 20% khôi phục cơ cấu của 1.000 lượt, nhưng không sửa thiên lệch bên trong từng kênh.","Cho hai kênh trọng số bằng nhau làm tăng ảnh hưởng của kênh điện thoại."],
   followups:["Bạn giải thích thế nào khi tỷ lệ phản hồi theo kênh lệch nhau năm lần?","Nếu khách chat không trả lời kém hài lòng hơn, bạn kiểm chứng điều đó ra sao?","Cần thay đổi mục tiêu báo cáo thế nào để 75% trở thành một chỉ số phù hợp?"],
   rubric:["Phân biệt tỷ lệ phản hồi 10% và 50% với tỷ lệ hài lòng 90% và 60%.","Tính 0,8 × 90% + 0,2 × 60% = 84%.","Đề xuất lấy mẫu ngẫu nhiên nhóm chưa phản hồi từng kênh để đo độ nhạy."]
  }
 );
 bank.de.push(
  {
   title:"Chạy bù mà không đụng lô đang ghi",
   brief:"Năm ngày 01–05 có lần chạy mới nhất lần lượt là thành công, thất bại, đang chạy, đang chờ và chưa từng chạy. Quy tắc của bộ lập lịch theo ngày tương ứng chế độ failed của Airflow. Đội trực cần bổ sung ngày thiếu hoặc thất bại, giữ ngày thành công.",
   question:"Bạn đưa những ngày nào vào danh sách dự kiến tạo lượt mới?",
   options:["Ngày 02 và 05, theo dõi riêng 03 và 04","Ngày 02 đến 05 để xử lý hết phần chưa thành công","Chỉ ngày 02 vì 05 chưa có lỗi nào"],
   correct:0,
   feedback:["Ngày 02 cần xử lý lại và 05 cần chạy lần đầu. Trạng thái thật có thể đổi sau lúc xem trước.","Không tạo lượt mới cho ngày đang chạy hoặc đang xếp hàng.","Ngày chưa có lần chạy cũng đủ điều kiện, bỏ sót sẽ để hổng dữ liệu."],
   followups:["Nếu ngày 03 chuyển sang thất bại sau lúc xem trước, bạn xác nhận phạm vi thực chạy ra sao?","Tự khởi động thêm tác vụ cho ngày 03 có thể gây xung đột ghi nào?","Bạn phát hiện ngày chưa có bản ghi chạy từ đâu khi truy vấn lịch sử chỉ trả về bốn ngày?"],
   rubric:["So năm ngày theo lịch với trạng thái lần chạy mới nhất từng ngày.","Chọn 02 và 05 tại thời điểm quan sát. Giữ 01, theo dõi 03 và 04.","Xem trước, kiểm lại khi tạo lượt, giới hạn chạy đồng thời và đối soát sau chạy."]
  },
  {
   title:"Cảnh báo độ mới bị một bản tin che khuất",
   brief:"Lúc 10:00 cùng múi giờ, thời điểm nhận mới nhất ở ba cửa hàng A, B, C là 09:58, 09:12 và 09:42. Hợp đồng dừng cấp số mới cho từng cửa hàng nếu quá 30 phút, tiếp tục cấp các cửa hàng đủ điều kiện. Cả ba đều phải gửi mỗi 5 phút.",
   question:"Bạn xử lý báo cáo hiện tại ra sao?",
   options:["Công bố toàn bộ vì mốc nhận mới nhất chỉ cách 2 phút","Tạm giữ số mới của B, gắn mốc cuối cùng và kiểm tra luồng từng cửa hàng","Dừng cả ba vì ít nhất một cửa hàng trễ"],
   correct:1,
   feedback:["MAX toàn bảng bị A chi phối, bỏ sót B.","B đã trễ 48 phút. C chưa chạm ngưỡng dừng nhưng có dấu hiệu chậm cần kiểm tra.","Đóng A và C làm gián đoạn phạm vi vẫn được phép dùng."],
   followups:["Nếu B mất toàn bộ dữ liệu trong ngày, truy vấn của bạn có còn hiển thị B không?","Nếu B gửi lại bản tin từ hôm qua vào 10:01 thì bạn kiểm thêm mốc nào?","Làm thế nào tránh cho người đọc hiểu nhầm tổng toàn chuỗi khi chỉ công bố một phần?"],
   rubric:["Tính tuổi theo nguồn A, B, C lần lượt 2, 48 và 18 phút.","Giữ số B và cảnh báo tổng thiếu phạm vi. Đối chiếu lịch nguồn để nhận diện nguồn vắng.","So thời gian sự kiện, thời gian nhận và tính liên tục của các khoảng gửi."]
  },
  {
   title:"Sửa dữ liệu lịch sử trên bảng tích lũy",
   brief:"Chỉ tiêu của ngày D là tổng 7 ngày gồm D và sáu ngày trước. Nguồn ngày 10 và ngày 13 vừa sửa. Đã công bố đến hết ngày 22, không có thay đổi khác. Mỗi phân vùng có thể dựng lại từ dữ liệu gốc.",
   question:"Đâu là phạm vi đầu ra nhỏ nhất cần xét chạy lại?",
   options:["Chỉ ngày 10 và 13 vì nguồn ngoài hai ngày này không đổi","Từ ngày 04 đến 19 vì cần đọc thêm sáu ngày trước","Từ ngày 10 đến 19 và đọc nguồn từ ngày 04"],
   correct:2,
   feedback:["Các ngày sau vẫn sử dụng số cũ từ ngày bị sửa.","Đã nhầm cửa sổ đầu vào cần đọc với tập phân vùng đầu ra phải ghi.","Hai cửa sổ ảnh hưởng 10–16 và 13–19 hợp thành 10 ngày."],
   followups:["Vì sao ngày 16 có thể chịu ảnh hưởng của cả hai lần sửa?","Bạn tách phạm vi đọc và phạm vi ghi như thế nào trong kế hoạch chạy bù?","Bạn kiểm tra hai biên 09 và 20 cùng phần giao của hai cửa sổ ra sao?"],
   rubric:["Nhận diện hợp ngày 10–16 và 13–19, không cộng trùng bốn ngày giao nhau.","Đọc ngày 04–19 để dựng 10 đầu ra, giữ ngày 09 và 20 nguyên trạng.","So sánh tổng mới với chênh lệch nguồn theo từng cửa sổ rồi chuyển bản."]
  },
  {
   title:"Một khách được gán hai hạng tại nửa đêm",
   brief:"Bảng lịch sử hạng khách lưu thời điểm hiệu lực theo khoảng nửa kín [từ, đến). Hạng Bạc hết hiệu lực 00:00 ngày 15, hạng Vàng bắt đầu đúng thời điểm đó. Một giao dịch 600.000 đồng lúc 00:00 ngày 15 được cả hai hạng nhận sau khi nối bằng BETWEEN. Mọi mốc đã cùng múi giờ.",
   question:"Cách sửa nào giữ đúng giao dịch và hạng lịch sử?",
   options:["Dùng thời điểm >= từ và < đến, xử lý riêng khoảng chưa có ngày kết thúc","Chọn bản có ngày bắt đầu sớm nhất trong các bản khớp","Chia đều 300.000 đồng cho mỗi hạng để giữ tổng"],
   correct:0,
   feedback:["Giao dịch ở biên thuộc Vàng. Còn cần kiểm tra khoảng trống và chồng lấn trong bảng hạng.","Quy tắc này gán cho hạng đã hết hiệu lực.","Tổng có thể khớp nhưng cả hai báo cáo theo hạng đều sai."],
   followups:["Nếu lịch sử có hai khoảng thực sự chồng lên nhau, bạn phát hiện và cách ly những giao dịch nào?","Nếu giao dịch đến muộn ba ngày, bạn dùng thời điểm nào để nối hạng?","Bạn dựng phép kiểm tra nào bắt được lỗi dù tổng vẫn là 600.000 đồng?"],
   rubric:["Phép nối cũ ghi nhận 1.200.000 đồng. Kết quả đúng là một dòng 600.000 đồng cho Vàng.","Nêu quy ước đầu đóng cuối mở và cách xử lý ngày kết thúc rỗng.","Kiểm một giao dịch khớp đúng một bản lịch sử, kể cả ở biên."]
  },
  {
   title:"Giải phóng hàng chờ trước giờ chốt",
   brief:"Còn 40 phút trước khi giao báo cáo. Hàng chờ có 96.000 sự kiện, nguồn thêm đều 1.200 mỗi phút. Mỗi worker xử lý 1.000 mỗi phút. Kho chỉ tiếp nhận tối đa 4.200 mỗi phút. Bỏ qua thời gian khởi động, các worker chia tải đều.",
   question:"Cần ít nhất bao nhiêu worker để hết tồn trước hạn?",
   options:["Ba worker vì xử lý được 120.000 sự kiện trong 40 phút","Bốn worker vì tốc độ rút hàng chờ đạt 2.800 mỗi phút","Năm worker để đạt 5.000 mỗi phút tại kho"],
   correct:1,
   feedback:["Sau khi trừ đầu vào mới, ba worker chỉ giải phóng 72.000 sự kiện trong 40 phút.","Bốn worker xử lý 4.000 mỗi phút và có thể giải phóng tồn sau khoảng 34,3 phút.","Trần kho chặn mức 5.000. Số worker này cũng không phải tối thiểu."],
   followups:["Hết 40 phút còn bao nhiêu sự kiện nếu giữ ba worker?","Nếu đầu vào tăng lên 2.000 mỗi phút ngay từ đầu, bạn có còn cam kết hạn cũ không?","Khi thông lượng dừng ở 4.200, thêm worker ảnh hưởng gì tới hàng chờ và chi phí?"],
   rubric:["Cần thông lượng trên 3.600 mỗi phút để xong trước hạn.","Ba worker còn tồn 24.000. Bốn worker xong trong khoảng 34,3 phút.","Nếu đầu vào là 2.000, trần rút tồn chỉ 2.200 mỗi phút. Cảnh báo sớm và thương lượng phạm vi."]
  }
 );
 bank.ds.push(
  {
   title:"Dự báo nào đáng dùng để đặt hàng?",
   brief:"Quy ước chi phí thiếu một hộp là 40.000 đồng và dư một hộp là 5.000 đồng. Trên cùng kỳ kiểm tra, mô hình A tạo tổng thiếu 30, dư 10. Mô hình B thiếu 10, dư 60. Chi phí tuyến tính, không có chi phí khác.",
   question:"Mục tiêu duy nhất là giảm tổng chi phí. Bạn chọn gì?",
   options:["A vì tổng lỗi tuyệt đối thấp hơn","B vì chi phí kỳ kiểm tra thấp hơn","A vì sai số có dấu gần 0 hơn"],
   correct:1,
   feedback:["A lệch 40 hộp nhưng lỗi thiếu đắt gấp tám lần lỗi dư.","B tốn 700.000 đồng so với 1.250.000 đồng của A trong kỳ.","Sai số có dấu cho phép hai loại lỗi bù nhau dù chi phí đều dương."],
   followups:["Hai loại lỗi phải có mức giá nào thì tổng lỗi tuyệt đối mới phản ánh đúng chi phí?","Giữ giá dư 5.000 đồng, giá thiếu bao nhiêu thì hai mô hình hòa nhau?","Bạn có thể nêu ví dụ sai số có dấu bằng 0 nhưng vẫn phát sinh chi phí không?"],
   rubric:["So tổng chi phí 1.250.000 và 700.000 đồng, chênh 550.000 đồng.","Từ 20 lần thiếu đổi lấy 50 lần dư, suy ra điểm hòa là 12.500 đồng mỗi hộp thiếu.","Kiểm tra độ ổn định theo kỳ, cửa hàng và giả định giá thiếu trước khi áp dụng."]
  },
  {
   title:"Người dùng biến mất sau khi chia nhóm",
   brief:"Sổ gán thử nghiệm ghi đúng 5.000 người mỗi nhánh. Mỗi người được gán một lần. Báo cáo chỉ giữ người gửi log và còn 5.000 người A với 500 đơn, 4.000 người B với 480 đơn. Mỗi người tối đa một đơn. Chưa có số đơn của người thiếu log.",
   question:"Bạn xử lý đề xuất phát hành B vì 12% cao hơn 10% thế nào?",
   options:["Phát hành vì hai tỷ lệ trong người có log đều tính được","Loại ngẫu nhiên 1.000 người A để hai bảng cân bằng","Chưa phát hành, đối chiếu giao dịch độc lập trên toàn bộ người đã gán"],
   correct:2,
   feedback:["Mất log sau gán có thể khiến người còn lại ở B khác A.","Lấy bớt A không khôi phục được hành vi của những người thiếu log bên B.","Thiếu 1.000 người ở B có thể đảo chiều so sánh. Cần tìm bước làm mất họ."],
   followups:["Nếu toàn bộ người thiếu log đều không đặt hàng, hiệu ứng còn cùng dấu không?","Tại sao số người bằng nhau sau khi cắt vẫn chưa đảm bảo so sánh đúng?","Trong 1.000 người thiếu log, tối thiểu bao nhiêu người mua để B cao hơn A về tỷ lệ quan sát trên người được gán?"],
   rubric:["Phân biệt sổ gán cân bằng và bảng sau lọc mất 20% người B.","Nếu không có đơn bị thiếu, B đạt 9,6%. Cần thêm 21 người mua để vượt 500 đơn.","Tìm sai lệch theo thiết bị và bước lọc, khôi phục chỉ tiêu từ giao dịch độc lập rồi đánh giá bất định."]
  },
  {
   title:"Độ chính xác cao nhưng dự báo lệch xác suất",
   brief:"Trong 1.000 hồ sơ đã đủ nhãn, mô hình đưa xác suất 80% cho 200 hồ sơ và 10% cho 800 hồ sơ. Nhóm đầu ghi nhận 110 sự kiện, nhóm sau 130. Vận hành cần dự trù số sự kiện riêng từng nhóm.",
   question:"Bạn khuyến nghị điều gì trước khi dùng xác suất cho phân bổ?",
   options:["Kiểm tra hiệu chỉnh từng nhóm vì tổng khớp có thể che lệch ngược chiều","Chấp thuận cả hai nhóm vì dự báo tổng đúng 240","Đảo thứ hạng vì nhóm điểm thấp có nhiều sự kiện tuyệt đối hơn"],
   correct:0,
   feedback:["Nhóm cao dự báo dư 50 và nhóm thấp dự báo thiếu 50. Tổng khớp không bảo vệ phân bổ.","Vận hành có thể đặt dư nguồn lực ở nhóm cao và thiếu ở nhóm thấp.","Tỷ lệ thực nhóm cao vẫn lớn hơn nhóm thấp. Quy mô hai nhóm khác nhau."],
   followups:["Nếu phải báo một chỉ số sai lệch tuyệt đối có trọng số theo hai nhóm, bạn tính thế nào?","Khi hai đội không chia sẻ nhân lực được, sai lệch theo từng đội có hệ quả gì?","Tỷ lệ thực của hai nhóm có ủng hộ việc đảo thứ hạng không?"],
   rubric:["Dự báo lần lượt 160 và 80 sự kiện. Quan sát 110 và 130.","Tính tỷ lệ thực 55% và 16,25%, sai lệch tuyệt đối có trọng số 10 điểm phần trăm.","Phân biệt khả năng xếp hạng và độ tin cậy của xác suất. Đánh giá lại hiệu chỉnh trên kỳ độc lập."]
  },
  {
   title:"Tăng chuyển đổi hay chỉ chọn người vốn sẽ mua?",
   brief:"Thử nghiệm ngẫu nhiên trong từng phân khúc có 1.000 người nhận và 1.000 người đối chứng mỗi phân khúc. Khách thân thiết mua 44% khi nhận ưu đãi, 42% khi không nhận. Khách mới mua 18% và 11%. Tuần tới chỉ được gửi cho 1.000 người của một phân khúc. Lợi ích mỗi đơn tăng thêm và chi phí mỗi lượt gửi bằng nhau giữa nhóm.",
   question:"Chọn phân khúc nào nếu tối đa hóa ước lượng điểm về số đơn tăng thêm?",
   options:["Khách thân thiết vì 44% là tỷ lệ mua cao nhất","Khách mới vì chênh lệch so với đối chứng lớn hơn","Chọn theo tỷ lệ chuyển đổi chung của cả hai nhánh gộp lại"],
   correct:1,
   feedback:["Phần lớn đơn trong nhóm thân thiết có thể xảy ra ngay cả khi không gửi.","Ước tính tăng 70 đơn ở khách mới so với 20 đơn ở khách thân thiết.","Gộp nhánh gửi và đối chứng xóa mất đối chiếu cần thiết để đo tác động."],
   followups:["Trong 440 đơn của khách thân thiết, ước lượng bao nhiêu đơn vẫn xảy ra nếu không gửi?","Bạn kiểm tra độ chắc chắn của chênh lệch tác động giữa hai nhóm ra sao?","Nếu xác suất nhận ưu đãi thay đổi theo nhóm, bạn còn có thể so tỷ lệ gộp trực tiếp không?"],
   rubric:["Ước lượng tác động 2 và 7 điểm phần trăm trong từng phân khúc.","Diễn giải chênh 50 đơn tăng thêm trên 1.000 lượt gửi theo ước lượng điểm.","Đánh giá khoảng bất định cho hiệu hai tác động và tính đại diện trước khi mở rộng."]
  },
  {
   title:"Sai đơn vị phân tích trong thử nghiệm cửa hàng",
   brief:"Thử nghiệm gán ngẫu nhiên 40 cửa hàng vào hai nhánh, mỗi nhánh 20 cửa hàng. Mỗi cửa hàng có đúng 100 giao dịch. Ước tính tương quan nội cụm của chỉ tiêu là 0,10. Với cụm bằng nhau dùng hệ số thiết kế 1 + (m − 1) × tương quan, m là cỡ cụm. Báo cáo đang coi cả 4.000 giao dịch độc lập.",
   question:"Bạn đề xuất cách đọc độ bất định nào?",
   options:["Giữ phân tích từng giao dịch độc lập vì đã ngẫu nhiên hóa","Dùng 367 làm số cửa hàng mới và tính kiểm định như gán độc lập","Phân tích theo cửa hàng hoặc điều chỉnh sai số theo cụm và tôn trọng cách gán"],
   correct:2,
   feedback:["Gán ở cấp cửa hàng tạo nhóm giao dịch dùng chung can thiệp và bối cảnh.","Cỡ mẫu hiệu dụng chỉ là xấp xỉ theo đơn vị giao dịch. Không có thêm cửa hàng được gán.","Chỉ có 40 đơn vị ngẫu nhiên. Cần xét hiệu chỉnh mẫu nhỏ hoặc suy luận theo phép gán."],
   followups:["Hệ số thiết kế cho biết sai số chuẩn ngây thơ có thể nhỏ hơn bao nhiêu lần?","Nếu thực hiện kiểm định hoán vị, bạn sẽ hoán đổi nhãn ở cấp nào?","Nếu cửa hàng có số giao dịch rất khác nhau, bạn cần xác định đại lượng mục tiêu nào trước khi chọn trọng số?"],
   rubric:["Tính hệ số 10,9, cỡ mẫu hiệu dụng xấp xỉ 367 giao dịch và hệ số sai số chuẩn xấp xỉ 3,30.","Giữ đúng 40 cửa hàng khi mô phỏng phép gán. Không thay số cụm bằng 367.","Phân biệt kết quả cho cửa hàng trung bình với giao dịch trung bình và nêu giới hạn số cụm."]
  }
 );
 if(typeof module!=='undefined'&&module.exports)module.exports={INTERVIEW_BANK:bank};
})();
