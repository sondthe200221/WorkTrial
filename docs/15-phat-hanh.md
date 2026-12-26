# WorkTrial 3 · Bàn giao và triển khai lớp 100 người

## Dùng thử

Mở WorkTrial.html bằng Chrome hoặc Edge. Không yêu cầu máy chủ, tài khoản hoặc mô hình AI. Nếu dùng ZIP ngoại tuyến, giải nén và mở index.html. Dữ liệu khách phụ thuộc trình duyệt và đường dẫn, nên tải hồ sơ sau buổi học. Bản web cho lớp lưu từng tài khoản trong PostgreSQL. Bản thử Node ở localhost khi không đặt chuỗi kết nối chỉ dùng tệp cục bộ.

## Thay đổi qua các vòng phản biện

- [Chuyên gia nghề](09-chuyen-gia.md) đối chiếu công việc thực tế với tin tuyển dụng, quy trình và sản phẩm đào tạo. [Người học mô phỏng](13-trai-nghiem.md) chỉ ra lỗ hổng khi ghi đúng đáp án nhưng thiếu thao tác. [Nhóm sản phẩm](14-quyet-dinh.md) thống nhất giữ ngày hai độc lập và cho phép sửa bài không cần giải trình bắt buộc.
- Mỗi thẻ nghề nêu người nhận và sản phẩm. Sau khi nộp, chín ca có phần viết cho xem bài của mình cạnh mẫu có chú giải, quay về ô liên quan, ghi lý do sửa và đối chiếu lần liền trước. Danh sách tổng hợp chỉ lấy lần mới nhất của ca đã hoàn thành. Ca điều phối đầu tiên có năm nhiệm vụ và lịch sử riêng.
- Bài phân tích yêu cầu phát hiện bất thường và kiểm tra phiên bản dữ liệu, đối chiếu [hướng dẫn Microsoft Learn](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/pl-300). Truy vấn đang soạn và lần chạy có kết quả được tách riêng. Nếu dùng CSV, giải thích phép tính để đồng nghiệp có thể kiểm tra.
- Phiếu lỗi yêu cầu môi trường, mức ảnh hưởng, thao tác, kỳ vọng và thực tế theo [mẫu của Atlassian](https://www.atlassian.com/software/jira/templates/bug-report). Bài RC3 nhận biết giỏ mới, thay đổi phương thức và kiểm tra dưới ngưỡng. Lượt bấm lại trên giỏ cũ không được tính là một giỏ đối chứng.
- Các vai phản biện do agent mô phỏng. Chưa có người học hoặc nhà tuyển dụng độc lập xác nhận. Điểm phía trình duyệt dùng để tự luyện. Người học cần tải bài và gửi người hướng dẫn để nhận phản hồi về lập luận. Chưa có hộp thư chấm bài, khôi phục mật khẩu tự phục vụ hay chống gian lận.

## Kiến trúc được chọn

Trình duyệt → Caddy nhận HTTPS → một tiến trình Node.js phục vụ giao diện và API → PostgreSQL 17. Tệp tĩnh được nén sẵn. SQL trong bài học chỉ chạy trong Web Worker trên bảng mô phỏng, tách hoàn toàn khỏi PostgreSQL. Mỗi người có một bản ghi cho từng ca. Chỉ lưu nếu phiên bản cũ còn khớp để ngăn hai cửa sổ ghi đè. Phiên đăng nhập giữ trong bộ nhớ tối đa 8 giờ, khởi động lại ứng dụng cần đăng nhập lại. Một lớp trên mỗi cấu hình triển khai.

Chọn một máy chủ cho mục tiêu 100 người. Nhóm kết nối tối đa 12 theo cấu hình [node-postgres](https://node-postgres.com/apis/pool). Không chạy thêm bản sao ứng dụng khi chưa bổ sung lưu phiên và giới hạn truy cập dùng chung. Mỗi nguồn kết nối tới ứng dụng được phép 120 lần đăng ký và 120 lần đăng nhập mỗi phút, tính riêng. Qua một proxy cả lớp có thể dùng chung hạn mức. Chỉ mở cổng 80 và 443 của Caddy. Dữ liệu PostgreSQL và chứng thư nằm trên các volume riêng. Tài khoản ứng dụng có quyền đọc, thêm và sửa tiến độ. Tác vụ khởi tạo dùng quyền riêng.

## Đưa lên một máy chủ có tên miền

Chuẩn bị máy chủ Linux có Docker Compose v2, Node để tạo cấu hình và bản ghi DNS trỏ đến máy chủ. Giải nén bộ mã nguồn trong thư mục riêng. Thay ten-lop.example.org bằng tên miền sở hữu. Không chia sẻ tệp .env hay đầu ra chứa các biến môi trường.

~~~sh
node configure.mjs ten-lop.example.org
docker compose config --quiet
docker compose up -d --build
docker compose ps
curl -fsS https://ten-lop.example.org/readyz
~~~

Lệnh đầu tạo bí mật ngẫu nhiên, từ chối ghi đè .env. Chỉ phát giá trị WORKTRIAL_INVITE cho học viên. Không sửa riêng mật khẩu ứng dụng trong .env sau khi tạo vai trò. Đổi thông tin xác thực PostgreSQL và cập nhật cấu hình cùng đợt. [Compose](https://docs.docker.com/compose/how-tos/startup-order/) chờ DB sẵn sàng, bước setup khởi tạo quyền, ứng dụng trả ready rồi mới mở proxy. Khi DB lỗi, /readyz trả 503. Theo dõi endpoint đó từ bên ngoài, tình trạng container, dung lượng đĩa và số lỗi lưu. Kiểm tra mẫu trên hai tài khoản trước buổi học. Dừng lớp bằng docker compose stop, bật lại bằng docker compose up -d. Không xóa volume chứa dữ liệu.

Với Compose, chạy kiểm tra bằng `docker compose exec app node db-admin.mjs check`. Để sao lưu ứng dụng, trên máy chủ Linux chạy lệnh sau trong thư mục dự án, với đích lưu ngoài thư mục web.

~~~sh
umask 077
dest="$HOME/worktrial-backups"
mkdir -p "$dest"
docker compose run --rm --no-deps --user "$(id -u):$(id -g)" -v "$dest:/copies" app node db-admin.mjs backup "/copies/class-$(date +%Y%m%d-%H%M%S)"
~~~

Lưu bản sao sau mỗi buổi, trước nâng cấp và lưu thêm bản mã hóa ngoài máy. Quy trình chuyển đổi và phục hồi trên đích trống trong [tài liệu quản trị](16-database.md). Không tự động chuyển bài khách vào tài khoản. Chưa bật lịch sao lưu định kỳ. Không sử dụng tài khoản hay bài thật để chạy thử tải.

## Nghiệm thu tại máy phát triển

Windows, Intel Core i5-14500, 20 luồng, 31,77 GiB RAM, Node 20.19.3, PostgreSQL 17.12 cùng máy với trình phát tải. Đo HTTP cục bộ với 100 tài khoản khác nhau, tối đa bốn kết nối mỗi người, hai lượt đọc trạng thái song song mỗi người. Không khởi động lại giữa đăng ký và đăng nhập. Không gọi AI.

| Phép đo thời gian mỗi yêu cầu ở phân vị 95 | [Lượt 3.200 yêu cầu](load-release.jsonl) | [Lượt 9.200 yêu cầu](load-minute.jsonl) |
|---|---:|---:|
| Đăng ký | 3.989 ms | 3.977 ms |
| Đăng nhập | 3.920 ms | 3.896 ms |
| Lưu nháp đợt đầu | 32 ms | 35 ms |
| Đọc và ghi liên tục trong 60 giây | Không đo | 44 ms |
| Nộp bài | 22 ms | 21 ms |
| Tài khoản đọc đúng dữ liệu | 100/100 | 100/100 |
| Yêu cầu lỗi | 0 | 0 |

Mỗi lượt thử tải trang, đọc trạng thái mười ca, tải thư viện SQL, ghi năm nháp, nộp bài Data Analyst và kiểm lại mười ca. Lượt dài thêm 30 chu kỳ mỗi người, mỗi chu kỳ cách nhau hai giây, ghi và đọc lại đúng dữ liệu. Tổng cộng 6.000 yêu cầu trong pha 60 giây. Đây là thử nghiệm API theo kịch bản, chưa đo cả buổi học qua Internet, 100 trình duyệt dựng giao diện hoặc 100 người dùng AI. Cần đo lại ở máy triển khai với mạng thực tế. Mặc định gói triển khai tắt AI. Khi bật mô hình cục bộ, một lượt chạy, tối đa tám lượt đợi và có câu hỏi soạn sẵn để tiếp tục.

46 kiểm thử Node đạt với PostgreSQL, gồm quyền truy cập, phiên bản bài, chuyển lớp, sao lưu ứng dụng và khôi phục sang schema trống. Đã so từng bản ghi, từ chối ghi đè và từ chối bản sao bị sửa. Kiểm thử Chrome gồm các ca ở kích thước điện thoại và máy tính, hồ sơ, hai tài khoản, chuyển thiết bị mô phỏng bằng cửa sổ, xung đột và tải lại. Đã thử tài khoản DB hạn quyền. Máy này không có Docker. Đã đọc kiểm tra cấu trúc YAML, chưa chạy trực tiếp cả cụm Compose, cấp chứng thư, thử pg_dump/pg_restore hoặc triển khai công khai. Không có dữ liệu cũ của người dùng bị chuyển đổi khi nghiệm thu.
