# Kiểm tra phiên, quyền và lưu trữ

Trong `tests/access.property.mjs`, thuộc tính P16–P18 kiểm tra hành vi quan sát được tại lớp xử lý tài khoản và qua HTTP ở cổng ngẫu nhiên trên 127.0.0.1, lưu trong thư mục tạm. P19 dùng PostgreSQL riêng cho kiểm thử, tạo schema nguồn và đích mới, rồi chỉ dọn các schema này. Tên, mật khẩu và dữ liệu đều do bộ kiểm thử tạo.

## Phản ví dụ đã tái hiện

P16a thất bại trước bản sửa. Seed 181607, đường dẫn 0, đầu vào `["da",1]`. Ca kiểm thử lưu dữ liệu của một học viên rồi cho phép bắt đầu đọc khi phiên còn hiệu lực. Trong khi thao tác đọc chờ dữ liệu, đồng hồ mô phỏng tiến tới sau hạn tám giờ một phút. Hàm đọc trả HTTP 200 cùng bài dù tại thời điểm tạo phản hồi phiên đã hết hạn.

`platform.mjs` nay kiểm tra lại chủ phiên sau khi nhận kết quả lưu trữ, tương tự nhánh hộp thư. Nếu phiên không còn hiệu lực, trả HTTP 401 và mã unauthorized. Không có điểm chờ bất đồng bộ giữa kiểm tra cuối và tạo phản hồi. Mệnh đề kiểm ở thời điểm máy chủ chấp nhận trả dữ liệu, không bảo đảm phiên còn hiệu lực ở thời điểm trình duyệt nhận byte cuối.

## Các thuộc tính được kiểm

| Mã | Mệnh đề và cách tìm phản ví dụ |
|---|---|
| P16a | Khi đổi thời gian lúc đang chờ đọc, phiên quá hạn không nhận nội dung bài. Sinh khóa ca và số phút sau hạn, gồm ví dụ cố định đã tái hiện. |
| P16b | Cookie và chủ tài khoản phải khớp khi đọc, lưu hoặc đổi mật khẩu. Đổi mật khẩu thành công thay cookie, vô hiệu các phiên khác của cùng người và không thay đổi phiên người khác. Kiểm tra đăng xuất đúng người và thử đăng nhập với mật khẩu cũ của tài khoản giả. |
| P17 | Mô hình tham chiếu giữ cặp phiên bản và dữ liệu riêng theo người × ca. Sinh chuỗi 3–11 thao tác. Ghi đúng phiên bản tiến một bước, ghi phiên bản cũ hoặc tương lai bị từ chối. Xóa vẫn tăng phiên bản. Ba ghi cùng phiên bản chỉ một ghi thắng, đọc lại đúng nội dung của lần đó và tài khoản khác giữ nguyên. |
| P18 | Người gửi do phiên quyết định. Dữ liệu đến đúng một hộp nhận, tài khoản khác không xóa được thư này. API trạng thái thông thường không cho chỉnh hộp thư. Ba thư tới cùng lúc được kiểm đủ sau khi lưu. |
| P19 | Khôi phục trên schema tạm bị thay đổi dữ liệu trước lần đối chiếu cuối phải hoàn tác cả tài khoản và bài. Bản đúng giữ nguyên từng hàng, phiên bản và trạng thái xóa. Khôi phục lặp từ chối ghi đè. Có dữ liệu Unicode và biên Number.MAX_SAFE_INTEGER. |

## Điều kiện để kết luận

P17 có thể suy ra bằng quy nạp cho mô hình lưu một máy chủ. Giả sử trạng thái ban đầu là (0, rỗng). Mỗi lần ghi hợp lệ đổi (v, d) thành (v + 1, d′) với điều kiện v khớp và nhỏ hơn giới hạn phiên bản. Các xử lý còn lại giữ nguyên. Do vậy phiên bản sau n lần ghi hợp lệ là n, kể cả khi d′ rỗng. Nếu cùng một khóa chỉ có một lần kiểm tra và cập nhật nguyên tử tại một thời điểm, sau lần thắng đầu tiên mọi lần ghi khác còn yêu cầu v đều không khớp. Trong chế độ tệp, điều kiện này dựa trên hàng đợi theo đường dẫn trong cùng tiến trình. Trong PostgreSQL, điều kiện dựa trên khóa chính và câu lệnh INSERT hoặc UPDATE có kiểm phiên bản.

Phép suy luận trên cần giả thiết không có ghi trực tiếp ngoài ứng dụng, không thay dữ liệu bằng bản sao cũ trong lúc lớp đang chạy và bộ lưu trữ nhất quán. Chưa chứng minh mọi lịch xen kẽ, mọi sự cố mất điện, mọi lỗi hạ tầng hay toàn bộ mã. Các property test có số lần chạy hữu hạn. P19 không thay thế kiểm thử thảm họa trên hệ vận hành.

## Chạy lại

Dùng `npm ci` để có phụ thuộc phát triển. Chạy `node --test tests/access.property.mjs`. Muốn chạy P19, đặt WORKTRIAL_TEST_DATABASE_URL cho cơ sở thử nghiệm UTF8 riêng có quyền tạo schema. Không đặt thì P19 được đánh dấu bỏ qua. Có thể đổi seed mặc định bằng WT_ACCESS_SEED. Các kiểm tra dành riêng cho PostgreSQL còn nằm trong tests/database.test.mjs và tests/db-admin.test.mjs.
