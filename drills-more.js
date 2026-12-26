'use strict';
window.DRILLS.push(
{
 id:'da-9',key:'da',dataset:'field',stage:0,level:1,minutes:7,title:'Kho nào giữ đúng cam kết giao hàng?',skill:'Tỷ lệ đúng hẹn',
 brief:'Quản lý vùng cần số đơn đã giao (done), số đơn trong đó giao đúng hoặc sớm hơn hẹn và tỷ lệ đúng hẹn trên số đã giao theo từng depot. Dùng toàn kỳ, tỷ lệ theo % làm tròn hai chữ số thập phân. Xếp depot tăng dần.',
 columns:['depot','delivered','on_time','on_time_pct'],
 hints:['Giao đúng phút hẹn được tính là đúng giờ.','Lọc trạng thái rồi dùng AVG trên cờ 0/1 để lấy tỷ lệ.'],
 sql:`SELECT depot, COUNT(*) AS delivered,
       SUM(actual_min <= promised_min) AS on_time,
       ROUND(100.0 * AVG(actual_min <= promised_min), 2) AS on_time_pct
FROM trips
WHERE status = 'done'
GROUP BY depot ORDER BY depot`,
 why:'Tính đơn hủy vào mẫu số làm chỉ số đúng hẹn lẫn với tỷ lệ hoàn thành.'
},
{
 id:'da-10',key:'da',dataset:'field',stage:0,level:1,minutes:9,title:'Khách quay lại ở tuần kế tiếp',skill:'Giao hai tập khách',
 brief:'Đội CRM muốn đo khách quay lại mà không nhân đôi khách đặt nhiều đơn. Tính toàn mạng lưới, chỉ xét done. Trả một dòng gồm số khách có đơn ngày 1–7, số khách trong tập đó cũng có đơn ngày 8–14 và tỷ lệ quay lại (% làm tròn hai chữ số thập phân). Không xét ngày 15.',
 columns:['base_customers','returned','return_pct'],
 hints:['Lập một dòng cho mỗi customer, đánh dấu từng tuần.','Giữ người có hoạt động tuần đầu rồi đếm cờ tuần sau.'],
 sql:`WITH flags AS (
 SELECT customer, MAX(day BETWEEN 1 AND 7) AS w1, MAX(day BETWEEN 8 AND 14) AS w2
 FROM trips WHERE status = 'done' GROUP BY customer
)
SELECT COUNT(*) AS base_customers, SUM(w2) AS returned,
       ROUND(100.0 * AVG(w2),2) AS return_pct
FROM flags WHERE w1 = 1`,
 why:'Đây là mức quay lại của khách có giao dịch trong tuần đầu, chưa đủ lịch sử để gọi họ là khách mới.'
},
{
 id:'da-11',key:'da',dataset:'field',stage:1,level:2,minutes:12,title:'Đối chiếu phí sau bồi hoàn',skill:'Kiểm soát quan hệ một–nhiều',
 brief:'Tài chính cần chốt toàn kỳ theo depot. Phí chỉ thu một lần cho mỗi đơn done. Trừ mọi credit đã chi của các yêu cầu hỗ trợ cùng đơn, kể cả đơn hủy. Trả tổng phí, tổng bồi hoàn và chênh lệch bằng đồng. Giữ đơn không có yêu cầu. Xếp depot tăng dần.',
 columns:['depot','fees','credits','net_vnd'],
 hints:['Gộp hỗ trợ về đúng một dòng mỗi trip_id trước khi nối.','Dùng LEFT JOIN và thay credit thiếu bằng 0. SUM(DISTINCT fee) sẽ làm mất các đơn cùng giá.'],
 sql:`WITH paid AS (
 SELECT trip_id, SUM(credit) AS credit FROM support GROUP BY trip_id
), totals AS (
 SELECT depot, SUM(CASE WHEN status = 'done' THEN fee ELSE 0 END) AS fees,
        SUM(COALESCE(credit,0)) AS credits
 FROM trips LEFT JOIN paid USING (trip_id) GROUP BY depot
)
SELECT depot, fees, credits, fees - credits AS net_vnd
FROM totals ORDER BY depot`,
 why:'Nối thẳng yêu cầu vào đơn sẽ nhân phí. Chênh lệch này chưa trừ chi phí vận chuyển nên chưa phải lợi nhuận.'
},
{
 id:'da-12',key:'da',dataset:'field',stage:1,level:2,minutes:14,title:'Đơn trễ chưa có hồ sơ chậm giao',skill:'Đối chiếu ngoại lệ',
 brief:'Chăm sóc khách hàng muốn gọi lại khi một đơn done giao trễ ít nhất 5 phút và chưa có bất kỳ ticket reason = delay. Ticket khác lý do không loại đơn. Theo từng depot có ngoại lệ, trả số đơn, số khách khác nhau và tổng phút trễ của các đơn đó. Xếp depot tăng dần.',
 columns:['depot','trips_to_call','customers','late_min'],
 hints:['Chỉ một ticket delay, kể cả credit = 0, cũng đủ loại đơn.','NOT EXISTS với điều kiện trên cả trip_id và reason sẽ kiểm tra sự vắng mặt.'],
 sql:`SELECT t.depot, COUNT(*) AS trips_to_call,
       COUNT(DISTINCT t.customer) AS customers,
       SUM(t.actual_min - t.promised_min) AS late_min
FROM trips t
WHERE t.status = 'done' AND t.actual_min - t.promised_min >= 5
 AND NOT EXISTS (SELECT 1 FROM support s
                 WHERE s.trip_id = t.trip_id AND s.reason = 'delay')
GROUP BY t.depot ORDER BY t.depot`,
 why:'Chỉ lọc reason khác delay có thể bỏ sót người chưa từng liên hệ và gọi lại người đã được hỗ trợ.'
},
{
 id:'da-13',key:'da',dataset:'field',stage:2,level:3,minutes:18,title:'Cam kết giao hàng ở phân vị 90',skill:'Phân vị thực nghiệm',
 brief:'Tính riêng cho từng depot trên tất cả đơn done. Phút trễ bằng max(0, actual_min − promised_min). Tìm P90 theo hạng gần nhất, tức phần tử thứ ceil(0,90 × n) trong dãy tăng dần, đánh số từ 1, không nội suy. Trả depot, n, P90 và số đơn trễ nhiều hơn P90 của chính depot đó, xếp depot tăng dần.',
 columns:['depot','n','p90_min','above_p90'],
 hints:['Giữ các đơn đúng hẹn với độ trễ 0.','Dùng ROW_NUMBER theo kho, chọn hạng (9*n + 9)/10 bằng phép chia nguyên rồi so từng đơn với mốc.'],
 sql:`WITH delays AS (
 SELECT depot, trip_id, MAX(0, actual_min - promised_min) AS late
 FROM trips WHERE status = 'done'
), ranked AS (
 SELECT *, COUNT(*) OVER (PARTITION BY depot) AS n,
        ROW_NUMBER() OVER (PARTITION BY depot ORDER BY late, trip_id) AS rn
 FROM delays
), limits AS (
 SELECT depot, n, late AS p90_min FROM ranked WHERE rn = (9*n + 9)/10
)
SELECT depot, n, p90_min, SUM(late > p90_min) AS above_p90
FROM delays JOIN limits USING (depot)
GROUP BY depot, n, p90_min ORDER BY depot`,
 why:'Nhiều đơn có cùng số phút trễ. Tỷ lệ vượt ngưỡng có thể thấp hơn 10%, nên phải đếm lại thay vì ước tính.'
},
{
 id:'da-14',key:'da',dataset:'field',stage:2,level:3,minutes:22,title:'Khoanh vùng đợt bồi hoàn tăng mạnh',skill:'Cửa sổ trượt và xếp hạng',
 brief:'Mỗi depot có đơn trong cả 15 ngày. Gắn toàn bộ credit vào ngày đặt đơn của kho, tính 0 nếu không có bồi hoàn. Tính tổng credit cho từng cửa sổ đủ 3 ngày liên tiếp kết thúc ngày 3 đến 15, cho phép chồng lấn. Mỗi kho chọn đúng hai cửa sổ có tổng lớn nhất, hòa thì ưu tiên ngày kết thúc sớm. Trả depot, thứ hạng 1 hoặc 2, ngày kết thúc và tổng đồng. Xếp depot rồi thứ hạng tăng dần.',
 columns:['depot','position','end_day','credit_3d'],
 hints:['Tạo một dòng cho mỗi kho và ngày, kể cả ngày không có ticket.','Tính SUM với 2 PRECEDING, sau đó loại hai ngày đầu trước khi ROW_NUMBER.'],
 sql:`WITH daily AS (
 SELECT depot, day, COALESCE(SUM(credit),0) AS amt
 FROM trips LEFT JOIN support USING (trip_id) GROUP BY depot, day
), rolls AS (
 SELECT depot, day AS end_day,
        SUM(amt) OVER (PARTITION BY depot ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS credit_3d
 FROM daily
), ranked AS (
 SELECT *, ROW_NUMBER() OVER (PARTITION BY depot ORDER BY credit_3d DESC, end_day) AS position
 FROM rolls WHERE end_day >= 3
)
SELECT depot, position, end_day, credit_3d FROM ranked
WHERE position <= 2 ORDER BY depot, position`,
 why:'Các khoảng có thể chồng nhau. Cộng hai dòng chiến dịch có thể đếm cùng một khoản bồi hoàn hai lần.'
},
{
 id:'de-9',key:'de',dataset:'field',stage:0,level:1,minutes:8,title:'Lô biến mất trước khi chạy',skill:'LEFT JOIN kiểm thiếu lô',
 brief:'Ở cuối kỳ, tìm các lô nguồn đã phát hành nhưng hoàn toàn không có lần nạp nào. Theo từng source có lô như vậy, trả số lô, tổng số dòng nguồn dự kiến và ngày đầu tiên bị thiếu. Xếp source tăng dần.',
 columns:['source','missing_batches','missing_rows','first_day'],
 hints:['Một lần nạp failed vẫn là một lần chạy.','Dùng batches làm bên trái rồi lọc khóa bên phải bị NULL.'],
 sql:`SELECT b.source, COUNT(*) AS missing_batches,
       SUM(b.expected_rows) AS missing_rows, MIN(b.day) AS first_day
FROM batches b LEFT JOIN ingest i ON i.batch_id = b.batch_id
WHERE i.batch_id IS NULL
GROUP BY b.source ORDER BY b.source`,
 why:'Lô chưa từng chạy cần điều tra khâu lập lịch. Chỉ theo dõi tỷ lệ lỗi trên log thực thi sẽ không phát hiện được.'
},
{
 id:'de-10',key:'de',dataset:'field',stage:0,level:1,minutes:10,title:'Đo mức đạt hạn phát hành',skill:'Tổng hợp có điều kiện',
 brief:'Đánh giá SLA cho từng source trên toàn bộ lô dự kiến. Lô đạt nếu có ít nhất một lần status = ok kết thúc không muộn hơn due_min của chính lô, bất kể rejected. Trả số lô dự kiến, số lô đạt và tỷ lệ đạt (%) làm tròn hai chữ số. Xếp source tăng dần.',
 columns:['source','scheduled','on_time','sla_pct'],
 hints:['Đếm theo batch_id chứ không đếm lượt nạp.','Lấy thời điểm ok sớm nhất, nối lại với danh sách dự kiến và tính cờ 0 nếu thiếu.'],
 sql:`WITH first_ok AS (
 SELECT batch_id, MIN(finished_min) AS arrived FROM ingest
 WHERE status = 'ok' GROUP BY batch_id
), flags AS (
 SELECT source, CASE WHEN arrived <= due_min THEN 1 ELSE 0 END AS hit
 FROM batches LEFT JOIN first_ok USING (batch_id)
)
SELECT source, COUNT(*) AS scheduled, SUM(hit) AS on_time,
       ROUND(100.0 * AVG(hit),2) AS sla_pct
FROM flags GROUP BY source ORDER BY source`,
 why:'SLA này đo tính kịp thời của bản có thể dùng, chưa xác nhận tính đầy đủ của dữ liệu.'
},
{
 id:'de-11',key:'de',dataset:'field',stage:1,level:2,minutes:13,title:'Đối soát số dòng thực sự xuất bản',skill:'Chọn lần thành công cuối',
 brief:'Đến cuối kỳ, mỗi batch chỉ giữ bản có attempt lớn nhất trong các lần ok. Lô không có bản ok đóng góp 0 dòng. Trả từng source, tổng số dòng dự kiến, tổng accepted của các bản được giữ và số thiếu bằng dự kiến trừ accepted. Xếp source tăng dần.',
 columns:['source','expected','published','gap_rows'],
 hints:['Một lần chạy lại failed không làm mất bản ok trước đó.','Lọc trạng thái trước khi xếp hạng. Ràng buộc hạng ở ON khi nối trái.'],
 sql:`WITH ranked AS (
 SELECT *, ROW_NUMBER() OVER (PARTITION BY batch_id ORDER BY attempt DESC) AS rn
 FROM ingest WHERE status = 'ok'
)
SELECT source, SUM(expected_rows) AS expected,
       SUM(COALESCE(accepted,0)) AS published,
       SUM(expected_rows - COALESCE(accepted,0)) AS gap_rows
FROM batches b LEFT JOIN ranked i ON i.batch_id = b.batch_id AND i.rn = 1
GROUP BY source ORDER BY source`,
 why:'Gộp tất cả lần thành công làm phình số dòng. Ghi nhận lần cuối bất kể trạng thái lại có thể báo thiếu sai.'
},
{
 id:'de-12',key:'de',dataset:'field',stage:1,level:2,minutes:15,title:'Phân loại chi phí chạy lại',skill:'LAG trên lịch sử thực thi',
 brief:'Các lần chạy lại sau một lần ok có thể là chủ đích hoặc dư thừa. Với mỗi source, đếm số lượt có attempt > 1 và lần ngay trước của cùng lô là ok, số lượt trong tập đó cũng đạt ok và có accepted cao hơn lần trước, và tổng expected_rows phải đọc lại của toàn tập lượt này kể cả khi chạy lại thất bại. Mỗi lượt đọc lại toàn lô. Giữ cả nguồn không có lượt phù hợp với số 0. Xếp source tăng dần.',
 columns:['source','reruns','improved','rows_reread'],
 hints:['So sánh cùng batch_id theo thứ tự attempt.','Dùng LAG trước khi loại attempt đầu. Đặt điều kiện lọc bên phải trong ON để bảo toàn nguồn.'],
 sql:`WITH prev AS (
 SELECT *, LAG(status) OVER w AS prev_status, LAG(accepted) OVER w AS prev_ok_rows
 FROM ingest WINDOW w AS (PARTITION BY batch_id ORDER BY attempt)
)
SELECT source, COUNT(attempt) AS reruns,
       SUM(CASE WHEN status = 'ok' AND accepted > prev_ok_rows THEN 1 ELSE 0 END) AS improved,
       SUM(CASE WHEN attempt IS NOT NULL THEN expected_rows ELSE 0 END) AS rows_reread
FROM batches b LEFT JOIN prev p
 ON p.batch_id = b.batch_id AND p.attempt > 1 AND p.prev_status = 'ok'
GROUP BY source ORDER BY source`,
 why:'Đọc lại mà không tăng số dòng vẫn có thể sửa giá trị sai. Cần xem thay đổi nội dung trước khi tắt lịch.'
},
{
 id:'de-13',key:'de',dataset:'field',stage:2,level:3,minutes:18,title:'Ưu tiên khôi phục trước giờ mở sổ',skill:'Xếp hạng theo mức thiếu',
 brief:'Tạo lại ảnh chụp đúng hạn due_min cho từng lô. Chọn lần ok có attempt lớn nhất hoàn thành trước hoặc đúng hạn, nếu không có thì accepted = 0. Với mỗi nguồn trả tối đa 3 lô có thiếu hụt dương lớn nhất, tính bằng expected_rows trừ accepted. Hòa chọn batch_id nhỏ trước. Trả source, thứ hạng, batch_id và số dòng thiếu, xếp source rồi hạng tăng dần.',
 columns:['source','priority','batch_id','gap_rows'],
 hints:['Bản đến sau hạn không được lấp vào ảnh chụp quá khứ.','Nối trái với các lần đủ điều kiện, xếp hạng trong lô rồi mới xếp hạng trong nguồn.'],
 sql:`WITH snapshot AS (
 SELECT source, b.batch_id, expected_rows - COALESCE(accepted,0) AS gap_rows,
        ROW_NUMBER() OVER (PARTITION BY b.batch_id ORDER BY attempt DESC) AS rn
 FROM batches b LEFT JOIN ingest i ON i.batch_id = b.batch_id
   AND status = 'ok' AND finished_min <= due_min
), ranked AS (
 SELECT *, ROW_NUMBER() OVER (PARTITION BY source ORDER BY gap_rows DESC, batch_id) AS priority
 FROM snapshot WHERE rn = 1 AND gap_rows > 0
)
SELECT source, priority, batch_id, gap_rows FROM ranked
WHERE priority <= 3 ORDER BY source, priority`,
 why:'Danh sách dùng để tái hiện thứ tự ưu tiên lúc chốt. Trước khi chạy bù phải kiểm tra lại lô nào đã tự phục hồi.'
},
{
 id:'de-14',key:'de',dataset:'field',stage:2,level:3,minutes:22,title:'Chuỗi ngày vi phạm liên tiếp',skill:'Nhóm chuỗi ngày liên tục',
 brief:'Với mỗi nguồn, ngày bị vi phạm nếu lô dự kiến không có lần ok nào vừa đúng hạn (finished_min ≤ due_min), vừa đủ dữ liệu (accepted = expected_rows, rejected = 0). Mỗi nguồn có tối đa một lô dự kiến mỗi ngày. Tìm chuỗi dài nhất gồm các ngày vi phạm có số ngày liên tiếp nhau, hòa chọn chuỗi bắt đầu sớm nhất. Trả source, ngày đầu, ngày cuối và số ngày, chỉ lấy nguồn có vi phạm. Xếp source tăng dần.',
 columns:['source','start_day','end_day','bad_days'],
 hints:['Từ bảng dự kiến, loại các lô có ít nhất một lần đáp ứng đủ điều kiện.','Với chuỗi liên tục, day trừ ROW_NUMBER trong nguồn là hằng số.'],
 sql:`WITH misses AS (
 SELECT source, day, day - ROW_NUMBER() OVER (PARTITION BY source ORDER BY day) AS grp
 FROM batches b WHERE NOT EXISTS (
  SELECT 1 FROM ingest i WHERE i.batch_id = b.batch_id AND i.status = 'ok'
    AND i.finished_min <= b.due_min AND i.accepted = b.expected_rows AND i.rejected = 0
 )
), spans AS (
 SELECT source, MIN(day) AS start_day, MAX(day) AS end_day, COUNT(*) AS bad_days
 FROM misses GROUP BY source, grp
), ranked AS (
 SELECT *, ROW_NUMBER() OVER (PARTITION BY source ORDER BY bad_days DESC, start_day) AS rn
 FROM spans
)
SELECT source, start_day, end_day, bad_days FROM ranked WHERE rn = 1 ORDER BY source`,
 why:'Tỷ lệ đạt tháng có thể che nhiều ngày vi phạm liên tiếp, khiến đội trực chưa nhận ra một nguồn hỏng kéo dài.'
},
{
 id:"ds-9",
 key:"ds",
 dataset:"field",
 stage:0,
 level:1,
 minutes:8,
 title:"Độ phủ nhãn lúc rà soát",
 skill:"Nhãn đến trễ",
 brief:"Tại tuần 12, chỉ xét dự báo có score_pct từ 80 trở lên. Theo từng segment, trả tổng số dự báo đó, số đã có nhãn với label_week ≤ 12, số còn chờ. Giữ mọi nhóm có dự báo đạt ngưỡng. Xếp segment tăng dần.",
 columns:["segment","flagged","labeled","pending"],
 hints:["Bảng scores ghi dự báo ngay lúc tạo. Nhãn có thể đến sau.","Đặt mốc thời gian trong ON của LEFT JOIN, đếm cột phía nhãn để biết số thực nhận."],
 sql:`SELECT s.segment, COUNT(*) AS flagged, COUNT(l.case_id) AS labeled,
       COUNT(*) - COUNT(l.case_id) AS pending
FROM scores s LEFT JOIN labels l ON l.case_id = s.case_id AND l.label_week <= 12
WHERE s.score_pct >= 80 GROUP BY s.segment ORDER BY s.segment`,
 why:"Gán nhãn 0 cho ca đang chờ sẽ làm giảm tỷ lệ rời dịch vụ quan sát được ở tuần gần nhất."
},
{
 id:"ds-10",
 key:"ds",
 dataset:"field",
 stage:0,
 level:1,
 minutes:10,
 title:"Tải gọi sai tại ngưỡng cảnh báo",
 skill:"Ma trận nhầm lẫn",
 brief:"Quy tắc gọi điện là score_pct ≥ 60. Xét tất cả ca đã có nhãn ở tuần chốt 12. Lập một dòng mỗi segment gồm số dự báo dương đúng (TP), dương sai (FP), âm sai (FN), âm đúng (TN), với dương là churn = 1. Xếp segment tăng dần.",
 columns:["segment","tp","fp","fn","tn"],
 hints:["Loại ca chưa có nhãn bằng INNER JOIN.","Mỗi ca thuộc đúng một trong bốn tổ hợp của ngưỡng dự báo và churn thực tế."],
 sql:`SELECT segment, SUM(score_pct >= 60 AND churn = 1) AS tp,
       SUM(score_pct >= 60 AND churn = 0) AS fp,
       SUM(score_pct < 60 AND churn = 1) AS fn,
       SUM(score_pct < 60 AND churn = 0) AS tn
FROM scores JOIN labels USING (case_id)
WHERE label_week <= 12 GROUP BY segment ORDER BY segment`,
 why:"FP làm tăng tải gọi, FN thể hiện ca bị bỏ sót. Tỷ lệ đúng chung không cho biết hai khoản này."
},
{
 id:"ds-11",
 key:"ds",
 dataset:"field",
 stage:1,
 level:2,
 minutes:12,
 title:"Khoảng cách giữa xác suất và thực tế",
 skill:"Hiệu chuẩn theo khoảng",
 brief:"Trên các ca có nhãn ở tuần 12, chia score_pct thành 5 dải [0,20), [20,40), [40,60), [60,80), [80,100]. Với mỗi dải có dữ liệu, trả cận dưới, số ca, điểm trung bình theo %, tỷ lệ rời thực tế theo % và độ lệch có dấu bằng dự báo trừ thực tế theo điểm phần trăm. Làm tròn ba chỉ số cuối đến 2 chữ số sau khi tính. Xếp cận dưới tăng dần.",
 columns:["lower_pct","n","forecast_pct","observed_pct","gap_pp"],
 hints:["Điểm đã nằm trên thang 0–100. Chỉ nhân trung bình churn với 100.","Dùng phép chia nguyên cho 20. Hãy gộp điểm đúng 100 vào dải cuối."],
 sql:`WITH bins AS (
 SELECT MIN(80, (score_pct / 20) * 20) AS lower_pct, score_pct, churn
 FROM scores JOIN labels USING (case_id) WHERE label_week <= 12
)
SELECT lower_pct, COUNT(*) AS n, ROUND(AVG(score_pct),2) AS forecast_pct,
       ROUND(100.0 * AVG(churn),2) AS observed_pct,
       ROUND(AVG(score_pct) - 100.0 * AVG(churn),2) AS gap_pp
FROM bins GROUP BY lower_pct ORDER BY lower_pct`,
 why:"Mô hình có thể xếp hạng tốt nhưng đánh giá sai xác suất tuyệt đối, khiến ngân sách giữ chân bị dự toán lệch."
},
{
 id:"ds-12",
 key:"ds",
 dataset:"field",
 stage:1,
 level:2,
 minutes:15,
 title:"Sai số xác suất thay đổi theo giai đoạn",
 skill:"Điểm Brier theo phân khúc",
 brief:"Ở tuần chốt 12, so tuần dự báo 1–7 với tuần dự báo 8–10 cho từng segment, chỉ dùng nhãn đã có. Điểm Brier là trung bình của (score_pct / 100 − churn) bình phương trên từng ca. Trả segment, điểm giai đoạn đầu, điểm giai đoạn sau và sau trừ đầu. Làm tròn mỗi kết quả đến 5 chữ số sau khi tính. Chỉ lấy nhóm có đủ hai giai đoạn. Xếp segment tăng dần.",
 columns:["segment","early_brier","recent_brier","change"],
 hints:["Dùng week của scores để chia giai đoạn, không dùng tuần có nhãn.","Tính sai số từng ca với 100.0, nhân sai số với chính nó rồi lấy trung bình có điều kiện."],
 sql:`WITH residuals AS (
 SELECT segment, week, score_pct / 100.0 - churn AS err
 FROM scores JOIN labels USING (case_id) WHERE label_week <= 12 AND week BETWEEN 1 AND 10
), periods AS (
 SELECT segment, AVG(CASE WHEN week <= 7 THEN err*err END) AS early,
        AVG(CASE WHEN week >= 8 THEN err*err END) AS recent
 FROM residuals GROUP BY segment
)
SELECT segment, ROUND(early,5) AS early_brier, ROUND(recent,5) AS recent_brier,
       ROUND(recent - early,5) AS change
FROM periods WHERE early IS NOT NULL AND recent IS NOT NULL ORDER BY segment`,
 why:"Điểm tăng cho thấy sai số xác suất lớn hơn. Chưa thể kết luận nguyên nhân nếu cơ cấu khách hàng thay đổi."
},
{
 id:"ds-13",
 key:"ds",
 dataset:"field",
 stage:2,
 level:3,
 minutes:17,
 title:"Giới hạn 12 cuộc gọi mỗi tuần",
 skill:"Precision@K và độ phủ",
 brief:"Cho từng tuần dự báo 1 đến 10, chọn đúng 12 ca có score_pct cao nhất toàn mạng, hòa chọn case_id nhỏ hơn. Dùng nhãn có tới tuần 12 để đánh giá, không chọn ca theo nhãn. Trả tuần, số ca churn = 1 trong danh sách, precision (% trên 12 ca được chọn), recall (% trên tổng ca churn của tuần). Làm tròn tỷ lệ hai chữ số, để NULL khi mẫu số bằng 0. Xếp tuần tăng dần.",
 columns:["week","hits","precision_pct","recall_pct"],
 hints:["ROW_NUMBER tạo thứ tự ổn định và không vượt giới hạn khi hòa điểm.","Nối nhãn sau khi xếp hạng. Giữ cả ca ngoài danh sách để tính mẫu số recall."],
 sql:`WITH ranked AS (
 SELECT case_id, week, ROW_NUMBER() OVER (PARTITION BY week ORDER BY score_pct DESC,case_id) AS rn
 FROM scores WHERE week BETWEEN 1 AND 10
), metrics AS (
 SELECT week, SUM(CASE WHEN rn <= 12 THEN churn ELSE 0 END) AS hits,
        SUM(churn) AS positives
 FROM ranked JOIN labels USING (case_id) WHERE label_week <= 12 GROUP BY week
)
SELECT week, hits, ROUND(100.0 * hits / 12,2) AS precision_pct,
       ROUND(100.0 * hits / NULLIF(positives,0),2) AS recall_pct
FROM metrics ORDER BY week`,
 why:"Tăng precision bằng cách thu nhỏ danh sách có thể bỏ sót khách. Đây là đánh giá xếp hạng, chưa đo hiệu quả của cuộc gọi."
},
{
 id:"ds-14",
 key:"ds",
 dataset:"field",
 stage:2,
 level:3,
 minutes:23,
 title:"Chốt ngưỡng trước kỳ kiểm tra",
 skill:"Chọn ngưỡng theo chi phí",
 brief:"Đầu tuần 8 chọn một ngưỡng dùng chung từ 40, 60, 80. Chỉ dùng ca có label_week ≤ 8 để chọn. Gọi khi score_pct ≥ ngưỡng. Mỗi cuộc gọi tốn 5.000 đ, mỗi ca churn bị bỏ sót phạt thêm 12.000 đ, các mục khác bằng 0. Chọn tổng chi phí nhỏ nhất, hòa chọn ngưỡng cao hơn. Cố định ngưỡng, đánh giá riêng dự báo tuần 8–10 với nhãn có tới tuần 12. Trả một dòng gồm ngưỡng, chi phí tập chọn, số cuộc gọi tập kiểm tra, số ca bỏ sót tập kiểm tra và chi phí tập kiểm tra, tiền bằng đồng.",
 columns:["cutoff","selection_cost","test_calls","test_missed","test_cost"],
 hints:["Nhãn cho dự báo tuần 7 chỉ xuất hiện từ tuần 9. Không dùng tuần 7 khi chọn ngưỡng.","CROSS JOIN ba ngưỡng với tập chọn, xếp tổng chi phí, sau đó áp dụng đúng một ngưỡng sang tập kiểm tra."],
 sql:`WITH candidates(cutoff) AS (VALUES (40),(60),(80)),
 known AS (
  SELECT score_pct, week, churn, label_week FROM scores JOIN labels USING (case_id)
 ), best AS (
  SELECT cutoff, SUM(CASE WHEN score_pct >= cutoff THEN 5000 ELSE 12000 * churn END) AS selection_cost
  FROM candidates CROSS JOIN known WHERE label_week <= 8
  GROUP BY cutoff ORDER BY selection_cost, cutoff DESC LIMIT 1
 ), heldout AS (
  SELECT cutoff, selection_cost, SUM(score_pct >= cutoff) AS test_calls,
         SUM(score_pct < cutoff AND churn = 1) AS test_missed
  FROM best CROSS JOIN known WHERE week BETWEEN 8 AND 10 AND label_week <= 12
  GROUP BY cutoff, selection_cost
 )
SELECT *, 5000*test_calls + 12000*test_missed AS test_cost FROM heldout`,
 why:"Chọn ngưỡng trên chính kỳ cần báo cáo sẽ lạc quan quá mức. Chi phí là giả định mô phỏng và chưa chứng minh cuộc gọi ngăn được khách rời đi."
}
);
