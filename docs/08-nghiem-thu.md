# Nghiệm thu kỹ thuật WorkTrial đa vị trí · 19/12/2026

## Những gì đã chạy

| Phép kiểm | Kết quả quan sát |
|---|---|
| node --test tests/engine.test.mjs tests/server.test.mjs | 29/29 đạt. Gồm kiểm tra vai ngoài phạm vi và dữ liệu chuyển cho bộ phân loại bằng phản hồi giả lập |
| node tests/ui.cjs | Hoàn thành 5/5 nhiệm vụ điều phối trong Chrome, tải bảng CSV và khôi phục tiến độ |
| node tests/studio.cjs | Cả bốn ca mở được ở 1366 × 768 và 390 × 844, không tràn chiều ngang trang. Thử lại trên bản WorkTrial.html đã đóng gói cũng đạt |
| Trình duyệt với máy chủ HTTP thử nghiệm | Câu hỏi nhận câu trả lời đúng vai với bộ phân loại mô phỏng. Truy vấn kiểm tra trả về 28 dòng hiện hành. Tải bài có cả kết quả và xác nhận của người quản lý |
| Chuyển ca trong WorkTrial.html | Mở ca DA, chạy SQL, vào điều phối, chọn một mã và trở về danh sách vị trí |

## Các lỗi cố ý trong bài nộp

Mỗi trường hợp bắt đầu từ bài mẫu, thay một quyết định, sau đó tải lại trang và sửa. Đây là kiểm tra phần mềm, các con số không đo năng lực người học.

| Ca | Sai sót được đưa vào | Điểm trước và sau sửa |
|---|---|---|
| DA | Đưa cả 40 đơn thiếu giờ vào mẫu số | 88 → 100 |
| BA | Cho phép hủy đến giây 1.801 | 88 → 100 |
| QA | Ghi phí mong đợi thay cho số thật trên RC2 | 80 → 100 |
| Marketing | Tăng một kênh mà không giảm kênh kia, vượt tổng chi | 70 → 100 |

## Lỗi tìm thấy khi phản biện

BA và QA có thể đạt trọn điểm nếu chỉ điền phần có cấu trúc. Đã bổ sung kiểm tra tất cả trường trước khi chấm và kiểm tra hồi quy ô chỉ có khoảng trắng cho cả bốn vị trí. Khi thiếu, trang đưa về đúng bước và đánh dấu ô cần nhập. Phần viết đủ chữ vẫn có thể sai về lập luận. Cần người hướng dẫn đối chiếu theo các tài liệu nghề.

## Kiểm tra Qwen4-35B-A3B trên máy phát triển

Chạy `powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\Start-WorkTrial.ps1 -TestRoles -NoBrowser` từ thư mục dự án. Lệnh dùng lại máy chủ nếu có hoặc khởi động và dừng tiến trình riêng sau khi kiểm tra. Cần cấu hình Qwen của máy phát triển. Xem câu hỏi và kết quả mong đợi trong tests/live-roles.mjs.

| Ca | Nội dung | Kết quả | Độ trễ |
|---|---|---|---:|
| DA | Bản ghi lặp cùng ngày và tuyến | Ghép đúng câu giải thích phiên bản | 18,331 giây |
| BA | Đúng phút 30 có được hủy? | Đúng mốc 1.800 giây và điều kiện kho | 4,510 giây |
| QA | Hỏa tốc có được trừ phí? | Đúng điều kiện chỉ áp dụng cho tiêu chuẩn | 4,022 giây |
| Marketing | Đăng ký hay khách đủ chuẩn? | Chọn đúng chỉ số CRM | 4,785 giây |
| Marketing | Hướng dẫn làm bánh mì | Từ chối đúng, HTTP 422 | 2,947 giây |

Cả năm phép thử đạt. Thời gian tính từ khi gửi HTTP, không gồm tải mô hình. Mỗi vị trí mới chỉ có một câu nghiệp vụ trong phép thử này. Phép thử kiểm tra khả năng chọn ý trong kịch bản. Chưa đo được độ chính xác với câu hỏi đa dạng ngoài bộ thử.

## Giới hạn

Màn hình hẹp được mô phỏng trên Chrome máy tính. Chưa kiểm tra điện thoại vật lý hoặc tổ chức buổi thử có người làm nghề và sinh viên. Thời lượng mỗi ca là ước tính. Nghiên cứu, ca kiểm thử và ví dụ nộp đúng dùng dữ liệu do nhóm biên soạn. Chưa có bằng chứng về hiệu quả học tập hoặc khả năng thay thế kinh nghiệm thực tế.
