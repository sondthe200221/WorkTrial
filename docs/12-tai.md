# WorkTrial · Kiểm thử lớp 100 người

Trong lượt đo ngày 19/12/2026, **100 tài khoản đồng thời hoàn tất 3.200 yêu cầu HTTP, không có lỗi.** Sau khi mỗi người lưu năm lần và nộp một lần, cả 100 bản đọc lại đều đúng tài khoản, số phiên bản, dữ liệu bài và lịch sử. Thời gian chờ dài nhất là khi cả lớp cùng tạo tài khoản. 95 người đầu hoàn tất đăng ký trong 4,17 giây.

## Môi trường và cách đo

Node.js 20.19.3, Windows, CPU Intel Core i5-14500, 20 luồng, RAM 31,77 GiB. Một tiến trình chạy máy chủ và sinh tải trên cùng máy qua HTTP loopback. Dữ liệu được ghi vào thư mục tạm mới. Mỗi học viên có một cookie và một nhóm kết nối riêng, tối đa bốn kết nối giữ mở. Trình tạo tải gửi các công việc cùng pha đồng thời cho cả lớp, chờ tất cả hoàn tất rồi mới chuyển pha. Không tự động thử lại.

Đợt đăng ký và đăng nhập dùng hai lần khởi động máy chủ với cùng thư mục dữ liệu. Bước này kiểm tra tài khoản vẫn dùng được sau khởi động lại và tách hai đợt xác thực để mỗi đợt nằm trong hạn mức 120 yêu cầu/phút/IP. Đăng ký thành công đã tạo phiên, học viên không cần đăng nhập lần nữa ngay sau đó. Khi nhiều lớp dùng chung một proxy, cần kiểm tra cách máy chủ nhìn thấy địa chỉ IP và phân bổ thời gian vào lớp.

## Kết quả cuối

Thời gian p50, p95 và tối đa dưới đây tính theo **mỗi người hoàn thành cả pha**, đơn vị mili giây. p95 là thời gian của người thứ 95 khi sắp theo thời gian tăng dần. Thông lượng chỉ đo trong từng đợt ngắn, không dự báo số yêu cầu liên tục mà hệ thống có thể đáp ứng.

| Pha | Yêu cầu | p50 | p95 | Tối đa | Cả lớp (giây) | Yêu cầu/giây |
|---|---:|---:|---:|---:|---:|---:|
| Đăng ký | 100 | 2.498 | 4.172 | 4.195 | 4,21 | 23,78 |
| Đăng nhập sau khởi động lại | 100 | 2.143 | 3.918 | 4.081 | 4,09 | 24,46 |
| Nhận trang HTML gồm CSS và JS, kiểm tra gzip | 100 | 34 | 53 | 55 | 0,06 | 1.706,97 |
| Xác định phiên và đọc 10 ca | 1.100 | 239 | 239 | 239 | 0,24 | 4.531,66 |
| Nhận thư viện SQLite nén gzip | 100 | 254 | 426 | 446 | 0,45 | 223,15 |
| Lưu nháp 5 lần liên tiếp mỗi người | 500 | 854 | 919 | 927 | 0,93 | 537,41 |
| Lưu bài nộp cùng lịch sử | 100 | 153 | 231 | 232 | 0,24 | 424,36 |
| Tải lại phiên và đối chiếu 10 ca | 1.100 | 146 | 148 | 148 | 0,15 | 7.314,25 |

P95 **một lần ghi nháp** là 204 ms. Bản nháp trung bình 1.134 byte và bài nộp trung bình 2.289 byte gồm câu trả lời, truy vấn, kết quả và một lượt trong lịch sử. Dữ liệu được lấy từ bài mẫu Analyst và gắn dấu riêng cho từng học viên ở mỗi lần ghi. Kịch bản xác nhận phiên bản cuối bằng 6, đối chiếu toàn bộ nội dung và kiểm tra chín ca khác vẫn rỗng.

Trang chính 108.918 byte còn 36.726 byte sau nén. Thư viện SQL 1.360.988 byte còn 456.379 byte. 100 lượt tải SQL đồng thời cần truyền gần 45,64 MB chưa tính tiêu đề. Thời gian tải tại lớp thật phụ thuộc vào mạng, bộ nhớ đệm và thiết bị.

## Phát hiện trước khi sửa

- Ở bản tách HTML, CSS và các script, một lượt mở trang sinh 10 yêu cầu. Lần chạy đầu dùng nhóm chung tối đa 400 kết nối, backlog 1.024. Có 136 trong 1.000 yêu cầu tải trang lỗi, ảnh hưởng 17 người. Lỗi đầu tiên là ECONNREFUSED.
- Lần giới hạn hai kết nối riêng mỗi người và backlog 2.048 hoàn tất 4.100 yêu cầu, p95 tải trang 616 ms. Khi cho phép bốn kết nối riêng mỗi người ở cùng backlog, 99 trong 1.000 yêu cầu tải trang lỗi, ảnh hưởng 23 người. Lỗi đầu tiên tiếp tục là ECONNREFUSED.
- Bản cuối gộp CSS, JS vào trang chính và đọc tối đa hai ca song song mỗi người. Giữ trần bốn kết nối riêng mỗi tài khoản và backlog 2.048. Mỗi lượt nhận trang chính chỉ còn một yêu cầu. Số yêu cầu toàn bài giảm từ 4.100 xuống 3.200. Tất cả các pha hoàn tất. Việc giảm mức đồng thời mà ứng dụng thực sự tạo ra là một phần của thay đổi, chưa kiểm chứng được 400 kết nối TCP cùng mở một thời điểm.

## Tái lập và giới hạn

Trong thư mục WorkTrial chạy `node tests/load-class.mjs`. Tệp thử chỉ tạo và dọn thư mục riêng, không truy cập tài khoản đang sử dụng. [Nhật ký lần cuối](load-class.jsonl) ghi số liệu theo pha, với userP95 là thời gian hoàn tất pha, reqP95 là thời gian mỗi yêu cầu, rx/tx là số byte phản hồi/yêu cầu chưa tính tiêu đề. Nhật ký không ghi cookie hay mật khẩu.

Phép đo bao gồm tải và giải nén tài nguyên, xác thực và đồng bộ. Chưa chạy 100 trình duyệt, kết nối Internet, proxy TLS, thử kéo dài cả buổi hoặc mô hình Qwen. Bộ giới hạn máy chủ AI cấu hình mặc định cho một lượt suy luận đang chạy và tối đa tám lượt đợi trong 12 giây. Khi hết chỗ, người học có thể dùng câu mẫu. Cần đo riêng mức tải của AI với phần cứng dự kiến trước khi cam kết thời gian trả lời cho cả lớp.
