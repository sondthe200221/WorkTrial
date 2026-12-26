# Kiến trúc và vận hành

## Hai đường chạy

Mở index.html để dùng trực tiếp. Trình duyệt đọc dữ liệu từ engine.js, hiển thị qua app.js và styles.css. Không cần máy chủ cho việc học, chấm điểm và tải CSV.

WorkTrial.cmd gọi Start-WorkTrial.ps1. Trên máy phát triển, tập lệnh kiểm tra hai phần GGUF và llama-server.exe trong thư mục WORKTRIAL_RUNTIME, đợi mentor-qwen sẵn sàng ở cổng 18081 rồi chạy server.mjs ở cổng 4173. Có thể truyền -RuntimeDir để đổi thư mục. Nếu 4173 đang chạy WorkTrial, trình khởi động dùng lại cấu hình hiện có. Dừng cửa sổ sở hữu tiến trình bằng Ctrl+C khi chuyển chế độ.

## Ranh giới dữ liệu

| Thành phần | Đầu vào | Kết quả và vòng đời |
|---|---|---|
| engine.js | Số bài 1–5, vai, câu hỏi hoặc tập mã | orders tạo các dòng đơn. prompts và ask tra cứu dữ kiện. grade loại mã trùng, từ chối mã ngoài bài, trả correct, extra, missing, f1 và pass |
| app.js | Lựa chọn, bộ lọc, lời nhắn | localStorage với khóa worktrial-practice-1 giữ bài hiện tại và records gồm picked, tries, passed. Giữ 30 lượt gần nhất mỗi bài. Hội thoại ở bộ nhớ trang |
| server.mjs | Trang và yêu cầu HTTP cùng nguồn | Chỉ phục vụ bốn tệp giao diện cùng hai API. Không có cơ sở dữ liệu học viên. Một lượt AI đồng thời |
| adapters/qwen4.mjs | Câu chưa khớp và lựa chọn theo vai | Phân loại thành mã hoặc 0. Lượt sinh gợi ý chỉ nhận vai, tên cột và cặp hỏi đáp đã duyệt. Không chuyển danh sách đơn đã chọn |

Chấm điểm luôn ở trình duyệt. Đáp án có thể xem trong mã nguồn. Khi cần đánh giá độc lập, người hướng dẫn phát đề riêng và thu bài trước khi hiện kết quả.

## Theo dõi một lượt hỏi

1. Chọn bài 2, vai CSKH và hỏi khách đã liên hệ hôm nay có cần gọi lại. Trình duyệt thử khớp từ khóa. Khi bật Qwen, máy chủ đối chiếu câu mẫu, rồi quy tắc và cuối cùng mới nhờ mô hình phân loại.
2. Máy chủ trả lời từ dữ kiện của đúng vai. Gợi ý có thể bị ẩn nếu sai định dạng. Nếu nhận 422, chọn câu mẫu. Nếu nhận 429, đợi lượt đang chạy kết thúc. Với 502, 503 hoặc 504, kiểm tra mô hình và dùng kịch bản trong lúc chờ.
3. Nộp lại danh sách. Dù AI mất kết nối, kết quả chấm vẫn theo cùng quy tắc. Xem chi tiết giao thức trong [hướng dẫn tích hợp](05-tich-hop.md).

## Thay đổi bài tập

Khi sửa quy tắc, đối chiếu đồng thời mô tả nhiệm vụ, reason, prompts, tên cột, gợi ý và đáp án độc lập trong tests/engine.test.mjs. Nếu đổi mã đơn, cần xử lý tiến độ cũ trước khi phát hành. Tăng số bài còn ảnh hưởng đến giới hạn trong server.mjs và giao diện. Chạy lại hai bộ test và thử nộp sai rồi sửa trên trình duyệt.
