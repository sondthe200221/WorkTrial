# WorkTrial AI · Sinh viên có biết hỏi gì trước khi lọc đơn?

**Quyết định đề xuất** — Thử với sinh viên sắp ứng tuyển thực tập phân tích dữ liệu, đã biết lọc bảng tính. Chỉ mở rộng nếu người học ra quyết định tốt hơn ở một bài mới và chủ động quay lại luyện tập. Hiện có căn cứ về yêu cầu công việc. Nhu cầu sử dụng lặp lại, hiệu quả học và mức khác biệt 30% đều cần đo.

## 1. Người học đang mắc ở đâu?

Giả sử quản lý nhắn “Lấy giúp anh danh sách đơn trễ để gọi hôm nay”. Một bạn lọc đúng mọi đơn quá hạn. Nhưng vận hành tính trễ theo mốc nào? Chăm sóc khách hàng đã gọi những đơn nào? Nếu mục tiêu là tránh gọi trùng, một bảng tính đúng phép lọc vẫn có thể tạo ra danh sách sai.

Trong bài tập, sinh viên có thể hỏi ba vai, chọn mã đơn, xem mình đã đưa nhầm hoặc bỏ sót đơn nào rồi thử lại. **Giá trị cần chứng minh** là lần sau, khi gặp yêu cầu mơ hồ khác, sinh viên tự phát hiện điều kiện còn thiếu trước khi giao kết quả. Ví dụ trên minh họa cơ chế học, chưa phải một tình huống đã xác nhận tại doanh nghiệp.

| Căn cứ | Hàm ý thiết kế | Giới hạn suy luận |
| --- | --- | --- |
| [BUV và Decision Lab, Vietnam Employability Report 2026](https://buv.edu.vn/en/news-and-events/news/buv-launches-vietnam-employability-report-2026-to-help-graduates-prepare-for-a-changing-workplace) khảo sát 375 doanh nghiệp. Chênh lệch so với kỳ vọng của nhà tuyển dụng là 23 điểm phần trăm về giải quyết vấn đề và 12 điểm về giao tiếp. | Cho người học phối hợp với nhiều vai rồi giao một kết quả cụ thể. | Chênh lệch kỳ vọng không cho biết tỷ lệ sinh viên lọc sai đơn. |
| [Tin tuyển thực tập sinh Data Analyst của Sapo năm 2026](https://tuyendung.sapo.vn/co-hoi-viec-lam/sapo-internship-2026-thuc-tap-sinh-data-analyst-fulltime-a3824.html) yêu cầu phối hợp giữa các bộ phận để hiểu yêu cầu, đưa kết quả phân tích và đề xuất giải pháp. | Luyện hỏi lại và bàn giao danh sách có thể kiểm tra. | Một mô tả công việc chưa đại diện cho toàn ngành. Sapo chưa xác nhận kịch bản này. |

**Kiểm tra giả thuyết trước khi đầu tư thêm.** Mời 6 sinh viên từ 18 tuổi, độc lập với mẫu thử sau. Hỏi về lần gần nhất phải làm lại một bảng vì hiểu sai yêu cầu, cách phát hiện và thời gian sửa. Sau đó đưa bài ngắn, cho phép hỏi người giao việc nhưng chưa gợi ý cần hỏi gì. Đưa đầy đủ điều kiện ở lượt hai. Nếu ít hơn 3/6 người sai do bỏ qua điều kiện rồi sửa được sau khi biết điều kiện, hãy xem lại giả thuyết. Nếu họ vẫn sai khi đề đã rõ, có thể họ cần luyện kỹ năng bảng tính trước. Mốc này phục vụ quyết định thử nghiệm, không ước lượng tỷ lệ trong dân số.

## 2. Cơ chế học nào đáng thử?

- [Chernikova và cộng sự, 2020](https://epub.ub.uni-muenchen.de/84298/1/0034654320933544.pdf#page=1) tổng hợp 145 nghiên cứu về mô phỏng trong đại học. Người ít kinh nghiệm hưởng lợi từ ví dụ, người có nền tảng hưởng lợi từ việc tự phân tích sau bài. Có thể minh họa một đơn mẫu cho người mới rồi yêu cầu người đã có kinh nghiệm giải thích vì sao thay đổi bộ lọc.
- [Báo cáo kỹ thuật của UC Berkeley, 2025](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-52.html) so sánh 120 người học khai thác yêu cầu qua phỏng vấn mô phỏng hoặc đọc hội thoại có sẵn. Cả hai cách đều cho phép làm ra thiết kế hợp lý trong thời gian tương đương. Đa số thích phỏng vấn hơn, đôi khi mô hình trả lời mâu thuẫn. Vì vậy nên khóa dữ kiện theo vai và dùng cùng quy tắc chấm dù người học chọn hỏi bằng cách nào.
- [Nghiên cứu về phản hồi qua hệ quả của hành động](https://www.tandfonline.com/doi/abs/10.1080/02602938.2024.2430596) đã mô tả cơ chế học qua quan sát kết quả quyết định. WorkTrial cần kiểm chứng cách áp dụng cụ thể, chẳng hạn nối một đơn bị chọn nhầm với điều kiện “đã liên hệ”. Chỉ số đếm được trong bài là số đơn có nguy cơ bị gọi trùng. Tổn thất tiền và sự hài lòng thực tế đều nằm ngoài phạm vi đo.

## 3. Đối thủ và phép kiểm tra tính mới

Đối chiếu tài liệu công khai của nhà cung cấp và dự án nguồn mở. Đây là rà soát ban đầu, chưa thử hết tính năng sau đăng nhập hoặc trả phí.

| Mã | Năm việc người học cần làm trong phạm vi đề xuất |
| --- | --- |
| A | Nhận một yêu cầu nghiệp vụ còn thiếu điều kiện. |
| B | Hỏi đúng vai để tìm ra dữ kiện chưa hiện trong đề. |
| C | Nộp chính tập mã cần xử lý trên bảng dữ liệu. |
| D | Truy ngược các mã thừa và thiếu đến điều kiện nghiệp vụ và hệ quả. |
| E | Sửa quyết định rồi so sánh hệ quả hai lần trên cùng bộ dữ liệu. |

**Có** nghĩa là nguồn mô tả trực tiếp. **Gần** nghĩa là đã có thao tác liên quan nhưng chưa xác nhận toàn bộ. **?** nghĩa là chưa đủ thông tin. Mỗi hàng chỉ xét phần được dẫn nguồn.

| Giải pháp | A | B | C | D | E | Phần đã có trên thị trường |
| --- | --- | --- | --- | --- | --- | --- |
| [JobLens](https://www.joblens.info/ve-joblens) · Việt Nam | ? | ? | ? | Gần | ? | Có [vai vận hành sàn, xử lý đơn](https://www.joblens.info/) và phản hồi AI theo quyết định của người học. |
| [DataSimHQ](https://datasimhq.com/) | Gần | ? | Gần | Gần | Gần | Giao việc từ phía nghiệp vụ, phân tích dữ liệu, góp ý chi tiết và cho nộp lại. |
| [DataProSim](https://dataprosim.com/) | Có | ? | Gần | ? | ? | Quản lý giao yêu cầu chưa rõ qua Slack giả lập, có bài SQL và Excel. |
| [Client Simulator của Millennial Business Academy](https://www.millennialbusinessacademy.net/free-resources/client-simulator) | Có | Gần | ? | ? | ? | Bài miễn phí cho chọn câu hỏi để làm rõ quyết định nhập hàng của chủ quán. |
| [Bank Client Discovery Simulator](https://github.com/m0d9/bank-discovery-simulator) · mã nguồn mở | Gần | Có | ? | Gần | ? | Hỏi khách hàng để khám phá nhu cầu ẩn. Phản hồi dựa trên thông tin đã hỏi được. |

**Điểm đáng bảo vệ nhất là D và E.** Khi một mã được loại sau lần hỏi thứ hai, người học cần thấy chính xác điều kiện nào khiến nó bị loại, đồng thời biết thay đổi ấy có gây bỏ sót mã khác hay không. Phải chứng minh được cả truy vết từng mã và so sánh hai quyết định. Việc có tiếng Việt, ba nhân vật, AI nhập vai hay nút làm lại riêng lẻ đều là căn cứ yếu.

**Cách xét mốc 30% của tiêu chí 3.2.** Khóa danh sách A–E trước khi kiểm tra. Hai người thử độc lập trên cùng yêu cầu nghiệp vụ hoặc bài tương đương, ghi phiên bản, gói truy cập, thao tác và kết quả được phép lưu. Chỉ tính một khác biệt khi WorkTrial làm được trọn việc và có bằng chứng đối chứng về giới hạn của sản phẩm kia. Nếu bị chặn truy cập, giữ dấu hỏi. Với mẫu số 5, tối thiểu 2 việc khác biệt tương ứng 40% theo quy ước nội bộ. Đối chiếu từng sản phẩm, báo cáo mức thấp nhất và phần chưa rõ. Không cộng ô “?” hoặc “Gần” vào tử số. **Hiện chưa đủ cơ sở tuyên bố đạt mốc.** Cách đếm này cần được giải trình với ban giám khảo.

## 4. Tiếp cận người học mà đội tự thực hiện được

[VECOM, Báo cáo Đào tạo Thương mại điện tử 2025](https://vecom.vn/bao-cao-dao-tao-thuong-mai-dien-tu-viet-nam-2025-hon-58-truong-dao-tao-nganh-tmdt-tuyen-sinh-tren-9-000-sinh-vien-moi-nam) ghi nhận 4.987 sinh viên tuyển sinh năm 2025–2026 ở 25 trường và ước tính hơn 9.000 cho 58 trường. Đây chỉ là quy mô một khóa liên quan. Số người sắp thực tập phân tích dữ liệu và sẵn lòng trả tiền vẫn chưa biết. [Cuộc thi khoa học dữ liệu tại ĐH Nguyễn Tất Thành năm 2025](https://cntt.ntt.edu.vn/tin-tuc/chung-ket-cuoc-thi-khoa-hoc-du-lieu-khoa-cong-nghe-thong-tin-nam-2025-san-choi-sang-tao-tri-tue-va-khoi-nguon-doi-moi/) thu hút hơn 40 đội, gần 200 sinh viên, gợi ý kênh tiếp cận qua cộng đồng tự học và thi sinh viên.

- **Thử đầu tiên.** Mời trực tiếp bạn học và thành viên các nhóm tự học Excel, SQL, thương mại điện tử ở nơi cho phép đăng tuyển. Giả định 3 nhóm có 20 người phù hợp mỗi nhóm sau loại trùng, 60% bắt đầu và 2/3 số đó hoàn thành buổi đầu, dự kiến 24 người. Đây là kế hoạch tuyển, chưa có số liệu sử dụng.
- **Thử nhu cầu lặp lại.** Cho dùng miễn phí một nhiệm vụ và mở thêm nhiệm vụ tự chọn sau đợt đo. Đếm người tự làm xong bài khác trong bảy ngày tiếp theo, tách khỏi bài bắt buộc để đánh giá. Chỉ cân nhắc bán gói luyện theo vị trí nếu có hành vi quay lại và nhu cầu mua đã kiểm chứng. Tính chi phí mô hình, biên soạn và kiểm thử trên mỗi bài hoàn thành.
- **Dữ liệu tối thiểu.** Tự biên soạn quy tắc và bảng đơn hư cấu. Hai thành viên lập đáp án độc lập rồi giải quyết từng bất đồng. Đề nghị người thử đồng ý trước khi ghi số liệu. Ghép hai lượt bằng mã ngẫu nhiên do người thử giữ, chỉ lưu nhóm, mã bài, số liệu quyết định, thời gian và loại điều kiện đã hỏi. Không cần tài khoản doanh nghiệp, đơn hàng thật, danh tính hay nguyên văn hội thoại. Ấn định ngày xóa dữ liệu từng lượt, chẳng hạn 30 ngày sau tổng kết. Liên kết đối thủ chỉ phục vụ đối chiếu, không đưa nội dung hoặc mã của họ vào bài tập.

## 5. Phép thử quyết định có nên làm tiếp

**Câu hỏi chính.** Sau một tuần, người học nhận phản hồi theo từng hậu quả có xử lý tốt hơn một nhiệm vụ mới so với người chỉ được báo kết quả đúng hoặc sai? Đây là thiết kế thử nghiệm đề xuất, chưa phải kết quả đánh giá bản demo.

1. **Đầu vào.** Chọn khoảng 24 người từ 18 tuổi đã biết lọc bảng. Cho làm bài đầu vào không gợi ý trong 10 phút. Ghép cặp theo điểm, bốc thăm một người mỗi cặp vào mỗi nhóm. Chuẩn bị hai đề tương đương, đổi chéo thứ tự trong cả hai nhóm để giảm ảnh hưởng độ khó.
2. **Luyện tập.** Cùng 15 phút, một nhiệm vụ, các vai, dữ kiện và hai lần nộp. Nhóm A biết đúng hoặc sai sau lần đầu. Nhóm B còn biết từng mã thừa, thiếu, nguyên nhân và hệ quả, rồi thấy thay đổi sau khi sửa. Giữ nguyên các hỗ trợ khác. Phép thử này đánh giá cả gói phản hồi.
3. **Đo sau 7 ngày.** Dùng đề còn lại, 10 phút, một lần nộp, không trợ giảng. Đổi mã, dữ liệu, mục tiêu và ngoại lệ, chẳng hạn từ tránh gọi trùng sang chọn đơn cần chuyển bộ phận vận hành. Cả hai nhóm đều có thể hỏi các vai theo cùng kịch bản chuẩn. Chưa hiện đáp án đến khi khóa kết quả. Đây là chuyển giao trong cùng lĩnh vực, chưa chứng minh năng lực làm việc ở doanh nghiệp.
4. **Chấm độc lập.** Đáp án cố định trước thử nghiệm. Với mỗi người, gọi TP là số mã chọn đúng, FP là mã chọn thừa, FN là mã bỏ sót. Tính F1 = 2TP / (2TP + FP + FN). Nếu cả hai tập rỗng, quy ước F1 = 1. Chỉ số chính là chênh lệch giữa hai nhóm về mức tăng F1 từ đầu vào đến ngày 7. Báo thêm FP, FN, tỷ lệ tự hỏi đúng điều kiện và thời gian. Không gộp mọi dòng đơn thành các người học độc lập.
5. **Quyết định.** Đặt trước mức đáng để thử lớn hơn là nhóm B tăng hơn nhóm A ít nhất 0,10 điểm F1 trên thang 0–1, đồng thời số đơn bỏ sót trung bình ở bài mới không cao hơn. Báo số người bỏ cuộc mỗi nhóm, điểm từng cặp và khoảng bất định 95% qua lấy mẫu lại theo cặp. Nếu nhiều cặp thiếu lượt sau hoặc khoảng quá rộng, tuyển thêm trước khi kết luận. Với khoảng 12 cặp, đây chỉ là tín hiệu để quyết định đầu tư.

**Kiểm tra riêng giá trị AI.** So bộ nhận biết ý định bằng từ khóa với mô hình trên cùng 60 câu hỏi tiếng Việt chưa dùng khi chỉnh hệ thống, gồm cách nói tắt, phủ định, sai vai và câu ngoài đề. Hai người gán nhãn độc lập cho ý định và dữ kiện được phép trả. Đo F1 trung bình theo từng lớp ý định, số lần lộ dữ kiện sai vai, số lần trả lời trái kịch bản, độ trễ và chi phí. Khi chưa chứng minh cải thiện hoặc còn lộ đáp án, giữ chế độ câu hỏi có sẵn. Kết quả kiểm thử phần mềm và đánh giá học tập cần được báo cáo riêng.
