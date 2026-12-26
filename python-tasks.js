'use strict';
// Small, independent fixtures anchored in the nine WorkTrial handoffs.
// The first example illustrates the contract. Later examples contain edge conditions.
window.PY_TASKS = [
{
 id:'py-1',type:'python',key:'da',stage:0,level:1,minutes:8,
 title:'Tính doanh số từ dòng hàng',skill:'Lọc dữ liệu và phân biệt đơn',
 brief:'Nhi muốn biết số đơn đã giao và doanh số sau ưu đãi của tuần 9–15/11. Mỗi dòng là [mã đơn, ngày giao trong tháng 11, trạng thái, số lượng, đơn giá, giảm giá của cả dòng]. Chỉ tính delivered, gồm cả hai ngày biên. Mỗi dòng hàng xuất hiện đúng một lần. Trả [số đơn khác nhau, tổng tiền sau giảm] theo đồng, trước hoàn và phí.',
 hints:['Lọc ngày giao và trạng thái trước khi lưu mã đơn.','Một đơn có thể đóng góp nhiều dòng tiền. Trừ giảm giá sau khi nhân số lượng với đơn giá.'],
 why:'Nếu đếm từng dòng hàng như một đơn, số đơn sẽ phình ra và giá trị trung bình trên đơn bị kéo xuống.',
 starter:`def solve(rows):
    orders = set()
    total = 0
    # Lọc và cộng tại đây
    return [len(orders), total]`,
 solution:`def solve(rows):
    orders = set()
    total = 0
    for oid, day, state, qty, price, discount in rows:
        if state == "delivered" and 9 <= day <= 15:
            orders.add(oid)
            total += qty * price - discount
    return [len(orders), total]`,
 cases:[
  {input:[['D1',9,'delivered',2,40000,5000],['D1',9,'delivered',1,15000,0],['D2',10,'cancelled',1,60000,0]],expected:[1,90000]},
  {input:[['D1',8,'delivered',1,50000,0],['D2',15,'delivered',3,10000,3000],['D3',16,'delivered',1,6000,0],['D4',12,'delivered',2,5000,10000]],expected:[2,27000]},
  {input:[],expected:[0,0]},
  {input:[['D5',10,'delivered',1,1000,0],['D5',10,'delivered',1,1000,0]],expected:[1,2000]}
 ]
},
{
 id:'py-2',type:'python',key:'da',stage:1,level:2,minutes:11,
 title:'Sửa mã cộng hoàn tiền D7',skill:'Debug Python · Khử bản tin lặp',
 brief:'Sửa hàm do trợ lý viết cho kênh LIVE. Mỗi dòng là [mã hoàn, số ngày kể từ khi giao, trạng thái, tiền hoàn]. Tính tổng tiền approved từ ngày 0 đến hết ngày 6. Cùng mã hoàn có thể được gửi lại với nội dung giống hệt. Hai mã khác nhau vẫn hợp lệ dù số tiền bằng nhau. Trả một số nguyên đồng.',
 hints:['Kiểm tra hai giao dịch bằng tiền nhau nhưng khác mã.','Bảy ngày bắt đầu ở ngày 0. Điều gì xảy ra ở ngày -1 và ngày 7?'],
 why:'Gộp theo số tiền có thể che khuất các lượt hoàn hợp lệ, khiến đội LIVE tăng ngân sách khi chưa đạt điều kiện.',
 starter:`def solve(rows):
    amounts = set()
    for rid, age, state, amount in rows:
        if age <= 7 and state == "approved":
            amounts.add(amount)
    return sum(amounts)`,
 solution:`def solve(rows):
    by_id = {}
    for rid, age, state, amount in rows:
        if 0 <= age < 7 and state == "approved":
            by_id[rid] = amount
    return sum(by_id.values())`,
 cases:[
  {input:[['R1',0,'approved',25000],['R2',6,'approved',25000],['R1',0,'approved',25000]],expected:50000},
  {input:[['R7',7,'approved',6000],['R3',-1,'approved',9000],['R5',4,'pending',2000]],expected:0},
  {input:[['R1',1,'approved',7000],['R1',1,'approved',7000],['R3',2,'approved',40000]],expected:47000},
  {input:[],expected:0}
 ]
},
{
 id:'py-3',type:'algorithm',key:'da',stage:2,level:2,minutes:14,
 title:'Truy vết ví lệch theo đơn',skill:'Gom nhóm và sắp xếp ngoại lệ',
 brief:'Phúc đã lọc các đơn có ghi ví. Mỗi dòng là [mã đơn, tiền kỳ vọng của cả đơn, một bút toán có dấu]. Kỳ vọng lặp lại giống nhau trên các dòng cùng đơn. Cộng bút toán rồi trừ kỳ vọng đúng một lần cho mỗi đơn. Trả danh sách [mã đơn, lệch có dấu] chỉ với đơn lệch, xếp giảm dần theo trị tuyệt đối, hòa thì tăng dần theo mã.',
 hints:['Lệch của một đơn có thể khởi tạo bằng số đối của kỳ vọng.','Dùng khóa sắp xếp gồm hai phần. Thử hai đơn lệch trái dấu nhưng bằng độ lớn.'],
 why:'Tổng ví có thể khớp dù hai đơn bị ghi sai ngược chiều. Bộ phận đối soát cần mã đơn và dấu của từng khoản để mở yêu cầu.',
 starter:`def solve(rows):
    delta = {}
    # Lập bảng chênh lệch theo mã
    return []`,
 solution:`def solve(rows):
    delta = {}
    for oid, expected, entry in rows:
        delta[oid] = delta.get(oid, -expected) + entry
    result = [[oid, value] for oid, value in delta.items() if value != 0]
    return sorted(result, key=lambda pair: (-abs(pair[1]), pair[0]))`,
 cases:[
  {input:[['B',80000,73000],['A',90000,100000],['A',90000,-3000]],expected:[['A',7000],['B',-7000]]},
  {input:[['A',-8000,92000],['C',0,200],['B',100,60],['A',-8000,-100000],['D',7000,0]],expected:[['D',-7000],['C',200],['B',-40]]},
  {input:[['A',10000,11000],['A',10000,-1000]],expected:[]},
  {input:[['Z',1,6],['M',6,1],['B',10,15]],expected:[['B',5],['M',-5],['Z',5]]}
 ]
},
{
 id:'py-4',type:'algorithm',key:'de',stage:0,level:2,minutes:15,
 title:'Khôi phục đơn khi luồng CDC đến trễ',skill:'Bảng băm và phiên bản nguồn',
 brief:'Đầu vào theo thứ tự kho nhận, mỗi dòng là [cửa hàng, mã đơn, seq, thao tác, giá trị đồng]. Mã đơn có thể trùng giữa các cửa hàng. Với từng cặp cửa hàng và mã, lấy seq cao nhất. Các bản cùng seq giống nhau. UPSERT thay cả giá trị, DELETE xóa đơn. Một UPSERT mới hơn có thể khôi phục đơn. Trả [số đơn còn hiệu lực, tổng giá trị] sau một lượt đọc, không sắp xếp luồng.',
 hints:['Dùng cặp (shop, order_id) làm khóa.','Nếu gặp DELETE, vẫn cần nhớ seq của nó để loại bản cũ đến muộn.'],
 why:'Xóa luôn dấu vết phiên bản khi nhận DELETE có thể làm đơn đã hủy xuất hiện trở lại sau khi đồng bộ.',
 starter:`def solve(rows):
    latest = {}
    # Lưu phiên bản cao nhất cho mỗi khóa
    return [0, 0]`,
 solution:`def solve(rows):
    latest = {}
    for shop, oid, seq, op, amount in rows:
        key = (shop, oid)
        if key not in latest or seq > latest[key][0]:
            latest[key] = (seq, op, amount)
    active = [value for seq, op, value in latest.values() if op == "UPSERT"]
    return [len(active), sum(active)]`,
 cases:[
  {input:[['HN',7,3,'DELETE',0],['HN',7,1,'UPSERT',80000],['DN',7,1,'UPSERT',39000]],expected:[1,39000]},
  {input:[['DN',2,8,'UPSERT',25000],['DN',2,5,'DELETE',0],['DN',2,8,'UPSERT',25000],['HN',2,1,'UPSERT',3000]],expected:[2,28000]},
  {input:[['HN',5,2,'UPSERT',4000],['HN',5,4,'DELETE',0],['HN',5,2,'UPSERT',4000]],expected:[0,0]},
  {input:[['HN',9,1,'UPSERT',1000],['HN',9,2,'UPSERT',0]],expected:[1,0]}
 ]
},
{
 id:'py-5',type:'algorithm',key:'de',stage:1,level:3,minutes:16,
 title:'Lập lịch chạy bù trong giới hạn ba ngày',skill:'Hợp nhất khoảng và giới hạn tải',
 brief:'Đội kho gửi các khoảng ngày bị ảnh hưởng trong cùng tháng, mỗi dòng [ngày đầu, ngày cuối] lấy cả hai đầu. Các khoảng có thể chồng lấn hoặc liền kề. Mỗi lệnh chạy bù nhận tối đa 3 ngày liên tiếp. Trả danh sách lệnh [từ, đến] theo thời gian, chỉ bao phủ ngày cần sửa, mỗi ngày đúng một lần. Mỗi lệnh lấy nhiều ngày liên tiếp nhất có thể từ ngày chưa xử lý sớm nhất.',
 hints:['Hợp nhất cả khoảng chồng lấn và khoảng sát nhau trước khi chia lệnh.','Có thể dùng tập ngày rồi duyệt theo thứ tự tăng dần vì một tháng chỉ có tối đa 31 ngày.'],
 why:'Chạy trùm cả khoảng có thể ghi đè phân vùng đã khóa. Chạy hai lần cùng ngày cũng lãng phí phần tải dự phòng.',
 starter:`def solve(rows):
    jobs = []
    # Hợp nhất ngày rồi chia lô
    return jobs`,
 solution:`def solve(rows):
    days = set()
    for start, end in rows:
        days.update(range(start, end + 1))
    jobs = []
    for day in sorted(days):
        if jobs and jobs[-1][1] + 1 == day and day - jobs[-1][0] < 3:
            jobs[-1][1] = day
        else:
            jobs.append([day, day])
    return jobs`,
 cases:[
  {input:[[13,15],[12,14],[17,18]],expected:[[12,14],[15,15],[17,18]]},
  {input:[[9,9],[1,3],[2,5],[6,8],[1,3]],expected:[[1,3],[4,6],[7,9]]},
  {input:[[30,30],[28,28],[31,31]],expected:[[28,28],[30,31]]},
  {input:[],expected:[]}
 ]
},
{
 id:'py-6',type:'python',key:'de',stage:2,level:2,minutes:12,
 title:'Sửa cổng phát hành báo cáo',skill:'Debug Python · Kiểm soát chất lượng',
 brief:'Bản thử thu gọn phải có đúng một dòng cho mỗi cặp ngày 12, 13 và cửa hàng HN, DN. Dòng gồm [ngày, cửa hàng, số đơn ứng viên, số đơn sổ, tiền ứng viên, tiền sổ]. Trả "GO" nếu đủ đúng bốn khóa, số đơn và tiền đều khớp tại từng khóa. Nếu không, trả "HOLD". Sửa hàm đang được dùng trong lịch chạy.',
 hints:['Đủ bốn dòng chưa có nghĩa là đủ bốn khóa.','Kiểm tra từng cặp số đơn và tiền trước khi quyết định.'],
 why:'Báo cáo bằng tổng tiền vẫn có thể gửi sai số cho từng cửa hàng hoặc bỏ sót ngày. Cần dừng ở cấp phát hành.',
 starter:`def solve(rows):
    if len(rows) == 4 and sum(r[4] - r[5] for r in rows) == 0:
        return "GO"
    return "HOLD"`,
 solution:`def solve(rows):
    needed = {(day, shop) for day in [12, 13] for shop in ["HN", "DN"]}
    for day, shop, count, ref_count, amount, ref_amount in rows:
        key = (day, shop)
        if key not in needed or count != ref_count or amount != ref_amount:
            return "HOLD"
        needed.remove(key)
    return "HOLD" if needed else "GO"`,
 cases:[
  {input:[[12,'DN',2,2,8000,9000],[12,'HN',1,1,5000,4000],[13,'HN',0,0,0,0],[13,'DN',1,1,1000,1000]],expected:'HOLD'},
  {input:[[13,'DN',1,1,200,200],[12,'DN',0,0,0,0],[12,'HN',1,1,700,700],[13,'HN',1,1,600,600]],expected:'GO'},
  {input:[[12,'DN',2,2,8000,8000],[12,'HN',1,1,5000,5000],[13,'HN',0,0,0,0],[13,'HN',0,0,0,0]],expected:'HOLD'},
  {input:[[12,'DN',2,1,8000,8000],[12,'HN',1,1,5000,5000],[13,'HN',0,0,0,0],[13,'DN',1,1,1000,1000]],expected:'HOLD'},
  {input:[],expected:'HOLD'}
 ]
},
{
 id:'py-7',type:'python',key:'ds',stage:0,level:1,minutes:8,
 title:'Đo độ phủ log thí nghiệm',skill:'Mẫu số và tập người dùng',
 brief:'Mỗi dòng là [uid, nhóm A hoặc B, loại bản tin]. Mọi tài khoản có một bản tin assign, có thể có nhiều bản tin view, thứ tự bất kỳ. Nhóm của mỗi tài khoản cố định. Trả [số người được phân A, số người A từng xem, số người được phân B, số người B từng xem]. Đếm người, kể cả những người không xem màn hình.',
 hints:['Mỗi nhóm có thể dùng hai tập uid, một cho assign và một cho view.','Bản tin view có thể tới trước bản tin assign.'],
 why:'Nếu chỉ phân tích người có log, một lỗi ghi nhận ở B có thể khiến tỷ lệ chuyển đổi có vẻ cao hơn thực tế.',
 starter:`def solve(rows):
    assigned = {"A": set(), "B": set()}
    viewed = {"A": set(), "B": set()}
    return [0, 0, 0, 0]`,
 solution:`def solve(rows):
    assigned = {"A": set(), "B": set()}
    viewed = {"A": set(), "B": set()}
    for uid, group, kind in rows:
        if kind == "assign":
            assigned[group].add(uid)
        else:
            viewed[group].add(uid)
    return [len(assigned["A"]), len(viewed["A"]), len(assigned["B"]), len(viewed["B"])]`,
 cases:[
  {input:[[1,'A','assign'],[2,'B','assign'],[1,'A','view'],[1,'A','view']],expected:[1,1,1,0]},
  {input:[[3,'B','view'],[2,'B','assign'],[3,'B','assign'],[1,'A','assign']],expected:[1,0,2,1]},
  {input:[[1,'A','assign'],[2,'A','assign']],expected:[2,0,0,0]},
  {input:[],expected:[0,0,0,0]}
 ]
},
{
 id:'py-8',type:'python',key:'ds',stage:1,level:2,minutes:12,
 title:'Sửa lỗi đếm chuyển đổi trong 48 giờ',skill:'Debug Python · Thời điểm sự kiện',
 brief:'Mỗi bản tin là [uid, phút bắt đầu, phút xảy ra, phút kho nhận, kết quả]. Chỉ dùng bản tin kho nhận trước phút 24480. Thời điểm xảy ra phải từ lúc bắt đầu đến trước khi đủ 2880 phút. Trả [số người có paid, số người có technical_error, số người có cả hai]. Một người có thể thử nhiều lần, bản tin có thể gửi lại. Bỏ qua declined.',
 hints:['Điều kiện đóng dữ liệu và điều kiện cửa sổ đo áp dụng lên hai cột khác nhau.','Tạo hai tập uid độc lập, sau đó lấy phần giao.'],
 why:'Một người trả tiền thành công sau khi gặp lỗi vẫn làm phát sinh nhu cầu hỗ trợ. Gán cho họ một trạng thái duy nhất sẽ giấu sự cố.',
 starter:`def solve(rows):
    paid, errors = [], []
    for uid, start, event, loaded, kind in rows:
        if loaded - start <= 2880:
            if kind == "paid":
                paid.append(uid)
            else:
                errors.append(uid)
    return [len(paid), len(errors), 0]`,
 solution:`def solve(rows):
    paid, errors = set(), set()
    for uid, start, event, loaded, kind in rows:
        if loaded >= 24480 or not (0 <= event - start < 2880):
            continue
        if kind == "paid":
            paid.add(uid)
        elif kind == "technical_error":
            errors.add(uid)
    return [len(paid), len(errors), len(paid & errors)]`,
 cases:[
  {input:[[1,10,10,12,'technical_error'],[1,10,20,22,'paid'],[1,10,20,33,'paid'],[2,10,25,30,'declined']],expected:[1,1,1]},
  {input:[[1,10,2889,3100,'paid'],[2,10,2890,2900,'technical_error'],[3,10,9,12,'paid']],expected:[1,0,0]},
  {input:[[1,20000,20001,24480,'paid'],[2,20000,20003,24479,'technical_error'],[2,20000,20003,24479,'technical_error']],expected:[0,1,0]},
  {input:[],expected:[0,0,0]}
 ]
},
{
 id:'py-9',type:'python',key:'ds',stage:2,level:3,minutes:18,
 title:'Kiểm tra hai ngưỡng mở rộng A/B',skill:'Khoảng tin cậy và điều kiện phát hành',
 brief:'Nhận hai dòng theo thứ tự A rồi B, mỗi dòng [số tài khoản, số người đã trả tiền, số người gặp lỗi kỹ thuật]. Mẫu đủ lớn, đã khóa sổ. Với từng chỉ số, p là tỷ lệ từ 0 tới 1, D = pB − pA, SE = căn bậc hai của pA(1−pA)/nA + pB(1−pB)/nB. Trả "GO" khi D − 1.96 × SE của thanh toán lớn hơn 0.01 và D + 1.645 × SE của lỗi nhỏ hơn 0.02. Còn lại trả "HOLD". Không làm tròn trung gian.',
 hints:['Có thể lấy căn bậc hai bằng x ** 0.5. Mỗi tỷ lệ cần mẫu số của chính nhóm đó.','Giới hạn thanh toán là cận dưới, giới hạn rủi ro là cận trên. Hai điều kiện phải đồng thời đúng.'],
 why:'Chỉ nhìn vào mức tăng chuyển đổi trung bình có thể dẫn đến mở rộng khi chưa loại trừ được nguy cơ quá tải hỗ trợ.',
 starter:`def solve(rows):
    a, b = rows
    # Kiểm tra cả chuyển đổi và lỗi
    return "HOLD"`,
 solution:`def solve(rows):
    a, b = rows
    def bound(i, z):
        pa = a[i] / a[0]
        pb = b[i] / b[0]
        se = (pa * (1 - pa) / a[0] + pb * (1 - pb) / b[0]) ** 0.5
        return pb - pa + z * se
    if bound(1, -1.96) > 0.01 and bound(2, 1.645) < 0.02:
        return "GO"
    return "HOLD"`,
 cases:[
  {input:[[1000,200,20],[1000,250,32]],expected:'HOLD'},
  {input:[[2000,400,45],[4000,1100,90]],expected:'GO'},
  {input:[[1000,200,20],[1000,240,20]],expected:'HOLD'},
  {input:[[3000,600,90],[2000,500,40]],expected:'GO'},
  {input:[[2000,400,30],[2000,550,120]],expected:'HOLD'}
 ]
}
];
