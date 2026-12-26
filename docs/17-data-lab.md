# WorkTrial Data Lab 4 · Bản chạy thử

## Kịch bản trình diễn 3 phút

1. Mở trang chính rồi chọn **Vào tình huống**. Cả ba nghề đều có tình huống độc lập. Phần này dùng để so sánh quyết định, không được tính là bài thực tập đã nộp.
2. Chọn đóng cả 537 đơn vì tổng ví khớp. Xem Hà phải mở lại 19 đơn rồi bấm **Truy vết từng dòng dữ liệu**. 17 đơn chờ ví và hai đơn sai phí là hai loại vấn đề khác nhau. Tải bảng đối soát để kiểm từng đơn.
3. Quay lại trước quyết định và thử giữ cả lô. 103.442.830 đồng của những đơn đã khớp sẽ bị treo chờ xác nhận. Đây là giá trị chờ xử lý, không phải tiền mất. Thử tiếp phương án tách hai ngoại lệ và theo dõi 17 đơn. Mở nhật ký để so sánh.
4. Chuyển sang Data Engineer. Xem vì sao tổng bằng nhau và chạy lại ra cùng kết quả vẫn chưa đủ điều kiện phát hành. Data Scientist có thanh điều chỉnh quy mô dự kiến. Tăng quy mô không tự làm cho một kết quả thí nghiệm đáng tin hơn.
5. Trong dự án đầy đủ, hỏi đồng nghiệp, đọc tài liệu, chạy truy vấn, ghim kết quả và bàn giao. Nếu gây sự cố, chọn **Quay lại và sửa**, trả lời yêu cầu khắc phục rồi nộp lại. Hệ thống lưu ba lần gần nhất mỗi chặng, 15 lần diễn tập gần nhất và các truy vấn được ghim. Hồ sơ TXT lấy lần nộp mới nhất.
6. Để phản biện theo cặp, đăng nhập hai tài khoản trong hai hồ sơ trình duyệt riêng cùng máy chủ. Sau khi nộp bài, mở **Bàn giao nhóm**, chọn bản nộp và nhập tên người nhận. Người nhận làm mới hộp nhận, đọc bằng chứng rồi phản hồi. Chỉ chia sẻ bài mô phỏng. Thư đã gửi là bản sao riêng tới người nhận, họ chủ động xóa khi cần. Mỗi hộp có tối đa 25 thư.

## Đối chiếu đề xuất và bản hiện tại

| Mục tiêu | Đã triển khai | Giới hạn |
|---|---|---|
| Chủ động làm rõ yêu cầu | Tin giao việc, tài liệu và câu hỏi theo đồng nghiệp từng chặng | Mặc định dùng kịch bản. Chỉ khi cấu hình Qwen4 cục bộ mới phân loại câu tự do |
| Tác động dây chuyền | 27 lựa chọn cho 9 chặng, phản hồi của người bị ảnh hưởng, số liệu và việc phát sinh | Nhánh phản hồi viết sẵn theo quy tắc. Tại chặng cuối có truy vết tính lại từ bảng và phép thử quy mô. Không tự suy diễn nguyên nhân từ văn bản |
| Học từ sai lầm | Khôi phục nội dung trước quyết định, giải trình khắc phục, giữ lần nộp trước và so thay đổi | Bản nháp hiện tại sẽ được thay sau khi xác nhận quay lại. Những chặng đã nộp sau đó vẫn giữ hồ sơ ban đầu |
| Đánh giá quá trình | Ghi số ý đã mở hỏi, đáp án có cấu trúc, bằng chứng SQL, kết quả hành động | Mở câu hỏi chưa chứng tỏ hiểu yêu cầu. Máy chưa xác minh toàn bộ logic SQL hay chất lượng lập luận. Cần người hướng dẫn đối chiếu |
| Cá nhân hóa | Đề xuất luyện lại chặng còn sự cố, số liệu sai hoặc chưa khai thác đủ thông tin | Dùng điều kiện xác định trước, chưa sinh nhiệm vụ động |
| Cùng thực tập | Gửi bài, đọc và phản biện giữa tài khoản trên cùng máy chủ | Làm việc không đồng thời, chưa cùng sửa một tài liệu trực tiếp |

## Cài đặt và vận hành

- Máy phát triển này có sẵn Node và PostgreSQL dành riêng cho demo. Chạy WorkTrial-Web.cmd tại thư mục dự án. Địa chỉ mặc định http://127.0.0.1:4273/ và PostgreSQL chỉ nhận kết nối nội bộ ở cổng 55473. Gõ `WorkTrial-Web.cmd stop` trong Command Prompt để dừng. Bài đã lưu nằm tại %LOCALAPPDATA%\WorkTrialLab. Không xóa hoặc sao chép riêng credentials.dpapi. Khi khởi động lại máy chủ cần đăng nhập lại.
- Máy Windows x64 khác cần Node.js và npm. Giải nén bộ mã nguồn, chạy Setup-Windows.cmd lần đầu để lấy các phụ thuộc có khóa phiên bản và PostgreSQL di động. Cần Internet ở lần cài đặt. Các lần sau mở WorkTrial-Web.cmd. Không mở bản demo nội bộ trực tiếp ra mạng.
- Bản HTML tự học lưu dữ liệu theo đường dẫn và trình duyệt. Đăng nhập, đổi mật khẩu hoặc gửi bài giữa các tài khoản yêu cầu máy chủ. Chưa có email khôi phục mật khẩu. Tài khoản web không nhập bài khách tự động.
- Để triển khai có tên miền, xem [hạ tầng và Compose](15-phat-hanh.md). Chạy setup bằng quyền chủ bảng sau khi sao lưu nếu đã có cơ sở bản 3. Tác vụ này bổ sung các khóa da, de, ds, profile, inbox cho bảng states và cấp quyền đổi thông tin xác thực. Hộp thư không được ghi qua API lưu tiến độ. Xem [sao lưu và khôi phục](16-database.md). Chưa thực hiện triển khai Internet.
- Các ca đời trước vẫn truy cập được tại /index.html. Bản Data Lab thay trang gốc / và có lối riêng /lab.html. Không dùng chung mã ca giữa hai phiên bản.

## Nghiệm thu

- 49 kiểm thử Node đạt, gồm PostgreSQL, kiểm tra phiên, thay mật khẩu, dữ liệu cũ, khôi phục và API đồng nghiệp. tests/lab.cjs chạy trên Chrome ở chiều rộng 390 và 1366 px. Bài sửa lại DA3 kiểm tra trường hợp số liệu đúng nhưng hành động sai. tests/team.cjs kiểm hai tài khoản, đăng nhập lại, hồ sơ, bằng chứng và trao đổi. tests/journey.cjs kiểm xung đột hai cửa sổ.
- [Nhật ký tải bản Data](load-v4.jsonl) ghi 100 tài khoản HTTP cùng đăng ký, đăng nhập, tải giao diện, tải thư viện SQL, đọc hồ sơ và ba dự án, lưu nháp, ghi và đọc mỗi hai giây trong một phút, nộp rồi kiểm tra lại. Đúng dữ liệu 100/100, 8.000 yêu cầu, 0 lỗi. Phân vị 95 của đăng nhập 5,52 giây, đọc/ghi trong phút hoạt động 111 ms và nộp 48 ms. Lượt này đọc bốn mục thay vì mười mục của bản 3. Không so trực tiếp hai tổng số yêu cầu.
- Đo trên Windows, Intel i5-14500, 31,77 GiB RAM, Node 20.19.3 và PostgreSQL 17.12 cục bộ. Chưa đo tải Internet, 100 trình duyệt, 100 phiên AI, hay cả buổi học. Máy chủ mặc định tắt AI. Qwen được thử bằng phản hồi mô phỏng ở bản này.
- [Nghiên cứu Data Analyst](v4-da.md), [đối chiếu DE và DS](v4-impact-review.md), [phản biện từ vai người học](v4-user.md). Phản biện là mô phỏng bằng agent, chưa có nghiên cứu người dùng độc lập.
