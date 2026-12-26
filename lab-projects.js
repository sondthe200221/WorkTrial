'use strict';
// Standalone briefs. These use the same synthetic extracts as the shifts,
// but their what-if scenarios must not modify a shift or count as submissions.
window.LAB_PROJECTS=[
 {
  id:'mini-da',key:'da',mini:true,table:2,minutes:20,
  title:'Báo cáo hoàn sớm có đánh lừa đội LIVE?',
  brief:'Đội LIVE muốn đánh giá hoàn tiền chỉ ba ngày sau giao để điều chỉnh nội dung kịp phiên sau. Dùng đơn delivered từ orders giao 09–15/11/2026, tính cả hai đầu. Trong refunds, chỉ lấy approved. D3 gồm ngày giao và hai ngày tiếp theo, D7 gồm ngày giao và sáu ngày tiếp theo. Đo số tiền và số đơn bị bỏ sót khi dùng D3 thay D7 cho mỗi kênh.',
  deliverables:[
   'Lập bảng LIVE và SHOP gồm số đơn đã giao, số đơn có hoàn và tiền hoàn lũy kế ở D3, D7. Ghi rõ đơn vị.',
   'Đo phần tiền phát sinh sau D3 theo tỷ lệ trên tổng hoàn D7. Chỉ ra một đơn minh họa, kèm mã yêu cầu và ngày duyệt.',
   'Nhắn trưởng kênh nên dùng D3 làm chỉ báo sớm hay để chốt số. Nêu thời điểm cập nhật tiếp theo.'
  ],
  rubric:[
   'Mỗi đơn xuất hiện đúng một lần trong mẫu. Các đơn không hoàn vẫn được giữ và khoản đang review không được tính.',
   'Phân biệt số đơn phát sinh hoàn lần đầu sau D3 với các lần hoàn thêm. Kiểm tra D7 không ít hơn D3 và xử lý mẫu số bằng 0.',
   'Lời đề nghị nêu rõ hạn chế của một tuần quan sát và cách đính chính nếu bản tin sớm gây hiểu nhầm.'
  ],
  starter:`SELECT o.order_id, o.channel, o.delivered_on, r.refund_id,
       r.decision, r.event_on, r.amount_vnd
FROM orders o LEFT JOIN refunds r ON r.order_id=o.order_id
WHERE o.status='delivered'
ORDER BY o.order_id, r.event_on
LIMIT 15`,
  python:`def solve(rows):
    # refunds: mỗi dòng là một yêu cầu, chưa có ngày giao
    counts = {}
    for row in rows:
        status = row[3]
        counts[status] = counts.get(status, 0) + 1
    return sorted(counts.items())`
 },
 {
  id:'lab-da',key:'da',mini:false,table:1,minutes:75,
  title:'Tách thay đổi cơ cấu kênh khỏi hiệu quả mỗi đơn',
  brief:'Giám đốc bán hàng muốn biết giá trị trung bình mỗi đơn thay đổi do khách chuyển kênh hay do kết quả bên trong từng kênh. So sánh W1 ngày 02–08 và W2 ngày 09–15/11/2026 theo ngày giao, chỉ giữ delivered. Giá trị thuần ở đây bằng tổng unit_vnd × qty trừ discount_vnd của từng dòng rồi trừ hoàn approved từ ngày giao đến hết ngày thứ sáu sau giao. Không trừ phí ví. Dùng cơ cấu số đơn W1 làm trọng số cố định cho phản thực W2.',
  deliverables:[
   'Dựng bốn dòng tuần × kênh. Báo cáo số đơn, tỷ trọng đơn, tiền niêm yết, giảm giá, hoàn D7 và giá trị thuần trên đơn. Đính kèm phép kiểm tra số dòng trước và sau nối.',
   'Trình bày ba mức bình quân toàn cửa hàng bằng đồng trên đơn gồm W1 thực tế, W2 giữ cơ cấu W1 và W2 thực tế. Tách riêng phần do thay đổi trong kênh và phần do dịch chuyển tỷ trọng. Phân bổ phần thứ nhất cho LIVE và SHOP.',
   'Viết bản ghi nhớ tối đa 150 từ về kênh nên điều tra trước. Nêu một cách kiểm tra giả thuyết và dữ liệu còn thiếu để đề xuất ngân sách.'
  ],
  rubric:[
   'Không nhân tiền do nối nhiều dòng hàng với nhiều lần hoàn. Không loại hai khoản khác mã chỉ vì trùng số tiền. Tỷ trọng mỗi tuần cộng thành 100%.',
   'Bình quân có trọng số khớp tổng tiền chia tổng đơn. Hai thành phần cộng đúng thay đổi ròng trước làm tròn. Không thay trọng số giữa chừng.',
   'Tách thay đổi mô tả khỏi quan hệ nhân quả. Không đánh đồng tiền thuần trên đơn với lợi nhuận khi thiếu giá vốn và chi phí thu hút khách.'
  ],
  starter:`SELECT o.channel, o.order_id, o.delivered_on, l.line_no,
       l.sku, l.unit_vnd, l.qty, l.discount_vnd
FROM orders o JOIN lines l ON o.order_id=l.order_id
WHERE o.status='delivered'
ORDER BY o.order_id, l.line_no LIMIT 15`,
  python:`def solve(rows):
    # lines: xem phân bố số dòng mỗi đơn, gồm cả đơn hủy
    sizes = {}
    for row in rows:
        sizes[row[0]] = sizes.get(row[0], 0) + 1
    return [len(rows), len(sizes), max(sizes.values())]`
 },
 {
  id:'mini-de',key:'de',mini:true,table:0,minutes:25,
  title:'Đặt cảnh báo cho sự kiện phát lại',
  brief:'Hệ thống trực đang cảnh báo khi bản tin trùng vượt 6,45% số lần nhận có khóa trong một cửa hàng. Dùng order_cdc từ đầu lịch sử đến trước 07:00 ngày 18/11/2026 giờ Việt Nam. Cách ly order_id trống trước khi tính. Lần đầu của một event_id theo offset_no không phải bản sao. So sánh đánh giá theo cửa hàng với một cảnh báo gộp.',
  deliverables:[
   'Tách số dòng cách ly. Cho từng shop và toàn bộ, tính số lần nhận hợp lệ, số event_id khác nhau, số bản sao và tỷ lệ phát lại.',
   'Chọn một event_id lặp, truy vết các offset_no và kiểm tra khóa đơn, seq, op, tiền ở các lần nhận.',
   'Viết thông báo trực ca gồm phạm vi cảnh báo, điều cần kiểm tra tiếp và lý do chưa thể coi mọi bản sao là doanh thu trùng.'
  ],
  rubric:[
   'Đối soát số dòng có khóa cộng số cách ly với số nhận trước mốc. Không dùng order_id thay event_id.',
   'Tính tỷ lệ gộp theo tổng số lần nhận thay vì trung bình hai tỷ lệ. Quy tắc là lớn hơn 6,45% trước làm tròn.',
   'Phân biệt cùng sự kiện gửi lại với phiên bản mới của một đơn. Nêu cách kiểm tra bảng đích trước khi quy kết ảnh hưởng.'
  ],
  starter:`SELECT shop, event_id, order_id, seq, op, offset_no, arrived_at
FROM order_cdc ORDER BY offset_no DESC LIMIT 12`,
  python:`def solve(rows):
    # order_cdc: kiểm tra phạm vi thời gian của trích xuất thô
    arrivals = [r[8] for r in rows]
    return [len(rows), min(arrivals), max(arrivals)]`
 },
 {
  id:'lab-de',key:'de',mini:false,table:0,minutes:90,
  title:'Thiết kế giờ khóa sổ khi sự kiện đến trễ',
  brief:'Tài chính cần một bản báo cáo sớm và một bản xác nhận. Đánh giá ba mốc nhận trước 07:00, 07:15 và 07:30 ngày 18/11/2026 giờ Việt Nam. Bỏ dòng thiếu order_id vào diện cách ly. Theo (shop, order_id) chọn seq cao nhất rồi offset_no lớn nhất khi cùng seq. UPSERT thay toàn bộ giá trị. DELETE ở phiên bản cuối loại đơn. Dùng sổ control_0730 để đối chiếu lúc 07:30, không coi đó là thông tin đã có lúc 07:00.',
  deliverables:[
   'Dựng 3 ảnh chụp với 12 cặp ngày × cửa hàng mỗi ảnh. Nêu số đơn còn hiệu lực và tổng net_vnd. Cho biết cặp nào thay đổi giữa hai mốc kề nhau và tách số tiền tăng, giảm.',
   'Truy một khóa bị thay đổi về các sự kiện nguồn. Thử nhân đôi luồng và xác nhận từng cặp giữ nguyên. Đối chiếu bản cuối với sổ cả số lượng lẫn tiền.',
   'Đề xuất giờ gửi bản sơ bộ và điều kiện phát hành bản chính thức. Viết quy trình chạy lại, ngăn ghi đè đồng thời, kiểm chứng và quay lui nếu vẫn lệch.'
  ],
  rubric:[
   'Lọc theo arrived_at trước từng mốc, không dùng thời gian của bản tin tương lai. Không lọc DELETE trước khi chọn trạng thái cuối.',
   'Tách được biến động thực giữa các mốc với sai khác còn lại khi đối chiếu sổ. Phép thử phát lại so cả từng cặp và số cặp duy nhất.',
   'Có tiêu chí dừng theo từng cửa hàng, đầu mối nhận cảnh báo và bằng chứng cần xin. Không dùng một ngày quan sát để cam kết lịch đến trễ cố định.'
  ],
  starter:`SELECT order_day, shop, op, COUNT(*) AS receipts
FROM order_cdc
GROUP BY order_day, shop, op
ORDER BY order_day, shop, op`,
  python:`def solve(rows):
    # order_cdc: số lần nhận thô, chưa phải số đơn có hiệu lực
    counts = {}
    for r in rows:
        key = (r[2], r[5])
        counts[key] = counts.get(key, 0) + 1
    return sorted(counts.items())`
 },
 {
  id:'mini-ds',key:'ds',mini:true,table:2,minutes:25,
  title:'Thanh toán thành công có che mất trải nghiệm lỗi?',
  brief:'Hỗ trợ khách hàng muốn biết số người vừa gặp lỗi vừa trả tiền thành công. Dùng toàn bộ uid trong allocation làm mẫu số từng arm. Ở payment_log, chỉ đọc bản tin đã nhận đến phút 24.480, gộp bản gửi lại theo event_id. Giữ sự kiện có 0 ≤ event_min − start_min < 2.880. Lỗi là technical_error, thành công là paid. Hai trạng thái có thể xảy ra theo bất kỳ thứ tự nào.',
  deliverables:[
   'Lập bảng theo arm gồm bốn nhóm loại trừ nhau theo hai cờ có lỗi và có trả tiền. Tính cả người không có bản tin.',
   'Tính tỷ lệ người có lỗi sẽ bị bỏ qua nếu đội hỗ trợ chỉ xem những người chưa trả được. Ghi rõ mẫu số từng nhánh.',
   'Nêu một trường hợp cụ thể và đề xuất thay đổi cách theo dõi. Giải thích vì sao đồng thời có hai cờ chưa đủ để kết luận đã phục hồi sau lỗi.'
  ],
  rubric:[
   'Bốn ô cộng thành số người được phân nhóm. Không đếm declined là lỗi kỹ thuật, không đếm số lần thử thay số uid.',
   'Tỷ lệ bỏ sót dùng mẫu số là người có lỗi trong cùng nhánh. Kiểm tra ngày biên theo event_min, không dùng loaded_min làm thời điểm thanh toán.',
   'Nêu thứ tự sự kiện cần kiểm tra trước khi kết luận hành vi thử lại. Không suy ra nguyên nhân từ một ví dụ.'
  ],
  starter:`SELECT p.uid, p.event_id, a.arm, a.start_min,
       p.outcome, p.event_min, p.loaded_min
FROM payment_log p JOIN allocation a ON p.uid=a.uid
ORDER BY p.uid, p.event_min LIMIT 15`,
  python:`def solve(rows):
    # payment_log: một bản tin chưa chắc là một lần thử mới
    return [len(rows), len(set(r[0] for r in rows)),
            len(set(r[1] for r in rows))]`
 },
 {
  id:'lab-ds',key:'ds',mini:false,table:0,minutes:85,
  title:'Điều tra biến động sau khi khóa kết quả A/B',
  brief:'Cuộc họp ở phút 20.000 đã xem một biểu đồ tạm. Kết quả chính thức khóa ở phút 24.480. Hãy tái dựng hai lần đọc để điều tra chênh lệch, không dùng lần đọc tạm để ra quyết định thống kê. Tại mỗi mốc t chỉ nhận người có start_min ≤ t và bản tin có loaded_min ≤ t. Gộp theo event_id, dùng paid với 0 ≤ event_min − start_min < 2.880. Một người chỉ chuyển đổi tối đa một lần. Mọi mốc cùng đơn vị phút UTC.',
  deliverables:[
   'So sánh tỷ lệ thanh toán A và B tại mỗi mốc theo hai mẫu gồm toàn bộ người đã vào thử nghiệm và riêng người đã đủ 48 giờ. Ghi tử số, mẫu số và B trừ A theo điểm phần trăm.',
   'Cố định tập người đã đủ 48 giờ ở phút 20.000 rồi tái đo ở phút 24.480. Truy các bản tin đến muộn nếu có. Tách tác động lên số người chuyển đổi khỏi số bản tin bổ sung.',
   'Viết ghi chú đính chính cho quản lý sản phẩm. Chỉ ra mẫu phù hợp với kết quả cuối, rủi ro của việc đọc sớm và cách ngăn nhầm biểu đồ tạm với số chốt.'
  ],
  rubric:[
   'Không dùng dữ liệu đến sau mốc khi tái lập báo cáo. Người chưa thử thanh toán vẫn nằm trong mẫu tương ứng. Kiểm tra tuổi quan sát bằng start_min + 2.880 ≤ t.',
   'Khi giữ cố định tập người dùng, mẫu số mỗi nhánh phải giữ nguyên. Đối chiếu trên uid, tránh quy toàn bộ biến động cho trễ nạp dữ liệu.',
   'Phân biệt mô tả hồi cứu với kiểm định đã định trước. Không đề nghị dừng sớm hoặc phát hành chỉ từ một tỷ lệ tạm.'
  ],
  starter:`SELECT arm, os, MIN(start_min) AS first_start,
       MAX(start_min) AS last_start, COUNT(*) AS assigned
FROM allocation GROUP BY arm, os ORDER BY arm, os`,
  python:`def solve(rows):
    # allocation: kiểm tra miền thời gian, chưa lọc điều kiện đủ 48 giờ
    starts = sorted(r[3] for r in rows)
    return [len(starts), starts[0], starts[-1]]`
 }
];
