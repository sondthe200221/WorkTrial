# Kế hoạch mở rộng học liệu WorkTrial

## Nghiệm thu nội dung sau tích hợp

PM nội dung nạp các danh mục JavaScript theo thứ tự trong [lab.html](../lab.html), đối chiếu mã, tiêu đề, nghề và liên kết giữa các bộ đề. Cả bốn mục đều vượt chỉ tiêu số lượng đã giao. Các dòng trong bảng có đơn vị khác nhau nên không cộng thành một tổng chung.

| Chức năng | Bản 5 | Bổ sung | Hiện có | DA | DE | DS |
|---|---:|---:|---:|---:|---:|---:|
| Câu hỏi phỏng vấn | 45 | 57 | 102 bài | 34 | 33 | 35 |
| Phòng thí nghiệm dữ liệu | 6 | 12 | 18 sổ | 6 | 6 | 6 |
| Phỏng vấn thử | 9 | 15 | 24 đề | 8 | 8 | 8 |
| Tình huống công việc độc lập | 0 | 15 | 15 sự cố | 5 | 5 | 5 |

- Ngân hàng có 42 bài SQL, 15 Python và 9 bài ở mỗi nhóm thuật toán, thống kê, ML, biểu đồ và tư duy dữ liệu. 102 mã và 102 tiêu đề phân biệt.
- Mỗi nghề có 3 phân tích ngắn và 3 dự án dài. Cả 18 sổ có mã và tiêu đề riêng. Sáu bảng mô phỏng mới trong [datasets.js](../datasets.js) bao phủ giao hàng và hỗ trợ, lô dữ liệu và lần nạp, điểm dự đoán và nhãn.
- 24 đề có 24 tiêu đề phản biện khác nhau. 72 lượt bài kỹ thuật trỏ đến 72 mã riêng có trong ngân hàng, đúng nghề. Đây là các bài đã tính trong số 102. Ba đề ban đầu của mỗi nghề giữ nguyên vị trí để bảo toàn lịch sử.
- [15 sự cố mới](../field-cases.js) có mã và tiêu đề riêng, tách khỏi 3 dự án với 9 chặng và 27 phương án trước đây. Những tình huống như lô không có bản ghi nạp hoặc liên hệ vượt khả năng phục vụ yêu cầu đánh giá lại khi có bằng chứng mới.

**Bằng chứng kiểm thử.** PM nội dung chạy riêng lệnh dưới đây. Kết quả 57 kiểm thử đạt, 0 lỗi, 0 bỏ qua. Không cộng các kiểm thử này lần nữa nếu đã có trong tổng hợp của [PM chất lượng](28-release.md).

```powershell
node --test tests/interview-more.cjs tests/skill-more.cjs tests/python-more.cjs tests/field-cases.cjs tests/sql-more.cjs
```

**Nguồn nhóm sử dụng.** Xem các tài liệu thực hành nghề GitLab, Microsoft, Apache Airflow và Google ở mục Cơ sở chuyên môn. Nhóm sản phẩm đã đối chiếu [danh mục bài](https://platform.stratascratch.com/coding), [Data Labs](https://platform.stratascratch.com/data-labs) và [phỏng vấn thử](https://platform.stratascratch.com/mock-interview) trong [nghiên cứu nền](26-benchmark.md). Các nguồn này hỗ trợ thiết kế kỹ năng và luồng học. Câu chuyện và số liệu do nhóm mô phỏng.

**Khoảng trống.** Mã và tiêu đề khác nhau chưa chứng minh mọi bài đều đo kỹ năng khác nhau. Đề thi dùng lại câu hỏi công khai trong ứng dụng, nên người đã luyện trước có thể nhớ đáp án. Ba bộ bảng mới được dùng chung giữa nhiều bài và cần thêm bộ dữ liệu chưa từng gặp để đo khả năng vận dụng. Nhóm chưa hiệu chỉnh độ khó, thời lượng hoặc độ nhất quán khi chấm tự luận bằng người học và chuyên gia độc lập. Kiểm kê danh mục không xác nhận mọi thao tác trên giao diện.

## Phạm vi và đơn vị đếm

Mốc so sánh là WorkTrial 5. Các mục tiêu dưới đây phục vụ phân công. Khi phát hành cần kiểm kê trên giao diện bản dựng và ghi kết quả chạy thử, không dùng số mục tiêu thay cho số đã đạt.

| Chức năng | Mốc ban đầu | Đề xuất cho đợt mở rộng | Điều kiện để tính thêm một mục |
|---|---|---|---|
| Câu hỏi phỏng vấn | 45 bài gồm 24 SQL, 9 Python hoặc thuật toán, 12 bài phân tích | Thêm tối thiểu 18 bài, ưu tiên nhóm kỹ năng ít bài | Bài độc lập, có đầu ra và kiểm tra mới, tìm thấy qua bộ lọc |
| Phòng thí nghiệm dữ liệu | 3 dự án dài và 3 phân tích ngắn | Thêm ít nhất một đề mỗi loại cho mỗi nghề | Có giả thuyết, thao tác, sản phẩm bàn giao và tiêu chí tự kiểm riêng |
| Phỏng vấn thử | 9 bộ đề, 3 mỗi nghề | Thêm 3 đề mỗi nghề | Có trình tự bài kỹ thuật và tình huống phản biện riêng, bảo toàn kết quả thi cũ |
| Trải nghiệm công việc thực tế | 3 dự án, 9 chặng, 27 phương án | Thêm ít nhất 2 tình huống độc lập cho mỗi nghề | Có người nhận, dữ kiện, hành động, hậu quả và yêu cầu xử lý lại. Tách riêng số dự án, số tình huống, số phương án |

Không cộng câu hỏi phản biện, biến thể dữ liệu hoặc nhánh sai vào số đề thi. Một bài kỹ thuật trong ngân hàng dùng cho nhiều đề chỉ tính một lần vào thư viện. Các đề dùng lại bài kỹ thuật cần công bố rõ việc tái sử dụng.

## Cơ sở chuyên môn

Các tài liệu công khai sau mô tả công việc hoặc công cụ. Dữ liệu, doanh nghiệp, thời hạn và hậu quả trong bài do WorkTrial mô phỏng. Không gán đề tự soạn cho nhà tuyển dụng.

| Vai trò | Nguồn và quan sát | Tiêu chí biên soạn |
|---|---|---|
| Data Analyst | [Mô tả công việc Data Analytics tại GitLab](https://handbook.gitlab.com/job-description-library/marketing/enterprise-data/data-analyst/) nêu việc kiểm tra số liệu với hệ thống nguồn và cung cấp báo cáo cho bên sử dụng. [Khung năng lực PL-300](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/pl-300) bao gồm làm sạch, xử lý bất thường, mô hình và trình bày dữ liệu. | Nêu người sử dụng, kỳ chốt, đơn vị quan sát và điều kiện loại trừ. Một kết quả đúng số nhưng sai phạm vi vẫn phải dẫn đến phản hồi cụ thể. |
| Data Engineer | [Phạm vi Data Engineering tại GitLab](https://handbook.gitlab.com/job-description-library/marketing/enterprise-data/data-engineer/) bao gồm duy trì luồng từ cơ sở nội bộ và dịch vụ ngoài. [Tài liệu backfill của Apache Airflow](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html) phân biệt hành vi xử lý lại với trạng thái hiện có, giới hạn chạy đồng thời và dự kiến trước ngày cần chạy. | Tách ngày nghiệp vụ khỏi thời điểm nhận. Đưa trường hợp đang chạy hoặc đang chờ vào kiểm thử. Đòi người học nêu cách giới hạn vùng ảnh hưởng và đối chiếu sau sửa. |
| Data Scientist | [Microsoft Research về sai lệch tỷ lệ phân nhóm](https://www.microsoft.com/en-us/research/group/experimentation-platform-exp/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/) phân tích nguyên nhân lựa chọn mẫu sai có thể đảo kết luận. [Google về theo dõi mô hình vận hành](https://developers.google.com/machine-learning/crash-course/production-ml-systems/monitoring) nêu khác biệt giữa dữ liệu huấn luyện và lúc dự đoán, rò rỉ nhãn và tuổi mô hình. | Cung cấp nhóm đủ điều kiện, thời điểm quan sát được nhãn, ngưỡng và chi phí. Yêu cầu phân biệt dấu hiệu với nguyên nhân đã xác minh. |

## Ma trận phân công

Engineering Lead điều phối chung và quyết định bản phát hành dựa trên biên bản thử. PM nội dung sở hữu phạm vi, độ khác biệt và tính sát nghề. PM chất lượng theo dõi lỗi, nguy cơ và bằng chứng nghiệm thu. Nhóm thực hiện chạy theo đợt để không đồng thời sửa cùng một tệp.

| Đợt | Đầu mối | Đầu ra cần giao | Cách kiểm tra |
|---|---|---|---|
| 1 | Feature A, PM nội dung | Bài kỹ năng, ca biên, giải thích, liên kết nghề và chặng | Tái tính số độc lập, giải pháp tham chiếu chạy được, bài làm sai có chủ đích bị loại |
| 1 | Feature B, PM nội dung | Đề lab với hai ô mã khởi đầu và yêu cầu báo cáo | Chạy SQL và Python bằng dữ liệu tương ứng. Đổi nguồn rồi kiểm tra kết quả cũ hết hiệu lực |
| 1 | Feature C, PM nội dung | Bộ đề thi, câu hỏi theo từng phương án, tiêu chí giải trình | Không có bài mất liên kết hoặc sai nghề, mã đề cũ giữ nguyên, chấm thử cả nhánh sai |
| 2 | Feature tình huống, chuyên gia vai trò | Quyết định, chuỗi hậu quả, giới hạn thiệt hại, dữ kiện mới, cách khắc phục | Người học thử cả trì hoãn và sửa ngay. Hệ thống nêu rõ điều gì chưa được xác nhận |
| 2 | Bug, PM chất lượng | Xử lý số lượng viết cố định, bộ lọc, trạng thái sau tải lại, xung đột lịch sử | Ghi phản ví dụ trước sửa, lưu ca kiểm hồi quy và lần chạy xác nhận |
| 2 | Security, PM chất lượng | Kiểm tra nguồn dữ liệu giả lập, hiển thị ghi chú, dung lượng, phân quyền | Tài khoản thử tách biệt. Kiểm tra đúng nguồn đồng nghiệp và đúng phạm vi đề thi. Không có thông tin thật trong gói |
| 3 | QA, hai PM, Engineering Lead | Kiểm kê đã chạy, danh sách mục chưa đạt, kết quả trên web và HTML | Đối chiếu số mục thực mở được với danh mục. Kiểm lại bản cũ và mới, khi có AI và khi ngoại tuyến |

## Sàng lọc trùng lặp

Thư viện gốc đã dày ở hoàn tiền D7 và phí ví, phát lại CDC và chốt sổ, đo chuyển đổi A/B trong 48 giờ. Ví dụ, bài SQL da-6, Python py-2 và notebook mini-da đều liên hệ hoàn tiền. Ba đầu ra khác nhau có thể hợp lý nếu người học lần lượt tách các lần hoàn, sửa mã lặp và đánh giá sai lệch do kỳ chưa đủ. Chỉ thay mức phí hay ngày chốt không đủ thành bài mới.

Khi duyệt một đề, nhóm nội dung ghi lại đối tượng phân tích, thao tác trọng tâm, bẫy dữ liệu, quyết định cuối và người nhận. Hai đề trùng các yếu tố này kể cả khi tên bảng khác cần gộp hoặc chuyển thành trường hợp thử. Với các vai trò ít đề, ưu tiên các hướng dưới đây.

| Vai | Bài độc lập | Lab dài hoặc ngắn | Phản biện trong phiên thi | Tình huống công việc |
|---|---|---|---|---|
| DA | Tính độ tập trung vào SKU và phân biệt đơn với dòng | Kiểm tra độ nhạy khi loại ngày thiếu dữ liệu hoặc SKU chi phối | Đổi nhận định nếu bán kèm làm thay đổi số đơn thực | Chốt phân bổ hàng khi số lượng tập trung vào một SKU. Nêu phần chưa thể kết luận nếu chưa có dữ liệu tồn |
| DE | Đánh giá độ trễ theo cửa hàng và khoảng thiếu dữ liệu | Đối chiếu nhật ký chạy với độ mới của dữ liệu thực tế | Xử lý tình huống tác vụ cũ chưa kết thúc khi được yêu cầu chạy bù | Chọn khu vực tạm ngừng, xác minh phiên bản, giới hạn xử lý lại và kiểm tra trước khi mở |
| DS | Kiểm tra chênh lệch tỷ lệ quan sát của từng phân khúc | Phân tích độ nhạy theo định nghĩa tiếp xúc và thời điểm đủ nhãn | Đổi quyết định khi khác biệt chủ yếu đến từ thiết bị thiếu log | Cân nhắc hoãn phát hành, thiết kế phép kiểm để phân biệt mất tín hiệu với giảm nhu cầu |

## Ràng buộc nghiệm thu khi tích hợp

1. Giữ ổn định mã bài, nghề và chỉ số đề trước đó. Lịch sử phỏng vấn đọc theo vị trí trong INTERVIEW_BANK. Nếu thay thứ tự thì cần chuyển đổi dữ liệu đã lưu. Thử mở lịch sử và phiên thi đang làm dở.
2. Cập nhật số đếm ở trang chủ, bộ lọc, lộ trình và thử cả màn hình hẹp. Ở bản nền, skills.js ghi cố định số lab, lab.js nhận chỉ số chặng 0–2. Một tình huống mới cần đường dẫn thật và không làm sai tiến độ 9 chặng gốc.
3. Giữ các kiểm tra số liệu đặc thù của bài cũ trong tests. Thêm kiểm kê tất cả gói đã nạp vào giao diện, kiểm mã duy nhất, tham chiếu đề và số lượng từng nhóm. Kiểm biên độc lập với mã đáp án.
4. Tình huống mới phải trình bày đơn vị, công thức và giả định cho mọi con số tác động. Phân biệt khoản có nguy cơ, giá trị sai lệch, tiền thực mất và chi phí xử lý. Không tự tuyên bố đã khắc phục dựa trên độ dài văn bản.
5. Kiểm tra điểm và lời phản hồi khi số đúng nhưng chọn sai, khi số sai nhưng chọn đúng và khi bỏ trống. Câu mở cần tiêu chí tự kiểm và người đánh giá. Ngân hàng đề có sẵn trong trình duyệt chỉ phù hợp tự luyện.
