'use strict';
// The orders, ledger entries and experiment cohorts below are independent extracts.
window.PY_TASKS.push(
{
 id:'py-10',type:'python',key:'da',stage:0,level:1,minutes:8,
 title:'Tách phần trợ giá của sàn',skill:'Đối chiếu hai nguồn ưu đãi',
 brief:'Phòng kinh doanh muốn tách số tiền người mua thanh toán khỏi khoản thực thu trước phí. Mỗi dòng [đơn, trạng thái, giá niêm yết, giảm do shop chịu, giảm do sàn chịu] chứa một đơn duy nhất, số tiền bằng đồng. Chỉ xét delivered. Người mua hưởng cả hai ưu đãi, sàn bù đúng phần mình tài trợ. Trả [tổng khách trả, tổng sàn bù, tổng shop nhận trước phí].',
 hints:['Một đơn có thể được cả hai bên hỗ trợ.','Kiểm tra tổng khách trả cộng khoản sàn bù có bằng tổng shop nhận hay không.'],
 why:'Trừ cả phần sàn bù khỏi doanh thu của shop khiến biên lợi nhuận khuyến mãi bị đánh giá thấp.',
 starter:`def solve(rows):
    buyer, subsidy = 0, 0
    return [buyer, subsidy, 0]`,
 solution:`def solve(rows):
    buyer, subsidy = 0, 0
    for oid, state, price, shop, platform in rows:
        if state == "delivered":
            buyer += price - shop - platform
            subsidy += platform
    return [buyer, subsidy, buyer + subsidy]`,
 cases:[
  {input:[['A','delivered',150000,10000,5000],['B','cancelled',30000,0,2000]],expected:[135000,5000,140000]},
  {input:[['A','delivered',10000,0,10000],['B','delivered',20000,2000,0]],expected:[18000,10000,28000]},
  {input:[['C','shipped',50000,5000,10000]],expected:[0,0,0]},
  {input:[['X','delivered',10000,10000,0],['Y','delivered',18000,0,0]],expected:[18000,0,18000]},
  {input:[],expected:[0,0,0]}
 ]
},
{
 id:'py-11',type:'python',key:'da',stage:1,level:2,minutes:10,
 title:'Sửa tỷ lệ hoàn theo ngày giao',skill:'Debug Python · Mẫu đủ kỳ và trọng số',
 brief:'Dashboard trộn nhóm đơn mới giao với nhóm đã đủ 7 ngày. Mỗi dòng [số ngày trọn vẹn đã theo dõi, số đơn giao, số đơn bị hoàn trong 7 ngày đầu đã ghi nhận]. Chỉ lấy nhóm đã theo dõi ít nhất 7 ngày. Sửa hàm để trả tỷ lệ hoàn gộp trên toàn bộ số đơn đủ kỳ dưới dạng điểm cơ bản (10000 tương ứng 100%), bỏ phần lẻ. Trả -1 nếu mẫu số bằng 0.',
 hints:['Kênh 100 đơn và kênh 1 đơn có cùng trọng số trong công thức cũ.','Cộng tử và mẫu riêng, nhân 10000 rồi mới chia lấy phần nguyên.'],
 why:'Một kênh nhỏ có thể chi phối trung bình các tỷ lệ, trong khi nhóm mới giao lại chưa bộc lộ hết đơn hoàn.',
 starter:`def solve(rows):
    rates = [refunded / n for age, n, refunded in rows if n > 0]
    return int(10000 * sum(rates) / len(rates)) if rates else 0`,
 solution:`def solve(rows):
    total, returns = 0, 0
    for age, n, refunded in rows:
        if age >= 7:
            total += n
            returns += refunded
    return 10000 * returns // total if total else -1`,
 cases:[
  {input:[[7,10,4],[11,90,6],[6,80,0]],expected:1000},
  {input:[[7,3,1],[10,0,0]],expected:3333},
  {input:[[6,40,2],[12,0,0]],expected:-1},
  {input:[[8,500,0],[3,1,1]],expected:0},
  {input:[],expected:-1}
 ]
},
{
 id:'py-12',type:'python',key:'da',stage:2,level:2,minutes:13,
 title:'Áp biểu phí đúng ngày hiệu lực',skill:'Ghép dữ liệu có hiệu lực theo thời gian',
 brief:'Sổ đối soát chứa các dòng [loại, kênh, ngày trong tháng, giá trị]. Dòng fee công bố phí cố định mỗi đơn, áp dụng từ đầu ngày cho đến khi đổi. Dòng sale là số tiền của một đơn trước phí. Không có hai phí cho cùng kênh và ngày. Dữ liệu chưa sắp xếp. Trả [tổng thu sau phí của đơn xác định được phí, số đơn chưa có biểu phí]. Đơn thiếu phí không đóng góp vào tổng. Phí 0 là hợp lệ.',
 hints:['Có thể sắp theo ngày, ưu tiên fee trước sale nếu ngày bằng nhau.','Duy trì một biểu phí hiện hành riêng cho từng kênh.'],
 why:'Điền ngược phí hiện tại vào các đơn cũ làm lệch sổ và che mất những ngày chưa có phụ lục.',
 starter:`def solve(rows):
    fees = {}
    return [0, 0]`,
 solution:`def solve(rows):
    fees = {}
    net, pending = 0, 0
    for kind, channel, day, value in sorted(rows, key=lambda r: (r[2], r[0])):
        if kind == "fee":
            fees[channel] = value
        elif channel in fees:
            net += value - fees[channel]
        else:
            pending += 1
    return [net, pending]`,
 cases:[
  {input:[['sale','LIVE',4,9000],['fee','LIVE',5,2000],['sale','LIVE',5,7000],['fee','LIVE',1,1000]],expected:[13000,0]},
  {input:[['sale','A',1,3000],['fee','A',2,0],['sale','B',2,1000],['sale','A',2,3000]],expected:[3000,2]},
  {input:[['fee','B',3,100],['sale','B',5,40],['sale','B',5,40]],expected:[-120,0]},
  {input:[['sale','A',9,5000],['fee','A',12,900]],expected:[0,1]},
  {input:[],expected:[0,0]}
 ]
},
{
 id:'py-13',type:'algorithm',key:'da',stage:1,level:2,minutes:16,
 title:'Phân bổ voucher xuống từng SKU',skill:'Phương pháp phần dư lớn nhất',
 brief:'Dòng đầu [voucher] là số đồng giảm của một đơn, sau đó là các dòng [mã SKU, giá trước giảm] theo thứ tự bất kỳ. Mỗi SKU xuất hiện một lần. Tổng giá dương và voucher từ 0 tới tổng giá. Phân bổ voucher theo tỷ trọng giá, trước hết làm tròn xuống. Phần còn lại chia mỗi SKU thêm 1 đồng theo phần lẻ giảm dần, hòa thì mã nhỏ hơn nhận trước. Trả danh sách [mã SKU, tiền giảm] tăng dần theo mã. Chỉ dùng số nguyên.',
 hints:['Dùng phép chia nguyên và phép chia lấy dư trên tích voucher × giá.','Số đồng chưa chia bằng voucher trừ tổng khoản đã làm tròn.'],
 why:'Làm tròn từng dòng riêng biệt khiến tổng tiền hoàn SKU không khớp tiền giảm của đơn gốc.',
 starter:`def solve(rows):
    discount = rows[0][0]
    lines = rows[1:]
    return []`,
 solution:`def solve(rows):
    discount = rows[0][0]
    total = sum(x[1] for x in rows[1:])
    share, rank = {}, []
    for sku, price in rows[1:]:
        part, rem = divmod(discount * price, total)
        share[sku] = part
        rank.append((-rem, sku))
    left = discount - sum(share.values())
    for rem, sku in sorted(rank)[:left]:
        share[sku] += 1
    return [[sku, share[sku]] for sku in sorted(share)]`,
 cases:[
  {input:[[10],['B',30],['C',30],['A',30]],expected:[['A',4],['B',3],['C',3]]},
  {input:[[5],['X',1],['Z',3],['Y',2]],expected:[['X',1],['Y',2],['Z',2]]},
  {input:[[0],['Y',10],['A',0]],expected:[['A',0],['Y',0]]},
  {input:[[7000],['C',1000],['A',6000]],expected:[['A',6000],['C',1000]]},
  {input:[[1],['D',20],['A',10],['C',40]],expected:[['A',0],['C',1],['D',0]]}
 ]
},
{
 id:'py-14',type:'algorithm',key:'da',stage:2,level:3,minutes:20,
 title:'Khoanh khoảng hụt tiền lớn nhất',skill:'Tổng tích lũy và đỉnh lịch sử',
 brief:'Mỗi bút toán [ngày, số đồng có dấu] thuộc một tháng. Số dư khởi đầu vào ngày 0 bằng 0. Chỉ xét các mốc ngày 0 và cuối những ngày có giao dịch, gộp cả ngày trước khi đo. Tìm cặp ngày trước và sau có số dư giảm mạnh nhất, kể cả khi dư cuối tháng đã phục hồi. Trả [ngày đỉnh, ngày đáy, số đồng giảm dương]. Hòa thì chọn ngày đỉnh sớm nhất, sau đó ngày đáy sớm nhất. Không giảm trả [0,0,0]. Sau khi nhóm và sắp xếp, chỉ quét một lượt.',
 hints:['Ở mỗi ngày đáy ứng viên, chỉ cần nhớ số dư lớn nhất từng có và ngày đạt mốc đó.','Khi số dư bằng đỉnh cũ, giữ ngày đạt đỉnh cũ. Bao gồm ngày 0.'],
 why:'Số dư cuối tháng dương vẫn có thể đi kèm một giai đoạn hụt lớn, ảnh hưởng lịch thanh toán cho đối tác.',
 starter:`def solve(rows):
    daily = {}
    best = [0, 0, 0]
    return best`,
 solution:`def solve(rows):
    daily = {}
    for day, amount in rows:
        daily[day] = daily.get(day, 0) + amount
    balance = peak = peak_day = 0
    best = [0, 0, 0]
    for day in sorted(daily):
        balance += daily[day]
        if peak - balance > best[2]:
            best = [peak_day, day, peak - balance]
        if balance > peak:
            peak, peak_day = balance, day
    return best`,
 cases:[
  {input:[[7,6000],[1,10000],[4,-7000],[3,2000],[4,3000],[6,-1000]],expected:[3,6,5000]},
  {input:[[5,-3],[2,-4],[9,8]],expected:[0,5,7]},
  {input:[[1,8],[2,-4],[3,4],[4,-4],[5,8],[6,-4]],expected:[1,2,4]},
  {input:[[1,-5],[1,10],[2,1]],expected:[0,0,0]},
  {input:[],expected:[0,0,0]}
 ]
},
{
 id:'py-15',type:'python',key:'de',stage:0,level:1,minutes:8,
 title:'Phát hiện trôi lược đồ trước khi nạp',skill:'Chuẩn hóa tên trường và kiểm tra hợp đồng',
 brief:'Mỗi dòng [tệp, tên cột] mô tả một cột của tệp đầu vào. Các tệp đều có ít nhất một cột. Chuẩn hóa tên cột bằng cách bỏ khoảng trắng hai đầu và chuyển về chữ thường. Trả danh sách tên tệp tăng dần cần cách ly do thiếu một trong ba cột shop, order_id, seq hoặc có bất kỳ tên cột nào bị lặp sau chuẩn hóa. Cho phép cột phụ. Tên tệp giữ nguyên.',
 hints:['Lưu một tập tên cột cho từng tệp và ghi nhận va chạm trước khi thêm tên vào tập.','So danh sách trường bắt buộc với tập cột thực nhận của mỗi tệp.'],
 why:'Nếu hai trường cùng chuẩn hóa thành một tên, bộ nạp có thể ghi đè dữ liệu mà vẫn báo thành công.',
 starter:`def solve(rows):
    files = {}
    return []`,
 solution:`def solve(rows):
    files, bad = {}, set()
    for name, field in rows:
        columns = files.setdefault(name, set())
        key = field.strip().lower()
        if key in columns:
            bad.add(name)
        columns.add(key)
    for name, columns in files.items():
        if not {"shop", "order_id", "seq"}.issubset(columns):
            bad.add(name)
    return sorted(bad)`,
 cases:[
  {input:[['B','shop'],['A',' SHOP '],['A','order_id'],['A','SEQ'],['B','seq']],expected:['B']},
  {input:[['C','shop'],['C','order_id'],['C','seq'],['C','Date'],['C',' date ']],expected:['C']},
  {input:[['Z','seq'],['B','SHOP'],['A','seq'],['A','Seq']],expected:['A','B','Z']},
  {input:[['X','shop'],['X','order_id'],['X','seq'],['X','amount']],expected:[]},
  {input:[],expected:[]}
 ]
},
{
 id:'py-16',type:'python',key:'de',stage:0,level:2,minutes:12,
 title:'Sửa điểm tiếp tục của bộ đọc',skill:'Debug Python · Xác nhận liên tiếp theo phân vùng',
 brief:'Bộ nhận ghi [phân vùng, offset đã xử lý xong] theo thứ tự hoàn thành. Mỗi phân vùng bắt đầu từ offset 0. Có thể nhận nhiều xác nhận trùng, có lỗ hổng hoặc chưa thấy 0. Khi khởi động lại, cần đọc từ offset nhỏ nhất chưa hoàn tất của mỗi phân vùng có mặt. Sửa hàm để trả [phân vùng, offset cần đọc] theo tên phân vùng tăng dần.',
 hints:['Thử luồng đã hoàn tất 0 và 2, chưa hoàn tất 1.','Giữ tập offset đã nhận ở mỗi phân vùng. Tìm số nguyên đầu tiên không nằm trong tập, bắt đầu từ 0.'],
 why:'Khởi động từ offset lớn nhất cộng một có thể bỏ qua vĩnh viễn một đơn bị chậm ở giữa luồng.',
 starter:`def solve(rows):
    latest = {}
    for partition, offset in rows:
        latest[partition] = max(latest.get(partition, -1), offset)
    return [[p, latest[p] + 1] for p in sorted(latest)]`,
 solution:`def solve(rows):
    done = {}
    for partition, offset in rows:
        done.setdefault(partition, set()).add(offset)
    result = []
    for p in sorted(done):
        pos = 0
        while pos in done[p]:
            pos += 1
        result.append([p, pos])
    return result`,
 cases:[
  {input:[['B',3],['A',0],['A',2]],expected:[['A',1],['B',0]]},
  {input:[['A',2],['A',1],['A',0],['A',0]],expected:[['A',3]]},
  {input:[['B',0],['A',1],['B',1],['A',0],['B',4]],expected:[['A',2],['B',2]]},
  {input:[['A',1000000]],expected:[['A',0]]},
  {input:[],expected:[]}
 ]
},
{
 id:'py-17',type:'python',key:'de',stage:1,level:2,minutes:12,
 title:'Tách bản tin phát lại khỏi xung đột',skill:'Cách ly sự kiện có nhiều nội dung',
 brief:'Các dòng [nguồn, event_id, số tiền có dấu] chưa sắp xếp. Cùng khóa (nguồn, event_id) và cùng số tiền là phát lại, chỉ tính một lần. Nếu một khóa gắn với nhiều số tiền khác nhau, loại toàn bộ khóa đó, kể cả bản đến đầu tiên. Trả [số khóa hợp lệ, tổng tiền hợp lệ, số khóa cách ly]. Cùng event_id ở hai nguồn là hai khóa riêng.',
 hints:['Nhóm các giá trị phân biệt theo khóa trước khi cộng.','Một khóa có hai hay ba giá trị khác nhau đều chỉ tính một lần cách ly.'],
 why:'Chọn tùy ý bản đầu hoặc cuối khi cùng mã sự kiện có hai nội dung làm kết quả phụ thuộc thứ tự chạy lại.',
 starter:`def solve(rows):
    groups = {}
    return [0, 0, 0]`,
 solution:`def solve(rows):
    groups = {}
    for source, eid, amount in rows:
        groups.setdefault((source, eid), set()).add(amount)
    good = [sum(values) for values in groups.values() if len(values) == 1]
    return [len(good), sum(good), len(groups) - len(good)]`,
 cases:[
  {input:[['HN',1,20],['HN',1,20],['DN',1,30],['DN',1,40]],expected:[1,20,1]},
  {input:[['B',8,0],['B',9,0],['A',8,-20]],expected:[3,-20,0]},
  {input:[['B',1,3],['B',1,4],['B',1,3],['B',1,5]],expected:[0,0,1]},
  {input:[['A',8,-1],['A',9,1],['A',8,-1],['C',8,4]],expected:[3,4,0]},
  {input:[],expected:[0,0,0]}
 ]
},
{
 id:'py-18',type:'algorithm',key:'de',stage:1,level:2,minutes:16,
 title:'Chia đợt chạy lại theo phụ thuộc',skill:'Sắp xếp tô pô theo lớp',
 brief:'Mỗi dòng [tác vụ, điều kiện] nghĩa là tác vụ chỉ chạy sau khi điều kiện hoàn tất. Chuỗi rỗng ở cột hai chỉ dùng để khai báo một tác vụ. Mọi tên không rỗng ở cả hai cột đều phải chạy một lần, dù cạnh bị lặp. Mỗi đợt chạy đồng thời mọi tác vụ đã sẵn sàng từ cuối đợt trước. Trả danh sách các đợt, tên trong mỗi đợt xếp tăng dần. Nếu có vòng phụ thuộc ở bất kỳ đâu, trả chuỗi "CYCLE" cho toàn bộ kế hoạch.',
 hints:['Dùng từ điển ánh xạ tác vụ tới tập điều kiện và một tập đã xong.','Chốt toàn bộ đợt trước khi cập nhật tập đã xong. Nếu chưa xong mà không có tác vụ sẵn sàng, xem lại vòng phụ thuộc.'],
 why:'Bỏ sót điều kiện hoặc chạy qua một vòng phụ thuộc có thể công bố bảng tổng hợp trên bản dữ liệu chưa hoàn chỉnh.',
 starter:`def solve(rows):
    needs = {}
    return []`,
 solution:`def solve(rows):
    needs = {}
    for job, dep in rows:
        needs.setdefault(job, set())
        if dep:
            needs[job].add(dep)
            needs.setdefault(dep, set())
    done, waves = set(), []
    while len(done) < len(needs):
        wave = sorted(k for k in needs if k not in done and needs[k].issubset(done))
        if not wave:
            return "CYCLE"
        waves.append(wave)
        done.update(wave)
    return waves`,
 cases:[
  {input:[['mart','sales'],['mart','fees'],['sales','raw'],['fees','raw']],expected:[['raw'],['fees','sales'],['mart']]},
  {input:[['B','A'],['A','B'],['C','']],expected:'CYCLE'},
  {input:[['D','B'],['C','A'],['D','B'],['F',''],['D','C']],expected:[['A','B','F'],['C'],['D']]},
  {input:[['X','X']],expected:'CYCLE'},
  {input:[],expected:[]}
 ]
},
{
 id:'py-19',type:'algorithm',key:'de',stage:2,level:3,minutes:18,
 title:'Ước lượng tài nguyên cho đợt chốt sổ',skill:'Quét mốc thời gian và tải cực đại',
 brief:'Mỗi lệnh [phút bắt đầu, phút kết thúc, số luồng cần] giữ số luồng dương cố định trong khoảng gồm đầu, loại cuối. Lệnh bắt đầu và kết thúc cùng phút không dùng tài nguyên. Các lệnh giống nhau vẫn độc lập. Trả [tải cực đại, phút đầu đạt đỉnh, tổng số phút ở mức đỉnh] trên toàn lịch, kể cả các khoảng đỉnh rời nhau. Nếu không phát sinh tải, trả [0,0,0]. Các mốc có thể cách nhau hàng triệu phút, không duyệt từng phút.',
 hints:['Ghi biến thiên dương khi bắt đầu và âm khi kết thúc, cộng các thay đổi chung thời điểm.','Tải sau mốc hiện tại áp dụng đến mốc tiếp theo. Đặt lại tổng thời lượng khi gặp mức cao hơn.'],
 why:'Đếm chồng hai lệnh vừa giao ca làm tăng dự toán, còn bỏ qua đỉnh thứ hai sẽ đánh giá thiếu thời gian cần cấp thêm tài nguyên.',
 starter:`def solve(rows):
    changes = {}
    return [0, 0, 0]`,
 solution:`def solve(rows):
    changes = {}
    for start, stop, slots in rows:
        changes[start] = changes.get(start, 0) + slots
        changes[stop] = changes.get(stop, 0) - slots
    load = peak = first = duration = 0
    times = sorted(changes)
    for i in range(len(times) - 1):
        t = times[i]
        load += changes[t]
        if load > peak:
            peak, first, duration = load, t, 0
        if load == peak and load > 0:
            duration += times[i + 1] - t
    return [peak, first, duration]`,
 cases:[
  {input:[[0,10,2],[3,7,1],[12,14,3]],expected:[3,3,6]},
  {input:[[4,8,5],[2,4,5],[3,3,9]],expected:[5,2,6]},
  {input:[[0,10000000,2],[10,13,1],[10,13,1]],expected:[4,10,3]},
  {input:[[3,3,7]],expected:[0,0,0]},
  {input:[],expected:[0,0,0]}
 ]
},
{
 id:'py-20',type:'python',key:'ds',stage:0,level:1,minutes:8,
 title:'Đếm nhầm lẫn trong danh sách cảnh báo',skill:'Ma trận nhầm lẫn tại một ngưỡng',
 brief:'Nhóm hỗ trợ chỉ gọi khách có điểm rủi ro ít nhất 70 trên 100. Mỗi dòng [điểm khi ra quyết định, có lỗi trong 48 giờ] đại diện một khách. Nhãn 1 nghĩa là có lỗi, 0 là không và -1 là chưa đủ thời gian đánh giá. Loại nhãn -1 khỏi ma trận. Trả [gọi đúng người có lỗi, gọi nhầm, bỏ sót người có lỗi, không gọi và không lỗi, số khách chưa đủ kỳ].',
 hints:['Xử lý nhãn -1 trước khi xét quyết định gọi.','Xét bốn tổ hợp của điểm đạt ngưỡng hoặc không và nhãn 1 hoặc 0.'],
 why:'Xem người chưa đủ kỳ như người không gặp lỗi sẽ làm tăng giả số lần gọi nhầm.',
 starter:`def solve(rows):
    tp = fp = fn = tn = pending = 0
    return [tp, fp, fn, tn, pending]`,
 solution:`def solve(rows):
    tp = fp = fn = tn = pending = 0
    for score, label in rows:
        if label == -1:
            pending += 1
        elif score >= 70:
            if label:
                tp += 1
            else:
                fp += 1
        elif label:
            fn += 1
        else:
            tn += 1
    return [tp, fp, fn, tn, pending]`,
 cases:[
  {input:[[70,1],[69,1],[95,0],[11,0],[90,-1]],expected:[1,1,1,1,1]},
  {input:[[100,-1],[0,-1]],expected:[0,0,0,0,2]},
  {input:[[0,1],[1,1],[100,1],[70,0],[70,0]],expected:[1,2,2,0,0]},
  {input:[[69,0],[10,0],[0,0]],expected:[0,0,0,3,0]},
  {input:[],expected:[0,0,0,0,0]}
 ]
},
{
 id:'py-21',type:'python',key:'ds',stage:0,level:2,minutes:12,
 title:'Sửa cách tách mẫu khách mới',skill:'Debug Python · Chia mẫu theo thời gian và tài khoản',
 brief:'Dữ liệu [uid, ngày dự đoán, ngày có nhãn] không theo thứ tự. Mục tiêu là đánh giá mô hình trên khách chưa xuất hiện trước ngày 21. Huấn luyện chỉ dùng các dòng dự đoán trước ngày 21 có nhãn trước ngày 21. Tập kiểm tra lấy mọi dòng dự đoán từ ngày 21 trở đi của khách chưa từng có dòng dự đoán trước ngày 21, kể cả khi dòng cũ có nhãn muộn. Tới thời điểm đánh giá mọi nhãn đã có. Trả [số dòng huấn luyện, số dòng kiểm tra, số dòng còn lại].',
 hints:['Phải nhớ cả khách từng xuất hiện nhưng chưa có nhãn vào ngày chốt.','Tạo tập khách cũ trước khi phân loại các dòng. Đếm dòng chứ không đếm uid.'],
 why:'Dùng nhãn chưa có lúc huấn luyện hoặc cho khách quen vào tập khách mới có thể làm chỉ số kiểm tra lạc quan giả.',
 starter:`def solve(rows):
    train = sum(1 for uid, day, label_day in rows if day < 21)
    return [train, len(rows) - train, 0]`,
 solution:`def solve(rows):
    prior = {uid for uid, day, label_day in rows if day < 21}
    train, test = 0, 0
    for uid, day, label_day in rows:
        if day < 21 and label_day < 21:
            train += 1
        elif day >= 21 and uid not in prior:
            test += 1
    return [train, test, len(rows) - train - test]`,
 cases:[
  {input:[['A',21,22],['A',20,21],['B',10,13],['C',21,23]],expected:[1,1,2]},
  {input:[['X',25,28],['X',21,22],['Y',30,31]],expected:[0,3,0]},
  {input:[['X',10,20],['X',19,20],['X',22,25],['Y',19,22]],expected:[2,0,2]},
  {input:[['X',20,20],['Y',20,21],['Z',21,21]],expected:[1,1,1]},
  {input:[],expected:[0,0,0]}
 ]
},
{
 id:'py-22',type:'python',key:'ds',stage:1,level:2,minutes:13,
 title:'Đánh giá sai số dự báo trên bảng nén',skill:'Điểm Brier có trọng số',
 brief:'Để tránh xuất dữ liệu từng khách, đội mô hình gửi [điểm dự báo phần trăm nguyên, số khách, số khách thực sự thanh toán]. Mỗi khách chỉ thuộc một dòng. Với khách có nhãn y bằng 0 hoặc 1 và dự báo p bằng điểm chia 100, sai số là (p − y)². Trả trung bình sai số trên toàn bộ khách nhân 10000, bỏ phần lẻ. Trả -1 nếu không có khách. Không bung dữ liệu thành từng khách và tránh sai số làm tròn bằng tính toán số nguyên.',
 hints:['Trong mỗi nhóm, tách số khách có nhãn 1 và 0.','Nhân 10000 tương đương tính bình phương của điểm nguyên trừ 100 hoặc 0 trước khi gộp.'],
 why:'Mô hình dự báo đúng thứ tự ưu tiên vẫn có thể dự báo sai xác suất, dẫn tới dự trù sai số giao dịch.',
 starter:`def solve(rows):
    loss = count = 0
    return -1`,
 solution:`def solve(rows):
    loss = count = 0
    for score, n, paid in rows:
        loss += paid * (100 - score) ** 2 + (n - paid) * score ** 2
        count += n
    return loss // count if count else -1`,
 cases:[
  {input:[[80,10,8],[20,10,2]],expected:1600},
  {input:[[100,1,0],[0,9,0],[50,0,0]],expected:1000},
  {input:[[100,9,9],[0,3,0]],expected:0},
  {input:[[30,3,1],[0,4,0]],expected:957},
  {input:[[60,0,0]],expected:-1},
  {input:[],expected:-1}
 ]
},
{
 id:'py-23',type:'algorithm',key:'ds',stage:1,level:2,minutes:15,
 title:'Đo độ chính xác hai gợi ý đầu',skill:'Xếp hạng theo người dùng và xử lý hòa điểm',
 brief:'Mỗi dòng [uid, mã sản phẩm, điểm, nhãn mua 0 hoặc 1] là một ứng viên từ một bộ gợi ý. Nếu trùng cặp người và sản phẩm, giữ điểm cao nhất, nhãn luôn giống nhau. Với mỗi người lấy hai sản phẩm điểm cao nhất, hòa thì mã tăng dần. Chỗ trống tính là không mua. Trả [tổng số gợi ý được mua trong hai vị trí đầu của tất cả người dùng, tổng số vị trí cần lấp, số người thiếu ứng viên].',
 hints:['Khử trùng mã sản phẩm trong phạm vi từng người trước khi sắp xếp.','Mỗi người xuất hiện trong dữ liệu đóng góp đúng hai vị trí kể cả khi chỉ có một sản phẩm.'],
 why:'Cho một sản phẩm chiếm hai vị trí hoặc loại người thiếu ứng viên sẽ làm lệch đánh giá trước khi triển khai gợi ý.',
 starter:`def solve(rows):
    users = {}
    return [0, 0, 0]`,
 solution:`def solve(rows):
    users = {}
    for uid, item, score, bought in rows:
        scores = users.setdefault(uid, {})
        if item not in scores or score > scores[item][0]:
            scores[item] = (score, bought)
    hits, missing = 0, 0
    for scores in users.values():
        if len(scores) < 2:
            missing += 1
        top = sorted(scores, key=lambda item: (-scores[item][0], item))[:2]
        hits += sum(scores[item][1] for item in top)
    return [hits, 2 * len(users), missing]`,
 cases:[
  {input:[[1,'A',2,1],[1,'B',7,0],[1,'C',4,0],[1,'A',9,1],[2,'A',3,1]],expected:[2,4,1]},
  {input:[[1,'C',5,1],[1,'B',5,0],[1,'A',5,0]],expected:[0,2,0]},
  {input:[[1,'A',1,1],[1,'A',1,1],[2,'A',6,0],[2,'B',5,1]],expected:[2,4,1]},
  {input:[[1,'X',-1,1],[1,'Y',-2,1],[1,'Z',-3,0]],expected:[2,2,0]},
  {input:[],expected:[0,0,0]}
 ]
},
{
 id:'py-24',type:'algorithm',key:'ds',stage:2,level:3,minutes:19,
 title:'Chọn ngưỡng cảnh báo trong hạn mức',skill:'Tối ưu chi phí trên nhóm đồng điểm',
 brief:'Dòng đầu [số cuộc gọi tối đa, chi phí mỗi cuộc, chi phí mỗi ca lỗi bị bỏ sót]. Các dòng sau [điểm nguyên từ 0 đến 100, nhãn lỗi 0 hoặc 1] là các khách riêng biệt trong tập kiểm định. Gọi tất cả người có điểm ít nhất bằng ngưỡng. Chỉ xét ngưỡng xuất hiện trong dữ liệu và 101 (không gọi). Không được tách nhóm đồng điểm. Trả [ngưỡng, số cuộc, tổng chi phí] thấp nhất trong hạn mức, hòa chọn ngưỡng cao hơn. Duyệt các mức điểm một lần sau khi nhóm.',
 hints:['Bắt đầu với phương án không gọi khách nào.','Khi hạ ngưỡng qua một điểm, thêm chi phí gọi cho cả nhóm và trừ chi phí bỏ sót cho người có lỗi trong nhóm.'],
 why:'Tối ưu riêng từng khách cùng điểm có thể cho phương án không thể triển khai bằng một ngưỡng duy nhất.',
 starter:`def solve(rows):
    capacity, call, miss = rows[0]
    return [101, 0, 0]`,
 solution:`def solve(rows):
    capacity, call, miss = rows[0]
    groups = {}
    cost = 0
    for score, label in rows[1:]:
        group = groups.setdefault(score, [0, 0])
        group[0] += 1
        group[1] += label
        cost += label * miss
    best, used = [101, 0, cost], 0
    for score in sorted(groups, reverse=True):
        n, labels = groups[score]
        used += n
        if used > capacity:
            break
        cost += n * call - labels * miss
        if cost < best[2]:
            best = [score, used, cost]
    return best`,
 cases:[
  {input:[[3,2,8],[80,1],[90,0],[80,1],[40,1]],expected:[80,3,14]},
  {input:[[1,2,8],[90,1],[90,1],[70,1]],expected:[101,0,24]},
  {input:[[4,2,4],[100,1],[40,0],[40,1],[20,0]],expected:[100,1,6]},
  {input:[[5,5,5],[100,1],[90,1]],expected:[101,0,10]},
  {input:[[2,1,9],[0,1],[50,1]],expected:[0,2,2]},
  {input:[[0,2,9]],expected:[101,0,0]}
 ]
}
);
