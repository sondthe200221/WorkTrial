# Các bất biến của giao diện WorkTrial

## Chạy lại

Tại thư mục WorkTrial, cài các phụ thuộc phát triển và dùng Chrome với Playwright có thể nạp qua Node. Các bài dưới đây mở bản ngoại tuyến trong hồ sơ Chrome tạm.

```powershell
$env:FC_SEED='204175'
node tests/ui.property.cjs
$env:FC_SEED='9232'
node tests/ui.property.cjs
node tests/lab.cjs
node tests/studio.cjs marketing
```

Mỗi seed chạy 101 trường hợp sinh bằng fast-check và cùng 40 phép chuyển RC3. Khi lỗi, lưu seed cùng đường dẫn thu nhỏ và tên nhóm. Có thể chạy riêng một nhóm như `node tests/ui.property.cjs queries`. Đã chạy thành công cả hai seed, 9 chặng Data, 3 diễn tập, lưu và tải lại bài cùng kịch bản marketing. Một lượt trung gian hết thời gian chờ ô SQL khi nhóm phát triển đang chỉnh sửa. Sau đó cả nhóm riêng và hai lượt đầy đủ đều qua. Chưa xác định nguyên nhân lượt chờ đó.

## Phản ví dụ và phạm vi kiểm tra

| ID | Tình huống | Điều kiện được kiểm tra |
| --- | --- | --- |
| P04 | Giải trình bằng `?`, chỉ số, ký tự ẩn hoặc khắc phục bằng khoảng trắng từng vượt kiểm tra có nội dung. | 24 chuỗi đầu vào, mỗi chuỗi thử ở lý do, ghi chú đối soát và khắc phục. Lần nộp thiếu chữ phải giữ nguyên lịch sử và biểu mẫu. Trường mã vẫn cho phép số. |
| P05 | Chạy A rồi sửa thành B từng cho phép xuất CSV của A. Với `SELECT 1; SELECT 2`, trình chạy từng ghim toàn bộ văn bản kèm mỗi kết quả đầu. | 6 lần sinh câu lệnh cùng thời điểm sửa trước hoặc sau khi chờ kết quả. Chỉ dùng kết quả khi văn bản sau khi cắt khoảng trắng đầu cuối khớp câu đã chạy. Trình phân tích SQL giới hạn một lệnh, chấp nhận dấu chấm phẩy trong chuỗi và chú thích. Lệnh lỗi hoặc nhiều lệnh không thay đổi bằng chứng đã ghim kể cả sau tải lại. |
| P06 | A và B trong một chặng từng chung tên tệp. Chỉ thêm thời gian vẫn trùng nếu nộp cùng mili giây. | 3 bộ A/B và nháp C, cố định đồng hồ lúc nộp. Tên ba tệp phải khác nhau. Tải lại vẫn giữ tên, nội dung. Khôi phục A vào nháp phải giữ B trong lịch sử. |
| P07 | Ghi chú `?` từng mở báo cáo sau 72 giờ khi đã điền số. | 6 bộ dự báo. Khóa báo cáo khi thiếu chữ. Sau lần mở đầu, sửa ghi chú và tải lại vẫn giữ phương án ban đầu. |
| P08 | Bấm Hỏa tốc hai lần liên tiếp che mất sai lệch ở lần đầu. | 40 phép chuyển và 32 chuỗi thao tác. Kiểm tra phí, đánh dấu giỏ mới, xóa trạng thái và 20 dòng ghi nhận gần nhất. |
| P09 | Phí 45.000 đồng khi bấm lại trong giỏ cũ không đủ làm đối chứng giỏ mới. | 12 chuỗi có hoặc thiếu từng đối chứng A, B, C, có thể đẩy bằng chứng cũ khỏi cửa sổ 20 dòng. Đối chiếu cảnh báo và bản ghi sau tải lại. |
| P10 | Kích thước máy tính để bàn không đại diện cho điện thoại. | 18 cặp màn hình và trang, rộng 320–1.540 px, cao 780 px. Độ rộng tài liệu không vượt khung quá 1 px. Chưa kiểm tra cắt chữ bên trong từng phần tử. |

## Lập luận về trạng thái RC3

RC3 cố ý giữ lỗi chuyển phương thức để người học phát hiện. Miền xét là số nguyên từ 1 đến 99.999.999 đồng. Gọi E là giỏ mới, F(x) là kết quả trước miễn phí ở tổng tiền x, R là kết quả trước có phí. Với tổng tiền y, đặt T bằng 300.000.

| Thao tác | Phí hiển thị | Trạng thái sau |
| --- | --- | --- |
| Tạo giỏ | Không ghi nhận phí | E |
| Nhập không hợp lệ | Không ghi nhận phí | Giữ nguyên |
| Tiêu chuẩn, y < T | 25.000 | R |
| Tiêu chuẩn, y ≥ T | 0 | F(y) |
| Hỏa tốc từ F(y) | 20.000 | R |
| Hỏa tốc trong mọi trường hợp còn lại | 45.000 | R |

Chứng minh quy nạp theo độ dài chuỗi thao tác trong `roles/followups.js`. Ban đầu biến previous bằng null, ứng với E. Tạo giỏ đặt lại null. Dữ liệu sai thoát trước khi ghi. Với dữ liệu hợp lệ, chỉ Tiêu chuẩn đủ ngưỡng sinh phí 0, nên biến free sau bước này đúng khi và chỉ khi trạng thái mới là F(y). Nhánh Hỏa tốc kiểm tra đồng thời free và tổng tiền bằng y. Do đó chỉ F(y) cho phí 20.000 và cả hai nhánh Hỏa tốc đều dẫn tới R. Cờ giỏ mới được đọc trước khi ghi, đúng khi và chỉ khi trạng thái trước là E. Từng thao tác bảo toàn cách diễn giải trên nên kết luận đúng với mọi chuỗi hữu hạn trong mô hình.

Hệ quả tại T, chuỗi Tiêu chuẩn → Hỏa tốc → Hỏa tốc cho 0 → 20.000 → 45.000 đồng. Cả hai lần sau đều thuộc giỏ cũ. Phép thử 40 trường hợp dùng 5 trạng thái đầu (E, R, F(T), F(T+1), F(T+2)), 4 tổng tiền từ T−1 đến T+2 và 2 phương thức. Hai giá trị trên ngưỡng giúp tách phép so sánh bằng và khác. Giới hạn 20 bản ghi theo quy nạp trực tiếp vì mỗi lần thêm bản ghi chỉ giữ 20 phần tử cuối. Danh sách hiển thị tại giỏ chỉ giữ 10 dòng.

## Giới hạn

Lập luận trên xét mô hình và mã xử lý giỏ. Kiểm thử sinh mẫu không chứng minh toàn bộ trình duyệt, đồng bộ tài khoản hay tải máy chủ. Một chữ vẫn có thể không có ý nghĩa. Tên bài mới dùng 128 bit ngẫu nhiên lưu cùng lần nộp, còn bài cũ dùng mốc thời gian nếu thiếu mã. Vẫn có khả năng trùng tên, nhất là với dữ liệu cũ. Lịch sử bài giới hạn ba lần nộp. Bản nháp cùng một chặng dùng lại tên khi tải nhiều lần.
