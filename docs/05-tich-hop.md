# Tích hợp AI cho WorkTrial

**Mục đích.** Học viên hỏi một đồng nghiệp giả lập để làm rõ yêu cầu trước khi chọn đơn hàng. Phần mềm giữ nguyên dữ kiện của bài. AI giúp nhận ra cách diễn đạt khác và có thể hỏi thêm một câu để học viên tự kiểm tra. AI không chấm điểm hay sửa danh sách đơn đúng.

## 1. Chọn cách chạy

| Chế độ | Nội dung gửi đi khi học viên bật AI | Trạng thái |
| --- | --- | --- |
| `offline` | Không gọi mô hình. Tra cứu bằng mã của bài tập trên máy. | Mặc định khi chạy `node server.mjs` không kèm cấu hình. |
| `qwen4` | Gửi câu tự gõ đến llama.cpp trên máy nếu cần ghép ý. Tạo gợi ý từ một cặp câu mẫu đã duyệt. | Phương án chính để thử hỏi tự do. |
| `ollama` | Gửi một cặp câu mẫu đã duyệt đến Ollama trên máy. | Tùy chọn cho máy đã có mô hình GGUF cục bộ tương thích. |
| `gateway` | Gửi số bài, vai và câu hỏi mẫu đến cổng HTTPS của đội. | Đã có mã khách cho hợp đồng nội bộ. Chưa kết nối SmartBot thật. |

**Chạy thử trên Windows** với Node.js 20 trở lên, từ thư mục chứa `server.mjs`. Tập lệnh `WorkTrial.cmd` dùng cấu hình mô hình của máy phát triển. Có thể mở trực tiếp `index.html` để luyện ngoại tuyến. Các lệnh PowerShell dưới đây phục vụ kiểm thử riêng máy chủ khi đã có tiến trình llama.cpp chạy tại cổng 18081.

```powershell
$env:WORKTRIAL_ADAPTER = 'qwen4'
node server.mjs
```

Mở [ứng dụng](http://127.0.0.1:4173/) và xem [trạng thái](http://127.0.0.1:4173/api/status). `enabled` cho biết cấu hình đã chọn có hợp lệ. Hãy thử một câu thực tế để xác nhận mô hình đã tải và có thể phản hồi. Nhấn Ctrl+C để dừng máy chủ. Đặt `$env:WORKTRIAL_ADAPTER = 'offline'` rồi chạy lại nếu muốn tắt tích hợp. Không cần cài gói npm.

## 2. Luồng của một lượt hỏi Qwen4

1. Máy chủ nhận bài, vai và câu hỏi. Danh sách hợp lệ do `WT.prompts(task, role)` cung cấp. Nhấn câu mẫu thì chọn trực tiếp. Nếu học viên gõ câu khác, thử `WT.ask(task, role, message)` và đối chiếu cả câu hỏi lẫn câu trả lời với danh sách của vai hiện tại.
2. Nếu chưa tìm được, gửi câu tự gõ và các **câu hỏi** của vai hiện tại cho mô hình qua địa chỉ cố định `http://127.0.0.1:18081/v1/chat/completions`. Mô hình chọn một mã từ 1 đến số câu trong danh sách, hoặc 0 khi không phù hợp. Máy chủ từ chối mã ngoài phạm vi và kết quả khác cấu trúc. Học viên có thể diễn đạt lại hoặc chọn câu mẫu.
3. Sau khi ghép thành công, máy chủ lấy câu trả lời từ `engine.js`. Một yêu cầu tách biệt chỉ chứa tên vai và cặp câu mẫu vừa chọn, tối đa 128 token đầu ra. Mục tiêu là một câu gợi mở tiếng Việt dưới 36 từ. Bộ lọc loại câu hỏi lặp nguyên văn, số, nội dung nhiều câu và một số dấu hiệu sai định dạng. Gợi ý không đạt có thể bị ẩn. Việc lọc theo mẫu vẫn có thể bỏ sót câu sai nghĩa hoặc loại nhầm câu hữu ích.
4. Giao diện hiển thị riêng câu trả lời chuẩn và gợi ý nếu có. Các bước chấm bài dùng dữ liệu bài tập. Với bài tự luyện, người dùng có thể đọc mã nguồn `engine.js` ngay tại trình duyệt. Cấu trúc này không phù hợp để giữ bí mật đáp án thi.

Bộ kết nối [llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md) trong `adapters/qwen4.mjs` dùng tên mô hình `mentor-qwen`, `stream: false`, `chat_template_kwargs.enable_thinking: false`. Lượt ghép ý giới hạn 24 token và ràng buộc JSON. Hai lần gọi dùng chung thời hạn 60 giây. Máy chủ chỉ cho phép một lượt đang xử lý.

## 3. Quy ước HTTP của WorkTrial

- `GET /api/status` trả ví dụ `{"enabled":true,"provider":"qwen4"}`.
- `POST /api/chat` nhận JSON từ cùng nguồn với trang web. Bắt buộc có đúng bốn trường dưới đây. Dùng câu hỏi thật lấy từ `WT.prompts` trong chế độ chỉ chấp nhận mẫu. Ví dụ sau minh họa cấu trúc khi gõ tự do.
  
```json
{"task":1,"role":"lead","message":"Em cần gọi cho nhóm nào ạ?","session":"demo-01"}
```

`task` là số nguyên 1–5. `role` nhận `lead`, `ops` hoặc `care`. `message` dài tối đa 512 đơn vị UTF-16. `session` là mã tạm 1–128 ký tự thuộc `[A-Za-z0-9_:-]`, chỉ kiểm tra định dạng rồi bỏ. Toàn bộ yêu cầu tối đa 4096 byte.

| Mã | Cách xử lý |
| --- | --- |
| 200 | Đọc `reply` và trường tùy chọn `tip` dưới dạng văn bản thuần. |
| 400, 403, 413, 415 | Kiểm tra dữ liệu, nguồn, độ dài và kiểu JSON. |
| 422 | `no_match` khi không ghép được câu. `preset_required` khi kênh chỉ nhận câu mẫu. |
| 429 | Chờ lượt trước hoàn tất. |
| 502, 503, 504 | Lỗi phản hồi, chưa bật tích hợp hoặc quá hạn. Có thể tiếp tục luyện ngoại tuyến. |

Máy chủ chỉ lắng nghe `127.0.0.1`. Nó phục vụ `index.html`, `app.js`, `engine.js`, `styles.css` và hai API trên. Không ghi nhật ký câu hỏi, mã phiên hay khóa. Không gửi lịch sử, danh sách đơn đã chọn hoặc mã do học viên viết. Khi gõ tự do, học viên cần tránh nhập thông tin riêng tư vì câu hỏi có thể đến tiến trình llama.cpp cùng máy. Kiểm tra cấu hình nhật ký của chính tiến trình đó. Không chia sẻ cổng qua mạng hay dịch vụ tạo đường hầm.

## 4. Chuẩn bị tích hợp VNPT SmartBot cho cuộc thi

[Điều khoản SmartBot của VNPT](https://smartbot.vnpt.vn/vi/term-of-use) hướng dẫn lấy tài liệu API/SDK sau khi đăng nhập mục **Sử dụng gói cước**. Chưa có thông số xác thực, URL dịch vụ và mẫu phản hồi của tài khoản cuộc thi để kiểm chứng. Bản thử Qwen4 và kiểm thử mô phỏng chưa chứng minh đã khai thác API của ban tổ chức.

**Hợp đồng do đội thiết kế.** Khi đặt `WORKTRIAL_ADAPTER=gateway`, máy chủ cần `WORKTRIAL_GATEWAY_URL` là HTTPS tới dịch vụ do đội kiểm soát, không có thông tin đăng nhập, chuỗi truy vấn hay đoạn neo, cùng `WORKTRIAL_GATEWAY_KEY` lấy từ kho bí mật. Thiếu cấu hình hợp lệ thì kênh tắt. Máy chủ gọi POST với `Authorization: Bearer <khóa nội bộ>`, gửi `{task, role, message}` từ mẫu có sẵn và chỉ nhận `{tip}`. Không đặt khóa VNPT hoặc URL phỏng đoán vào các biến này. Dịch vụ chuyển tiếp và kết nối nhà cung cấp còn cần triển khai.

**Các bước xác nhận khi nhận tài nguyên của ban tổ chức**

1. Đọc điều khoản tài khoản, xác nhận quyền dùng học liệu, chính sách lưu dữ liệu, hạn mức và cách gọi dịch vụ. Lưu khóa nhà cung cấp ở phía dịch vụ chuyển tiếp. Không đưa khóa vào file HTML, ảnh chụp, Git hay bản trình chiếu.
2. Tách học liệu theo bài và vai. Quản lý giải thích mục tiêu, vận hành làm rõ trạng thái hoặc mốc thời gian, chăm sóc khách hàng nêu điều kiện liên hệ. Dùng đúng nội dung được duyệt từ `WT.prompts`. Mỗi lần chỉ cung cấp phần cần thiết cho câu hỏi hiện tại. Không nạp bảng đáp án chấm điểm. Nếu gói hỗ trợ nhiều bot hoặc kho tri thức, kiểm tra riêng từng vai. Nếu không, ràng buộc phạm vi tại dịch vụ chuyển tiếp.
3. Triển khai qua tài liệu chính thức và thử trên tài khoản được cấp. Yêu cầu sinh câu hỏi gợi mở theo dữ kiện của vai. Kiểm tra tình huống nhầm bài, nhầm vai, phản hồi sai cấu trúc và hết hạn. Đối chiếu với trải nghiệm ngoại tuyến để đo giá trị AI và mô tả chính xác phần dùng VNPT trong hồ sơ song ngữ.

## 5. Kiểm thử và lựa chọn bổ sung

Chạy `node --test tests/server.test.mjs` từ thư mục dự án. Các bài kiểm thử dùng máy chủ HTTP cục bộ và phản hồi mô phỏng, không gọi mô hình hay dịch vụ bên ngoài. Chúng kiểm tra giới hạn truy cập, dữ liệu gửi đi, mã câu hỏi, phản hồi bất thường, thời gian chờ và yêu cầu đồng thời.

Để đánh giá mô hình thật, chuẩn bị ít nhất một câu diễn đạt lại và một câu cần từ chối cho từng cặp bài–vai. Gán nhãn trước khi chạy. So sánh nhận diện bằng quy tắc với nhận diện có AI trên cùng bộ câu hỏi. Ghi tỷ lệ ghép đúng, tỷ lệ từ chối đúng, số gợi ý làm lộ đáp án, số gợi ý thêm điều kiện sai và độ trễ. Kiểm tra cả gợi ý bị ẩn. Nếu mô hình ghép sai câu, câu trả lời chuẩn vẫn có thể sai ngữ cảnh. Khi đó giữ đường chọn câu mẫu và sửa cách ghép trước khi phát hành.

Chế độ bổ sung dùng `WORKTRIAL_ADAPTER=ollama` và `WORKTRIAL_MODEL` là tên mô hình đã có trên máy. Bộ kết nối chỉ gọi [thông tin mô hình](https://docs.ollama.com/api-reference/show-model-details) và [chat](https://docs.ollama.com/api/chat) tại `127.0.0.1:11434`, kiểm tra dấu hiệu mô hình từ xa trước khi gửi câu mẫu, không tải trọng số. Nếu sử dụng, bật `OLLAMA_NO_CLOUD=1` cho chính dịch vụ Ollama và khởi động lại dịch vụ theo [hướng dẫn của Ollama](https://docs.ollama.com/faq). Kiểm tra giấy phép mô hình trước khi sử dụng hoặc phân phối.
