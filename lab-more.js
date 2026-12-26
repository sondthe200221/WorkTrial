'use strict';
(()=>{
 const add=(key,id,mini,title,minutes,brief,deliverables,rubric,table,starter,python)=>{
  window.LAB_PROJECTS.push({id:'field-'+key+'-'+id,key,dataset:'field',mini,title,minutes,brief,deliverables,rubric,table,starter,python:'def solve(rows):\n    '+python})
 };
 add('da',1,true,'Cam kết giao nhanh có thực hiện được?',20,
 'Nhóm vận hành muốn rút thời gian hứa xuống 30 phút. Hãy đánh giá khả năng đáp ứng nếu giữ nguyên năng suất giao hiện tại.',
 ['So tỷ lệ giao đúng hẹn hiện tại với kịch bản hứa 30 phút cho mọi đơn hoàn tất.','Phân rã theo kho và nêu nhóm bị ảnh hưởng nhất.','Ghi riêng tỷ lệ hủy và giới hạn của phép mô phỏng.'],
 ['Mẫu số của hai kịch bản giống nhau.','Đơn đúng phút được tính đạt.','Không coi thời gian thực tế của đơn hủy là 0.'],0,
 `SELECT depot, promised_min, COUNT(*) AS trips FROM trips WHERE status='done' GROUP BY 1,2 ORDER BY 1,2`,
 'return [len(rows), sum(1 for r in rows if r[5] is None)]');
 add('da',2,true,'Một đơn nhiều lần liên hệ',25,
 'Trưởng bộ phận CSKH thấy tổng tiền bồi hoàn tăng và muốn cắt ngân sách cho kiện hàng. Phân biệt số phiếu và số đơn thực sự cần chi trả.',
 ['Đếm đơn có nhiều phiếu và số đơn phát sinh chi phí.','Tách phần chi theo lý do, kể cả đơn có hai lý do.','Đề xuất một kiểm tra tránh nhân phí giao hàng khi nối.'],
 ['Không xóa phiếu hợp lệ chỉ vì trùng đơn.','Cộng credit về đơn trước khi so với phí.','Đối chiếu lại với sổ phiếu độc lập.'],1,
 `SELECT reason, COUNT(*) AS tickets, COUNT(DISTINCT trip_id) AS orders FROM support GROUP BY reason ORDER BY 1`,
 'return [len(rows), len(set(r[1] for r in rows))]');
 add('da',3,false,'Báo cáo lợi ích của tuyến giao mới',70,
 'Bộ phận tài chính muốn biết kho nào giữ lại nhiều phí giao nhất sau bồi hoàn. Một bảng cũ nhân đôi phí theo số lần liên hệ. Tái lập bảng và kiểm toán sai lệch.',
 ['Dựng báo cáo theo ngày và kho về phí, chi bồi hoàn và phí còn lại.','Tái hiện phép nối sai, định lượng số tiền tăng ảo theo kho và truy về từng đơn.','Thử kịch bản bồi hoàn phần giao chậm tăng 25%. Nêu thay đổi thứ hạng nếu có.'],
 ['Giữ cả đơn không có phiếu.','Kiểm tra tổng phí với sổ giao hàng.','Không gọi phí sau bồi hoàn là lợi nhuận ròng khi chưa trừ chi phí vận tải.'],0,
 `SELECT day,depot,SUM(fee) AS collected FROM trips WHERE status='done' GROUP BY 1,2 ORDER BY 1,2`,
 "return sum(r[7] for r in rows if r[6]=='done')");
 add('da',4,false,'Khách quay lại sau sự cố giao trễ',65,
 'Quản lý sản phẩm muốn khẳng định giao trễ làm mất khách. Chỉ có dữ liệu ngày 1–15. Thiết kế phép so sánh có cùng thời gian quan sát.',
 ['Tìm đơn hoàn tất đầu tiên theo ngày từng khách. Đặt quy tắc xử lý đồng hạng.','Tính tỷ lệ có đơn hoàn tất khác trong ngày +1 tới +3 cho nhóm trễ và đúng hẹn.','Thử đổi cửa sổ thành 5 ngày. Báo cỡ mẫu, yếu tố gây nhiễu và giới hạn nhân quả.'],
 ['Loại lứa chưa đủ thời gian quan sát cho từng cửa sổ.','Đếm theo người, không đếm số đơn trở lại.','Ghi rõ chưa quan sát hành vi trước ngày 1.'],0,
 `SELECT customer, MIN(day) AS first_day, COUNT(*) AS orders FROM trips WHERE status='done' GROUP BY 1 ORDER BY 2,1 LIMIT 25`,
 "return len(set(r[3] for r in rows if r[6]=='done'))");
 add('de',1,true,'Đèn xanh khi chưa nhận được dữ liệu',20,
 'Màn hình giám sát chỉ đọc bảng ingest. Nguồn có thể im lặng hoàn toàn. Hãy tìm điểm mù trước cuộc họp vận hành.',
 ['Lập danh sách lô không có lần chạy.','Tách nhóm có thử nhưng chưa từng thành công.','Chỉ định nguồn cần gọi và bằng chứng cần gửi.'],
 ['Xuất phát từ lịch dự kiến.','Đếm lô thay vì lượt.','Lô lỗi đã chạy lại thành công được nhận diện riêng.'],0,
 'SELECT source,COUNT(*) AS planned FROM batches GROUP BY source ORDER BY source',
 'return len(set(r[0] for r in rows))');
 add('de',2,true,'Độ trễ báo cáo từng nguồn',25,
 'Đội trực nhận khiếu nại về báo cáo đến muộn. Cần tách lô nạp thành công muộn khỏi lô chưa có kết quả.',
 ['Tính độ trễ lần ok đầu tiên so với hạn từng lô.','Báo số và tỷ lệ muộn theo nguồn trong các lô có ok.','Chỉ ra trường hợp dùng lần cuối sẽ đổi nhãn SLA.'],
 ['So phút trong đúng ngày của lô.','Không để lô chưa hoàn tất rơi khỏi báo cáo ngoại lệ.','Không suy từ trạng thái ok rằng đủ dòng.'],1,
 `SELECT batch_id,MIN(finished_min) AS first_ok FROM ingest WHERE status='ok' GROUP BY batch_id ORDER BY 1 LIMIT 20`,
 "return sum(1 for r in rows if r[5]=='ok')");
 add('de',3,false,'Chạy lại sau khi xuất bản',75,
 'Một kỹ sư định chọn lần chạy có số attempt cao nhất để dựng lại kho. Có thể có bản chạy lại thất bại sau bản thành công. Thiết kế quy tắc phát hành và hoàn tác.',
 ['Tạo bảng trạng thái cuối cho mọi lô, chọn bản ok gần nhất và giữ tín hiệu lần thử sau bị lỗi.','Tính mức sai lệch nếu cộng tất cả lần ok thay vì thay thế.','Viết điều kiện chặn, kế hoạch chạy lại tối thiểu và đối soát trước khi chuyển bản.'],
 ['Mỗi lô chỉ có một phiên bản phục vụ.','Có tình huống kiểm tra chạy lại hai lần.','Nêu khi nào quay về bản cũ và ai nhận cảnh báo.'],1,
 `SELECT batch_id,COUNT(*) AS attempts FROM ingest GROUP BY batch_id HAVING COUNT(*)>1 ORDER BY 1`,
 'return [len(rows), len(set(r[0] for r in rows))]');
 add('de',4,false,'Ngân sách lỗi cho bản ghi cách ly',60,
 'Lãnh đạo muốn cảnh báo nếu tỷ lệ dòng bị loại vượt 0,1% trong bất kỳ cửa sổ bảy ngày trọn vẹn nào. Lịch có cả lô chưa nạp được.',
 ['Lấy bản ok cuối cùng mỗi lô và tính tỷ lệ theo tổng dòng, không lấy trung bình tỷ lệ.','Tách chỉ số thiếu lô khỏi lỗi cấp dòng. Đánh dấu cửa sổ chưa đầy đủ.','Thử ngưỡng 0,2%, đánh giá số cảnh báo và đề xuất xử lý.'],
 ['Kiểm accepted + rejected với expected_rows.','Cửa sổ dùng ngày liên tiếp theo từng nguồn.','Không biến ngày thiếu dữ liệu thành ngày không lỗi.'],1,
 `SELECT attempt, SUM(rejected) AS rejected FROM ingest WHERE status='ok' GROUP BY 1 ORDER BY 1`,
 'return sum(r[4] for r in rows if r[5]=="ok")');
 add('ds',1,true,'Lứa khách chưa có nhãn',20,
 'Báo cáo tự động ghi nhận tỷ lệ rời dịch vụ giảm trong hai tuần cuối. Kiểm tra xem nhãn đã sẵn sàng ở mốc tuần 12 chưa.',
 ['Đo độ phủ nhãn theo tuần.','So sánh cách điền 0 với chỉ tính lứa đủ nhãn.','Đề xuất cách ghi chú các tuần chưa kết luận.'],
 ['Giữ mẫu chưa có nhãn khi tính độ phủ.','Không đánh đồng thiếu nhãn với ở lại.','Tách thời điểm dự báo và thời điểm có kết quả.'],0,
 'SELECT week,COUNT(*) AS forecasts FROM scores GROUP BY 1 ORDER BY 1',
 'return sorted(set(r[1] for r in rows))');
 add('ds',2,true,'Chi phí cảnh báo nhầm',25,
 'Nhóm giữ chân có giới hạn ngân sách. Gọi nhầm tốn 15.000 đồng, bỏ sót người rời dịch vụ quy ước mất 90.000 đồng. So ngưỡng 40% và 70% trên các ca đã rõ nhãn.',
 ['Lập bảng sai số cho từng ngưỡng với quy tắc lớn hơn hoặc bằng.','Tính tổng chi phí và khối lượng cuộc gọi.','Nêu điểm chưa biết trước khi kiến nghị gọi thật.'],
 ['So hai ngưỡng trên cùng tập.','Đổi đúng đơn vị phần trăm.','Không suy rằng mọi người được gọi đều ở lại.'],1,
 'SELECT churn,COUNT(*) AS observed FROM labels GROUP BY 1 ORDER BY 1',
 'return sum(r[1] for r in rows)');
 add('ds',3,false,'Độ tin cậy của xác suất theo nhóm',70,
 'CRM dùng trực tiếp xác suất dự báo để ước lượng số khách rời mạng. Kiểm tra rủi ro nếu tổng chung gần đúng nhưng từng nhóm sai ngược chiều.',
 ['Tạo năm dải điểm rộng 20 điểm và tính cỡ mẫu, xác suất trung bình cùng tỷ lệ quan sát.','Đo chênh lệch tuyệt đối có trọng số theo segment. Kiểm tra thay đổi từ tuần 8.','Xác định nhóm cần hiệu chỉnh và cách kiểm định trên lứa mới.'],
 ['Mô tả ranh giới dải điểm.','Chỉ dùng nhãn sẵn có và nêu nhóm ít mẫu.','Không chọn mô hình chỉ dựa vào độ chính xác phân loại.'],0,
 'SELECT segment,AVG(score_pct) AS mean_score FROM scores GROUP BY segment ORDER BY 1',
 'return [min(r[3] for r in rows),max(r[3] for r in rows)]');
 add('ds',4,false,'Kiểm thử ngược theo thời điểm ra quyết định',80,
 'Nhóm mô hình đề xuất ngưỡng gọi theo kết quả của tất cả tuần. Tái tạo lựa chọn tại cuối tuần 7 rồi đánh giá trên các ca dự báo tuần 8–10 khi chốt tuần 12.',
 ['Chỉ dùng nhãn sẵn có ở tuần 7 để chọn ngưỡng trong 30, 50, 70 theo F1.','Giữ ngưỡng cố định cho tập đánh giá tương lai. So với chuẩn 50 theo precision và recall.','Báo theo hai phân khúc, nêu bất định và điều kiện xem xét lại.'],
 ['Không dùng nhãn tuần 8 trở đi để chọn ngưỡng.','Nêu quy tắc xử lý đồng hạng và mẫu số 0.','Không đánh giá trên lứa 11–12.'],1,
 'SELECT label_week,COUNT(*) AS labels_ready FROM labels GROUP BY 1 ORDER BY 1',
 'return len([r for r in rows if r[2]<=7])');
})();
