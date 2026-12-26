# Tài khoản và đồng bộ bài làm

> Bản ghi thiết kế giai đoạn lưu JSON cục bộ. Bản phát hành cho lớp dùng PostgreSQL. Xem [cấu hình hiện hành](15-phat-hanh.md).

## Chạy và lưu dữ liệu

Từ thư mục WorkTrial, chạy `node server.mjs` bằng Node.js 20. Mở http://127.0.0.1:4173/ để tạo tài khoản. Chế độ mở trực tiếp HTML dùng bộ nhớ của trình duyệt. Bài ngoại tuyến cần được tải xuống nếu muốn giữ một bản riêng trước khi đổi thiết bị.

Máy chủ mặc định lưu dữ liệu tại `.worktrial/classroom` trong thư mục cá nhân của tài khoản chạy Node. Dùng biến môi trường `WORKTRIAL_DATA_DIR` để chọn ổ đĩa bền vững, bên ngoài thư mục phục vụ web. Tên đăng nhập dài 3–32 ký tự ASCII gồm chữ, số, dấu gạch dưới hoặc gạch ngang. Máy chủ quy về chữ thường. Mật khẩu dài 10–128 ký tự và được lưu dưới dạng scrypt với salt ngẫu nhiên riêng. Mục bài làm lưu JSON rõ trên ổ đĩa. Giới hạn quyền đọc thư mục cho người vận hành.

Khi chạy qua proxy HTTPS, đặt `WORKTRIAL_ORIGIN` bằng địa chỉ công khai chính xác, không có đường dẫn hay dấu gạch cuối. Đặt `WORKTRIAL_INVITE` qua cấu hình riêng của máy chủ, dài tối đa 256 ký tự. Proxy cần giữ Host và Origin, chuyển tiếp tới cổng Node trên loopback và cho phép phần thân lớn hơn 1 MiB. Mã lớp chỉ kiểm tra khi đăng ký. Mỗi phiên có cookie HttpOnly, SameSite Strict, thêm Secure và tiền tố __Host- ở chế độ chia sẻ. Phiên hết hạn sau 8 giờ và không được giữ khi khởi động lại.

## Giao thức

| Yêu cầu dưới /api/account | Kết quả |
|---|---|
| POST /register với username, password và invite nếu có | Tạo tài khoản, trả user và đặt cookie |
| POST /login với username và password | Trả user, thay cookie phiên hiện tại |
| GET /me | Trả user hoặc null |
| POST /logout | Thu hồi phiên, xóa cookie |
| GET /state/analyst | Trả version và data, ban đầu là 0 và null |
| PUT /state/analyst với version và data | Trả version tăng một. Gửi data bằng null để xóa bài, vẫn giữ số phiên bản |

Mọi yêu cầu ghi cần Origin cùng nguồn. Mỗi GET và PUT bài cần X-WorkTrial-User đúng tên từ /me. Từng nghề analyst, ba, qa, marketing, operations và hậu tố 2 có số phiên bản riêng. Không dùng tên tài khoản từ phần thân để chọn dữ liệu. Dữ liệu bài là bản tự luyện do trình duyệt cung cấp, điểm chưa có xác nhận độc lập.

Khi nhận 401, tải bản đang làm trước khi đăng nhập lại. Với 409 conflict, lưu bản nháp ra tệp, mở lại bài mới nhất rồi đối chiếu trước khi sửa tiếp. Máy chủ không tự gộp. Với 413, rút gọn bài rồi lưu lại. Với 429, đợi một phút. Với 503, thử lại sau khi hàng đợi giảm.

## Vận hành một tiến trình

- Chạy **một tiến trình Node duy nhất trên mỗi thư mục dữ liệu**. Ghi cùng tệp được xếp hàng trong tiến trình, kiểm tra phiên bản, ghi tệp tạm, đồng bộ nội dung rồi đổi tên trên cùng ổ đĩa. Khi sao lưu hoặc khôi phục, dừng tiến trình và sao chép trọn thư mục gồm cả tài khoản lẫn bài. Thử đăng nhập và đọc một bài sau khôi phục.
- Mỗi ca chứa tối đa 1 MiB JSON và độ sâu 32. Tối đa 64 lượt đọc và 32 lượt ghi đang xử lý, hàng đợi tương ứng 2.048 và 512. Đây là giới hạn kỹ thuật của mã, chưa phải số người dùng đã kiểm chứng.
- Tối đa 4 phép scrypt đồng thời, 128 lượt xếp hàng. Giới hạn 120 lượt xác thực mỗi phút theo địa chỉ kết nối trực tiếp, nên khi có proxy các học viên dùng chung hạn mức này. Mỗi tên có hạn mức 10 lượt thất bại hoặc đang chờ mỗi phút. Máy chủ giữ tối đa 4.096 phiên, loại phiên cũ nhất khi đầy.
- Để chạy nhiều tiến trình hoặc nhiều máy, cần kho phiên chung và cơ sở dữ liệu kiểm tra phiên bản trong cùng giao dịch. Hệ thống hiện tại chưa có khôi phục mật khẩu qua email hoặc quản trị lớp.

## Kiểm tra

Chạy `node --test tests/platform.test.mjs tests/server.test.mjs`. Trên Node 20.19.3, 4 ca tích hợp tài khoản và 14 ca máy chủ đạt. Có thử đăng ký trùng, tách người và ngày, đổi tài khoản giữa các tab, lưu đồng thời, đăng xuất, khởi động lại dịch vụ, mã mời, từ chối Origin khác, cookie và ngưỡng 1 MiB. Trong 12 lượt ghi cùng bản, một lượt thành công và 11 lượt báo xung đột. Bộ kiểm tra dùng thư mục tạm và cổng loopback riêng.
