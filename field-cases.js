'use strict';
// The user verifies a quantitative claim first, then revisits it when the operating context changes.
// New evidence belongs to the next simulated time point; it does not mutate the source snapshot.
window.FIELD_CASES=[];
(()=>{
 function ticket(key,no,title,owner,question,sql,expected,rule,choices,correct,impacts,arrival,follow,answer,check){
  window.FIELD_CASES.push({key,id:'incident-'+key+'-'+no,title,owner,question,sql,expected,rule,choices,correct,impacts,arrival,follow,answer,check,dataset:'field'})
 }
 ticket('da',1,'Tạm dừng cam kết giao đúng hẹn?','Lan · Điều phối','Có bao nhiêu đơn hoàn tất muộn hơn thời gian hứa trong 15 ngày? Đúng phút vẫn tính đạt.',
 `SELECT COUNT(*) FROM trips WHERE status='done' AND actual_min>promised_min`,298,
 'Chỉ bật huy hiệu nếu ít nhất 80% đơn hoàn tất đúng hẹn. Không dừng nhận đơn vì lỗi huy hiệu.',
 ['Bật do phần lớn đơn đúng hẹn','Tắt huy hiệu, tiếp tục nhận đơn','Đóng toàn bộ kho'],1,
 ['Khách thấy cam kết dù chỉ 371/669 đơn đạt.','Điều phối tiếp tục hoạt động, báo cáo giữ rõ 298 đơn trễ.','Ba kho mất kênh nhận đơn dù chính sách chỉ liên quan huy hiệu.'],
 '09:20 · Có 40 đơn mới hoàn tất, cả 40 đúng giờ. Quản lý xin bật lại ngay.',
 ['Giữ tắt vì tỷ lệ cộng dồn chưa đạt','Bật vì lô mới đạt 100%'],0,'411/709 mới đạt khoảng 58%. Cần đối chiếu cùng kỳ trước khi bật lại.');
 ticket('da',2,'Lập quỹ bồi hoàn tự động','Hà · CSKH','Tính số đơn done trễ ít nhất 15 phút. Chính sách bổ sung cho mỗi đơn đủ điều kiện là 8.000 đồng đúng một lần. Khoản chi trước đây ngoài ngưỡng được kiểm riêng, không tự thu hồi.',
 `SELECT COUNT(*) FROM trips WHERE status='done' AND actual_min-promised_min>=15`,91,
 'Đối chiếu ticket delay đã chi trước khi phát lệnh. Dự toán quyền lợi khác số cần chuyển mới.',
 ['Chuyển 8.000 đồng cho mọi đơn đủ điều kiện','Bồi hoàn cả 298 đơn muộn','Đối chiếu từng mã với phiếu delay rồi chỉ chuyển phần thiếu'],2,
 ['Phát sinh nguy cơ chuyển trùng 728.000 đồng nếu không chặn lệnh.','Đề xuất chi 2.384.000 đồng trước khi xét ngưỡng và lịch sử.','Đủ 91 đơn có credit 8.000 đồng cho delay, chưa có khoản thiếu trên sổ.'],
 '10:00 · Ngân hàng báo một giao dịch trong 91 đơn bị hoàn trả. Sổ hỗ trợ chưa cập nhật.',
 ['Chuyển lại toàn lô','Đối soát mã giao dịch thất bại, ghi điều chỉnh rồi xử lý riêng'],1,'Chỉ một giao dịch có tín hiệu lỗi. Lưu mã đối soát trước khi chuyển lại để tránh trả trùng.');
 ticket('da',3,'Chênh lệch chi phí chăm sóc','Phương · Tài chính','Tổng credit đã chi cho mọi phiếu hỗ trợ, tính bằng đồng, là bao nhiêu?',
 'SELECT SUM(credit) FROM support',1148000,
 'Hạn mức tạm ứng là 1.100.000 đồng. Nếu vượt phải báo chính xác phần vượt và giữ chi phí theo phiếu.',
 ['Xin duyệt phần vượt theo phiếu','Chỉ tính khoản lớn nhất của từng đơn','Tạm ứng đúng trần và xác nhận đủ'],0,
 ['Tài chính nhận đề nghị bổ sung 48.000 đồng kèm chi tiết.','Một đơn có thể có bồi hoàn cho cả gói hàng và giao trễ. Sổ bị thiếu chi.','Còn thiếu 48.000 đồng để cân sổ nhưng hệ thống đã báo đủ.'],
 '11:15 · Có hóa đơn hủy 8.000 đồng, đã được xác minh thuộc đúng kỳ.',
 ['Hạ phần vượt còn 40.000 đồng, đính kèm hóa đơn','Đưa phần vượt về 0'],0,'1.148.000 − 8.000 − 1.100.000 = 40.000 đồng. Giữ được đường đối soát giữa hai phiên bản.');
 ticket('da',4,'Gửi hai phiếu khảo sát cho một khách','An · Trải nghiệm khách hàng','Đếm số đơn hoàn tất có trên một phiếu hỗ trợ. Mỗi đơn chỉ gửi một lời mời khảo sát.',
 `SELECT COUNT(*) FROM (SELECT t.trip_id FROM trips t JOIN support s USING(trip_id) WHERE status='done' GROUP BY t.trip_id HAVING COUNT(*)>1)`,16,
 'Phiếu hỗ trợ vẫn được giữ nguyên để đối soát. Một khách có thể phản hồi riêng cho nhiều đơn.',
 ['Gửi một lần mỗi khách cho cả kỳ','Gửi theo từng phiếu','Chọn một lời mời trên từng trip_id hoàn tất'],2,
 ['Khách có nhiều chuyến sẽ mất quyền đánh giá một số chuyến.','16 đơn có nguy cơ nhận nhiều lời mời.','Giữ đủ phản hồi theo chuyến và không xóa phiếu gốc.'],
 '13:40 · Dịch vụ gửi thư báo timeout sau khi nhận một phần danh sách.',
 ['Gửi lại toàn bộ với mã mới','Đọc trạng thái đã gửi, dùng lại khóa của từng chuyến cho lần thử sau'],1,'Không suy ra timeout là chưa gửi. Đối chiếu khóa theo đơn với nhà cung cấp trước khi phát lại.');
 ticket('da',5,'Nhận gói giao trong 30 phút','Lâm · Kinh doanh','Nếu hứa 30 phút cho mọi đơn done và hiệu suất giữ nguyên, bao nhiêu đơn không đạt?',
 `SELECT COUNT(*) FROM trips WHERE status='done' AND actual_min>30`,501,
 'Gói mới chỉ được phát hành khi tỷ lệ vi phạm không quá 10%. Mỗi đơn vi phạm có thể được hoàn 10.000 đồng.',
 ['Mở trên toàn mạng','Hoãn phát hành và thử giới hạn theo tuyến','Dùng số đơn hủy để đo vi phạm'],1,
 ['Mức chi mô phỏng nếu chi đủ là 5.010.000 đồng.','Tránh áp dụng đại trà khi 501/669 đơn quá 30 phút.','Bỏ sót các đơn đã giao quá giờ, không đo đúng cam kết.'],
 '14:30 · Đội kho đề nghị chỉ thử một tuyến có 30 chuyến, 2 chuyến quá giờ.',
 ['Chấp nhận thử có giám sát riêng tuyến đó','Mở cả mạng vì tuyến thử đạt'],0,'2/30 đạt điều kiện trên mẫu thử. Chưa có bằng chứng cho tuyến khác, cần ngưỡng dừng và theo dõi tiếp.');
 ticket('de',1,'Lô hàng im lặng','Minh · Trực dữ liệu','Có bao nhiêu batch_id theo lịch hoàn toàn không có lần chạy nào trong ingest?',
 'SELECT COUNT(*) FROM batches b WHERE NOT EXISTS (SELECT 1 FROM ingest i WHERE i.batch_id=b.batch_id)',8,
 'Hệ thống phải cảnh báo cả lô im lặng. Không thay số liệu thiếu bằng 0.',
 ['Chỉ theo dõi trạng thái failed','Tạo lô rỗng cho đủ lịch','Cảnh báo riêng các lô mất dấu, đối chiếu nguồn'],2,
 ['Bỏ sót cả 8 lô không phát sinh log.','Báo cáo biến dữ liệu chưa tới thành số 0 thật.','Có danh sách 8 lô cần xác minh trước khi dựng lại.'],
 '08:15 · Nguồn xác nhận hai lô được hủy theo lịch thay đổi, sáu lô chưa giải thích.',
 ['Gắn bằng chứng đổi lịch cho hai lô và giữ sáu cảnh báo','Xóa bảng lịch cũ rồi đánh dấu đủ'],0,'Giữ lịch gốc và lịch hiệu chỉnh để kiểm toán. Không đóng sáu trường hợp chưa rõ.');
 ticket('de',2,'Xuất bản bảng thiếu phân vùng','Vy · BI','Đếm tất cả lô dự kiến chưa có bất kỳ lần ok nào, kể cả lô không có nhật ký.',
 `SELECT COUNT(*) FROM batches b WHERE NOT EXISTS(SELECT 1 FROM ingest i WHERE b.batch_id=i.batch_id AND status='ok')`,9,
 'Báo cáo cuối kỳ cần đủ lô. Bản cũ được phép phục vụ cùng nhãn thời điểm chốt.',
 ['Giữ bản cũ, gắn mốc và mở việc khôi phục','Phát hành vì không có thêm lỗi mới','Chạy lại mọi lô đã thành công'],0,
 ['8 lô mất dấu và 1 lô chạy nhưng thất bại được theo dõi riêng.','Bản mới có 9 lô chưa được xác nhận thành công.','Tăng tải ở lô đã ổn mà chưa xử lý đúng khoảng trống.'],
 '09:30 · Cả chín lô vừa báo ok nhưng một lô thiếu 17 dòng so với nguồn.',
 ['Đổi ngay sang bản mới','Tiếp tục cách ly lô lệch và xác minh vùng bị loại'],1,'Trạng thái kỹ thuật và độ đầy đủ là hai kiểm tra riêng. Đối chiếu accepted, rejected và sổ nguồn.');
 ticket('de',3,'Sự cố ngay sau lần chạy lại','Khoa · Chủ kho','Đếm các lô từng ok nhưng lần có attempt lớn nhất là failed.',
 `SELECT COUNT(*) FROM ingest i WHERE status='failed' AND attempt=(SELECT MAX(attempt) FROM ingest WHERE batch_id=i.batch_id) AND EXISTS(SELECT 1 FROM ingest WHERE batch_id=i.batch_id AND status='ok')`,1,
 'Lần lỗi không thay thế được bản đã xuất bản. Phải ghi nhận cả lỗi mới và bản đang phục vụ.',
 ['Dùng dữ liệu của lần cuối dù failed','Giữ bản ok gần nhất và gắn cảnh báo lần lỗi','Xóa lịch sử thử lại'],1,
 ['Lô 100 bị thay bằng bản chưa đủ điều kiện.','Lô 100 vẫn có bản phục vụ và một cảnh báo cần điều tra.','Nhật ký mất bằng chứng cần cho truy vết lỗi.'],
 '10:10 · Phát hiện phiên bản đang phục vụ cũng sai ánh xạ tiền tệ.',
 ['Dừng cấp dữ liệu sai và quay về bản đã được kiểm chứng nếu có','Giữ nguyên vì trạng thái kỹ thuật ok'],0,'Phải đánh giá lại bản đã phục vụ khi biết sai nghiệp vụ. Nếu không có bản đúng cần thông báo thiếu dữ liệu.');
 ticket('de',4,'Cộng chồng các lần nạp','Trang · Nền tảng','Có bao nhiêu lô có ít nhất hai lần ok? Mỗi lần nạp dựng lại toàn bộ lô.',
 `SELECT COUNT(*) FROM (SELECT batch_id FROM ingest WHERE status='ok' GROUP BY batch_id HAVING COUNT(*)>=2)`,11,
 'Mỗi batch_id chỉ có một bản đóng góp vào tổng số dòng.',
 ['Cộng mọi lần ok','Lấy DISTINCT theo accepted','Thay thế theo batch_id bằng bản ok mới nhất'],2,
 ['11 lô bị tính nhiều lần nếu cộng nhật ký.','Hai lô khác nhau có cùng số dòng có thể bị gộp.','Có thể nạp lại mà không cộng dồn lịch sử của 11 lô.'],
 '11:00 · Một lần ok cũ đến muộn hơn bản đang phục vụ.',
 ['Ghi lịch sử nhưng không hạ phiên bản','Chọn theo thời gian nhận log'],0,'Quy tắc chọn dựa trên phiên bản nguồn và trạng thái. Lần đến muộn không được thay bản mới hơn.');
 ticket('de',5,'Vi phạm cam kết đúng hạn','Ngọc · Vận hành','Bao nhiêu lô có lần ok đầu tiên hoàn thành sau due_min? Báo riêng lô không ok, không đưa vào số này.',
 `SELECT COUNT(*) FROM batches JOIN (SELECT batch_id,MIN(finished_min) first_ok FROM ingest WHERE status='ok' GROUP BY batch_id) USING(batch_id) WHERE first_ok>due_min`,38,
 'Điều hành cần số lô chậm đã phục hồi và danh sách lô chưa phục hồi.',
 ['Dùng thời điểm lần thử đầu, kể cả failed','Báo hai nhóm chậm đã ok và chưa ok','Coi lô không có log là đúng hạn'],1,
 ['Thời điểm thất bại bị tính nhầm thành thời điểm có kết quả.','38 lô đã phục hồi muộn, 9 lô chưa có bản ok.','8 khoảng trống biến mất khỏi danh sách theo dõi.'],
 '12:00 · Ba lô chưa ok vừa thành công sau hạn, không có lô mới.',
 ['Giảm số chậm xuống 35','Cập nhật 41 lô chậm đã ok, còn 6 lô chưa ok'],1,'Chuyển ba lô giữa hai nhóm, không thay đổi tổng 47 ngoại lệ.');
 ticket('ds',1,'Nhãn tương lai lọt vào báo cáo','Thu · Phân tích tăng trưởng','Tại tuần 12 có bao nhiêu dự báo chưa có nhãn đối chiếu?',
 'SELECT COUNT(*) FROM scores s LEFT JOIN labels l USING(case_id) WHERE l.case_id IS NULL',160,
 'Chỉ tính chất lượng trên mẫu đủ kỳ theo dõi. Phải hiển thị độ phủ nhãn.',
 ['Đưa nhóm chờ vào phần độ phủ, loại khỏi chấm','Điền toàn bộ bằng 0','Điền theo dự báo của chính mô hình'],0,
 ['800 ca có kết quả, 160 ca đang chờ nhãn.','160 ca bị coi là ở lại dù chưa có bằng chứng.','Mô hình tự tạo nhãn đánh giá cho chính mình.'],
 'T+7 ngày · Nhãn tuần 11 đã về đủ, tuần 12 vẫn chờ.',
 ['Chấm đủ cả 960 ca','Tái tính với 880 ca có nhãn, theo dõi 80 ca còn lại'],1,'Mỗi tuần có 80 dự báo. Không dùng kết quả của tuần chưa đủ kỳ.');
 ticket('ds',2,'Phí liên hệ sai đối tượng','Tú · CRM','Ở ngưỡng score_pct ≥ 80, trong mẫu đã có nhãn có bao nhiêu người được đánh dấu nhưng thực tế không rời dịch vụ?',
 'SELECT COUNT(*) FROM scores JOIN labels USING(case_id) WHERE score_pct>=80 AND churn=0',14,
 'Mỗi liên hệ nhầm quy ước tốn 20.000 đồng. Hạn mức 250.000 đồng cho phép thử trên tập đã gắn nhãn.',
 ['Thông qua vì ít hơn 20 ca','Gộp khách chưa đủ kỳ vào nhóm đúng','Chưa duyệt và đánh giá lại cả chi phí bỏ sót'],2,
 ['Chi phí mô phỏng 280.000 đồng vượt trần 30.000 đồng.','Chất lượng bị thổi phồng khi chưa biết nhãn.','Đội giữ chân thấy rõ lý do vượt trần và đánh đổi khi tăng ngưỡng.'],
 'T+1 giờ · Nhà cung cấp giảm chi phí một lần gọi nhầm xuống 15.000 đồng.',
 ['Cập nhật 210.000 đồng và kiểm tra tiếp chi phí bỏ sót','Giữ nguyên 280.000 đồng'],0,'14 × 15.000 = 210.000 đồng. Qua ràng buộc này chưa chứng minh hiệu quả giữ chân.');
 ticket('ds',3,'Bỏ sót người có nguy cơ','Hùng · Quản lý dịch vụ','Với ngưỡng cảnh báo từ 50 điểm, bao nhiêu ca có nhãn churn=1 nằm dưới ngưỡng?',
 'SELECT COUNT(*) FROM scores JOIN labels USING(case_id) WHERE score_pct<50 AND churn=1',116,
 'Nếu bỏ sót trên 100 ca thì phải so thêm ngưỡng và giới hạn sức gọi trước khi mở rộng.',
 ['Giữ nguyên vì tổng số dự báo cao','Đánh giá ngưỡng thấp hơn trong giới hạn công suất','Hạ về 0 và gọi mọi người ngay'],1,
 ['116 ca bị bỏ sót chưa được xem xét.','Kích hoạt bước so chi phí và tải cuộc gọi.','Toàn bộ tệp bị đẩy sang tổng đài, chưa có phê duyệt nguồn lực.'],
 'T+1 ngày · Hạ ngưỡng giảm 20 ca bỏ sót nhưng cần thêm 85 lượt gọi. Chỉ còn 40 suất.',
 ['Phân hạng nhóm biên và thử 40 suất, đo lại kết quả','Áp dụng cả 85 vì còn 96 ca bỏ sót'],0,'Kết quả khi gọi thêm 85 ca không tự động đúng cho 40 ca. Phải đo lại phương án khả thi.');
 ticket('ds',4,'Chọn ngưỡng bằng dữ liệu chưa tới','Linh · Thẩm định mô hình','Tại cuối tuần 7 có bao nhiêu nhãn đã sẵn sàng để chọn ngưỡng? Dùng label_week.',
 'SELECT COUNT(*) FROM labels WHERE label_week<=7',400,
 'Tuần 8–10 là tập đánh giá tương lai. Không chọn tham số bằng tập đánh giá.',
 ['Dùng đủ nhãn hiện có ở tuần 12','Dùng mọi dự báo tạo trước tuần 8','Chỉ dùng nhãn có sẵn tới tuần 7, khóa ngưỡng'],2,
 ['400 nhãn ngoài thời điểm ra quyết định lọt vào chọn ngưỡng.','Dự báo tuần 6 và 7 chưa có nhãn khi chốt.','400 nhãn đủ điều kiện, tách được tập kiểm tra tương lai.'],
 'Tuần 12 · Trưởng nhóm đề nghị tối ưu lại trên tuần 8–10 rồi công bố điểm cũng trên đó.',
 ['Giữ báo cáo đánh giá ban đầu, dành một kỳ độc lập cho ngưỡng mới','Chọn điểm cao hơn làm kết quả thử độc lập'],0,'Tối ưu lại biến tập đánh giá thành dữ liệu chọn mô hình. Cần một kỳ chưa quan sát để đánh giá phiên bản mới.');
 ticket('ds',5,'Quá tải nhóm giữ chân','Quân · Tổng đài','Trên tập có nhãn, giả lập chọn score_pct ≥ 70. Có bao nhiêu hồ sơ vào danh sách?',
 'SELECT COUNT(*) FROM scores JOIN labels USING(case_id) WHERE score_pct>=70',245,
 'Chỉ có 200 lượt gọi. Khi bằng điểm cần quy tắc xử lý minh bạch, không nhìn nhãn thật.',
 ['Xếp theo điểm, xử lý đồng hạng nhất quán và giới hạn 200','Ưu tiên người có churn=1','Gửi toàn bộ vì đã đạt ngưỡng'],0,
 ['45 hồ sơ ngoài sức gọi được theo dõi riêng.','Nhãn tương lai làm chiến dịch thử có vẻ hiệu quả giả tạo.','Danh sách vượt công suất 45 lượt.'],
 'T+2 giờ · Năng lực giảm còn 160. Lịch đã gọi 90 người trong danh sách, không gọi lần hai.',
 ['Gửi tiếp 160 hồ sơ','Loại người đã gọi và lấy tối đa 70 hồ sơ tiếp theo'],1,'160 − 90 = 70 lượt còn lại. Đối chiếu danh sách đã gọi trước khi chuyển tiếp.');
})();

