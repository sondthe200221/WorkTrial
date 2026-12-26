# WorkTrial · Kiểm tra độ sát nghề của từng ca

## Năm bài lọc đơn đang dạy gì?

**Nên giới thiệu năm bài cũ là ca hỗ trợ vận hành đơn hàng.** Người học phải làm rõ một yêu cầu chưa đủ thông tin, áp dụng quy tắc, kiểm tra ngoại lệ và bàn giao danh sách. Một Data Analyst mới vào nghề có thể được giao trích xuất danh sách như vậy. Nếu chỉ chọn mã trên bảng đã chuẩn bị sẵn, người học chưa có cơ hội chứng minh mình biết chuẩn bị dữ liệu, đo mức độ vấn đề hay giúp quản lý ra quyết định.

Ví dụ ở bài 3 của [ca cũ](02-dac-ta.md), DH102 và DH112 là hai đơn giao muộn. Có bốn đơn đã giao thành công, gồm cả DH107 giao đúng phút hẹn và DH110 giao sớm. Nếu quản lý hỏi tỷ lệ giao muộn trong số đơn đã giao, kết quả là **2/4 = 50%**. Lấy cả 12 đơn làm mẫu số sẽ cho 16,7% và trả lời một câu hỏi khác. Cả hai tỷ lệ đều chưa cho biết hiệu suất có xấu đi hay nguyên nhân do đâu. Cần dữ liệu kỳ đối chiếu, cùng định nghĩa chỉ số và thêm bằng chứng về từng khâu.

## Căn cứ và phạm vi công việc

Đối chiếu dưới đây dựa trên mô tả việc làm cho thực tập sinh tại Việt Nam và tài liệu chuyên môn. Mỗi nguồn phản ánh một bối cảnh. Các doanh nghiệp được dẫn chưa xác nhận kịch bản giả lập. Các yêu cầu bàn giao là đề xuất thiết kế của WorkTrial.

| Vị trí thực hành | Nguồn mô tả công việc | Bằng chứng cần thấy sau khi học viên làm việc |
|---|---|---|
| Phân tích dữ liệu (Data Analyst) | [Sapo tuyển thực tập sinh DA](https://tuyendung.sapo.vn/co-hoi-viec-lam/sapo-internship-2026-thuc-tap-sinh-data-analyst-fulltime-a3824.html) đề cập chuẩn hóa dữ liệu, phân tích, báo cáo và phối hợp với các bộ phận. | Bảng số liệu có thể tính lại, ghi quy tắc làm sạch và mẫu số, so sánh hai kỳ hoặc phân khúc, nêu hành động tiếp theo và điều chưa thể kết luận. |
| Phân tích nghiệp vụ phần mềm (Business Analyst) | [STS tuyển thực tập sinh BA](https://career.openasiagroup.com/jobs/business-analyst-intern) có khai thác yêu cầu, viết tài liệu và làm rõ với lập trình viên và kiểm thử viên. [IIBA](https://www.iiba.org/contentassets/896f15592ec44b3883e2e5cb9c819357/acceptance-and-evaluation-criteria--insight.pdf#page=7) hướng dẫn cụ thể hóa tiêu chí nghiệm thu qua tình huống. | Một yêu cầu phục vụ đúng người dùng, nguồn xác nhận từng quy tắc, điểm chưa thống nhất và ví dụ đủ rõ để đội kiểm thử biết kết quả mong đợi. |
| Kiểm thử phần mềm thủ công (QA Tester) | [Sapo tuyển thực tập sinh Tester](https://tuyendung.sapo.vn/co-hoi-viec-lam/sapo-internship-2026-thuc-tap-sinh-tester-ai-domain-a3826.html) mô tả viết và chạy tình huống thử, xử lý lỗi trong bối cảnh AI. [ISTQB CTFL 4.0.1, trang 57](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=57) liệt kê thông tin trong báo cáo lỗi phần mềm. | Nhật ký chạy ca hợp lệ, trường hợp biên và ca đối chứng. Phiếu lỗi ghi phiên bản, đầu vào, thao tác, kỳ vọng, kết quả quan sát, ảnh hưởng và cách kiểm tra lại bản sửa. |
| Tiếp thị hiệu suất (Performance Marketing) | [Google Ads về khách hàng đủ chuẩn](https://support.google.com/google-ads/answer/11459091?hl=en) giải thích cách đối chiếu đăng ký trực tuyến với xác nhận của hệ thống quản lý khách hàng. [Tài liệu giá trị chuyển đổi](https://support.google.com/google-ads/answer/13064207?hl=vi) giải thích vì sao cần cân nhắc giá trị kinh doanh của từng kết quả. | Báo cáo đối chiếu số liệu quảng cáo với mục tiêu kinh doanh, đề xuất dùng ngân sách có giới hạn, giải thích giả định và nêu cách kiểm tra sau khi triển khai. Phạm vi này chỉ bao quát một phần của Digital Marketing. |

## Kết quả rà soát bản tích hợp đầu tiên

Tôi đọc mã của bốn ca, tính lại số liệu và thử giao diện trong một hồ sơ Chrome riêng, sau đó kiểm tra lại các điểm đã sửa. Chưa có người học hay người làm nghề tham gia chấm.

| Ca | Kết quả đối chiếu | Điều người hướng dẫn cần đọc thêm |
|---|---|---|
| DA | Loại hai bản cũ, mỗi tuần còn 2.000 đơn có giờ. Số đúng hẹn lần lượt là 1.840 và 1.724. Hai tuyến đều cải thiện, tỷ trọng ngoại thành tăng từ 20% lên 70%. Giữ cơ cấu cũ cho kết quả 93,2%, khác mức thực tế 86,2%. | Tin nhắn có phân biệt cơ cấu đơn với chất lượng từng tuyến hay không? Học viên có xác nhận giới hạn của dữ liệu trước khi kiến nghị phạt đối tác không? |
| BA | B01 đúng giây cuối, B02 quá một giây. B03 cho thấy vì sao cần đọc trạng thái kho ngay lúc xác nhận. B04 kiểm tra sự khác nhau giữa tạo lệnh hoàn và tiền đã về. | Người đọc phiếu B03 có tự diễn đạt được điều kiện từ chối, thay đổi trên đơn và ảnh hưởng tới hoàn tiền không? Ai sẽ xác nhận thời hạn còn mở? |
| QA | Đã tái hiện RC1 trên Chrome ở mức 300.000 đồng, phương thức tiêu chuẩn. Phí thực tế 25.000 đồng trái với AC1. Việc đổi bản và thử thêm hỏa tốc giúp tách kiểm tra bản sửa khỏi kiểm tra hồi quy. | Một kỹ sư khác có tái hiện đúng lỗi từ văn bản của học viên và phân biệt hai lỗi trên hai phiên bản không? |
| Marketing | Tính lại từ chi tiêu và số khách đã xác minh cho kết quả 120 và 200 nghìn đồng mỗi khách. Hai phương án 4.200/1.800 và 4.500/1.500 nghìn đồng đều hợp lệ, dự báo tương ứng 44 và 45 khách. Sau 72 giờ, 1.600 chia 8 bằng 200 nghìn đồng, vượt ngưỡng dừng tăng. | Kiểm tra lập luận về độ ổn định của đơn giá, giả thuyết thử nghiệm, biến giữ cố định và thời điểm đánh giá. |

**Kết quả kiểm tra sau khi sửa**

- Ở lần rà soát đầu, khi bỏ trống phần viết và trả lời đúng mọi ô có cấu trúc, hàm chấm riêng của BA và QA vẫn trả về 100. Giao diện nay kiểm tra mục bỏ trống trước khi chấm. Trên cả bốn ca, khi thử nộp trắng, trang đưa người học về ô thiếu và không mở bảng điểm. Người hướng dẫn vẫn cần đọc nội dung vì việc điền đủ ô chưa xác nhận chất lượng lập luận.
- Khi mô phỏng màn hình 390 × 844 px, cả bốn ca giữ nội dung tự luận sau tải lại và không tràn chiều rộng trang. Trước khi sửa, ô đầu DA cách đầu trang khoảng 1.554 px và Marketing khoảng 1.236 px. Đã thử hai nút chuyển nhanh giữa hồ sơ và bài bàn giao trên cả bốn ca. Mỗi lần chuyển đều đưa vùng cần đọc vào màn hình.
- Ở DA, câu SQL đếm các dòng hiện hành trả về 28. Khi thay nội dung ô soạn nhưng chưa chạy lại, bản lưu vẫn giữ truy vấn đã chạy và kết quả 28. Mã xuất bài ghi riêng truy vấn đang soạn và kết quả lần chạy gần nhất. Ở Marketing, mục ứng phó sau 72 giờ đã đổi nhãn thành “Đề xuất gửi trưởng nhóm”.

## Bốn phép thử phản biện cho người chấm

1. **DA** — Đưa vào một bản ghi trùng và một giao dịch bị loại theo chính sách. Yêu cầu chỉ rõ tác động lên tử số và mẫu số. Nếu hai nhóm có quy mô khác nhau, kiểm tra tỷ lệ gộp bằng tổng số trường hợp chia tổng mẫu hợp lệ. Phân biệt điều quan sát được với giả thuyết cần kiểm tra.
2. **BA** — Chọn tình huống đúng ngưỡng và một trường hợp ngoại lệ. Hai người đọc độc lập phải suy ra cùng hành vi từ yêu cầu đã bàn giao. Nếu nguồn xung đột mà chưa có quyết định, chấp nhận ghi câu hỏi cần xác nhận kèm người có quyền quyết định.
3. **QA** — Đưa phiếu lỗi cho một người chưa từng xem bài. Người đó thử tái hiện theo đúng dữ liệu và phiên bản. Thử lại với điều kiện lân cận để tránh báo lỗi cho cả luồng. Chỉ kết luận đã sửa khi thực sự có kết quả từ bản mới.
4. **Marketing** — Giả sử một nhóm có nhiều lượt nhấp nhưng ít khách hợp lệ. Kiểm tra quyết định theo mục tiêu đã giao, đơn vị tiền, khoảng thời gian và cách ghi nhận chuyển đổi. Nếu mẫu số bằng 0, yêu cầu ghi rõ chưa tính được. Chấp nhận các phương án khác nhau nếu đều đúng ràng buộc và có lý do. Hiệu suất cũ chưa bảo đảm mức sinh lời khi tăng chi.

## Phiếu nghiệm thu một ca mô phỏng

Mỗi người phản biện chọn một ca, lưu bản nộp đầu và bản sửa, ghi chứng cứ theo từng dòng. Đây là thang do đội đề xuất để rà soát bài tập. Không dùng tổng điểm để xếp hạng ứng viên.

| Tiêu chí | 0 điểm | 1 điểm | 2 điểm |
|---|---|---|---|
| Mục đích bàn giao | Chỉ có câu hỏi | Có bối cảnh | Biết ai nhận, họ quyết định việc gì và có ràng buộc nào |
| Dữ kiện | Phải đoán đáp án | Có dữ liệu nhưng thiếu định nghĩa | Truy được nguồn, hỏi được điều kiện thiếu hoặc nêu được bất định |
| Thao tác đúng nghề | Chỉ chọn đáp án có sẵn | Có xử lý một phần | Có thể tự tính, đặc tả, chạy thử hoặc lập phương án và lưu chứng cứ |
| Bản nộp | Chỉ có điểm | Xem được kết quả rời rạc | Người tiếp nhận dùng được bản nộp độc lập, đối chiếu được lập luận và số liệu |
| Phản hồi | Chỉ báo sai | Nêu mục cần sửa | Nêu tác động hoặc bằng chứng, cho phép sửa và xem lại |
| Khả năng sử dụng | Không thể hoàn tất | Cần chỉ dẫn ngoài bài | Tự tìm dữ liệu, nhập, lưu, mở lại và hoàn tất trên thiết bị mục tiêu |

**Ngưỡng đề xuất để đem đi thử** là 10/12, trong đó thao tác đúng nghề và bản nộp đều đạt 2, không tiêu chí nào bằng 0. Một lỗi làm sai số liệu, lẫn dữ liệu giữa các nghề, mất bản nộp hoặc xác nhận nội dung vô nghĩa là đúng cần được xử lý trước khi công bố đạt. Với phần diễn giải tự do, chỉ xác nhận đã ghi nhận văn bản khi máy chưa đánh giá được lập luận. Để người hướng dẫn kiểm tra bằng các phép thử ở trên.

## Xác minh ngoài nhóm phát triển

Cho một người đang làm nghề đọc bản bàn giao độc lập, đánh dấu phần họ có thể dùng ngay và phần cần hỏi lại. Sau đó mời sinh viên thử từ màn hình đầu, không gợi ý nút bấm. Ghi thời gian tìm dữ kiện đầu tiên, số lần phải nhờ trợ giúp, lý do sửa và khả năng tự giải thích kết quả. Chỉ số nào chưa đo cần để trống. Kết quả chạy tự động và phản biện của agent chưa thay thế quan sát người thật.

| Ca / phiên bản | Thiết bị | Bằng chứng trên bản nộp | Điểm 6 tiêu chí theo thứ tự | Vướng mắc chính | Việc cần sửa và kiểm tra lại |
|---|---|---|---|---|---|
| | | | | | |
