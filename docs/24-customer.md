# Phản hồi khi đóng vai người học

Đây là đánh giá mô phỏng theo kịch bản và kiểm tra Chrome. Chưa phỏng vấn người học ngoài nhóm. Các ý dưới đây là tiêu chí nghiệm thu, chưa có số liệu về tác động học tập.

| Vấn đề khi dùng | Đổi trong bản 5 | Phép thử |
|---|---|---|
| Tôi tìm notebook và phỏng vấn nhưng chỉ thấy nút luyện SQL. | Bốn thẻ dẫn tới bốn mục độc lập, cùng thứ tự trên thanh điều hướng. | Mở trang chủ, vào từng mục mà không làm bài SQL trước. |
| Tôi nộp số đúng nhưng không rõ vì sao vẫn sai. | Phân tích chấm cả giá trị và lựa chọn. Phản hồi riêng cho từng phương án. | Nhập số đúng, chọn phương án sai, rồi đổi riêng phương án. |
| Tôi đang xem bảng gốc trong khi lỗi chấm thuộc dữ liệu khác. | Gắn nhãn hai tập kết quả, giải thích dạng thay đổi. | Chạy truy vấn cố định trả lại kết quả của bộ gốc. |
| Tôi bị mất ngữ cảnh sau khi luyện lại. | Báo cáo sau sự cố gợi ý kỹ năng cùng chặng. Trong bài có đường quay lại bàn giao, giải thích chặng khóa. | Ghi nhận lỗi ở chặng 2 rồi mở bài luyện. Đi đến ca bằng tài khoản mới để kiểm điều kiện mở chặng. |
| Tôi đổi phương án nhưng lời giải thích cũ vẫn còn. | Nháp phỏng vấn gắn với từng lựa chọn. Báo cáo chỉ ghi câu đã nộp. | Chọn A, viết lời giải, chọn B, quay lại A rồi tải lại trang. |
| Tôi ghép hai phân tích mà không biết dữ liệu cũ đã hết hiệu lực. | Đổi SQL làm mất đầu ra của ô Python phụ thuộc. Tải lại chỉ khôi phục mã và nhận định. | Chạy chuỗi SQL → Python, thay SQL, kiểm lại báo cáo. |
| Tôi thấy tất cả tín hiệu đều xanh dù còn rủi ro. | Tách nhận xét về quyết định, số liệu, khắc phục và xác nhận của người nhận. | Đổi một quyết định sai thành đúng nhưng giữ số liệu sai hoặc bằng chứng cũ. |

Cần quan sát thêm người dùng thật ở màn hình nhỏ, người không biết SQL và người không có máy chạy Qwen. Đề xuất quy trình thử trong [kế hoạch sản phẩm](26-benchmark.md).
