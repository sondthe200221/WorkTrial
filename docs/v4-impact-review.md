# WorkTrial Data · Phản biện nghiệp vụ về hậu quả của quyết định

**Phạm vi** — Đây là đánh giá mô phỏng của agent theo vai người phụ trách vận hành. Tôi đã chạy cả sáu truy vấn trong `tests/de.json` và `tests/ds.json` trên các bảng tạo từ `roles/de.js` và `roles/ds.js` bằng chính thư viện `dist/sql-asm.js`. Tất cả đáp án cấu trúc mẫu đều đạt, mọi mục trống đều trượt. Tôi cũng tính lại các kịch bản sai bằng cách nhóm trực tiếp các dòng dữ liệu trong JavaScript, độc lập với bộ chấm. Đây là kiểm tra dữ liệu và thiết kế nhánh. Kiểm thử tương tác giao diện là một bước riêng.

Phân biệt ba loại thông tin khi người học xem phản hồi.

- **Đã quan sát trong dữ liệu mô phỏng** gồm số người, số đơn, số dòng lệch, chênh lệch có dấu, hóa đơn trong phạm vi ca. Không có giao dịch thật nào phát sinh.
- **Chính sách của tình huống** gồm thời điểm chốt, quy tắc phát hành cả bảng, tiêu chí thử nghiệm và các ngưỡng ra quyết định. Các nguồn công khai bên dưới giải thích nguyên tắc nghề nghiệp. Không có quy chuẩn chung buộc mọi công ty dùng cùng ngưỡng.
- **Hệ quả theo kịch bản** gồm phản ứng của quản lý hoặc con số ngoại suy. Nếu người học chỉ nhập sai một con số, chỉ ra số bị lệch và hướng kiểm tra. Không suy đoán rằng họ đã dùng một phương pháp cụ thể hoặc đã gây ra thiệt hại thật.

## 1. Data Engineer · Báo cáo không đáng tin dù tác vụ đã thành công

[Apache Airflow về viết tác vụ](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html) khuyên bảo đảm kết quả nhất quán khi chạy lại và cố định phạm vi đọc, ghi. [Tài liệu backfill](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html) cho thấy lựa chọn chỉ chạy lại tác vụ lỗi khác với tính lại cả tác vụ đã hoàn tất. Vì vậy phiếu sự cố phải chỉ rõ mốc đầu vào và các phân vùng ảnh hưởng, kể cả khi lịch sử hiển thị thành công.

### Chặng 1 · Tình huống trong buổi duyệt bản sửa

Ở mốc trước 07:00, cách ly 3 dòng thử không có khóa. Sự kiện hợp lệ có 126 bản sao dư. Trên từng cặp cửa hàng và mã đơn, lấy phiên bản lớn nhất, sau đó lấy lần nạp cuối khi trùng phiên bản. Có 54 đơn bị xóa tại thời điểm này.

| Phương án thử trên cùng ảnh chụp | Kết quả so với quy tắc nguồn | Phản hồi người phụ trách |
|---|---|---|
| Dùng lần nạp cuối làm phiên bản | 93 khóa sai phiên bản, 92 khóa khác về tiền hoặc trạng thái xóa, 19 đơn bị xóa hiện lại. Tổng cao hơn 9.672.000 đồng | Khánh trả lại đề nghị sửa. Yêu cầu chọn một khóa có bản phát lại và trình bày hai thứ tự sự kiện |
| Lọc bỏ sự kiện xóa rồi mới xếp hạng | Cả 54 đơn bị xóa xuất hiện lại, tổng cao hơn 29.421.000 đồng | Đội kho yêu cầu xem lịch sử một đơn đã xóa trước khi cho phép chạy lại |
| Xếp theo phiên bản rồi xét xóa | 1.506 đơn còn hiệu lực | Cho phép dựng bảng tạm, giữ cảnh báo trên bản cũ |

Hai số tiền trên thuộc **hai thuật toán giả định khác nhau**. Không cộng hai khoản với nhau và cũng không cộng với độ lệch của báo cáo hiện hành ở chặng 2. Không có bằng chứng 93 khóa này đều sai trong bản v18.

### Chặng 2 · Chạy bù thiếu ngày

Đối chiếu ứng viên 07:00 với v18 theo cả ngày và cửa hàng. Phiên bản v18 đang báo cao 13.065.000 đồng và dư 24 đơn. Ứng viên 07:00 là 797.238.000 đồng. Nếu chỉ sửa một phần theo đúng quy tắc chọn phiên bản, phần còn cao bằng tổng các ngày bị bỏ sót.

| Ngày bị bỏ sót | Số đơn còn dư | Số tiền v18 còn báo cao |
|---|---:|---:|
| 13/11 | 8 | 4.267.000 đồng |
| 15/11 | 8 | 5.395.000 đồng |
| 17/11 | 8 | 3.403.000 đồng |

Ví dụ học viên chọn 13, 14, 17. Kho đã dùng đủ ba lượt sửa do đề bài cho phép, nhưng 15/11 vẫn còn 8 đơn và 5.395.000 đồng chưa xử lý. Hạnh yêu cầu thay 14 bằng 15 trong kế hoạch trước khi chạy. Nếu danh sách nhập không đọc được, yêu cầu làm rõ thay vì mặc định cả ba ngày chưa chạy. Nếu vượt ba ngày, từ chối kế hoạch trước khi mô phỏng ghi. Kết quả ở đây chỉ dùng mốc 07:00.

### Chặng 3 · Phát hành v19b

Dùng lại toàn kỳ với mốc trước 07:30. Bản dựng từ sự kiện nhân đôi không làm thay đổi bất kỳ cặp nào trong 12 cặp. Điều đó mới xác nhận tính nhất quán của phép biến đổi, chưa kiểm tra đấu nối hoặc ghi ra kho thật.

- **Mở toàn bộ**. Ngày 16/11, HN nhận báo cáo thấp hơn sổ 91.000 đồng và DN cao hơn sổ 91.000 đồng. Tổng thuần bằng 0. Tổng trị tuyệt đối 182.000 đồng mô tả phạm vi điều tra. Không ghi nhận là tiền mất. Tình huống tiếp theo nên cho hai cửa hàng phản hồi trái chiều, người học phải thông báo thu hồi và đính chính.
- **Mở một phần**. 10/12 cặp khớp, còn 2 cặp chưa giải trình được. Điều kiện của Mai yêu cầu đủ kỳ và không cho giao từng phần. Người học phải gửi trạng thái thay cho báo cáo thiếu ngày.
- **Giữ bản mới**. Tài chính cần được báo sớm về rủi ro trễ mốc 08:00. Yêu cầu Hà trích lịch sử đơn HN và DN ngày 16/11, Mai xác nhận mốc sổ, hẹn lần cập nhật chẳng hạn 07:50. Không khẳng định đã mất hạn hoặc đã xác định được mã đơn sai. Chỉ chuyển bản khi cả 12 cặp duy nhất khớp số đơn, tiền và thử phát lại vẫn ổn định.

[AWS DMS về xác minh dữ liệu](https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Validating.html) mô tả đối chiếu đến từng bản ghi, truy vết chênh lệch theo khóa và các giới hạn khi nguồn đang thay đổi. Trong bài, bảng đối chiếu chỉ tới cấp ngày và cửa hàng, nên phải yêu cầu trích thêm dữ liệu trước khi sửa bản ghi. Phiếu cần ghi rõ ai xác nhận, lần cập nhật tới và điều kiện mở lại.

## 2. Data Scientist · Tăng chuyển đổi nhưng chưa đủ cơ sở mở rộng

[Microsoft Research về chẩn đoán lệch mẫu](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/) mô tả trường hợp cơ chế lọc loại chính những người bị tác động bởi thay đổi sản phẩm. [Khuyến nghị theo dõi thử nghiệm](https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-during-experiment-stage/) đề nghị theo dõi cả tác dụng phụ. [Hướng dẫn sau thử nghiệm](https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-post-experiment-stage/) nêu việc kiểm tra chất lượng đo lường và xác định cách cân nhắc giữa lợi ích và rủi ro từ trước.

### Chặng 1 · Chọn mẫu

| Mẫu người học chọn | A và B trả tiền trong kỳ | Chênh B trừ A | Hệ quả |
|---|---|---:|---|
| Có tín hiệu hiển thị | 193/950 và 235/750 | +11,02 điểm phần trăm | Bỏ 50 khách A và 250 khách B. Báo cáo của Vy phóng đại chênh lệch khoảng 6,02 điểm |
| Có ít nhất một bản tin thanh toán hợp lệ trong kỳ | 200/392 và 250/454 | +4,05 điểm | Kết quả chỉ mô tả người đã thử thanh toán. Không trả lời câu hỏi về toàn bộ người được cấp phiên bản |
| Sổ máy chủ | 200/1.000 và 250/1.000 | +5,00 điểm | Có thể tiếp tục ước lượng theo phân nhóm ban đầu trong ca đã xác nhận đủ giao dịch |

Số người có log khác nhau giữa A và B là 200, toàn bộ chênh lệch rơi vào Android. **300 người không có log** trong hai nhánh cộng lại. Không thể kết luận cả 300 người đều mất log do lỗi kỹ thuật. Việc rời màn sớm cũng có thể ảnh hưởng.

### Chặng 2 · Đếm nhầm đơn vị

Nếu vẫn dùng mẫu số 1.000 người mỗi nhánh, đếm bản tin trả tiền sẽ cho 229 và 283, tương đương tăng 5,4 điểm. Đếm mã lần thử khác nhau sẽ cho 210 và 260, chênh lệch đúng 5 điểm nhưng tỷ lệ từng nhánh đều cao hơn thực tế 1 điểm. Hạnh có lý do trả lại báo cáo ngay cả khi chênh lệch cuối đúng. Yêu cầu kiểm lại một người có nhiều lần thử, một giao dịch đúng phút 2.880 bị loại và một người không phát sinh giao dịch vẫn có mặt trong mẫu số.

Cách tính của đề cho khoảng tin cậy 95% từ +1,35 đến +8,65 điểm. Tiêu chí chuyển đổi đạt. Chưa có kết luận về an toàn ở bước này. Việc ngoại suy sang tháng tới phải chờ kiểm tra chỉ số lỗi.

### Chặng 3 · Quyết định của Trang

Quan sát 20/1.000 ở A và 32/1.000 ở B từng gặp lỗi kỹ thuật. Chênh lệch quan sát là +1,2 điểm. Cận trên một phía là +2,37 điểm. Chính sách ca quy định phải nhỏ hơn +2 điểm. Vẫn chưa loại trừ rủi ro vượt ngưỡng, chưa đủ căn cứ khẳng định mức tăng lỗi thực tế chắc chắn vượt +2 điểm.

- **Mở B toàn bộ**. Ngoại suy với 20.000 khách cùng cơ cấu cho thêm khoảng 1.000 người trả tiền và 240 người gặp lỗi. Mô hình đóng góp của ca cho thêm 5 triệu đồng, trừ 3,6 triệu chi phí hỗ trợ, còn 1,4 triệu đồng. Đây là dự báo có điều kiện. Người gặp lỗi có thể vẫn trả tiền thành công. Không gọi họ là 240 khách hàng đã mất. Nếu đã mở trong mô phỏng, chặn mở rộng, quay lại A theo quy trình và giao Quân kiểm tra lỗi.
- **Chỉ mở cho iOS**. Phân tích hệ điều hành giúp khoanh vùng điều tra. Quyết định riêng nền tảng chưa nằm trong kế hoạch đã ký. Cần đề xuất phép thử riêng. Không gán cho nhánh này khoản 1,4 triệu của toàn bộ tập khách.
- **Giữ A**. Đổi lại việc trì hoãn lợi ích tiềm năng, nhóm có thời gian kiểm tra Android, nơi có 12 và 24 người bị lỗi ở A và B. Quân sửa trải nghiệm và thời điểm ghi log. Hạnh duyệt thử nghiệm mới có cỡ mẫu cho cả hai tiêu chí, ấn định ngày đọc sau khi khách cuối đủ 48 giờ và kho xác nhận đầy đủ dữ liệu.

## 3. Tiêu chí nghiệm thu trải nghiệm

1. Phản hồi trước tiên nhắc đúng hành động người học đã chọn, nêu người bị ảnh hưởng và một hệ quả có thể kiểm tra. Hiển thị riêng mức đạt của phép tính, chất lượng bằng chứng và quyết định.
2. Thử hai bài có toàn bộ số giống nhau nhưng lựa chọn phát hành khác nhau. Phải thấy hai phản ứng nghiệp vụ khác nhau. Sau đó thử quyết định thận trọng với số liệu sai. Giữ hành động thận trọng và yêu cầu sửa căn cứ.
3. Mỗi nhánh sai cần có việc cứu tình huống cụ thể như thu hồi, đính chính hoặc xin thêm dữ liệu, kèm người xác nhận. Không tự động coi lần sửa đã đảo ngược một lần gửi báo cáo thật.
4. Đối chiếu lần đầu với lần sửa theo cả kết quả nghiệp vụ, truy vấn và lý do. Không ghi đè hậu quả của bản cũ bằng quyết định mới. Báo cáo xuất ra phải phân biệt con số quan sát, khoản ngoại suy và động tác giả lập.
5. Khi thử nhánh đúng, vẫn thể hiện chi phí cơ hội hoặc việc cần theo dõi tiếp. Tránh dạy người học rằng dừng mọi quyết định luôn là phương án tốt nhất.
