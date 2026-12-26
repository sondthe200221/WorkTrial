# Hội thoại và phản biện với Qwen trên máy demo

Chạy WorkTrial-AI.cmd ở thư mục VNPT hoặc WorkTrial-Web.cmd ai trong mã nguồn. Dịch vụ trợ lý nghe tại 127.0.0.1 cổng 18081, web tại cổng 4273. Có thể kiểm tra [trạng thái](http://127.0.0.1:4273/api/ai-health) trước khi dùng. Nếu Qwen ngừng khi máy khởi động lại, chạy lại tệp CMD. Các tiến trình được quản lý theo PID và thời điểm khởi động. Dừng bằng WorkTrial-Web.cmd stop.

Mã nguồn không đóng gói trọng số mô hình hay trình llama-server của máy cá nhân. Xem đường dẫn RuntimeDir và hai phần tệp GGUF trong [mentor-local.ps1](../mentor-local.ps1). Trình khởi chạy dựa vào runtime đã có trên máy demo. Thiết lập đó không tự động có trên máy khác. Không cần AI khi mở bản HTML để tự học.

## Thử thật

1. Mở [ca phân tích doanh thu](http://127.0.0.1:4273/#da/0/chat). Hỏi Duy có nên bỏ dòng cùng SKU, sau đó hỏi phân biệt chúng bằng cột nào. Kiểm tra thông tin về line_no và mức chi tiết khi nối.
2. Ở chặng 2 của Data Scientist, hỏi Minh về event_min và loaded_min. Cửa sổ đo dựa trên lúc xảy ra sự kiện. Mốc kho nhận chỉ dùng cho ảnh chụp dữ liệu.
3. Nộp phiên [phỏng vấn thử](http://127.0.0.1:4273/#interview/da), chọn mục hỏi Qwen trong tổng kết. Hệ thống chuyển phần giải trình cuối và câu phản biện sang mô hình trên máy để chọn một tiêu chí cần xem lại. Tính năng này không sửa điểm.
4. Chạy node tests/live-dialogue.mjs docs/live-dialogue.jsonl để kiểm tra [9 tình huống giả lập](live-dialogue.jsonl). Dùng node tests/skills.cjs --live để kiểm tra bằng Chrome. Bộ thử cố định không đo được tỷ lệ đúng trên mọi câu hỏi.

## Lý do giới hạn câu trả lời

Bản thử đầu tiên tự sinh lời giải thích có câu đảo nghĩa event_min và loaded_min dù vẫn nhắc đúng tên cột. Bộ kiểm tra theo từ khóa đã bỏ lọt. Bản hiện tại dùng Qwen chọn nguồn dựa vào câu hỏi và tối đa ba tin nhắn trước của cùng người trong cùng chặng. Máy chủ gửi lại nguyên văn nội dung đã biên soạn. Hai câu hỏi khác nhau về một nguồn có thể nhận cùng đoạn. Nếu chọn sai nguồn, câu trả lời vẫn có thể lệch ý. Chưa hỗ trợ hội thoại tự do trên mọi chủ đề.

Dùng [schema đầu ra của llama.cpp](https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md) để ràng buộc mã nguồn. Mã 0 hoặc ngoài phạm vi bị loại. Quá hạn xử lý trả HTTP 504. Một máy Qwen chạy từng lượt, có thể bận hoặc hết thời gian khi nhiều người gửi cùng lúc. Kết quả tải PostgreSQL và HTTP không đo thông lượng suy luận.
