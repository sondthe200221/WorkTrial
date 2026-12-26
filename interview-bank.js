'use strict';
// Synthetic interviews. Each option has its own follow-up, feedback stays in the debrief.
(typeof window==='undefined'?module.exports:window).INTERVIEW_BANK={
 da:[
  {
   title:'Tỷ lệ mua lại giảm một nửa?',
   brief:'Trưởng nhóm tăng trưởng muốn dừng chiến dịch vì tỷ lệ mua lại trong 30 ngày giảm. Nhóm tháng 5 có 180 trên 1.000 khách mua lại, nhóm tháng 6 có 90 trên 1.000. Ngày chốt là cuối 30/6. Khách vào nhóm khi mua lần đầu, kỳ theo dõi bắt đầu từ ngày tiếp theo.',
   question:'Trong cuộc họp chiều nay bạn kiến nghị điều gì?',
   options:['Dừng chiến dịch vì tỷ lệ đã giảm 9 điểm phần trăm','Nhân đôi tỷ lệ tháng 6 vì thời gian quan sát trung bình khoảng nửa tháng','Chưa dừng vì chỉ số này, so lại cùng cửa sổ trên khách đã đủ thời gian'],
   correct:2,
   feedback:['Khách vào cuối tháng 6 gần như chưa có cơ hội mua lại. Cắt chiến dịch có thể loại nhầm nguồn khách tốt.','Lần mua tiếp theo có thể dồn vào ngày nhận lương. Ngoại suy tuyến tính chưa có cơ sở.','So cùng tuổi của nhóm khách giúp tách độ trễ quan sát. Vẫn cần xem phân bổ ngày gia nhập và kênh.'],
   followups:['Một khách mua lần đầu ngày 29/6 có mấy ngày để mua lại và điều đó ảnh hưởng quyết định dừng thế nào?','Nếu phần lớn khách quay lại vào tuần thứ tư, bạn kiểm tra giả định ngoại suy ra sao?','Sếp cần một con số trước 16 giờ. Bạn sẽ tính chỉ số tạm nào, giữ ai trong mẫu và hẹn khi nào chốt lại?'],
   rubric:['Nêu rõ 18% và 9% là tỷ lệ quan sát được, chưa so sánh được ở mốc 30 ngày.','Đề xuất so 7 ngày trên khách đủ 7 ngày ở cả hai tháng và cảnh báo thay đổi cơ cấu khách.','Chốt lại sau khi đủ dữ liệu đến hết 30/7 và tách quyết định ngân sách khỏi suy luận nhân quả.']
  },
  {
   title:'Từng kênh đều tăng mà cả trang lại giảm',
   brief:'Mỗi lượt truy cập thuộc đúng một kênh. Tuần trước kênh tìm kiếm có 80 đơn trên 800 lượt và quảng cáo có 4 trên 200. Tuần này hai con số là 22 trên 200 và 24 trên 800. Trưởng sản phẩm hỏi liệu bản giao diện mới có làm giảm chuyển đổi.',
   question:'Bạn trình bày kết luận nào?',
   options:['Tỷ lệ chung giảm do cơ cấu lượt truy cập thay đổi, cần tách hiệu ứng giao diện','Hai kênh đều tăng nên giao diện mới đã cải thiện chuyển đổi','Tỷ lệ chung giảm nên hoàn tác giao diện ngay'],
   correct:0,
   feedback:['Ở cùng cơ cấu tuần trước, tỷ lệ tuần này là 9,4%. Chưa có đối chứng để quy cho giao diện.','So trước và sau trong từng kênh vẫn còn biến động về tệp khách và mùa vụ.','Hoàn tác giao diện không giải quyết việc tỷ trọng quảng cáo tăng từ 20% lên 80%.'],
   followups:['Nếu giữ cơ cấu tuần trước, tỷ lệ tuần này là bao nhiêu và bằng chứng nào còn thiếu để đánh giá giao diện?','Nếu giám đốc hỏi vì sao tổng đơn giảm 38, bạn giải thích thế nào và kiểm tra tác động giao diện ra sao?','Nếu hoàn tác nhưng lưu lượng vẫn như tuần này, bạn dự kiến tỷ lệ nào khi dùng lại hiệu suất từng kênh cũ?'],
   rubric:['Tính tỷ lệ chung từ 8,4% xuống 4,6% trong khi mỗi kênh tăng 1 điểm phần trăm.','Giữ cơ cấu cũ được 9,4% ở hiệu suất mới. Giữ cơ cấu mới được 3,6% ở hiệu suất cũ.','Đề nghị thử nghiệm có đối chứng hoặc thừa nhận chưa tách được thay đổi về tệp khách.']
  },
  {
   title:'Chốt doanh thu trước giờ trả thưởng',
   brief:'Đơn A có hai dòng hàng 300.000 và 200.000 đồng. Hai khoản hoàn đã duyệt có mã riêng, mỗi khoản 50.000 đồng ở cấp đơn. Bảng thưởng nối hai bảng theo mã đơn rồi cộng tiền hàng trừ tiền hoàn. Hệ thống báo 800.000 đồng cho A. Không có thuế hay phí.',
   question:'Bạn xử lý bảng thưởng hôm nay như thế nào?',
   options:['Giữ phép nối và loại số tiền trùng ở cả hai tổng','Tạm giữ phần bị ảnh hưởng, cộng riêng từng bảng theo đơn rồi đối chiếu lại','Chia đôi số tiền thuần của mọi đơn có nhiều dòng'],
   correct:1,
   feedback:['Hai lần hoàn hợp lệ có số tiền bằng nhau. Loại theo giá trị sẽ ghi thừa 50.000 đồng.','Tổng tiền hàng 500.000 trừ tổng hoàn 100.000 còn 400.000 đồng. Cần rà soát cả lô trước khi trả.','Hệ số nhân phụ thuộc số dòng ở mỗi bảng. Chia đôi chỉ tình cờ đúng với A.'],
   followups:['Hai khoản hoàn cùng giá trị nhưng khác mã. Bạn giữ bản ghi nào và dùng khóa nào để phát hiện ghi nhận lặp?','Nếu một đơn chưa hoàn lần nào, bạn nối thế nào để giữ doanh thu và kiểm tra trước khi mở chi thưởng?','Giả sử đơn B có ba dòng hàng và một lần hoàn, phép chia đôi còn đúng không? Hãy cho một ví dụ số.'],
   rubric:['Truy được bốn dòng sau phép nối và mức ghi thừa 400.000 đồng cho A.','Kiểm mã hoàn, tổng hợp hai nguồn về cấp đơn rồi nối trái và xử lý đơn không hoàn.','Đối chiếu số đơn và từng tổng thành phần, gửi phạm vi bị ảnh hưởng cho bộ phận trả thưởng.']
  }
 ],
 de:[
  {
   title:'Mất bản ghi khi chuyển trang',
   brief:'Tác vụ đọc tăng dần theo updated_at, mỗi trang 500 dòng. Có 620 dòng cùng mốc 08:00:00, khóa id duy nhất. Tác vụ đọc trang đầu rồi lưu mốc này và tìm updated_at lớn hơn mốc đã lưu. Nguồn cho phép đọc một ảnh chụp nhất quán trong cả lượt.',
   question:'Bạn chọn cách nào để lấy hết dữ liệu và chạy tiếp được sau lỗi?',
   options:['Dùng điều kiện lớn hơn hoặc bằng, vẫn chỉ lưu thời gian','Sắp theo cặp thời gian và id, lưu cả cặp sau khi ghi đích thành công','Nâng kích thước trang lên 1.000 và giữ điều kiện hiện tại'],
   correct:1,
   feedback:['Trang đầu có thể được đọc mãi khi 500 dòng đầu cùng giờ và thứ tự ổn định.','Con trỏ có thứ tự toàn phần trong ảnh chụp, tránh bỏ 120 dòng. Ghi đích vẫn cần chịu được phát lại.','Hôm nay vừa đủ chỗ nhưng một lô lớn hơn 1.000 dòng cùng giờ sẽ lặp lỗi.'],
   followups:['Khi cùng 500 id luôn được trả lại, bạn chứng minh tác vụ tiến lên sau mỗi trang như thế nào?','Nếu đích đã ghi xong nhưng tiến trình chết trước khi lưu con trỏ, bạn tránh ghi trùng thế nào?','Nếu nguồn cập nhật đồng loạt 50.000 dòng cùng giây, bạn sẽ thiết kế con trỏ nào thay cho việc tăng giới hạn?'],
   rubric:['Chỉ ra 120 dòng có thể mất trong lượt hiện tại.','Lọc cặp lớn hơn cặp đã lưu và sắp tăng theo cùng cặp trên một ảnh chụp nhất quán.','Ghi đích có thể chạy lại an toàn, lưu con trỏ sau khi ghi hoặc trong cùng giao dịch và đối soát khóa.']
  },
  {
   title:'Bản tin đổi đơn vị tiền',
   brief:'Ứng dụng cũ gửi amount theo đồng. Phiên bản mới gửi theo nghìn đồng, cùng kiểu số nguyên. Trong 10.000 bản tin có 7.000 bản cũ, 2.900 bản mới và 100 bản thiếu phiên bản. Kho có bản gốc. Quy định cấm phát hành báo cáo tài chính thiếu giao dịch.',
   question:'Bạn làm gì trước giờ phát hành?',
   options:['Nhân 1.000 cho mọi giá trị nhỏ hơn 1.000 rồi phát hành','Tạm bỏ 100 bản thiếu phiên bản và phát hành phần còn lại','Chuẩn hóa theo phiên bản, cách ly bản chưa rõ và giữ báo cáo đến khi đối soát đủ'],
   correct:2,
   feedback:['Hai đơn vị có thể có cùng giá trị số. Ngưỡng theo độ lớn gây sai lệch âm thầm.','Độ phủ 99% theo số bản tin không đảm bảo giá trị còn thiếu nhỏ và vi phạm yêu cầu phát hành.','Giữ dữ liệu gốc cho phép xác nhận đơn vị, tái xử lý đúng lô và đối soát trước khi mở báo cáo.'],
   followups:['Bản tin 500 có thể là 500 đồng hoặc 500.000 đồng. Nguồn nào giúp phân biệt mà không suy đoán?','Bạn báo cáo thế nào khi 1% bản tin còn thiếu có thể chiếm phần lớn doanh thu?','Ứng dụng đã gửi lại 100 bản tin đúng phiên bản. Làm sao chứng minh không có bản ghi nào bị nhân hệ số hai lần?'],
   rubric:['Phân biệt độ phủ 99% theo số lượng với tỷ trọng tiền chưa biết.','Dựa vào hợp đồng dữ liệu, giữ bản gốc và khôi phục phiên bản từ nguồn có thẩm quyền.','Tái tạo từ bản gốc theo khóa giao dịch, so tổng theo phiên bản và số khóa trước khi phát hành.']
  },
  {
   title:'Bản vá làm hai báo cáo lệch nhau',
   brief:'Hai bảng doanh số và hoa hồng phải công bố cùng phiên bản. Lúc 08:45 bản mới của doanh số đã đạt kiểm tra, hoa hồng còn thiếu một tỉnh. Bản cũ đầy đủ. Kho hỗ trợ đổi một con trỏ phiên bản nguyên tử. Báo cáo đọc hai bảng trong hai câu lệnh riêng.',
   question:'Bạn phát hành bản vá theo phương án nào?',
   options:['Giữ bản cũ, sửa đủ hai bảng rồi đổi con trỏ và cố định phiên bản cho mỗi lượt đọc','Phát hành doanh số trước và ghi chú độ trễ của hoa hồng','Đổi con trỏ khi cả hai bảng đủ, để mỗi câu lệnh tự lấy phiên bản mới nhất'],
   correct:0,
   feedback:['Cố định phiên bản cho cả lượt đọc tránh việc báo cáo lấy doanh số cũ và hoa hồng mới khi chuyển phiên bản.','Người xem có thể đối chiếu hai kỳ dữ liệu khác nhau dù đã có ghi chú.','Con trỏ đổi nguyên tử nhưng hai lần đọc con trỏ vẫn có thể thấy hai giá trị khác nhau.'],
   followups:['Một người đã mở báo cáo trước lúc đổi phiên bản. Khi nào bạn có thể dọn bản cũ mà không làm hỏng lượt đọc đó?','Nếu quản lý vùng chốt thưởng giữa hai lần cập nhật, bạn nhận diện và thu hồi các báo cáo nào?','Hãy kể thứ tự ba thao tác đủ để tạo báo cáo trộn phiên bản dù đổi con trỏ nguyên tử.'],
   rubric:['Mô tả thứ tự đọc doanh số cũ, đổi con trỏ, đọc hoa hồng mới.','Đối soát đủ tỉnh, khóa và tổng trước khi công bố. Mỗi lượt đọc dùng chung một mã phiên bản.','Giữ bản cũ cho lượt đọc đang chạy và khả năng quay lui, theo dõi phiên bản trên báo cáo.']
  }
 ],
 ds:[
  {
   title:'Mô hình nào vừa sức đội chăm sóc?',
   brief:'Đội chăm sóc chỉ gọi được 200 khách mỗi ngày. Mỗi khách thực sự có nguy cơ cao được gọi mang lại lợi ích kỳ vọng 80.000 đồng trước chi phí. Mỗi cuộc gọi tốn 10.000 đồng. Trên mẫu đánh giá độc lập đại diện cho một ngày, X phát hiện đúng 120 trong 200 khách đầu, Y đúng 105 trong 200. Y có AUC cao hơn. Không xét chi phí khác.',
   question:'Theo mục tiêu tối đa lợi ích kỳ vọng ở hạn mức 200 cuộc, bạn chọn gì để thử nghiệm?',
   options:['Chọn X vì lợi ích ở 200 khách đầu cao hơn','Chọn Y vì AUC cao hơn trên toàn bộ tập khách','Chia đều 100 cuộc mỗi mô hình và mặc định lợi ích bằng trung bình hai mô hình'],
   correct:0,
   feedback:['X ước đạt 7,6 triệu đồng, Y đạt 6,4 triệu. Đây là ước lượng từ mẫu theo giả định về giá trị cuộc gọi.','AUC xét nhiều ngưỡng trong khi đội chỉ xử lý được 200 khách đầu.','Chưa biết độ chính xác ở 100 khách đầu và lượng khách trùng giữa hai danh sách.'],
   followups:['Nếu 80.000 đồng chỉ là dự báo, bạn thiết kế đối chứng nào để kiểm tra cuộc gọi thực sự giữ được khách?','Hãy tính chênh lệch lợi ích tại hạn mức thực tế và cho biết khi nào bạn xem xét lại Y.','Trước khi ghép hai danh sách, bạn cần biết gì về phần giao và thứ hạng của khách?'],
   rubric:['Tính lợi ích ròng của X và Y, chênh 1,2 triệu đồng tại 200 cuộc.','Giải thích vì sao AUC không bảo đảm chất lượng nhóm đầu danh sách.','Tách khả năng dự báo khỏi tác động của gọi điện, đề xuất thử ngẫu nhiên có nhóm đối chứng.']
  },
  {
   title:'Dự báo tốt bất thường trước giờ chạy thật',
   brief:'Lúc 09:00 hệ thống cần dự báo đơn nào sẽ giao muộn vào buổi chiều. Mô hình dùng trạng thái khiếu nại cuối ngày và tổng số lần đổi lịch trong ngày. Kiểm thử chia ngẫu nhiên cho độ chính xác 98%. Nhật ký lưu cả giờ sự kiện và giờ kho nhận.',
   question:'Bạn yêu cầu kiểm tra gì trước khi đưa điểm dự báo cho điều phối?',
   options:['Đổi cách chia theo ngày, giữ nguyên dữ liệu cuối ngày','Dựng lại đặc trưng có thể biết lúc 09:00, kiểm thử trên các ngày về sau','Bỏ khiếu nại nhưng giữ tổng số lần đổi lịch cả ngày'],
   correct:1,
   feedback:['Chia theo thời gian không loại được dữ liệu tương lai nằm ngay trong từng dòng.','Đánh giá theo đúng thông tin sẵn có tại giờ ra quyết định giúp kiểm tra chênh lệch giữa huấn luyện và vận hành.','Đổi lịch sau 09:00 vẫn là thông tin tương lai. Điểm ngoại tuyến có thể quá lạc quan.'],
   followups:['Nếu dòng kiểm thử hôm sau vẫn chứa khiếu nại lúc 17 giờ, việc đổi ngày chia mẫu đã xử lý được gì?','Một sự kiện xảy ra lúc 08:55 nhưng đến kho lúc 09:04. Bạn đưa nó vào lần tính nào và giám sát điều gì?','Nếu tài xế đổi lịch lúc 13 giờ, bạn viết điều kiện nào để đặc trưng sáng hôm đó tái tạo được?'],
   rubric:['Nhận ra cả hai đặc trưng có thể chứa thông tin sau giờ dự báo.','Chỉ dùng dữ liệu đã xảy ra và đã có trong kho tại mốc chốt, loại sự kiện đến 09:04 khỏi lượt 09:00.','Kiểm thử theo thời gian, so với mốc cơ sở và theo dõi chất lượng trên dữ liệu vận hành đã đủ nhãn.']
  },
  {
   title:'Đọc kết quả quá sớm sau nhiều lần xem',
   brief:'Kế hoạch thử nghiệm ấn định một lần đánh giá sau 14 ngày với mức ý nghĩa 5%. Nhóm xem kết quả mỗi sáng và muốn dừng khi p lần đầu xuống 0,04 vào ngày thứ 6. Không có quy tắc dừng sớm đã duyệt. Chỉ số an toàn vẫn trong giới hạn.',
   question:'Bạn phản hồi đề nghị mở rộng hôm nay thế nào?',
   options:['Mở rộng ngay vì p nhỏ hơn 0,05','Nhân 0,04 với 6 rồi kết luận tính năng không có tác dụng','Chưa mở rộng, ghi nhận các lần xem và giữ mốc phân tích đã ấn định'],
   correct:2,
   feedback:['Quyết định dừng ngay khi vượt ngưỡng làm thay đổi xác suất báo động giả so với một lần kiểm định cố định.','Không đủ bằng chứng bác bỏ giả thuyết gốc chưa chứng minh hiệu ứng bằng không. Sáu lần đã xem cũng chưa mô tả toàn bộ kế hoạch xem.','Nếu chưa thay đổi thử nghiệm, giữ một quyết định tại mốc đã định. Lần tới có thể thiết kế kiểm định tuần tự từ đầu.'],
   followups:['Nếu cả 14 lần đều được phép kích hoạt phát hành, mức báo động giả còn được bảo đảm là 5% không? Vì sao?','Để nói rằng hiệu ứng nhỏ đến mức không đáng triển khai, bạn cần ngưỡng kinh doanh và khoảng ước lượng nào?','Nếu giám đốc cần quyền dừng sớm trong thử nghiệm kế tiếp, bạn sẽ thống nhất quy tắc gì trước khi chạy?'],
   rubric:['Phân biệt việc theo dõi với việc ra quyết định khi p lần đầu xuống thấp.','Giữ phân tích chính tại ngày 14 nếu chưa can thiệp, ghi nhận sai lệch quy trình và báo cả ước lượng lẫn bất định.','Đặt trước lịch đánh giá, cách phân bổ mức ý nghĩa hoặc kiểm định tuần tự và ngưỡng an toàn.']
  }
 ]
};
