# 24 bài SQL nối tiếp ba dự án Data

Mỗi vai trò có tám bài độc lập. Người học có thể đi từ một phép đếm tới một quyết định có hệ quả tài chính. Bộ câu hỏi dùng dữ liệu giả lập của WorkTrial. Thời gian dưới đây là ước lượng thiết kế, chưa hiệu chỉnh bằng thử nghiệm người dùng.

| Vai trò | Bài 1–2 | Bài 3–5 | Bài 6–8 | Tổng |
| --- | --- | --- | --- | --- |
| Data Analyst | Đo đúng tuần giao, tách tồn đầu tuần | Giảm giá theo dòng, kiểm tra khóa, xếp hạng theo kênh | Hoàn nhiều lần, so cùng thứ, truy phí ghi sai | 113 phút |
| Data Engineer | Thiếu khóa, phát lại | Khóa xuyên cửa hàng, thời điểm làm mới, trạng thái cuối | Sai phiên bản, sửa phân vùng, khóa sổ | 116 phút |
| Data Scientist | Mẫu phân nhóm, lượt hiển thị | Mất tín hiệu, lần thử, khách chuyển đổi và gặp lỗi | Thiên lệch chọn mẫu, cận rủi ro, giá trị kỳ vọng | 107 phút |

## Cách dùng trong buổi đánh giá

1. Giao một bài mức 1 và một bài mức 2 cùng vai trò. Hỏi người học một hàng đại diện cho điều gì và mốc thời gian nào được lấy trước khi viết truy vấn.
2. Dùng bài nâng cao làm cơ sở bàn giao. Yêu cầu nêu quyết định, bằng chứng định lượng, giới hạn suy luận và người cần nhận cảnh báo. Có thể đưa thêm một sự kiện ở đúng biên thời gian rồi yêu cầu dự đoán kết quả trước khi chạy lại.
3. Phân biệt ba mức năng lực. Người mới chạy đúng dữ liệu đã thấy. Người làm việc độc lập giải thích được điều kiện biên và dự đoán khi dữ liệu đổi. Người chịu trách nhiệm ra quyết định còn xác định được thiệt hại, phạm vi ảnh hưởng và cách kiểm tra sau sửa lỗi. Đây là gợi ý phỏng vấn, phần phản biện cần được người hướng dẫn đánh giá riêng.

## Ba tình huống phản biện có thể kiểm chứng

- **DA-8**. Phí ghi sai ở hai đơn có thể bù trừ. Hãy hỏi kế toán có nên giữ toàn bộ lô nếu xác định được mã đơn và chiều lệch. Mức phí 8% là điều khoản giả lập.
- **DE-8**. Ngày 16/11, hai cửa hàng cùng lệch, tổng có dấu bằng 0 và tổng trị tuyệt đối bằng 182.000 đồng. Người học cần chỉ ra rủi ro của việc duyệt ở cấp toàn công ty. Chưa thể kết luận số tiền thiệt hại bằng 182.000 đồng.
- **DS-7 và DS-8**. Kịch bản 20.000 khách tăng 1.000 người thanh toán và 240 người gặp lỗi, đóng góp ròng dự kiến tăng 1.400.000 đồng. Cận trên một phía theo công thức đề bài là 2,37 điểm phần trăm, vượt ngưỡng 1 điểm. Cần giải thích vì sao dự toán dương vẫn chưa đủ điều kiện phát hành. Cận dùng xấp xỉ chuẩn với hai mẫu độc lập, cần đánh giá lại nếu số sự kiện ít hoặc có nhiều lần xem kết quả giữa kỳ.

## Kiểm chứng truy vấn tham chiếu

Đã chạy trực tiếp bằng sql.js đóng gói tại `dist/sql-asm.js` với kiểu cột như `notebook.js`. Trên dữ liệu gốc, 24 mã duy nhất cho kết quả đúng tên cột như khai báo, mỗi bài trả 1–14 hàng. Đảo thứ tự nhập của mọi bảng giữ nguyên cả giá trị lẫn thứ tự kết quả. Bỏ các hàng có chỉ số chia hết cho 11 trong mỗi bảng để kiểm tra truy vấn vẫn chạy khi thiếu dữ liệu. Phép bỏ hàng có thể phá liên kết nên chỉ dùng để kiểm tra khả năng thực thi.

Các thử nghiệm bổ sung đã thực hiện trong phiên phát triển có thể lặp lại bằng cách thay đổi bản sao dữ liệu trong bộ nhớ.

| Thay đổi đầu vào | Bất biến hoặc thay đổi mong đợi |
| --- | --- |
| Thêm một hoàn approved ngày 17/11 cho đơn giao 10/11 | DA-6 và DA-7 không đổi vì cửa sổ kết thúc trước ngày giao cộng 7 |
| Phát lại một UPSERT hợp lệ với offset mới lúc 06:59:59 | DE-1 và DE-2 tăng lượt nhận và số lượt dư, DE-5 và DE-7 giữ kết quả theo phiên bản nguồn |
| Thêm đơn mới đến đúng 07:30:00 ngày 18/11 | DE-8 không đổi vì mốc chốt bị loại |
| Nhân đôi một dòng screen_log | DS-2 tăng lượt ghi và số dư, DS-3 và DS-6 giữ nguyên kết quả theo người |
| Thêm paid ở start_min + 2880 và technical_error trong kỳ nhưng loaded_min = 24481 | DS-4 đến DS-8 không đổi |

Các thử nghiệm hữu hạn giúp tìm phản ví dụ. Hai truy vấn cùng trả một kết quả trên các mẫu này vẫn có thể khác nhau trên dữ liệu khác. Đáp án có trong mã phía máy học viên, phù hợp cho tự luyện. Khi tuyển dụng có giám sát, cần tách tập kiểm tra và chấm độc lập.

## Nguồn tham khảo và phạm vi áp dụng

- Trang công khai của [StrataScratch](https://www.stratascratch.com/) giới thiệu luyện phỏng vấn theo vai trò, phỏng vấn mô phỏng và Data Labs. WorkTrial dùng chung một vụ việc xuyên suốt từng nhóm bài để người học phải theo dõi hậu quả của phép tính trước khi ra quyết định. Chưa so sánh thực nghiệm với bản trả phí.
- [Stripe về hoàn tiền](https://docs.stripe.com/refunds) mô tả khả năng hoàn một phần. DA-6 và DA-7 dùng nhiều khoản hoàn trên một đơn để kiểm tra nguy cơ nhân bản tiền hàng. Cửa sổ bảy ngày là quy ước của tình huống.
- [Airflow về thực hành tốt](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html) đề cập việc chạy lại tác vụ và xác định phân vùng đầu vào, đầu ra. DE-5 đến DE-8 bổ sung quy tắc thứ tự nguồn và mốc chốt riêng của dự án.
- [Microsoft Research về sai lệch tỷ lệ mẫu](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/) là cơ sở để tách kiểm tra sổ phân nhóm khỏi quan sát phía máy khách. DS-1 và DS-3 phục vụ chẩn đoán ban đầu. Chỉ đếm số người chưa đủ để kết luận một kiểm định tỷ lệ mẫu.
- [Tài liệu hàm cửa sổ SQLite](https://www.sqlite.org/windowfunctions.html) giải thích thứ tự trong hàm cửa sổ và thứ tự hàng đầu ra. DA-5 và DE-5 yêu cầu cả hai được xác định rõ. SQLite ở đây là bộ máy truy vấn bài tập trong trình duyệt.
