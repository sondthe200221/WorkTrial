# Đặc tả WorkTrial AI · bản thử tháng 12/2026

Sinh viên thực tập phân tích dữ liệu nhận một yêu cầu thiếu điều kiện. Mục tiêu là hỏi đúng người trước khi giao một danh sách có thể dùng được. Mọi đơn và cuộc gọi đều giả lập, thời gian tính trong cùng ngày.

## Kịch bản nghiệm thu dành cho người hướng dẫn

| Bài | Điều kiện cần khám phá | Mã phải chọn |
|---|---|---|
| 1 · Gọi ngay | Lúc 14 giờ, đang chờ hoặc đang giao, đã qua giờ hẹn | DH101, DH105, DH109, DH111 |
| 2 · Tránh gọi trùng | Ghép nhật ký, loại khách đã liên hệ trong ngày | DH101, DH109, DH111 |
| 3 · Báo cáo trễ | Đã giao thành công sau giờ hẹn. Bằng giờ được xem là đúng hẹn | DH102, DH112 |
| 4 · Đối soát | Đã giao thành công, thu hộ và tiền chưa chuyển | DH107, DH112 |
| 5 · Cuối ca | Lô mới lúc 16 giờ, chọn hai đơn đủ điều kiện chưa gọi có giờ hẹn sớm nhất | DH204, DH206 |

Mỗi bài có 12 dòng. Ở bài 2, nộp lại đáp án bài 1 sẽ tạo một cuộc gọi trùng cho DH105. Học viên phải thấy nguyên nhân và sửa được danh sách. Nếu loại luôn DH109 thì hệ thống phải báo thiếu mã này. Dùng bài 3 để kiểm tra người học có đổi cách hiểu từ “đang chờ” sang “đã nhận muộn” hay không.

## Điều kiện chấp nhận

- Người học có thể hỏi quản lý về mục tiêu, vận hành về trạng thái và thời điểm, CSKH về việc liên hệ. Mỗi câu trả lời thuộc đúng vai và nhiệm vụ. Khi không ghép được câu hỏi, người học vẫn có thể chọn câu mẫu.
- Sắp xếp bảng không làm thay đổi mã đã chọn. Khi nộp, từng mã thừa hoặc thiếu có lý do. Lần nộp tiếp theo phải cho phép so sánh với lần trước và tải kết quả.
- Điểm F1 bằng 2 × số đúng chia cho tổng số đã chọn và số cần chọn. Với bốn mã của bài 1 nộp ở bài 2, F1 bằng 6/7. Chỉ đạt khi không thừa và không thiếu. Tất cả bài hiện tại đều có đáp án khác rỗng.
- Tải lại trang giữ tiến độ nếu trình duyệt cho phép lưu. Xóa tiến độ cần xác nhận. Hội thoại chỉ tồn tại trong phiên trang đang mở.

## Giới hạn áp dụng

Hai lô đơn có thứ tự ưu tiên xác định. Trước khi bổ sung bài mới cần quy định cách xử lý đồng hạng, trường hợp không có đơn hợp lệ và kiểm tra đáp án độc lập. MVP luyện chọn dòng và khai thác yêu cầu. Chưa đánh giá SQL, kỹ năng xử lý tệp tùy ý hoặc năng lực tuyển dụng.
