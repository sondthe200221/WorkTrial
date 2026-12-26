## Trình diễn ca điều phối trong ba phút

1. Ở bài đầu, thử chọn tất cả đơn có giờ hẹn trước 14 giờ. Gửi danh sách rồi mở phần giải thích. Tìm một khách sẽ bị gọi dù đã nhận hàng.
2. Hỏi quản lý xem cần gọi cho ai và hỏi vận hành trạng thái nào còn chờ. Sửa các dòng sai rồi gửi lại. So sánh số lỗi.
3. Sang bài 2, lấy danh sách vừa nộp. Hỏi CSKH về khách đã được gọi. Dùng cột mới để tránh gọi trùng. Tải bài nộp nếu cần.
4. Để người học tự làm bài cuối trên lô mới. Mở lịch sử để xem lại các lần nộp. Khi tổ chức thử nghiệm hãy dùng hướng dẫn riêng bên dưới để tránh gợi ý trước.

## Tài liệu cho đội

- [Nghiên cứu và giả thuyết](docs/01-nghien-cuu.md)
- [Đặc tả và đáp án dành cho người hướng dẫn](docs/02-dac-ta.md)
- [Kiến trúc, dữ liệu và vận hành](docs/03-kien-truc.md)
- [Kết quả kiểm thử và giới hạn](docs/04-kiem-thu.md)
- [Kết nối Qwen, Ollama và kế hoạch SmartBot](docs/05-tich-hop.md)
- [Kịch bản thử với sinh viên](docs/06-thu-nguoi-dung.md) và [phiếu ghi kết quả](docs/phieu-thu.csv)

## Kiểm tra lại

Chạy từ thư mục chứa README. Hai bộ test đầu dùng thư viện có sẵn của Node. Bài thử UI cần Chrome và Playwright có thể được Node tìm thấy. Lệnh cuối cần máy chủ WorkTrial bật Qwen trên cổng 4173. Đọc từng dòng kết quả và phần tổng hợp vì lệnh đo mô hình có thể chạy thành công ngay cả khi ghép sai câu.

```powershell
node --test tests/engine.test.mjs tests/server.test.mjs
node tests/ui.cjs
node tests/live-qwen.mjs
```

Bản dành cho người học có thể đóng thành một tệp WorkTrial.html. Giữ đáp án, báo cáo và phiếu điều phối ở phía người hướng dẫn.

