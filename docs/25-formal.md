# Kiểm chứng các quy tắc của WorkTrial bằng Z3

Chạy `node tests/formal.mjs` trong thư mục WorkTrial sau khi cài các gói phát triển. Lần chạy với Node 20.19.3 cho **11 chứng minh trong mô hình, 6 phản ví dụ và 3 phép đối chiếu dữ liệu**.

Với từng mệnh đề P, chương trình kiểm tra tập giả định H có nghiệm rồi mới xét H ∧ ¬P. Kết quả UNSAT chứng minh P dưới H. Kết quả SAT đưa ra một trường hợp mà P sai. Các trường hợp SAT dự kiến là một phần của bộ kiểm tra. Trạng thái chưa xác định, quá hạn hoặc kết quả khác dự kiến đều làm lệnh trả mã lỗi. Z3 có thể tìm được các bộ số phản ví dụ khác nhau.

## Đối soát và tiền trong ví

Đơn vị là đồng nguyên, có dấu. Với mỗi đơn đã hạch toán, x và y biểu diễn hai khoản chênh giữa thực tế và kỳ vọng. Cũng áp dụng được cho hai cửa hàng hoặc hai cấu phần trong một đơn.

| Mã | Kết quả | Quy tắc và hành động |
| --- | --- | --- |
| M1 | UNSAT | Tổng hai trị tuyệt đối bằng 0 khi và chỉ khi cả hai khoản bằng 0. Có thể gộp dần các khoản không âm theo cùng quy tắc. |
| M2 | UNSAT | Trị tuyệt đối của tổng không vượt tổng trị tuyệt đối. Vì thế lấy trị tuyệt đối ở cuối có thể làm báo cáo thấp đi. |
| M3 | SAT | +7.000 và −7.000 đồng cho tổng 0 nhưng quy mô cần đối chiếu là 14.000 đồng. Tách hai đơn cho vận hành kiểm tra phí. Chưa thể kết luận mất tiền. |
| M4 | UNSAT | Nếu giá trị sau ưu đãi dương, hoàn toàn bộ, phí 8% nguyên đồng không được hoàn lại và không có khoản khác thì số tiền vào ví kỳ đầu âm. Chỉ dựa vào dấu để quy lỗi sẽ loại cả trường hợp hợp lệ. |

Đối chiếu DA bằng mã JavaScript riêng trên `roles/da.js` cho thấy 537 đơn giao thành công trong tuần 09–15/11, 520 đã ghi ví. Trong số đã ghi ví, hai chênh lệch phí so với 8% khoản tiền hàng lần lượt là +7.000 và −7.000. Phép kiểm này lấy tiền hàng từ ví, chưa đối chiếu tính đúng đắn của mọi dòng hàng và phiếu hoàn.

## Phát lại sự kiện CDC

Xét một khóa (shop, order_id) hợp lệ ở một thời điểm chốt cố định. Mỗi bản tin có seq, offset dương và một mã nguyên đại diện cho toàn bộ nội dung nghiệp vụ, kể cả thao tác xóa. Hợp đồng yêu cầu cùng seq thì cùng nội dung. Chọn seq cao nhất, nếu bằng nhau chọn offset cao nhất để truy vết. Phải chọn phiên bản trước khi loại đơn đã xóa.

| Mã | Kết quả | Quy tắc và hành động |
| --- | --- | --- |
| C1–C3 | UNSAT | Phép chọn có tính giao hoán, kết hợp và lũy đẳng. Đổi thứ tự gộp hoặc đọc lại nguyên bản không đổi kết quả theo hợp đồng. |
| C4 | UNSAT | Gửi lại một trong hai sự kiện với offset mới lớn hơn cả hai vẫn giữ seq và nội dung cuối. Offset truy vết có thể đổi. |
| C5 | SAT | (seq 2, offset 1) đến trước (seq 1, offset 2). Chọn offset cuối đưa đơn trở lại bản cũ. |
| C6 | SAT | Bỏ giả định đồng nhất nội dung ở cùng seq, hai lần nhận seq 1 có thể mang nội dung 6 rồi 5. Lúc đó cần cách ly sai khác và xác minh ở nguồn. |

Đối chiếu DE trên `roles/de.js` cho thấy 93 khóa có seq của lần nhận cuối thấp hơn seq lớn nhất trước 07:00 ngày 18/11/2026 sau khi bỏ mã đơn trống. Mô hình chưa kiểm chứng bộ lập lịch hay thao tác thay phân vùng kho dữ liệu.

## Ra quyết định thử nghiệm sản phẩm

Đối chiếu DS trên `roles/ds.js` theo event_min trong khoảng từ lúc phân nhóm đến trước 2.880 phút sau đó. Mỗi tài khoản được tính tối đa một lần cho mỗi chỉ số. Kết quả A và B lần lượt có 200 và 250 người chuyển đổi, 20 và 32 người gặp lỗi, mỗi nhóm 1.000 người. Một người có thể thuộc cả hai tập.

Mô hình áp dụng công thức trong đề. Với a và b là số người của một chỉ số, bình phương sai số chuẩn tính theo điểm phần trăm là [a(1.000 − a) + b(1.000 − b)] / 100.000. Z3 xét nghiệm thực không âm và hệ số hữu tỉ chính xác 1,96 cho cận dưới chuyển đổi, 1,645 cho cận trên lỗi.

| Mã | Kết quả | Quy tắc và hành động |
| --- | --- | --- |
| D1 | UNSAT | Cận dưới chuyển đổi nằm giữa 1,345 và 1,355 điểm, cận trên lỗi giữa 2,365 và 2,375 điểm. Với 20.000 khách có cùng cơ cấu, đóng góp ước tính là 1.000 × 5.000 − 240 × 15.000 = 1.400.000 đồng. |
| D2 | SAT | Cận chuyển đổi vượt 1 và lợi ích dương vẫn không đủ để mở rộng. Cận trên lỗi vượt 2. Giữ A, điều tra lỗi và thử nghiệm lại theo kế hoạch đã duyệt. |
| D3 | UNSAT | Đúng bằng 1 ở cận dưới hoặc đúng bằng 2 ở cận trên đều không qua quy tắc nghiêm ngặt. So sánh trước khi làm tròn. |

Phép chứng minh dùng công thức xấp xỉ quy định trong đề. Nó không khẳng định xác suất bao phủ thực tế của khoảng tin cậy, tính đại diện của mẫu hay lợi ích thực thu trong tương lai.

## Lưu tiến độ và hết hạn phiên

Xét cùng một tài khoản và nhiệm vụ. Giả sử mỗi thao tác so sánh phiên bản và ghi là nguyên tử, chỉ chấp nhận phiên bản hiện hành từ 0 đến 9.007.199.254.740.990, ghi thành công tăng một bước. Bản ghi xóa giữ dữ liệu rỗng và phiên bản mới.

| Mã | Kết quả | Quy tắc và hành động |
| --- | --- | --- |
| V1 | UNSAT | Hai yêu cầu cùng phiên bản không thể cùng thắng khi yêu cầu thứ hai thấy kết quả ghi của yêu cầu thứ nhất. |
| V2 | UNSAT | Ghi hoặc xóa thành công giữ phiên bản trong miền số nguyên an toàn, tăng nghiêm ngặt và ngăn ghi lại từ phiên bản 0. |
| V3 | SAT | Nếu xóa vật lý và coi bản thiếu là phiên bản 0, tab cũ đọc 0 sẽ được ghi sau khi tab khác ghi 1 rồi xóa. Giữ bản ghi xóa ở phiên bản 2 ngăn trường hợp này. |
| V4 | SAT | Kiểm tra ở thời điểm 0 hợp lệ nhưng đến thời điểm 1 phiên có thể đã hết hạn đúng lúc 1. Phải xác định và kiểm tra thời điểm cấp quyền sau khi chờ tài nguyên. |

V3 và V4 là phản ví dụ cho **phương án thiết kế hoặc giả định yếu hơn**. Để xem hành vi máy chủ qua API, đọc [kiểm tra phiên và lưu trạng thái](21-access.md). Xem thêm [mô hình hai tab khách](23-qa.md) vì hai thao tác localStorage riêng rẽ không có giả định nguyên tử của V1.

## Phạm vi kết luận

Chương trình kiểm tra mô hình và tính lại ba nhóm số liệu từ đầu vào có sẵn. Nó không dịch tự động toàn bộ mã máy chủ, bộ chấm, trình duyệt hay SQL sang Z3. Sai sót trong giả định, thiếu quy tắc hoặc chênh lệch giữa mô hình và phần mềm vẫn có thể xảy ra. Khi thay hợp đồng dữ liệu hoặc quy tắc chấm, cần rà soát lại cả bài kiểm tra phần mềm và phát biểu hình thức.
