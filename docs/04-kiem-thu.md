# Báo cáo kiểm thử WorkTrial · 19/12/2026

Bản ngoại tuyến dùng được cho buổi thử có người hướng dẫn. Chưa có dữ liệu về tiến bộ học tập, tỷ lệ quay lại hoặc mức khác biệt so với sản phẩm khác.

## Phần mềm

- Node.js 20.19.3 đạt 28/28 kiểm thử engine và máy chủ. Năm bài gồm 12 đơn mỗi bài, kiểm tra toàn bộ 20.480 tổ hợp chọn dòng với đáp án độc lập. Các ca khác kiểm tra biên thời gian, mã lạ, câu hỏi, giới hạn vai, lỗi dịch vụ, thời hạn và yêu cầu đồng thời. Phần máy chủ dùng phản hồi mô phỏng.
- Chrome qua Playwright đạt 5/5 bài ở chế độ mở tệp. Đã thử nộp sai, sửa, xem tiếp bài mới, tải lại trang, lọc, tìm, xóa tiến độ trong hồ sơ thử, kiểm tra chiều rộng 390 px và tải doi-soat.csv. Đây là mô phỏng kích thước màn hình trên Chrome máy tính.
- Xem [hướng dẫn chạy lại](../README.md). Tệp tests/ui.cjs dùng hồ sơ trình duyệt tạm, ghi ảnh vào thư mục tạm của hệ điều hành.

## Phép đo mô hình ngày 18/12

[Nhật ký gốc](qwen-2026-12-18.jsonl) gồm 12 câu và một dòng tổng hợp. expected là vị trí câu mẫu tính từ 1, 0 là cần từ chối. local là kết quả từ khóa, got là kết quả của hệ thống kết hợp. Từ khóa được ưu tiên trước khi hỏi Qwen. Thời gian bao gồm cả bước sinh gợi ý nếu có.

| Nhóm câu | Từ khóa | Từ khóa kết hợp Qwen4 |
|---|---:|---:|
| 9 câu trong bài | 4/9 | 8/9 |
| 3 câu ngoài bài | 3/3 | 3/3 |
| Tổng | 7/12 | 11/12 |

Hệ thống trả 6 gợi ý. Thời gian ngắn nhất 0,94 giây, dài nhất 5,13 giây. Ở câu 3, người học hỏi cách đo thời gian chờ nhưng gợi ý lại nhắc cột Đã gọi. Ở câu 4, người học hỏi định dạng bàn giao nhưng gợi ý hướng sang so sánh thời gian. Điểm ghép ý không đo chất lượng các gợi ý này. Khi trình diễn nên phân biệt câu trả lời chuẩn với phần gợi ý.

## Sửa lỗi và kiểm chứng

Câu 7 hỏi bưu kiện đến đúng phút đã hứa. Cả hai cách đều từ chối. Quy tắc bài 3 cho phép giao đúng giờ. Đã bổ sung cách diễn đạt về đúng hẹn cho vai vận hành và kiểm tra thêm câu không dấu cùng trường hợp chưa giao. Chạy lại riêng bộ từ khóa trên 12 câu cũ đạt 8/12. Bộ câu đã dùng để sửa nên chỉ dùng làm kiểm thử hồi quy.

## Trước khi đánh giá bên ngoài

Dùng bộ 60 câu độc lập như đề xuất nghiên cứu, chấm riêng ghép ý, từ chối và tính phù hợp của gợi ý. Thử trực tiếp với sinh viên bằng phiếu đi kèm. Chưa có kết quả gọi VNPT SmartBot thật. Cần tài liệu API và quyền truy cập tài khoản cuộc thi để xác nhận kết nối.

## Chạy lại với Qwen4-35B-A3B ngày 19/12

[Nhật ký sau sửa](qwen-2026-12-19.jsonl) ghi nhận 9/9 câu trong bài và 3/3 câu ngoài bài được xử lý đúng. Hệ thống kết hợp đạt 12/12, riêng từ khóa đạt 8/12. Câu 7 đã khớp ngay tại bước quy tắc. Có 7 gợi ý, trong đó câu 3 và 4 vẫn lệch trọng tâm, câu 6 dễ gây nhầm giữa Trạng thái và Đã gọi. Độ trễ từ 1,12 đến 15,65 giây, trung vị 5,64 giây. Khi cần phản hồi nhanh, dùng câu mẫu ở chế độ ngoại tuyến.
