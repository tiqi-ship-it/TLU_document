window.MMT_QUIZ_BANK_45 = [
  // =========================================================================
  // CHƯƠNG 4: TẦNG MẠNG (20 CÂU: q4-01 .. q4-20)
  // =========================================================================
  {
    id: "q4-01",
    chapterId: 4,
    topic: "Chức năng tầng mạng",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 4",
    q: "Trong tầng mạng (Network Layer), hai chức năng cơ bản Định tuyến (Routing) và Chuyển tiếp (Forwarding) khác nhau như thế nào?",
    options: [
      "Định tuyến là chuyển gói tin từ cổng vào ra cổng ra của một router; Chuyển tiếp là xác định đường đi từ nguồn tới đích qua mạng.",
      "Định tuyến là xác định đường đi của gói tin từ nguồn tới đích thông qua mạng bằng giải thuật dẫn đường; Chuyển tiếp là chuyển gói tin từ đầu vào ra đầu ra thích hợp tại một router dựa vào bảng chuyển tiếp.",
      "Định tuyến chỉ thực hiện tại máy trạm (host); Chuyển tiếp chỉ thực hiện tại bộ chuyển mạch tầng 2 (switch).",
      "Định tuyến sử dụng địa chỉ vật lý MAC 48-bit; Chuyển tiếp sử dụng số hiệu cổng (Port) 16-bit của tầng giao vận."
    ],
    correct: 1,
    explain: "Theo Slide 4 Chương 4: Định tuyến/Dẫn đường (routing) xác định đường đi của gói tin giữa hai đầu cuối từ nguồn tới đích qua mạng (dùng giải thuật dẫn đường). Chuyển tiếp (forwarding) là hành động cục bộ tại một router nhằm chuyển gói tin từ cổng đầu vào ra cổng đầu ra thích hợp dựa vào bảng chuyển tiếp (forwarding table)."
  },
  {
    id: "q4-02",
    chapterId: 4,
    topic: "Kiến trúc Router",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 6",
    q: "Theo kiến trúc cơ bản của bộ định tuyến (Router) gồm 4 thành phần chính, thành phần nào thuộc phần điều khiển (phần mềm) chịu trách nhiệm thực hiện các giao thức định tuyến, duy trì bảng định tuyến và tính toán bảng chuyển tiếp?",
    options: [
      "Các cổng vào (Input ports)",
      "Mạng chuyển mạch (Switching fabric)",
      "Bộ xử lý định tuyến (Routing processor)",
      "Các cổng ra (Output ports)"
    ],
    correct: 2,
    explain: "Theo Slide 6 Chương 4: Kiến trúc Router gồm 4 phần: (1) Các cổng vào, (2) Mạng chuyển mạch (kết nối cổng vào và cổng ra), (3) Các cổng ra — ba phần này thuộc phần dữ liệu (phần cứng) thực hiện chuyển tiếp; và (4) Bộ xử lý định tuyến (thuộc phần điều khiển/phần mềm) thực hiện các giao thức định tuyến, duy trì bảng định tuyến và tính toán bảng chuyển tiếp."
  },
  {
    id: "q4-03",
    chapterId: 4,
    topic: "Giao diện mạng & Địa chỉ IPv4",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 10",
    q: "Phát biểu nào sau đây là ĐÚNG khi nói về giao diện mạng (Interface) và cấu trúc địa chỉ IPv4?",
    options: [
      "Mỗi địa chỉ IPv4 dài 48 bit chia thành 6 octet và được gán cố định cho mỗi máy tính vật lý.",
      "Mỗi router chỉ cần duy nhất 1 giao diện (interface) để kết nối và định tuyến giữa các mạng.",
      "Địa chỉ IPv4 gồm 32 bit chia thành 4 octet (mỗi octet 8 bit) dùng để định danh cho một giao diện (interface) của host hoặc router; router có tối thiểu 2 interface.",
      "Chuyển đổi địa chỉ nhị phân 11011111.00000001.00000001.00000100 sang thập phân ta được 223.1.1.8."
    ],
    correct: 2,
    explain: "Theo Slide 10 Chương 4: Giao diện (Interface) là kết nối giữa host/router và liên kết vật lý. Router có tối thiểu 2 kết nối (mỗi kết nối là 1 interface). Địa chỉ IPv4 là một nhóm 32 bit chia thành 4 octet định danh cho một interface. Chuỗi 11011111.00000001.00000001.00000100 có giá trị thập phân là 223.1.1.4 (vì 00000100 = 4)."
  },
  {
    id: "q4-04",
    chapterId: 4,
    topic: "Phân lớp địa chỉ IPv4",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 12-14",
    q: "Trong cách phân lớp địa chỉ IPv4 truyền thống (A, B, C, D, E), phát biểu nào sau đây là CHÍNH XÁC?",
    options: [
      "Lớp B có các bit cao của Octet 1 dạng 10nn nnnn, giá trị thập phân Octet 1 từ 128 đến 191, gồm 16 bit phần mạng và 16 bit phần host (65.534 host/mạng).",
      "Lớp C có giá trị thập phân Octet 1 từ 192 đến 239 và hỗ trợ tối đa 256 máy trạm (host) trên mỗi mạng.",
      "Địa chỉ 127.34.25.189 là địa chỉ IP Public thông thường dùng để gán cho máy chủ Web trên mạng lớp A.",
      "Lớp D (240 - 255) dùng cho truyền thông Multicast và Lớp E (224 - 239) dùng cho dự phòng nghiên cứu."
    ],
    correct: 0,
    explain: "Theo Slide 12 & 14 Chương 4: Lớp A có Octet 1 từ 0–127 (0nnn nnnn), trong đó dải 127.x.x.x dùng cho Loopback (không gán cho host mạng chuẩn); Lớp B từ 128–191 (10nn nnnn), 2^14 mạng, 2^16 - 2 = 65.534 host/mạng; Lớp C từ 192–223 (110n nnnn), 2^8 - 2 = 254 host/mạng; Lớp D từ 224–239 (1110 xxxx) cho Multicast; Lớp E từ 240–255 (1111 xxxx) dùng dự phòng."
  },
  {
    id: "q4-05",
    chapterId: 4,
    topic: "Địa chỉ IP Private & NAT",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 4 · Slide 13-14",
    q: "Cho danh sách các địa chỉ IPv4: (1) 150.100.255.255, (2) 172.19.255.18, (3) 172.32.10.5, (4) 10.10.110.23, (5) 192.168.221.176. Những địa chỉ nào là địa chỉ IP Private (sử dụng miễn phí trong mạng nội bộ và cần kết hợp NAT khi ra Internet)?",
    options: [
      "(1), (2) và (4)",
      "(2), (3), (4) và (5)",
      "(2), (4) và (5)",
      "Chỉ (4) và (5)"
    ],
    correct: 2,
    explain: "Theo Slide 13 & 14 Chương 4, có đúng 3 dải IP Private: Lớp A: 10.0.0.0 – 10.255.255.255; Lớp B: 172.16.0.0 – 172.31.255.255; Lớp C: 192.168.0.0 – 192.168.255.255. Do đó (2) 172.19.255.18 (thuộc 172.16..172.31), (4) 10.10.110.23 và (5) 192.168.221.176 là IP Private. Bẫy hay gặp: (3) 172.32.10.5 nằm ngoài mốc 172.31.255.255 nên là IP Public!"
  },
  {
    id: "q4-06",
    chapterId: 4,
    topic: "CIDR & Phép toán AND với Subnet Mask",
    difficulty: "Vận dụng",
    slideRef: "Chương 4 · Slide 18-20",
    q: "Cho một trạm có địa chỉ IP không phân lớp (CIDR) là 203.178.142.130/27. Khi thực hiện phép toán logic AND giữa địa chỉ IP này với mặt nạ mạng (Subnet Mask), địa chỉ mạng (Network Address) và địa chỉ quảng bá (Broadcast Address) của mạng con chứa trạm này là bao nhiêu?",
    options: [
      "Địa chỉ mạng: 203.178.142.0/27 — Địa chỉ quảng bá: 203.178.142.255/27",
      "Địa chỉ mạng: 203.178.142.128/27 — Địa chỉ quảng bá: 203.178.142.159/27",
      "Địa chỉ mạng: 203.178.142.128/27 — Địa chỉ quảng bá: 203.178.142.191/27",
      "Địa chỉ mạng: 203.178.142.96/27 — Địa chỉ quảng bá: 203.178.142.127/27"
    ],
    correct: 1,
    explain: "Theo Slide 19-20 Chương 4: Mặt nạ /27 có 27 bit 1 và 5 bit 0 ở phần host (octet cuối là 11100000 = 224, bước nhảy mỗi mạng con M = 2^5 = 32). Octet thứ tư của IP là 130 = 10000010(2). Thực hiện 10000010 AND 11100000 = 10000000 (128) -> Địa chỉ mạng là 203.178.142.128/27. Khi đặt toàn bộ 5 bit phần host bằng 1 (10011111 = 159), ta có địa chỉ quảng bá là 203.178.142.159/27."
  },
  {
    id: "q4-07",
    chapterId: 4,
    topic: "Phân biệt Địa chỉ mạng / Quảng bá / Máy trạm",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 4 · Slide 15-17, 21",
    q: "Xét 4 địa chỉ CIDR trong bài luyện tập trang 21: (1) 203.178.142.128/25, (2) 203.178.142.128/24, (3) 203.178.142.127/25, (4) 203.178.142.127/24. Cách phân loại nào sau đây là ĐÚNG?",
    options: [
      "(1) và (2) đều là địa chỉ mạng; (3) và (4) đều là địa chỉ quảng bá.",
      "(1) là địa chỉ mạng, (3) là địa chỉ quảng bá, còn (2) và (4) đều là địa chỉ máy trạm (host).",
      "(1) và (3) là địa chỉ máy trạm; (2) là địa chỉ mạng, (4) là địa chỉ quảng bá.",
      "Cả 4 địa chỉ đều là địa chỉ máy trạm hợp lệ có thể gán cho card mạng PC."
    ],
    correct: 1,
    explain: "Theo Slide 15 & 21 Chương 4: Với /24 (8 bit host ở octet cuối): mạng chạy từ .0 đến .255, nên .127/24 và .128/24 có phần host khác toàn 0 và khác toàn 1 -> cả (2) và (4) đều là ĐỊA CHỈ MÁY TRẠM (Host). Với /25 (7 bit thấp của octet cuối làm host): mạng con 1 là .0 .. .127 (trong đó 127 = 01111111 có 7 bit host toàn 1 -> (3) là ĐỊA CHỈ QUẢNG BÁ); mạng con 2 là .128 .. .255 (trong đó 128 = 10000000 có 7 bit host toàn 0 -> (1) là ĐỊA CHỈ MẠNG)."
  },
  {
    id: "q4-08",
    chapterId: 4,
    topic: "Kỹ thuật chia mạng con (Subnetting)",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 25, 27",
    q: "Khi chia mạng con thông thường với ít nhất hai địa chỉ host dùng được trên mỗi mạng, nếu một mạng ban đầu có H bit dành cho phần Host_ID thì số bit tối đa có thể mượn làm Subnet_ID tuân theo công thức nào, và với một mạng lớp C (/24) có thể mượn tối đa bao nhiêu bit để chia thành bao nhiêu mạng con?",
    options: [
      "Subnet_ID tối đa = H - 1; Lớp C mượn tối đa 7 bit chia được 128 mạng con.",
      "Subnet_ID tối đa = H - 2; Lớp C mượn tối đa 6 bit (= 8 - 2) chia được tối đa 2^6 = 64 mạng con (mỗi mạng con có 2^2 - 2 = 2 host).",
      "Subnet_ID tối đa = H; Lớp C mượn tối đa 8 bit chia được 256 mạng con.",
      "Subnet_ID tối đa = H - 4; Lớp C mượn tối đa 4 bit chia được 16 mạng con."
    ],
    correct: 1,
    explain: "Theo Slide 25 & 27 Chương 4: Với yêu cầu trên, mỗi mạng con phải giữ lại ít nhất 2 bit cho phần host (để sau khi trừ đi 1 địa chỉ mạng và 1 địa chỉ quảng bá vẫn còn tối thiểu 2^2 - 2 = 2 địa chỉ host). Do đó số bit mượn tối đa là Subnet_ID = host_id - 2. Với Lớp C (H = 8 bit): mượn tối đa 8 - 2 = 6 bit (/30), chia được tối đa 2^6 = 64 mạng con (Lớp A mượn tối đa 22 bit, Lớp B mượn tối đa 14 bit)."
  },
  {
    id: "q4-09",
    chapterId: 4,
    topic: "Bài tập chia mạng con Lớp C",
    difficulty: "Vận dụng",
    slideRef: "Chương 4 · Slide 30-31, 56",
    q: "Cho địa chỉ mạng lớp C là 192.168.0.0/24. Người quản trị cần chia mạng này thành 6 mạng con (như Bài tập 1c trang 56). Hỏi cần mượn bao nhiêu bit phần host, mặt nạ mạng con (Subnet Mask) mới là gì, và mạng con thứ hai có dải địa chỉ máy trạm (Host range) cùng địa chỉ Broadcast là bao nhiêu?",
    options: [
      "Mượn 3 bit; Subnet Mask /27 (255.255.255.224); Mạng con 2 có Host: 192.168.0.33 – 192.168.0.62, Broadcast: 192.168.0.63",
      "Mượn 3 bit; Subnet Mask /27 (255.255.255.224); Mạng con 2 có Host: 192.168.0.32 – 192.168.0.63, Broadcast: 192.168.0.64",
      "Mượn 4 bit; Subnet Mask /28 (255.255.255.240); Mạng con 2 có Host: 192.168.0.17 – 192.168.0.30, Broadcast: 192.168.0.31",
      "Mượn 2 bit; Subnet Mask /26 (255.255.255.192); Mạng con 2 có Host: 192.168.0.65 – 192.168.0.126, Broadcast: 192.168.0.127"
    ],
    correct: 0,
    explain: "Theo Slide 27, 31, 34 & 56 Chương 4: Để chia 6 mạng con cần tìm s sao cho 2^s >= 6 => s = 3 bit (chia được 2^3 = 8 mạng con). Subnet mask mới: / (24 + 3) = /27 hay 255.255.255.224. Số IP mỗi mạng con M = 2^(8-3) = 32 (số host hợp lệ = 32 - 2 = 30). Áp dụng công thức trang 31 với i = 2: Địa chỉ mạng = (2-1)*32 = 32 (192.168.0.32); Host đầu = 32 + 1 = 33; Host cuối = 2*32 - 2 = 62; Broadcast = 2*32 - 1 = 63 (192.168.0.63)."
  },
  {
    id: "q4-10",
    chapterId: 4,
    topic: "Bài tập chia mạng con Lớp B & CIDR",
    difficulty: "Vận dụng",
    slideRef: "Chương 4 · Slide 28-29, 83",
    q: "Cho địa chỉ mạng lớp B là 139.12.0.0/16. Nếu chia mạng này thành 4 mạng con bằng nhau (Bài tập trang 29), thì mỗi mạng con có bao nhiêu địa chỉ máy trạm (host) thực sự dùng được và thông số của mạng con thứ hai là gì?",
    options: [
      "16.384 host; Mạng 2: 139.12.64.0/18, Host: 139.12.64.1 – 139.12.127.254, Broadcast: 139.12.127.255",
      "16.382 host; Mạng 2: 139.12.64.0/18, Host: 139.12.64.1 – 139.12.127.254, Broadcast: 139.12.127.255",
      "8.190 host; Mạng 2: 139.12.32.0/19, Host: 139.12.32.1 – 139.12.63.254, Broadcast: 139.12.63.255",
      "16.382 host; Mạng 2: 139.12.64.0/18, Host: 139.12.64.1 – 139.12.127.0, Broadcast: 139.12.127.1"
    ],
    correct: 1,
    explain: "Theo Slide 27 & 29 Chương 4: Mạng 139.12.0.0/16 có N = 16, H = 16. Chia 4 mạng con => mượn s = 2 bit (2^2 = 4). Subnet mask mới /18 (255.255.192.0). Số bit host còn lại H - s = 14 bit => Số lượng host thực sự = 2^14 - 2 = 16.384 - 2 = 16.382 host. Bước nhảy ở octet thứ 3 là 2^(8-2) = 64. Mạng con 1: 139.12.0.0/18 (..63.255). Mạng con 2: Địa chỉ mạng 139.12.64.0/18, dải host từ 139.12.64.1 đến 139.12.127.254, địa chỉ quảng bá Broadcast là 139.12.127.255."
  },
  {
    id: "q4-11",
    chapterId: 4,
    topic: "Giao thức DHCP & Quản lý địa chỉ ICANN",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 39-42",
    q: "Khi một máy trạm (client) mới tham gia vào mạng và xin cấp phát địa chỉ IP động qua giao thức DHCP, trình tự 4 bản tin trao đổi giữa Client và DHCP Server diễn ra như thế nào, và tổ chức quốc tế nào quản lý cấp phát không gian địa chỉ IP gốc cho các ISP?",
    options: [
      "DHCP Request -> DHCP Offer -> DHCP Discover -> DHCP ACK; Tổ chức IEEE.",
      "DHCP Discover -> DHCP Offer -> DHCP Request -> DHCP ACK; Tổ chức ICANN.",
      "DHCP SYN -> DHCP SYNACK -> DHCP Request -> DHCP ACK; Tổ chức IETF.",
      "DHCP Query -> DHCP Response -> DHCP Confirm -> DHCP ACK; Tổ chức ISO."
    ],
    correct: 1,
    explain: "Theo Slide 39-40 Chương 4: Quy trình 4 bước của DHCP (DORA) gồm: (1) Host quảng bá bản tin 'DHCP discover' (src: 0.0.0.0:68, dest: 255.255.255.255:67); (2) DHCP server trả lời bằng 'DHCP offer'; (3) Host yêu cầu nhận địa chỉ bằng 'DHCP request'; (4) DHCP server xác nhận bằng 'DHCP ack'. Theo Slide 42: ISP lấy địa chỉ IP từ tổ chức ICANN (Internet Corporation for Assigned Names and Numbers)."
  },
  {
    id: "q4-12",
    chapterId: 4,
    topic: "Cấu trúc gói tin IPv4 Datagram",
    difficulty: "Vận dụng",
    slideRef: "Chương 4 · Slide 44-46",
    q: "Trong cấu trúc tiêu đề (header) của gói tin IPv4 Datagram, các trường IHL (4 bits), Time to Live - TTL (8 bits) và Protocol (8 bits) có ý nghĩa gì?",
    options: [
      "IHL chỉ độ dài toàn bộ gói tin tính theo byte; TTL là thời gian tính bằng mili-giây; Protocol chỉ phiên bản IPv4 hay IPv6.",
      "IHL chỉ độ dài phần tiêu đề (Internet Header Length) tính theo đơn vị word 32-bit (4 byte); TTL là thời gian sống của gói tin (số hop router tối đa còn lại); Protocol chỉ giao thức tầng giao vận (như TCP hay UDP).",
      "IHL dùng để phân mảnh gói tin; TTL dùng để kiểm tra lỗi tiêu đề; Protocol dùng để lưu địa chỉ MAC đích.",
      "IHL cố định luôn bằng 40 byte; TTL là số thứ tự byte dữ liệu; Protocol là cờ báo còn phân mảnh tiếp theo."
    ],
    correct: 1,
    explain: "Theo Slide 44-46 Chương 4: Trường IHL (4 bits - Internet Header Length) chỉ độ dài phần header của IPv4 datagram tính theo đơn vị word 32-bit (khi không có Options, IHL = 5 tương ứng 5 * 4 = 20 bytes). Trường TTL (8 bits) là thời gian sống của gói dữ liệu (số hop tối đa còn lại, giảm đi 1 qua mỗi router). Trường Protocol (8 bits) chỉ giao thức tầng trên sử dụng là TCP hay UDP."
  },
  {
    id: "q4-13",
    chapterId: 4,
    topic: "Phân mảnh gói tin IP (IP Fragmentation)",
    difficulty: "Vận dụng",
    slideRef: "Chương 4 · Slide 47-48",
    q: "Một gói tin IPv4 Datagram có tổng kích thước 4000 byte (gồm 20 byte IPv4 header chuẩn và 3980 byte dữ liệu) đi qua một liên kết mạng có MTU = 1500 byte (ví dụ trên Slide 48). Hỏi gói tin bị phân thành mấy mảnh và thông số (Length, fragflag/MF, offset) của từng mảnh là bao nhiêu?",
    options: [
      "3 mảnh: Mảnh 1 (length=1500, flag=1, offset=0); Mảnh 2 (length=1500, flag=1, offset=1480); Mảnh 3 (length=1000, flag=0, offset=2960).",
      "3 mảnh: Mảnh 1 (length=1500, flag=1, offset=0); Mảnh 2 (length=1500, flag=1, offset=185); Mảnh 3 (length=1040, flag=0, offset=370).",
      "3 mảnh: Mảnh 1 (length=1480, flag=1, offset=0); Mảnh 2 (length=1480, flag=1, offset=185); Mảnh 3 (length=1040, flag=0, offset=370).",
      "4 mảnh: Mỗi mảnh có length=1000, offset lần lượt là 0, 125, 250, 375."
    ],
    correct: 1,
    explain: "Theo Slide 48 Chương 4: Tổng dữ liệu gốc = 4000 - 20 = 3980 byte. Mỗi mảnh qua MTU 1500B mang tối đa 1500 - 20 = 1480 byte dữ liệu (1480 chia hết cho 8: 1480 / 8 = 185). Do đó chia làm 3 mảnh: Mảnh 1 mang 1480B data -> length = 1500, fragflag = 001 (MF=1), offset = 0. Mảnh 2 mang 1480B data tiếp theo -> length = 1500, fragflag = 001 (MF=1), offset = 1480/8 = 185. Mảnh 3 mang phần data còn lại: 3980 - 2960 = 1020B -> cộng 20B header được length = 1040, fragflag = 000 (MF=0, mảnh cuối), offset = 2960/8 = 370. Các mảnh chỉ được ghép lại tại máy đích (reassembly)."
  },
  {
    id: "q4-14",
    chapterId: 4,
    topic: "Bài tập Phân mảnh IP với MTU không chia hết cho 8",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 4 · Slide 48, 84",
    q: "Giải Bài tập 6 (Slide 84): Gửi một IPv4 Datagram kích thước 3000 byte (20 byte header + 2980 byte dữ liệu), ID = 422 qua một liên kết có MTU = 500 byte. Số phân mảnh (fragment) được sinh ra, giá trị trường Offset của mảnh thứ 2 và kích thước (Length) cùng Offset của mảnh cuối cùng là bao nhiêu?",
    options: [
      "6 mảnh; Mảnh 2 có Offset = 60; Mảnh cuối có Length = 120 byte, Offset = 300.",
      "7 mảnh; Mảnh 2 có Offset = 60; Mảnh cuối có Length = 120 byte (100B data + 20B header), Offset = 360.",
      "7 mảnh; Mảnh 2 có Offset = 480; Mảnh cuối có Length = 100 byte, Offset = 2880.",
      "6 mảnh; Mảnh 2 có Offset = 62; Mảnh cuối có Length = 140 byte, Offset = 310."
    ],
    correct: 1,
    explain: "Theo Slide 48 & Bài tập 6 Slide 84 Chương 4: Dữ liệu ban đầu = 3000 - 20 = 2980 byte. Với MTU = 500B, phần dữ liệu tối đa mỗi mảnh là 500 - 20 = 480 byte (480 chia hết cho 8: 480 / 8 = 60). Số mảnh = ceil(2980 / 480) = 7 mảnh (vì 6 * 480 = 2880 byte, dư 100 byte cho mảnh thứ 7). Mảnh 1..6 đều có length = 500B (480B data + 20B header), flag MF = 1, Offset lần lượt là 0, 60, 120, 180, 240, 300. Mảnh thứ 7 (cuối cùng) chứa 100B data + 20B header => Length = 120 byte, flag MF = 0, Offset = 2880 / 8 = 360."
  },
  {
    id: "q4-15",
    chapterId: 4,
    topic: "Giao thức điều khiển ICMP",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 50",
    q: "Phát biểu nào sau đây về giao thức ICMP (Internet Control Message Protocol) là ĐÚNG theo nội dung bài giảng?",
    options: [
      "Gói tin ICMP nằm ở tầng liên kết dữ liệu và đóng gói trực tiếp các khung Ethernet.",
      "Công cụ Ping sử dụng cặp bản tin ICMP Type 8 Code 0 (echo request) và Type 0 Code 0 (echo reply); mỗi thông điệp báo lỗi ICMP chứa type, code và 8 byte đầu tiên của IP datagram gây ra lỗi.",
      "ICMP dùng để cấp phát địa chỉ IP tự động cho các máy trạm khi mới khởi động.",
      "Khi trường TTL của gói tin giảm về 0 tại router, router gửi bản tin ICMP Type 0 Code 0 báo lỗi TTL quá hạn."
    ],
    correct: 1,
    explain: "Theo Slide 50 Chương 4: ICMP được dùng bởi các host và router để giao tiếp thông tin ở mức mạng (báo lỗi unreachable host/network/port/protocol và echo request/reply dùng bởi ping). Gói tin ICMP được chứa bên trong IP datagram. Một ICMP message báo lỗi gồm: type, code và 8 byte đầu tiên của IP datagram gây ra lỗi. Trong bảng mã ICMP: Type 8 Code 0 là echo request (ping), Type 0 Code 0 là echo reply (ping), còn TTL quá hạn là Type 11 Code 0."
  },
  {
    id: "q4-16",
    chapterId: 4,
    topic: "Địa chỉ và Cấu trúc gói tin IPv6",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 52-55",
    q: "Khi so sánh IPv6 với IPv4, những thay đổi và đặc điểm nào sau đây là ĐÚNG của IPv6?",
    options: [
      "Địa chỉ IPv6 dài 64 bit viết ở dạng thập phân; tiêu đề (header) thay đổi từ 20 đến 60 byte và giữ nguyên trường Header Checksum.",
      "Địa chỉ IPv6 dài 128 bit biểu diễn ở hệ Hex (ví dụ 2001:0ABC:00AB:000A:0000:0000:0000:1001 rút gọn thành 2001:ABC:AB:A::1001); header cố định 40 byte, không cho phép phân mảnh tại router và loại bỏ trường checksum.",
      "IPv6 cho phép sử dụng nhiều ký hiệu '::' ở nhiều vị trí khác nhau trong cùng một địa chỉ để nén mọi nhóm số 0.",
      "IPv6 bỏ hoàn toàn giao thức ICMP và không hỗ trợ các trường tùy chọn (Options) dưới bất kỳ hình thức nào."
    ],
    correct: 1,
    explain: "Theo Slide 52-55 Chương 4: Địa chỉ IPv6 gồm 128 bit biểu diễn ở hệ thập lục phân (Hex), cho phép bỏ các số 0 đứng đầu mỗi nhóm và rút gọn chuỗi nhóm 0 liên tiếp bằng '::' (ví dụ Slide 54: 2001:0ABC:00AB:000A:0000:0000:0000:1001 -> 2001:ABC:AB:A::1001). Cấu trúc IPv6 datagram có header chiều dài cố định 40 byte, không cho phép phân mảnh tại router trung gian, loại bỏ trường checksum để giảm thời gian xử lý tại mỗi hop, đưa options ra ngoài header chuẩn (trỏ bởi trường Next Header) và có ICMPv6 (thêm bản tin 'packet too big')."
  },
  {
    id: "q4-17",
    chapterId: 4,
    topic: "Bảng định tuyến & Phân loại thuật toán định tuyến",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 59-67",
    q: "Khi phân loại định tuyến và thuật toán định tuyến ở tầng mạng, nhận định nào sau đây là CHÍNH XÁC?",
    options: [
      "Thuật toán Link-State (Trạng thái liên kết) là thuật toán phân tán, mỗi router chỉ biết thông tin của các nút láng giềng kề trực tiếp.",
      "Thuật toán Distance-Vector (Véc-tơ khoảng cách) là thuật toán tập trung, mọi router đều biết bản đồ đầy đủ của toàn mạng ngay từ đầu.",
      "Thuật toán Link-State là thuật toán tập trung (mọi router có mô hình đầy đủ và chi phí các liên kết của toàn mạng, dùng giải thuật Dijkstra); còn Distance-Vector là thuật toán phân tán (router chỉ biết láng giềng có liên kết vật lý tới nó và lặp lại việc trao đổi véc-tơ khoảng cách theo công thức Bellman-Ford).",
      "Định tuyến tĩnh (Static Routing) tự động cập nhật bảng định tuyến khi có một nút mạng bị mất điện mà không cần quản trị viên can thiệp."
    ],
    correct: 2,
    explain: "Theo Slide 63 & 67-76 Chương 4: Định tuyến tĩnh do người quản trị sửa đổi thủ công; định tuyến động tự động cập nhật bằng các giao thức định tuyến. Thuật toán định tuyến chia làm 2 loại: (1) Thuật toán tập trung (Link State - giải thuật Dijkstra): mọi router có mô hình đầy đủ và thông tin chi phí của các liên kết trong mạng thông qua quảng bá link state; (2) Thuật toán phân tán (Distance Vector - công thức Bellman-Ford): router chỉ biết các láng giềng trực tiếp và liên tục lặp lại việc tính toán, trao đổi véc-tơ khoảng cách với láng giềng."
  },
  {
    id: "q4-18",
    chapterId: 4,
    topic: "Giải thuật Dijkstra (Link-State)",
    difficulty: "Vận dụng",
    slideRef: "Chương 4 · Slide 68-71",
    q: "Xét đồ thị mạng gồm 6 router {u, v, w, x, y, z} trong Ví dụ 2 (Slide 69, 71, 74) với chi phí các liên kết: c(u,v)=2, c(u,x)=1, c(u,w)=5, c(v,x)=2, c(v,w)=3, c(x,w)=3, c(x,y)=1, c(w,y)=1, c(w,z)=5, c(y,z)=2. Áp dụng giải thuật Dijkstra tìm đường đi ngắn nhất từ nút nguồn u, đường đi có chi phí nhỏ nhất từ u tới z và giá trị D(z) là bao nhiêu?",
    options: [
      "Đường đi: u -> w -> z với tổng chi phí D(z) = 10",
      "Đường đi: u -> x -> y -> z với tổng chi phí D(z) = 4",
      "Đường đi: u -> v -> w -> y -> z với tổng chi phí D(z) = 8",
      "Đường đi: u -> x -> w -> y -> z với tổng chi phí D(z) = 7"
    ],
    correct: 1,
    explain: "Theo đồ thị Slide 69, 71 & 74 Chương 4: Khởi tạo từ u: D(x)=1, D(v)=2, D(w)=5. Bước 1: Chọn x (D(x)=1), cập nhật D(y) = D(x) + c(x,y) = 1 + 1 = 2 (qua x), D(w) = min(5, 1+3) = 4. Bước 2: Chọn y (D(y)=2) và v (D(v)=2); từ y cập nhật D(w) = min(4, 2+1) = 3 (qua y) và D(z) = D(y) + c(y,z) = 2 + 2 = 4 (qua y). Bước tiếp theo chọn w (D(w)=3), kiểm tra qua w tới z là 3 + 5 = 8 > 4. Vậy đường đi ngắn nhất từ u tới z là u -> x -> y -> z với chi phí D(z) = 1 + 1 + 2 = 4."
  },
  {
    id: "q4-19",
    chapterId: 4,
    topic: "Giải thuật Bellman-Ford (Distance-Vector)",
    difficulty: "Vận dụng",
    slideRef: "Chương 4 · Slide 73-74, 78-79",
    q: "Theo công thức quy hoạch động Bellman-Ford trong thuật toán Distance-Vector: d_x(y) = min_v { c(x,v) + d_v(y) }. Trên sơ đồ mạng 3 nút x, y, z (Slide 78-79) với chi phí liên kết trực tiếp c(x,y) = 2, c(x,z) = 7, c(y,z) = 1. Sau khi nút x nhận được véc-tơ khoảng cách từ y và z, chi phí nhỏ nhất D_x(z) từ x tới z được cập nhật thành bao nhiêu và đi qua nút kế tiếp nào?",
    options: [
      "D_x(z) = 7, đi trực tiếp từ x tới z",
      "D_x(z) = 3, đi qua nút kế tiếp là y",
      "D_x(z) = 5, đi qua nút kế tiếp là y",
      "D_x(z) = 8, đi qua nút kế tiếp là z"
    ],
    correct: 1,
    explain: "Theo Slide 78-79 Chương 4: Ban đầu D_x = [0, 2, 7], D_y = [2, 0, 1], D_z = [7, 1, 0]. Khi nút x cập nhật chi phí tới đích z theo công thức Bellman-Ford: D_x(z) = min { c(x,y) + D_y(z), c(x,z) + D_z(z) } = min { 2 + 1, 7 + 0 } = min { 3, 7 } = 3. Vì nhánh qua nút láng giềng y cho giá trị nhỏ nhất (3 < 7) nên x cập nhật D_x(z) = 3 và chọn y làm nút kế tiếp (next hop) trong bảng chuyển tiếp."
  },
  {
    id: "q4-20",
    chapterId: 4,
    topic: "Giao thức định tuyến trong Internet (IGP vs EGP)",
    difficulty: "Cơ bản",
    slideRef: "Chương 4 · Slide 81",
    q: "Trong kiến trúc định tuyến trên Internet, các giao thức định tuyến được chia thành hai nhóm IGP (Interior Gateway Protocol) và EGP (Exterior Gateway Protocol) như thế nào?",
    options: [
      "IGP là giao thức định tuyến giữa các hệ thống tự quản (AS) khác nhau (gồm BGP); EGP là giao thức định tuyến bên trong một AS (gồm RIP, OSPF).",
      "IGP là giao thức định tuyến bên trong một hệ thống tự quản (AS - Autonomous System) với các giao thức phổ biến là RIP, OSPF, IGRP; còn EGP là giao thức trao đổi thông tin định tuyến giữa các AS khác nhau với giao thức phổ biến là BGP.",
      "Cả RIP, OSPF và BGP đều là giao thức định tuyến ngoài (EGP) dùng thuật toán Dijkstra.",
      "IGP chỉ dùng cho mạng IPv4 còn EGP chỉ dùng cho mạng IPv6."
    ],
    correct: 1,
    explain: "Theo Slide 81 Chương 4: Định tuyến trong IGP (Interior Gateway Protocol) là giao thức định tuyến bên trong một hệ thống tự quản (AS - Autonomous System), phổ biến gồm RIP (Routing Information Protocol), OSPF (Open Shortest Path First), IGRP (Interior Gateway Routing Protocol). Định tuyến ngoài EGP (Exterior Gateway Protocol) là giao thức trao đổi thông tin giữa các AS khác nhau, phổ biến là BGP (Border Gateway Protocol)."
  },

  // =========================================================================
  // CHƯƠNG 5: TẦNG LIÊN KẾT DỮ LIỆU (20 CÂU: q5-01 .. q5-20)
  // =========================================================================
  {
    id: "q5-01",
    chapterId: 5,
    topic: "Thuật ngữ tầng liên kết dữ liệu",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 4",
    q: "Trong các thuật ngữ của tầng liên kết dữ liệu (Data Link Layer), phát biểu nào sau đây là ĐÚNG về Nút (node), Liên kết (link), Khung (frame) và chế độ truyền Half-duplex / Full-duplex?",
    options: [
      "Chỉ có máy trạm (host) mới được gọi là nút; gói tin tầng 2 gọi là Segment; Half-duplex cho phép truyền đồng thời 2 chiều tại cùng một thời điểm.",
      "Hosts, routers, switches và WiFi access points đều được gọi là nút (node); đơn vị dữ liệu tầng 2 là khung (frame); Full-duplex cho phép hai đầu liên kết truyền dữ liệu đồng thời, còn Half-duplex truyền được hai chiều nhưng không tại cùng thời điểm.",
      "Tầng liên kết dữ liệu có vai trò tìm đường đi xuyên qua nhiều mạng khác nhau từ nguồn cuối đến đích cuối.",
      "Switch không phải là nút mạng mà chỉ là dây dẫn vật lý."
    ],
    correct: 1,
    explain: "Theo Slide 4 Chương 5: Các thiết bị hosts, routers, switches và WiFi access points đều là nút (node). Kênh truyền nối 2 nút liền kề là liên kết (link). Gói tin tầng 2 gọi là khung (frame). Vai trò của tầng liên kết dữ liệu là truyền các datagram từ một nút tới nút kề qua một liên kết. Truyền song công (Full duplex) cho phép 2 điểm cuối đồng thời truyền dữ liệu; Bán song công (Half duplex) có thể truyền dữ liệu ở cả 2 đầu nhưng không tại cùng thời điểm."
  },
  {
    id: "q5-02",
    chapterId: 5,
    topic: "Các dịch vụ tầng liên kết & Card mạng (NIC)",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 5-8",
    q: "Tầng liên kết dữ liệu cung cấp những dịch vụ cơ bản nào và được cài đặt ở đâu trong máy tính?",
    options: [
      "Cung cấp dịch vụ đóng gói (Framing), địa chỉ hóa vật lý (MAC), điều khiển truy nhập đường truyền, điều khiển luồng, phát hiện và sửa lỗi; được cài đặt chủ yếu trong bộ điều hợp mạng (Adapter / Card mạng - NIC).",
      "Chỉ cung cấp dịch vụ phân giải tên miền DNS và chạy hoàn toàn trong phần mềm trình duyệt Web.",
      "Bên gửi chỉ thêm phần đầu (header) vào datagram chứ không bao giờ có phần đuôi (trailer) trong frame.",
      "Mỗi card mạng (NIC) được gán cố định một địa chỉ IPv4 32-bit bởi nhà sản xuất phần cứng."
    ],
    correct: 0,
    explain: "Theo Slide 5-8 Chương 5: Các dịch vụ tầng liên kết dữ liệu gồm: Đóng gói (Framing: đặt datagram tầng mạng vào giữa header và trailer để tạo frame), Địa chỉ hóa (dùng địa chỉ MAC trong header), Điều khiển truy nhập đường truyền (MAC), Điều khiển luồng (Flow Control), Truyền tin cậy và Điều khiển lỗi (Error Control). Tầng liên kết được cài đặt trong bộ điều hợp 'adapter' hay card giao tiếp mạng (NIC - Network Interface Card), mỗi NIC có một mã duy nhất là địa chỉ MAC."
  },
  {
    id: "q5-03",
    chapterId: 5,
    topic: "Kiểm tra chẵn lẻ (Parity Check)",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 11-12",
    q: "Khi sử dụng phương pháp kiểm tra chẵn lẻ (Parity Check) để điều khiển lỗi ở tầng liên kết, sự khác biệt giữa Parity đơn (1 chiều) và Parity hai chiều là gì?",
    options: [
      "Parity đơn phát hiện được mọi trường hợp có số chẵn bit bị lỗi; Parity hai chiều không thể sửa được lỗi.",
      "Với dữ liệu D = 1011011 (có 5 bit 1), nếu dùng Parity chẵn (even parity) thì bit P thêm vào phải là P = 0.",
      "Parity đơn chỉ phát hiện được lỗi khi tổng số bit bị lỗi là số lẻ (không sửa được lỗi); còn Parity hai chiều (theo hàng và cột) vừa phát hiện vừa xác định đúng vị trí giao điểm để sửa được lỗi 1 bit.",
      "Parity đơn đảm bảo phát hiện 100% mọi lỗi xảy ra trên kênh truyền."
    ],
    correct: 2,
    explain: "Theo Slide 10-12 Chương 5: Với Parity đơn, bên gửi thêm 1 bit P để tổng số bit '1' trong <D,P> là số chẵn (hoặc lẻ); bên nhận chỉ phát hiện được lỗi khi tổng số bit bị đảo là một SỐ LẺ (nếu lỗi 2 bit, tính chẵn lẻ không đổi nên không phát hiện được). Với Parity hai chiều (kết hợp row parity và column parity), khi có 1 bit bị lỗi sẽ làm sai đồng thời parity của hàng và cột chứa nó, nhờ đó vừa phát hiện vừa tự sửa được lỗi đơn bit (correctable single bit error)."
  },
  {
    id: "q5-04",
    chapterId: 5,
    topic: "Nguyên lý Mã vòng CRC",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 14-15, 18",
    q: "Trong kỹ thuật kiểm tra mã dư vòng CRC (Cyclic Redundancy Check), nếu bên gửi và bên nhận thống nhất sử dụng chuỗi sinh G (Generator) có độ dài r + 1 bit (hoặc đa thức sinh G(x) bậc r), thì chuỗi bit mã dư CRC (R) thêm vào sau dữ liệu D sẽ có độ dài bao nhiêu bit và được tính theo công thức nào?",
    options: [
      "R có độ dài r + 1 bit; công thức R = (D / G) trong phép chia số học thông thường có nhớ.",
      "R có độ dài r bit; công thức R = (D · 2^r) mod G (phần dư của phép chia nhị phân modulo-2 dùng phép toán XOR sau khi dịch trái D đi r bit, tức thêm r bit 0 vào cuối D).",
      "R có độ dài r - 1 bit; công thức R = (D XOR G) mod 2^r.",
      "Nếu đa thức sinh là G(x) = x^4 + x + 1 thì chuỗi nhị phân G là 111 (3 bit) và R dài 2 bit."
    ],
    correct: 1,
    explain: "Theo Slide 14, 15 & 18 Chương 5: Với chuỗi sinh G dài r + 1 bit (bậc cao nhất của đa thức sinh là r), chuỗi bit thêm vào R có độ dài đúng bằng r bit. Để chuỗi ghép <D,R> = D·2^r XOR R chia hết cho G theo phép chia modulo-2 (không nhớ, dùng phép XOR), ta tính R là phần dư khi lấy D·2^r (tức D nối thêm r bit 0 ở cuối) chia cho G: R = (D · 2^r) mod G. Ví dụ với G(x) = 1·x^4 + 0·x^3 + 0·x^2 + 1·x^1 + 1·x^0 thì G = 10011 (5 bit => r = 4 bit)."
  },
  {
    id: "q5-05",
    chapterId: 5,
    topic: "Bài tập tính mã CRC truyền đi",
    difficulty: "Vận dụng",
    slideRef: "Chương 5 · Slide 17-19",
    q: "Giải Bài tập 1 (Slide 19): Cho chuỗi dữ liệu ban đầu D = 10100101 và đa thức sinh G(x) = x^4 + x + 1. Hãy xác định chuỗi sinh nhị phân G, mã dư CRC (R) và chuỗi dữ liệu truyền đi <D,R>?",
    options: [
      "G = 10011 (5 bit); Mã CRC R = 1101 (4 bit); Chuỗi truyền đi <D,R> = 101001011101",
      "G = 10011 (5 bit); Mã CRC R = 0110 (4 bit); Chuỗi truyền đi <D,R> = 101001010110",
      "G = 1011 (4 bit); Mã CRC R = 101 (3 bit); Chuỗi truyền đi <D,R> = 10100101101",
      "G = 10011 (5 bit); Mã CRC R = 1011 (4 bit); Chuỗi truyền đi <D,R> = 101001011011"
    ],
    correct: 3,
    explain: "Đa thức x⁴ + x + 1 cho G = 10011. Nối 4 bit 0 vào D rồi chia bằng XOR. Các giá trị sau mỗi lần khử bit 1 ở đầu là 001111010000 → 000110110000 → 000010000000 → 000000011000 → 000000001011. Phần dư 4 bit là 1011. Ghép vào dữ liệu gốc được 101001011011."
  },
  {
    id: "q5-06",
    chapterId: 5,
    topic: "Bài tập tính & kiểm tra lỗi CRC",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 5 · Slide 19-20",
    q: "Giải Bài tập 2 và 3 (Slide 19): (a) Khi truyền D = 11011100 với đa thức sinh G1(x) = x^4 + x^2 + 1 thì mã CRC R bằng bao nhiêu? (b) Tại phía thu, khi nhận được chuỗi <D',R'> = 100101001101 với đa thức sinh G2(x) = x^4 + x + 1, phía thu kết luận dữ liệu có lỗi hay không?",
    options: [
      "(a) R = 1001; (b) Số dư bằng 0000 nên dữ liệu nhận được KHÔNG có lỗi.",
      "(a) R = 1000. (b) Phần dư là 1010 nên bên nhận phát hiện lỗi.",
      "(a) R = 0101; (b) Số dư bằng 1100 (khác 0) nên dữ liệu nhận được CÓ LỖI.",
      "(a) R = 1100; (b) Số dư bằng 0000 nên dữ liệu nhận được KHÔNG có lỗi."
    ],
    correct: 1,
    explain: "Ở bên gửi, thêm 4 bit 0 vào 11011100. Chia XOR chuỗi 110111000000 cho 10101 được dư 1000, nên gửi 110111001000. Ở bên nhận, chia trực tiếp chuỗi 100101001101 cho 10011. Phần dư 1010 khác 0000 nên phát hiện lỗi."
  },
  {
    id: "q5-07",
    chapterId: 5,
    topic: "Cơ chế kiểm soát lỗi ARQ",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 21",
    q: "Trong mục 5.2.4 Xử lý lỗi tại tầng liên kết dữ liệu (Slide 21), cơ chế Tự động lặp lại yêu cầu (Automatic Repeat Request - ARQ) sử dụng các kỹ thuật nào và bao gồm 3 phiên bản nào?",
    options: [
      "Chỉ phát hiện lỗi mà không truyền lại; gồm 3 phiên bản: Parity ARQ, Checksum ARQ và CRC ARQ.",
      "Kết hợp phát hiện lỗi, báo nhận khung tin tốt (ACK), báo nhận khung tin lỗi và truyền lại (NAK), truyền lại khi hết thời gian định trước (Timeout); gồm 3 phiên bản: Stop-and-Wait ARQ (dừng và chờ), Go-back-N ARQ (quay-lui-N) và Selective-Reject ARQ (Chọn-Hủy).",
      "Dùng để chia kênh truyền thành các khe thời gian; gồm 3 phiên bản: TDMA, FDMA và CDMA.",
      "Chỉ hoạt động trên mạng không dây; gồm 3 phiên bản: 802.11a, 802.11b và 802.11g."
    ],
    correct: 1,
    explain: "Theo Slide 21 Chương 5: Để xử lý lỗi (mất khung, hỏng khung), cơ chế ARQ (Automatic Repeat Request) thực hiện: Phát hiện lỗi, Báo nhận khung tin tốt, Báo nhận khung tin lỗi và truyền lại, Truyền lại khi hết thời gian định trước. Ba phiên bản của ARQ được trình bày gồm: (1) ARQ dừng và chờ (Stop-and-Wait ARQ), (2) ARQ quay-lui-N (Go-back-N ARQ), và (3) ARQ Chọn-Hủy (Selective-Reject ARQ)."
  },
  {
    id: "q5-08",
    chapterId: 5,
    topic: "Phân loại giao thức đa truy cập (MAC)",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 23-26, 33",
    q: "Các giao thức điều khiển đa truy nhập đường truyền (Media Access Control) trên kênh quảng bá dùng chung được chia thành 3 nhóm chính nào, và đặc điểm của nhóm Phân chia kênh (TDMA, FDMA, CDMA) là gì?",
    options: [
      "3 nhóm: Chia kênh, Truy nhập ngẫu nhiên, Theo phiên lần lượt; trong đó nhóm Chia kênh (TDMA chia khe thời gian, FDMA chia băng tần, CDMA cấp cặp tần số và mã duy nhất dựa trên trải phổ) hoạt động hiệu quả và công bằng khi tải nặng nhưng gây lãng phí nếu nút được cấp kênh chỉ có lưu lượng nhỏ hoặc rỗi.",
      "3 nhóm: Chia kênh, Định tuyến tĩnh, Định tuyến động; trong đó TDMA và FDMA luôn xảy ra xung đột khi tải nặng.",
      "3 nhóm: Unicast, Multicast, Broadcast; trong đó CDMA không cho phép các trạm truyền đồng thời.",
      "Nhóm Chia kênh hiệu quả nhất khi tải rất nhẹ vì một nút duy nhất được chiếm toàn bộ băng thông R của kênh."
    ],
    correct: 0,
    explain: "Theo Slide 24-26 & 33 Chương 5: Giao thức đa truy nhập chia làm 3 nhóm: (1) Phân chia kênh (TDMA - chia N khe thời gian, FDMA - chia băng tần cố định, CDMA - cấp mã duy nhất dựa trên nguyên lý trải phổ), (2) Truy nhập ngẫu nhiên (Pure/Slotted ALOHA, CSMA/CD, CSMA/CA), và (3) Theo phiên lần lượt (Token Ring, Token Bus). Theo Slide 33: Truy cập chia kênh dùng chung kênh hiệu quả và công bằng khi tải nặng (không xung đột), nhưng lãng phí khi tải nhẹ (các khe/băng tần không dùng sẽ bị rỗi)."
  },
  {
    id: "q5-09",
    chapterId: 5,
    topic: "Giao thức Slotted ALOHA & Pure ALOHA",
    difficulty: "Vận dụng",
    slideRef: "Chương 5 · Slide 28-30",
    q: "Khi so sánh giao thức truy nhập ngẫu nhiên Slotted ALOHA và Pure (unslotted) ALOHA, nhận định nào sau đây là ĐÚNG theo bài giảng?",
    options: [
      "Trong Slotted ALOHA, các nút không cần đồng bộ thời gian và có thể truyền frame bất kỳ lúc nào; hiệu suất tối đa đạt 100%.",
      "Với N nút mà mỗi nút truyền trong một khe với xác suất p, xác suất một nút bất kỳ truyền thành công trong Slotted ALOHA là N·p·(1 - p)^(N-1), và khi N tiến tới vô cùng hiệu suất tối đa của kênh đạt 1/e ≈ 0.37 (37%).",
      "Trong Pure ALOHA, một frame gửi tại thời điểm t0 chỉ bị xung đột với các frame khác gửi trong khoảng [t0, t0 + 1] nên hiệu suất cao gấp đôi Slotted ALOHA.",
      "Cả Slotted ALOHA và Pure ALOHA đều thực hiện nghe kênh truyền (Carrier Sense) trước khi gửi frame."
    ],
    correct: 1,
    explain: "Theo Slide 28-30 Chương 5: Trong Slotted ALOHA, mọi frame có cùng kích thước, thời gian chia thành các khe bằng nhau, các nút được đồng bộ và chỉ bắt đầu truyền tại đầu khe. Với N nút (mỗi nút truyền với xác suất p), xác suất 1 nút cụ thể thành công là p(1-p)^(N-1), xác suất một nút bất kỳ thành công là Np(1-p)^(N-1), và giới hạn hiệu suất cực đại khi N -> vô cùng là 1/e = 0.37 (37% thời gian kênh truyền hữu ích). Ngược lại, Pure ALOHA không đồng bộ, truyền ngay lập tức nên khoảng dễ xung đột kéo dài từ [t0 - 1, t0 + 1] (gấp đôi, làm xác suất xung đột tăng và hiệu suất giảm còn 1/(2e) ≈ 18%)."
  },
  {
    id: "q5-10",
    chapterId: 5,
    topic: "Giao thức CSMA và CSMA/CD",
    difficulty: "Vận dụng",
    slideRef: "Chương 5 · Slide 31-32",
    q: "Tại sao trong giao thức CSMA (Carrier Sense Multiple Access) dù các trạm đã 'nghe trước khi truyền' nhưng xung đột (collision) vẫn có thể xảy ra, và cơ chế CSMA/CD (Collision Detection) khắc phục điều này như thế nào?",
    options: [
      "Do card mạng bị hỏng phần cứng; CSMA/CD khắc phục bằng cách dùng thẻ bài (Token) truyền vòng quanh mạng.",
      "Do trễ lan truyền (propagation delay) khiến tín hiệu từ một nút chưa kịp truyền tới nút khác nên nút kia tưởng kênh đang rỗi và cùng phát; CSMA/CD cải tiến bằng cách 'vừa truyền vừa nghe ngóng', nếu phát hiện xung đột thì hủy bỏ ngay quá trình truyền (abort) và quay lại trạng thái rút lui để tránh lãng phí thời gian truyền hết gói tin hỏng.",
      "Trong CSMA/CD, khi phát hiện kênh đang bận thì trạm vẫn cứ phát đè lên rồi mới hủy gói tin.",
      "CSMA không có xung đột, chỉ có CSMA/CD mới tạo ra xung đột."
    ],
    correct: 1,
    explain: "Theo Slide 31-32 Chương 5: Trong CSMA, xung đột vẫn xảy ra vì tín hiệu lan truyền từ nút này đến nút khác mất một khoảng thời gian (trễ lan truyền), làm hai nút ở cách xa nhau không nghe thấy nhau vừa bắt đầu truyền; và trong CSMA thuần túy, khi có xung đột thì toàn bộ thời gian truyền gói tin bị lãng phí. CSMA/CD (Collision Detection) bổ sung cơ chế: nếu kênh bận thì rút lui đợi; nếu rỗi thì vừa truyền vừa nghe ngóng — ngay khi phát hiện xung đột sẽ hủy bỏ (abort) quá trình truyền ngay lập tức và quay lại trạng thái rút lui."
  },
  {
    id: "q5-11",
    chapterId: 5,
    topic: "Truy cập theo phiên lần lượt: Token Bus & Token Ring",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 33-35, 49",
    q: "Phương pháp truy cập đường truyền theo phiên lần lượt dùng thẻ bài (Token Bus và Token Ring) hoạt động theo nguyên tắc nào và tương ứng với các chuẩn IEEE 802 nào?",
    options: [
      "Token Bus (chuẩn IEEE 802.3) và Token Ring (chuẩn IEEE 802.11) cho phép mọi trạm truyền tự do không cần thẻ bài.",
      "Token Bus (chuẩn IEEE 802.4) lưu chuyển thẻ bài trên một vòng logic thiết lập trên đường trục vật lý Bus; còn Token Ring (chuẩn IEEE 802.5) lưu chuyển thẻ bài trên đường vòng vật lý (Ring), trạm muốn truyền phải đợi thẻ bài 'rỗi', đổi bit trạng thái sang 'bận' kèm gói dữ liệu đi hết vòng quay về trạm nguồn mới xóa dữ liệu và trả thẻ bài về 'rỗi'.",
      "Trong Token Ring, trạm đích sau khi nhận được dữ liệu sẽ xóa luôn thẻ bài khỏi mạng và tạo thẻ bài mới.",
      "Token Bus và Token Ring chỉ dùng cho mạng diện rộng WAN xuyên lục địa."
    ],
    correct: 1,
    explain: "Theo Slide 33-35 & 49 Chương 5: Truy cập theo phiên lần lượt dung hòa ưu điểm của chia kênh (hiệu quả khi tải nặng) và ngẫu nhiên (hiệu quả khi tải nhẹ). Token Bus (chuẩn IEEE 802.4) lưu chuyển thẻ bài trên một vòng logic giữa các trạm kết nối vào cáp Bus. Token Ring (chuẩn IEEE 802.5) cho thẻ bài chạy trên vòng vật lý Ring: trạm nguồn đợi Token 'rỗi' (Free), đổi thành 'bận' (Busy) rồi gửi kèm Packet dữ liệu; trạm đích sao chép dữ liệu và chuyển tiếp cho đến khi quay về trạm nguồn; trạm nguồn xóa dữ liệu và đổi Token lại thành 'rỗi'."
  },
  {
    id: "q5-12",
    chapterId: 5,
    topic: "Địa chỉ vật lý MAC 48-bit & Lệnh ipconfig /all",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 37-38, 44",
    q: "Phát biểu nào sau đây là CHÍNH XÁC khi nói về cấu trúc địa chỉ MAC (Media Access Control), tính chất của địa chỉ MAC so với địa chỉ IP và lệnh kiểm tra địa chỉ MAC trên Windows?",
    options: [
      "Địa chỉ MAC dài 32 bit viết dưới dạng thập phân có dấu chấm; có cấu trúc phân cấp theo từng subnet.",
      "Địa chỉ MAC dài 48 bit (6 bytes) biểu diễn ở hệ thập lục phân (Hex, ví dụ 1A-2F-BB-76-09-AD), trong đó 3 bytes đầu là mã nhà sản xuất do IEEE cấp và 3 bytes sau là số serial của card; địa chỉ MAC có cấu trúc phẳng (flat address, có tính di động) và có thể xem bằng lệnh 'ipconfig /all' tại mục Physical Address.",
      "Địa chỉ MAC do ICANN cấp phát và bắt buộc phải thay đổi mỗi khi di chuyển máy tính xách tay từ mạng LAN này sang mạng LAN khác.",
      "Địa chỉ IP là địa chỉ phẳng có tính di động, còn địa chỉ MAC là địa chỉ phân cấp không có tính di động."
    ],
    correct: 1,
    explain: "Theo Slide 37-38 & 44 Chương 5: Địa chỉ MAC (còn gọi là địa chỉ LAN, địa chỉ vật lý - Physical Address, địa chỉ Ethernet) dài 48 bit (6 bytes) biểu diễn dạng Hex. IEEE quản lý cấp phát: 3 bytes đầu là mã nhà sản xuất, 3 bytes sau là số serial của card mạng. Địa chỉ MAC là địa chỉ phẳng (flat address) nên có tính di động (mang card LAN từ LAN này sang LAN khác vẫn giữ nguyên), khác với địa chỉ IP phân cấp phụ thuộc vào IP subnet. Trên cmd Windows, dùng lệnh 'ipconfig /all' để xem địa chỉ MAC tại dòng Physical Address."
  },
  {
    id: "q5-13",
    chapterId: 5,
    topic: "Giao thức phân giải địa chỉ ARP trong cùng LAN",
    difficulty: "Vận dụng",
    slideRef: "Chương 5 · Slide 39-40",
    q: "Trong cùng một mạng LAN, khi máy A muốn gửi gói tin IP cho máy B nhưng trong bảng ARP (ARP table) của A chưa có địa chỉ MAC của B, giao thức ARP sẽ hoạt động như thế nào?",
    options: [
      "Máy A gửi gói tin ARP Query dạng Unicast trực tiếp tới địa chỉ MAC của máy B, và máy B trả lời dạng Broadcast.",
      "Máy A gửi gói tin ARP Query quảng bá (Broadcast) với địa chỉ MAC đích là FF-FF-FF-FF-FF-FF chứa địa chỉ IP của B; mọi nút trong LAN đều nhận được nhưng chỉ máy B trả lời lại bằng gói ARP Reply dạng Unicast tới địa chỉ MAC của A, sau đó A lưu cặp <IP; MAC; TTL> vào bảng ARP (thời hạn tùy hệ điều hành).",
      "Máy A phải hỏi máy chủ DNS trên Internet để tìm địa chỉ MAC của máy B.",
      "Bảng ARP phải do người quản trị mạng cấu hình tĩnh hoàn toàn cho từng máy, không thể tự động học (plug-and-play)."
    ],
    correct: 1,
    explain: "Theo Slide 39-40 Chương 5: Giao thức phân giải địa chỉ ARP xác định địa chỉ MAC từ địa chỉ IP. Mỗi mục trong bảng ARP có dạng <IP address; MAC address; TTL> (thời hạn phụ thuộc hệ điều hành). Khi A chưa biết MAC của B, A quảng bá (broadcast) gói ARP query với địa chỉ MAC đích = FF-FF-FF-FF-FF-FF. Mọi nút trong LAN đều nhận gói này, nhưng chỉ B khớp địa chỉ IP mới gửi khung trả lời (ARP reply) dạng unicast trực tiếp về MAC của A. ARP hoạt động 'plug-and-play' hoàn toàn tự động."
  },
  {
    id: "q5-14",
    chapterId: 5,
    topic: "Thay đổi địa chỉ MAC và IP khi dẫn đường qua Router sang LAN khác",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 5 · Slide 41-43",
    q: "Xét kịch bản trên Slide 41-43: Máy A (IP: 111.111.111.111, MAC: 74-29-9C-E8-FF-55) ở LAN 1 gửi một gói tin IP tới máy B (IP: 222.222.222.222, MAC: 49-BD-D2-C7-56-2A) ở LAN 2 thông qua Router R không dùng NAT (cổng nối LAN 1 có IP: 111.111.111.110, MAC: E6-E9-00-17-BB-4B; cổng nối LAN 2 có IP: 222.222.222.220, MAC: 1A-23-F9-CD-06-9B). Khi khung tin (frame) di chuyển trên chặng 1 (từ A tới R) so với chặng 2 (từ R tới B), các địa chỉ nguồn và đích ở Tầng 2 (MAC) và Tầng 3 (IP) thay đổi như thế nào?",
    options: [
      "Ở chặng 1 (A -> R), frame có MAC đích là MAC của B (49-BD-D2-C7-56-2A) và IP đích là IP của R (111.111.111.110).",
      "Trong suốt cả 2 chặng, cặp địa chỉ IP nguồn (111.111.111.111) và IP đích (222.222.222.222) trong IP datagram GIỮ NGUYÊN; nhưng địa chỉ MAC thay đổi theo từng chặng LAN: ở chặng 1 (A -> R) có MAC nguồn = 74-29-9C-E8-FF-55, MAC đích = E6-E9-00-17-BB-4B (cổng LAN 1 của R); sang chặng 2 (R -> B) có MAC nguồn = 1A-23-F9-CD-06-9B (cổng LAN 2 của R), MAC đích = 49-BD-D2-C7-56-2A (MAC của B).",
      "Khi đi qua Router R, địa chỉ MAC nguồn và MAC đích được giữ nguyên, còn địa chỉ IP nguồn và IP đích bị thay đổi ở mỗi chặng.",
      "Máy A dùng giao thức ARP xuyên qua Router R sang LAN 2 để hỏi trực tiếp địa chỉ MAC của máy B."
    ],
    correct: 1,
    explain: "Theo Slide 41-43 Chương 5: Đây là câu hỏi kinh điển rất hay bẫy thi! Địa chỉ MAC chỉ có ý nghĩa cục bộ trong từng mạng LAN. Khi A gửi datagram cho B ở LAN khác: (1) A đóng gói IP datagram với IP nguồn = A, IP đích = B (giữ nguyên từ đầu đến cuối). (2) Tra bảng định tuyến thấy phải qua gateway R (111.111.111.110), A dùng ARP trong LAN 1 để lấy MAC cổng LAN 1 của R (E6-E9-00-17-BB-4B) làm MAC đích cho frame chặng 1. (3) Khi R nhận frame, R bóc tách lấy IP datagram, tra bảng định tuyến sang LAN 2, dùng ARP ở LAN 2 tìm MAC của B (49-BD-D2-C7-56-2A), rồi đóng gói vào frame mới có MAC nguồn là cổng LAN 2 của R (1A-23-F9-CD-06-9B) và MAC đích là B."
  },
  {
    id: "q5-15",
    chapterId: 5,
    topic: "Họ chuẩn IEEE 802 & Các chuẩn cáp Ethernet 802.3",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 45-48, 51",
    q: "Trong các chuẩn mạng cục bộ Ethernet IEEE 802.3 (10BASE-T, Fast Ethernet 802.3u, Gigabit Ethernet 802.3z/ab), kí hiệu và phương tiện truyền dẫn nào sau đây được mô tả ĐÚNG?",
    options: [
      "10BASE-T dùng cáp quang đơn mode tốc độ 10 Gbps; chữ 'BASE' nghĩa là truyền băng rộng (Broadband).",
      "Kỹ thuật truyền của Ethernet là Baseband (truyền trực tiếp tín hiệu số vào kênh truyền) với CSMA/CD trong chế độ bán song công; 10BASE-T dùng cáp xoắn đôi UTP tốc độ 10Mb/s; Fast Ethernet (802.3u) tốc độ 100Mb/s gồm 100BASE-TX (2 đôi dây UTP Cat-5/STP), 100BASE-T4 (4 đôi UTP) và 100BASE-FX (cáp quang đa mode); Gigabit Ethernet gồm 1000BASE-SX/LX (cáp quang) và 1000BASE-T (4 đôi cáp UTP Cat-5/Cat-6 tối đa 100m).",
      "1000BASE-T sử dụng cáp quang đơn mode với khoảng cách tối đa 5000m.",
      "Tất cả các chuẩn 10BASE-F, 100BASE-FX và 1000BASE-LX đều sử dụng cáp đồng trục mảnh."
    ],
    correct: 1,
    explain: "Trong các chuẩn Ethernet này, 10BASE-T đạt 10 Mb/s, 100BASE-TX và 100BASE-FX đạt 100 Mb/s, còn 1000BASE-T và 1000BASE-SX/LX đạt 1 Gb/s. Ethernet bán song công dùng CSMA/CD. Đường nối song công toàn phần qua switch không dùng cơ chế phát hiện va chạm này."
  },
  {
    id: "q5-16",
    chapterId: 5,
    topic: "Cấu trúc khung tin Ethernet (Ethernet Frame)",
    difficulty: "Vận dụng",
    slideRef: "Chương 5 · Slide 52-53",
    q: "Khi truyền một khung Ethernet II không gắn thẻ VLAN, mô tả nào đúng về các trường trên đường truyền?",
    options: [
      "Preamble dài 4 byte dùng để kiểm tra lỗi; Dest. Address và Source Address mỗi trường 4 byte lưu địa chỉ IPv4.",
      "Preamble 7 byte và SFD 1 byte đứng trước khung. MAC đích và nguồn dài 6 byte mỗi trường. Sau đó là EtherType, dữ liệu kèm phần đệm nếu cần và FCS dùng để phát hiện lỗi.",
      "Trường Type chỉ ra tốc độ truyền là 10Mbps hay 100Mbps; trường CRC dùng để tự động sửa mọi lỗi bit tại bộ định tuyến.",
      "Nếu card mạng nhận được một frame có Dest. Address khác địa chỉ MAC của mình và cũng không phải địa chỉ quảng bá, nó vẫn chuyển dữ liệu trong frame lên tầng mạng."
    ],
    correct: 1,
    explain: "Preamble hỗ trợ đồng bộ và SFD đánh dấu đầu khung. Khung MAC bắt đầu bằng địa chỉ đích, kết thúc bằng FCS 4 byte. EtherType dài 2 byte cho biết giao thức được mang trong phần dữ liệu."
  },
  {
    id: "q5-17",
    chapterId: 5,
    topic: "Thiết bị mạng LAN: Hub, Bridge và Switch",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 54-56",
    q: "Khi so sánh các thiết bị kết nối mạng LAN là Hub (bộ tập trung), Bridge (cầu nối) và Switch (bộ chuyển mạch), phát biểu nào sau đây là ĐÚNG?",
    options: [
      "Hub hoạt động ở tầng liên kết dữ liệu (Tầng 2), có bảng MAC Table để lọc và chỉ chuyển khung tin ra đúng cổng đích.",
      "Hub hoạt động ở tầng vật lý (Tầng 1), sao chép tín hiệu từ một cổng ra tất cả các cổng còn lại (gồm 3 loại: Hub thụ động, Hub chủ động có khuếch đại tín hiệu, Hub thông minh); còn Bridge và Switch hoạt động ở tầng liên kết dữ liệu (Tầng 2), tự học địa chỉ MAC để lọc/chuyển mạch khung tin và phân đoạn mạng giúp triệt tiêu đụng độ (collision).",
      "Switch hoạt động ở tầng mạng (Tầng 3) và chỉ dựa vào địa chỉ IP để định tuyến giữa các mạng WAN.",
      "Hub thụ động (Passive Hub) có khả năng khuếch đại tín hiệu và tạo gói tin thông báo quản trị mạng."
    ],
    correct: 1,
    explain: "Theo Slide 54-56 Chương 5: Hub là thiết bị lặp hoạt động ở tầng vật lý (Tầng 1), chỉ sao chép tín hiệu từ 1 cổng ra tất cả các cổng còn lại (gồm Hub thụ động chỉ kết nối, Hub chủ động có khuếch đại chống suy hao, Hub thông minh thêm gói tin quản trị). Ngược lại, Bridge và Switch hoạt động ở tầng liên kết dữ liệu (Tầng 2 - Data Link), tự học địa chỉ MAC của các thiết bị trên từng cổng để xây dựng bảng chuyển mạch (MAC Table), tạo mạch ảo riêng giữa nguồn và đích, phân đoạn mạng cực nhỏ tạo môi trường không đụng độ."
  },
  {
    id: "q5-18",
    chapterId: 5,
    topic: "Cơ chế Switch tự học địa chỉ MAC (Self-Learning)",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 5 · Slide 57-59",
    q: "Xét một Switch có 3 cổng nối với máy A (cổng f0/1), máy B (cổng f0/2) và máy C (cổng f0/3) như trên Slide 57-59. Ban đầu bảng MAC Table của Switch hoàn toàn trống. Khi máy A gửi một frame tới máy B, và ngay sau đó máy B gửi một frame trả lời lại cho máy A, Switch sẽ xử lý như thế nào?",
    options: [
      "Khi A gửi cho B: Switch hủy frame vì chưa biết B ở cổng nào. Khi B trả lời A: Switch chuyển thẳng ra cổng f0/1.",
      "Khi A gửi cho B: Switch ghi nhận MAC của A ở cổng f0/1 vào MAC Table, và vì chưa có MAC của B trong bảng nên Switch chuyển tiếp (flood) frame ra tất cả các cổng còn lại (f0/2 và f0/3). Khi B gửi trả lời A: Switch ghi nhận MAC của B ở cổng f0/2 vào bảng, và vì đã biết A ở f0/1 nên Switch chỉ chuyển tiếp frame ra duy nhất cổng f0/1 (cổng f0/3 của C không nhận được frame trả lời này).",
      "Khi A gửi cho B: Switch ghi nhận MAC của B ở cổng f0/1 vào bảng rồi chỉ gửi ra cổng f0/2.",
      "Trong cả hai lượt truyền, Switch luôn nhân bản frame ra tất cả các cổng f0/1, f0/2, f0/3 giống hệt như Hub."
    ],
    correct: 1,
    explain: "Theo Slide 57-58 Chương 5: Switch học địa chỉ MAC dựa vào ĐỊA CHỈ MAC NGUỒN của frame đi vào cổng: (1) Lượt A gửi cho B (Slide 57): Switch nhận frame từ A tại f0/1 -> ghi vào MAC Table (f0/1: A). Do B chưa có trong bảng, Switch phát tràn (flood) frame ra tất cả các cổng còn lại là f0/2 và f0/3. (2) Lượt B trả lời A (Slide 58): Switch nhận frame từ B tại f0/2 -> ghi vào MAC Table (f0/2: B). Lúc này tra MAC đích là A đã có sẵn trong bảng tại f0/1 nên Switch chỉ chuyển tiếp unicast ra đúng cổng f0/1."
  },
  {
    id: "q5-19",
    chapterId: 5,
    topic: "Các chuẩn mạng không dây Wireless LAN (IEEE 802.11)",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 61-62",
    q: "Theo bảng thông số các chuẩn mạng cục bộ không dây Wireless LAN (IEEE 802.11) trên Slide 61-62, phát biểu nào sau đây là ĐÚNG?",
    options: [
      "Chuẩn 802.11b và 802.11g cùng hoạt động ở băng tần 2.4 GHz với tốc độ tối đa lần lượt là 11 Mbps (802.11b) và 54 Mbps (802.11g); chuẩn 802.11a hoạt động ở 5 GHz (54 Mbps); chuẩn 802.11n (MIMO) hỗ trợ cả 2.4/5 GHz (600 Mbps); chuẩn 802.11ac hoạt động ở 5 GHz (1 Gbps); và 802.11i là chuẩn bảo mật WPA 2.",
      "Chuẩn 802.11a và 802.11b đều hoạt động ở băng tần 5 GHz với tốc độ tối đa 600 Mbps.",
      "Chuẩn 802.11g hoạt động ở băng tần 5 GHz và có tốc độ tối đa thấp hơn chuẩn 802.11b.",
      "Chuẩn 802.11n là chuẩn bảo mật WPA 2, còn 802.11i là chuẩn công nghệ đa ăng-ten MIMO."
    ],
    correct: 0,
    explain: "Theo Slide 61-62 Chương 5: Các chuẩn WLAN do IEEE xây dựng: 802.11a (1999, tần số 5 GHz, tốc độ tối đa 54 Mbps); 802.11b (1999, tần số 2.4 GHz, tốc độ tối đa 11 Mbps); 802.11g (2003, tần số 2.4 GHz, tốc độ tối đa 54 Mbps - phổ biến ở Việt Nam); 802.11n (2009, công nghệ MIMO, tần số 2.4/5 GHz, tốc độ tối đa 600 Mbps); 802.11ac (2013, tần số 5 GHz, tốc độ tối đa 1 Gbps); và 802.11i là chuẩn bảo mật WPA 2."
  },
  {
    id: "q5-20",
    chapterId: 5,
    topic: "Thành phần & Topo mạng WLAN (BSS Ad-hoc vs Infrastructure)",
    difficulty: "Cơ bản",
    slideRef: "Chương 5 · Slide 63-64",
    q: "Trong kiến trúc mạng không dây IEEE 802.11 (Slide 63-64), khối dịch vụ cơ bản BSS (Basic Service Set) gồm hai mô hình topo nào và vai trò của điểm truy nhập Access Point (AP) là gì?",
    options: [
      "Hai loại là Bus BSS và Ring BSS; Access Point hoạt động như một bộ định tuyến BGP.",
      "Hai loại là Independent BSS (còn gọi là mạng Ad hoc - các trạm kết nối trực tiếp với nhau không qua AP) và Infrastructure BSS (các trạm kết nối thông qua điểm truy nhập Access Point); trong đó Access Point đóng vai trò như một cầu nối (bridge) chuyển đổi khung 802.11 sang các dạng khung mạng khác.",
      "Independent BSS (Ad hoc) bắt buộc phải có ít nhất 2 thiết bị Access Point nối cáp quang với nhau.",
      "Phương tiện truyền dẫn không dây (Wireless medium) của 802.11 chỉ sử dụng cáp đồng trục 75-ohm."
    ],
    correct: 1,
    explain: "Theo Slide 63-64 Chương 5: Các thành phần của 802.11 gồm Station (trạm: laptop, thiết bị cầm tay...), Access Point (điểm truy nhập, hoạt động như một cầu nối - bridge để chuyển đổi các frame của mạng 802.11 thành các dạng khung khác trước khi gửi đi) và Wireless medium (sóng radio RF, tia hồng ngoại). Khối căn bản của mạng 802.11 là BSS (Basic Service Set) gồm 2 loại topo: Independent BSS (mạng Ad hoc - các trạm truyền thông trực tiếp không có AP) và Infrastructure BSS (các trạm giao tiếp thông qua Access Point)."
  }
];
