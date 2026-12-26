# Data Analyst · Giải mã tăng trưởng sau phiên live

## Cơ sở thiết kế

[Tin tuyển phân tích dữ liệu của Dev FromVietnam](https://www.topcv.vn/viec-lam/data-analyst/1358268.html) đặt người phân tích vào bài toán kết hợp giao dịch, hoàn tiền, chi phí và chỉ số kinh doanh đa kênh. [Kềm Nghĩa](https://www.topcv.vn/viec-lam/data-analyst-e-commerce-phan-tich-du-lieu-tmdt/1679424.html) yêu cầu phân tích kênh, giá trị đơn, báo cáo định kỳ và đề xuất hành động. [HALA](https://www.topcv.vn/viec-lam/chuyen-vien-du-lieu-data-analyst-sql-python-tu-2-nam-kinh-nghiem/2324652.html?ta_source=JobSearchList_LinkDetail&u_sr_id=vJ3lctcp2SLdbBmMDk9UfnNnc1s1YZmwgeZHWKXM_1793055573) mô tả việc tự động đối chiếu giao dịch sàn với kế toán, rà dữ liệu nhiều nguồn và giải thích sai lệch. Các tin được dùng làm mô tả nghề, kể cả khi đã hết hạn.

[Tài liệu nhà bán hàng về giao dịch đã quyết toán](https://seller-vn.tiktok.com/university/essay?knowledge_id=2824323762210561&lang=vi-VN) phân biệt ngày tạo đơn với ngày ghi nhận số dư, số tiền, phí và điều chỉnh. [Tài liệu về khoản chờ quyết toán](https://seller-vn.tiktok.com/university/essay?knowledge_id=2844649149974273&lang=vi-VN) cho thấy tiền ước tính có thể khác khoản nhận cuối cùng. Vì vậy, chặng cuối yêu cầu phân loại riêng giao dịch chờ và kiểm tra từng đơn trước khi ký xác nhận.

Nhà Mơ, số liệu, mức phí 8%, cửa sổ D7, ngưỡng 15%, ngân sách 20% và các chính sách trong dự án đều hư cấu. Kết quả phục vụ đào tạo phân tích quản trị nội bộ. Không dùng để quyết toán thật.

## Bài tập theo vai trò

Người học nhận ba yêu cầu liên tiếp trong một ngày. Dự kiến 110 phút cho người đã biết JOIN, GROUP BY và CTE. Người mới có thể luyện từng chặng với truy vấn khởi đầu, đọc từ điển và hỏi đồng nghiệp.

| Thời gian gợi ý | Đầu ra cần bảo vệ | Điều người hướng dẫn cần kiểm tra |
|---|---|---|
| 25 phút | Bảng hai tuần, đính chính nhãn chỉ số cho Nhi | Kiểm tra độc lập với kho, giải thích vì sao hai mức tăng khác nhau và chưa đủ để phê duyệt chi |
| 45 phút | Bảng bốn nhóm và đề xuất cho An | Nối đúng cấp đơn, giữ đơn không hoàn, đọc số tiền trên đơn và phân rã biến động. Phân biệt quan sát với giả thuyết |
| 40 phút | Bảng tổng kiểm soát, hai dòng sai lệch và thư chuyển kế toán | Phân biệt giao dịch chưa quyết toán, chiều chênh, thành phần sai, số tiền có rủi ro và người xử lý tiếp |

Dữ liệu sinh cố định trong `roles/da.js` gồm 1.120 đơn, 2.214 dòng hàng, 299 yêu cầu hoàn và 2.259 dòng ví. Bốn bảng có cùng khóa tham chiếu đơn nhưng khác mức chi tiết. Cộng trực tiếp sau khi nối nhiều bảng con dễ làm tăng cả tiền hàng lẫn tiền hoàn. Ưu tiên kiểm tra khóa, số dòng, số tiền trước và sau từng bước. Một truy vấn trả đúng vài hằng số chưa đủ làm bằng chứng.

## Kiểm thử và nghiệm thu

Truy vấn tham chiếu trong `tests/da.json` dùng đúng bảng và cột nạp bằng sql.js. Chạy SELECT hoặc WITH riêng cho từng chặng. Truy vấn khởi đầu lần lượt trả 14, 30, 3 dòng và chỉ hỗ trợ khám phá. Truy vấn hoàn chỉnh lần lượt trả 2, 4, 3 dòng.

1. W1 có 462 đơn và 132.069.000 đ sau giảm. W2 có 537 đơn, 159.894.000 đ theo giá niêm yết, giảm 16.146.000 đ còn 143.748.000 đ. Tăng trưởng trước ưu đãi 18,64%, sau ưu đãi 8,84%.
2. Sau hoàn D7, toàn cửa hàng giảm 3.623.750 đ từ 122.297.500 xuống 118.673.750 đ. LIVE giảm 3.289.250 đ, chiếm 90,77% phần giảm. Kênh này tăng số đơn từ 222 lên 296 nhưng giá trị sau hoàn mỗi đơn giảm từ xấp xỉ 246.480 đ xuống 173.747 đ. Không thể kết luận voucher gây ra thay đổi, cần kiểm tra cơ cấu sản phẩm hoặc thiết kế đối chứng.
3. W2 có 520 đơn đã ghi ví và 17 đơn chờ. Tổng ví 104.038.070 đ, chênh cộng dồn bằng 0. Phí của DH18532 và DH18884 lệch lần lượt +7.000 và −7.000 đ so với kỳ vọng theo chiều số dư. Cần xác minh cả hai với vận hành. Tổng trị tuyệt đối 14.000 đ không đo khoản mất tiền.

Đã thử độc lập cả sáu truy vấn với bản sql.js đi kèm ở chế độ chỉ đọc. Mỗi lần tạo cơ sở mới và nạp đủ 5.892 dòng. Đã thử từng đáp án cấu trúc, 14 lần thay riêng một trường bằng giá trị sai và trường hợp để trống toàn bộ. Cần duyệt thủ công truy vấn, các giả định, thư gửi đối tác và phần giải thích. Câu hỏi phản biện nâng cao yêu cầu xét trường hợp hai cấu phần sai bù nhau ngay trên một đơn.

## Giới hạn mô phỏng

Phạm vi là một cuộc điều tra có thời hạn. Thực tế có thể cần điều phối quyền truy cập, dữ liệu nhiều kỳ, khấu trừ, vận chuyển, đối chiếu sao kê ngân hàng, kiểm thử báo cáo tự động và theo dõi sau sửa. Dữ liệu ở đây đủ nhỏ để chạy trực tiếp trên máy người học. Cần lấy phản hồi của người làm nghề và sinh viên trước khi dùng vào chương trình đào tạo chính thức.
