# Tư vấn chuyên môn cho chuỗi thực tập WorkTrial

**Khuyến nghị ra mắt thử có hướng dẫn.** Cho học viên nhận một việc tiếp nối sau khi đã bàn giao. Đánh giá năng lực sửa quyết định trước bằng chứng mới. Trước khi giao cho lớp, nhờ một người đang làm đúng nghề đọc bài nộp mà không xem đáp án và thử dùng nó để thực hiện bước kế tiếp.

Đây là đánh giá mô phỏng của agent theo vai chuyên môn, dựa trên nguồn công khai và kiểm tra sản phẩm. Chưa có chuyên gia bên ngoài, nhà tuyển dụng hay sinh viên xác nhận kết quả. Tên người, quy trình nội bộ, dữ liệu, hạn xử lý, mức phí và ngưỡng ra quyết định trong bài đều hư cấu. Tin tuyển dụng được dùng làm mô tả công việc tại thời điểm đăng, kể cả tin đã hết hạn.

## Vấn đề sản phẩm và quyết định thiết kế

Người học có thể đạt điểm cao ở bài đầu bằng cách khai thác bộ đáp án tĩnh. Việc khó trong công việc là phát hiện bằng chứng mới có làm thay đổi phạm vi quyết định đã giao hay không. Ở năm ca mới, mỗi quyết định đều có thể được kiểm tra bằng bảng, thao tác tái hiện hoặc quy tắc đã duyệt. Mỗi ca có hai người phụ trách để hỏi và một phần viết cho người nhận cụ thể. Nội dung giao ca giúp người chưa làm ngày đầu vẫn bắt đầu được. Người đã làm nên đối chiếu chính bài mình đã gửi với dữ kiện mới.

| Công việc | Kỹ năng chưa thấy rõ ở ca đầu | Sản phẩm cần giữ được sau ca tiếp theo |
|---|---|---|
| Phân tích dữ liệu | Đính chính một chỉ số đã được sử dụng | Truy vấn hoặc bảng đối soát, mốc báo cáo, tin đính chính |
| Phân tích nghiệp vụ | Đánh giá thay đổi tác động tới đơn đang mở | Bảng quy tắc theo thời điểm, ví dụ ngoại lệ, câu hỏi chưa được duyệt |
| Kiểm thử | Phát hiện lỗi phụ thuộc trình tự hành động | Lịch sử thử, phiếu tái hiện, khuyến nghị phát hành |
| Tiếp thị | Phân biệt kết quả chưa đủ thời gian với đơn giá thực | Phép so sánh cùng lứa, thời điểm đọc lại, điều kiện tăng chi |
| Điều phối | Ưu tiên theo khách khi một người có nhiều đơn | Danh sách cuộc gọi và ngoại lệ nội bộ có người nhận |

## 1. Phân tích dữ liệu · Báo cáo đã gửi có sai không?

[Sapo, thực tập sinh Data Analyst 2026](https://tuyendung.sapo.vn/co-hoi-viec-lam/sapo-internship-2026-thuc-tap-sinh-data-analyst-fulltime-a3824.html) yêu cầu chuẩn hóa nguồn, phân tích, xây báo cáo và phối hợp với các nhóm. Tình huống mô phỏng là một báo cáo được cập nhật sau khi kho đồng bộ. Bản đầu có thể đúng với dữ liệu lúc chốt. Học viên cần phân biệt sai phép tính với thay đổi độ phủ.

**Cách kiểm chứng.** Kiểm soát đơn vị quan sát theo mã lô, dùng phiên bản cuối. Nếu một lô có nhiều bản cùng số phiên bản cao nhất, cần hỏi người sở hữu dữ liệu về khóa bổ sung trước khi thực hiện cách ghép dưới đây. Dữ liệu hiện tại có duy nhất một bản cuối mỗi lô.

```sql
WITH latest AS (
  SELECT batch, MAX(rev) AS rev
  FROM scans GROUP BY batch
)
SELECT SUM(on_time) AS recovered_on_time,
       SUM(late) AS recovered_late,
       SUM(pending) AS still_unknown
FROM scans JOIN latest USING (batch, rev)
```

Cần nhận được 25 đúng hẹn, 10 trễ và 5 còn thiếu, tổng cộng 40. Đối chiếu 1.749 / 2.035 đạt 85,95%. Giả sử toàn bộ đơn còn thiếu đúng hẹn thì 1.754 / 2.040 đạt 85,98%. Khi chỉ hiển thị một số lẻ, cận trên hiện 86,0%. So sánh giá trị đầy đủ cho thấy nhóm vẫn cần báo động. Không có điều khoản phạt trong hồ sơ.

**Câu hỏi phản biện.** Nếu cấp trên chụp màn hình 86,0% gửi sang mua hàng, em trả lời thế nào? Một bản giao dùng được phải chỉ rõ tử số, mẫu số, độ chính xác hiển thị, người xác minh và thời hạn cập nhật. Đừng coi đơn thiếu giờ là trễ một cách mặc định.

## 2. Phân tích nghiệp vụ · Ai chịu ảnh hưởng khi đổi hạn?

[STS, Business Analyst Intern](https://career.openasiagroup.com/jobs/business-analyst-intern) giao cho người mới nhiệm vụ làm rõ yêu cầu với nhóm phát triển và kiểm thử, viết tài liệu và xem lại ca thử. [IIBA về phân tích thay đổi yêu cầu](https://www.iiba.org/contentassets/f9bf5368925b4ceb8f29a246ae6bd9e5/task-card-assess-req-and-designs-changes.pdf) đặt trọng tâm vào hệ quả của thay đổi, bên liên quan và đề xuất xử lý.

Bản ORD-219 đổi hạn theo nhóm dịch vụ tại thời điểm tạo. Đơn C1 phải giữ 30 phút đã cam kết. C2 còn quyền hủy ở đúng 600 giây, C3 hết hạn tại 601 giây. C4 gặp chặn từ kho dù còn thời gian. C5 thiếu dữ liệu nên đưa ra người có quyền duyệt. Cần tách sự kiện chọn chính sách khỏi lúc máy chủ kiểm tra kho.

**Câu hỏi phản biện.** Nếu màn hình dùng cấu hình mới nhưng đơn được tạo từ trước thì kỹ sư phải truy trường nào? Yêu cầu người học viết một ca chấp nhận và một ca từ chối đủ rõ để QA tự tạo đơn. Lần gửi lặp của cùng yêu cầu không được phát sinh thêm lệnh hoàn. Phát hiện câu hỏi còn mở và chỉ định Mai xử lý là đầu ra có giá trị.

## 3. QA · Phép thử có thể bỏ sót lỗi gì?

[Mô tả công việc Tester tại Sapo](https://tuyendung.sapo.vn/co-hoi-viec-lam/sapo-internship-2026-thuc-tap-sinh-tester-ai-domain-a3826.html) nêu quy trình thiết kế tình huống, chạy thủ công, mô tả lỗi và theo dõi sửa lỗi trong mảng AI. Ca giỏ hàng sử dụng các kỹ năng chung ấy trong bối cảnh khác. [ISTQB CTFL 4.0.1, mục 4.2.4](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf#page=41) hướng dẫn kiểm tra qua chuỗi chuyển trạng thái.

Mở giỏ mới mỗi lần là thao tác hợp lệ để kiểm tra từng mức phí nhưng sẽ bỏ sót lỗi ở RC3. Cùng giỏ 300.000 đ, xem Tiêu chuẩn rồi đổi sang Hỏa tốc. Phí lần đổi đầu là 20.000 đ, trong khi chọn riêng Hỏa tốc là 45.000 đ. Lặp lại Hỏa tốc lần nữa cũng cho 45.000 đ. Đối chứng dưới ngưỡng 299.999 đ cho 45.000 đ sau khi đổi. Ghi nhận chính lần tính đầu tiên. Phạm vi chứng cứ mới đến mức hiển thị. Đề nghị kiểm tra số thực thu trên môi trường kiểm thử riêng của đội.

**Câu hỏi phản biện.** Một kỹ sư nói đã thử hai phương thức đều đúng. Hãy chỉ ra một khác biệt trong cách chuẩn bị giỏ và thực hiện trước mặt họ. Người nhận cần thử lại được mà không biết mã nguồn. Đừng khẳng định nguyên nhân kỹ thuật khi mới có bằng chứng hành vi.

## 4. Performance Marketing · Tại sao cùng một báo cáo cho hai hướng ngược nhau?

[Tin tuyển Performance Marketing của 3AE](https://www.topcv.vn/viec-lam/performance-marketing/2368633.html) nêu theo dõi chi phí trên chuyển đổi, điều chỉnh ngân sách và giải trình kết quả. [Google Ads về độ trễ chuyển đổi](https://support.google.com/google-ads/answer/9347065?hl=en) lưu ý ảnh hưởng mạnh hơn tới các ngày gần nhất. Mốc xác minh 72 giờ là chính sách CRM của ca học.

Tính theo lô đủ tuổi, A chi 1.800 nghìn cho 12 khách, B cũng chi 1.800 nghìn cho 15 khách. Đơn giá B thấp hơn 20%. Nếu gộp vội, A chi 2.000 cho 14, B chi 3.400 cho 15. Khi đó A có vẻ tốt hơn. Cần theo dõi 1.800 nghìn của hai lô mới trên sổ chi, đồng thời tách chúng khi so sánh đơn giá. Chưa kênh nào đạt 20 khách đã chốt và nhóm chưa được phân ngẫu nhiên.

**Câu hỏi phản biện.** Nếu sau 48 giờ B đủ 20 nhưng A vẫn chỉ có 14, quyết định có thay đổi không? Quy định đòi đủ cả hai nhóm. Có thể đề xuất theo dõi theo thiết bị hoặc một thử nghiệm phân bổ lại. Chọn phương án nào cũng cần người sở hữu, tiêu chí và thời điểm đọc kết quả.

## 5. Điều phối · Đã gọi khách thì ai còn phải hành động?

[Tin tuyển điều phối đơn hàng TMĐT của UFO](https://www.topcv.vn/viec-lam/nhan-vien-dieu-phoi-van-hanh-don-hang-tmdt/2357445.html) mô tả theo dõi trạng thái và phối hợp với kho cùng đơn vị vận chuyển. Bài tập bổ sung cuộc gọi có giới hạn và mốc chuyển ca để quan sát cách quản lý trường hợp chồng lặp.

Sau đồng bộ còn K02, K03 và K05. K02 nhận một cuộc cho D02 và D04, K03 nhận cuộc còn lại. K05 cần chuyển lượt cho Hà. K01 đã nói chuyện về D09 nên không gọi lại trong ngày, nhưng D01 còn chờ giờ mới từ hãng. Mốc 16 giờ là hạn kiểm tra tiến độ. Cam kết đó với khách như giờ giao sẽ gây kỳ vọng sai.

**Câu hỏi phản biện.** Nếu hãng chưa cập nhật D01 vào 16 giờ, người nhận phải biết liên hệ bên nào và mở hồ sơ khách nào? Bài chỉ đo quyết định bàn giao giả lập, không gửi tin hay thực hiện cuộc gọi.

## Đối chiếu sản phẩm và kế hoạch đánh giá

| Sản phẩm công khai | Điều đã quan sát được từ mô tả | Điều WorkTrial nên kiểm chứng |
|---|---|---|
| [Forage · Tata Data Analytics](https://www.theforage.com/simulations/tata/data-analytics-t3zr) | Chuỗi nhiệm vụ có hướng dẫn và ví dụ câu trả lời của đội chuyên môn, đi từ dữ liệu tới đề xuất kinh doanh | Mời người có kinh nghiệm đánh giá ví dụ địa phương và quay lại giải thích một lựa chọn gây tranh cãi. Bài mẫu của agent cần người phản biện. |
| [DataCamp Projects](https://www.datacamp.com/projects) | Thực hành trực tiếp trên trình duyệt, lưu sản phẩm học tập và làm lại theo chế độ hướng dẫn hoặc tự làm | Đề nghị học viên giao truy vấn và bản giải trình, rồi mời người khác dùng tệp tải xuống để tái tạo kết quả. Đo mức phụ thuộc vào gợi ý và công cụ bên ngoài. |

Nguồn mô tả sản phẩm chưa cho phép tuyên bố phần trăm khác biệt hay ưu thế học tập. Phép thử phù hợp là so sánh hai nhóm nhận cùng lượng thời gian và dữ liệu. Nhóm thứ nhất luyện từng bài tách rời, nhóm thứ hai nhận hồ sơ liên tiếp và có trách nhiệm giải thích việc sửa quyết định. Sau một tuần, giao một tình huống mới với số liệu và ngoại lệ khác. Đo tỷ lệ phát hiện thay đổi, độ chính xác của đầu ra và tỷ lệ người nhận có thể hành động mà không hỏi thêm. Người chấm nên đọc bài đã ẩn nhóm, dùng hai người chấm riêng và lưu lý do bất đồng.

## Quy trình nhận xét bài viết cho người hướng dẫn

1. Nhận bản nộp trước khi đọc điểm. Ghi lại quyết định mà người nhận sẽ thực hiện. Nếu không xác định được, trả lại với câu hỏi cụ thể.
2. Đối chiếu một con số hoặc một thao tác từ chứng cứ. Ghi kết quả tái tạo được, thiếu nguồn hay sai điều kiện.
3. Kiểm tra thẩm quyền, bất định, người nhận tiếp và mốc xử lý. Yêu cầu sửa khi có rủi ro làm sai nghĩa như “đã thu sai” thay vì “hiển thị sai”.
4. Gửi lại một câu hỏi phản biện từ mục nghề. Sau bản sửa, ghi điều học viên thay đổi, căn cứ và tác động dự kiến.
5. Đánh dấu riêng từng phần “dùng được”, “cần làm rõ” hoặc “cần sửa quyết định”. Điểm tự động chỉ kiểm dữ kiện có đáp án rõ. Một bản viết vô nghĩa dù đã điền đủ vẫn phải được người đọc trả lại.

## Bằng chứng kỹ thuật

Chạy `node --test tests/followups.test.mjs` từ thư mục chứa README. Sáu kiểm thử đạt trên bộ nguồn hiện tại, gồm tính lại dữ liệu, phiên bản, biên thời gian, thứ tự mã và trường trống. Thử trực tiếp thành phần RC3 trong Chrome với chiều rộng 390 px cho chuỗi phí 45.000, 0, 20.000, 45.000, 25.000 và 45.000 đồng qua ba giỏ. Đây là kết quả thử chức năng bằng dữ liệu mẫu. Việc sử dụng trong lớp và chất lượng quyết định của học viên chưa có số liệu.
