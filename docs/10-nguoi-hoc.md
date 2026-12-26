# Trải nghiệm người học và người nhận bài · WorkTrial

**Bản khảo sát ngày 19/12/2026, trước khi tích hợp luồng nhiều ngày và tài khoản.** Các tình huống dưới đây do agent nhập vai và thao tác bằng Playwright trên Chrome, mở tệp index.html ngoại tuyến trong hồ sơ tạm. Các kết quả áp dụng cho bản năm vị trí dùng khóa lưu trữ worktrial.v2. Khi nghiệm thu bản tiếp theo, cần ghi kết quả mới theo từng phép thử. Chưa có phỏng vấn người thật, dữ liệu tải đồng thời hay thử trên điện thoại vật lý.

## Ba nhu cầu khác nhau

| Vai mô phỏng | Việc cần hoàn thành | Dấu hiệu có thể tự làm được |
|---|---|---|
| Sinh viên mới, mở điện thoại giữa hai tiết | Hiểu cần giao gì, tìm đúng nguồn, làm một phần rồi quay lại | Biết tiếp tục từ bước nào, dữ liệu vừa nhập và chứng cứ trước đó còn hiện |
| Sinh viên làm tại phòng máy, mở hai tab | Dùng một tab đọc yêu cầu, tab kia viết bài, kết thúc phiên trước khi rời máy | Không mất bản mới khi tab cũ lưu. Người tiếp theo không thấy bài của người trước |
| Người hướng dẫn nhận nhiều bài cùng nghề | Phân biệt bản nháp và bài đã nộp, kiểm tra căn cứ, gửi yêu cầu sửa | Mở đúng phiên bản, biết học viên nào cần phản hồi và chỉ ra tiêu chí chưa đạt |

## Các phát hiện cần ưu tiên khi chuyển sang dùng chung

### 1. Dữ liệu giữa hai tab có thể ghi đè hoặc xuất hiện lại

Ở màn hình 390 × 844, nhập câu chuyện người dùng trong ca BA ở tab A. Mở tab B cùng hồ sơ và cùng địa chỉ. B đọc được câu vừa nhập. Sửa câu ở A thành “Bản mới đã được quản lý duyệt”, sau đó chỉ điền 1800 vào ô số giây ở B. Cả hai tab hiện “Đã lưu trên máy”. Sau khi tải lại A, câu chuyện trở về bản cũ và số giây là 1800.

Ở 1366 × 768, thử lại với thao tác xóa dữ liệu. Xóa có xác nhận ở A làm ô trống. Sửa ô số giây ở B, tải lại A, nội dung đã xóa xuất hiện trở lại. Mở một hồ sơ Chrome độc lập không thấy nội dung. Rủi ro này xảy ra khi cùng dùng một vùng lưu trữ, chưa chứng minh lỗi giữa hai tài khoản máy chủ.

**Điều kiện nghiệm thu.** Lưu theo người, nghề và ngày. Mỗi lần ghi hoặc xóa phải xác nhận phiên bản hiện tại. Nếu gặp bản cũ, giữ phần người dùng vừa gõ để họ có thể sao chép hoặc tải về, đồng thời cho phép tải bản mới. Chỉ báo đã đồng bộ khi máy chủ xác nhận. Thử lại với hai người đăng nhập luân phiên trên cùng máy và hai thiết bị của cùng người.

### 2. Điểm tự động có thể che khuất một bản giao không dùng được

Trên Chrome 390 × 844, giữ nguyên đáp án cấu trúc mẫu BA và điền một dấu hỏi vào từng ô câu chuyện người dùng và tiêu chí nghiệm thu. Hệ thống trả 100/100. Hộp phản hồi có nhắc người hướng dẫn cần đọc phần viết. Trang lịch sử hiện thời điểm và điểm. Người nhận phiếu vẫn chưa biết người hưởng lợi, ngoại lệ, kết quả mong đợi hay người xác nhận hoàn tiền.

Thử sửa phần viết sau khi nộp, mở lịch sử và tải lại lượt cũ. Lượt cũ còn nguyên và bản nháp mới cũng còn. Đây là hành vi cần giữ. Tuy nhiên, hai bản đều mang tên ba-ban-giao.txt. Người đọc nhiều bài phải mở từng tệp để xem có phần điểm hay không.

**Điều kiện nghiệm thu.** Tách điểm kiểm tra cấu trúc, trạng thái nhận xét và quyền chuyển giai đoạn. Gắn mã người học không chứa thông tin liên hệ, mã ca, ngày, mã lượt hoặc thời điểm và nhãn nháp hay đã nộp vào bản tải. Nêu rõ ai nhận và thao tác nào thực sự chuyển bài. Với ca BA, người hướng dẫn cần yêu cầu sửa bản chỉ có dấu hỏi dù phần quy tắc đạt trọn điểm. Bộ đếm ký tự không đủ kiểm chứng lập luận.

### 3. Sau gián đoạn, chứng cứ còn trong tệp nhưng khó tìm trên màn hình

| Thao tác thực hiện | Kết quả quan sát được | Cải tiến đề xuất |
|---|---|---|
| DA chạy `SELECT count(*) AS n FROM delivery WHERE is_current=1`, tải lại rồi chọn SQL | Trước khi tải lại thấy 28. Trang mở lại bảng nguồn đầu tiên. Câu SQL được giữ nhưng vùng kết quả trống. Bản tải xuống còn số 28 | Hiện khối kết quả đã lưu và tên truy vấn tạo ra nó, hoặc nút chạy lại kèm thông báo lần gần nhất |
| DA chạy đúng rồi gõ một cột không tồn tại và chạy lại | Có thông báo SQLite. Tệp tải có truy vấn lỗi đang soạn và truy vấn thành công trước đó kèm 28 | Giữ cách tách này, ghi rõ kết quả thành công gần nhất, tránh gắn số 28 vào truy vấn lỗi |
| QA thử RC1, giao tiêu chuẩn, 300.000 đ rồi tải lại | Lúc đầu phí 25.000 đ, tổng 325.000 đ. Nhật ký hiển thị mất dòng thử sau tải lại. Bản tải vẫn có đủ thông tin | Cho xem chứng cứ đã lưu bên cạnh nhật ký phiên hiện tại. Khi sang bản mới, đánh dấu rõ dữ liệu thuộc RC1 hay RC2 |
| DA mở rồi đóng một câu hỏi mẫu | Bản giao vẫn lưu câu hỏi và trả lời | Ghi đây là tài liệu đã xem. Tránh tính lần bấm xem như khả năng tự đặt câu hỏi |

### 4. Người học có thể biết trước biến cố

Ngay ở bước đối chiếu hiệu quả của Marketing, mở được “Tin mới sau 72 giờ”. Nếu đo khả năng điều chỉnh kế hoạch, hãy chụp lại dự báo đã chốt trước khi hiện tin mới. Cho phép quay lại xem kế hoạch trước và ghi rõ dự báo nào đang được so sánh. Khi tự luyện có thể cho xem trước, nhưng cần tránh dùng kết quả đó để đo phản ứng lần đầu.

Đã thử điều hướng ở 390 × 844. Trang Marketing rộng 390 px. Không thể suy ra khả năng nhập trên bàn phím ảo hoặc thao tác cảm ứng thật. Khi người học đổi nghề hoặc ngày, nên giữ tên nghề, số ngày, người nhận và trạng thái lưu ở gần vị trí nộp.

## Tình huống kiểm tra ngày tiếp theo

Các phép thử dưới đây là đề xuất của người phản biện. Cần chạy trên bản tích hợp mới trước khi kết luận.

| Nghề | Câu hỏi người hướng dẫn đặt ra | Bằng chứng mong đợi |
|---|---|---|
| Phân tích dữ liệu | Khi kho bổ sung giờ giao, đâu là bản cũ, đâu là tỷ lệ phải sửa? | Mốc chốt, quy tắc giữ bản hiện hành, tử số và mẫu số mới, phần khuyến nghị đổi hoặc giữ |
| Phân tích nghiệp vụ | Ngoại lệ vừa bổ sung ảnh hưởng trường hợp nào đã duyệt? | Phiên bản quy tắc, một ví dụ bị thay đổi và một phản ví dụ phải giữ nguyên, người xác nhận |
| Kiểm thử | Lỗi có chỉ xuất hiện khi đổi phương thức mà không tải lại giỏ? | Chuỗi thao tác trên cùng giỏ, số tiền trước và sau, ca đối chứng từ giỏ mới, quyết định phát hành |
| Tiếp thị hiệu suất | Nếu lô mới chưa đủ thời gian xác minh, có nên cắt ngân sách ngay? | Lô đủ tuổi, số khách chưa xác minh, điều kiện thay đổi quyết định, người và thời điểm xem lại |
| Điều phối | Hai đơn cùng khách đã có một lần gọi thì giao danh sách nào? | Phân biệt mã khách và đơn, thời điểm chốt nhật ký, giữ liên kết để truy nguyên cả hai đơn |

## Đối chiếu cách học và bàn giao

[Forage mô tả quy trình mô phỏng nghề](https://www.theforage.com/blog/basics/virtual-work-experience) có phần bối cảnh, giao nhiệm vụ, tự làm theo thời gian của người học và đối chiếu với bài mẫu sau khi nộp. WorkTrial có thể thêm một ví dụ bàn giao đã được nhận xét sau lần nộp đầu, rồi yêu cầu người học chỉ ra phần mình sẽ sửa và lý do.

[Riipen mô tả quá trình hoàn thành dự án](https://help.riipen.com/en/articles/8827609-project-completion-for-learners) và [các mốc bàn giao](https://help.riipen.com/en/articles/7339376-milestones) có người nhận, phạm vi người được xem, tài liệu đính kèm và phản hồi tại từng mốc. Với WorkTrial, mỗi ngày nên cho biết sản phẩm của ai, chuyển cho ai và đã được phản hồi chưa. Ghi rõ phản hồi đến từ kịch bản, máy hay người hướng dẫn. Nguồn là tài liệu công khai của nhà cung cấp, chưa dùng tài khoản thực để kiểm tra toàn bộ quy trình.

## Phiếu thử với người thật

Mời người học tự chọn một nghề, nói lại mục tiêu bằng lời của mình, tìm một bằng chứng, đóng trang, tiếp tục, nộp và chuyển cho người nhận. Không chỉ sẵn nút. Người nhận đọc riêng tệp và yêu cầu sửa một điểm. Ghi lại những lúc phải nhờ trợ giúp và câu hỏi người nhận không giải đáp được từ tệp. Dùng mã ngẫu nhiên khi người thử đồng ý. Không thu thông tin đăng nhập.

| Mã thử | Nghề và thiết bị | Tìm được nguồn đầu tiên sau bao lâu | Tự tiếp tục được? | Có mất nội dung? | Nhận diện đúng bản nộp? | Phản hồi khiến người học sửa điều gì? |
|---|---|---|---|---|---|---|
| | | | | | | |

Chỉ điền bảng này sau khi có phiên dùng thử thực tế. Không tính các lượt chạy tự động ở trên vào mẫu người dùng.
