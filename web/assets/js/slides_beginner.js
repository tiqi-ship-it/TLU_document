/* One question, one worked example and one transfer check per slide.
   Figure types share a layout but the values belong to the individual example. */
(() => {
  const lessons = {};
  function lesson(id, title, lead, figure, steps, check, correct, why) {
    lessons[id] = { title, lead, figure, steps, check, correct, why };
  }
  const path = (label,...nodes) => ['path',label,...nodes];
  const rows = (label,...items) => ['rows',label,...items];
  const bars = (label,...items) => ['bars',label,...items];
  const bits = (label,...items) => ['bits',label,...items];

  lesson('INTRO-01', 'Điều gì xảy ra khi bạn mở một trang web?',
    'Trình duyệt gửi yêu cầu đến một máy tính khác gọi là máy chủ. Máy chủ gửi lại nội dung để trình duyệt hiển thị trang.',
    path('Bạn mở trang web của trường', 'pc|Máy của bạn|Gửi yêu cầu', 'cloud|Internet|Chuyển dữ liệu', 'server|Máy chủ|Trả nội dung', 'back|Trang và hình ảnh trở về máy bạn'),
    ['Bạn bấm vào đường dẫn|Trình duyệt là ứng dụng bạn dùng để xem web, như Chrome hoặc Edge. Nó tìm địa chỉ máy chủ của trường.',
     'Yêu cầu đi qua mạng|Mạng là các thiết bị kết nối để trao đổi dữ liệu. Dữ liệu đi thành những phần nhỏ gọi là gói tin.',
     'Trang hiện lên|Máy bạn nhận các gói, ghép dữ liệu lại. Trình duyệt dùng dữ liệu đó để hiện chữ và hình.'],
    ['Khi bạn mở thời khóa biểu trên web, bên nào gửi yêu cầu lấy trang?', 'Máy chủ của trường', 'Trình duyệt của bạn', 'Dây mạng'], 1,
    'Trình duyệt yêu cầu trang, máy chủ trả nội dung. Dây mạng chỉ mang tín hiệu giữa các thiết bị.');

  lesson('CH01-01', 'Cần gì để hai máy trao đổi dữ liệu?',
    'Hãy thử gửi một trang bài tập tới máy in trong phòng học. Bạn cần thiết bị, đường truyền và quy tắc để hai bên hiểu nhau.',
    path('In bài qua mạng trong phòng học', 'pc|Máy tính|Gửi tài liệu', 'switch|Bộ chuyển mạch|Nối các máy', 'printer|Máy in|Nhận tài liệu'),
    ['Xác định hai đầu|Máy tính gửi tệp, máy in nhận tệp. Bộ chuyển mạch (switch) chuyển dữ liệu đến cổng nối với máy in.',
     'Nối các thiết bị|Dây mạng hoặc sóng Wi-Fi mang tín hiệu. Mạng trong một phạm vi nhỏ như phòng học gọi là mạng cục bộ (LAN).',
     'Thống nhất quy tắc|Cách kết nối và quy tắc giao tiếp tạo nên kiến trúc mạng. Bộ quy tắc về cách gửi và hiểu thông điệp gọi là giao thức.'],
    ['Nếu mất Internet nhưng mạng trong phòng vẫn hoạt động, bạn có thể in trực tiếp tới máy in nội bộ không?', 'Có, dữ liệu đi trong LAN', 'Không, phải qua Internet', 'Chỉ khi dùng mạng di động'], 0,
    'Hai thiết bị vẫn trao đổi trong mạng cục bộ. Dịch vụ in trực tiếp này không cần đi ra Internet.');

  lesson('CH01-02', 'Vì sao có Wi-Fi mà vẫn không vào được web?',
    'Biểu tượng Wi-Fi cho biết máy đã nối với điểm phát gần bạn. Để tới một trang web ở xa, dữ liệu còn phải đi qua mạng của nhà cung cấp.',
    path('Đường ra Internet tại nhà', 'pc|Máy của bạn|Wi-Fi', 'router|Bộ định tuyến|Nối các mạng', 'cloud|Nhà mạng|Ra Internet'),
    ['Trong nhà|Máy gửi tín hiệu bằng sóng vô tuyến tới điểm phát Wi-Fi. Điểm phát thường nằm trong cùng hộp với bộ định tuyến (router).',
     'Ra khỏi nhà|Router chuyển gói từ mạng nhà sang mạng khác qua đường truy cập, chẳng hạn cáp quang của nhà cung cấp Internet (ISP).',
     'Đi xa hơn|Internet là nhiều mạng nối với nhau. Nếu đường cáp quang đứt, máy vẫn có thể kết nối Wi-Fi và dùng máy in trong nhà.'],
    ['Máy vẫn in qua Wi-Fi nhưng cáp quang ra ngoài bị đứt. Đoạn nào đang gặp sự cố?', 'Đường tới máy in', 'Bàn phím của máy', 'Đường nối tới nhà mạng'], 2,
    'In được cho thấy đường nội bộ vẫn dùng được. Cáp quang trong ví dụ nối mạng nhà với mạng của ISP.');

  lesson('CH01-03', 'Hai người có dùng chung một đường truyền được không?',
    'Có. Với chuyển mạch gói, mỗi người gửi dữ liệu thành từng gói nhỏ. Gói của nhiều người có thể đi xen kẽ trên cùng một đường.',
    bars('Một đường truyền, hai người gửi', 'An|A1,1,p|A2,1,p|A3,1,p', 'Bình|B1,1,t|B2,1,t', 'Đầu ra|A1,1,p|B1,1,t|A2,1,p|B2,1,t|A3,1,p'),
    ['Chia dữ liệu|Một phần nhỏ dữ liệu được gửi qua mạng gọi là gói tin. An gửi ba gói A1, A2, A3. Bình gửi hai gói B1, B2.',
     'Chờ đến lượt|Nếu đường ra đang bận, gói mới tới phải chờ. Với cách lưu rồi chuyển, router nhận đủ một gói mới phát tiếp gói ấy.',
     'So với đặt trước đường truyền|Chuyển mạch kênh dành sẵn một phần dung lượng cho mỗi kết nối. Với chuyển mạch gói, người khác có thể dùng lúc An ngừng gửi.'],
    ['Router đang phát A1. B1 đến và cũng cần đường ra ấy. Nếu còn chỗ lưu, B1 sẽ làm gì?', 'Đi xuyên qua A1', 'Chờ trong hàng đợi', 'Luôn bị bỏ đi'], 1,
    'Đường ra đang bận nên router tạm lưu B1. Khi hết chỗ trong hàng đợi, gói mới có thể bị bỏ.');

  lesson('CH01-04', 'Vì sao gửi một gói tin lại mất thời gian?',
    'Máy xử lý gói và có thể phải chờ đến lượt phát. Khi phát xong, tín hiệu cuối cùng vẫn cần thời gian để đi tới đầu kia.',
    rows('Một gói 1.000 byte qua một đường truyền', 'Xử lý và chờ|Giả sử bỏ qua|0 ms', 'Phát gói|8.000 ÷ 1.000.000|8 ms', 'Đi trên dây|200 km ÷ 200.000 km/s|1 ms', 'Tổng|8 + 1|9 ms'),
    ['Đổi về cùng đơn vị|Một bit là một số 0 hoặc 1. Một byte gồm 8 bit, nên 1.000 byte là 8.000 bit. Một giây bằng 1.000 mili giây (ms).',
     'Tính thời gian phát|Tốc độ 1 Mb/s nghĩa là phát 1 triệu bit mỗi giây. Lấy số bit chia tốc độ (L/R) được 0,008 giây, tức 8 ms.',
     'Cộng thời gian lan truyền|Lấy chiều dài dây chia tốc độ tín hiệu (d/s) được 1 ms. Bit cuối đến nơi sau 9 ms nếu không phải xử lý hay chờ.'],
    ['Nếu tăng tốc độ phát lên 2 Mb/s, với cùng gói và đường dây, tổng thời gian mới là bao nhiêu?', '5 ms', '4 ms', '9 ms'], 0,
    'Thời gian phát giảm còn 4 ms. Tín hiệu vẫn mất 1 ms để đi hết dây, nên tổng là 5 ms.');

  lesson('CH01-05', 'Vì sao phải chia việc gửi dữ liệu thành nhiều tầng?',
    'Mỗi tầng giải quyết một việc. Khi bạn gửi ảnh, ứng dụng lo nội dung, còn các tầng bên dưới lo đưa dữ liệu tới đúng nơi.',
    rows('Năm tầng khi gửi một ảnh qua TCP', '5 · Ứng dụng|Tạo thông điệp|Ảnh', '4 · Giao vận|Đưa tới đúng ứng dụng|Đoạn TCP', '3 · Mạng|Tìm đường qua các mạng|Gói IP', '2 · Liên kết|Đi qua một chặng|Khung', '1 · Vật lý|Truyền tín hiệu|Bit'),
    ['Bắt đầu từ ứng dụng|Ứng dụng tạo thông điệp. Ở tầng giao vận, TCP là giao thức giúp chuyển dữ liệu đúng thứ tự và gửi lại phần bị mất.',
     'Tìm đúng đích|Giao thức IP dùng địa chỉ để đưa gói qua nhiều mạng. Tầng liên kết thêm thông tin cho từng chặng. Gói kèm thông tin đó gọi là khung.',
     'Biến thành tín hiệu|Tầng vật lý truyền các bit bằng tín hiệu điện, ánh sáng hoặc sóng vô tuyến. Máy nhận đọc theo thứ tự từ dưới lên.'],
    ['Tầng nào dùng địa chỉ IP để chuyển gói qua nhiều mạng?', 'Ứng dụng', 'Vật lý', 'Mạng'], 2,
    'Tầng mạng lo đường đi qua nhiều mạng. Tầng liên kết lo từng chặng, còn tầng vật lý mang tín hiệu.');

  lesson('CH01-06', 'Vì sao địa chỉ trên khung thay đổi giữa đường?',
    'Ethernet là công nghệ thường dùng để nối các máy bằng dây mạng. Khi router chuyển gói IP sang đường Ethernet kế tiếp, nó tạo một khung mới.',
    bars('Máy A gửi cho máy B qua router R', 'Gói IP|IP A → B,2,p|Dữ liệu,2,g', 'Chặng 1|MAC A → R,3,t|IP A → B,2,p|Dữ liệu,2,g', 'Chặng 2|MAC R → B,3,t|IP A → B,2,p|Dữ liệu,2,g'),
    ['Bọc gói ở máy A|Đóng gói là thêm thông tin điều khiển vào dữ liệu. Trong khung Ethernet, địa chỉ MAC đích cho biết cổng mạng nào cần nhận khung.',
     'Đổi khung tại router|A gửi khung cho router R. R bỏ khung cũ, đọc IP đích là B, rồi tạo khung có MAC đích của B trên mạng kế bên.',
     'Mở gói ở máy B|B lấy gói IP ra khỏi khung rồi giao dữ liệu lên ứng dụng. Ví dụ này không có thiết bị dịch địa chỉ IP.'],
    ['Trong khung đầu tiên từ A đến R, IP đích và MAC đích lần lượt thuộc về ai?', 'R và R', 'B và R', 'B và B'], 1,
    'IP đích chỉ máy B ở cuối hành trình. MAC đích của chặng đầu chỉ cổng router R ở cùng mạng với A.');

  lesson('CH01-07', 'Đường truyền nào quyết định tốc độ tải tệp?',
    'Khi một tệp lớn đi liên tục qua nhiều đường truyền, tốc độ nhận lâu dài bị giới hạn bởi đường chậm nhất. Đây là điểm nghẽn.',
    bars('Tốc độ tối đa trên ba chặng liên tiếp', 'Chặng 1|2 Mb/s,4,p', 'Chặng 2|0.5 Mb/s,1,t', 'Chặng 3|1 Mb/s,2,p'),
    ['So sánh cùng đơn vị|Ba chặng đạt 2 Mb/s, 500 kb/s và 1 Mb/s. Đổi 500 kb/s thành 0,5 Mb/s. Chặng thứ hai chậm nhất.',
     'Đổi đơn vị của tệp|Chữ B là byte, chữ b là bit. Một tệp 4 MB có 4 × 8 = 32 Mb. Ở đây dùng đơn vị thập phân.',
     'Ước tính thời gian|Lấy 32 Mb chia cho 0,5 Mb/s được 64 giây. Giả sử chỉ có một luồng dữ liệu, bỏ qua thời gian khởi động và phần tiêu đề.'],
    ['Nếu tệp chỉ có 4 Mb (chữ b nhỏ), thời gian ước tính là bao lâu?', '8 giây', '32 giây', '64 giây'], 0,
    '4 Mb đã tính bằng bit. Lấy 4 chia 0,5 được 8 giây. Chỉ nhân 8 khi đổi từ byte sang bit.');


  lesson('CH02-01', 'Khi tải một tệp, bạn lấy nó từ đâu?',
    'Bạn có thể tải cả tệp từ một máy chủ hoặc nhận từng phần từ nhiều máy cùng tham gia. Hai cách này phân chia công việc khác nhau.',
    rows('Cùng một tệp bài giảng, ba cách chia sẻ', 'Khách – chủ|Máy chủ → An và Bình|Một nguồn', 'Ngang hàng|An ⇄ Bình|Chia sẻ', 'Kết hợp|Máy chủ giúp tìm bạn|Gửi trực tiếp'),
    ['Khách và chủ|Bạn bấm tải tệp trên trang của trường. Máy bạn đóng vai trò máy khách vì nó yêu cầu tệp. Máy chủ lưu và gửi tệp.',
     'Ngang hàng (P2P)|An có nửa đầu, Bình có nửa cuối. Hai máy trao đổi phần còn thiếu. Mỗi máy vừa nhận vừa cung cấp dữ liệu.',
     'Kết hợp|Một dịch vụ trung tâm có thể giúp hai bạn tìm thấy nhau, sau đó hai máy tự chuyển dữ liệu cho nhau.'],
    ['An vừa tải vừa gửi các phần tệp trực tiếp cho bạn khác. Máy An đang đóng vai trò nào?', 'Chỉ tải về', 'Chỉ cung cấp', 'Vừa nhận vừa cung cấp'], 2,
    'Trong mạng ngang hàng, một máy có thể cùng lúc lấy dữ liệu còn thiếu và chia sẻ phần đã có.');

  lesson('CH02-02', 'Máy tính biết phải giao dữ liệu cho ứng dụng nào?',
    'Địa chỉ IP giúp đưa gói tới đúng máy. Số cổng giúp hệ điều hành tìm nơi nhận bên trong máy đó.',
    rows('Một máy chủ có IP 192.0.2.8', 'Trang web|TCP · Cổng 443|HTTPS', 'Nhận thư từ máy chủ khác|TCP · Cổng 25|SMTP', 'Cùng IP|Khác cổng|Khác dịch vụ'),
    ['Xác định máy|Bạn có thể đọc web và gửi thư qua cùng một máy chủ. Chỉ biết địa chỉ IP chưa đủ để chọn dịch vụ.',
     'Chọn cổng|Số cổng là một con số trong thông tin giao vận. Ví dụ, trình duyệt dùng TCP tới cổng 443 để mở trang web bảo mật bằng HTTPS.',
     'Giao cho ứng dụng|Ứng dụng trao đổi dữ liệu với hệ điều hành qua một điểm giao tiếp gọi là socket. Hệ điều hành tra thông tin kết nối để chọn đúng socket.'],
    ['Cùng một máy chủ chạy hai dịch vụ TCP. Trường nào giúp phân biệt hai dịch vụ trong ví dụ?', 'Chiều dài dây', 'Cổng đích', 'Kích thước tệp'], 1,
    'Cả hai dịch vụ có cùng IP. Cổng 443 hướng tới web, cổng 25 hướng tới dịch vụ chuyển thư giữa các máy chủ.');

  lesson('CH02-03', 'Tải một trang có hai ảnh cần mấy lượt đi về?',
    'HTTP là quy tắc để trình duyệt yêu cầu nội dung và máy chủ trả lời. Một lượt tín hiệu đi tới máy chủ rồi quay lại gọi là RTT.',
    bars('Một tệp HTML và hai ảnh, tải lần lượt', 'Mở lại|2,2,p|2,2,t|2,2,t', 'Dùng lại|2,2,p|1,1,t|1,1,t', 'key|Số trong ô là số RTT. Ô tím gồm mở kết nối và lấy HTML.'),
    ['Đếm tệp|Tệp HTML mô tả nội dung trang và cho biết cần thêm hai ảnh. Trình duyệt cần lấy tổng cộng ba tệp.',
     'Mở kết nối cho từng tệp|Mỗi lần cần 1 RTT để mở TCP và 1 RTT để yêu cầu rồi nhận phần đầu phản hồi. Ba tệp cần 3 × 2 = 6 RTT.',
     'Giữ kết nối|Nếu dùng lại TCP, chỉ mở một lần rồi yêu cầu ba tệp lần lượt. Tổng là 4 RTT. Bài này bỏ qua tra tên, mã hóa, xử lý và thời gian truyền nội dung.'],
    ['Vẫn dùng một kết nối và tải lần lượt, một tệp HTML cùng ba ảnh cần bao nhiêu RTT?', '5 RTT', '6 RTT', '8 RTT'], 0,
    'Có bốn tệp nên cần bốn lượt yêu cầu, cộng một lượt mở kết nối. Tổng là 5 RTT trong mô hình này.');

  lesson('CH02-04', 'Vì sao lần mở trang thứ hai có thể nhanh hơn?',
    'Trình duyệt có thể giữ bản sao của ảnh trong bộ nhớ đệm (cache). Nếu bản sao còn dùng được, trình duyệt tiết kiệm một lần tải ảnh.',
    rows('Lần thứ hai bạn mở ảnh của lớp', 'Còn hạn dùng|Đọc bản đã lưu|Không hỏi', 'Cần kiểm tra|Ảnh vẫn như cũ|304', 'Ảnh đã đổi|Nhận bản mới|200'),
    ['Tải lần đầu|Trình duyệt gửi yêu cầu GET để lấy ảnh. Máy chủ trả mã 200 cùng dữ liệu ảnh và có thể cho phép lưu bản sao.',
     'Dùng lại khi còn hạn|Nếu quy tắc lưu đệm cho phép, trình duyệt hiển thị ngay ảnh trong máy, không cần liên hệ máy chủ.',
     'Kiểm tra khi hết hạn|Trình duyệt có thể gửi thông tin phiên bản cũ để hỏi ảnh đã đổi chưa. Mã 304 nghĩa là dùng lại bản đã lưu.'],
    ['Máy chủ trả 304 cho yêu cầu kiểm tra ảnh. Trình duyệt nên làm gì?', 'Báo mất ảnh', 'Xóa bản cũ', 'Dùng ảnh đã lưu'], 2,
    '304 cho biết phiên bản đang có vẫn phù hợp. Máy chủ không cần gửi lại toàn bộ ảnh.');

  lesson('CH02-05', 'Vì sao FTP dùng hai kết nối để tải tệp?',
    'FTP là giao thức chuyển tệp. Một kết nối TCP mang lệnh và câu trả lời, kết nối kia mang nội dung tệp hoặc danh sách thư mục.',
    rows('Bạn tải tệp bai-tap.pdf bằng FTP', 'Điều khiển|Yêu cầu tải tệp|Cổng 21', 'Dữ liệu|Nhận các byte của tệp|Cổng riêng', 'Điều khiển|Xác nhận hoàn tất|Cổng 21'),
    ['Gửi lệnh|Máy khách nối tới cổng 21 của máy chủ và gửi lệnh yêu cầu tệp. Kết nối này được giữ để gửi các lệnh tiếp theo.',
     'Chuyển nội dung|Hai bên mở kết nối dữ liệu riêng. Ở chế độ thụ động, máy chủ báo cổng dữ liệu để máy khách kết nối tới.',
     'Kết thúc một lần tải|Kết nối dữ liệu có thể đóng sau khi truyền xong. Bạn vẫn có thể yêu cầu tệp khác qua kết nối điều khiển đang mở.'],
    ['FTP vừa truyền xong một tệp. Bạn muốn gửi ngay lệnh lấy tệp khác. Dùng kết nối nào?', 'Dữ liệu vừa đóng', 'Điều khiển', 'Kết nối thư điện tử'], 1,
    'Các lệnh đi trên kết nối điều khiển tới cổng 21. Cổng truyền dữ liệu phụ thuộc chế độ hoạt động của FTP.');

  lesson('CH02-06', 'Bạn gửi thư khi người nhận tắt máy thì thư đi đâu?',
    'Thư đến máy chủ quản lý hộp thư của người nhận. Máy chủ giữ thư cho đến khi người nhận mở ứng dụng để đọc.',
    path('An gửi thư cho Bình', 'pc|An|Soạn thư', 'server|Máy chủ gửi|Chuyển thư', 'server|Máy chủ nhận|Lưu vào hộp thư'),
    ['An bấm gửi|Ứng dụng thư của An dùng giao thức gửi thư SMTP để nộp thư cho máy chủ gửi.',
     'Hai máy chủ trao đổi|Máy chủ gửi dùng SMTP chuyển thư tới máy chủ của Bình. Nếu thư được chấp nhận, nó nằm trong hộp thư của Bình.',
     'Bình mở thư|Ứng dụng có thể dùng IMAP để đồng bộ thư hoặc POP3 để tải thư. Nếu dùng trang web, trình duyệt thường kết nối qua HTTPS.'],
    ['Giao thức nào được dùng để chuyển thư giữa hai máy chủ trong ví dụ?', 'SMTP', 'IMAP', 'FTP'], 0,
    'SMTP chuyển thư đi. IMAP giúp đọc và đồng bộ hộp thư. FTP dùng để chuyển tệp.');

  lesson('CH02-07', 'Vì sao bạn gõ tên trang mà máy lại tìm được địa chỉ IP?',
    'DNS là hệ thống tra cứu tên miền. Khi cần kết nối, máy có thể hỏi DNS để tìm địa chỉ IP tương ứng với tên bạn vừa gõ.',
    path('Ví dụ tra tên lop.example.com', 'pc|Máy bạn|lop.example.com', 'server|Bộ phân giải|Tra cứu DNS', 'server|Máy chủ DNS|192.0.2.8', 'back|Địa chỉ IP được trả về cho máy bạn'),
    ['Kiểm tra kết quả cũ|Máy và dịch vụ tra cứu DNS, còn gọi là bộ phân giải, có thể lưu kết quả cũ trong khoảng thời gian cho phép (TTL).',
     'Tìm đúng nơi trả lời|Nếu chưa có kết quả, bộ phân giải lần lượt hỏi từ cấp gốc, qua cấp miền trên cùng, tới máy chủ quản lý tên cần tìm.',
     'Dùng địa chỉ nhận được|Bộ phân giải trả về IP. Trình duyệt dùng địa chỉ đó để kết nối tới máy chủ web rồi mới yêu cầu nội dung.'],
    ['Nếu đã có địa chỉ IP hợp lệ trong bộ nhớ đệm DNS, máy có thể bỏ qua bước nào?', 'Nhận dữ liệu trang', 'Hiển thị nội dung', 'Hỏi lại DNS cho tên đó'], 2,
    'Bản ghi còn hạn có thể được dùng lại. Việc có địa chỉ IP chỉ giúp tìm đích, còn nội dung trang đến từ dịch vụ web.');


  lesson('CH03-01', 'Hai người cùng mở một trang, máy chủ phân biệt họ thế nào?',
    'Cả hai có thể kết nối tới cùng cổng 443. Với TCP, hệ điều hành phân biệt từng kết nối nhờ cặp địa chỉ IP và số cổng ở cả hai đầu.',
    rows('Hai kết nối TCP tới cùng một máy chủ', 'Máy An|192.0.2.10|Cổng 51000', 'Máy Bình|192.0.2.11|Cổng 51000', 'Máy chủ|192.0.2.8|Cổng 443'),
    ['Ghép khi gửi|Dữ liệu từ nhiều ứng dụng cùng đi xuống tầng giao vận. Việc nhận từ nhiều ứng dụng rồi chuyển xuống tầng mạng gọi là dồn kênh.',
     'Phân biệt kết nối|An và Bình cùng chọn cổng nguồn 51000 và cùng gửi tới cổng 443. Hai địa chỉ IP nguồn kết thúc bằng .10 và .11 nên kết nối vẫn khác nhau.',
     'Tách khi nhận|Hệ điều hành tra IP nguồn, cổng nguồn, IP đích và cổng đích để chọn đúng kết nối TCP. Giao về đúng nơi nhận là phân kênh.'],
    ['Cùng một máy mở thêm kết nối TCP đến đúng IP và cổng máy chủ trước đó. Nếu IP nguồn giữ nguyên, trường nào phải khác?', 'Cổng đích', 'Cổng nguồn', 'Độ dài tệp'], 1,
    'Ba giá trị còn lại đã giống nhau. Cổng nguồn khác sẽ phân biệt hai kết nối TCP đang tồn tại cùng lúc.');

  lesson('CH03-02', 'Gửi 12 byte bằng UDP, vì sao độ dài lại là 20 byte?',
    'UDP chuyển từng thông điệp mà không cần bắt tay mở kết nối. Mỗi thông điệp được gắn thêm 8 byte thông tin điều khiển gọi là tiêu đề.',
    bars('Độ dài của một gói UDP', 'Tiêu đề|8 byte,8,p', 'Dữ liệu|12 byte,12,t', 'Cả gói|8,8,p|12,12,t', 'key|Tiêu đề có 4 trường. Mỗi trường chiếm 2 byte.'),
    ['Đọc tiêu đề|Bốn trường là cổng nguồn, cổng đích, độ dài và số kiểm tra lỗi (checksum). Mỗi trường dài 2 byte, tổng cộng 8 byte.',
     'Cộng phần dữ liệu|Trường độ dài tính cả tiêu đề UDP lẫn dữ liệu. Trong ví dụ này, 8 + 12 = 20 byte. Tiêu đề IP nằm bên ngoài.',
     'Hiểu giới hạn|Checksum giúp phát hiện dữ liệu bị thay đổi. Nếu gói bị mất hoặc lỗi, UDP không tự gửi lại. Ứng dụng quyết định cách xử lý.'],
    ['Trường độ dài UDP ghi 40 byte. Ứng dụng đã gửi bao nhiêu byte dữ liệu?', '48 byte', '40 byte', '32 byte'], 2,
    'Lấy độ dài toàn gói UDP trừ tiêu đề cố định 8 byte. Phần dữ liệu còn 40 − 8 = 32 byte.');

  lesson('CH03-03', 'Nếu lời xác nhận bị mất, máy gửi có gửi trùng không?',
    'Có thể. Bên gửi chưa biết dữ liệu đã tới nơi hay chưa. Số thứ tự giúp bên nhận nhận ra bản gửi lại và tránh giao cùng một dữ liệu hai lần.',
    rows('Một lần gửi, một lần xác nhận bị mất', 'Lần đầu|Gửi gói số 1 →|Đã nhận', 'Phản hồi|← Xác nhận (ACK)|Bị mất', 'Hết giờ|Gửi lại gói số 1 →|Đã có', 'Phản hồi|← Xác nhận lại|Đến nơi'),
    ['Gửi và chờ|Máy gửi đánh số gói rồi bắt đầu đếm thời gian. Khi nhận đúng, máy nhận báo đã nhận bằng một thông điệp xác nhận gọi là ACK.',
     'Hết thời gian chờ|ACK bị mất trên đường về. Máy gửi chỉ biết mình chưa thấy ACK đúng hạn nên gửi lại gói cũ.',
     'Nhận ra bản trùng|Máy nhận nhận ra số 1 đã được xử lý, bỏ bản trùng và gửi lại ACK. Ứng dụng chỉ thấy dữ liệu một lần.'],
    ['Máy gửi hết thời gian chờ ACK. Bạn có thể kết luận điều gì?', 'Chưa nhận xác nhận đúng hạn', 'Dữ liệu chắc chắn đã mất', 'Máy nhận chắc chắn tắt'], 0,
    'Gói dữ liệu hoặc ACK có thể bị mất hay đến muộn. Chỉ dựa vào bộ đếm thời gian thì chưa biết nguyên nhân.');

  lesson('CH03-04', 'Mất gói số 2, có phải gửi lại cả gói 3 và 4?',
    'Điều này tùy cách bên nhận xử lý gói đến sai thứ tự. Một cửa sổ gửi cho phép nhiều gói đi liên tiếp trước khi phải chờ xác nhận.',
    bars('Gửi bốn gói, chỉ mất gói số 2', 'Đã gửi|1,1,p|2,1,p|3,1,p|4,1,p', 'Đã đến|1,1,t|×,1,r|3,1,t|4,1,t', 'GBN gửi lại|,1,g|2,1,p|3,1,p|4,1,p', 'SR gửi lại|,1,g|2,1,p|,1,g|,1,g'),
    ['Cho nhiều gói cùng đi|Nếu gửi một gói rồi chờ, đường truyền có thể bị bỏ trống. Cửa sổ bằng 4 cho phép còn tới bốn gói chưa được xác nhận.',
     'Go-Back-N (GBN)|Máy nhận đang chờ 2 nên bỏ 3 và 4 dù chúng đã tới. Khi hết giờ chờ, máy gửi phát lại 2, 3 và 4.',
     'Selective Repeat (SR)|Máy nhận giữ và xác nhận riêng 3, 4. Máy gửi chỉ cần gửi lại 2. Khi đủ, máy nhận giao dữ liệu theo thứ tự.'],
    ['Nếu chỉ mất gói 3 trong bốn gói trên, GBN gửi lại những gói nào khi hết giờ?', 'Chỉ gói 3', 'Gói 3 và 4', 'Cả bốn gói'], 1,
    'Gói 1 và 2 đã được xác nhận. Bên nhận GBN bỏ gói 4 khi còn thiếu gói 3, nên phải gửi lại cả hai.');

  lesson('CH03-05', 'TCP báo ACK 104 nghĩa là gì?',
    'TCP đánh số từng byte dữ liệu. Số xác nhận ACK cho biết byte tiếp theo bên nhận còn thiếu để có một dãy liên tục.',
    bars('Đoạn TCP bắt đầu ở byte 100', 'Đã nhận|100,1,t|101,1,t|102,1,t|103,1,t', 'Còn thiếu|104,1,r|105,1,g|106,1,g|107,1,g', 'key|Đã nhận đủ đến 103, nên ACK = 104.'),
    ['Xác định điểm đầu|Hai bên mở kết nối TCP bằng ba thông điệp. Khi truyền dữ liệu, số thứ tự (Seq) của đoạn cho biết số của byte đầu tiên.',
     'Đếm cả byte đầu|Đoạn bắt đầu ở 100 và dài 4 byte gồm 100, 101, 102, 103. Nếu mọi byte trước đó đã đủ, ACK = 100 + 4 = 104.',
     'Tìm chỗ trống đầu tiên|Dù nhận thêm 105 và 106, máy vẫn báo ACK 104 nếu còn thiếu 104. Đó là cách xác nhận tích lũy.'],
    ['Máy đã nhận liên tục tới byte 199. Đoạn mới bắt đầu ở 200, mang 50 byte và đến đủ. ACK tiếp theo là bao nhiêu?', '249', '250', '251'], 1,
    'Đoạn mới gồm các byte từ 200 tới 249. Byte tiếp theo cần nhận là 250. Phép cộng này áp dụng cho đoạn chỉ mang dữ liệu.');

  lesson('CH03-06', 'Vì sao TCP phải hạn chế lượng dữ liệu đang gửi?',
    'Máy nhận có thể hết chỗ lưu tạm, hoặc đường đi có thể quá tải. TCP dùng hai giới hạn riêng và tuân theo giới hạn nhỏ hơn. Ví dụ dưới đây dùng đơn vị kilobyte (KB).',
    bars('Lượng dữ liệu chưa được xác nhận', 'Máy nhận|12 KB,12,p', 'Đường đi|8 KB,8,t', 'Đang chờ|5 KB,5,p|Còn 3 KB,3,g'),
    ['Nhìn vào máy nhận|Máy nhận còn chỗ cho 12 KB. Nó báo giới hạn nhận (rwnd) để bên gửi tránh làm tràn bộ nhớ đệm.',
     'Nhìn vào mạng|Bên gửi ước lượng lượng dữ liệu mà mạng chịu được và đặt cửa sổ tắc nghẽn (cwnd) là 8 KB.',
     'Trừ phần đã gửi|Giới hạn nhỏ hơn là 8 KB. Nếu đã gửi 5 KB chưa có ACK, trong ví dụ đơn giản này chỉ còn có thể gửi thêm 3 KB.'],
    ['Nếu rwnd = 6 KB, cwnd = 10 KB và đang chờ xác nhận 4 KB, bạn có thể gửi thêm bao nhiêu?', '6 KB', '4 KB', '2 KB'], 2,
    'Chọn giới hạn thấp hơn là 6 KB. Trừ 4 KB đã gửi mà chưa được xác nhận thì còn 2 KB.');

  lesson('CH03-07', 'Nên chọn TCP hay UDP cho một ứng dụng?',
    'Hãy tự hỏi điều gì xảy ra nếu một phần dữ liệu đến muộn hoặc bị mất. Tải tệp và gọi thoại trực tiếp có yêu cầu khác nhau.',
    rows('So sánh việc tải bài và nghe tiếng nói', 'Tải bài|Cần đủ từng byte|TCP', 'Thoại trực tiếp|Ưu tiên đúng lúc|Có thể dùng UDP', 'Khi mất gói|TCP tự truyền lại|UDP để ứng dụng lo'),
    ['Tải tệp|Một phần tệp bị mất có thể khiến bạn không mở được tài liệu. TCP giúp ứng dụng nhận luồng byte đầy đủ và đúng thứ tự khi truyền thành công.',
     'Gọi thoại|Một âm tiết tới sau vài giây có thể đã vô ích. Ứng dụng dùng UDP có thể bỏ qua phần quá muộn để giữ cuộc gọi liền mạch.',
     'Chọn theo yêu cầu|UDP ít bước chuẩn bị nhưng không bảo đảm luôn nhanh hơn. Ứng dụng vẫn có thể tự bổ sung cơ chế kiểm soát và gửi lại khi cần.'],
    ['Bạn cần chuyển một tệp đủ từng byte và muốn tầng giao vận tự xử lý mất dữ liệu. Chọn gì?', 'TCP', 'UDP thuần túy', 'Chỉ cần IP'], 0,
    'TCP theo dõi xác nhận, truyền lại khi cần và sắp xếp dữ liệu. UDP thuần túy và IP đều không cung cấp đủ các chức năng đó.');


  lesson('CH04-01', 'Router chọn đường cho một gói tin như thế nào?',
    'Router có một bảng chỉ đường. Nó đọc địa chỉ IP đích của từng gói, tìm dòng phù hợp nhất rồi chuyển gói ra cổng tương ứng.',
    rows('Ví dụ đích đến là 192.168.1.77', '192.168.1.x|Khớp 3 nhóm đầu|Cổng A', '192.168.x.x|Khớp 2 nhóm đầu|Cổng B', 'Các đích khác|Đường mặc định|Cổng C'),
    ['Lập bảng chỉ đường|Quá trình tìm đường đến các mạng gọi là định tuyến. Router dùng kết quả đó để lập bảng chuyển tiếp.',
     'So khớp địa chỉ|Trong hình, x đại diện cho một nhóm số bất kỳ. Địa chỉ đích khớp cả hai dòng đầu. Router ưu tiên dòng khớp nhiều bit đầu nhất.',
     'Chuyển gói|Dòng đầu cụ thể hơn nên gói đi qua cổng A. Thao tác tra bảng cho từng gói rồi đưa nó sang cổng ra gọi là chuyển tiếp.'],
    ['Với bảng trên, gói gửi đến 192.168.7.9 đi ra cổng nào?', 'Cổng A', 'Cổng B', 'Cổng C'], 1,
    'Nhóm thứ ba là 7 nên dòng 192.168.1.x không khớp. Dòng 192.168.x.x vẫn khớp và cụ thể hơn đường mặc định.');

  lesson('CH04-02', 'Địa chỉ IPv4 gồm những gì?',
    'Bạn thường thấy IPv4 viết thành bốn nhóm số, chẳng hạn 192.168.1.77. Mỗi nhóm biểu diễn 8 bit nên cả địa chỉ dài 32 bit.',
    bars('Một địa chỉ IPv4 trong mạng gia đình', 'Thập phân|192,1,p|168,1,p|1,1,p|77,1,t', 'Số bit|8,1,p|8,1,p|8,1,p|8,1,t', 'key|Ví dụ mạng /24 dành 24 bit đầu cho phần mạng.'),
    ['Đọc từng nhóm|Mỗi bit có hai giá trị 0 hoặc 1. Tám bit cho 256 cách viết, tương ứng các số từ 0 đến 255.',
     'Xác định phần chung|Trong ví dụ /24, 24 bit đầu chỉ mạng. Máy .77 và máy .20 cùng có ba nhóm đầu 192.168.1 nên thuộc cùng mạng này.',
     'Phân biệt phạm vi|192.168.1.77 là địa chỉ riêng, dùng trong mạng nội bộ. Hai nhà khác nhau có thể dùng trùng địa chỉ riêng mà không cần liên lạc trực tiếp.'],
    ['Vì sao 192.168.1.300 không phải địa chỉ IPv4 hợp lệ?', 'Có bốn nhóm số', 'Bắt đầu bằng 192', '300 vượt quá 255'], 2,
    'Từng nhóm chỉ có 8 bit nên giá trị lớn nhất là 255. Muốn ghi 300 cần nhiều hơn 8 bit.');

  lesson('CH04-03', 'Dấu /26 sau địa chỉ IP cho biết điều gì?',
    'Trong cách viết địa chỉ mạng gọi là CIDR, số sau dấu gạch chéo cho biết bao nhiêu bit đầu xác định mạng. Với /26, còn 32 − 26 = 6 bit cho các địa chỉ trong mạng.',
    bits('192.168.1.77/26 · Chỉ xét 8 bit cuối', 'IP|01001101|77', 'Mặt nạ|11000000|192', 'Kết quả|01000000|64', 'key|Giữ 2 bit đầu của nhóm này. Đặt 6 bit sau về 0.'),
    ['Tách 26 thành 24 + 2|Ba nhóm đầu dùng hết 24 bit. Nhóm cuối có 2 bit mạng và 6 bit máy. Mặt nạ dùng 1 cho bit mạng, 0 cho bit máy.',
     'Đọc hàng nhị phân|Từ trái sang phải, tám vị trí có giá trị 128, 64, 32, 16, 8, 4, 2, 1. Số 77 = 64 + 8 + 4 + 1, nên viết là 01001101.',
     'Tìm địa chỉ mạng|Phép AND chỉ cho 1 khi cả hai bit cùng là 1. Ghép từng cột với mặt nạ được 01000000, tức 64. Mạng là 192.168.1.64/26.'],
    ['Với 192.168.1.78/26, hai bit đầu của nhóm cuối vẫn là 01. Địa chỉ mạng là gì?', '192.168.1.64', '192.168.1.78', '192.168.1.128'], 0,
    'Giữ 01 rồi thêm sáu số 0 được 01000000, tức 64. Hai địa chỉ .77 và .78 cùng thuộc mạng .64/26.');

  lesson('CH04-04', 'Chia một mạng /24 thành bốn mạng nhỏ bằng cách nào?',
    'Chia mạng con là chia một dải địa chỉ thành các khối nhỏ hơn. Mỗi lần thêm một bit vào phần mạng, số khối tăng gấp đôi.',
    rows('Chia 192.168.1.0/24 thành bốn phần', 'Mạng 1|.0 đến .63|.1 – .62', 'Mạng 2|.64 đến .127|.65 – .126', 'Mạng 3|.128 đến .191|.129 – .190', 'Mạng 4|.192 đến .255|.193 – .254', 'key|Cột giữa là cả khối. Cột phải là dải cấp cho máy.'),
    ['Tìm số bit cần mượn|Hai bit tạo được bốn lựa chọn 00, 01, 10, 11. Tăng phần mạng từ 24 lên 26 bit, viết là /26.',
     'Tính kích thước khối|Còn 6 bit dành cho máy nên mỗi khối có 2⁶ = 64 địa chỉ. Điểm bắt đầu lần lượt là .0, .64, .128 và .192.',
     'Đếm địa chỉ cấp được|Ở mỗi khối trên, địa chỉ đầu là địa chỉ mạng, địa chỉ cuối là địa chỉ quảng bá tới cả mạng. Còn 64 − 2 = 62 địa chỉ cho máy.'],
    ['Trong mạng 192.168.1.64/26, địa chỉ nào có thể cấp cho máy tính?', '192.168.1.64', '192.168.1.77', '192.168.1.127'], 1,
    'Dải cấp được là .65 đến .126. Địa chỉ .64 chỉ mạng và .127 là địa chỉ quảng bá.');

  lesson('CH04-05', 'Máy mới vào Wi-Fi nhận địa chỉ IP từ đâu?',
    'Sau khi kết nối Wi-Fi, máy có thể tự xin cấu hình mạng bằng DHCP. Trong lần cấp mới, máy và máy chủ thường trao đổi bốn thông điệp.',
    rows('Cấp một địa chỉ IPv4 mới', '1 · Discover|Máy → Tìm máy chủ|Ai cấp IP?', '2 · Offer|Máy ← Đề nghị|.25', '3 · Request|Máy → Xin dùng|.25', '4 · ACK|Máy ← Xác nhận|Được cấp'),
    ['Tìm và nhận đề nghị|Máy chưa có địa chỉ nên gửi câu hỏi tới mạng cục bộ. Máy chủ DHCP đề nghị cho dùng địa chỉ 192.168.1.25.',
     'Chọn và xác nhận|Máy yêu cầu dùng địa chỉ đã chọn. Máy chủ xác nhận thời hạn cho dùng. Chữ đầu của bốn thông điệp ghép thành DORA.',
     'Dùng cấu hình|Ngoài địa chỉ, máy có thể nhận mặt nạ mạng, địa chỉ router để đi ra ngoài và máy chủ DNS để tra tên.'],
    ['Máy vừa nhận đề nghị cấp IP (Offer). Trong lần cấp mới này, máy làm gì tiếp theo?', 'Gửi Request', 'Gửi ACK cho máy chủ', 'Bỏ qua mọi bước còn lại'], 0,
    'Offer là lời đề nghị. Máy gửi Request để xin dùng địa chỉ đã chọn, sau đó máy chủ trả ACK.');

  lesson('CH04-06', 'Gói 4.000 byte đi qua đường chỉ cho 1.500 byte thế nào?',
    'MTU là kích thước gói IP lớn nhất mà liên kết có thể chở nguyên vẹn. Nếu cho phép phân mảnh, router IPv4 có thể chia gói thành các mảnh nhỏ.',
    rows('MTU 1.500 byte · Mỗi mảnh có 20 byte tiêu đề', 'Mảnh 1|1.480 + 20 = 1.500|Offset 0', 'Mảnh 2|1.480 + 20 = 1.500|Offset 185', 'Mảnh 3|1.020 + 20 = 1.040|Offset 370', 'key|Offset cho biết vị trí phần dữ liệu theo nhóm 8 byte.'),
    ['Tách phần dữ liệu|Gói gốc có 4.000 − 20 = 3.980 byte dữ liệu. Giả sử tiêu đề mỗi mảnh dài 20 byte và cờ cấm phân mảnh tắt.',
     'Chia vừa từng mảnh|Mỗi mảnh đầy chứa 1.500 − 20 = 1.480 byte dữ liệu, vừa chia hết cho 8. Sau hai mảnh, còn 3.980 − 2 × 1.480 = 1.020 byte.',
     'Đánh dấu vị trí|Mảnh hai bắt đầu sau 1.480 byte dữ liệu nên offset là 1.480 ÷ 8 = 185. Máy đích dựa vào vị trí để ghép lại.'],
    ['Nếu mảnh ba bắt đầu sau 2.960 byte dữ liệu, offset của nó là bao nhiêu?', '2.960', '1.480', '370'], 2,
    'Chia 2.960 cho 8 được 370. Khi tính vị trí, chỉ đếm dữ liệu gốc, bỏ qua tiêu đề của từng mảnh.');

  lesson('CH04-07', 'Nếu gói IPv6 quá lớn, ai sẽ thu nhỏ nó?',
    'IPv6 dùng địa chỉ dài 128 bit. Khi gặp gói quá lớn, router IPv6 báo cho máy gửi để máy gửi điều chỉnh kích thước.',
    rows('Gói IPv6 dài 1.600 byte, đường ra chỉ cho 1.500', 'Máy gửi|Gửi gói lớn →|1.600 byte', 'Router|← Báo gói quá lớn|MTU 1.500', 'Máy gửi|Điều chỉnh rồi gửi →|≤ 1.500 byte'),
    ['So với IPv4|Một địa chỉ IPv4 có 32 bit. Địa chỉ IPv6 có 128 bit và thường viết thành các nhóm cách nhau bằng dấu hai chấm.',
     'Nhận thông báo|Router bỏ gói quá lớn và gửi bản tin báo lỗi Packet Too Big bằng ICMPv6, giao thức truyền thông tin điều khiển của IPv6.',
     'Điều chỉnh ở nguồn|Máy gửi có thể chia dữ liệu ứng dụng thành phần nhỏ hơn hoặc tự phân mảnh khi cần. Router IPv6 không làm thay bước này.'],
    ['Sau thông báo Packet Too Big, bên nào có thể phân mảnh gói IPv6?', 'Router trung gian', 'Máy gửi', 'Máy nhận'], 1,
    'IPv6 chỉ cho phép nguồn phân mảnh. Router trung gian thông báo giới hạn của đường ra để nguồn điều chỉnh.');

  lesson('CH04-08', 'Đường ít chặng nhất có luôn là đường tốt nhất?',
    'Mỗi đường nối giữa hai router có thể mang một chi phí. Thuật toán Dijkstra tìm đường có tổng chi phí nhỏ nhất khi các chi phí không âm.',
    ['graph','Đường từ A tới C · Số trên cạnh là chi phí'],
    ['Bắt đầu ở A|Từ A đi thẳng tới C tốn 7, tới B tốn 2. Đó là hai chi phí tạm thời đầu tiên.',
     'Xét B trước|Trong các điểm chưa chốt, B có chi phí nhỏ nhất nên được chọn. Đi từ B tới C tốn thêm 3, vậy đường qua B tốn 2 + 3 = 5.',
     'Cập nhật đường tới C|Vì 5 nhỏ hơn 7, thay chi phí tạm thời tới C bằng 5. Chọn C tiếp theo và chốt đường A → B → C.'],
    ['Nếu chi phí từ B tới C tăng lên 6 và các cạnh khác giữ nguyên, nên đi đường nào từ A?', 'Đi thẳng A → C', 'Đi A → B → C', 'Hai đường bằng nhau'], 0,
    'Đường qua B lúc này tốn 2 + 6 = 8, cao hơn chi phí 7 của đường trực tiếp.');


  lesson('CH05-01', 'Gói tin đi qua một chặng như thế nào?',
    'Để chuyển gói IP trên một đường nối, thiết bị mạng bọc gói trong một khung. Khung chứa thông tin để giao dữ liệu trong chặng đó và kiểm tra lỗi.',
    bars('Một khung Ethernet được giản lược', 'Khung|MAC,2,t|Gói IP,4,p|FCS,2,t', 'Bên trong|IP,2,p|Dữ liệu,4,g', 'key|Hai phần màu xanh thuộc khung bao ngoài gói IP.'),
    ['Bắt đầu từ card mạng|Card mạng là bộ phận nối máy vào mạng. Khi gửi qua dây Ethernet, nó phối hợp với phần mềm để tạo khung.',
     'Đọc hai đầu khung|Phần đầu có địa chỉ MAC đích và nguồn. Phần cuối có mã kiểm tra lỗi gọi là FCS. Gói IP nằm bên trong.',
     'Nhận và chuyển tiếp|Khi đến router, khung được kiểm tra. Router lấy gói IP ra, chọn đường đi rồi bọc lại cho chặng kế tiếp.'],
    ['Router vừa nhận một khung Ethernet hợp lệ. Nó lấy phần nào ra để quyết định đường đi tới mạng đích?', 'Mã kiểm tra lỗi', 'Gói IP', 'Tín hiệu điện'], 1,
    'Địa chỉ IP đích nằm trong gói IP. Mã FCS chỉ giúp kiểm tra khung trên chặng vừa đi qua.');

  lesson('CH05-02', 'Thêm một bit có thể giúp phát hiện lỗi ra sao?',
    'Với kiểm tra chẵn, bên gửi thêm một bit để tổng số bit 1 là số chẵn. Bên nhận đếm lại để tìm dấu hiệu sai lệch.',
    rows('Dữ liệu gốc 1011 có ba bit 1', 'Trước khi gửi|1011 và bit thêm 1|4 số 1', 'Đổi một bit|1001 và bit thêm 1|3 số 1', 'Đổi hai bit|0010 và bit thêm 1|2 số 1'),
    ['Tạo bit kiểm tra|Chuỗi 1011 có ba bit 1. Thêm một bit 1 được 10111 với bốn bit 1, vừa đủ chẵn.',
     'Phát hiện một lỗi|Giả sử một bit 1 biến thành 0. Chuỗi nhận là 10011, có ba bit 1. Số lẻ cho thấy chuỗi đã thay đổi.',
     'Hiểu giới hạn|Hai bit cùng đổi có thể vẫn cho tổng chẵn. Phép kiểm tra này cũng không cho biết chính xác bit nào cần sửa.'],
    ['Chuỗi 1100 cần thêm bit nào để tổng số bit 1 là chẵn?', '1', 'Phải thêm hai bit', '0'], 2,
    '1100 đã có hai bit 1, là số chẵn. Thêm 0 sẽ giữ nguyên tổng đó.');

  lesson('CH05-03', 'Tính mã kiểm tra CRC bằng cách nào?',
    'CRC tạo các bit kiểm tra từ phần dư của phép chia nhị phân. Ta dùng phép XOR, trong đó hai bit giống nhau cho 0, hai bit khác nhau cho 1.',
    rows('Dữ liệu 1101 · Chuỗi chia 1001', 'Nối 3 số 0|1101 → 1101000|7 bit', 'XOR lần 1|1101000 ⊕ 1001000|0100000', 'XOR lần 2|0100000 ⊕ 0100100|0000100', 'Chuỗi gửi|1101 ghép với 100|1101100'),
    ['Chuẩn bị phép chia|Chuỗi chia 1001 có bốn bit. Lấy 4 − 1 = 3 để biết cần nối ba số 0 vào dữ liệu và giữ ba bit làm phần dư.',
     'Căn theo bit 1 đầu tiên|Đặt số 1 đầu của chuỗi chia thẳng với số 1 đầu của phần đang xét. XOR từng cột rồi lặp lại cho tới khi còn ít hơn bốn bit có nghĩa.',
     'Gắn phần dư|Ba bit cuối là 100. Thay ba số 0 đã nối bằng 100. Bên nhận chia chuỗi 1101100 cho 1001, nếu dư khác 0 thì phát hiện lỗi.'],
    ['Nếu chuỗi chia là 10011, cần nối bao nhiêu số 0 trước khi chia?', '3', '4', '5'], 1,
    'Chuỗi chia dài 5 bit nên phần dư dài 5 − 1 = 4 bit. Bên gửi nối 4 số 0 trước khi tính.');

  lesson('CH05-04', 'Nhiều máy cùng dùng Wi-Fi, ai được gửi trước?',
    'Các máy dùng chung một kênh vô tuyến có thể gây nhiễu cho nhau khi cùng phát. Wi-Fi giảm nguy cơ này bằng cách nghe kênh và chờ ngẫu nhiên.',
    bars('Kênh vừa rảnh, hai máy cùng muốn gửi', 'Máy A|Chờ,1,g|Phát,3,p|,2,g', 'Máy B|Chờ,1,g|Tạm dừng,3,g|Chờ,1,g|Phát,1,t', 'key|Thời gian đi từ trái sang phải. Ví dụ bỏ qua các khoảng nghỉ cố định.'),
    ['Nghe trước khi gửi|Nếu kênh bận, thiết bị chờ. Khi cả hai cùng muốn gửi, chúng có thể chọn các khoảng chờ ngẫu nhiên khác nhau.',
     'Đếm khi kênh rảnh|A đếm hết trước nên bắt đầu phát. B nghe thấy kênh bận và tạm dừng đếm. Khi kênh rảnh đủ lâu, B đếm tiếp.',
     'Vẫn có thể trùng lượt|Cơ chế này gọi là CSMA/CA. Nếu hai máy chọn trùng thời điểm, dữ liệu vẫn có thể va chạm và cần truyền lại.'],
    ['Trong ví dụ, B đang đếm lùi thì nghe A bắt đầu phát. B làm gì?', 'Tạm dừng đếm', 'Phát cùng A', 'Rời mạng Wi-Fi'], 0,
    'B giữ phần thời gian còn lại và tiếp tục đếm khi kênh rảnh đủ lâu. Cách này giảm khả năng các máy phát cùng lúc.');

  lesson('CH05-05', 'Biết địa chỉ IP rồi, vì sao vẫn cần ARP?',
    'Để gửi khung Ethernet, máy cần địa chỉ MAC của thiết bị nhận trên mạng cục bộ. ARP giúp tìm địa chỉ MAC tương ứng với một địa chỉ IPv4 ở ngay mạng đó.',
    rows('Máy .77 trong mạng 192.168.1.0/24', 'Đích cùng mạng|192.168.1.20|Hỏi MAC của .20', 'Đích ở xa|192.0.2.8|Hỏi MAC của .1', 'Router mặc định|192.168.1.1|Cổng ra ngoài'),
    ['Xác định chặng đầu|Máy so phần mạng của đích với của mình. Nếu gửi cho .20 cùng mạng, nó cần MAC của .20. Nếu gửi ra ngoài, nó cần MAC của router .1.',
     'Hỏi khi chưa biết|Máy tra bảng lưu IP và MAC. Nếu chưa có, nó gửi câu hỏi ARP trong mạng cục bộ để tìm thiết bị có IP cần tra.',
     'Nhận và nhớ|Thiết bị có IP đó phản hồi địa chỉ MAC. Máy gửi lưu kết quả tạm thời, rồi ghi MAC này vào khung của chặng đầu.'],
    ['Máy .77 muốn gửi tới 192.0.2.8 qua router .1 và chưa biết MAC. Nó dùng ARP để hỏi IP nào?', '192.0.2.8', '192.168.1.77', '192.168.1.1'], 2,
    'Đích nằm ngoài mạng /24 của máy gửi. Khung đầu cần tới router .1 trong mạng nhà, còn địa chỉ IP đích của gói vẫn là 192.0.2.8.');

  lesson('CH05-06', 'Switch học được máy nào nối với cổng nào ra sao?',
    'Mỗi khi một khung đi vào, switch đọc MAC nguồn và ghi lại cổng vừa nhận. Nó dùng MAC đích để quyết định chuyển khung đi đâu.',
    path('A gửi trước, B trả lời sau', 'pc|Máy A|Cổng 1', 'switch|Switch|Ghi nhớ cổng', 'pc|Máy B|Cổng 2', 'back|B trả lời qua switch, switch đã biết A ở cổng 1'),
    ['Học từ người gửi|Lúc đầu bảng còn trống. Khung của A đi vào cổng 1, nên switch ghi địa chỉ MAC của A ứng với cổng 1.',
     'Khi chưa biết người nhận|Switch chưa biết B ở đâu nên gửi ra các cổng còn lại trong cùng mạng cục bộ ảo (VLAN), trừ cổng vừa nhận.',
     'Khi B trả lời|Switch học MAC của B ở cổng 2. Vì đã biết A ở cổng 1, nó chỉ chuyển khung trả lời ra cổng 1.'],
    ['Sau hai lượt trên, A gửi tiếp cho B khi bảng vẫn còn hiệu lực. Switch chuyển ra đâu?', 'Cổng 1', 'Cổng 2', 'Tất cả các cổng'], 1,
    'Switch đã học B ở cổng 2 từ khung trả lời trước đó. Bây giờ nó chỉ cần chuyển tới cổng 2.');

  lesson('CH05-07', 'Từ Wi-Fi tới trang web, các phần vừa học nối với nhau thế nào?',
    'Trở lại lúc bạn mở trang của trường. Giả sử máy đã vào Wi-Fi, có cấu hình mạng và trình duyệt dùng HTTPS qua TCP để lấy trang.',
    path('Từ máy của bạn tới máy chủ web', 'pc|Máy của bạn|Mở trang', 'router|Router Wi-Fi|Chuyển gói', 'server|Máy chủ|Trả trang', 'back|Dữ liệu trở về, trình duyệt dựng trang'),
    ['Tìm nơi cần tới|Nếu chưa biết IP, máy tra DNS theo tên trang. Trình duyệt mở kết nối TCP đến cổng 443 và thiết lập kênh bảo mật để gửi yêu cầu web.',
     'Đi chặng đầu qua Wi-Fi|Điểm truy cập Wi-Fi (AP) nối máy không dây vào mạng cục bộ. Trong ví dụ, AP và router nằm chung một hộp. Router chuyển gói IP sang mạng kế tiếp.',
     'Nhận nội dung|Qua từng chặng, khung liên kết được tạo lại khi đi qua router. Ở máy bạn, TCP sắp dữ liệu theo thứ tự để trình duyệt nhận và hiển thị trang.'],
    ['Sau khi đã tìm được IP, thành phần nào chuyển gói từ mạng nhà sang mạng của nhà cung cấp?', 'Router', 'DNS', 'Trình duyệt'], 0,
    'DNS giúp tìm địa chỉ, trình duyệt yêu cầu và hiển thị trang, còn router chuyển gói qua ranh giới giữa các mạng.');

  window.NETLAB_START = lessons;
})();
