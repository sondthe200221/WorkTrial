# Hai ca thực hành dành cho BA và QA phần mềm

Hai ca này mô phỏng một phần công việc của nhân sự mới trong đội phát triển sản phẩm thương mại điện tử. Dữ liệu, nhân vật và chính sách đều do nhóm biên soạn. Nhà tuyển dụng được dẫn để đối chiếu loại công việc, chưa tham gia xác nhận bài tập. Thời lượng là ước tính để chuẩn bị buổi thử.

## Business Analyst · Đặc tả tự hủy đơn

[Loop Smart POS tại Hà Nội và TP.HCM](https://jobs.smartrecruiters.com/LoopSmartPOS/743999740479251--hn-hcm-business-analysis) mô tả việc tìm hiểu hệ thống hiện tại, lấy yêu cầu từ các bên và bàn giao cho kỹ sư. [K-group tại TP.HCM](https://jobs.smartrecruiters.com/K-group1/743999869724107) yêu cầu xây dựng câu chuyện người dùng và tiêu chí nghiệm thu. [IIBA](https://www.iiba.org/contentassets/896f15592ec44b3883e2e5cb9c819357/acceptance-and-evaluation-criteria--insight.pdf) giải thích cách dùng tiêu chí để xác định điều kiện chấp nhận kết quả.

Bài ORD-218 đặt người học vào tình huống ba bên có kỳ vọng khác nhau. Bộ phận bán hàng muốn khách hủy cho đến khi tài xế lấy hàng. Kho phải chặn sớm hơn. Kế toán chỉ có thể xác nhận đã gửi lệnh hoàn. Người học hỏi từng bên, biến câu trả lời thành quy tắc có thể kiểm tra và dùng dữ liệu cụ thể để phát hiện mâu thuẫn.

| Dữ kiện cần truy nguyên | Bằng chứng cần có trong bài nộp |
|---|---|
| Mai duyệt người dùng, phạm vi và thời điểm bắt đầu | Chủ đơn tự hủy toàn bộ để đỡ gọi tổng đài. B01 ở giây 1.800 được hủy, B02 muộn một giây bị từ chối |
| Hòa mô tả thời điểm kho khóa đơn | B03 bị từ chối dù trang còn hiển thị trạng thái cũ. B05 đã bàn giao nên cũng không hủy được |
| Linh xác nhận luồng tiền | B04 tạo một yêu cầu hoàn. Gửi lại cùng mã không phát sinh lần hoàn thứ hai. Chưa cam kết thời điểm tiền về |

**Nhận xét thủ công.** Nhờ một người khác đọc bài nộp và thử viết ca kiểm thử mà không hỏi lại. Nếu họ không biết hệ thống phải thông báo điều gì ở B03 hoặc không rõ ai xác nhận thời hạn hoàn, hãy yêu cầu bổ sung. Câu hỏi mở rộng cho buổi phản biện là điều gì sẽ xảy ra nếu khách chỉ muốn hủy một món trong đơn. Với phạm vi hiện tại, người học cần ghi nhận yêu cầu mới và hỏi chủ sản phẩm.

## QA Tester · Phí giao hàng trước giờ phát hành

[BigIn tại TP.HCM](https://jobs.smartrecruiters.com/bigin/744000165180519) nêu rõ trách nhiệm thiết kế ca thử, dùng giá trị biên, tái hiện lỗi và kiểm tra bản sửa. [Rakuna tại Hà Nội](https://jobs.smartrecruiters.com/RAKUNA1/744000050447023-junior-associate-qa-tester-vietnamese-only-hanoi-based-) yêu cầu tái hiện phản ánh của khách, báo lỗi và cảnh báo rủi ro. [ISTQB CTFL 4.0.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) ở mục 2.2.3, 4.2.2 và 5.5 phân biệt kiểm tra bản sửa, kiểm tra ảnh hưởng tới phần liên quan, lựa chọn giá trị biên và lập phiếu lỗi.

Ca SHIP-42 cung cấp hai bản giỏ hàng thử có chủ đích cài lỗi. Chỉ đưa tài liệu dưới đây cho người hướng dẫn sau khi học viên đã nộp. Có thể dùng mẫu CSV trong nguồn SUP-76 để lưu bằng chứng từng lần chạy.

| Bản | Phương thức | Tiền hàng (đ) | Phí theo yêu cầu (đ) | Phí hiển thị (đ) |
|---|---|---:|---:|---:|
| RC1 | Tiêu chuẩn | 299.999 | 25.000 | 25.000 |
| RC1 | Tiêu chuẩn | 300.000 | 0 | 25.000 |
| RC1 | Tiêu chuẩn | 300.001 | 0 | 0 |
| RC1 | Hỏa tốc | 300.000 | 45.000 | 45.000 |
| RC2 | Tiêu chuẩn | 300.000 | 0 | 0 |
| RC2 | Hỏa tốc | 300.000 | 45.000 | 20.000 |

**Nhận xét thủ công.** Cho một bạn khác đọc phiếu lỗi và tái hiện bằng giỏ thử. Phiếu đạt khi người đọc có thể chọn đúng bản, nhập đúng dữ liệu và nhận ra sai lệch. Hỏi vì sao có thể xác nhận lỗi cũ đã sửa nhưng vẫn đề nghị giữ bản mới. Để hỗ trợ nhận định hồi quy, yêu cầu chạy cùng ca hỏa tốc trên cả RC1 và RC2. Người phụ trách phát hành đưa ra quyết định cuối cùng theo quy ước của đội.

## Cách diễn giải kết quả

Điểm trên 100 chỉ đối chiếu các quyết định có đáp án cấu trúc. Phần viết cần người đọc phản biện. Nhận xét riêng từng phần theo ba mức 0 (thiếu), 1 (có nhưng chưa đủ để thực hiện), 2 (đồng nghiệp dùng được ngay). Với BA hãy nhận xét câu chuyện người dùng và tiêu chí nghiệm thu. Với QA hãy nhận xét phiếu lỗi và khuyến nghị phát hành. Ghi minh chứng cho từng nhận xét, giữ riêng với điểm tự động. Tệp mẫu cho người hướng dẫn nằm ở [ba-example.json](../tests/ba-example.json) và [qa-example.json](../tests/qa-example.json).

Bài BA chưa mô phỏng họp trực tiếp, kiểm thử chấp nhận với khách hàng hoặc cập nhật đặc tả sau nhiều vòng góp ý. Bài QA chỉ chạy phép tính trong trình duyệt, chưa có nhật ký máy chủ hay quy trình quản lý lỗi trên hệ thống thật. Điểm số chưa đủ để kết luận năng lực làm việc độc lập.
