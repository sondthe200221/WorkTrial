# WorkTrial 5 · Hướng dẫn demo và nghiệm thu

Tại máy demo, chạy WorkTrial-AI.cmd ở thư mục VNPT rồi mở [trang chủ](http://127.0.0.1:4273/). Để chỉ tự học, mở WorkTrial-Data.html. Bản HTML không cần cài đặt. Chạy WorkTrial-Web.cmd stop trong thư mục mã nguồn để dừng dịch vụ do trình khởi chạy quản lý.

## Bốn lối vào

| Mục | Thử trong vài phút | Điều cần kiểm tra |
|---|---|---|
| [Câu hỏi phỏng vấn](http://127.0.0.1:4273/#practice) | Chọn Python rồi thử một bài sửa mã. Đổi qua SQL và nộp một kết quả thiếu cột. | Phản hồi đúng ca kiểm tra, lưu nháp, gợi ý hai bước, bộ lọc, đánh dấu, xem lại hai lần nộp gần nhất. |
| [Phòng thí nghiệm dữ liệu](http://127.0.0.1:4273/#labspace) | Mở một trong sáu đề. Chạy SQL, chuyển đầu vào Python sang kết quả SQL, viết nhận định và xuất báo cáo. | Sửa SQL thì kết quả phụ thuộc hết hiệu lực. Mở lại phải chạy lại các ô. Notebook có ba phần cố định, giữ mã và ghi chú riêng từng đề. |
| [Phỏng vấn thử](http://127.0.0.1:4273/#interview) | Chọn nghề, một trong ba đề và 30–120 phút. Thử đổi phương án vòng 4 rồi quay lại. | Mỗi phương án có phản biện và nháp riêng. Đồng hồ chung giữ hạn cuối khi tải lại. Tối đa sáu báo cáo gần nhất. |
| [Trải nghiệm công việc thực tế](http://127.0.0.1:4273/#cases) | Trước tiên [thử duyệt cả lô](http://127.0.0.1:4273/#trial) khi tổng vẫn khớp. Sau đó làm ca đầy đủ, ghim SQL, nộp, kiểm tra và sửa. | Ba nghề × ba chặng × ba quyết định. 18 nhánh sai có diễn biến nếu trì hoãn. Tải lại để so bản trước và sau. Từng chặng giữ tối đa ba lần nộp. |

[Lộ trình](http://127.0.0.1:4273/#paths) đề xuất bài theo vai và lần làm gần nhất. Hồ sơ cho tải bản mới nhất hoặc nhật ký các bản còn giữ. Dữ liệu mô phỏng, nhận định của đồng nghiệp và mốc xử lý thuộc tình huống học tập.

## Cách chấm

- 24 câu SQL đối chiếu tên, thứ tự cột, thứ tự dòng và giá trị trên dữ liệu gốc và biến thể. Mỗi bài đã thử một truy vấn ghi cứng kết quả của bộ gốc. Phép đối chiếu hữu hạn không bảo đảm tương đương trên mọi dữ liệu.
- 9 bài Python và thuật toán, gồm 3 bài sửa mã. Chạy Skulpt trong worker, chỉ hỗ trợ Python cơ bản, không cài pandas, NumPy hay scikit-learn. 12 bài thống kê, biểu đồ, tư duy và ML yêu cầu tính số và quyết định. ML ở đây tập trung đánh giá mô hình, chưa có môi trường huấn luyện.
- Thi thử có bốn vòng, mỗi vòng tối đa 25 điểm. SQL đạt cả hai bộ mới có điểm. Python tính theo tỷ lệ ca đúng. Phân tích có 10 điểm tính số và 15 điểm quyết định. Vòng cuối chấm lựa chọn, phần tự luận cần người đọc. Bỏ qua hoặc hết giờ trước khi nộp được 0 điểm cho vòng đó. Điểm không chứng nhận năng lực tuyển dụng. Bộ đề và đồng hồ chạy ở trình duyệt, chưa dùng để tổ chức kỳ thi có giám sát.
- Ca thực tế tách điểm kiểm số và hệ quả quyết định. Sau khi sửa, hệ thống đối chiếu trích đoạn kết quả đã ghim, vẫn chờ người nhận đánh giá. Chưa có phê duyệt đóng sự cố theo phiên bản hay cộng đồng công khai.

## Các thuộc tính đã rà soát

| Nhóm | Phạm vi và mã kiểm tra |
|---|---|
| P01–03 | [Nhận dạng câu hỏi tiếng Việt](../tests/core.property.mjs) về quá hạn, thời gian chờ, đúng hẹn và chưa giao. |
| P04–10 | [Nộp, nháp, SQL, bằng chứng, xuất file, 72 giờ, giỏ RC3, màn hình nhỏ](20-bugs.md). |
| P11–13 | [Tiến độ nhiều tab và lịch sử](23-qa.md). Có phản ví dụ ghi đè khi hai tab khách cùng đọc trước khi ghi. |
| P14–15 | [Nén HTTP, mã nguồn nhúng, phạm vi AI, giới hạn thời gian](../tests/core.property.mjs). Đã sửa chấp nhận gzip khi trọng số 0 và câu trả lời đến sau hạn. |
| P16–19 | [Phiên, phân quyền, đổi mật khẩu, xung đột, sao lưu](21-access.md). |
| Bản 5 | Các bộ thử SQL, Python, phân tích, notebook, phản biện, lộ trình và phục hồi nằm trong tests. Xem [mô hình hình thức](25-formal.md) và [rủi ro sản phẩm](26-benchmark.md). |

Chưa thể xác nhận mọi lỗi lịch sử đều có property test. Các lỗi có đầu vào tổng quát được kiểm bằng sinh dữ liệu hoặc duyệt trường hợp hữu hạn. Một số luồng Chrome và tình huống Qwen vẫn dùng kịch bản cố định. 11 chứng minh và 6 phản ví dụ bằng Z3 áp dụng trong mô hình đã ghi, kèm ba phép đối chiếu dữ liệu.

## Tái kiểm tra

Cài phụ thuộc bằng npm ci. Dùng npm test, npm run test:properties và npm run test:formal. Các ca PostgreSQL cần WORKTRIAL_TEST_DATABASE_URL riêng cho kiểm thử. npm run test:ui cần Google Chrome và module playwright mà Node tìm được. Chi tiết [thử AI](19-ai-plan.md).

[Nhật ký tải](load-v5.jsonl) ghi một lượt mô phỏng 100 người, bốn kết nối mỗi người trên cùng máy. PostgreSQL riêng cho thử nghiệm. Đã gửi 2.000 yêu cầu, xác minh lại 100 người, 0 lỗi. Chỉ đo lưu lượng HTTP theo kịch bản, không bao gồm 100 suy luận AI, không mô phỏng 100 trình duyệt đồng thời chạy Python và không thay cho thử tải duy trì trên hạ tầng triển khai.
