# Kiểm nghiệm khi mở rộng kho nội dung

PM chất lượng ghi kế hoạch này trước khi tích hợp. Các yêu cầu dưới đây là tiêu chí cần kiểm tra. Kết quả lần chạy được ghi riêng sau khi nhận đủ mã. [Phân công nội dung](27-content.md) xác định trách nhiệm biên soạn. [Hồ sơ bản 5](18-quality.md) chỉ là mốc so sánh.

## Người chịu trách nhiệm

| Nhóm | Việc cần làm | Bằng chứng trả cho hai quản lý dự án |
|---|---|---|
| Bug | Kiểm tra đường dẫn, bộ lọc, giới hạn chỉ số, thời gian, lưu và phục hồi. Sửa tại nguồn và thêm ca hồi quy. | Mã bài, cách tái hiện, dữ liệu tối thiểu, kiểm thử thất bại trước sửa và kết quả sau sửa. |
| QA | Đối chiếu danh mục và đáp án độc lập. Chạy mẫu đúng, mẫu sai, dữ liệu biên, kiểm thử trình duyệt cả bản web và HTML. | Tổng số mục đã duyệt, truy vấn hay mô hình dùng làm đối chứng, seed cho ca sinh, kết quả và phần bỏ qua. |
| Security | Kiểm tra ranh giới trình duyệt, xử lý nội dung, hạn mức lưu, cách ly tài khoản, phạm vi dữ liệu tới AI và tệp xuất. | Kết quả với tài khoản thử, tình huống vượt ngưỡng và xác nhận không còn dữ liệu của người dùng trước. |

PM nội dung xác nhận các bài phải khác nhau ở kỹ năng, bằng chứng, quyết định hoặc giả định. PM chất lượng đối chiếu kết quả giữa các nhóm, chuyển lỗi có bước tái hiện cho Bug và yêu cầu QA chạy lại đúng trường hợp đó. Engineering Lead duyệt hợp nhất, ghi rõ phạm vi còn mở và quyết định có phát hành hay giữ lại từng nhóm bài.

## Bốn đầu ra cần xác minh

1. **Câu hỏi phỏng vấn.** Đếm mã duy nhất có thể mở từ giao diện. Kiểm tra ID trùng, bài không có liên kết, đề khác tên nhưng cùng quy tắc và đáp án sai đơn vị. Chạy mọi SQL tham chiếu trên gốc và biến thể, đảo thứ tự hàng và đối chiếu khóa, kiểu, cột, thứ tự. Với Python chạy lời giải trên các đầu vào mẫu và biên. Với bài quyết định, thử tính đúng nhưng chọn sai và ngược lại. Lưu nháp, nộp, mở lại, lọc theo trạng thái và đi tới chặng liên quan.
2. **Phòng thí nghiệm dữ liệu.** Tách số dự án dài và phân tích ngắn. Với mỗi sổ xác minh bảng, mã mở đầu và câu hỏi đều có dữ liệu phù hợp. Chạy SQL, Python và chuỗi SQL sang Python khi đề cho phép. Thay mã hoặc đổi nguồn phải hủy đầu ra phụ thuộc. Tải lại và xuất báo cáo đúng sổ gồm cả trường hợp chưa chạy lại. Thử lưu đồng thời nhiều đề độc lập.
3. **Phỏng vấn thử.** Đếm bộ đề có thể bắt đầu theo từng nghề. Xác minh mỗi bộ trỏ đúng đề kỹ thuật, phản biện, tiêu chí và thang điểm. Kiểm tra phiên đang thi và phiên đã kết thúc của bản cũ trước khi cập nhật ngân hàng. Đổi phương án, tải lại, bỏ qua, hết giờ, mất AI và khôi phục. Không cộng thêm điểm khi nhận gợi ý sau khi nộp.
4. **Trải nghiệm công việc thực tế.** Phân biệt số ca độc lập, chặng, lựa chọn và nhánh hệ quả. Chọn đúng với bằng chứng sai, chọn sai với số đúng, sửa một phần rồi sửa đủ. Kiểm tra người nhận, thời điểm, phép tính thiệt hại và giới hạn suy luận. Thử quay lại từ bài luyện và tải báo cáo. Không đánh đồng số đã khắc phục trong mô phỏng với xác nhận của người nhận.

## Điểm dễ hỏng ở bản nền

| Khu vực | Rủi ro cần kiểm |
|---|---|
| [lab.js](../lab.js), [skills.js](../skills.js), [platform.mjs](../platform.mjs) | Bản nền dùng mốc 3 chặng mỗi nghề, tổng 9 chặng, định tuyến 0–2. Bàn giao nhóm chỉ nhận ba nghề và chỉ số 0–2. Nếu thêm chặng vào ca cũ, cập nhật đồng bộ API, nháp cũ, đường dẫn và giao diện. Ca độc lập cần có định danh riêng. |
| [interview.js](../interview.js), [interview-bank.js](../interview-bank.js) | Bản nền dùng vị trí trong mảng để gắn kế hoạch với tình huống. Giữ thứ tự cũ và nối thêm, hoặc định danh phiên bản và chuyển đổi lịch sử trước khi sắp lại. |
| [sync.js](../sync.js), [labspace.js](../labspace.js), [platform.mjs](../platform.mjs) | Bản nền có giới hạn 1 MiB mỗi trạng thái và 150 KiB cho tổng nháp sổ. Đo byte UTF-8 của JSON sau khi nộp nhiều bài và lưu tiếng Việt. Nếu hết chỗ, cần thông báo rõ và giữ được bản lưu trước. Không tự xóa bài khác. |
| [server.mjs](../server.mjs), [build-data.mjs](../build-data.mjs), [lab.html](../lab.html) | Kiểm tra tệp mới trong bản web, HTML gộp và gói phát hành. Chỉ dùng dữ liệu mô phỏng. Kiểm tra mã người học chạy trong worker có giới hạn và giao diện không hiển thị nội dung nhập như mã HTML. |

## Ghi nhận quyết định

Chạy lại các lệnh trong [hướng dẫn kiểm thử](18-quality.md). Kèm mã bài mới nhất và đầu tiên theo từng nhóm, phiên bản dữ liệu, số ca đã chạy, số ca bỏ qua và lý do. Khi thay đổi API hoặc kích thước trang tăng đáng kể, đo tải lại trên PostgreSQL thử nghiệm và tách kết quả AI. Không sử dụng log cũ làm kết quả của lần phát hành mới.

Tạm giữ nhóm đề nếu còn lỗi mất dữ liệu, đọc nhầm tài khoản, chấm sai đáp án chuẩn, mở nhầm tình huống hoặc không tải được tài nguyên. Trường hợp chỉ kiểm bằng dữ liệu cố định cần ghi đúng phạm vi. Chỉ gọi là chứng minh khi đã nêu mô hình, giả định và mệnh đề kiểm chứng.
