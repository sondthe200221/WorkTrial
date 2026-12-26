# Đối chiếu StrataScratch và kế hoạch phát triển WorkTrial

Bản nghiên cứu ngày 22/12/2026. Đối tượng là người học Data Analyst, Data Engineer và Data Scientist. Mục tiêu của lượt phát triển này là giúp người học biết mình thiếu kỹ năng nào, làm thử một công việc và chứng minh mình đã khắc phục sai sót.

## Kết luận để quyết định phạm vi

1. **Bốn mục chính ngang hàng** gồm [Câu hỏi phỏng vấn](../practice.js), [Phòng thí nghiệm dữ liệu](../labspace.js), [Phỏng vấn thử](../interview.js) và [Trải nghiệm công việc thực tế](../lab.js). Lộ trình, lịch sử và tài khoản là phần hỗ trợ. Xem [kết quả sau tích hợp](18-quality.md).
2. **Ca làm việc** có yêu cầu từ một người nhận cụ thể, dữ liệu chưa hoàn hảo, quyền quyết định, thời điểm phải trả lời và người cần xác nhận. Bài đúng ở phần luyện chỉ là tín hiệu để quay lại xử lý ca.
3. **Ưu tiên tiếp theo là giao lại kết quả cho đúng người và theo dõi đến khi được xác nhận.** Tình huống tạo khác biệt rõ nhất là một con số tổng vẫn đúng nhưng hai người nhận sẽ hành động sai. Người học phải tìm được bản báo cáo nào đã gửi, ai đã dùng, sửa tới đâu và cần đối chiếu gì để tránh lặp lại.

Không dùng số lượng bài, điểm tự chấm hoặc kết quả đo tải để suy ra sản phẩm tốt hơn đối thủ. Cần đo khả năng người học áp dụng kỹ năng vào một ca mới chưa gặp.

## Mức độ xác minh

- **Quan sát** là giao diện công khai, trang danh mục, FAQ hoặc tài liệu đọc được. Các trang động được đối chiếu thêm qua phiên duyệt công khai của nhóm. Không đăng nhập tài khoản khác, mua gói, tải tập dữ liệu giới hạn hay nộp bài lên nền tảng đối thủ.
- **Công bố** là tính năng hoặc hành vi chấm do StrataScratch mô tả. Chưa xác minh độ chính xác, tính công bằng, hiệu năng hoặc cách triển khai bên trong. Một số bài blog được đọc qua phần nội dung lập chỉ mục của trang chính chủ.
- **Mã nguồn** là đối chiếu tại thời điểm khảo sát, gồm cả phần nhiều nhóm đang ghép. Một mục có tệp nguồn chưa đồng nghĩa đã chạy qua mọi trình duyệt. Cột đề xuất và các mục tiêu đo bên dưới là kế hoạch.

## Ma trận chức năng và khoảng trống

| Nhu cầu | Bằng chứng trên StrataScratch | Đối chiếu WorkTrial | Quyết định sản phẩm |
|---|---|---|---|
| Tìm đúng bài | Quan sát [danh mục](https://platform.stratascratch.com/coding) có các nhóm phân tích, thuật toán, ML, thống kê, biểu đồ và khái niệm. Có bộ lọc, danh sách tuyển chọn, đánh dấu và bài sửa mã. | [skills.js](../skills.js) và [practice.js](../practice.js) gom 45 bài, gồm 24 SQL, 9 Python hoặc thuật toán và 12 bài phân tích. Có bộ lọc, lưu bài, lịch sử. | Thêm lựa chọn riêng “sửa mã”, “sai lại”, “chưa làm không gợi ý”. Tìm từ không dấu. Hiển thị rõ trạng thái chưa có bài phù hợp và thao tác xóa bộ lọc. |
| Học theo trình tự | Quan sát lộ trình [SQL](https://www.stratascratch.com/learn/comprehensive-sql) và [Python](https://www.stratascratch.com/learn/comprehensive-python) đi từ thao tác cơ bản đến ghép bảng và cửa sổ. | [paths.js](../paths.js) gắn mục tiêu từng mức vào vai trò, tách bài từng đạt và lần gần nhất còn sai. Python chạy bằng Skulpt trong trình duyệt, có giới hạn thư viện. | Gắn từng kỹ năng với một lỗi có thật trong ca. Bài kiểm tra chuyển giao phải thay đổi dữ liệu và yêu cầu. Chưa nên mô tả trình Python này là notebook Pandas. |
| Xác định vòng phỏng vấn | Quan sát [lộ trình phỏng vấn](https://platform.stratascratch.com/interview-loops) và ví dụ [vị trí kỹ sư dữ liệu](https://platform.stratascratch.com/interview-loops/meta/data-engineer) gom bài theo công ty, vai và vòng. | Có ba bộ đề bốn vòng cho mỗi vai trò. Đây là cấu trúc WorkTrial tự thiết kế. | Dùng ngành và mục tiêu nghề nghiệp để chọn đề. Hiển thị trước tiêu chí từng vòng. Tránh gắn nhãn doanh nghiệp thật khi chưa xác minh quy trình tuyển dụng. |
| Tập trong điều kiện áp lực | [FAQ phỏng vấn](https://platform.stratascratch.com/mock-interview) công bố 1–5 bài, 30–120 phút, chế độ sửa mã, kiểm đầu ra kết hợp đánh giá AI, tổng kết theo chủ đề và lịch sử. | Đồng hồ bài riêng trong [practice.js](../practice.js) cho phép nộp muộn. Đồng hồ chung trong [phiên thi](../interview.js) khóa vòng chưa nộp khi hết giờ. | Dùng cùng hạn chót cho cả phiên, giữ sau tải lại. Đánh dấu hết giờ, bài bỏ trống và lỗi môi trường riêng. Sau thi hiển thị điểm mạnh, một lỗi làm thay đổi kết quả và đường ôn đúng nội dung. |
| Hiểu bài khi mắc kẹt | [Bài giới thiệu gia sư](https://www.stratascratch.com/blog/meet-strataai) công bố trợ giúp dựa vào đề, mã, ngôn ngữ và lược đồ bảng. | [server.mjs](../server.mjs) giới hạn trả lời Qwen trong nguồn của đồng nghiệp hoặc tài liệu ca. Gợi ý kỹ năng do tác giả soạn. | Tách gia sư giải thích khỏi đồng nghiệp nghiệp vụ và người phỏng vấn. Gia sư có thể chỉ ra khóa bị trùng kèm một ví dụ. Đồng nghiệp chỉ xác nhận điều họ có căn cứ. Người phỏng vấn hỏi lại sau khi người học đã chốt phương án. |
| Giải việc nhỏ trước dự án dài | Quan sát [Data Labs](https://platform.stratascratch.com/data-labs) có dự án, phân tích ngắn, bài người dùng và mục đã lưu. [Mô tả phân tích ngắn](https://www.stratascratch.com/blog/what-are-mini-analyses) đề cập nhiều đầu ra nhỏ trong một buổi. | [Phòng thí nghiệm](../labspace.js) có ba đề ngắn và ba đề dài. Mỗi đề có ô SQL, ô Python, biểu đồ và ghi chú. Tách riêng ba ca công việc gồm chín chặng. | Đặt một ca ngắn 15–20 phút ở giữa hai mức. Người học phải bàn giao bảng ngoại lệ, một đề nghị hành động và một giới hạn. Có thể dở dang rồi quay lại. |
| Chấm một dự án mở | [Tài liệu bộ chấm](https://www.stratascratch.com/blog/data-project-and-mini-analysis-grader-and-evaluator) mô tả 5 chiều, ưu tiên xử lý dữ liệu và lập luận, giới hạn mức đánh giá khi có sai sót nghiêm trọng. Không đòi trùng từng dòng lời giải. | [notebook.js](../notebook.js) ghim trích đoạn. [recovery.js](../recovery.js) phân biệt đổi SQL, đổi đầu ra và thay đổi từng tiêu chí. Phần lập luận cần người đọc. | Đối chiếu mỗi kết luận với cột và dòng làm bằng chứng. Phản hồi nói rõ điều đã chứng minh, phần chưa đủ và phép thử tiếp theo. Không biến thiếu bằng chứng thành một nhận xét khẳng định sai. |
| Bảo vệ phương án | [Bảng tính năng](https://platform.stratascratch.com/pricing) phân biệt bảo vệ lời giải với bảo vệ dự án còn ghi sắp ra mắt. [Bài về bảo vệ dự án có trợ giúp AI](https://www.stratascratch.com/blog/the-real-test-of-an-ai-assisted-data-science-project) nhấn mạnh đánh đổi và giới hạn. | Người học giải thích căn cứ và thấy câu hỏi phản biện theo chặng. Mỗi đề có ba câu phản biện theo lựa chọn và cho phép hỏi Qwen khi xem kết quả. | Sau khi chốt, đưa một dữ kiện mới làm thay đổi điều kiện quyết định. Lưu người học giữ hay đổi đề xuất và lý do. Không tự kết luận đúng sai từ số chữ hoặc số từ khóa. |
| Nhận phản biện | Quan sát [dự án mẫu công khai](https://platform.stratascratch.com/data-projects/insights-failed-orders) có đề, lời giải, bài cộng đồng, thảo luận. Cần đăng nhập để tải dữ liệu. | [lab.js](../lab.js) cho đính kèm bài, gửi riêng theo tên đăng nhập và nhận phản hồi. Phản hồi văn bản chưa thể thay cho phê duyệt theo phiên bản. | Cho chọn bản nộp, tiêu chí cần kiểm và ẩn thông tin cá nhân khi xem trước. Phản hồi phải trỏ về đúng bản. Khởi đầu với cặp đồng nghiệp riêng trong lớp. |
| Hồ sơ năng lực | [Bảng tính năng](https://platform.stratascratch.com/pricing) công bố notebook chạy Python/SQL, chia sẻ ứng dụng và một số tính năng theo gói. | Hồ sơ ở [lab.js](../lab.js) giữ ba lần nộp gần nhất từng chặng. Luồng xuất cơ bản lấy bản mới nhất. | Xuất thêm báo cáo trước và sau, nêu sai lầm, cách phát hiện, hành động và xác nhận. Gắn nhãn “dự án mô phỏng”. Không công khai nội dung hay tên người phản biện mặc định. |

**Điểm cần thận trọng về thời điểm.** Bài giới thiệu phân tích ngắn có đoạn nói điểm tự động chưa ra mắt, trong khi tài liệu bộ chấm và bảng tính năng mô tả đã có chấm AI theo gói. Dùng tài liệu này làm căn cứ thiết kế. Chưa kết luận mọi bài, mọi gói hay tất cả người dùng đều có cùng trải nghiệm.

## Kế hoạch phát triển phần khác biệt

### P0 · Kết nối bốn chức năng và giữ đúng ý nghĩa đánh giá

- **Sản phẩm, giao diện.** Từ kết quả phỏng vấn hoặc ca sai, mở bài đúng kỹ năng. Khi quay về, giữ nguyên bản nháp, người nhận và chặng. Nếu chặng còn khóa, nói rõ cần nộp phần nào trước. Tránh để bài luyện tự đóng sự cố.
- **Chấm bài, QA.** Tách đầu ra, lựa chọn nghiệp vụ và lập luận. Tính đúng số nhưng chọn sai cách phát hành vẫn cần xử lý. Trường hợp người học chọn đúng nhưng số liệu thiếu phải yêu cầu kiểm chứng. Không coi tự luận chưa chấm là điểm 0 hay đạt.
- **Điều kiện phát hành.** Mỗi chặng có ít nhất một đường trở lại từ bài luyện. Cả 18 nhánh sai đều phải cho thấy người bị ảnh hưởng, việc cần làm và dấu hiệu kiểm tra lại. Tải lại không thay hạn phiên. Xem lại báo cáo cũ không được đem dữ kiện từ lần nộp mới vào quá khứ. Tham chiếu [bộ kiểm tra khắc phục](../tests/recovery.property.cjs).

### P1 · Xây một ca có hậu quả thay đổi theo hành động

Dùng ca đối soát Data Analyst làm mẫu trước. Dữ liệu giả lập hiện có 537 đơn, 518 khớp, 2 sai lệch và 17 chờ. Hai lệch trái dấu có độ lớn 7.000 đồng mỗi đơn. Tổng có dấu bằng 0 che khuất 14.000 đồng cần kiểm tra. [Mô hình kiểm chứng](25-formal.md) nêu phạm vi kết luận. Không quy đổi con số cần điều tra thành tiền mất.

| Mốc mô phỏng đề xuất | Thao tác người học | Kết quả cần quan sát và ghi lại |
|---|---|---|
| Nhận sổ | Chọn khóa, ngày, xét phạm vi và tách ba tập đơn | Mỗi đơn thuộc đúng một nhóm, tổng nhóm khớp phạm vi. Đơn chưa có dữ liệu vẫn là chờ. |
| Trước khi gửi | Chọn duyệt cả lô, giữ toàn bộ hoặc tách ngoại lệ. Chọn người nhận và đính kèm bằng chứng | Tính số đơn đã cho đi, bị giữ và cần điều tra từ tập khóa thực tế. Ghi phiên bản sổ. |
| Trước 16 giờ | Thu hồi, đính chính hoặc yêu cầu xác minh phí | Người nhận chỉ đổi trạng thái cho danh sách họ nhận. Nếu đính chính sau khi họ đã xử lý, phát sinh tác vụ đối chiếu lại. |
| Sổ kế tiếp lúc 9 giờ ngày 27/11 trong kịch bản | Nạp dữ kiện mới và chạy lại kiểm tra | Từng đơn chờ có thể khớp, sai lệch hoặc tiếp tục chờ. Duyệt lại cùng dữ liệu không tạo hai lượt phát hành. |
| Bàn giao lại | Nêu điều đã sửa, phần còn thiếu, người xác nhận và thời điểm kiểm tiếp | Đóng từng ngoại lệ khi có căn cứ gắn với đúng bản. Nếu nguồn mới đổi sau xác nhận, mở lại ngoại lệ liên quan. |

**Kỹ thuật và dữ liệu.** Lưu chuỗi sự kiện theo ca trong PostgreSQL, gồm mã ca, thứ tự, phiên bản nguồn, tham chiếu bản nộp, hành động, người thực hiện, mốc mô phỏng và khóa đơn liên quan. Dùng khóa chống xử lý lặp. Thời gian diễn tập tiến theo sự kiện hoặc nút chuyển mốc, không phạt người đang đóng trình duyệt. Cố định phiên bản dữ liệu và quy tắc khi so hai phương án. Giữ biên bản sự cố độc lập với giới hạn ba bài gần nhất để một lần nộp thứ tư không làm biến mất việc còn mở.

**QA và chuyên gia.** Với cùng nguồn và hành động, phát lại phải dẫn tới cùng trạng thái. Hai cập nhật cạnh tranh chỉ một bản được duyệt. Hồi đáp cho bản cũ không được đóng bản mới. Một đơn không vừa được duyệt vừa bị giữ. Không cộng trùng cùng ngoại lệ qua hai sổ. Hiển thị rõ khi cần con người đọc bằng chứng.

### P2 · Mở rộng nghề nghiệp và đo khả năng chuyển giao

| Vai trò | Biến cố mới | Tiêu chí đạt trong kịch bản mới |
|---|---|---|
| Data Engineer | Sau khi chuyển phiên bản, một cửa hàng báo số khác. Bản tin cũ đến sau lệnh xóa. | Khoanh vùng, xử lý lại đúng ngày, không hồi sinh đơn đã xóa, kiểm từng cặp ngày và cửa hàng, chứng minh lần chạy lặp ổn định và có đường quay lại. |
| Data Scientist | Đề xuất tăng tỷ lệ triển khai do giá trị kỳ vọng dương. Một phân khúc có tỷ lệ lỗi tăng, theo dõi chưa đầy đủ. | Giữ đúng mẫu số và cửa sổ đo, tách hiệu quả trung bình khỏi rủi ro. Chọn hành động phù hợp tiêu chí đã chốt và nêu điều kiện để thay đổi đề xuất. |
| Cả ba | Người phản biện yêu cầu giải trình cho cùng một số liệu với hai đối tượng người nhận | Bản kỹ thuật có phép kiểm tái lập được. Bản gửi quản lý có phạm vi bị ảnh hưởng, điều chưa chắc chắn và thời điểm cập nhật tiếp. |

## Cách kiểm tra giá trị với người học

Các ngưỡng dưới đây là **mục tiêu thử nghiệm**, chưa có kết quả thực địa.

| Phép đo | Thiết kế | Ngưỡng quyết định đề xuất |
|---|---|---|
| Dễ bắt đầu | Mời 12 người, mỗi vai 4 người, lần đầu tự tìm chế độ và bắt đầu bài | Ít nhất 10/12 người vào đúng chế độ trong 90 giây, không được nhắc. Ghi lý do từng trường hợp còn lại. |
| Quay lại sau khi ôn | Giao một lỗi có chủ đích, mở bài gợi ý, trở lại sửa và nộp | Ít nhất 10/12 về đúng chặng và không ai mất nháp. Không có ca nào tự đóng chỉ vì đạt bài luyện. |
| Chuyển giao | Cho làm hai tình huống cùng kỹ năng nhưng thay khóa hoặc dữ liệu. Đổi thứ tự A/B giữa các nhóm. Người chấm không biết người học đã dùng gợi ý nào. | Báo riêng đúng số, đúng quyết định và giải trình có căn cứ. Đo số quyết định sai nghiêm trọng và thời gian khắc phục. Nhóm nhỏ chỉ cho tín hiệu, chưa đủ kết luận vượt đối thủ. |
| Độ tin cậy chấm | Hai chuyên gia chấm độc lập một bộ bài đúng, sai, đúng nhờ may mắn, đáp án khác hợp lệ và bài thiếu bằng chứng. Đối chiếu từng tiêu chí. | Không tự xác nhận ca nguy cơ cao đang thiếu bằng chứng. Dừng tự chấm tiêu chí nếu còn bất đồng về định nghĩa. |
| Hoạt động khi nhiều người dùng | 100 phiên web đăng nhập, lưu nháp, nộp sát hạn và tải lại. Đo AI riêng theo hàng đợi, tỷ lệ trả lời đúng nguồn, độ trễ và tình trạng bận. | Không mất hoặc trộn bản nộp. Khi AI bận vẫn có thể làm bài và nộp. Không gộp 100 phiên web thành cam kết 100 lượt sinh câu trả lời AI cùng lúc. |

Chỉ lưu dữ liệu thử nghiệm tối thiểu đã được đồng ý. Không đưa chat riêng, tên tài khoản hay mã nguồn của người học vào báo cáo công khai. Khi chưa đủ mẫu đồng nhất về đề và thời gian, hãy hiển thị tiến bộ cá nhân thay vì xếp hạng phần trăm so với cộng đồng.
