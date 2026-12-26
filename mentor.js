// Ví dụ để đối chiếu sau khi nộp. Phần viết vẫn cần người hướng dẫn đọc.
window.mentorNotes = {
  analyst: {
    sample: 'Chị Lan, em đề nghị rà soát tuyến ngoại thành và khoan đề xuất phạt. Tuần 2 có 1.724/2.000 đơn đúng hẹn (86,2%), giảm 5,8 điểm phần trăm. Cả hai tuyến đều cải thiện nhưng tỷ trọng ngoại thành tăng từ 20% lên 70%. Giữ cơ cấu cũ thì tỷ lệ đạt 93,2%. Dù cả 40 đơn thiếu giờ đều đúng hẹn, tổng cũng chỉ đạt 86,5%. Nhờ Minh đối soát giờ giao và mua hàng xác nhận điều khoản phạt.',
    why: [
      'Lan cần số thực tế để quyết định mở rà soát. Mốc 90% chưa đủ để kết luận đối tác vi phạm hợp đồng.',
      'Áp trọng số cũ cho hai tỷ lệ mới (80% × 96% + 20% × 82%) giúp mua hàng thấy tác động của việc đổi cơ cấu đơn.'
    ],
    challenge: 'Nếu mua hàng muốn thay 86,2% trên bảng điều hành bằng 93,2%, em sẽ giải thích thế nào về trải nghiệm của khách tuần này?',
    pitfall: 'Chia 1.724 cho cả 2.040 đơn ngầm coi mọi đơn thiếu giờ đều trễ.'
  },
  analyst2: {
    sample: 'Chị Lan và nhóm mua hàng, đề nghị bật cảnh báo khẩn. Bản 09:00 thay mức 86,2% của tuần 2 bằng 85,95% (1.749/2.035) sau khi kho xác minh thêm 25 đơn đúng hẹn và 10 đơn trễ. Nếu 5 đơn còn lại đều đúng hẹn, mức tốt nhất là 85,98%, vẫn dưới 86% dù màn hình hiện 86,0%. Minh đối soát trước 15 giờ. Nhờ mua hàng kiểm tra hợp đồng trước khi đề xuất xử lý.',
    why: [
      'Chỉ lấy bản mới nhất của từng lô. Tổng 25 + 10 + 5 khớp 40 đơn cần đối soát nên người nhận có thể kiểm tra phần thay đổi.',
      'So sánh 1.754/2.040 với ngưỡng trước khi làm tròn giúp Lan quyết định ngay cả khi kho chưa chốt hết.'
    ],
    challenge: 'Nếu kho phát hiện hai bản cùng mang số phiên bản cao nhất của một lô nhưng số liệu khác nhau, em cần hỏi Minh điều gì trước khi cập nhật?',
    pitfall: 'Cộng các phiên bản của cùng lô sẽ làm tăng giả số đơn đã xác minh.'
  },
  ba: {
    sample: 'Chị Mai, với ORD-218, chủ đơn đã đăng nhập được tự hủy toàn bộ đơn trên web đến hết giây 1.800 từ lúc tạo nếu kho còn Chờ xử lý. Máy chủ kiểm tra lại khi ghi. B03 đã trả tiền, lúc mở trang kho còn chờ nhưng đã chuyển sang đóng gói lúc 10:08:00. Khi nhận xác nhận lúc 10:08:03, hệ thống giữ nguyên đơn, báo lý do và không tạo lệnh hoàn. Nhờ Linh xác nhận thời gian tiền về với đối tác trước khi công bố.',
    why: [
      'Đặt hai mốc cách nhau ba giây giúp QA dựng lại tình huống màn hình của khách chưa kịp cập nhật.',
      'Kỹ sư cần biết cả kết quả trên đơn và số lệnh hoàn. Với đơn đã trả tiền được hủy hợp lệ, gửi lại cùng mã chỉ trả kết quả cũ, tổng cộng một lệnh hoàn.'
    ],
    challenge: 'Nếu B03 vẫn Chờ xử lý khi máy chủ nhận xác nhận và khách gửi lại cùng mã, khách thấy trạng thái gì khi đối tác chưa xác nhận hoàn?',
    pitfall: 'Hứa tiền về ngay khi tạo lệnh hoàn có thể khiến khách tưởng ngân hàng đã xử lý xong.'
  },
  ba2: {
    sample: 'Đội kỹ thuật giữ hạn 30 phút cho đơn cũ và đơn Thường. Chỉ đơn Nhanh tạo từ 10:00:00 hôm nay có hạn 600 giây, kể cả giây cuối. Kiểm tra kho khi ghi. C1 tạo lúc 09:59:59, kho còn chờ lúc 10:20 nên cho hủy và tạo một lệnh hoàn, gửi lại cùng mã vẫn chỉ một lệnh. C3 xác nhận ở giây 601 nên giữ đơn và không hoàn. Tách riêng C5 chờ chị Mai duyệt cách xử lý đơn thiếu dịch vụ.',
    why: [
      'Kỹ sư lấy nhóm dịch vụ và giờ tạo lưu trên đơn để chọn hạn. Kiểm tra trạng thái kho lúc hủy vẫn cần thiết vì kho có thể đã đóng gói.',
      'C5 đã qua 15 phút. Chọn mặc định một trong hai hạn sẽ tự quyết thay người duyệt về quyền hủy của khách.'
    ],
    challenge: 'Nếu C2 xác nhận đúng 10:10:00 nhưng kho chuyển sang đóng gói trước khi máy chủ ghi, em sẽ thêm tiêu chí nghiệm thu nào cho đơn và khoản hoàn?',
    pitfall: 'Áp cấu hình đang chạy cho mọi lượt hủy sẽ khiến C1 mất quyền đã được cam kết.'
  },
  qa: {
    sample: 'Chị Dương, em đề nghị giữ RC2 và mở lỗi mới cho Hỏa tốc. Trên giỏ thử web RC1, chọn Tiêu chuẩn, nhập 300000 rồi tính phí. Phí hiện 25.000 đ thay vì 0 đ theo AC1. Lặp lại trên RC2 đã ra 0 đ. Tuy nhiên cùng mức tiền hàng trên RC2, chọn Hỏa tốc rồi tính lại chỉ hiện 20.000 đ thay vì 45.000 đ theo AC2. Đề nghị thử lại hai phương thức ở 299.999, 300.000 và 300.001 đ sau khi sửa.',
    why: [
      'Ghi bản thử, phương thức và số tiền giúp kỹ sư tái hiện riêng từng lỗi. Hai quy tắc có kết quả mong đợi khác nhau.',
      'So phí ở hai phía cách ngưỡng một đồng giúp phát hiện lỗi chỉ xuất hiện ở đúng mức được miễn phí.'
    ],
    challenge: 'Nếu chỉ thử giỏ đúng 300.000 đ, em còn thiếu ca đối chứng nào? Em sẽ ghi kết quả gì để kỹ sư thấy lỗi xảy ra ở ngưỡng hay trên cả khoảng?',
    pitfall: 'Đóng phiếu AC1 rồi duyệt phát hành ngay sẽ bỏ qua chênh lệch 25.000 đ ở Hỏa tốc.'
  },
  qa2: {
    sample: 'Chị Dương, em đề nghị giữ RC3. Giỏ mới 300.000 đ, chọn Tiêu chuẩn và xem phí được 0 đ. Trong cùng giỏ, đổi sang Hỏa tốc rồi bấm Xem phí một lần thấy 20.000 đ thay vì 45.000 đ. Chọn thẳng Hỏa tốc ở giỏ mới cùng giá hoặc lặp chuỗi đổi ở 299.999 đ đều ra 45.000 đ. Chưa xác minh tiền thực thu. Nhờ kỹ thuật kiểm tra giao dịch thử, QA sẽ thử lại cả hai chiều chuyển trên bản sửa.',
    why: [
      'Giữ nguyên giá trị giỏ và đổi cách chọn giúp kỹ sư thấy vì sao thử riêng Hỏa tốc lại đạt.',
      'Thử bổ sung sau khi ghi kết quả lần đầu cho thấy bấm Xem phí lần nữa sẽ ra 45.000 đ. Cần lưu bằng chứng trước khi bấm tiếp.'
    ],
    challenge: 'Nếu chỉ nhận ảnh lần bấm cuối, em có thể quyết định phát hành thế nào? Cần thử thêm những giỏ đối chứng nào để kiểm tra quyết định ấy?',
    pitfall: 'Phí hiển thị thiếu 25.000 đ chưa chứng minh giao dịch thực thu thiếu đúng số đó.'
  },
  marketing: {
    sample: 'Chị Thảo, với đơn giá mỗi khách đủ chuẩn tuần trước là 120 nghìn ở Tìm kiếm và 200 nghìn ở Mạng xã hội, em đề xuất lần lượt 4,2 và 1,8 triệu đồng. Dự kiến 44 khách nếu đơn giá giữ nguyên. Mở rộng tệp có thể làm tăng chi phí. Sau 72 giờ, Tìm kiếm đã chi 1,6 triệu cho 8 khách đủ chuẩn, tức 200 nghìn mỗi khách, vượt ngưỡng 160 nghìn. Tạm dừng tăng chi và cùng Như rà truy vấn. Đề xuất thử lọc truy vấn trong 7 ngày, giữ cùng ngân sách và trang đích cho hai nhóm, so chi phí mỗi khách đủ chuẩn khi lô cuối đủ 72 giờ.',
    why: [
      'Dự báo 35 + 9 khách dựa trên số đã được Sales xác nhận. Dữ liệu mới dùng để quyết định có tiếp tục tăng chi sau khi chạy.',
      'Mức chi đã qua 1,5 triệu đồng và đơn giá vượt ngưỡng. Thử thay đổi riêng bộ lọc giúp đánh giá một giả thuyết về chất lượng khách.'
    ],
    challenge: 'Nếu lô mới chỉ chi 1,2 triệu đồng cho 6 khách đủ chuẩn, đã đủ điều kiện dừng tăng theo quy tắc của nhóm chưa?',
    pitfall: 'Lấy 50 lượt đăng ký làm mẫu số cho ra 32 nghìn đồng mỗi lượt, khiến nhóm bỏ qua chi phí tìm khách phù hợp.'
  },
  marketing2: {
    sample: 'Chị Thảo, em đề xuất giữ trần chi. Với các lô từ đủ 72 giờ, cùng chi 1,8 triệu đồng, A có 12 khách đủ chuẩn và B có 15. B rẻ hơn 20% (120 so với 150 nghìn đồng mỗi khách). Cả hai chưa đủ 20 khách. Khoản 1,8 triệu ở A3 và B3 vẫn ghi nhận chi nhưng tách khỏi so sánh vì Sales chưa gọi xong. Nhờ Như chốt CRM lúc 09:00 thứ Bảy và chị kiểm tra cơ cấu thiết bị trước khi xét tăng.',
    why: [
      'Gộp sớm sẽ cho A khoảng 143 nghìn và B khoảng 227 nghìn đồng mỗi khách. B3 chi nhiều nhưng còn chờ xác minh nên thứ tự có thể đảo.',
      'Sau 48 giờ, kiểm tra lại cả số khách mỗi mẫu, đơn giá B tối đa 160 nghìn và mức giảm ít nhất 15% so với A. Phân phối tự động chưa tách được ảnh hưởng của thiết bị.'
    ],
    challenge: 'Nếu thứ Bảy B có 30 khách đủ chuẩn còn A có 14, dù B đạt cả hai điều kiện đơn giá thì nhóm có thể xin tăng chi chưa?',
    pitfall: 'Xem số 0 tạm thời ở B3 là kết quả cuối có thể khiến nhóm dừng mẫu quá sớm.'
  },
  operations2: {
    sample: 'Gửi trưởng ca An, lúc 15:30 còn ba khách cần gọi. Em xếp K02 trước để trao đổi cả D02 và D04, lượt hai cho K03 về D03. Nhờ Hà nhận K05/D06 khi có lượt tiếp theo. K01 đã trao đổi về D09 lúc 15:25 nên hôm nay không gọi lại. Riêng D01 của K01 còn thiếu giờ dự kiến, nhờ điều phối hãng vận chuyển cập nhật và Hà kiểm tra lại lúc 16:00. Chưa hẹn giờ giao với khách.',
    why: [
      'Xếp mỗi khách theo giờ hẹn sớm nhất của các đơn còn trễ. K02 đứng đầu lúc 13:10, kế tiếp là K03 lúc 13:25.',
      'Ghi cả mã khách và mã đơn giúp Hà theo dõi D01 dù K01 đã có cuộc gọi trong ngày về đơn khác.'
    ],
    challenge: 'Nếu 16:00 hãng vẫn chưa báo giờ giao D01, Hà cần cập nhật hồ sơ nào và nhắc bên nào tiếp tục xử lý?',
    pitfall: 'Hẹn khách nhận hàng lúc 16:00 sẽ biến mốc kiểm tra nội bộ thành lời hứa hãng chưa xác nhận.'
  }
};
