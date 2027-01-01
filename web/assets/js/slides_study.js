/* Concise learning goals and retrieval prompts for the 37 visual lecture slides. */
window.MMT_STUDY_NOTES = {
  "INTRO-01": {
    focus: "Bản đồ môn học",
    core: "Mạng phối hợp 5 tầng để đưa dữ liệu từ ứng dụng xuống môi trường truyền dẫn rồi tới máy nhận.",
    check: "Khi mở một trang web, dữ liệu đi qua 5 tầng TCP/IP theo thứ tự nào?",
    answer: "Ứng dụng → Giao vận → Mạng → Liên kết → Vật lý. Mỗi tầng dùng dịch vụ của tầng bên dưới."
  },
  "CH01-01": {
    focus: "Khái niệm nền",
    core: "Một mạng cần thiết bị đầu cuối, đường truyền và quy tắc giao tiếp (giao thức).",
    check: "Kể tên ba thành phần cơ bản của một mạng máy tính.",
    answer: "Thiết bị đầu cuối/thiết bị mạng, đường truyền và kiến trúc/giao thức mạng."
  },
  "CH01-02": {
    focus: "Internet và mạng truy cập",
    core: "Internet là mạng của các mạng; access network nối thiết bị đầu cuối vào ISP.",
    check: "Tổ chức nào chuẩn hóa Internet bằng các tài liệu RFC?",
    answer: "IETF xây dựng các tiêu chuẩn Internet và công bố chúng dưới dạng RFC."
  },
  "CH01-03": {
    focus: "Chuyển mạch",
    core: "Chuyển mạch gói chia sẻ đường truyền; store-and-forward yêu cầu nhận đủ gói trước khi phát tiếp.",
    check: "Bỏ qua trễ lan truyền và xếp hàng, một gói L bit qua N liên kết R bps mất bao lâu để được phát hết?",
    answer: "N × L/R giây, với giả định store-and-forward và các liên kết có cùng tốc độ R."
  },
  "CH01-04": {
    focus: "Công thức và đơn vị",
    core: "L/R là trễ truyền; d/s là trễ lan truyền. Với L bit/gói, a gói/giây và R bit/giây, tải đến là ρ=La/R.",
    check: "Nếu ρ=La/R tiến tới 1, hàng đợi có còn ổn định không?",
    answer: "Không nên xem ρ=1 là ổn định. Điều kiện ổn định cơ bản là ρ<1; ρ≥1 khiến tải đến bằng hoặc vượt năng lực phục vụ."
  },
  "CH01-05": {
    focus: "Phân tầng và PDU",
    core: "Mỗi tầng đóng gói dữ liệu thành PDU riêng: message, segment, datagram, frame và bit.",
    check: "Đọc thứ tự PDU từ tầng ứng dụng xuống tầng vật lý.",
    answer: "Message → Segment → Datagram → Frame → Bit."
  },
  "CH01-06": {
    focus: "Đóng gói",
    core: "Host thêm header khi gửi; router thay frame cho chặng kế tiếp; host đích tháo gói theo tầng.",
    check: "Router thường thay đổi thông tin nào khi chuyển một gói sang liên kết kế tiếp?",
    answer: "Router bỏ frame cũ và tạo frame mới với MAC của chặng kế tiếp. IP đầu-cuối thường giữ nguyên, trừ trường hợp NAT; TTL cũng giảm qua mỗi router."
  },
  "CH01-07": {
    focus: "Ôn và tính nhanh",
    core: "Đổi byte sang bit trước khi tính L/R; thông lượng đường đi bị giới hạn bởi liên kết chậm nhất.",
    check: "Gói 1000 byte có bao nhiêu bit?",
    answer: "1000 × 8 = 8000 bit. Sau đó mới chia cho tốc độ R tính bằng bit/giây."
  },
  "CH02-01": {
    focus: "Kiến trúc ứng dụng",
    core: "Ứng dụng mạng chạy ở các end system; mô hình chính là client-server, P2P và lai.",
    check: "Trong P2P, mỗi peer có thể đảm nhiệm hai vai trò nào?",
    answer: "Vừa yêu cầu/tải dữ liệu, vừa cung cấp/chia sẻ dữ liệu cho peer khác."
  },
  "CH02-02": {
    focus: "Socket và định danh",
    core: "Socket là giao diện giữa ứng dụng và tầng giao vận; cổng giúp giao dữ liệu tới đúng tiến trình.",
    check: "TCP dùng bộ giá trị nào để phân biệt một kết nối?",
    answer: "Bộ 4: IP nguồn, cổng nguồn, IP đích và cổng đích. UDP thường phân kênh theo IP/cổng đích."
  },
  "CH02-03": {
    focus: "HTTP và RTT",
    core: "HTTP là giao thức ứng dụng; persistent connection tái sử dụng kết nối. HTTP/1.1 pipelining là mô hình lịch sử hữu ích để tính RTT.",
    check: "Với một HTML và N đối tượng, mô hình non-persistent tuần tự cần xấp xỉ bao nhiêu RTT?",
    answer: "2(N+1) RTT cộng thời gian truyền dữ liệu, nếu bỏ qua DNS, xử lý máy chủ và các kết nối song song. HTTP/2 dùng multiplexing thay vì HTTP/1.1 pipelining."
  },
  "CH02-04": {
    focus: "HTTP message và cache",
    core: "Request/response gồm dòng mở đầu, header và phần thân; cache có thể phục vụ bản sao còn hợp lệ.",
    check: "Conditional GET nhận 304 Not Modified có nghĩa gì?",
    answer: "Bản sao được cache chưa thay đổi; trình duyệt có thể dùng bản đã lưu thay vì tải lại toàn bộ nội dung."
  },
  "CH02-05": {
    focus: "FTP",
    core: "FTP tách kênh điều khiển và kênh dữ liệu; cổng dữ liệu phụ thuộc chế độ active/passive.",
    check: "Cổng 21 dùng cho gì, và cổng 20 có luôn là cổng dữ liệu không?",
    answer: "Cổng 21 là kênh điều khiển. Cổng 20 là cổng nguồn mặc định trong active mode; passive mode thương lượng một cổng dữ liệu khác ở máy chủ."
  },
  "CH02-06": {
    focus: "Email",
    core: "SMTP đẩy thư giữa máy gửi và máy chủ thư; POP3/IMAP hoặc webmail giúp người nhận lấy thư.",
    check: "Bob dùng giao thức nào để đọc thư đã nằm trong mailbox?",
    answer: "POP3, IMAP hoặc giao diện webmail qua HTTP/HTTPS; SMTP chủ yếu dùng để gửi/chuyển thư. MIME mô tả cách mang tệp và nội dung đa dạng."
  },
  "CH02-07": {
    focus: "DNS",
    core: "DNS phân giải tên theo hệ thống phân cấp; cache lưu kết quả trong thời hạn TTL của bản ghi.",
    check: "DNS chỉ sử dụng UDP cổng 53 phải không?",
    answer: "Không. DNS dùng UDP phổ biến và cũng phải hỗ trợ TCP cổng 53, chẳng hạn khi phản hồi lớn hoặc truyền vùng. TTL do bản ghi quy định, không cố định hai ngày."
  },
  "CH03-01": {
    focus: "Mux và demux",
    core: "Tầng giao vận ghép dữ liệu từ nhiều ứng dụng khi gửi và phân kênh tới đúng socket khi nhận.",
    check: "TCP dùng bộ trường nào để nhận diện một luồng kết nối?",
    answer: "IP nguồn, cổng nguồn, IP đích và cổng đích; giao thức vận chuyển cũng xác định loại socket."
  },
  "CH03-02": {
    focus: "UDP và checksum",
    core: "UDP có header 8 byte, ít chức năng; checksum giúp phát hiện lỗi nhưng UDP không tự đảm bảo tin cậy.",
    check: "Nếu payload dài K byte, trường Length của UDP bằng bao nhiêu?",
    answer: "8 + K byte, gồm header UDP 8 byte và payload."
  },
  "CH03-03": {
    focus: "Truyền tin cậy",
    core: "Checksum, số thứ tự, ACK và timer lần lượt xử lý lỗi bit, gói trùng và mất gói/ACK.",
    check: "Trong rdt3.0, timer giúp bên gửi phát hiện điều gì?",
    answer: "Không nhận ACK kịp thời, có thể do gói dữ liệu hoặc ACK bị mất; bên gửi truyền lại sau timeout."
  },
  "CH03-04": {
    focus: "Cửa sổ và hiệu suất",
    core: "Pipelining giữ nhiều gói đang bay để tận dụng đường truyền; GBN gửi lại cả dải, SR chỉ gửi lại gói mất.",
    check: "Muốn dùng hiệu quả liên kết có RTT lớn, vì sao cần cửa sổ nhiều gói?",
    answer: "Một gói đơn lẻ sẽ chờ ACK trong phần lớn RTT. Cửa sổ cần đủ lớn so với bandwidth-delay product để giữ đường truyền bận."
  },
  "CH03-05": {
    focus: "TCP sequence và ACK",
    core: "TCP đánh số byte; ACK tích lũy biểu thị byte tiếp theo mà bên nhận đang chờ.",
    check: "Đã nhận đủ byte 0–535 nhưng đang thiếu byte 536 thì ACK là bao nhiêu?",
    answer: "ACK = 536, tức byte tiếp theo đang chờ."
  },
  "CH03-06": {
    focus: "Flow và congestion",
    core: "rwnd bảo vệ bộ đệm bên nhận; cwnd giới hạn lượng dữ liệu theo tình trạng tắc nghẽn mạng.",
    check: "Lượng dữ liệu chưa ACK mà bên gửi có thể giữ bị giới hạn bởi gì?",
    answer: "min(rwnd, cwnd). Đường cong sau mất gói cần ghi rõ biến thể TCP; hình đơn giản hóa ở đây theo Reno."
  },
  "CH03-07": {
    focus: "Ôn TCP/UDP",
    core: "TCP cung cấp truyền tin cậy có kết nối; UDP tối giản, còn độ trễ và độ tin cậy phụ thuộc ứng dụng/mạng.",
    check: "Có thể kết luận UDP luôn nhanh hơn TCP không?",
    answer: "Không. UDP giảm một số bước và overhead, nhưng tốc độ/độ trễ thực tế còn phụ thuộc mạng và cách ứng dụng xử lý mất gói."
  },
  "CH04-01": {
    focus: "Định tuyến",
    core: "Routing tính đường đi; forwarding chuyển gói tại một router theo bảng chuyển tiếp.",
    check: "Router dùng longest-prefix match để chọn gì?",
    answer: "Chọn mục trong forwarding table có tiền tố khớp dài nhất với địa chỉ IP đích."
  },
  "CH04-02": {
    focus: "IPv4 và địa chỉ",
    core: "IPv4 dài 32 bit và gắn với interface; phân lớp A/B/C là kiến thức lịch sử, CIDR mới là cách biểu diễn hiện hành.",
    check: "Ba khối địa chỉ IPv4 private thường gặp là gì?",
    answer: "10.0.0.0/8, 172.16.0.0/12 và 192.168.0.0/16."
  },
  "CH04-03": {
    focus: "CIDR và phép AND",
    core: "Tiền tố CIDR cho biết số bit mạng; địa chỉ mạng = địa chỉ IP AND subnet mask.",
    check: "Địa chỉ mạng của 144.28.16.17/20 là gì?",
    answer: "144.28.16.0/20. Mask /20 là 255.255.240.0."
  },
  "CH04-04": {
    focus: "Subnetting",
    core: "Chọn số bit mượn theo số mạng cần, rồi tính prefix, bước nhảy và dải host.",
    check: "Subnet /28 có bao nhiêu địa chỉ dùng được theo cách tính thông thường?",
    answer: "16 địa chỉ tổng, thường tính 14 host dùng được sau khi bỏ địa chỉ mạng và broadcast. Liên kết point-to-point /31 là ngoại lệ đặc biệt."
  },
  "CH04-05": {
    focus: "DHCP",
    core: "DHCP cấp cấu hình IP theo trình tự Discover, Offer, Request, ACK (DORA).",
    check: "Hãy đọc đúng thứ tự DORA.",
    answer: "Discover → Offer → Request → ACK. Gói cấp IP có thể kèm subnet mask, gateway, DNS và thời hạn thuê."
  },
  "CH04-06": {
    focus: "Phân mảnh IPv4",
    core: "Mỗi fragment có header riêng; offset tính theo đơn vị 8 byte; router chuyển tiếp, host đích tái hợp.",
    check: "Fragment bắt đầu tại byte 1480 có Fragment Offset bằng bao nhiêu?",
    answer: "1480/8 = 185."
  },
  "CH04-07": {
    focus: "ICMP và IPv6",
    core: "IPv6 dùng địa chỉ 128 bit; router IPv6 không phân mảnh gói, mà báo Packet Too Big để nguồn điều chỉnh.",
    check: "IPv6 dài bao nhiêu bit và router làm gì nếu MTU không đủ?",
    answer: "128 bit. Router gửi ICMPv6 Packet Too Big; việc phân mảnh do host nguồn xử lý khi cần."
  },
  "CH04-08": {
    focus: "Thuật toán định tuyến",
    core: "Dijkstra chọn nút chưa xét có chi phí tạm thời nhỏ nhất; Bellman-Ford cập nhật qua thông tin láng giềng.",
    check: "Ở mỗi vòng Dijkstra, chọn nút nào tiếp theo?",
    answer: "Nút chưa nằm trong tập đã chốt có khoảng cách tạm thời nhỏ nhất. Sau đó cập nhật chi phí tới các láng giềng."
  },
  "CH05-01": {
    focus: "Tầng liên kết",
    core: "Tầng liên kết chuyển frame giữa hai nút kề nhau; frame mang datagram và thông tin MAC/FCS.",
    check: "Frame dùng địa chỉ nào để chuyển tiếp trên liên kết cục bộ?",
    answer: "Địa chỉ MAC nguồn/đích; router tạo frame mới cho mỗi liên kết kế tiếp."
  },
  "CH05-02": {
    focus: "Phát hiện và sửa lỗi",
    core: "Parity/checksum/CRC phát hiện lỗi; ARQ dùng ACK và truyền lại. Selective Repeat chỉ truyền lại gói thiếu/lỗi.",
    check: "GBN và Selective Repeat khác nhau thế nào khi mất một gói?",
    answer: "GBN truyền lại gói mất và các gói sau trong cửa sổ; Selective Repeat đệm gói đúng đến sai thứ tự và chỉ truyền lại gói mất."
  },
  "CH05-03": {
    focus: "Tính CRC",
    core: "Bên gửi nối r bit 0 rồi chia XOR cho đa thức sinh bậc r; bên nhận chia codeword để kiểm tra dư.",
    check: "Với G=1001, bậc r bằng bao nhiêu và bên gửi thêm bao nhiêu bit 0?",
    answer: "r=3; thêm 3 bit 0 vào dữ liệu trước khi chia XOR."
  },
  "CH05-04": {
    focus: "Chia sẻ môi trường",
    core: "MAC điều phối nhiều nút trên môi trường chung bằng chia kênh, truy cập ngẫu nhiên hoặc luân phiên.",
    check: "Ethernet dùng CSMA/CD; Wi-Fi dùng cơ chế nào?",
    answer: "Wi-Fi dùng CSMA/CA để giảm khả năng va chạm; thiết bị không phát hiện collision như Ethernet half-duplex cổ điển."
  },
  "CH05-05": {
    focus: "ARP và chặng kế tiếp",
    core: "ARP tìm MAC của đích trong LAN; nếu IP ở mạng xa, máy gửi tìm MAC của default gateway.",
    check: "Khi gửi tới máy ở mạng khác, MAC đích trong frame đầu tiên là của ai?",
    answer: "MAC của router/default gateway trên LAN nguồn, không phải MAC của host đích ở mạng xa. NAT có thể thay đổi IP đầu-cuối."
  },
  "CH05-06": {
    focus: "Ethernet và switch",
    core: "Switch học MAC nguồn cùng cổng vào; đích chưa biết thì flood trong VLAN, đích đã biết thì chuyển đúng cổng.",
    check: "Switch học bảng MAC từ địa chỉ nào của frame vừa nhận?",
    answer: "Địa chỉ MAC nguồn và cổng vào của frame. Preamble/SFD thuộc phần đồng bộ trên đường truyền; FCS là trường kiểm lỗi của frame MAC."
  },
  "CH05-07": {
    focus: "Ôn liên kết và toàn môn",
    core: "Nhớ đường đi theo lớp: IP định tuyến giữa các mạng, MAC chuyển frame trong từng liên kết; Wi-Fi dùng AP ở infrastructure BSS.",
    check: "Khi gói IP đi qua router, địa chỉ nào thường đổi ở mỗi chặng và địa chỉ nào được giữ nguyên?",
    answer: "MAC nguồn/đích của frame thay theo từng chặng; IP nguồn/đích thường giữ nguyên, trừ khi có NAT. Wi-Fi hiện đại còn có các thế hệ 802.11ax/be ngoài bảng lịch sử a/b/g/n/ac."
  }
};
