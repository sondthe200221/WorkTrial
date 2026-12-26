# Người học thử làm sai và xử lý hậu quả

Đây là đánh giá nhập vai của agent từ ba đề bài, dữ liệu sinh tại chỗ, truy vấn và bài mẫu trong thư mục tests. Tôi tính lại các nhánh sai trực tiếp từ dữ liệu bằng Node. Chưa có sinh viên thật tham gia. Các màn hình, lời thoại và tác động tổ chức dưới đây là đề xuất nghiệm thu, chưa phải biên bản kiểm thử giao diện.

## Tôi cần nhìn thấy gì ngay trong phút đầu?

Khi thử vai nhân viên mới, tôi tin bảng điều hành vì tổng tiền khớp. Nếu sau nộp màn hình chỉ hiện 4/5, tôi sẽ thay con số cho đến khi được điểm tối đa. Tôi muốn thấy báo cáo đã đi đâu, ai bị ảnh hưởng và tôi còn kịp sửa quyết định nào. Trên trang chủ nên có một lối vào diễn tập ngắn, có sẵn hồ sơ và ba hành động. Lần diễn tập không tính là hoàn tất chặng hoặc đưa vào hồ sơ nghề.

Ví dụ diễn tập lúc 14 giờ. Kế toán đưa tôi bảng 537 đơn, 520 đã ghi ví, tổng ghi nhận 104.038.070 đồng và chênh lệch tổng bằng 0. Sau khi đọc, tôi chọn một trong ba hành động. Hệ thống ghi lại lựa chọn trước khi hiện phản hồi, không đánh dấu màu đáp án trước khi chốt.

| Hành động | Tin tiếp theo từ Hà, kế toán | Hành động sửa |
|---|---|---|
| Đóng cả 537 đơn | “Chị vừa thấy 17 đơn chưa vào ví. Hai đơn còn lệch phí nhưng tổng bù nhau. Em mở lại 19 hồ sơ giúp chị.” | Tạo hai yêu cầu xác minh phí. Chuyển 17 đơn sang danh sách chờ kỳ tiếp. |
| Dừng toàn bộ lô | “Có 518 đơn khớp trị giá 103.442.830 đồng đang chờ em xác nhận. Có thể tách phần đó ra không?” | Đối chiếu lại tập khớp, giải phóng 518 đơn và giữ các ngoại lệ. |
| Chỉ xác nhận phần khớp | “Chị xử lý trước 518 đơn. Đội sàn cần hai mã và dấu lệch. Sáng mai em đối chiếu lại nhóm chờ nhé.” | Gửi mã, số tiền và đầu mối. Chỉ đóng phiếu khi người nhận có đủ thông tin xử lý. |

Đơn DH18532 ghi phí thấp hơn kỳ vọng 7.000 đồng, ví cao hơn 7.000 đồng. DH18884 ngược lại. Trị tuyệt đối cộng lại là 14.000 đồng, tổng chênh lệch bằng 0. Chưa có bằng chứng tiền bị mất. Tổng giá trị 518 đơn tính từ 104.038.070 trừ hai khoản ghi ví 382.360 và 212.880 đồng. Đó là giá trị đang chờ đối soát trong nhánh tạm dừng. Lời nhắn của Hà và việc phải mở lại hồ sơ là hệ quả mô phỏng.

## Các bẫy tôi thử với dữ liệu

| Chặng | Việc tôi có thể làm sai | Hậu quả và cách sửa |
|---|---|---|
| DA 1 | Chia tuần tại 09/11, quên giới hạn hai đầu kỳ. Hoặc đếm dòng hàng thay cho đơn. | Trường hợp đầu cho 481 và 555 đơn, lệch sổ kho 19 và 18. Trường hợp sau cho 904 và 1.063 dòng. Nhi cần đính chính về 462 và 537 đơn. Tách tăng trưởng niêm yết 18,64% và sau giảm 8,84%. |
| DA 2 | Thấy LIVE tăng 222 lên 296 đơn nên xin tăng chi 20%. | LIVE còn 51.429.250 đồng sau hoàn, giảm 3.289.250 đồng. Tỷ lệ hoàn 30,55% vượt ngưỡng nội bộ 15%. Rút đề xuất, xin lý do hoàn và giá vốn. Chưa đủ dữ kiện quy ra tiền quảng cáo lãng phí hoặc lỗ. |
| DA 3 | Duyệt tổng hoặc đóng băng toàn bộ. | Áp dụng diễn tập ở trên. Đọc chi tiết từng thành phần phí thay vì chỉ nhìn tổng theo đơn. |
| DE 1 | Chọn sự kiện đến cuối thay vì phiên bản cao nhất tại 07 giờ. | Chọn sai phiên bản ở 93 khóa, ghi 1.525 đơn thay vì 1.506, giá trị cao hơn 9.672.000 đồng. Riêng nhánh lọc DELETE trước khi xếp hạng sẽ làm xuất hiện lại 54 đơn và tăng sai 29.421.000 đồng. Hai phép thử độc lập, không cộng dồn. |
| DE 2 | Tin trạng thái SUCCESS và để nguyên v18. | V18 cao hơn bản dựng đúng mốc 07 giờ 13.065.000 đồng. Đề xuất chạy bù ngày 13, 15 và 17/11, giữ mốc dữ liệu, kiểm tra các ngày ngoài phạm vi và đường quay lại. |
| DE 3 | Mở bảng vì phát lại ổn và tổng bằng sổ. | Sổ 07 giờ 30 vẫn còn hai cặp lệch ở ngày 16/11, cửa hàng HN −91.000 đồng và DN +91.000 đồng. Yêu cầu kiểm tra theo cửa hàng. Không phát hành từng phần theo quy tắc của đề. |
| DS 1 | Chỉ tính người có tín hiệu hiển thị. | Từ 1.000 mỗi nhóm còn 950 và 750, tác động nhìn như khoảng 11 điểm phần trăm. Giao Quân kiểm tra nguồn Android, xác minh trên toàn bộ phân nhóm. |
| DS 2 | Đếm bản tin thanh toán thành công hoặc mã sự kiện duy nhất. | Trong 48 giờ có 229 và 283 bản tin, 210 và 260 sự kiện duy nhất nhưng chỉ 200 và 250 người. Đếm theo mã sự kiện vẫn ra chênh 5 điểm dù cả hai tỷ lệ nền sai. Yêu cầu truy vết đến cấp người. |
| DS 3 | Triển khai vì lợi ích ròng dự kiến dương. | Nếu áp tỷ lệ quan sát cho 20.000 người tương tự, ước tính thêm 1.000 chuyển đổi và 240 người gặp lỗi. Lợi ích ròng dự kiến 1,4 triệu đồng. Cận trên tăng lỗi 2,37 điểm vượt giới hạn 2. Giữ A, giao sửa Android và thiết kế phép thử mới. Các con số dự báo chưa phải kết quả sau triển khai. |

## Điều kiện nghiệm thu trải nghiệm

1. Trước khi nộp, người học thấy người nhận, hạn, phạm vi ảnh hưởng và quyết định sắp gửi. Hành động phải do người học chọn rõ. Không suy ra “đã phát hành” chỉ vì họ gõ sai một con số.
2. Sau khi chốt, màn hình đầu tiên có tin nhắn mới, con số hoặc bản ghi bị ảnh hưởng, tình trạng công việc và nút xử lý. Điểm và mẫu nằm sau phần này. Có thể mở phép tính với nguồn, mốc, đơn vị và giả định.
3. Khi chọn hành động đúng nhưng số liệu sai, người nhận giữ yêu cầu để kiểm tra. Khi số liệu đúng nhưng chọn sai hành động, mô phỏng hậu quả của hành động. Tránh cho điểm tối đa đồng nghĩa với cấp phép phát hành.
4. Khi sửa, có thể quay về đúng bảng và truy vấn, giữ nháp, ghim bằng chứng khác và gửi bản đính chính. Hệ thống ghi việc còn mở và phản hồi mới. Câu hỏi “Điều gì khiến bạn đổi quyết định?” giúp nhìn ra giả định cũ.
5. Sau tải lại, lịch sử ghi được hành động cũ, hậu quả, phản hồi và bản sửa mới. Hồ sơ có thể xuất cả hai lần để người hướng dẫn xem cách xử lý. Nhánh đúng vẫn có việc bàn giao tiếp theo, tránh chỉ hiện dấu tích.
6. Thử lại trên màn hình 390 px. Người học phải nhận ra người bị ảnh hưởng và việc tiếp theo mà không cần mở tài liệu hoặc chỉ dựa vào màu đỏ và xanh.

## Căn cứ thiết kế

- [Forage](https://www.theforage.com/) có nhiệm vụ mô phỏng và cho so bài với bài mẫu. Giữ bước này sau khi người học đã phản ứng trước hệ quả để tránh biến mô phỏng thành dò đáp án.
- [H5P Branching Scenario](https://h5p.org/branching-scenario) cho rẽ nhánh theo quyết định và dùng phản hồi khác nhau cho từng kết cục. WorkTrial có thể bổ sung trạng thái việc còn tồn và cơ hội xử lý lại đúng hồ sơ.
- [Khung PEARLS của Eppich và Cheng](https://pubmed.ncbi.nlm.nih.gov/25710312/) kết hợp tự đánh giá, thảo luận có trọng tâm và hướng dẫn. Tôi vận dụng thứ tự suy ngẫm này từ đào tạo mô phỏng y tế. Hiệu quả với người học Data cần được kiểm chứng riêng.
- [Microsoft Research về sai lệch tỷ lệ mẫu](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/) giải thích vì sao mất quan sát có thể thay đổi kết luận. Trong ca thử, câu hỏi dành cho người học là nhóm nào biến mất và phép lọc nào đã loại họ.
- [Apache Airflow về thực hành tốt](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html) gợi ý chạy lại trên phân vùng cố định và giữ kết quả nhất quán. Phép thử phát lại trong bài chỉ kiểm tra biến đổi, chưa chứng minh thay phân vùng thật an toàn.

Số liệu cụ thể trong bảng lấy từ kịch bản WorkTrial. Chính sách ra quyết định, hạn xử lý, nhân vật và phản hồi đều được dựng phục vụ đào tạo.
