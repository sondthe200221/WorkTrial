# Vận hành dữ liệu lớp học bằng PostgreSQL

Dùng PowerShell trong thư mục WorkTrial. Chạy `npm ci --omit=dev` để cài thư viện. Dùng một cơ sở PostgreSQL dành riêng cho lớp, mã hóa ký tự UTF8, với tài khoản có quyền tạo bảng trong schema đích khi khởi tạo. Ví dụ dùng tên cơ sở `worktrial` và vai trò `worktrial_app`. Thay các tên này theo hệ thống. Nạp chuỗi kết nối dạng `postgresql://tên:...@máy:5432/worktrial` vào biến môi trường `WORKTRIAL_DATABASE_URL` từ kho bí mật của đơn vị. Tránh lưu mật khẩu trong lịch sử lệnh, ảnh màn hình hay ZIP.

## Phạm vi dữ liệu

Bảng `users` lưu tên đăng nhập, salt và giá trị băm. Bảng `states` liên kết theo tài khoản và mã ca, giữ phiên bản và JSON bài làm tối đa 1 MiB mỗi ca. Xóa bài vẫn giữ số phiên bản để chặn tab cũ ghi ngược. Phiên đăng nhập nằm trong bộ nhớ và kết thúc khi khởi động lại. Bài khách và dữ liệu thực hành truy vấn của Data Analyst nằm riêng ở trình duyệt, ngoài phạm vi sao lưu của lớp.

## Chuyển lớp JSON cũ một lần

Lớp mới có thể khởi động máy chủ với URL PostgreSQL để khởi tạo bảng rồi chạy lệnh check. Nếu chuyển từ JSON, trước tiên dừng máy chủ cũ, giữ nguyên bản nguồn đến khi nghiệm thu và trỏ URL vào **cơ sở riêng, trống**. Thay đường dẫn bên dưới nếu trước đây đã đặt WORKTRIAL_DATA_DIR.

~~~powershell
$old = Join-Path $HOME '.worktrial\classroom'
node db-admin.mjs migrate "$old"
if ($LASTEXITCODE -ne 0) { throw 'Chuyển lớp thất bại' }
node db-admin.mjs check
if ($LASTEXITCODE -ne 0) { throw 'Kiểm tra thất bại' }
~~~

- Thư mục nguồn chỉ gồm user-*.json và state-*.json của WorkTrial. Khi có tệp lạ, tệp tạm, dữ liệu sai định dạng hoặc bài thiếu tài khoản, kiểm tra lại nguồn. CLI không tự bỏ qua bản ghi.
- Sau khi khởi tạo bảng, CLI khóa hai bảng, xác nhận trống, nhập và đối chiếu lại từng dòng với nguồn trong [một giao dịch](https://node-postgres.com/features/transactions). Lỗi nhập sẽ hoàn tác dữ liệu. Các bảng rỗng có thể vẫn tồn tại. Khi mất kết nối đúng lúc xác nhận giao dịch, chạy check để biết dữ liệu đã vào hay chưa.
- Lệnh check chỉ đọc, kiểm tra UTF8, định dạng tài khoản, liên kết, mã ca, phiên bản, kiểu và dung lượng bài. Đối chiếu `users` với số tệp tài khoản và `states` với số tệp bài, bao gồm cả nháp và ca đã xóa. Kiểm tra này không chứng minh mọi bài có nội dung chính xác hoặc bản sao có nguồn gốc tin cậy.
- Đăng nhập bằng tài khoản thử có sẵn, kiểm tra bài cũ và lưu thử một ca trước khi mở lớp. Nếu phát sinh bài mới trên PostgreSQL rồi quay về nguồn cũ, dữ liệu mới sẽ bị bỏ sót.

## Sao lưu dữ liệu ứng dụng

Đặt WORKTRIAL_DATABASE_URL trỏ tới nguồn. Chạy `node db-admin.mjs backup THU_MUC_MOI` với đích mới ngoài thư mục web. Lệnh đọc tài khoản và bài từ một ảnh chụp nhất quán bằng REPEATABLE READ và ghi tệp kiểm tra sau cùng. Thư mục chứa dữ liệu cá nhân cùng thông tin xác thực đã băm. Giữ kín, mã hóa ở nơi lưu và chuyển bản sao đến thiết bị khác. Tệp kiểm tra giúp phát hiện thay đổi ngoài ý muốn. Chỉ khôi phục từ nguồn tin cậy.

Trên cơ sở thử nghiệm trống, dùng tài khoản quản trị có quyền tạo bảng và khóa bảng. Đổi WORKTRIAL_DATABASE_URL sang đích và chạy `node db-admin.mjs restore THU_MUC_BAN_SAO` rồi `node db-admin.mjs check`. So số tài khoản, số ca và mở thử bài. Phục hồi từ chối ghi đè đích có dữ liệu. Hãy dùng restore cho ảnh chụp và dành migrate cho thư mục JSON đời cũ. Bản sao ứng dụng không gồm thiết lập hạ tầng, vai trò PostgreSQL, phiên hay mật khẩu dịch vụ.

## Sao lưu và phục hồi thử bằng công cụ PostgreSQL

Chuẩn bị bộ công cụ dòng lệnh PostgreSQL tương ứng phiên bản máy chủ, có pg_dump, pg_restore và createdb. Các công cụ này dùng thông số libpq, **không tự đọc WORKTRIAL_DATABASE_URL**. Ví dụ dùng máy cục bộ và tài khoản được phép sao lưu, tạo cơ sở thử. Cấu hình xác thực qua tệp mật khẩu được bảo vệ hoặc lời nhắc. Đối chiếu máy chủ, cổng và tên cơ sở trước khi chạy.

~~~powershell
$env:PGHOST = '127.0.0.1'
$env:PGPORT = '5432'
$env:PGUSER = 'worktrial_app'
$stamp = Get-Date -Format 'yyyyMMddHHmmss'
$archive = Join-Path $HOME "worktrial-$stamp.dump"
if (Test-Path -LiteralPath $archive) { throw 'Đích đã tồn tại' }
pg_dump --dbname=worktrial --format=custom --file="$archive"
if ($LASTEXITCODE -ne 0) { throw 'Sao lưu thất bại' }
pg_restore --list "$archive"
if ($LASTEXITCODE -ne 0) { throw 'Không đọc được mục lục' }
$trial = "worktrial_restore_$stamp"
createdb --template=template0 --encoding=UTF8 "$trial"
if ($LASTEXITCODE -ne 0) { throw 'Cần đích mới và quyền tạo cơ sở' }
pg_restore --dbname="$trial" --single-transaction --no-owner --no-privileges "$archive"
if ($LASTEXITCODE -ne 0) { throw 'Phục hồi thất bại' }
~~~

[pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html) tạo bản sao logic tại thời điểm sao lưu. [pg_restore](https://www.postgresql.org/docs/current/app-pgrestore.html) trong ví dụ chỉ nhập vào cơ sở mới bằng một giao dịch. Ví dụ bỏ qua chủ sở hữu và quyền cũ nên phải cấp lại quyền thích hợp nếu dùng tài khoản khác. Chỉ phục hồi bản sao tin cậy. Mã mời, mã nguồn, cấu hình máy chủ và các vai trò toàn cụm cần được quản lý riêng.

Trong cửa sổ thử nghiệm riêng, đặt WORKTRIAL_DATABASE_URL trỏ đến cơ sở có tên trong $trial, chạy `node db-admin.mjs check`, so sánh số bản ghi tại mốc sao lưu, đăng nhập và thử lưu. Chỉ xem mục lục chưa đủ để xác nhận bản sao dùng được. Nếu cần phục hồi thật, dừng lớp, bảo toàn cơ sở hiện tại, xác nhận phạm vi thay đổi có thể mất sau mốc sao lưu rồi chuyển máy chủ sang cơ sở đã kiểm thử.

Nên sao lưu sau mỗi buổi và trước khi nâng cấp, giữ ít nhất một bản trên thiết bị riêng có mã hóa và giới hạn quyền đọc. Ví dụ trên chưa cài lịch tự động hoặc mã hóa tệp. Không đưa bản sao vào thư mục web hay gói phát hành.
