# WorkTrial · Thực hành nghề Data

Bản mở rộng có **102 câu hỏi**, **18 sổ phân tích**, **24 bộ phỏng vấn** và **15 ca độc lập** bên cạnh 9 chặng dự án cho Data Analyst, Data Engineer và Data Scientist. Nội dung và dữ liệu nghiệp vụ đều mô phỏng.

## Chạy nhanh

Với Node.js 20 trở lên, chạy `npm ci`, sau đó `npm run build` và mở WorkTrial.html. Bản này dùng được ngoại tuyến. SQL chạy bằng sql.js và Python cơ bản chạy bằng Skulpt trong trình duyệt.

Để dùng tài khoản và PostgreSQL, xem [hướng dẫn triển khai](docs/16-database.md). Trên Windows x64 chạy Setup-Windows.cmd trước khi dùng WorkTrial-Web.cmd. Mô hình Qwen là tùy chọn. Đặt biến WORKTRIAL_RUNTIME trỏ tới thư mục chứa llama/llama-server.exe và hai phần mô hình nêu trong [mentor-local.ps1](mentor-local.ps1), rồi chạy `WorkTrial-Web.cmd ai`. Cấu hình cục bộ và trọng số không đi kèm kho này.

## Kiểm tra và phát triển

Chạy `npm test`, `npm run test:properties` và `npm run test:formal`. Các kiểm thử PostgreSQL cần WORKTRIAL_TEST_DATABASE_URL dành riêng cho thử nghiệm. Để chạy `npm run test:ui`, cài Chrome và Playwright qua `npm install --no-save --package-lock=false playwright`. Kết quả chịu tải trước đây thuộc phiên bản 5.

Xem [nguồn học liệu](docs/27-content.md), [phân công nghiệm thu](docs/28-release.md) và [kế hoạch phát triển](docs/26-benchmark.md).

## Tài liệu các bản trước
### WorkTrial 5 · Thực hành nghề Data

Trang chủ có bốn mục ngang hàng. Mở [hướng dẫn bản 5](docs/18-quality.md) để xem cách chạy, tiêu chí chấm và phạm vi thử nghiệm. Xem [đối chiếu StrataScratch và kế hoạch](docs/26-benchmark.md), [cấu hình AI](docs/19-ai-plan.md) và [kiểm chứng hình thức](docs/25-formal.md).

Trên máy demo, chạy `WorkTrial-Web.cmd ai` để bật Qwen. Bản web sử dụng PostgreSQL. Bản tự học bằng HTML có thể mở độc lập, không có đăng nhập, bàn giao trực tuyến hay AI.

## Tài liệu nền của Data Lab 4

Xem [hướng dẫn demo, kết quả và giới hạn](docs/17-data-lab.md). Chạy WorkTrial-Web.cmd trên máy demo đã cài sẵn. Máy Windows x64 mới có Node.js cần chạy Setup-Windows.cmd lần đầu. Với bản tự học, mở lab.html hoặc dùng `npm run build` để tạo tệp WorkTrial.html độc lập. Giao diện Data Lab ở / khi khởi động máy chủ. Bộ kiểm tra mới gồm tests/lab.cjs và tests/team.cjs.

## WorkTrial 3 · Thư viện cũ ở index.html

**Dùng thử ngay** bằng cách mở WorkTrial.html. Trong bộ mã nguồn, mở index.html với đầy đủ thư mục đi kèm. Không cần chạy tệp CMD để tự học. Bản web cho lớp sử dụng PostgreSQL, tài khoản cá nhân và mã mời. Xem [triển khai và kết quả nghiệm thu](docs/15-phat-hanh.md), [quản lý dữ liệu](docs/16-database.md) và [nghiên cứu nghề nghiệp](docs/09-chuyen-gia.md).

Chọn trực tiếp một ngày trên thẻ nghề. Xem hồ sơ, hỏi đồng nghiệp, làm bài rồi tải bản bàn giao. Ngày 2 có thể bắt đầu độc lập hoặc mở lại bài ngày 1. Mọi tình huống và dữ liệu đều mô phỏng.

Ngày 2 yêu cầu đính chính báo cáo sau đồng bộ, xác định quy tắc áp dụng cho đơn cũ, thử lỗi phụ thuộc lịch sử giỏ, phân tích độ trễ xác minh khách hoặc xếp lượt gọi theo khách thay vì theo đơn. Tại chín ca có phần viết, sau khi nộp có thể xem mẫu, mở lại ô cần sửa và so sánh hai lượt liên tiếp còn trong lịch sử. Ca điều phối ngày đầu có năm nhiệm vụ chọn đơn và phản hồi riêng. Trên trang chủ, nút **Tải hồ sơ** xuất các lần nộp mới nhất.

| Vị trí | Nhiệm vụ | Hướng dẫn cho người nhận xét |
|---|---|---|
| Data Analyst | Đối soát hai tuần giao hàng, so sánh từng tuyến và tư vấn quyết định | [Quy tắc và SQL](docs/nghe-da.md) |
| Business Analyst | Chốt yêu cầu hủy đơn và lập bảng quyết định cho kỹ sư | [ORD-218](docs/nghe-ba-qa.md) |
| QA Tester | Chạy thử hai bản giỏ hàng, báo lỗi và đề xuất phát hành | [SHIP-42](docs/nghe-ba-qa.md) |
| Performance Marketing | Ghép dữ liệu đăng ký với kết quả Sales, lập và điều chỉnh ngân sách | [Phương án hợp lệ](docs/nghe-marketing.md) |
| Điều phối đơn hàng | Thực hiện năm yêu cầu chọn danh sách đơn | [Hướng dẫn ca gốc](docs-dieu-phoi.md) |

## Khi thực hành

- Chế độ ngoại tuyến có bộ câu hỏi viết sẵn theo người. Chín ca có bài viết giữ bản nháp và tối đa 10 lượt nộp mỗi ca. Mở Lịch sử để xem phản hồi, tải một lượt hoặc xóa dữ liệu ca. Tài khoản web lưu riêng với khách. Tải bài trước khi đổi tệp hoặc đổi trình duyệt.
- SQL chạy trong bộ nhớ trên máy bằng sql.js 1.13.0. Mỗi lượt chạy thực hiện câu lệnh đọc đầu tiên, hiển thị tối đa 200 dòng. Kết quả có 2–30 dòng và cột số không âm có thể xem dưới dạng biểu đồ. Bản giao lưu tối đa 16.000 ký tự kết quả gần nhất. QA kèm tối đa 20 lần thử giỏ hàng trong bản tải xuống.
- Phản hồi tự động giúp phát hiện sai số, mâu thuẫn và thiếu điều kiện. Người hướng dẫn cần đọc các phần viết và yêu cầu người học bảo vệ quyết định. Xem [phản biện và tiêu chí dùng thử](docs/07-phan-bien.md). Các tài liệu 01–06 mô tả riêng phần điều phối xây dựng trước đây.
- WorkTrial.cmd mở index.html. Để hỏi tự do trên máy có sẵn mô hình, chạy `.\WorkTrial.cmd --ai` từ PowerShell và chờ Qwen4 tải. Cần Node 20+, llama.cpp và bộ GGUF của dự án Agent NCKH. Xem [cấu hình](docs/05-tich-hop.md). Mô hình có thể ghép sai câu hỏi. Chỉ dùng dữ liệu mô phỏng.

## Cấu trúc và kiểm tra lại

studio.js quản lý giao diện, lịch sử và xuất bài. Mỗi tệp roles định nghĩa một ca và tiêu chí. operations.html dùng engine.js và app.js. server.mjs cung cấp tệp tĩnh theo danh sách cho phép và API hỏi đáp. Bản ngoại tuyến dùng bản sql-asm.js bọc thành chuỗi cho Web Worker, kèm LICENSE-sql.js.txt.

Chạy trong thư mục này. Các bài kiểm tra trình duyệt cần Playwright và Chrome. Hai bài live tùy chọn cần máy chủ WorkTrial có Qwen đang chạy tại cổng 4173. Chỉ đặt WORKTRIAL_TEST_DATABASE_URL tới cơ sở thử nghiệm cho phép tạo schema riêng. Thiếu biến này thì kiểm thử tích hợp PostgreSQL bị bỏ qua và bài tải dùng JSON.

```powershell
npm ci
npm test
node build-offline.mjs WorkTrial-Classic.html
node tests/studio.cjs
node tests/ui.cjs
node tests/day2.cjs WorkTrial-Classic.html
node tests/review.cjs WorkTrial-Classic.html
node tests/embedded.cjs WorkTrial-Classic.html
node tests/journey.cjs
node tests/load-class.mjs 4 --minute
node tests/live-roles.mjs
node tests/live-qwen.mjs
```

Tệp tests/*-example.json là mẫu để kiểm thử. Chấm tự động dựa trên dữ liệu phía trình duyệt nên chỉ thích hợp để tự luyện.

