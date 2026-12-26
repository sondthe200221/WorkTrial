'use strict';
// Mỗi nhánh mô phỏng hành động của người nhận khi làm theo quyết định của học viên.
// Số liệu lấy từ hồ sơ cố định. Quyết định và độ chính xác của chứng cứ được xét riêng.
window.IMPACTS = (() => {
  const branch = (label, ok, title, metric, owner, message, action) =>
    ({label, ok, title, metric, owner, message, action});
  return {
    da: [
      {
        field: '',
        question: 'Bạn gửi phiên bản báo cáo nào cho cuộc họp ngân sách?',
        choices: [
          branch('Dùng mức tăng trên bảng hiện tại làm tăng trưởng sau ưu đãi', false,
            'Đề xuất tăng chi dựa vào giá chưa giảm', 'Cao hơn 9,80 điểm phần trăm', 'Nhi · Giám đốc thương mại',
            'Chị vừa đưa mức tăng 18,64% vào tờ trình. Đội bán hàng báo riêng W2 đã giảm 16.146.000 đ. Tính sau ưu đãi thì chỉ tăng 8,84%. Chị cần đính chính trước khi ký.',
            'Thu hồi con số gắn nhãn sai. Gửi lại hai cột niêm yết và sau ưu đãi, đối chiếu số đơn với kho.'),
          branch('Gỡ cả báo cáo cho tới khi có dữ liệu hoàn tiền', false,
            'Cuộc họp thiếu số liệu đã xác minh', '999 đơn không có trên báo cáo', 'Duy · Kỹ sư BI',
            'Kho đã xác nhận 462 và 537 đơn. Gỡ cả báo cáo khiến Nhi không kiểm tra được mức giảm giá, dù ta đã đủ dữ liệu để công bố chỉ tiêu trước hoàn.',
            'Khôi phục hai tuần theo ngày giao. Ghi rõ phần hoàn tiền đang chờ đối soát và tạm hoãn quyết định ngân sách.'),
          branch('Giữ số niêm yết, thêm cột sau ưu đãi và chờ đối chiếu hoàn', true,
            'Bảng họp tách được hai cách đo', '+8,84% sau ưu đãi', 'Nhi · Giám đốc thương mại',
            'Chị đã thay trang trình bày. W2 đạt 143.748.000 đ sau giảm, còn mức tăng 18,64% chỉ áp dụng cho giá niêm yết. Đội LIVE phải chờ đối soát hoàn trước khi duyệt chi.',
            'Chuyển cho An danh sách đơn theo tuần giao và yêu cầu đối chiếu cùng cửa sổ hoàn tiền bảy ngày.')
        ]
      },
      {
        field: 'advice',
        question: 'An sẽ chuyển đề nghị nào cho ban giám đốc?',
        choices: [
          branch('Tăng ngân sách 20%', false,
            'Kế hoạch chi vượt điều kiện duyệt', '30,55% tiền hoàn · trần 15%', 'An · Trưởng nhóm tăng trưởng',
            'Anh đã đưa khoản tăng 20% vào kế hoạch. LIVE lại giảm 3.289.250 đ sau hoàn, trong khi tỷ trọng tiền hoàn vượt trần 15,55 điểm phần trăm. Cả hai điều kiện tăng chi đều trượt.',
            'Dừng đề nghị tăng chi trước khi đặt ngân sách. Gửi lại bốn dòng tuần và kênh cùng tỷ trọng tiền hoàn.'),
          branch('Giữ ngân sách và điều tra', true,
            'Chưa tăng chi khi doanh số đi xuống', 'LIVE đóng góp 90,77% mức giảm', 'An · Trưởng nhóm tăng trưởng',
            'Anh giữ mức chi hiện tại. LIVE tăng từ 222 lên 296 đơn nhưng giảm 3.289.250 đ sau hoàn. Mình có thể lỡ một cơ hội mở rộng nếu vấn đề chỉ nằm ở vài sản phẩm.',
            'Nhờ Chi tách lý do hoàn theo SKU. Xin giá vốn, chi phí quảng cáo và thiết kế đối chứng trước khi quy nguyên nhân cho voucher.'),
          branch('Cắt toàn bộ kênh LIVE', false,
            'Đội bán hàng dừng cả kênh', '296 đơn LIVE trong W2', 'Nhi · Giám đốc thương mại',
            'Nhóm đã gác lịch phát sóng tiếp theo. Doanh số sau hoàn giảm nhưng chị chưa có giá vốn và chi phí quảng cáo để kết luận toàn kênh lỗ. Con số 296 là số đơn đã giao, chưa phải số đơn sẽ mất.',
            'Khôi phục kế hoạch ở mức chi cũ. Khoanh nhóm sản phẩm bị hoàn cao rồi kiểm tra lợi nhuận theo nhóm.')
        ]
      },
      {
        field: '',
        question: 'Bạn đề nghị Hà khóa sổ W2 theo phạm vi nào?',
        choices: [
          branch('Đóng toàn bộ 537 đơn vì tổng ví khớp', false,
            'Kế toán phải mở lại hồ sơ', '19 đơn phải mở lại', 'Hà · Kế toán đối soát',
            'Chị đã khóa sổ theo đề nghị. Phúc vừa phát hiện DH18532 ghi thừa 7.000 đ và DH18884 ghi thiếu 7.000 đ. Hai khoản bù nhau ở tổng ví. Còn 17 đơn chưa ghi ví cũng bị đóng nhầm. Chưa có căn cứ kết luận mất 14.000 đ.',
            'Mở lại 19 đơn. Gửi Phúc hai dòng phí có dấu trước 16h. Đặt lịch kiểm tra riêng 17 đơn lúc 09h ngày 27/11.'),
          branch('Đóng 518 đơn khớp, tách 2 đơn lệch và theo dõi 17 đơn chờ', true,
            'Chỉ giữ đúng hồ sơ còn vướng', '518 đơn được xác nhận', 'Hà · Kế toán đối soát',
            'Chị xác nhận 103.442.830 đ của 518 đơn khớp. Phúc nhận hai mã DH18532 và DH18884 để xác minh phí. Sổ W2 còn mở cho các ngoại lệ nên chưa thể báo hoàn tất cả kỳ.',
            'Yêu cầu Phúc phản hồi biểu phí trước 16h và kiểm lại 17 đơn chờ trên sổ mới lúc 09h ngày 27/11.'),
          branch('Giữ toàn bộ lô cho đến khi mọi khoản được xác minh', false,
            'Kế toán phải chờ cả lô', '103.442.830 đ chờ xác nhận', 'Hà · Kế toán đối soát',
            '518 đơn đã khớp bị treo cùng 19 đơn ngoại lệ. Đây là giá trị chưa được xác nhận trên sổ, chưa phải tổn thất tiền mặt. Chị cần danh sách có thể đóng ngay.',
            'Tách 518 đơn khớp. Chuyển hai khoản lệch phí cho Phúc và theo dõi 17 đơn chưa ghi ví ở kỳ cập nhật tiếp theo.')
        ]
      }
    ],
    de: [
      {
        field: '',
        question: 'Bạn đề nghị duyệt quy tắc nào để dựng lại trạng thái đơn lúc 07:00?',
        choices: [
          branch('Chọn seq cao nhất theo cửa hàng và mã đơn rồi xét DELETE', true,
            'Đơn đã xóa không quay lại', '54 khóa kết thúc bằng DELETE', 'Khánh · Trưởng ca dữ liệu',
            'Tôi giữ cảnh báo DE-284. Bản dựng phải xét phiên bản nguồn dù tốn thêm bước xếp hạng. Ta tránh được 93 khóa chọn sai phiên bản nếu chỉ theo thứ tự nhận.',
            'Trước 07:10 gửi phiếu ghi rõ 3 dòng cần cách ly, 126 bản sao dư và khóa ghép. Tiếp tục rà sai lệch theo ngày.'),
          branch('Dùng offset_no lớn nhất theo cửa hàng và mã đơn', false,
            'Sự kiện cũ ghi đè phiên bản mới', 'Báo cao hơn 9.672.000 đ', 'Khánh · Trưởng ca dữ liệu',
            'Bản thử cho 1.525 đơn thay vì 1.506. Có 93 khóa chọn sai phiên bản khi dữ liệu đến muộn hoặc được gửi lại. Chênh lệch ròng là 19 đơn, không phải cả 93 khóa đều thành đơn thừa.',
            'Rút đề nghị sửa mã. Xếp seq giảm dần trong từng khóa ghép và chỉ dùng offset_no để phân định cùng phiên bản.'),
          branch('Bỏ tất cả DELETE trước khi chọn UPSERT mới nhất', false,
            'Đơn đã xóa xuất hiện trên báo cáo', '54 đơn thừa · +29.421.000 đ', 'Hà · Phụ trách nguồn',
            'Bản dựng thử có 1.560 đơn. Khi bỏ sự kiện xóa từ đầu, 54 khóa lấy lại trạng thái cũ. Cửa hàng sẽ thấy doanh số của những đơn đã hủy.',
            'Giữ cả DELETE khi xếp hạng. Chỉ lấy UPSERT sau khi đã chọn trạng thái cuối của từng cửa hàng và mã đơn.')
        ]
      },
      {
        field: '',
        question: 'Bạn chuyển phương án chạy bù nào cho bộ lập lịch?',
        choices: [
          branch('Chạy lại ba ngày gần nhất 15, 16 và 17/11', false,
            'Ngày cũ vẫn lệch sau khi chạy bù', 'Còn báo cao 4.267.000 đ', 'Duy · Điều phối lịch chạy',
            'Ba suất chạy đã dùng hết, gồm cả ngày 16 đang khớp ở mốc 07:00. Ngày 13 dừng ở 05:00 nên bảng tạm vẫn cao hơn bản dựng đầy đủ.',
            'Hủy đề nghị đổi bảng. So từng cặp ngày và cửa hàng, thay ngày 16 bằng 13 trong kế hoạch và chạy lại ở cùng mốc.'),
          branch('Thay riêng ngày 13, 15 và 17/11 trong bảng tạm', true,
            'Ba phân vùng được dựng lại đúng phạm vi', '−13.065.000 đ so với v18', 'Hạnh · Phụ trách kho dữ liệu',
            'Bản tạm còn 1.506 đơn với 797.238.000 đ. Ba ngày cần sửa vừa đủ hạn mức. Tài chính vẫn phải chờ sổ kiểm soát trước khi đổi phiên bản.',
            'Khóa phạm vi chạy, xác nhận các ngày khác không đổi. Giữ đường quay về v18 và đối chiếu lại khi nhận sổ 07:30.'),
          branch('Chạy cả khoảng từ 13 đến 17/11 trong một đợt', false,
            'Kế hoạch không qua giới hạn vận hành', '5 ngày đề nghị · chỉ cho phép 3', 'Duy · Điều phối lịch chạy',
            'Tôi phải trả lại lịch chạy. Khoảng liên tục thêm cả 14 và 16/11 đang khớp ở mốc đầu. v18 còn cao hơn ứng viên 13.065.000 đ cho tới khi có bản thay thế được duyệt.',
            'Lập danh sách rời 13, 15 và 17/11. Kiểm tra cả hai cửa hàng mỗi ngày và thay từng ngày trong bảng tạm.')
        ]
      },
      {
        field: 'release',
        question: 'Mai có thể gửi báo cáo nào lúc 08:00?',
        choices: [
          branch('Mở toàn bộ bảng điều hành', false,
            'Hai cửa hàng nhận số sai trái chiều', '182.000 đ lệch tuyệt đối', 'Mai · Kiểm soát tài chính',
            'Ngày 16/11, HN nhận số thấp hơn sổ 91.000 đ còn DN cao hơn 91.000 đ. Cộng toàn kỳ ra 0 nhưng mỗi nơi xem một báo cáo riêng. Chưa đủ dữ liệu xác nhận thất thoát.',
            'Thu hồi bản gửi, báo cả hai cửa hàng. Nhờ Hà trích từng đơn ngày 16/11 và xác nhận mốc đồng bộ với Mai.'),
          branch('Mở các ngày đã khớp, giữ riêng ngày lỗi', false,
            'Giám đốc nhận báo cáo thiếu ngày', 'Chỉ có 10/12 cặp', 'Mai · Kiểm soát tài chính',
            'Bỏ ngày 16/11 làm thiếu cả HN và DN. Người đọc không thể đối chiếu đủ sáu ngày. Quy trình duyệt yêu cầu đủ cả 12 cặp và cấm phát hành từng phần.',
            'Dừng chia sẻ báo cáo thiếu ngày. Báo rõ hai sai lệch có dấu và yêu cầu sổ cấp đơn để truy vết.'),
          branch('Giữ bản dựng mới và báo sự cố cho bên sở hữu nguồn', true,
            'Chưa phát hành khi tổng khớp giả', '2 cặp cần điều tra', 'Mai · Kiểm soát tài chính',
            'Chị báo giám đốc lịch 08:00 có thể chậm. Phép thử phát lại không làm thay đổi kết quả nhưng chưa giải quyết lệch 91.000 đ mỗi bên HN và DN ngày 16/11.',
            'Hà trích từng đơn, Mai xác nhận mốc sổ. Cập nhật lúc 07:50 và chỉ mở báo cáo sau khi mọi cặp khớp.')
        ]
      }
    ],
    ds: [
      {
        field: 'population',
        question: 'Vy sẽ dùng mẫu nào để đánh giá tác động?',
        choices: [
          branch('Chỉ người có bản ghi hiển thị', false,
            'Bảng họp loại khách không đồng đều', '300 người bị bỏ khỏi mẫu', 'Vy · Quản lý sản phẩm',
            'Bảng của chị còn 950 người A và 750 người B. Chênh lệch chuyển đổi trông như khoảng 11 điểm phần trăm. Riêng Android, chỉ 270 người B có tín hiệu so với 470 người A. Chưa thể biết ai rời sớm và ai mất log.',
            'Tạm rút biểu đồ. Dùng sổ phân nhóm làm gốc rồi nối giao dịch máy chủ. Nhờ Quân kiểm tra thời điểm phát tín hiệu.'),
          branch('Tất cả người được phân nhóm ban đầu', true,
            'Giữ được cấu trúc phân nhóm ban đầu', '1.000 người mỗi nhánh', 'Vy · Quản lý sản phẩm',
            'Chị giữ cả người chưa thử thanh toán để đánh giá việc cấp luồng mới. Báo cáo mở màn phải tách riêng cho kỹ thuật điều tra. Mình chưa thể quy chênh lệch tín hiệu cho một nguyên nhân.',
            'Đối chiếu tín hiệu Android với Quân. Tính chuyển đổi từ máy chủ cho từng tài khoản trong 48 giờ.'),
          branch('Chỉ khách có ít nhất một lần thanh toán', false,
            'Báo cáo bỏ qua người chưa thử', 'Chỉ còn 392 người A và 454 người B', 'Hạnh · Trưởng nhóm khoa học dữ liệu',
            'Nếu chỉ xét người có giao dịch trong cửa sổ, ta so 200/392 với 250/454. Mức tăng khoảng 4,05 điểm phần trăm trả lời câu hỏi về người đã thử. Luồng mới cũng có thể ảnh hưởng đến việc có thử hay không.',
            'Lấy đủ 2.000 người trong allocation, nối trái cờ thanh toán và giữ giá trị 0 cho người chưa chuyển đổi.')
        ]
      },
      {
        field: '',
        question: 'Bạn chốt quy tắc đếm nào cho chỉ số chuyển đổi 48 giờ?',
        choices: [
          branch('Đánh dấu mỗi tài khoản có ít nhất một lần paid trong kỳ', true,
            'Đủ bằng chứng về chuyển đổi', '+5 điểm phần trăm', 'Hạnh · Trưởng nhóm khoa học dữ liệu',
            'A có 200/1.000 và B có 250/1.000 người trả tiền. Khoảng tin cậy 95% từ +1,35 đến +8,65 điểm vượt ngưỡng kinh doanh ở cận dưới. Vy vẫn phải chờ kiểm tra lỗi.',
            'Lưu truy vấn theo tài khoản và giữ nguyên mẫu số khi đo lỗi kỹ thuật, kể cả người cuối cùng đã trả thành công.'),
          branch('Cộng mọi bản tin paid trong kỳ', false,
            'Lượt ghi nhận bị tính thành khách mới', '62 lượt đếm thừa', 'Minh · Nền tảng dữ liệu',
            'Báo cáo ghi 229 và 283 bản tin paid. Thực tế chỉ 200 và 250 người thành công. Chia lượt cho số khách làm mức tăng trông như 5,4 điểm phần trăm và không còn đúng mô hình nhị phân.',
            'Gom theo uid trong cửa sổ 48 giờ, lấy cờ có ít nhất một paid rồi tính lại cả tỷ lệ lẫn khoảng tin cậy.'),
          branch('Đếm các event_id paid khác nhau trong kỳ', false,
            'Chênh lệch đúng nhưng tỷ lệ gốc sai', '+1 điểm phần trăm ở mỗi nhánh', 'Hạnh · Trưởng nhóm khoa học dữ liệu',
            'Khử gửi lại còn 210 và 260 giao dịch. Chênh lệch vẫn là 5 điểm, nhưng công bố 21% và 26% làm cả hai tỷ lệ cao hơn thực tế vì một người có thể trả nhiều lần.',
            'Chuyển đơn vị phân tích từ event_id sang uid. Đối chiếu 200 và 250 người trước khi tính lại sai số chuẩn.')
        ]
      },
      {
        field: 'decision',
        question: 'Trang sẽ giao lệnh phát hành nào cho đội sản phẩm?',
        choices: [
          branch('Mở B cho toàn bộ khách ngay', false,
            'Hỗ trợ phải chuẩn bị cho lượng lỗi tăng', 'Ước tính thêm 240 người gặp lỗi', 'Trang · Giám đốc sản phẩm',
            'Với 20.000 khách giống mẫu, B có thể thêm 1.000 người chuyển đổi nhưng tốn thêm 3,6 triệu đồng hỗ trợ. Dù đóng góp ròng dự kiến tăng 1,4 triệu, cận trên tăng lỗi 2,37 điểm phần trăm vượt giới hạn 2 điểm.',
            'Tạm dừng mở rộng, giữ A. Nhờ Quân khoanh vùng lỗi Android và thống nhất thử nghiệm mới với Hạnh.'),
          branch('Giữ A, sửa lỗi rồi chạy một thử nghiệm mới', true,
            'Chấp nhận hoãn lợi ích dự kiến', '1,4 triệu đồng tiềm năng phải chờ', 'Trang · Giám đốc sản phẩm',
            'Chị giữ A. Có 32 người B và 20 người A gặp lỗi. Chuyển đổi tăng nhưng chưa đủ bằng chứng rằng tăng lỗi dưới giới hạn 2 điểm phần trăm. Lợi ích dự kiến còn phụ thuộc cơ cấu khách.',
            'Quân kiểm tra lỗi, Hạnh duyệt cỡ mẫu và lịch đọc mới. Chờ khách cuối đủ 48 giờ và kho xác nhận dữ liệu.'),
          branch('Chỉ phát hành B cho iOS dựa trên lát cắt này', false,
            'Phương án phát hành thiếu căn cứ', 'Chưa có ngưỡng duyệt riêng cho iOS', 'Trang · Giám đốc sản phẩm',
            'Kế hoạch đã ký không cho chọn nền tảng sau khi xem kết quả. Chị chưa thể dùng ước tính 1,4 triệu đồng cho riêng iOS vì nhóm khách thay đổi và chưa kiểm định theo kế hoạch riêng.',
            'Rút lệnh phát hành theo lát cắt. Dùng hệ điều hành để truy lỗi, sau đó đăng ký trước thử nghiệm mới nếu cần quyết định riêng cho iOS.')
        ]
      }
    ]
  };
})();
