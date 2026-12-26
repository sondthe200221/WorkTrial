# Data Analyst · Tỷ lệ giao đúng hẹn giảm vì đâu?

## Vì sao thay bài lọc đơn?

Lập danh sách khách cần gọi là một yêu cầu trích xuất dữ liệu có thể giao cho người phân tích. Riêng việc đánh dấu đơn theo điều kiện cho thấy người học hiểu nghiệp vụ và biết lọc bảng. Để đánh giá năng lực phân tích, người hướng dẫn còn cần xem họ kiểm tra nguồn ra sao, chọn mẫu số nào và giải thích thế nào khi một chỉ số tổng hợp đi ngược với kết quả của từng nhóm.

Ca mới mô phỏng một yêu cầu phân tích đột xuất của đội vận hành. Trước cuộc họp, quản lý cần biết liệu đối tác giao hàng có thực sự giao kém đi. Học viên nhận bảng tổng hợp từ kho, số đối soát độc lập, quy ước báo cáo và lời giải thích theo vai. Họ cần gửi một kết luận có thể kiểm tra lại.

## Đối chiếu công việc

| Nguồn | Phạm vi bằng chứng | Ứng dụng trong ca |
|---|---|---|
| [Sapo · Thực tập sinh Data Analyst 2026](https://tuyendung.sapo.vn/co-hoi-viec-lam/sapo-internship-2026-thuc-tap-sinh-data-analyst-fulltime-a3824.html) | Vị trí thực tập tại Việt Nam có việc chuẩn bị dữ liệu, nhận yêu cầu liên phòng ban, phân tích và báo cáo. | Làm rõ quyết định với quản lý, xác nhận cách đọc dữ liệu với kỹ sư và đối soát phiên bản. |
| [Sapo · Data Analyst, yêu cầu 1–2 năm kinh nghiệm](https://tuyendung.sapo.vn/co-hoi-viec-lam/data-analyst-a3630.html) | Đội phân tích cần khai thác dữ liệu, tìm xu hướng và yếu tố ảnh hưởng, trình bày kết quả bằng công cụ báo cáo. | Dùng SQL hoặc bảng tính để nhóm theo tuần và tuyến, tách ảnh hưởng của cơ cấu, gửi số liệu kèm hành động. |
| [Microsoft Learn · Hướng dẫn PL-300](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/pl-300) | Khung năng lực Power BI bao gồm kiểm tra chất lượng, xử lý giá trị bất thường, nhóm dòng và phân tích. | Đối chiếu đơn thiếu giờ, làm rõ mẫu số trước khi tính và kiểm tra kết luận khi thay đổi giả định. |

Tên nhân vật, quy ước, dữ liệu và mức 90% đều được tạo cho bài tập. Không có doanh nghiệp nào trong các nguồn xác nhận dùng kịch bản này. Đây là một lát cắt công việc khoảng 35 phút. Kỹ năng xây dựng dashboard, thiết kế mô hình dữ liệu, tự động hóa và làm việc với kho lớn cần được kiểm tra riêng.

## Đáp án dành cho người hướng dẫn

Dữ liệu ban đầu có 30 dòng. Hai lần chạy cũ ở ngày 04/11 nội thành và 12/11 ngoại thành phải được bỏ. Kiểm tra mỗi cặp ngày và tuyến còn đúng một bản.

```sql
SELECT day, zone, COUNT(*) AS n
FROM delivery
WHERE is_current = 1
GROUP BY day, zone
HAVING COUNT(*) <> 1;
```

Kết quả kỳ vọng là tập rỗng. Cần kiểm thêm tổng số cặp bằng 28 vì truy vấn trên không phát hiện được cặp bị mất hoàn toàn.

```sql
SELECT week, zone,
       SUM(on_time) AS dung_hen,
       SUM(late) AS tre,
       SUM(unknown) AS thieu_gio,
       ROUND(100.0 * SUM(on_time) / NULLIF(SUM(on_time + late), 0), 1) AS ty_le
FROM delivery
WHERE is_current = 1
GROUP BY week, zone
ORDER BY week, zone;
```

| Tuần | Tuyến | Đúng hẹn | Trễ | Thiếu giờ | Tỷ lệ trên đơn có giờ |
|---|---|---:|---:|---:|---:|
| 1 | Nội thành | 1.520 | 80 | 8 | 95% |
| 1 | Ngoại thành | 320 | 80 | 4 | 80% |
| 2 | Nội thành | 576 | 24 | 8 | 96% |
| 2 | Ngoại thành | 1.148 | 252 | 32 | 82% |

- Tuần 1 có 1.840 đơn đúng hẹn trong 2.000 đơn đủ dữ liệu, đạt 92%. Thêm 12 đơn thiếu giờ khớp 2.012 đơn ký nhận.
- Tuần 2 có 1.724 đơn đúng hẹn trong 2.000 đơn đủ dữ liệu, đạt 86,2%, giảm 5,8 điểm phần trăm. Thêm 40 đơn thiếu giờ khớp 2.040 đơn ký nhận.
- Tỷ trọng ngoại thành tăng từ 20% lên 70%. Giữ tỷ trọng tuần 1, kết quả tuần 2 là 0,8 × 96% + 0,2 × 82% = 93,2%. Với cách phân rã này, hiệu suất trong tuyến đóng góp +1,2 điểm và việc đổi trọng số đóng góp −7 điểm. Tổng cộng −5,8 điểm.
- Nếu 40 đơn thiếu giờ đều đúng hẹn, tỷ lệ cao nhất là 1.764 / 2.040 ≈ 86,5%. Nếu tất cả trễ, cận dưới là 1.724 / 2.040 ≈ 84,5%. Cả hai tình huống đều dưới ngưỡng rà soát.

Chỉ số gộp phản ánh trải nghiệm chung của khách có đủ dữ liệu. Tỷ lệ chuẩn hóa trả lời câu hỏi giả định về cùng cơ cấu. Phân rã theo tuyến chưa chứng minh chương trình mở rộng vùng là nguyên nhân hay đối tác vi phạm hợp đồng. Muốn kiểm tra thêm cần dữ liệu đơn theo địa bàn, khung hẹn, tải từng ngày, thời điểm mở vùng và điều khoản áp dụng.

## Nghiệm thu phần bàn giao

Sau khi người học hoàn tất, đối chiếu với [bài mẫu](../tests/analyst-example.json). Các trường cố định kiểm tra số liệu và lựa chọn. Điểm tin nhắn tự động chỉ xác nhận có hai giá trị, chưa đánh giá đúng sai trong lời diễn giải. Đề nghị người hướng dẫn đọc tin nhắn, yêu cầu học viên trình bày lại cách tính bằng truy vấn hoặc bảng tổng hợp và đánh dấu từng điều kiện sau.

- [ ] Phân biệt được tỷ lệ thực tế và tỷ lệ giả định, nêu đúng chiều thay đổi và đơn vị.
- [ ] Giải thích được hai tuyến cùng cải thiện nhưng chỉ số chung giảm.
- [ ] Nêu được giới hạn của số liệu thiếu và phân biệt ngưỡng rà soát với căn cứ phạt.
- [ ] Đề xuất người phụ trách và bước xác minh tiếp theo có thể thực hiện được.

Khi thiếu một mục, yêu cầu sửa tin nhắn trước khi gửi cho quản lý. Không dùng riêng điểm tự động để đánh giá năng lực làm việc.
