'use strict';
// Mỗi bài độc lập, dùng cùng tập dữ liệu với dự án tương ứng.
window.DRILLS = [
{
 id:'da-1',key:'da',level:1,title:'Lô hàng đã giao của tuần khuyến mãi',skill:'GROUP BY',minutes:6,stage:0,
 brief:'Kho cần số đơn đã giao thành công trong tuần 09–15/11/2026, kể cả hai ngày biên. Dùng ngày giao, chỉ lấy trạng thái delivered. Trả mỗi kênh có phát sinh một dòng gồm kênh và số đơn, xếp kênh tăng dần.',
 columns:['channel','delivered_orders'],
 hints:['Bảng orders có một dòng cho mỗi đơn.','Lọc delivered_on theo định dạng YYYY-MM-DD trước khi nhóm theo channel.'],
 sql:`SELECT channel, COUNT(*) AS delivered_orders
FROM orders
WHERE status = 'delivered'
  AND delivered_on BETWEEN '2026-11-09' AND '2026-11-15'
GROUP BY channel
ORDER BY channel`,
 why:'Ngày tạo và ngày giao thuộc hai quy trình khác nhau. Dùng ngày tạo có thể khiến bộ phận kho bị quy thiếu đơn đã giao trong tuần.'
},
{
 id:'de-1',key:'de',level:1,title:'Đếm dòng thiếu khóa trước giờ chốt',skill:'NULL',minutes:6,stage:0,
 brief:'Trước 07:00:00 ngày 18/11/2026 (loại đúng mốc), mỗi cửa hàng nhận bao nhiêu dòng CDC và bao nhiêu dòng có order_id NULL? Tính theo lượt nhận, kể cả phát lại. Trả đủ cửa hàng có lượt nhận, kể cả nếu không thiếu khóa. Xếp shop tăng dần.',
 columns:['shop','received','missing_id'],
 hints:['Không lọc bỏ các dòng có khóa hợp lệ.','COUNT(order_id) bỏ qua NULL. So với COUNT(*) để tìm phần thiếu.'],
 sql:`SELECT shop, COUNT(*) AS received, COUNT(*) - COUNT(order_id) AS missing_id
FROM order_cdc
WHERE arrived_at < '2026-11-18 07:00:00'
GROUP BY shop
ORDER BY shop`,
 why:'Lọc NULL ngay ở WHERE làm mất mẫu số, còn nhóm cửa hàng không có lỗi sẽ biến mất khỏi báo cáo giao ca.'
},
{
 id:'ds-1',key:'ds',level:1,title:'Kiểm tra phân bổ trước khi đọc log',skill:'GROUP BY',minutes:5,stage:0,
 brief:'Dùng toàn bộ sổ phân nhóm máy chủ allocation. Với từng cặp hệ điều hành và nhánh thử nghiệm có phát sinh, đếm số người được phân. Trả os, arm và số người. Xếp os rồi arm tăng dần.',
 columns:['os','arm','assigned'],
 hints:['Chưa cần dùng tín hiệu hiển thị trên điện thoại.','Một uid chỉ xuất hiện một lần trong allocation. Nhóm theo cả hai chiều.'],
 sql:`SELECT os, arm, COUNT(*) AS assigned
FROM allocation
GROUP BY os, arm
ORDER BY os, arm`,
 why:'Dùng tập người đã mở màn hình để kiểm tra phân bổ khiến lỗi ghi log trông giống lỗi chia nhóm. Cần kiểm tra nguồn độc lập trước.'
},
{
 id:'da-2',key:'da',level:1,title:'Đơn nhận trước tuần nhưng giao trong tuần',skill:'CASE',minutes:8,stage:0,
 brief:'Với từng ngày có đơn delivered trong tuần 09–15/11/2026, trả ngày giao, số đơn giao thành công và trong đó có bao nhiêu đơn tạo trước 09/11. Giữ cả ngày có đơn giao nhưng không có đơn tồn từ tuần trước. Xếp ngày giao tăng dần.',
 columns:['delivered_on','delivered_orders','carried_in'],
 hints:['Không giới hạn tuần theo placed_on.','Dùng CASE để chỉ đánh dấu phần tạo trước 09/11 trong từng nhóm ngày giao.'],
 sql:`SELECT delivered_on, COUNT(*) AS delivered_orders,
       SUM(CASE WHEN placed_on < '2026-11-09' THEN 1 ELSE 0 END) AS carried_in
FROM orders
WHERE status = 'delivered'
  AND delivered_on BETWEEN '2026-11-09' AND '2026-11-15'
GROUP BY delivered_on
ORDER BY delivered_on`,
 why:'Đội vận hành không thể coi toàn bộ đơn giao trong tuần là nhu cầu mới phát sinh trong tuần. Nhầm hai nhóm sẽ làm lệch kế hoạch nhân sự.'
},
{
 id:'da-3',key:'da',level:2,title:'Đánh giá chi phí voucher theo kênh',skill:'JOIN',minutes:12,stage:0,
 brief:'Với đơn delivered giao từ 09 đến hết 15/11/2026 có ít nhất một dòng sản phẩm, trả theo từng kênh số đơn duy nhất, tổng giảm giá cửa hàng và doanh số sau giảm trước hoàn (đồng). Giá niêm yết tính theo từng sản phẩm. discount_vnd là giảm cho cả dòng. Xếp doanh số từ cao xuống thấp, nếu bằng nhau xếp channel tăng dần.',
 columns:['channel','orders_n','discount_vnd','sales_vnd'],
 hints:['Một đơn có thể chứa nhiều dòng nên đếm mã đơn duy nhất.','Với mỗi dòng, nhân unit_vnd với qty rồi mới trừ discount_vnd.'],
 sql:`SELECT o.channel, COUNT(DISTINCT o.order_id) AS orders_n,
       SUM(l.discount_vnd) AS discount_vnd,
       SUM(l.unit_vnd*l.qty - l.discount_vnd) AS sales_vnd
FROM orders o JOIN lines l USING (order_id)
WHERE o.status='delivered'
  AND o.delivered_on BETWEEN '2026-11-09' AND '2026-11-15'
GROUP BY o.channel
ORDER BY sales_vnd DESC, o.channel`,
 why:'Nhân giảm giá với số lượng lần nữa sẽ đẩy cao chi phí khuyến mãi và làm sai căn cứ chọn kênh.'
},
{
 id:'da-4',key:'da',level:2,title:'Kiểm tra khóa ghép bị thiếu',skill:'HAVING',minutes:12,stage:0,
 brief:'Trước khi nhập tệp lines, tìm các cặp (order_id, sku) xuất hiện nhiều hơn một lần trên toàn bộ tệp, gồm cả đơn hủy. Với mỗi SKU có cặp lặp, trả mã SKU, số đơn có SKU lặp và số dòng bị mất nếu chỉ giữ một dòng cho mỗi cặp. Xếp số dòng mất giảm dần rồi SKU tăng dần.',
 columns:['sku','affected_orders','lost_lines'],
 hints:['Đếm theo cả order_id và sku trước.','Một cặp có n dòng sẽ mất n − 1 dòng. Cộng theo SKU sau khi giữ những cặp có n lớn hơn 1.'],
 sql:`WITH repeated AS (
  SELECT order_id, sku, COUNT(*) AS n
  FROM lines GROUP BY order_id, sku HAVING COUNT(*) > 1
)
SELECT sku, COUNT(*) AS affected_orders, SUM(n-1) AS lost_lines
FROM repeated GROUP BY sku
ORDER BY lost_lines DESC, sku`,
 why:'Dùng mã sản phẩm thay cho line_no khi nhập dữ liệu có thể làm biến mất lượt mua hợp lệ. Việc đếm dòng có nguy cơ mất giúp quyết định có phải nhập lại tệp hay không.'
},
{
 id:'da-5',key:'da',level:2,title:'Ba SKU bán tốt nhất mỗi kênh',skill:'ROW_NUMBER',minutes:15,stage:1,
 brief:'Từ đơn delivered giao 09–15/11/2026, lấy tối đa ba SKU có doanh số sau ưu đãi trước hoàn cao nhất ở từng kênh. Tiền dòng bằng đơn giá nhân số lượng trừ giảm giá cả dòng. Nếu bằng tiền, ưu tiên SKU nhỏ hơn theo thứ tự chuỗi. Trả kênh, hạng bắt đầu từ 1, SKU, số tiền. Xếp channel rồi hạng tăng dần.',
 columns:['channel','position','sku','sales_vnd'],
 hints:['Gộp doanh số về từng cặp channel, sku.','Dùng ROW_NUMBER() OVER (PARTITION BY channel ORDER BY ...). Lọc hạng ở truy vấn ngoài.'],
 sql:`WITH sold AS (
  SELECT channel, sku, SUM(unit_vnd*qty-discount_vnd) AS sales_vnd
  FROM orders JOIN lines USING (order_id)
  WHERE status='delivered' AND delivered_on BETWEEN '2026-11-09' AND '2026-11-15'
  GROUP BY channel, sku
), ranked AS (
  SELECT channel, ROW_NUMBER() OVER(
    PARTITION BY channel ORDER BY sales_vnd DESC, sku
  ) AS position, sku, sales_vnd
  FROM sold
)
SELECT channel, position, sku, sales_vnd
FROM ranked WHERE position<=3 ORDER BY channel, position`,
 why:'LIMIT trên cả hai kênh có thể loại hết sản phẩm của một kênh. Việc phân hạng này cũng chưa đủ để chọn SKU có lợi nhuận cao nhất.'
},
{
 id:'da-6',key:'da',level:2,title:'Tách hoàn nhiều đợt trong bảy ngày',skill:'LEFT JOIN',minutes:16,stage:1,
 brief:'Với đơn delivered giao 09–15/11/2026, theo từng kênh hãy đếm đơn không có hoàn hợp lệ, đơn có ít nhất hai khoản hoàn hợp lệ và tổng tiền mọi khoản hoàn hợp lệ, gồm cả đơn chỉ hoàn một lần. Hợp lệ là approved trong khoảng từ ngày giao đến trước ngày giao cộng 7 ngày. Mỗi refund_id là một khoản riêng. Tiền không phát sinh tính 0. Xếp kênh tăng dần.',
 columns:['channel','no_refund','multi_refund','refund_vnd'],
 hints:['Giữ lại đơn không có bản ghi hoàn bằng cách đặt điều kiện lên refunds trong ON.','Gộp về đơn rồi về kênh. COUNT(refund_id) khác COUNT(*) khi không có bản ghi đối ứng.'],
 sql:`WITH per_order AS (
  SELECT o.order_id, o.channel, COUNT(r.refund_id) AS n,
         COALESCE(SUM(r.amount_vnd),0) AS refunded
  FROM orders o LEFT JOIN refunds r
    ON r.order_id=o.order_id AND r.decision='approved'
   AND r.event_on>=o.delivered_on AND r.event_on<DATE(o.delivered_on,'+7 days')
  WHERE o.status='delivered' AND o.delivered_on BETWEEN '2026-11-09' AND '2026-11-15'
  GROUP BY o.order_id, o.channel
)
SELECT channel, SUM(n=0) AS no_refund, SUM(n>=2) AS multi_refund,
       SUM(refunded) AS refund_vnd
FROM per_order GROUP BY channel ORDER BY channel`,
 why:'Hai lần hoàn cùng số tiền có thể thuộc hai kiện hàng. SUM(DISTINCT amount_vnd) sẽ bỏ sót một khoản hoàn khiến doanh số báo cáo cao hơn thực tế.'
},
{
 id:'da-7',key:'da',level:3,title:'Ngày nào kéo tụt doanh số LIVE?',skill:'CTE',minutes:24,stage:1,
 brief:'Đối chiếu từng ngày 09–15/11/2026 của LIVE với đúng 7 ngày trước đó. Chỉ so cặp ngày đều có đơn delivered và dòng sản phẩm. Doanh số theo ngày giao bằng tiền hàng sau giảm (đơn giá × số lượng − giảm giá dòng) trừ mọi khoản approved từ ngày giao đến hết ngày thứ 6 sau giao. Trả ngày tuần sau, doanh số tuần trước, tuần sau và mức thay đổi có dấu (sau trừ trước). Chỉ lấy ngày giảm, xếp mức thay đổi tăng dần rồi ngày tăng dần.',
 columns:['delivered_on','prior_vnd','current_vnd','change_vnd'],
 hints:['Gộp tiền hàng về đơn trước khi nối với nhiều lần hoàn. Đơn không hoàn vẫn tạo doanh thu.','Tạo doanh số theo ngày rồi tự nối bằng DATE(..., \'-7 days\'). LAG bảy dòng sẽ sai khi thiếu ngày.'],
 sql:`WITH sales AS (
  SELECT order_id, SUM(unit_vnd*qty-discount_vnd) AS vnd
  FROM lines GROUP BY order_id
), net AS (
  SELECT o.order_id, o.delivered_on, s.vnd-COALESCE(SUM(r.amount_vnd),0) AS vnd
  FROM orders o JOIN sales s USING(order_id)
  LEFT JOIN refunds r ON o.order_id=r.order_id AND r.decision='approved'
    AND r.event_on>=o.delivered_on AND r.event_on<DATE(o.delivered_on,'+7 days')
  WHERE o.status='delivered' AND o.channel='LIVE'
    AND o.delivered_on BETWEEN '2026-11-02' AND '2026-11-15'
  GROUP BY o.order_id, o.delivered_on, s.vnd
), daily AS (
  SELECT delivered_on, SUM(vnd) AS vnd FROM net GROUP BY delivered_on
)
SELECT c.delivered_on, p.vnd AS prior_vnd, c.vnd AS current_vnd,
       c.vnd-p.vnd AS change_vnd
FROM daily c JOIN daily p ON p.delivered_on=DATE(c.delivered_on,'-7 days')
WHERE c.delivered_on BETWEEN '2026-11-09' AND '2026-11-15' AND c.vnd<p.vnd
ORDER BY change_vnd, c.delivered_on`,
 why:'Đối chiếu cùng thứ trong tuần giúp chọn ngày cần điều tra đầu tiên. Chênh lệch theo ngày chưa chứng minh phiên phát trực tiếp là nguyên nhân.'
},
{
 id:'da-8',key:'da',level:3,title:'Tìm phí ghi sai dù tổng vẫn khớp',skill:'Đối soát',minutes:20,stage:2,
 brief:'Từ đơn delivered giao 09–15/11/2026 có dòng hàng và có ít nhất một bút toán ví đã ghi (posted_on khác NULL), kiểm tra riêng phí sàn. Phí kỳ vọng là âm 8% tổng tiền sau giảm trước hoàn (từng dòng lấy đơn giá × số lượng − giảm dòng), làm tròn đến đồng một lần trên đơn. Phí thực là tổng signed_vnd các dòng commission đã ghi, thiếu phí tính 0. Trả tối đa 20 đơn có lệch khác 0, gồm mã đơn, phí kỳ vọng, phí thực và thực trừ kỳ vọng. Ưu tiên trị tuyệt đối lệch giảm dần, rồi order_id tăng dần.',
 columns:['order_id','expected_fee','actual_fee','gap_vnd'],
 hints:['Tính tiền hàng và bút toán ở hai phép tổng hợp độc lập theo đơn. Không giới hạn posted_on trong tuần giao.','Phân biệt đơn chưa ghi ví với đơn đã ghi ví nhưng thiếu phí. Không loại giao dịch âm.'],
 sql:`WITH expected AS (
  SELECT order_id, ROUND(-0.08*SUM(unit_vnd*qty-discount_vnd),0) AS expected_fee
  FROM orders JOIN lines USING(order_id)
  WHERE status='delivered' AND delivered_on BETWEEN '2026-11-09' AND '2026-11-15'
  GROUP BY order_id
), actual AS (
  SELECT order_id, SUM(CASE WHEN kind='commission' THEN signed_vnd ELSE 0 END) AS actual_fee
  FROM wallet WHERE posted_on IS NOT NULL GROUP BY order_id
)
SELECT order_id, expected_fee, actual_fee, actual_fee-expected_fee AS gap_vnd
FROM expected JOIN actual USING(order_id)
WHERE actual_fee<>expected_fee
ORDER BY ABS(actual_fee-expected_fee) DESC, order_id LIMIT 20`,
 why:'Phí ghi thừa và thiếu có thể triệt tiêu nhau trong tổng. Kế toán cần dấu và mã đơn để quyết định phạm vi tạm giữ, tránh treo cả lô.'
},
{
 id:'de-2',key:'de',level:1,title:'Đo chi phí phát lại sự kiện',skill:'DISTINCT',minutes:8,stage:0,
 brief:'Trong order_cdc trước 07:00 ngày 18/11/2026 (loại mốc), bỏ order_id NULL và event_id NULL. Theo từng shop có dữ liệu hợp lệ, trả số event_id khác nhau và tổng số lượt nhận dư sau lượt đầu tiên của mỗi event_id. Xếp shop tăng dần.',
 columns:['shop','events','extra_rows'],
 hints:['Khóa của một sự kiện khác với khóa của đơn hàng.','Một sự kiện được nhận 4 lần làm dư 3 lượt. So sánh COUNT(*) và COUNT(DISTINCT event_id).'],
 sql:`SELECT shop, COUNT(DISTINCT event_id) AS events,
       COUNT(*)-COUNT(DISTINCT event_id) AS extra_rows
FROM order_cdc
WHERE order_id IS NOT NULL AND event_id IS NOT NULL
  AND arrived_at<'2026-11-18 07:00:00'
GROUP BY shop ORDER BY shop`,
 why:'Đếm nhóm trùng khiến ba lượt dư trông như một. Dùng order_id lại gộp cả các lần cập nhật hợp lệ và làm đội chi phí dự kiến.'
},
{
 id:'de-3',key:'de',level:2,title:'Kiểm tra khóa đơn xuyên cửa hàng',skill:'HAVING',minutes:10,stage:0,
 brief:'Trước 07:00 ngày 18/11/2026 (loại mốc), xét mọi thao tác có order_id khác NULL. Với từng order_day có xung đột, đếm số order_id xuất hiện ở ít nhất hai cửa hàng trong cùng ngày. Mỗi mã tính một lần mỗi ngày. Xếp ngày tăng dần.',
 columns:['order_day','collisions'],
 hints:['Phát lại tại cùng một shop không tạo xung đột.','Nhóm hai lần. Tìm cặp ngày, mã có nhiều shop rồi đếm theo ngày.'],
 sql:`WITH shared AS (
  SELECT order_day,order_id FROM order_cdc
  WHERE order_id IS NOT NULL AND arrived_at<'2026-11-18 07:00:00'
  GROUP BY order_day,order_id HAVING COUNT(DISTINCT shop)>=2
)
SELECT order_day, COUNT(*) AS collisions
FROM shared GROUP BY order_day ORDER BY order_day`,
 why:'Nếu chỉ dùng mã đơn để cập nhật, một cửa hàng có thể ghi đè doanh thu của cửa hàng khác. Báo cáo này chỉ tìm xung đột trong cùng ngày.'
},
{
 id:'de-4',key:'de',level:2,title:'Dò sự kiện sau giờ chốt của từng lô',skill:'JOIN',minutes:12,stage:1,
 brief:'Mỗi dòng refresh_log của v18 thành công có cutoff dạng HH:MM vào 18/11/2026. Với từng order_day trong nhật ký thành công, đếm event_id khác nhau có order_id hợp lệ được nhận từ đúng cutoff đến trước 07:00 cùng ngày. Tính cả sự kiện từng đến sớm rồi phát lại, ngày không có trả 0. Xếp order_day tăng dần.',
 columns:['order_day','late_events'],
 hints:['Ghép ngày chạy 18/11 với cutoff thành mốc YYYY-MM-DD HH:MM:SS. order_day là ngày đơn, không phải ngày chạy.','Giữ ngày không có sự kiện bằng LEFT JOIN và đặt điều kiện về CDC trong ON.'],
 sql:`SELECT r.order_day, COUNT(DISTINCT c.event_id) AS late_events
FROM refresh_log r LEFT JOIN order_cdc c ON c.order_day=r.order_day
  AND c.order_id IS NOT NULL
  AND c.arrived_at>=('2026-11-18 '||r.cutoff||':00')
  AND c.arrived_at<'2026-11-18 07:00:00'
WHERE r.model='v18' AND r.status='SUCCESS'
GROUP BY r.order_day ORDER BY r.order_day`,
 why:'Lượt phát lại muộn có thể không đổi trạng thái. Dùng số này để khoanh vùng điều tra, chưa đủ để kết luận cần chạy lại lô.'
},
{
 id:'de-5',key:'de',level:2,title:'Chốt trạng thái đơn sau lệnh xóa',skill:'ROW_NUMBER',minutes:14,stage:1,
 brief:'Trước 07:00 ngày 18/11/2026 (loại mốc), bỏ order_id NULL. Mỗi cặp shop, order_id giữ seq lớn nhất, hòa chọn offset_no lớn nhất. Theo từng shop có đơn hợp lệ, đếm riêng các đơn kết thúc bằng UPSERT và DELETE, kể cả khi một loại bằng 0. Xếp shop tăng dần.',
 columns:['shop','live_orders','deleted_orders'],
 hints:['Xếp hạng mọi thao tác trước khi xét op.','Dùng ROW_NUMBER với hai cột phân vùng, sau đó tổng hợp có điều kiện trên hạng 1.'],
 sql:`WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY shop,order_id ORDER BY seq DESC,offset_no DESC
  ) AS rn
  FROM order_cdc
  WHERE order_id IS NOT NULL AND arrived_at<'2026-11-18 07:00:00'
)
SELECT shop, SUM(CASE WHEN op='UPSERT' THEN 1 ELSE 0 END) AS live_orders,
       SUM(CASE WHEN op='DELETE' THEN 1 ELSE 0 END) AS deleted_orders
FROM ranked WHERE rn=1 GROUP BY shop ORDER BY shop`,
 why:'Lọc bỏ DELETE trước khi xếp hạng sẽ hồi sinh đơn đã hủy, khiến vận hành có thể giao hàng nhầm.'
},
{
 id:'de-6',key:'de',level:3,title:'Định lượng thiệt hại khi tin thứ tự nhận',skill:'Window',minutes:18,stage:1,
 brief:'Trước 07:00 ngày 18/11/2026 (loại mốc), bỏ order_id NULL. So hai cách chọn một dòng cho mỗi cặp shop, order_id. Cách chuẩn ưu tiên seq lớn nhất rồi offset_no lớn nhất. Cách cũ lấy offset_no lớn nhất. DELETE trị giá 0, UPSERT lấy net_vnd. Mỗi shop có khóa hợp lệ trả số đơn chọn khác seq và tổng tiền cách cũ trừ cách chuẩn, kể cả bằng 0. Xếp shop tăng dần.',
 columns:['shop','wrong_version','gap_vnd'],
 hints:['Dùng hai ROW_NUMBER với cùng phân vùng và thứ tự khác nhau.','Ghép hai tập hạng 1 theo đủ hai cột khóa. Hai phiên bản khác nhau có thể cùng giá trị.'],
 sql:`WITH r AS (
  SELECT shop, order_id, seq, CASE WHEN op='DELETE' THEN 0 ELSE net_vnd END AS v,
         ROW_NUMBER() OVER (PARTITION BY shop,order_id ORDER BY seq DESC,offset_no DESC) AS src,
         ROW_NUMBER() OVER (PARTITION BY shop,order_id ORDER BY offset_no DESC) AS ingest
  FROM order_cdc WHERE order_id IS NOT NULL AND arrived_at<'2026-11-18 07:00:00'
)
SELECT a.shop, SUM(CASE WHEN a.seq<>b.seq THEN 1 ELSE 0 END) AS wrong_version,
       SUM(b.v-a.v) AS gap_vnd
FROM r a JOIN r b USING(shop,order_id) WHERE a.src=1 AND b.ingest=1
GROUP BY a.shop ORDER BY a.shop`,
 why:'Dòng phát lại có thể đến sau một lệnh xóa. Chênh tiền nhỏ vẫn có thể đi kèm nhiều đơn sai phiên bản.'
},
{
 id:'de-7',key:'de',level:3,title:'Chọn phân vùng phải thay trước giờ mở sổ',skill:'CTE',minutes:23,stage:1,
 brief:'Tái lập doanh thu trước 07:00 ngày 18/11/2026 (loại mốc). Bỏ order_id NULL, mỗi shop và order_id chọn seq lớn nhất rồi offset_no lớn nhất, chỉ cộng đơn cuối là UPSERT theo order_day và shop. So với mart_v18 (một dòng mỗi ngày và shop), bên thiếu tính 0. Trả các cặp ngày và shop lệch số đơn hoặc tiền, cả hai chênh lệch lấy tái lập trừ mart. Xếp ngày rồi shop tăng dần.',
 columns:['order_day','shop','delta_orders','delta_vnd'],
 hints:['Tính trạng thái cuối trước khi nhóm theo phân vùng.','Dùng UNION ALL để gộp số mới với số cũ đảo dấu rồi cộng. Chỉ JOIN sẽ bỏ sót khóa mất hẳn.'],
 sql:`WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY shop,order_id ORDER BY seq DESC,offset_no DESC
  ) AS rn
  FROM order_cdc
  WHERE order_id IS NOT NULL AND arrived_at<'2026-11-18 07:00:00'
), changes AS (
  SELECT order_day, shop, COUNT(*) AS n, SUM(net_vnd) AS v
  FROM ranked WHERE rn=1 AND op='UPSERT' GROUP BY order_day,shop
  UNION ALL
  SELECT order_day, shop, -orders, -net_vnd FROM mart_v18
)
SELECT order_day, shop, SUM(n) AS delta_orders, SUM(v) AS delta_vnd
FROM changes GROUP BY order_day,shop
HAVING SUM(n)<>0 OR SUM(v)<>0
ORDER BY order_day,shop`,
 why:'Chạy lại toàn bộ lịch sử tốn tài nguyên. Chỉ sửa ngày hiện tại bỏ sót các đơn cũ vừa có điều chỉnh.'
},
{
 id:'de-8',key:'de',level:3,title:'Kiểm tra khóa sổ với số liệu tài chính',skill:'Đối soát',minutes:25,stage:2,
 brief:'Đến trước 07:30 ngày 18/11/2026 (loại mốc), bỏ order_id NULL. Mỗi cặp shop, order_id chọn seq lớn nhất rồi offset_no lớn nhất, chỉ giữ UPSERT. Theo ngày đơn và shop, tính số đơn và tiền lệch so với control_0730, lấy CDC trừ đối chứng, thiếu bên nào tính 0. Mỗi ngày có bất kỳ shop lệch số đơn hoặc tiền, trả ngày, số shop lệch, tổng lệch tiền có dấu và tổng trị tuyệt đối lệch tiền từng shop. Xếp ngày tăng dần.',
 columns:['order_day','affected_shops','net_gap','gross_gap'],
 hints:['Dùng mốc 07:30 thay cho 07:00. Các phiên bản mới có thể khôi phục một đơn đã xóa.','Tính hiệu theo ngày và shop trước. SUM(ABS(gap)) khác ABS(SUM(gap)).'],
 sql:`WITH ranked AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY shop,order_id ORDER BY seq DESC,offset_no DESC
  ) AS rn
  FROM order_cdc
  WHERE order_id IS NOT NULL AND arrived_at<'2026-11-18 07:30:00'
), ledger AS (
  SELECT order_day,shop,COUNT(*) AS n,SUM(net_vnd) AS v
  FROM ranked WHERE rn=1 AND op='UPSERT' GROUP BY order_day,shop
  UNION ALL
  SELECT order_day,shop,-orders,-net_vnd FROM control_0730
), gaps AS (
  SELECT order_day,shop,SUM(v) AS gap
  FROM ledger GROUP BY order_day,shop HAVING SUM(n)<>0 OR SUM(v)<>0
)
SELECT order_day,COUNT(*) AS affected_shops,SUM(gap) AS net_gap,SUM(ABS(gap)) AS gross_gap
FROM gaps GROUP BY order_day ORDER BY order_day`,
 why:'Tổng tiền toàn công ty khớp vẫn có thể làm sai khoản phải trả cho từng shop. Tổng trị tuyệt đối đo quy mô chênh lệch, không tự động là thiệt hại thực.'
},
{
 id:'ds-2',key:'ds',level:1,title:'Phân biệt lượt xem với người xem',skill:'DISTINCT',minutes:6,stage:0,
 brief:'Với toàn bộ screen_log, trả một dòng duy nhất gồm tổng số tín hiệu, số uid khác nhau và số tín hiệu dư nếu mỗi uid chỉ được tính một lần. Mọi uid trong bảng đều khác NULL. Không cần sắp xếp.',
 columns:['signals','viewers','extra_signals'],
 hints:['Không cần nối với sổ phân nhóm.','Tín hiệu thứ hai và thứ ba của cùng một uid đều là tín hiệu dư.'],
 sql:`SELECT COUNT(*) AS signals, COUNT(DISTINCT uid) AS viewers,
       COUNT(*)-COUNT(DISTINCT uid) AS extra_signals
FROM screen_log`,
 why:'Một khách có thể phát tín hiệu nhiều lần. Dùng số tín hiệu để tính cỡ mẫu khiến nhóm sản phẩm đánh giá quá cao độ phủ.'
},
{
 id:'ds-3',key:'ds',level:2,title:'Khoanh vùng mất tín hiệu thiết bị',skill:'LEFT JOIN',minutes:10,stage:0,
 brief:'Dùng toàn bộ allocation làm gốc. Người không có bất cứ dòng nào trong screen_log được xem là thiếu tín hiệu. Với mỗi cặp os và arm được phân, trả số người thiếu và tỷ lệ thiếu theo phần trăm trên toàn nhóm đó, làm tròn 2 chữ số thập phân. Xếp tỷ lệ đã làm tròn giảm dần rồi os và arm tăng dần.',
 columns:['os','arm','missing_users','missing_pct'],
 hints:['Mỗi người chỉ nên xuất hiện một lần sau phép nối.','Nối trái với tập uid khác nhau trong log, kiểm tra NULL và dùng 100.0 để tránh chia số nguyên.'],
 sql:`SELECT a.os,a.arm,COUNT(*)-COUNT(s.uid) AS missing_users,
       ROUND(100.0*(COUNT(*)-COUNT(s.uid))/COUNT(*),2) AS missing_pct
FROM allocation a LEFT JOIN (SELECT DISTINCT uid FROM screen_log) s ON a.uid=s.uid
GROUP BY a.os,a.arm ORDER BY missing_pct DESC,a.os,a.arm`,
 why:'Thiếu tín hiệu có thể do ghi log hoặc do người dùng chưa tới màn hình. Tỷ lệ khác nhau giữa các nhánh khiến mẫu chỉ gồm người có log dễ bị thiên lệch.'
},
{
 id:'ds-4',key:'ds',level:2,title:'Tách lần thử, bản tin và khách trả tiền',skill:'JOIN',minutes:12,stage:1,
 brief:'Chỉ tính sự kiện từ start_min đến trước start_min + 2880 và loaded_min ≤ 24480. Với mỗi arm có thanh toán paid hợp lệ của người thuộc allocation, trả tổng dòng paid nhận được, số lần thanh toán khác event_id và số người thanh toán khác uid. Xếp arm tăng dần.',
 columns:['arm','messages','payments','payers'],
 hints:['Lọc theo thời điểm phát sinh và thời điểm nhận trước khi đếm.','Một event_id có thể được gửi lại. Một uid cũng có thể thanh toán thành công nhiều lần.'],
 sql:`SELECT a.arm, COUNT(*) AS messages, COUNT(DISTINCT p.event_id) AS payments,
       COUNT(DISTINCT a.uid) AS payers
FROM allocation a JOIN payment_log p USING(uid)
WHERE p.outcome='paid' AND p.event_min>=a.start_min AND p.event_min<a.start_min+2880
  AND p.loaded_min<=24480
GROUP BY a.arm ORDER BY a.arm`,
 why:'Số lần thanh toán phù hợp để đo tải xử lý. Dùng nó làm số khách chuyển đổi sẽ thưởng nhầm cho nhánh có nhiều giao dịch lặp.'
},
{
 id:'ds-5',key:'ds',level:2,title:'Tính chuyển đổi và lỗi trên cùng mẫu',skill:'CTE',minutes:14,stage:1,
 brief:'Chỉ tính sự kiện từ start_min đến trước start_min + 2880 và loaded_min ≤ 24480. Mỗi nhánh trong allocation trả số người được phân, số người từng paid, số người từng technical_error và số người có cả hai kết quả theo bất cứ thứ tự nào. Kể cả người không có log trong mẫu số. Xếp arm tăng dần.',
 columns:['arm','assigned','payers','affected','both_outcomes'],
 hints:['Một người có thể trả tiền sau khi gặp lỗi. Tạo hai cờ riêng cho mỗi uid.','Đưa điều kiện thời gian vào ON của LEFT JOIN để giữ người không có sự kiện.'],
 sql:`WITH person AS (
  SELECT a.uid,a.arm,
         MAX(CASE WHEN p.outcome='paid' THEN 1 ELSE 0 END) AS paid,
         MAX(CASE WHEN p.outcome='technical_error' THEN 1 ELSE 0 END) AS err
  FROM allocation a LEFT JOIN payment_log p ON a.uid=p.uid
    AND p.event_min>=a.start_min AND p.event_min<a.start_min+2880
    AND p.loaded_min<=24480
  GROUP BY a.uid,a.arm
)
SELECT arm,COUNT(*) AS assigned,SUM(paid) AS payers,SUM(err) AS affected,
       SUM(paid*err) AS both_outcomes
FROM person GROUP BY arm ORDER BY arm`,
 why:'Chỉ lấy kết quả cuối của mỗi khách có thể xóa dấu vết lỗi đã xảy ra trước lần trả tiền thành công. Đội hỗ trợ sẽ dự trù thiếu nguồn lực.'
},
{
 id:'ds-6',key:'ds',level:3,title:'Đo độ lệch khi chỉ xem khách có log',skill:'Thiên lệch mẫu',minutes:18,stage:1,
 brief:'Chỉ tính sự kiện từ start_min đến trước start_min + 2880 và loaded_min ≤ 24480. Một người chuyển đổi nếu có ít nhất một paid hợp lệ. Theo từng arm của allocation, tính tỷ lệ chuyển đổi trên toàn nhánh, trên riêng người có bất kỳ dòng screen_log nào, rồi lấy tỷ lệ thứ hai trừ tỷ lệ thứ nhất theo điểm phần trăm. Hai tỷ lệ tính theo %. Làm tròn cả ba kết quả 2 chữ số sau khi tính, mẫu trống trả NULL. Xếp arm tăng dần.',
 columns:['arm','all_pct','seen_pct','gap_pp'],
 hints:['Tính từng cờ người dùng trước khi ghép log thiết bị đã khử trùng.','Dùng AVG trên cờ 0/1. AVG(CASE WHEN ... THEN ... END) bỏ qua người ngoài tập con.'],
 sql:`WITH person AS (
  SELECT a.uid,a.arm,
         MAX(CASE WHEN p.outcome='paid' THEN 1 ELSE 0 END) AS paid,
         MAX(CASE WHEN p.outcome='technical_error' THEN 1 ELSE 0 END) AS err
  FROM allocation a LEFT JOIN payment_log p ON a.uid=p.uid
    AND p.event_min>=a.start_min AND p.event_min<a.start_min+2880
    AND p.loaded_min<=24480
  GROUP BY a.uid,a.arm
), rates AS (
  SELECT arm,AVG(paid) AS p,AVG(CASE WHEN s.uid IS NOT NULL THEN paid END) AS q
  FROM person LEFT JOIN (SELECT DISTINCT uid FROM screen_log) s USING(uid)
  GROUP BY arm
)
SELECT arm,ROUND(100*p,2) AS all_pct,ROUND(100*q,2) AS seen_pct,
       ROUND(100*(q-p),2) AS gap_pp
FROM rates ORDER BY arm`,
 why:'Chênh lệch này lượng hóa tác động của việc thay mẫu phân tích. Nó không chứng minh xem màn hình là nguyên nhân khiến người dùng trả tiền.'
},
{
 id:'ds-7',key:'ds',level:3,title:'Kiểm cận trên rủi ro trước phát hành',skill:'Thống kê',minutes:22,stage:2,
 brief:'Chỉ tính sự kiện từ start_min đến trước start_min + 2880 và loaded_min ≤ 24480. Với A và B đều có người, p là tỷ lệ (0–1) người từng gặp technical_error trong toàn nhánh allocation, n là số người được phân. Đặt d = pB − pA và U = d + 1,645 × SQRT(pA × (1 − pA) / nA + pB × (1 − pB) / nB). Trả một dòng gồm 100d và 100U làm tròn 2 chữ số, cùng cờ 1 nếu 100U chưa làm tròn ≤ 1 điểm phần trăm, ngược lại 0. Không cần xếp.',
 columns:['delta_pp','upper_pp','passed'],
 hints:['Dùng AVG cờ lỗi của từng người, tính cả người không thanh toán. Dấu thập phân trong SQL là dấu chấm.','Ghép dòng thống kê A với B để có cùng lúc hai tỷ lệ và hai cỡ mẫu. Tính cờ trước khi làm tròn.'],
 sql:`WITH person AS (
  SELECT a.uid,a.arm,
         MAX(CASE WHEN p.outcome='paid' THEN 1 ELSE 0 END) AS paid,
         MAX(CASE WHEN p.outcome='technical_error' THEN 1 ELSE 0 END) AS err
  FROM allocation a LEFT JOIN payment_log p ON a.uid=p.uid
    AND p.event_min>=a.start_min AND p.event_min<a.start_min+2880
    AND p.loaded_min<=24480
  GROUP BY a.uid,a.arm
), rates AS (
  SELECT arm,AVG(err) AS p,COUNT(*) AS n FROM person GROUP BY arm
), risk AS (
  SELECT b.p-a.p AS d,
         b.p-a.p+1.645*SQRT(a.p*(1-a.p)/a.n+b.p*(1-b.p)/b.n) AS u
  FROM rates a CROSS JOIN rates b WHERE a.arm='A' AND b.arm='B'
)
SELECT ROUND(100*d,2) AS delta_pp, ROUND(100*u,2) AS upper_pp,
       CASE WHEN 100*u<=1 THEN 1 ELSE 0 END AS passed FROM risk`,
 why:'Cận trên một phía theo xấp xỉ chuẩn có thể vượt ngưỡng dù ước lượng điểm thấp. Đây là quy tắc sàng lọc của bài, cần xem lại xấp xỉ nếu lỗi hiếm.'
},
{
 id:'ds-8',key:'ds',level:3,title:'Dự toán giá trị và chi phí hỗ trợ',skill:'Mô phỏng',minutes:20,stage:2,
 brief:'Chỉ tính sự kiện từ start_min đến trước start_min + 2880 và loaded_min ≤ 24480. Giả sử từng nhánh A và B đều có người và giữ nguyên tỷ lệ của toàn bộ người được phân. Nếu chuyển 20.000 người từ A sang B, ước tính số khách paid tăng thêm và số khách technical_error tăng thêm. Mỗi cờ tính tối đa một lần mỗi người và có thể đồng thời xảy ra. Mỗi khách paid tăng thêm mang lại 5.000 đồng, mỗi khách lỗi tăng thêm tốn 15.000 đồng. Trả một dòng gồm hai mức tăng có dấu và giá trị ròng tăng thêm, làm tròn từng kết quả cuối tới đơn vị. Không cần xếp.',
 columns:['extra_payers','extra_affected','net_vnd'],
 hints:['Nhân chênh lệch tỷ lệ B trừ A với quy mô giả định, không nhân chênh lệch số đếm.','Tính giá trị ròng từ hai ước lượng chưa làm tròn. SQRT và khoảng tin cậy không cần thiết ở bài này.'],
 sql:`WITH person AS (
  SELECT a.uid,a.arm,
         MAX(CASE WHEN p.outcome='paid' THEN 1 ELSE 0 END) AS paid,
         MAX(CASE WHEN p.outcome='technical_error' THEN 1 ELSE 0 END) AS err
  FROM allocation a LEFT JOIN payment_log p ON a.uid=p.uid
    AND p.event_min>=a.start_min AND p.event_min<a.start_min+2880
    AND p.loaded_min<=24480
  GROUP BY a.uid,a.arm
), rates AS (
  SELECT arm,AVG(paid) AS payer_rate,AVG(err) AS error_rate FROM person GROUP BY arm
), forecast AS (
  SELECT 20000*(b.payer_rate-a.payer_rate) AS buyers,
         20000*(b.error_rate-a.error_rate) AS errors
  FROM rates a CROSS JOIN rates b WHERE a.arm='A' AND b.arm='B'
)
SELECT ROUND(buyers,0) AS extra_payers,ROUND(errors,0) AS extra_affected,
       ROUND(buyers*5000-errors*15000,0) AS net_vnd FROM forecast`,
 why:'Giá trị kỳ vọng dương vẫn có thể đi kèm tỷ lệ lỗi vượt mức cho phép. Dự toán giả định cơ cấu khách ổn định và không thay cho quyết định phát hành.'
}
];
