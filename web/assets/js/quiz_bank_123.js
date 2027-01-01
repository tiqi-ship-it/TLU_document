// =============================================================================
// NGÂN HÀNG 60 CÂU HỎI TRẮC NGHIỆM CHƯƠNG 1, 2, 3 (CHUẨN SLIDE ĐH THỦY LỢI)
// =============================================================================
window.MMT_QUIZ_BANK_123 = [
  // ===========================================================================
  // CHƯƠNG 1: TỔNG QUAN VỀ MẠNG MÁY TÍNH (20 CÂU: q1-01 .. q1-20)
  // ===========================================================================
  {
    id: "q1-01",
    chapterId: 1,
    topic: "Khái niệm & Thành phần mạng",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 3-6",
    q: "Theo định nghĩa chuẩn trong bài giảng, ba thành phần cốt lõi cấu thành một Mạng máy tính bao gồm những gì?",
    options: [
      "Các thiết bị đầu cuối/thiết bị mạng, Đường truyền vật lý, và Kiến trúc mạng (Hình trạng Topology + Giao thức Protocol).",
      "Trình duyệt Web, Máy chủ cơ sở dữ liệu, và Hệ điều hành Windows/Linux.",
      "Chỉ bao gồm cáp quang, bộ phát WiFi và các địa chỉ IP tĩnh.",
      "Bộ vi xử lý CPU, bộ nhớ RAM và ổ cứng lưu trữ trên từng máy trạm."
    ],
    correct: 0,
    explain: "Một mạng máy tính được cấu thành từ 3 thành phần: (1) Các máy tính và thiết bị phụ trợ (End systems/Hosts, Switches, Routers), (2) Đường truyền vật lý (có dây hoặc không dây), và (3) Kiến trúc mạng gồm Hình trạng mạng (Topology) kết hợp với Giao thức mạng (Protocol)."
  },
  {
    id: "q1-02",
    chapterId: 1,
    topic: "Hình trạng mạng (Topology)",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 7-8",
    q: "Trong các hình trạng mạng (Topology) cơ bản, đặc điểm nào sau đây mô tả đúng về mạng hình Sao (Star Topology) so với mạng trục tuyến tính (Bus Topology)?",
    options: [
      "Trong mạng Star, tất cả các trạm nối chung vào một dây cáp trục duy nhất có Terminator ở hai đầu.",
      "Trong mạng Star, tất cả các nút mạng kết nối tập trung qua một thiết bị trung tâm (như Switch/Hub); nếu một nhánh cáp tới một máy trạm bị đứt thì các máy trạm khác vẫn hoạt động bình thường.",
      "Trong mạng Star, các gói tin phải chạy vòng quanh một vòng khép kín qua từng máy trạm theo một chiều cố định.",
      "Mạng Star không có điểm lỗi đơn (Single Point of Failure) ngay cả khi thiết bị trung tâm bị hỏng."
    ],
    correct: 1,
    explain: "Mạng hình Sao (Star) kết nối mọi máy trạm vào một thiết bị trung tâm (Hub/Switch): đứt cáp 1 máy trạm không ảnh hưởng toàn mạng (ưu điểm lớn so với Bus và Ring), nhưng nếu thiết bị trung tâm hỏng thì toàn mạng ngừng hoạt động. Phương án A là mạng Bus, C là mạng Ring."
  },
  {
    id: "q1-03",
    chapterId: 1,
    topic: "Phân loại mạng & Giao thức",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 9-11",
    q: "Sắp xếp các loại mạng máy tính theo phạm vi địa lý tăng dần từ nhỏ đến lớn và định nghĩa đúng về Giao thức (Protocol) là:",
    options: [
      "WAN -> MAN -> LAN -> GAN; Giao thức là phần cứng card mạng gắn trong máy tính.",
      "LAN -> MAN -> WAN -> GAN (Internet); Giao thức là tập hợp các quy tắc quy định khuôn dạng, thứ tự các bản tin truyền/nhận giữa các thực thể mạng và các hành động xử lý tương ứng.",
      "MAN -> LAN -> WAN -> GAN; Giao thức chỉ là bảng mã hóa ký tự ASCII.",
      "LAN -> WAN -> MAN -> GAN; Giao thức là tốc độ truyền bit trên cáp quang."
    ],
    correct: 1,
    explain: "Theo phạm vi địa lý từ hẹp đến rộng: LAN (Local Area Network - phòng lab, tòa nhà) -> MAN (Metropolitan Area Network - đô thị) -> WAN (Wide Area Network - diện rộng/quốc gia) -> GAN / Internet (Global Area Network - toàn cầu). Giao thức (Protocol) định nghĩa khuôn dạng (format), thứ tự bản tin và hành động khi truyền/nhận."
  },
  {
    id: "q1-04",
    chapterId: 1,
    topic: "Tổng quan Dịch vụ mạng",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 10-11",
    q: "Trong hệ thống mạng, dịch vụ nào có nhiệm vụ tự động cấp phát cấu hình địa chỉ IP động cho các máy trạm khi tham gia vào mạng, và dịch vụ nào giúp phân giải tên miền thành địa chỉ IP?",
    options: [
      "FTP cấp phát địa chỉ IP động; Telnet phân giải tên miền thành IP.",
      "DHCP tự động cấp phát địa chỉ IP động (cùng Subnet Mask, Default Gateway, DNS Server); DNS phân giải tên miền sang địa chỉ IP.",
      "WWW cấp phát địa chỉ IP động; SMTP phân giải tên miền thành IP.",
      "DNS cấp phát địa chỉ IP động; DHCP phân giải tên miền thành IP."
    ],
    correct: 1,
    explain: "DHCP (Dynamic Host Configuration Protocol) dùng để cấp phát tự động địa chỉ IP, Subnet Mask, Default Gateway và DNS Server cho máy trạm. DNS (Domain Name System) dùng để ánh xạ tên miền dễ nhớ (như www.tlu.edu.vn) sang địa chỉ IP số."
  },
  {
    id: "q1-05",
    chapterId: 1,
    topic: "Biên mạng & Mạng truy cập",
    difficulty: "Vận dụng",
    slideRef: "Chương 1 · Slide 13-16",
    q: "Khi so sánh các công nghệ mạng truy cập (Access Networks) ở Biên mạng gồm DSL, Cable (HFC) và FTTH, phát biểu nào sau đây là ĐÚNG theo bài giảng?",
    options: [
      "DSL sử dụng cáp đồng trục truyền hình chia sẻ chung giữa các hộ gia đình và kết nối tới CMTS.",
      "Cable (HFC) sử dụng đường dây điện thoại riêng biệt cho từng hộ gia đình kết nối qua Splitter tới DSLAM.",
      "DSL dùng đường dây điện thoại sẵn có (dữ liệu tới DSLAM, thoại tới tổng đài qua Splitter); Cable (HFC) là môi trường truyền chia sẻ (shared medium) kết nối tới CMTS; còn FTTH đưa cáp quang tới tận nhà từ OLT qua Optical Splitter tới ONT.",
      "Trong mạng FTTH và DSL, tốc độ tải lên (Upstream) luôn lớn hơn gấp nhiều lần tốc độ tải xuống (Downstream)."
    ],
    correct: 2,
    explain: "Trong bài giảng: (1) DSL (ADSL) tận dụng đường dây điện thoại đồng riêng tới từng hộ, dùng bộ tách tín hiệu Splitter để tách kênh thoại và kênh dữ liệu về DSLAM (bất đối xứng: xuống < 24 Mbps, lên < 2.5 Mbps); (2) Cable (HFC - Hybrid Fiber Coax) là đường truyền chia sẻ chung dẫn tới CMTS; (3) FTTH dùng cáp quang từ OLT tại nhà mạng qua bộ chia quang tới ONT tại hộ gia đình."
  },
  {
    id: "q1-06",
    chapterId: 1,
    topic: "Lõi mạng: Chuyển mạch Kênh vs Gói",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 18-21",
    q: "Sự khác biệt bản chất giữa kỹ thuật Chuyển mạch kênh (Circuit Switching) và Chuyển mạch gói (Packet Switching) trong Lõi mạng là gì?",
    options: [
      "Chuyển mạch kênh chia dữ liệu thành các gói độc lập và không cần thiết lập kết nối trước, còn chuyển mạch gói dành riêng băng thông cố định cho từng cuộc gọi.",
      "Chuyển mạch kênh thiết lập và dành riêng tài nguyên đường truyền (qua FDM hoặc TDM) suốt phiên kết nối nên đảm bảo băng thông cố định nhưng gây lãng phí khi kênh rỗi; còn Chuyển mạch gói chia sẻ băng thông theo nhu cầu và truyền theo cơ chế Store-and-Forward.",
      "Chuyển mạch gói dùng ghép kênh phân chia theo tần số (FDM), còn chuyển mạch kênh dùng bảng định tuyến IP.",
      "Internet hiện nay hoạt động hoàn toàn dựa trên chuyển mạch kênh TDM để tránh trễ hàng đợi."
    ],
    correct: 1,
    explain: "Chuyển mạch kênh (Circuit Switching - mạng điện thoại truyền thống) dành riêng kênh truyền (chia theo tần số FDM hoặc khe thời gian TDM), không bị trễ hàng đợi nhưng lãng phí tài nguyên khi không truyền dữ liệu. Chuyển mạch gói (Packet Switching - dùng trên Internet) chia dữ liệu thành các gói (Packets), dùng chung băng thông theo cơ chế Store-and-Forward, hiệu quả cao nhưng có thể xảy ra trễ hàng đợi và mất gói."
  },
  {
    id: "q1-07",
    chapterId: 1,
    topic: "Cơ chế Store-and-Forward",
    difficulty: "Vận dụng",
    slideRef: "Chương 1 · Slide 20-21",
    q: "Một gói tin kích thước L = 7,5 Mbits được truyền từ Host A tới Host B qua 1 Router trung gian (tổng cộng N = 2 liên kết nối tiếp). Cả hai liên kết đều có tốc độ R = 1,5 Mbps. Nếu bỏ qua trễ xử lý, trễ hàng đợi và trễ lan truyền, tổng thời gian truyền gói tin theo cơ chế Store-and-Forward là bao nhiêu?",
    options: [
      "5 giây",
      "10 giây",
      "7,5 giây",
      "15 giây"
    ],
    correct: 1,
    explain: "Thời gian đẩy hết gói tin lên 1 liên kết là d_trans = L / R = 7,5 Mbits / 1,5 Mbps = 5 giây. Do Router hoạt động theo cơ chế Store-and-Forward (phải nhận xong toàn bộ 7,5 Mbits ở liên kết 1 mất 5 giây rồi mới bắt đầu truyền ra liên kết 2 mất thêm 5 giây), tổng thời gian qua N = 2 liên kết là N × (L / R) = 2 × 5 = 10 giây."
  },
  {
    id: "q1-08",
    chapterId: 1,
    topic: "Bốn loại Độ trễ tại nút mạng",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 22-24",
    q: "Tại một nút mạng (Router), gói tin kích thước L (bits) được phát ra liên kết có tốc độ truyền R (bps), chiều dài vật lý d (mét) và vận tốc lan truyền tín hiệu s (m/s). Cặp công thức tính Trễ truyền tin (Transmission delay - d_trans) và Trễ lan truyền (Propagation delay - d_prop) đúng là:",
    options: [
      "d_trans = d / s và d_prop = L / R",
      "d_trans = L / R và d_prop = d / s",
      "d_trans = L × R và d_prop = d × s",
      "d_trans = R / L và d_prop = s / d"
    ],
    correct: 1,
    explain: "Cần phân biệt rõ 2 công thức rất hay bị nhầm khi thi: Trễ truyền tin (d_trans = L / R) là thời gian để Router đẩy hết L bits của gói tin lên đường dây. Trễ lan truyền (d_prop = d / s) là thời gian để 1 bit tín hiệu di chuyển hết chiều dài vật lý d của đường dây với vận tốc s."
  },
  {
    id: "q1-09",
    chapterId: 1,
    topic: "Cường độ lưu lượng & Mất gói",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 1 · Slide 24-25",
    q: "Gọi a là tốc độ gói tin đến hàng đợi trung bình (packets/s), L là kích thước mỗi gói tin (bits) và R là tốc độ truyền của liên kết đầu ra (bps). Khi cường độ lưu lượng (Traffic Intensity) I = (L × a) / R tiến sát tới 1 hoặc lớn hơn 1 (La/R > 1), hiện tượng gì sẽ xảy ra?",
    options: [
      "Khi La/R > 1, trễ hàng đợi bằng 0 vì tốc độ phát nhanh hơn tốc độ gói tin đến.",
      "Khi La/R -> 1, trễ hàng đợi tăng vọt rất nhanh; khi La/R > 1, tốc độ bit đến trung bình vượt quá khả năng đẩy đi của liên kết khiến độ trễ hàng đợi tiến tới vô cùng và xảy ra tràn bộ đệm gây mất gói (Packet Loss).",
      "Khi La/R > 1, vận tốc ánh sáng s trong cáp quang bị giảm đi một nửa.",
      "Khi La/R > 1, kích thước gói tin L tự động tăng gấp đôi để giảm độ trễ."
    ],
    correct: 1,
    explain: "Tích (L × a) là tốc độ bit đổ vào hàng đợi (bps), còn R là tốc độ bit tối đa thoát ra khỏi hàng đợi (bps). Khi La/R > 1, lượng dữ liệu đến nhiều hơn lượng thoát đi mỗi giây nên hàng đợi dài ra vô hạn (trễ hàng đợi -> ∞). Vì bộ đệm (buffer) của Router hữu hạn nên các gói tin đến khi buffer đầy sẽ bị hủy bỏ (Packet Loss)."
  },
  {
    id: "q1-10",
    chapterId: 1,
    topic: "Bài tập Độ trễ (Bài 1 Slide 26)",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 1 · Slide 26 (Bài tập 1)",
    q: "Nút A bắt đầu truyền một gói tin kích thước L bits tới nút B tại thời điểm t = 0 qua liên kết có trễ truyền d_trans = L/R và trễ lan truyền d_prop = m/s. Giả sử d_prop > d_trans. Hỏi tại đúng thời điểm t = d_trans, bit cuối cùng và bit đầu tiên của gói tin đang nằm ở đâu?",
    options: [
      "Bit cuối cùng đã tới nút B, và bit đầu tiên cũng đã tới nút B.",
      "Bit cuối cùng vừa mới rời khỏi nút A để bước lên đường truyền, còn bit đầu tiên vẫn đang di chuyển trên đường truyền vật lý (chưa tới được nút B vì d_trans < d_prop).",
      "Bit cuối cùng vẫn nằm trong hàng đợi của nút A, còn bit đầu tiên vừa chạm tới nút B.",
      "Cả bit đầu tiên và bit cuối cùng đều mới đi được một nửa quãng đường."
    ],
    correct: 1,
    explain: "Theo Bài tập 1d, 1e (Slide 26 Chương 1): Tại t = d_trans, nút A vừa đẩy xong toàn bộ L bits của gói tin lên dây nên bit cuối cùng vừa rời khỏi nút A. Trong khi đó, bit đầu tiên (xuất phát lúc t = 0) cần thời gian d_prop mới tới được B; do d_prop > d_trans nên tại t = d_trans bit đầu tiên vẫn đang chạy trên đường truyền, chưa tới B (nếu d_prop < d_trans thì bit đầu tiên mới tới B rồi)."
  },
  {
    id: "q1-11",
    chapterId: 1,
    topic: "Bài tập Độ trễ (Bài 1g Slide 26)",
    difficulty: "Vận dụng",
    slideRef: "Chương 1 · Slide 26 (Bài tập 1g)",
    q: "Cho tốc độ lan truyền tín hiệu trên liên kết là s = 2,5 × 10^8 m/s, kích thước gói tin L = 120 bits và tốc độ truyền R = 56 kbps (56 × 10^3 bps). Khoảng cách m giữa hai nút mạng bằng bao nhiêu để trễ lan truyền bằng đúng trễ truyền tin (d_prop = d_trans)?",
    options: [
      "m ≈ 535,71 km (535.714,29 mét)",
      "m ≈ 120 km",
      "m ≈ 56 km",
      "m ≈ 2.500 km"
    ],
    correct: 0,
    explain: "Giải Bài 1g (Slide 26 Chương 1): Để d_prop = d_trans thì m / s = L / R => m = (L × s) / R = (120 × 2,5 × 10^8) / (56 × 10^3) = 3 × 10^10 / 56.000 ≈ 535.714,29 mét ≈ 535,71 km."
  },
  {
    id: "q1-12",
    chapterId: 1,
    topic: "Bài tập Độ trễ End-to-End (Bài 2 Slide 26)",
    difficulty: "Vận dụng",
    slideRef: "Chương 1 · Slide 26 (Bài tập 2)",
    q: "Một gói tin có kích thước L = 1.000 bytes được gửi từ nút A qua 1 Packet Switch trung gian tới nút B (gồm 2 liên kết). Biết s1 = s2 = 2,5 × 10^8 m/s; tốc độ truyền R1 = R2 = 1 Mbps (10^6 bps); trễ xử lý tại Switch là d_proc = 2 ms; chiều dài liên kết 1 là d1 = 6.000 km, liên kết 2 là d2 = 3.000 km; bỏ qua trễ hàng đợi (d_queue = 0). Độ trễ đầu cuối (d_end-to-end) là:",
    options: [
      "46 ms",
      "54 ms",
      "38 ms",
      "22 ms"
    ],
    correct: 1,
    explain: "Giải Bài 2 (Slide 26 Chương 1): Đổi L = 1.000 bytes × 8 = 8.000 bits. Ta có: d_trans1 = d_trans2 = L / R = 8.000 / 10^6 = 0,008 s = 8 ms. Trễ lan truyền chặng 1: d_prop1 = (6.000 × 10^3 m) / (2,5 × 10^8 m/s) = 0,024 s = 24 ms. Trễ lan truyền chặng 2: d_prop2 = (3.000 × 10^3 m) / (2,5 × 10^8 m/s) = 0,012 s = 12 ms. Trễ xử lý tại Switch: d_proc = 2 ms. Tổng d_end-to-end = 8 + 24 + 2 + 8 + 12 = 54 ms."
  },
  {
    id: "q1-13",
    chapterId: 1,
    topic: "Bài tập Trễ hàng đợi (Bài 3 Slide 26)",
    difficulty: "Vận dụng",
    slideRef: "Chương 1 · Slide 26 (Bài tập 3)",
    q: "Một Packet Switch nhận một gói tin mới. Tại thời điểm gói tin này đến, có 1 gói tin đang được truyền dở một nửa (50%) trên liên kết ra và 4 gói tin nguyên khác đang xếp hàng chờ trong bộ đệm (truyền theo FIFO). Biết mọi gói tin đều có kích thước L = 1.250 bytes và tốc độ liên kết là R = 1 Mbps (10^6 bps). Độ trễ hàng đợi (d_queue) của gói tin mới đến là bao nhiêu?",
    options: [
      "40 ms",
      "45 ms",
      "50 ms",
      "10 ms"
    ],
    correct: 1,
    explain: "Giải Bài 3 (Slide 26 Chương 1): Đổi L = 1.250 bytes × 8 = 10.000 bits. Thời gian truyền 1 gói nguyên là d_trans = L / R = 10.000 / 10^6 = 10 ms. Gói mới đến phải chờ 0,5 gói đang truyền dở + 4 gói nguyên trong hàng đợi = 4,5 gói. Do đó d_queue = 4,5 × 10 ms = 45 ms."
  },
  {
    id: "q1-14",
    chapterId: 1,
    topic: "Bài tập Độ trễ R1 -> R2 (Bài 4 Slide 26)",
    difficulty: "Vận dụng",
    slideRef: "Chương 1 · Slide 26 (Bài tập 4)",
    q: "Router R1 gửi 1 gói tin kích thước L = 512 Bytes tới Router R2 qua một liên kết dài d = 150 m có tốc độ R = 100 Mbps (10^8 bps). Bỏ qua trễ xử lý và trễ hàng đợi, biết tốc độ lan truyền tín hiệu là s = 2 × 10^8 m/s. Tổng độ trễ từ R1 tới R2 là:",
    options: [
      "40,96 μs",
      "0,75 μs",
      "41,71 μs (0,04171 ms)",
      "5,87 μs"
    ],
    correct: 2,
    explain: "Giải Bài 4 (Slide 26 Chương 1): Đổi L = 512 Bytes × 8 = 4.096 bits. (Chú ý bẫy quên nhân 8!). Trễ truyền tin: d_trans = 4.096 / 10^8 = 40,96 × 10^-6 s = 40,96 μs. Trễ lan truyền: d_prop = 150 / (2 × 10^8) = 0,75 × 10^-6 s = 0,75 μs. Tổng độ trễ d = 40,96 + 0,75 = 41,71 μs."
  },
  {
    id: "q1-15",
    chapterId: 1,
    topic: "Bài tập Thông lượng (Bài 5 Slide 27)",
    difficulty: "Vận dụng",
    slideRef: "Chương 1 · Slide 27 (Bài tập 5)",
    q: "Host A truyền một tập tin dung lượng F = 4 Mbits (4 × 10^6 bits) tới Host B qua 3 liên kết nối tiếp có tốc độ lần lượt là R1 = 500 Kbps, R2 = 2 Mbps, và R3 = 1 Mbps. Thông lượng đầu cuối (Throughput) của đường truyền và thời gian xấp xỉ để truyền hết tập tin là:",
    options: [
      "Throughput = 2 Mbps; Thời gian truyền = 2 giây.",
      "Throughput = 500 Kbps; Thời gian truyền = 8 giây.",
      "Throughput = 1.167 Kbps (trung bình cộng); Thời gian truyền = 3,4 giây.",
      "Throughput = 3,5 Mbps (tổng 3 liên kết); Thời gian truyền = 1,14 giây."
    ],
    correct: 1,
    explain: "Giải Bài 5 (Slide 27 Chương 1): Thông lượng qua chuỗi liên kết nối tiếp bị giới hạn bởi liên kết thắt cổ chai (Bottleneck Link): Throughput = min{R1, R2, R3} = min{500 Kbps, 2.000 Kbps, 1.000 Kbps} = 500 Kbps (5 × 10^5 bps). Thời gian truyền file T = F / Throughput = (4 × 10^6 bits) / (500 × 10^3 bps) = 8 giây."
  },
  {
    id: "q1-16",
    chapterId: 1,
    topic: "Mô hình OSI 7 tầng vs TCP/IP 5 tầng",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 38-48",
    q: "Khi đối chiếu mô hình tham chiếu OSI (7 tầng) và mô hình TCP/IP (5 tầng) trong bài giảng, hai tầng nào của mô hình OSI không tách thành tầng riêng trong TCP/IP mà được tích hợp vào Tầng Ứng dụng (Application Layer) nếu ứng dụng cần?",
    options: [
      "Tầng Giao vận (Transport) và Tầng Mạng (Network).",
      "Tầng Trình diễn (Presentation) và Tầng Phiên (Session).",
      "Tầng Liên kết dữ liệu (Data Link) và Tầng Vật lý (Physical).",
      "Tầng Mạng (Network) và Tầng Phiên (Session)."
    ],
    correct: 1,
    explain: "Mô hình OSI có 7 tầng: Physical, Data Link, Network, Transport, Session, Presentation, Application. Mô hình TCP/IP có 5 tầng: Physical, Link, Network, Transport, Application (gộp chức năng định dạng/mã hóa của Presentation và quản lý phiên của Session vào tầng Application)."
  },
  {
    id: "q1-17",
    chapterId: 1,
    topic: "Chức năng các tầng mạng",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 42-49",
    q: "Trong mô hình phân tầng TCP/IP, sự khác biệt chính về phạm vi truyền dữ liệu giữa Tầng Liên kết (Link Layer), Tầng Mạng (Network Layer) và Tầng Giao vận (Transport Layer) là gì?",
    options: [
      "Tầng Liên kết truyền giữa hai nút liền kề (Node-to-Node/Hop-to-Hop); Tầng Mạng định tuyến gói tin từ máy nguồn tới máy đích (Host-to-Host); Tầng Giao vận truyền dữ liệu giữa các tiến trình ứng dụng (Process-to-Process).",
      "Tầng Liên kết truyền từ tiến trình tới tiến trình; Tầng Mạng truyền giữa hai nút kề nhau; Tầng Giao vận chỉ truyền các bit vật lý.",
      "Cả ba tầng đều chỉ làm nhiệm vụ tìm đường đi ngắn nhất giữa các Router.",
      "Tầng Mạng dùng địa chỉ MAC, Tầng Liên kết dùng số hiệu cổng Port, còn Tầng Giao vận dùng địa chỉ IP."
    ],
    correct: 0,
    explain: "Chức năng chuẩn của từng tầng: (1) Tầng Liên kết (Link) truyền Frame giữa 2 nút kề nhau trên cùng 1 chặng (Node-to-Node) dựa vào địa chỉ MAC; (2) Tầng Mạng (Network) định tuyến Datagram từ Host nguồn tới Host đích qua nhiều mạng (Host-to-Host) dựa vào địa chỉ IP; (3) Tầng Giao vận (Transport) giao tiếp logic từ Tiến trình tới Tiến trình (Process-to-Process) dựa vào Port."
  },
  {
    id: "q1-18",
    chapterId: 1,
    topic: "Đơn vị dữ liệu PDU & Đóng gói",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 52-55",
    q: "Trong quá trình Đóng gói dữ liệu (Encapsulation) tại máy gửi theo mô hình TCP/IP 5 tầng từ trên xuống dưới, thứ tự chính xác của các Đơn vị dữ liệu giao thức (PDU) lần lượt là:",
    options: [
      "Message -> Segment -> Datagram (Packet) -> Frame -> Bit",
      "Message -> Datagram -> Segment -> Frame -> Bit",
      "Frame -> Packet -> Segment -> Message -> Bit",
      "Bit -> Frame -> Datagram -> Segment -> Message"
    ],
    correct: 0,
    explain: "Khi dữ liệu đi từ tầng cao xuống tầng thấp tại Host gửi: Tầng Ứng dụng tạo Message -> xuống Tầng Giao vận gắn thêm header thành Segment -> xuống Tầng Mạng gắn thêm IP header thành Datagram (Packet) -> xuống Tầng Liên kết gắn thêm MAC header/trailer thành Frame -> xuống Tầng Vật lý chuyển thành dòng Bit."
  },
  {
    id: "q1-19",
    chapterId: 1,
    topic: "Đóng gói trên Host, Switch, Router",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 1 · Slide 54-56",
    q: "Khi một gói tin đi từ Máy gửi (Host A) -> qua Bộ chuyển mạch (Link-layer Switch) -> qua Bộ định tuyến (Router) -> tới Máy nhận (Host B), phạm vi tầng cao nhất mà từng thiết bị xử lý trong mô hình 5 tầng là:",
    options: [
      "Host xử lý cả 5 tầng; Switch chỉ xử lý đến Tầng 1 (Physical); Router xử lý đến Tầng 4 (Transport).",
      "Host xử lý cả 5 tầng; Switch xử lý đến Tầng 2 (Link - đọc địa chỉ MAC trong Frame); Router xử lý đến Tầng 3 (Network - đọc địa chỉ IP trong Datagram).",
      "Cả Host, Switch và Router đều mở gói tin lên tới tận Tầng 5 (Application).",
      "Switch xử lý đến Tầng 3 (Network); còn Router chỉ xử lý đến Tầng 2 (Link)."
    ],
    correct: 1,
    explain: "Theo sơ đồ Encapsulation trên slide 55 Chương 1: Hệ thống đầu cuối (Host) cài đặt đủ 5 tầng. Switch tầng liên kết chỉ bóc tách đến Tầng 2 (Physical + Link) để đọc địa chỉ MAC chuyển tiếp Frame. Router bóc tách đến Tầng 3 (Physical + Link + Network) để đọc địa chỉ IP đích, tra bảng định tuyến rồi đóng gói lại vào Frame mới cho chặng kế tiếp."
  },
  {
    id: "q1-20",
    chapterId: 1,
    topic: "Lịch sử phát triển Internet",
    difficulty: "Cơ bản",
    slideRef: "Chương 1 · Slide 57-62",
    q: "Trong lịch sử phát triển của mạng Internet, mạng chuyển mạch gói đầu tiên làm tiền đề cho Internet hiện đại (ra đời năm 1969 với 4 nút đầu tiên) có tên là gì, và bộ giao thức chuẩn TCP/IP chính thức được áp dụng vào mốc thời gian nào?",
    options: [
      "Mạng Ethernet (1950); giao thức TCP/IP áp dụng năm 2000.",
      "Mạng ARPANET (1969 do ARPA thuộc Bộ Quốc phòng Mỹ tài trợ); giao thức TCP/IP của Cerf và Kahn chính thức được triển khai trên ARPANET vào ngày 1/1/1983.",
      "Mạng NSFNET (1995); giao thức HTTP là giao thức đầu tiên năm 1961.",
      "Mạng ALOHAnet (1985); giao thức OSI chính thức thay thế TCP/IP năm 1990."
    ],
    correct: 1,
    explain: "Theo lịch sử Internet ở cuối Chương 1: Năm 1969 mạng ARPANET ra đời (kết nối 4 nút đại học đầu tiên ở Mỹ) dựa trên lý thuyết chuyển mạch gói. Năm 1974 Vint Cerf và Bob Kahn công bố kiến trúc liên mạng, và đến năm 1983 bộ giao thức TCP/IP chính thức trở thành giao thức chuẩn của ARPANET. Đầu thập niên 1990, Tim Berners-Lee phát minh ra World Wide Web (HTML/HTTP)."
  },

  // ===========================================================================
  // CHƯƠNG 2: TẦNG ỨNG DỤNG (20 CÂU: q2-01 .. q2-20)
  // ===========================================================================
  {
    id: "q2-01",
    chapterId: 2,
    topic: "Kiến trúc Ứng dụng Mạng",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 3-7",
    q: "Khi so sánh 3 kiến trúc ứng dụng mạng là Client-Server, Peer-to-Peer (P2P) và Kiến trúc Lai (Hybrid), phát biểu nào sau đây là ĐÚNG?",
    options: [
      "Trong kiến trúc Client-Server, các máy khách (Clients) luôn kết nối và truyền file trực tiếp với nhau mà không cần qua Server.",
      "Trong kiến trúc P2P, hệ thống bắt buộc phải có một máy chủ trung tâm luôn bật với IP tĩnh để lưu toàn bộ dữ liệu.",
      "Trong Client-Server, Server luôn bật (always-on) và có IP tĩnh còn các Client không giao tiếp trực tiếp với nhau; trong P2P các nút (Peers) vừa là client vừa là server giúp hệ thống tự mở rộng (self-scalability); còn kiến trúc Lai (như Skype) dùng Server trung tâm để đăng nhập/tìm địa chỉ rồi kết nối trực tiếp P2P giữa các nút.",
      "Các ứng dụng mạng phải được cài đặt và chạy trực tiếp trên tất cả các Router ở lõi mạng."
    ],
    correct: 2,
    explain: "Ứng dụng mạng chỉ chạy trên các End Systems (không chạy trên Router lõi mạng). Client-Server cần máy chủ always-on có IP cố định; P2P cho phép các máy ngang hàng trực tiếp phục vụ nhau nên có khả năng tự mở rộng (self-scalability); còn kiến trúc Lai (Hybrid như Skype, Instant Messaging) kết hợp Server trung tâm quản lý tài khoản với truyền thông trực tiếp P2P."
  },
  {
    id: "q2-02",
    chapterId: 2,
    topic: "Tiến trình, Socket API & Địa chỉ",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 8-12",
    q: "Để một tiến trình trên máy A có thể gửi thông điệp tới đúng một tiến trình ứng dụng đang chạy trên máy B qua Internet, tiến trình nhận trên máy B phải được định danh duy nhất bởi cặp thông số nào, và giao diện phần mềm nằm giữa Tầng Ứng dụng với Tầng Giao vận được gọi là gì?",
    options: [
      "Định danh bởi (Địa chỉ MAC + Tên miền); giao diện phần mềm là Router.",
      "Định danh bởi (Địa chỉ IP 32-bit của Host + Số hiệu cổng Port Number 16-bit của tiến trình); giao diện lập trình giữa Tầng Ứng dụng và Tầng Giao vận là Socket (Socket API).",
      "Định danh bởi (Số thứ tự Sequence Number + Checksum); giao diện phần mềm là Switch.",
      "Chỉ cần duy nhất Địa chỉ IP 32-bit của máy B vì mỗi máy tính chỉ chạy được một tiến trình mạng."
    ],
    correct: 1,
    explain: "Socket là 'cánh cửa' (API) để tiến trình tầng ứng dụng đẩy thông điệp xuống tầng giao vận và ngược lại. Vì một máy tính (định danh bởi Địa chỉ IP) có thể chạy nhiều ứng dụng mạng đồng thời, nên mỗi tiến trình phải gắn với một số hiệu cổng (Port Number 16-bit) riêng biệt."
  },
  {
    id: "q2-03",
    chapterId: 2,
    topic: "Yêu cầu Dịch vụ Tầng Giao vận",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 13-15",
    q: "Bốn tiêu chí dịch vụ chính mà một ứng dụng mạng có thể yêu cầu từ Tầng Giao vận bao gồm những gì, và dịch vụ Internet hiện tại (TCP/UDP) đáp ứng chúng như thế nào?",
    options: [
      "Độ tin cậy (Data loss), Thông lượng (Throughput), Thời gian/Độ trễ (Timing) và Bảo mật (Security); trong đó TCP cung cấp luồng byte tin cậy, có thứ tự nhưng cả TCP và UDP đều KHÔNG đảm bảo thông lượng tối thiểu hay giới hạn độ trễ cứng.",
      "UDP đảm bảo độ tin cậy 100% và mã hóa tự động, còn TCP chỉ dùng cho truyền âm thanh không tin cậy.",
      "TCP đảm bảo băng thông tối thiểu cố định 100 Mbps cho mọi ứng dụng video thời gian thực.",
      "Cả TCP và UDP đều không thể truyền dữ liệu cho ứng dụng Web và Email."
    ],
    correct: 0,
    explain: "4 tiêu chí dịch vụ tầng giao vận là: Độ mất dữ liệu (Data loss/Reliability), Thông lượng (Throughput), Thời gian/Độ trễ (Timing) và Bảo mật (Security). TCP cung cấp dịch vụ truyền tin cậy (không mất dữ liệu), hướng kết nối, điều khiển luồng & tắc nghẽn; nhưng cả TCP và UDP cơ bản đều không cam kết mức thông lượng tối thiểu hay độ trễ tối đa."
  },
  {
    id: "q2-04",
    chapterId: 2,
    topic: "Ứng dụng dùng TCP vs UDP",
    difficulty: "Vận dụng",
    slideRef: "Chương 2 · Slide 16-17",
    q: "Theo bảng phân loại giao thức trong bài giảng, nhóm các ứng dụng nào sau đây BẮT BUỘC sử dụng giao thức TCP ở tầng giao vận để không bị mất bất kỳ byte dữ liệu nào?",
    options: [
      "Web (HTTP), Truyền tập tin (FTP), Thư điện tử (SMTP), và Truy cập đầu cuối từ xa (Telnet).",
      "Phân giải tên miền (DNS), Thoại Internet (VoIP) và Hội nghị truyền hình thời gian thực.",
      "TFTP (Trivial FTP), SNMP và RIP.",
      "Tất cả các game hành động trực tuyến thời gian thực và phát sóng IPTV."
    ],
    correct: 0,
    explain: "Các ứng dụng đòi hỏi độ tin cậy tuyệt đối (không chấp nhận mất dữ liệu - No loss) như Web (HTTP - port 80), Truyền tập tin (FTP - port 20/21), Email (SMTP - port 25, POP3 - port 110, IMAP - port 143) và Telnet (port 23) đều chạy trên nền TCP. Ngược lại, DNS (port 53), VoIP, streaming thường ưu tiên UDP để tránh độ trễ bắt tay và cơ chế giảm tốc của TCP."
  },
  {
    id: "q2-05",
    chapterId: 2,
    topic: "Web, URL & Đặc điểm HTTP",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 18-20",
    q: "Cho địa chỉ URL: `http://www.someSchool.edu/someDepartment/picture.gif`. Phát biểu nào sau đây nhận diện đúng các thành phần của URL và đặc điểm cốt lõi của giao thức HTTP?",
    options: [
      "`www.someSchool.edu` là đường dẫn file (Path), `/someDepartment/picture.gif` là tên máy chủ (Hostname); HTTP chạy trên UDP cổng 80 và là giao thức có lưu trạng thái (Stateful).",
      "`www.someSchool.edu` là tên máy chủ (Hostname), `/someDepartment/picture.gif` là đường dẫn đối tượng (Path); HTTP sử dụng TCP (mặc định cổng 80) và là giao thức KHÔNG lưu trạng thái (Stateless).",
      "HTTP sử dụng 2 kết nối TCP song song ở cổng 20 và 21 giống hệt như FTP.",
      "HTTP Server luôn tự động lưu giữ lịch sử mọi yêu cầu trước đó của Client trong giao thức HTTP thuần túy."
    ],
    correct: 1,
    explain: "Một địa chỉ URL gồm 2 phần chính: Hostname (`www.someSchool.edu`) và Path (`/someDepartment/picture.gif`). Giao thức HTTP chạy trên nền TCP (port chuẩn 80) và là giao thức Stateless (phi trạng thái) — tức là HTTP Server xử lý từng request hoàn toàn độc lập, không ghi nhớ các request trước đó của Client."
  },
  {
    id: "q2-06",
    chapterId: 2,
    topic: "Non-Persistent vs Persistent HTTP",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 2 · Slide 21-26",
    q: "Một trang Web gồm 1 file HTML cơ sở và tham chiếu tới 10 bức ảnh JPEG nằm trên cùng một Server (tổng cộng 11 đối tượng). Giả sử đã biết địa chỉ IP của Server và bỏ qua thời gian truyền dữ liệu (kích thước file nhỏ). Nếu trình duyệt tải tuần tự từng đối tượng, tổng thời gian phản hồi tính theo RTT của Non-Persistent HTTP (không kết nối song song) và Persistent HTTP (không pipelining) lần lượt là:",
    options: [
      "Non-Persistent tốn 11 RTT; Persistent tốn 11 RTT.",
      "Non-Persistent tốn 22 RTT (mỗi đối tượng mất 2 RTT); Persistent tốn 12 RTT (1 RTT bắt tay TCP ban đầu + 11 RTT cho 11 đối tượng).",
      "Non-Persistent tốn 10 RTT; Persistent tốn 2 RTT.",
      "Non-Persistent tốn 20 RTT; Persistent tốn 22 RTT."
    ],
    correct: 1,
    explain: "Có tổng cộng 1 (file HTML) + 10 (ảnh) = 11 đối tượng (objects). (1) Với Non-Persistent HTTP, mỗi đối tượng phải mở 1 kết nối TCP mới (1 RTT bắt tay TCP + 1 RTT gửi GET & nhận object = 2 RTT/object) => 11 × 2 = 22 RTT. (2) Với Persistent HTTP (keep-alive), chỉ mở 1 kết nối TCP duy nhất lúc đầu (1 RTT), sau đó tải lần lượt 11 đối tượng trên kết nối đó (11 RTT) => Tổng = 1 + 11 = 12 RTT (nếu dùng Persistent có Pipelining gửi đồng thời 10 ảnh thì chỉ tốn 1 + 1 + 1 = 3 RTT)."
  },
  {
    id: "q2-07",
    chapterId: 2,
    topic: "Khuôn dạng bản tin HTTP",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 27-30",
    q: "Trong khuôn dạng chung của bản tin HTTP Request và HTTP Response (định dạng văn bản ASCII), mỗi dòng tiêu đề (Header line) kết thúc bằng chuỗi ký tự nào, và dấu hiệu nào dùng để ngăn cách giữa phần Header Lines với phần Thân dữ liệu (Entity Body)?",
    options: [
      "Mỗi dòng kết thúc bằng dấu chấm phẩy `;` và ngăn cách với phần thân bằng từ khóa `END`.",
      "Mỗi dòng kết thúc bằng cặp ký tự `\\r\\n` (Carriage Return + Line Feed, tức `<cr><lf>`), và kết thúc toàn bộ phần Header bằng một dòng trống chỉ chứa thêm một cặp `\\r\\n` (tạo thành `<cr><lf><cr><lf>`) trước khi vào Entity Body.",
      "Mỗi dòng có độ dài cố định 32 bits nhị phân và không có ký tự xuống dòng.",
      "Kết thúc phần Header bằng chuỗi `CRLF.CRLF` giống như giao thức gửi thư SMTP."
    ],
    correct: 1,
    explain: "Theo sơ đồ khuôn dạng bản tin HTTP (Slide 28 & 30 Chương 2): Mỗi dòng Request/Status line và Header line đều kết thúc bằng 2 ký tự `cr` (`\\r`) và `lf` (`\\n`). Giữa dòng Header cuối cùng và phần Entity Body luôn có một dòng trống `cr lf` (nên cuối phần Header xuất hiện cặp `<cr><lf><cr><lf>`)."
  },
  {
    id: "q2-08",
    chapterId: 2,
    topic: "Mã trạng thái HTTP (Status Codes)",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 31",
    q: "Trong bản tin HTTP Response, ý nghĩa của các mã trạng thái (Status Code) chuẩn `200`, `301`, `400`, `404` và `505` lần lượt là gì?",
    options: [
      "200: Lỗi cú pháp; 301: Không tìm thấy file; 400: Thành công; 404: Đổi URL; 505: Lỗi cáp mạng.",
      "200 OK (Yêu cầu thành công); 301 Moved Permanently (Đối tượng đã chuyển vĩnh viễn sang URL mới ghi ở trường Location); 400 Bad Request (Server không hiểu cú pháp yêu cầu); 404 Not Found (Không tìm thấy văn bản trên Server); 505 HTTP Version Not Supported.",
      "200: Cần mật khẩu; 301: Mở kết nối dữ liệu; 400: Không mở được kết nối; 404: Lỗi ghi đĩa; 505: Thành công.",
      "Tất cả các mã từ 200 đến 505 đều biểu thị Server đã trả về trang HTML thành công."
    ],
    correct: 1,
    explain: "5 mã trạng thái HTTP cốt lõi trong Slide 31 Chương 2: 200 OK (thành công), 301 Moved Permanently (chuyển hướng vĩnh viễn), 400 Bad Request (lỗi cú pháp request chung), 404 Not Found (tài liệu không tồn tại trên server), 505 HTTP Version Not Supported (không hỗ trợ phiên bản HTTP đó). Phương án C là các mã của FTP (331, 125, 425, 452)."
  },
  {
    id: "q2-09",
    chapterId: 2,
    topic: "Web Cache (Proxy Server)",
    difficulty: "Vận dụng",
    slideRef: "Chương 2 · Slide 34-37",
    q: "Khi một tổ chức triển khai Máy chủ bộ đệm Web (Web Cache / Proxy Server) trong mạng nội bộ, phát biểu nào sau đây mô tả ĐÚNG vai trò và lợi ích của Web Cache?",
    options: [
      "Web Cache chỉ đóng vai trò là Client chứ không bao giờ đóng vai trò là Server.",
      "Web Cache vừa đóng vai trò là Server (trả lời HTTP Request của trình duyệt nội bộ) vừa đóng vai trò là Client (gửi HTTP Request tới Origin Server khi Cache Miss); giúp giảm đáng kể thời gian đáp ứng yêu cầu và giảm lưu lượng nghẽn trên đường truyền truy cập Internet của tổ chức.",
      "Web Cache làm tăng gấp đôi lưu lượng trên đường truyền Internet ra bên ngoài của tổ chức.",
      "Web Cache thay thế hoàn toàn chức năng cấp phát địa chỉ IP của DHCP Server."
    ],
    correct: 1,
    explain: "Web Cache (Proxy Server) đóng cả hai vai trò: là Server đối với trình duyệt người dùng và là Client đối với máy chủ gốc (Origin Server). Khi đối tượng có sẵn trong bộ đệm (Cache Hit), Proxy trả về ngay với tốc độ mạng LAN, giúp giảm thời gian chờ và giảm mạnh lưu lượng qua liên kết truy cập (access link) ra Internet."
  },
  {
    id: "q2-10",
    chapterId: 2,
    topic: "Bài tập Wireshark HTTP GET (Bài 2.1 Slide 60)",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 2 · Slide 60 (Bài tập 2.1)",
    q: "Trong Bài tập 2.1 (Slide 60 Chương 2), phần mềm Wireshark bắt được bản tin HTTP GET có dòng đầu `GET /cs453/index.html HTTP/1.1<cr><lf>`, dòng tiếp theo `Host: gaia.cs.umass.edu<cr><lf>` và cuối phần header có `Connection: keep-alive<cr><lf><cr><lf>`. Hỏi địa chỉ URL đầy đủ được yêu cầu là gì, và có thể xác định địa chỉ IP của máy khách (nơi chạy trình duyệt) chỉ từ nội dung văn bản HTTP GET này không?",
    options: [
      "URL là `http://gaia.cs.umass.edu/cs453/index.html`; KHÔNG THỂ xác định được địa chỉ IP của máy chạy trình duyệt chỉ từ bản tin HTTP này vì địa chỉ IP nằm ở tiêu đề gói tin IP của Tầng Mạng (Network Layer).",
      "URL là `http://index.html/cs453`; Địa chỉ IP của máy khách được ghi ngay trong dòng `Keep-Alive: 300`.",
      "URL là `http://gaia.cs.umass.edu`; Địa chỉ IP của máy khách nằm trong trường `User-Agent`.",
      "URL là `/cs453/index.html`; Trình duyệt đang yêu cầu kết nối kiểu Non-Persistent vì có `keep-alive`."
    ],
    correct: 0,
    explain: "Theo đáp án chuẩn Bài tập 2.1 (Slide 60 Chương 2): Ghép `Host: gaia.cs.umass.edu` với đường dẫn `/cs453/index.html` ta được URL đầy đủ `http://gaia.cs.umass.edu/cs453/index.html`. Câu hỏi 4 (câu bẫy kinh điển): Bản tin HTTP thuộc Tầng Ứng dụng nên hoàn toàn KHÔNG chứa địa chỉ IP của máy gửi — muốn biết IP của máy chạy trình duyệt phải xem trường Source IP trong tiêu đề IP Datagram ở Tầng Mạng!"
  },
  {
    id: "q2-11",
    chapterId: 2,
    topic: "Bài tập Wireshark HTTP Response (Bài 2.2 Slide 61)",
    difficulty: "Vận dụng",
    slideRef: "Chương 2 · Slide 61 (Bài tập 2.2)",
    q: "Trong Bài tập 2.2 (Slide 61 Chương 2), bản tin HTTP Response từ Server có các dòng: `HTTP/1.1 200 OK`, `Content-Length: 3874`, `Connection: Keep-Alive`, và ngay sau cặp `<cr><lf><cr><lf>` là nội dung `<!doctype html public...`. Kích thước của tài liệu HTML trả về và 5 byte đầu tiên của phần thân văn bản trả lời lần lượt là:",
    options: [
      "Kích thước 200 bytes; 5 byte đầu tiên là `HTTP/`.",
      "Kích thước 3874 bytes (dựa vào trường Content-Length); 5 byte đầu tiên của văn bản trả lời là 5 ký tự ASCII `<!doc` (ngay sau `<cr><lf><cr><lf>`).",
      "Kích thước 100 bytes; 5 byte đầu tiên là `<html>`.",
      "Kích thước 3874 bits; 5 byte đầu tiên là `200 O`."
    ],
    correct: 1,
    explain: "Theo Bài tập 2.2 (Slide 61 Chương 2): Trường `Content-Length: 3874` cho biết phần thân văn bản trả lời dài 3874 bytes. Phần thân (Entity Body) bắt đầu ngay sau chuỗi kết thúc header `<cr><lf><cr><lf>`, mở đầu bằng `<!doctype...`, nên 5 byte (5 ký tự ASCII) đầu tiên chính là `<!doc`."
  },
  {
    id: "q2-12",
    chapterId: 2,
    topic: "Giao thức FTP: 2 Kết nối song song",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 38-40",
    q: "Điểm khác biệt kiến trúc quan trọng nhất của giao thức truyền tập tin FTP (RFC 959) so với giao thức Web HTTP là gì?",
    options: [
      "FTP chạy trên giao thức UDP không tin cậy, còn HTTP chạy trên TCP.",
      "FTP dùng kênh điều khiển TCP cổng 21 và kết nối dữ liệu riêng. Máy chủ giữ trạng thái phiên. HTTP truyền tiêu đề và nội dung cùng nhau và có ngữ nghĩa phi trạng thái.",
      "FTP dùng cổng 80 cho điều khiển và cổng 25 cho dữ liệu.",
      "Kết nối dữ liệu (cổng 20) của FTP luôn mở cố định suốt phiên, còn kết nối điều khiển (cổng 21) đóng ngay sau mỗi lệnh."
    ],
    correct: 1,
    explain: "FTP duy trì kênh điều khiển khi đăng nhập. Trong chế độ chủ động, cổng nguồn dữ liệu mặc định ở máy chủ là 20. Trong chế độ thụ động, máy chủ thông báo cổng dữ liệu để máy khách kết nối."
  },
  {
    id: "q2-13",
    chapterId: 2,
    topic: "Các lệnh & Mã trạng thái FTP",
    difficulty: "Vận dụng",
    slideRef: "Chương 2 · Slide 41",
    q: "Trong giao thức FTP, tập lệnh ASCII nào dùng để: (1) Lấy danh sách tập tin trong thư mục hiện hành, (2) Tải một tập tin từ Server về Client, (3) Đẩy một tập tin từ Client lên Server; và mã phản hồi `331` của FTP có ý nghĩa gì?",
    options: [
      "(1) `GET`, (2) `PULL`, (3) `PUSH`; Mã 331 nghĩa là không tìm thấy file.",
      "(1) `LIST`, (2) `RETR filename`, (3) `STOR filename`; Mã 331 có nghĩa là `Username OK, password required` (Tên đăng nhập hợp lệ, yêu cầu nhập mật khẩu).",
      "(1) `DIR`, (2) `DOWN`, (3) `UP`; Mã 331 nghĩa là lỗi ghi tập tin trên đĩa.",
      "(1) `USER`, (2) `PASS`, (3) `QUIT`; Mã 331 nghĩa là kết nối dữ liệu đã mở."
    ],
    correct: 1,
    explain: "Theo Slide 41 Chương 2: Lệnh FTP gồm `USER username`, `PASS password`, `LIST` (trả danh sách file qua kết nối dữ liệu port 20), `RETR filename` (Retrieve - tải file về), `STOR filename` (Store - lưu/upload file lên server). Các mã trạng thái FTP cần nhớ: `331` (Username OK, password required), `125` (Data connection already open), `425` (Can't open data connection), `452` (Error writing file)."
  },
  {
    id: "q2-14",
    chapterId: 2,
    topic: "Thư điện tử & Giao thức SMTP",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 42-46",
    q: "Hệ thống thư điện tử (Email) trên Internet gồm 3 thành phần chính là User Agent (UA), Mail Server và giao thức SMTP. Phát biểu nào sau đây là ĐÚNG về giao thức SMTP (RFC 2821)?",
    options: [
      "SMTP sử dụng giao thức UDP ở cổng 25 để đẩy thư đi nhanh nhất.",
      "SMTP sử dụng giao thức TCP ở cổng chuẩn 25, yêu cầu phần thân và tiêu đề thư đều phải mã hóa ở dạng văn bản ASCII 7-bit, và dùng chuỗi `CRLF.CRLF` (một dòng chỉ có dấu chấm đơn `.`) để báo hiệu kết thúc nội dung bức thư.",
      "SMTP dùng cổng TCP 110 và cho phép truyền trực tiếp file nhị phân không cần mã hóa sang ASCII 7-bit.",
      "Khi Mail Server của người nhận bị tắt tạm thời, thư sẽ bị hủy ngay lập tức ở máy người gửi mà không được xếp vào hàng đợi (Message Queue)."
    ],
    correct: 1,
    explain: "Theo Slide 44-46 Chương 2: SMTP chạy trên TCP port 25 để truyền thư tin cậy từ UA người gửi -> Mail Server người gửi -> Mail Server người nhận. Nếu chưa gửi được ngay, thư nằm chờ trong hàng đợi (Message Queue) của Mail Server để thử lại sau. SMTP bắt buộc thông điệp ở dạng ASCII 7-bit và kết thúc thư bằng `CRLF.CRLF`."
  },
  {
    id: "q2-15",
    chapterId: 2,
    topic: "So sánh SMTP với HTTP",
    difficulty: "Vận dụng",
    slideRef: "Chương 2 · Slide 47",
    q: "Khi so sánh giao thức gửi thư điện tử SMTP với giao thức Web HTTP (Slide 47 Chương 2), nhận định nào sau đây là CHÍNH XÁC?",
    options: [
      "HTTP là giao thức ĐẨY (Push protocol), còn SMTP là giao thức KÉO (Pull protocol).",
      "HTTP chủ yếu là giao thức KÉO (Pull - client kéo thông tin từ server), mỗi đối tượng được đóng gói trong một bản tin trả lời riêng biệt; còn SMTP chủ yếu là giao thức ĐẨY (Push - đẩy thư tới mail server), đóng gói nhiều đối tượng (văn bản + tệp đính kèm) vào chung một bản tin đa phần (multipart message) và cả hai đều dùng kết nối Persistent.",
      "SMTP dùng kết nối Non-Persistent cho từng dòng chữ, còn HTTP bắt buộc mã hóa mọi ảnh sang ASCII 7-bit.",
      "Cả HTTP và SMTP đều dùng chuỗi `CRLF.CRLF` để kết thúc bản tin."
    ],
    correct: 1,
    explain: "Theo bảng so sánh Slide 47 Chương 2: Điểm giống nhau là cả HTTP và SMTP đều dùng tương tác lệnh/trả lời dạng ASCII và đều hỗ trợ kết nối Persistent. Điểm khác nhau: (1) HTTP là Pull protocol, SMTP là Push protocol; (2) SMTP bắt buộc mã hóa ASCII 7-bit và kết thúc bằng `CRLF.CRLF`; (3) HTTP đặt mỗi object trong 1 response message riêng, còn SMTP gộp tất cả objects của bức thư vào chung 1 message."
  },
  {
    id: "q2-16",
    chapterId: 2,
    topic: "Giao thức nhận thư: POP3, IMAP, HTTP",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 2 · Slide 48-50",
    q: "Tại sao ở bước cuối cùng khi người nhận (Bob) muốn đọc thư trong hộp thư trên Mail Server của mình, phần mềm đọc thư (User Agent) của Bob KHÔNG sử dụng giao thức SMTP mà phải dùng POP3 (cổng 110), IMAP hoặc HTTP (Webmail)?",
    options: [
      "Vì SMTP không hỗ trợ truyền văn bản tiếng Anh giữa hai máy tính.",
      "Vì lấy thư về đọc là một thao tác KÉO (Pull action) do Bob chủ động thực hiện khi mở máy, trong khi SMTP là giao thức ĐẨY (Push protocol) đòi hỏi máy nhận phải luôn bật như một Mail Server; ngoài ra IMAP vượt trội hơn POP3 (chế độ tải-và-xóa) ở chỗ IMAP cho phép tạo và đồng bộ cấu trúc thư mục lưu trữ thư ngay trên Server.",
      "Vì POP3 dùng giao thức UDP không kết nối nên nhanh hơn SMTP.",
      "Vì POP3 giữ toàn bộ thư mục trên Server còn IMAP luôn xóa sạch thư trên Server ngay khi tải về."
    ],
    correct: 1,
    explain: "Theo Slide 49-50 Chương 2: SMTP là giao thức ĐẨY (Push), không thể dùng để máy cá nhân của Bob chủ động KÉO (Pull) thư từ Mail Server về. Do đó Bob phải dùng giao thức truy cập thư: (1) POP3 (TCP port 110, gồm 3 pha: Authorization -> Transaction -> Update, thường tải về và không hỗ trợ quản lý thư mục trên server); (2) IMAP (lưu và quản lý thư theo thư mục ngay trên server, đồng bộ trên nhiều thiết bị); hoặc (3) HTTP (Webmail như Gmail, Yahoo)."
  },
  {
    id: "q2-17",
    chapterId: 2,
    topic: "Dịch vụ & Kiến trúc phân cấp DNS",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 51-55",
    q: "Tại sao hệ thống tên miền DNS (Domain Name System - thường hoạt động trên UDP cổng 53) lại được thiết kế dưới dạng cơ sở dữ liệu phân tán, phân cấp thay vì sử dụng một máy chủ DNS tập trung duy nhất cho toàn thế giới?",
    options: [
      "Vì một máy chủ DNS tập trung sẽ mắc phải điểm lỗi đơn (Single point of failure), quá tải lưu lượng truy vấn khổng lồ, khoảng cách xa tới người dùng gây trễ lớn, và không thể bảo trì/cập nhật tập trung cho hàng tỷ host.",
      "Vì giao thức UDP cổng 53 chỉ cho phép lưu tối đa 10 tên miền trên một máy chủ.",
      "Vì DNS tập trung không thể phân giải được địa chỉ IPv4 32-bit.",
      "Thực tế DNS trên Internet hiện nay chỉ dùng duy nhất 1 máy chủ đặt tại Mỹ."
    ],
    correct: 0,
    explain: "Theo Slide 53 Chương 2, thiết kế DNS tập trung hoàn toàn thất bại vì 4 lý do: (1) Điểm lỗi đơn (Single point of failure - sập server là sập toàn bộ Internet), (2) Khối lượng lưu lượng quá lớn (Traffic volume), (3) Cơ sở dữ liệu ở quá xa người dùng toàn cầu (Distant centralized database), và (4) Khó khăn trong bảo trì/cập nhật (Maintenance). Do đó DNS được phân cấp thành 3 tầng: Root -> TLD -> Authoritative."
  },
  {
    id: "q2-18",
    chapterId: 2,
    topic: "3 Tầng máy chủ DNS: Root, TLD, Authoritative",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 54-56",
    q: "Trong kiến trúc phân cấp 3 tầng của DNS (Root DNS Servers -> Top-Level Domain TLD Servers -> Authoritative DNS Servers), khi cần phân giải tên miền `www.amazon.com`, vai trò của từng cấp máy chủ là gì?",
    options: [
      "Root DNS trả về ngay địa chỉ IP của `www.amazon.com` mà không cần hỏi TLD hay Authoritative.",
      "Root DNS chỉ dẫn tới TLD Server quản lý đuôi `.com`; TLD Server `.com` chỉ dẫn tới Authoritative DNS Server của `amazon.com`; và Authoritative DNS Server của `amazon.com` trả về địa chỉ IP chính thức của host `www.amazon.com`.",
      "Authoritative DNS được hỏi đầu tiên, sau đó mới hỏi TLD và cuối cùng hỏi Root DNS.",
      "Local DNS Server của ISP chính là Root DNS Server duy nhất của quốc gia đó."
    ],
    correct: 1,
    explain: "Theo sơ đồ phân cấp DNS (Slide 54-55 Chương 2): Root DNS quản lý thông tin các TLD; TLD DNS quản lý các tên miền cấp cao nhất (như `.com`, `.org`, `.edu` và mã quốc gia `.vn`, `.uk`, `.jp`); còn Authoritative DNS Server là máy chủ có thẩm quyền của từng tổ chức (do tổ chức tự quản lý hoặc thuê), lưu bản ghi ánh xạ chính thức giữa hostname của tổ chức và địa chỉ IP."
  },
  {
    id: "q2-19",
    chapterId: 2,
    topic: "Truy vấn DNS Tuần tự vs Đệ quy",
    difficulty: "Vận dụng",
    slideRef: "Chương 2 · Slide 57-58",
    q: "Khi máy trạm `cis.poly.edu` muốn tìm địa chỉ IP của `gaia.cs.umass.edu` thông qua Local DNS Server `dns.poly.edu` (giả sử bộ đệm rỗng), sự khác nhau giữa Truy vấn tuần tự (Iterative query) và Truy vấn đệ quy (Recursive query) là gì?",
    options: [
      "Trong truy vấn tuần tự, Root DNS tự mình đi hỏi TLD và Authoritative rồi trả kết quả cuối cùng về cho Local DNS.",
      "Trong truy vấn tuần tự (Iterative), máy chủ DNS được hỏi sẽ trả lời trực tiếp cho Local DNS tên/địa chỉ của máy chủ cấp tiếp theo cần liên hệ ('Tôi không biết, nhưng hãy đi hỏi máy chủ này') nên Local DNS lần lượt hỏi Root -> TLD -> Authoritative (gồm 8 bước bản tin); còn trong truy vấn đệ quy (Recursive), máy chủ được hỏi phải gánh trách nhiệm đi hỏi tiếp cấp sau giúp.",
      "Truy vấn đệ quy luôn được bật mặc định trên tất cả các Root DNS Servers để giảm tải cho Local DNS.",
      "Truy vấn tuần tự chỉ tốn 2 bản tin DNS, còn truy vấn đệ quy tốn 16 bản tin DNS."
    ],
    correct: 1,
    explain: "Trong ví dụ truy vấn lặp, resolver lần lượt hỏi máy chủ gốc, máy chủ TLD rồi máy chủ có thẩm quyền. Với yêu cầu đệ quy, máy khách giao cho resolver việc tìm kết quả cuối cùng hoặc trả lỗi."
  },
  {
    id: "q2-20",
    chapterId: 2,
    topic: "Bộ nhớ đệm DNS (DNS Caching)",
    difficulty: "Cơ bản",
    slideRef: "Chương 2 · Slide 59",
    q: "Trong hệ thống DNS, cơ chế lưu trữ bộ nhớ đệm (DNS Caching) tại các Local DNS Server hoạt động như thế nào?",
    options: [
      "Local DNS không bao giờ được phép lưu đệm địa chỉ IP của các máy chủ TLD mà bắt buộc phải hỏi Root DNS trong mọi truy vấn.",
      "Resolver lưu các bản ghi có thể dùng lại theo TTL tương ứng. Khi bản ghi còn hiệu lực, nó có thể trả lời ngay hoặc bỏ qua một số bước truy vấn.",
      "Bản ghi trong DNS Cache tồn tại vĩnh viễn không bao giờ hết hạn ngay cả khi máy chủ đích đổi địa chỉ IP.",
      "DNS Caching chỉ lưu trữ nội dung các trang HTML và hình ảnh JPEG thay cho Web Proxy."
    ],
    correct: 1,
    explain: "TTL quy định thời gian bản ghi còn hiệu lực trong bộ đệm. Khi hết hạn, resolver thường phải truy vấn lại. Lưu các chỉ dẫn tới TLD và máy chủ có thẩm quyền cũng giúp giảm số lần hỏi máy chủ gốc."
  },

  // ===========================================================================
  // CHƯƠNG 3: TẦNG GIAO VẬN (20 CÂU: q3-01 .. q3-20)
  // ===========================================================================
  {
    id: "q3-01",
    chapterId: 3,
    topic: "Dồn kênh & Phân kênh (Mux / Demux)",
    difficulty: "Cơ bản",
    slideRef: "Chương 3 · Slide 2-7",
    q: "Trong Tầng Giao vận, hai quá trình Dồn kênh (Multiplexing) và Phân kênh (Demultiplexing) được định nghĩa như thế nào?",
    options: [
      "Dồn kênh là chia một gói tin lớn thành nhiều mảnh nhỏ tại Router; Phân kênh là ghép các mảnh đó lại ở Switch.",
      "Dồn kênh (tại nút gửi) là thu thập dữ liệu từ nhiều Socket của các tiến trình khác nhau, đóng gói kèm tiêu đề tầng giao vận (chứa số hiệu cổng) để chuyển xuống tầng mạng; Phân kênh (tại nút nhận) là dựa vào thông tin trong tiêu đề Segment để chuyển dữ liệu lên đúng Socket của tiến trình nhận.",
      "Dồn kênh thực hiện tại nút nhận còn Phân kênh thực hiện tại nút gửi.",
      "Dồn kênh và Phân kênh chỉ dựa vào địa chỉ vật lý MAC 48-bit mà không cần số hiệu cổng Port."
    ],
    correct: 1,
    explain: "Theo Slide 5-7 Chương 3: Tầng Giao vận mở rộng dịch vụ truyền Host-to-Host của Tầng Mạng thành truyền Process-to-Process nhờ Multiplexing (gom dữ liệu từ nhiều Socket tại máy gửi, gắn header chứa Source Port & Dest Port rồi đẩy xuống tầng mạng) và Demultiplexing (đọc header của Segment tại máy nhận để giao dữ liệu cho đúng Socket)."
  },
  {
    id: "q3-02",
    chapterId: 3,
    topic: "3 Dải địa chỉ Cổng (Port Ranges)",
    difficulty: "Cơ bản",
    slideRef: "Chương 3 · Slide 8",
    q: "Số hiệu cổng (Port Number) trong tiêu đề tầng giao vận có độ dài 16 bits (từ 0 đến 65535) và được chia thành 3 phân vùng nào theo quy chuẩn?",
    options: [
      "0 – 255 (Well-known); 256 – 1023 (Registered); 1024 – 65535 (Dynamic).",
      "0 – 1023 (Well-known ports - cổng chuẩn cho các dịch vụ phổ biến); 1024 – 49151 (Registered ports - cổng đăng ký); 49152 – 65535 (Dynamic / Private ports - cổng động cấp phát tự động cho tiến trình Client).",
      "0 – 4095 (Well-known); 4096 – 32767 (Registered); 32768 – 65535 (Dynamic).",
      "Tất cả 65536 cổng đều được cấp phát ngẫu nhiên không phân biệt Client hay Server."
    ],
    correct: 1,
    explain: "Theo Slide 8 Chương 3, không gian cổng 16-bit (0..65535) gồm 3 dải: (1) `0 – 1023`: Well-known ports (cổng chuẩn cố định cho các Server dịch vụ chuẩn như HTTP 80, FTP 20/21, Telnet 23, SMTP 25, DNS 53...); (2) `1024 – 49151`: Registered ports; (3) `49152 – 65535`: Dynamic/Private ports (thường được HĐH cấp tự động làm Source Port cho các tiến trình Client)."
  },
  {
    id: "q3-03",
    chapterId: 3,
    topic: "Bảng Cổng chuẩn (Well-Known Ports)",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 9",
    q: "Theo bảng các số hiệu cổng chuẩn (Well-known ports) ở Slide 9 Chương 3, tổ hợp ghép nối giữa Dịch vụ và Số hiệu cổng nào sau đây là ĐÚNG HOÀN TOÀN?",
    options: [
      "FTP: 20/21, Telnet: 23, SMTP: 25, DNS: 53, TFTP: 69, HTTP: 80, POP3: 110, SNMP: 161, HTTPS: 443.",
      "FTP: 25, Telnet: 80, SMTP: 21, DNS: 110, TFTP: 53, HTTP: 23, POP3: 161, SNMP: 69.",
      "FTP: 80, Telnet: 53, SMTP: 110, DNS: 25, HTTP: 443, POP3: 23.",
      "Tất cả các giao thức tầng ứng dụng đều dùng chung cổng 8080."
    ],
    correct: 0,
    explain: "Bảng cổng chuẩn ở Slide 9 Chương 3 (rất hay dùng để giải Bài tập giải mã gói UDP trang 22): FTP (20 dữ liệu, 21 điều khiển), SSH (22), Telnet (23), SMTP (25), DNS (53), TFTP (69), HTTP (80), POP3 (110), SNMP (161), HTTPS (443)."
  },
  {
    id: "q3-04",
    chapterId: 3,
    topic: "Phân kênh UDP (2-tuple) vs TCP (4-tuple)",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 3 · Slide 10-15 & 67 (Bài tập Telnet)",
    q: "Hai máy trạm khác nhau Client A (IP_A) và Client B (IP_B) đồng thời khởi tạo phiên kết nối Telnet (TCP cổng chuẩn 23) tới cùng một Server S (IP_S). Hỏi cổng nguồn (Source Port) của hai segment gửi từ A tới S và từ B tới S có thể trùng nhau được không, và tại sao?",
    options: [
      "Không thể trùng nhau vì Server S chỉ nhìn vào trường Source Port để phân biệt các Client.",
      "HOÀN TOÀN CÓ THỂ trùng nhau! Vì Phân kênh hướng kết nối (TCP) định danh mỗi Socket kết nối bằng bộ 4 thông số (Source IP, Source Port, Dest IP, Dest Port); do IP_A ≠ IP_B nên dù Source Port ngẫu nhiên trùng nhau, Server S vẫn phân kênh chính xác vào 2 Socket riêng biệt.",
      "Có thể trùng nhau ngay cả khi A và B là hai tiến trình chạy trên CÙNG một máy tính có cùng một địa chỉ IP.",
      "Không thể trùng nhau vì Telnet dùng giao thức UDP chỉ phân kênh theo bộ 2 thông số."
    ],
    correct: 1,
    explain: "Theo Slide 12-15 và Bài tập cuối chương (Slide 67 Chương 3): UDP phân kênh dựa vào bộ 2 thông số `(Dest IP, Dest Port)`, còn TCP phân kênh dựa vào bộ 4 thông số `(Source IP, Source Port, Dest IP, Dest Port)`. Khi A và B là 2 Host khác nhau (`IP_A ≠ IP_B`), 2 bộ 4-tuple đã khác nhau ở `Source IP` nên `Source Port` trùng nhau vẫn hoàn toàn hợp lệ. (Ngược lại, nếu A và B cùng chạy trên 1 Host `IP_A = IP_B` thì Source Port bắt buộc phải khác nhau)."
  },
  {
    id: "q3-05",
    chapterId: 3,
    topic: "Cấu trúc gói tin UDP (RFC 768)",
    difficulty: "Cơ bản",
    slideRef: "Chương 3 · Slide 16-18",
    q: "Tiêu đề của một gói tin UDP Segment (UDP Header) có kích thước cố định là bao nhiêu bytes, gồm những trường nào, và nếu phần dữ liệu tầng ứng dụng (Data) dài 20 bytes thì trường `Length` trong UDP Header sẽ mang giá trị bao nhiêu?",
    options: [
      "UDP Header dài 20 bytes gồm 8 trường; trường Length = 20.",
      "UDP Header dài cố định 8 bytes (gồm 4 trường × 16-bit: Source Port, Dest Port, Length, Checksum); trường Length chỉ tổng độ dài cả gói UDP (Header + Data) nên Length = 8 + 20 = 28 bytes.",
      "UDP Header dài 8 bytes; nhưng trường Length chỉ tính phần Data nên Length = 20 bytes.",
      "UDP Header dài 16 bytes; trường Length tính theo đơn vị bits nên Length = 224 bits."
    ],
    correct: 1,
    explain: "Theo Slide 18 Chương 3: UDP Header có kích thước cố định 8 bytes (64 bits), chia làm 4 trường 16-bit (2 bytes/trường): `Source Port #`, `Dest Port #`, `Length`, và `Checksum`. Trường `Length` biểu diễn tổng chiều dài toàn bộ gói UDP Segment (bao gồm cả 8 bytes Header + phần Data) tính theo đơn vị Bytes => Length = 8 + 20 = 28."
  },
  {
    id: "q3-06",
    chapterId: 3,
    topic: "Thuật toán Internet Checksum (Bài 1 Slide 21)",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 19-21 (Bài tập 1)",
    q: "Theo Bài tập 1 (Slide 21 Chương 3), cho hai từ nhị phân 16-bit cần truyền là `W1 = 1110 1011 0001 1100` và `W2 = 1010 0111 0110 0111`. Áp dụng thuật toán cộng bù 1 có nhớ quay vòng (wrap-around carry), giá trị Internet Checksum 16-bit của hai từ này là:",
    options: [
      "`1001 0010 1000 0100`",
      "`0110 1101 0111 1011`",
      "`0110 1101 0111 1100`",
      "`1001 0010 1000 0011`"
    ],
    correct: 1,
    explain: "Giải Bài 1 (Slide 21 Chương 3): Cộng nhị phân W1 + W2 = `1110 1011 0001 1100` + `1010 0111 0110 0111` = `(1) 1001 0010 1000 0011` (tràn bit nhớ 1 ở đầu). Cộng quay vòng bit nhớ 1 vào bit cuối cùng (LSB): `1001 0010 1000 0011` + `1` = `1001 0010 1000 0100` (đây là Sum). Lấy Bù 1 (đảo tất cả các bit 0<->1) ta được Checksum = `0110 1101 0111 1011`."
  },
  {
    id: "q3-07",
    chapterId: 3,
    topic: "Tính chất phát hiện lỗi của Checksum (Bài 2 & 3 Slide 21)",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 3 · Slide 21 (Bài tập 2 & 3)",
    q: "Khi bên nhận kiểm tra gói tin UDP bằng cách cộng tất cả các từ 16-bit của gói tin cùng với trường Checksum (có cộng nhớ quay vòng), điều kiện nào cho biết gói tin không phát hiện lỗi, và khẳng định nào sau đây là ĐÚNG về khả năng phát hiện lỗi 1-bit / 2-bit của Internet Checksum?",
    options: [
      "Tổng bằng toàn bit 0 (`0000 0000 0000 0000`) là không lỗi; Checksum phát hiện được 100% mọi lỗi 1-bit và mọi lỗi 2-bit.",
      "Tổng thu được gồm toàn bit 1 (`1111 1111 1111 1111` hay `FFFF` ở hệ Hexa) là không phát hiện lỗi; với lỗi sai 1-bit thì Checksum LUÔN phát hiện được 100%, nhưng với lỗi sai từ 2-bit trở lên thì CÓ THỂ không phát hiện được (ví dụ cùng một vị trí cột bit ở hai từ bị đảo ngược chiều nhau 0->1 và 1->0 làm tổng không đổi).",
      "Nếu tổng tại bên nhận xuất hiện ít nhất một bit 1 thì gói tin chắc chắn bị lỗi.",
      "Internet Checksum có khả năng tự động sửa được lỗi bit mà không cần truyền lại."
    ],
    correct: 1,
    explain: "Theo Bài tập 2 & 3 (Slide 21 Chương 3): Tại bên nhận, `Sum + Checksum` phải bằng `1111 1111 1111 1111` (`0xFFFF`). Nếu có bất kỳ bit `0` nào trong kết quả thì chắc chắn có lỗi. Lỗi 1-bit luôn làm tổng lệch đi ±2^k nên không bao giờ lọt qua được. Tuy nhiên nếu có 2 bit bị lỗi ở cùng cột trọng số của 2 từ khác nhau theo hướng ngược nhau (một từ +2^k, từ kia -2^k), tổng bù 1 không thay đổi nên lỗi 2-bit đó sẽ không bị phát hiện!"
  },
  {
    id: "q3-08",
    chapterId: 3,
    topic: "Tính & Kiểm tra Checksum Hexa (Bài 4 & 5 Slide 21-22)",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 21-22 (Bài tập 4 & 5)",
    q: "Thực hiện hai yêu cầu trong Bài tập 4 & 5 (Slide 21-22 Chương 3): (a) Tìm giá trị Checksum dạng Hexa của hai từ 16-bit `5E8C` và `9D7A`; (b) Bên nhận nhận được 3 từ 16-bit (đã gồm Checksum) là `253A`, `17B4`, `C321` thì gói tin đó có bị lỗi không?",
    options: [
      "(a) Checksum = `F0C6`; (b) Gói tin không bị lỗi vì tổng bằng `FFFF`.",
      "(a) Checksum = `0F39` (vì `5E8C + 9D7A = F0C6`, lấy bù 1 là `FFFF - F0C6 = 0F39`); (b) Gói tin ĐÃ BỊ LỖI vì tổng có nhớ quay vòng của 3 từ `253A + 17B4 + C321` bằng `0010` ≠ `FFFF`.",
      "(a) Checksum = `0F38`; (b) Gói tin không bị lỗi.",
      "(a) Checksum = `1F39`; (b) Gói tin bị lỗi vì tổng bằng `000F`."
    ],
    correct: 1,
    explain: "Giải Bài 4: `5E8C + 9D7A = F0C6` (không tràn nhớ qua 16-bit). Lấy Bù 1: `FFFF - F0C6 = 0F39`. Giải Bài 5: `253A + 17B4 = 3CEE`. Cộng tiếp `3CEE + C321 = (1)000F` (có bit nhớ tràn = 1). Cộng quay vòng bit nhớ 1 vào cuối: `000F + 1 = 0010`. Vì `0010 ≠ FFFF` (nhiều bit 0) nên kết luận gói tin ĐÃ BỊ LỖI!"
  },
  {
    id: "q3-09",
    chapterId: 3,
    topic: "Đóng gói & Giải mã gói tin UDP (Bài 6 & 7 Slide 22)",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 22-23 (Bài tập 6 & 7)",
    q: "Trong Bài tập 7 (Slide 22 Chương 3), bên nhận nhận được gói tin UDP gồm 3 dòng 32-bit, trong đó dòng 1 là `1110 0001 0000 0000 0000 0000 0001 1001` và 16 bit đầu của dòng 2 là `0000 0000 0000 1100`. Hãy xác định: Cổng nguồn (Source Port), Cổng đích (Dest Port), Dịch vụ tầng ứng dụng tương ứng, và Kích thước phần dữ liệu (Data) của gói tin?",
    options: [
      "Source Port = 57600, Dest Port = 25 (Dịch vụ thư điện tử SMTP); Trường Length = 12 bytes nên kích thước phần Data = 12 - 8 = 4 bytes.",
      "Source Port = 46900, Dest Port = 80 (Dịch vụ Web HTTP); Kích thước phần Data = 12 bytes.",
      "Source Port = 25, Dest Port = 57600 (Dịch vụ Telnet); Kích thước phần Data = 20 bytes.",
      "Source Port = 57600, Dest Port = 53 (Dịch vụ DNS); Kích thước phần Data = 8 bytes."
    ],
    correct: 0,
    explain: "Giải Bài tập 7a, 7b (Slide 22 Chương 3): (1) 16 bit đầu dòng 1 là Source Port = `1110 0001 0000 0000` (Hex `E100`) = 32768 + 16384 + 8192 + 256 = 57600. (2) 16 bit sau dòng 1 là Dest Port = `0000 0000 0001 1001` = 16 + 8 + 1 = 25 -> Cổng 25 là dịch vụ gửi thư SMTP! (3) 16 bit đầu dòng 2 là trường Length = `0000 0000 0000 1100` = 12 bytes (tổng gói UDP). Vì UDP Header chiếm 8 bytes nên kích thước phần Data = 12 - 8 = 4 bytes."
  },
  {
    id: "q3-10",
    chapterId: 3,
    topic: "Truyền dữ liệu tin cậy (rdt1.0 -> rdt3.0)",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 24-34",
    q: "Trong quá trình xây dựng giao thức truyền dữ liệu tin cậy từ `rdt1.0` đến `rdt3.0`, vai trò chính xác của từng cơ chế được bổ sung ở các phiên bản là gì?",
    options: [
      "rdt2.0 thêm Timer để chống mất gói; rdt3.0 mới bắt đầu dùng Checksum.",
      "rdt2.0 dùng Checksum + ACK/NAK để xử lý lỗi bit trên kênh truyền; rdt2.1 thêm Số thứ tự gói (Sequence Number 0 và 1) để xử lý trường hợp chính gói ACK/NAK bị lỗi bit gây trùng lặp gói; rdt2.2 bỏ NAK bằng cách dùng Duplicate ACK; và rdt3.0 bổ sung Bộ đếm thời gian chờ (Countdown Timer / Timeout) để xử lý mất gói tin.",
      "rdt2.2 dùng 32 bit Sequence Number và cho phép gửi Pipeline 100 gói cùng lúc.",
      "rdt3.0 không cần dùng Sequence Number vì đã có Timer."
    ],
    correct: 1,
    explain: "Theo chuỗi tiến hóa rdt (Slide 26-34 Chương 3): `rdt1.0` (kênh hoàn hảo); `rdt2.0` (kênh có lỗi bit -> dùng Checksum + ACK/NAK, nhưng bị lỗi nếu ACK/NAK hỏng); `rdt2.1` (thêm Sequence Number 0/1 để bên nhận phát hiện gói truyền lại bị trùng khi ACK/NAK hỏng); `rdt2.2` (NAK-free: gửi ACK lặp cho gói nhận đúng gần nhất thay cho NAK); `rdt3.0` (kênh có cả lỗi bit và mất gói -> thêm Countdown Timer ở bên gửi để Timeout truyền lại)."
  },
  {
    id: "q3-11",
    chapterId: 3,
    topic: "Hiệu suất Stop-and-Wait vs Pipeline",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 35-38",
    q: "Một gói tin kích thước L = 1.000 bytes (8.000 bits) được truyền trên liên kết tốc độ R = 1 Gbps (10^9 bps) có thời gian khứ hồi RTT = 30 ms. Hiệu suất sử dụng đường truyền của bên gửi `U_sender = (L/R) / (RTT + L/R)` theo cơ chế Stop-and-Wait (`rdt3.0`) là bao nhiêu, và nếu dùng Pipeline gửi liên tiếp N = 3 gói chưa cần đợi ACK thì hiệu suất tăng lên như thế nào?",
    options: [
      "Stop-and-Wait có U_sender ≈ 99%; Pipeline tăng lên 100%.",
      "Với Stop-and-Wait: d_trans = L/R = 0,008 ms => U_sender = 0,008 / 30,008 ≈ 0,00027 (chỉ đạt 0,027% dung lượng đường truyền!); khi dùng Pipeline với N = 3 gói, hiệu suất U_sender = (3 × L/R) / (RTT + L/R) tăng lên gấp 3 lần (≈ 0,0008 hay 0,08%).",
      "Với Stop-and-Wait: d_trans = 8 ms => U_sender = 8 / 38 ≈ 21%.",
      "Pipeline làm giảm hiệu suất U_sender đi N lần so với Stop-and-Wait."
    ],
    correct: 1,
    explain: "Theo ví dụ kinh điển ở Slide 36-38 Chương 3: Thời gian đẩy gói 8.000 bits lên liên kết 10^9 bps là `d_trans = L / R = 8.000 / 10^9 = 8 μs = 0,008 ms`. Nhưng bên gửi phải chờ `RTT + L/R = 30,008 ms` mới gửi được gói tiếp theo, nên `U_sender = 0,008 / 30,008 ≈ 0,00027` (99,973% thời gian đường truyền bị bỏ phí!). Kỹ thuật Pipeline cho phép gửi N gói in-flight nên nâng hiệu suất lên gấp N lần: `U_sender = (N × L/R) / (RTT + L/R)`."
  },
  {
    id: "q3-12",
    chapterId: 3,
    topic: "Go-Back-N (GBN) vs Selective Repeat (SR)",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 3 · Slide 39-43",
    q: "Giả sử bên gửi truyền liên tiếp các gói 0, 1, 2, 3, 4, 5 với kích thước cửa sổ N = 4. Gói số 2 bị mất trên đường truyền, trong khi các gói 3, 4, 5 vẫn tới đích nguyên vẹn. Hãy so sánh cách xử lý của bên nhận và bên gửi trong hai giao thức Go-Back-N (GBN) và Selective Repeat (SR)?",
    options: [
      "Trong GBN, bên nhận lưu các gói 3, 4, 5 vào bộ đệm và gửi ACK3, ACK4, ACK5; còn trong SR bên nhận hủy bỏ ngay các gói 3, 4, 5.",
      "Trong GBN: bên nhận HỦY BỎ ngay các gói đến sai thứ tự (3, 4, 5) mà không lưu đệm, liên tục gửi lại ACK tích lũy `ACK1`, và khi Timeout(2) bên gửi phải truyền lại toàn bộ từ gói 2, 3, 4, 5. Trong SR: bên nhận LƯU ĐỆM (buffer) các gói 3, 4, 5 và gửi ACK riêng lẻ `ACK3, ACK4, ACK5`, khi Timeout(2) bên gửi chỉ truyền lại duy nhất gói 2.",
      "Cả GBN và SR đều chỉ truyền lại duy nhất gói số 2 khi hết thời gian chờ Timeout.",
      "Cả GBN và SR đều hủy bỏ tất cả các gói đến sai thứ tự để tiết kiệm bộ nhớ."
    ],
    correct: 1,
    explain: "Điểm phân biệt cốt lõi giữa GBN và SR (Slide 39-43 Chương 3): (1) Go-Back-N dùng ACK tích lũy (Cumulative ACK) và bên nhận không có bộ đệm cho gói sai thứ tự -> thiếu gói 2 thì hủy sạch gói 3, 4, 5 và gửi lại ACK1; khi Timeout(2) bên gửi quay lui truyền lại cả chuỗi 2, 3, 4, 5. (2) Selective Repeat dùng ACK riêng lẻ (Individual ACK) và lưu đệm các gói 3, 4, 5 -> chỉ truyền lại đúng gói 2 bị mất."
  },
  {
    id: "q3-13",
    chapterId: 3,
    topic: "Đặc điểm TCP & Cấu trúc TCP Header",
    difficulty: "Cơ bản",
    slideRef: "Chương 3 · Slide 44-47",
    q: "Giao thức TCP có những đặc điểm cơ bản nào và kích thước phần tiêu đề chuẩn của một TCP Segment (khi không có trường Options) là bao nhiêu bytes?",
    options: [
      "TCP là giao thức quảng bá (broadcast), không hướng kết nối, kích thước tiêu đề cố định là 8 bytes.",
      "TCP là giao thức điểm-tới-điểm (point-to-point), hướng kết nối (bắt tay trước khi truyền), song công toàn phần (full-duplex), truyền dữ liệu tin cậy theo luồng byte (in-order byte stream); kích thước TCP Header cơ bản là 20 bytes.",
      "TCP chỉ truyền dữ liệu một chiều (half-duplex) và tiêu đề dài 40 bytes.",
      "TCP không có trường Checksum và không có trường Receive Window trong tiêu đề."
    ],
    correct: 1,
    explain: "Theo Slide 44-47 Chương 3: TCP là giao thức hướng kết nối, điểm-tới-điểm (1 sender - 1 receiver), truyền luồng byte tin cậy đúng thứ tự, song công toàn phần (Full-duplex data với kích thước segment tối đa MSS), có điều khiển luồng và tắc nghẽn. Tiêu đề TCP cơ bản dài 20 bytes (5 dòng × 32-bit, so với UDP chỉ 8 bytes)."
  },
  {
    id: "q3-14",
    chapterId: 3,
    topic: "TCP Sequence Number theo luồng Byte",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 48-49",
    q: "Một tiến trình gửi một tập tin kích thước 500.000 bytes qua kết nối TCP. Biết byte đầu tiên của luồng dữ liệu được đánh số thứ tự là 0 và kích thước dữ liệu tối đa của mỗi segment là MSS = 1.000 bytes. Hỏi trường `Sequence Number` trong tiêu đề của Segment thứ 1, Segment thứ 2 và Segment thứ 3 lần lượt mang giá trị bao nhiêu?",
    options: [
      "Segment 1: Seq = 1; Segment 2: Seq = 2; Segment 3: Seq = 3.",
      "Segment 1: Seq = 0 (chứa các byte 0..999); Segment 2: Seq = 1000 (chứa các byte 1000..1999); Segment 3: Seq = 2000 (chứa các byte 2000..2999).",
      "Segment 1: Seq = 999; Segment 2: Seq = 1999; Segment 3: Seq = 2999.",
      "Segment 1: Seq = 1000; Segment 2: Seq = 2000; Segment 3: Seq = 3000."
    ],
    correct: 1,
    explain: "Bẫy rất hay gặp: TCP KHÔNG đánh số Sequence Number theo thứ tự gói tin (1, 2, 3...) mà đánh số theo số thứ tự trong luồng byte của **byte dữ liệu đầu tiên** nằm trong Segment đó (Slide 48 Chương 3)! Vì Segment 1 chứa 1.000 bytes từ byte 0 đến byte 999 nên `Seq = 0`; Segment 2 bắt đầu từ byte 1000 nên `Seq = 1000`; Segment 3 bắt đầu từ byte 2000 nên `Seq = 2000`."
  },
  {
    id: "q3-15",
    chapterId: 3,
    topic: "TCP Acknowledgement Number (ACK tích lũy)",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 3 · Slide 48-50",
    q: "Trong một kết nối TCP, giả sử Host A đã nhận được liên tục các byte từ 0 đến 535 từ Host B, và vừa nhận thêm một segment khác chứa các byte từ 900 đến 1.000 (nhưng chưa nhận được đoạn byte từ 536 đến 899). Khi Host A gửi segment phản hồi cho Host B, trường `Acknowledgement Number (Ack #)` sẽ mang giá trị bao nhiêu?",
    options: [
      "Ack # = 535",
      "Ack # = 536",
      "Ack # = 900",
      "Ack # = 1001"
    ],
    correct: 1,
    explain: "Theo ví dụ trực tiếp ở Slide 49 Chương 3: Trường `Acknowledgement Number` của TCP luôn ghi số thứ tự của **byte tiếp theo mà bên nhận đang mong đợi** theo nguyên lý ACK tích lũy (Cumulative ACK). Dù A đã nhận thêm đoạn 900..1000 (lưu vào buffer), A vẫn đang thiếu byte đầu tiên của khoảng trống là byte số `536`, nên A gửi `Ack # = 536`!"
  },
  {
    id: "q3-16",
    chapterId: 3,
    topic: "Thiết lập kết nối TCP (Bắt tay 3 bước)",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 51-53",
    q: "Trong quy trình Bắt tay 3 bước (3-Way Handshake) để thiết lập kết nối TCP giữa Client (khởi tạo với số thứ tự đầu `Seq = x`) và Server (khởi tạo với số thứ tự đầu `Seq = y`), thông số cờ `SYN` và các trường `Seq`, `Ack` ở 3 bước lần lượt là:",
    options: [
      "Bước 1: SYN=1, Seq=x -> Bước 2: SYN=1, ACK=1, Seq=y, Ack=x+1 -> Bước 3: SYN=0, ACK=1, Seq=x+1, Ack=y+1 (ở bước 3 cờ SYN đã về 0 và segment này có thể bắt đầu mang theo dữ liệu ứng dụng).",
      "Bước 1: SYN=1, Seq=x -> Bước 2: SYN=0, Seq=y, Ack=x -> Bước 3: SYN=1, Seq=x, Ack=y.",
      "Cả 3 bước bắt tay đều phải bật cờ SYN=1 và không bước nào được phép mang dữ liệu.",
      "Bước 1 do Server gửi trước cho Client với cờ FIN=1."
    ],
    correct: 0,
    explain: "Theo sơ đồ Bắt tay 3 bước (Slide 53 Chương 3): (1) Bước 1 (SYN): Client gửi `SYN bit = 1, Seq = x` (không chứa dữ liệu); (2) Bước 2 (SYNACK): Server trả lời `SYN bit = 1, ACK bit = 1, Seq = y, Acknum = x + 1` (không chứa dữ liệu); (3) Bước 3 (ACK): Client xác nhận `SYN bit = 0, ACK bit = 1, Seq = x + 1, Acknum = y + 1` (bước 3 này đã có thể đính kèm dữ liệu như HTTP GET)."
  },
  {
    id: "q3-17",
    chapterId: 3,
    topic: "Đóng kết nối TCP & Điều khiển luồng (rwnd)",
    difficulty: "Cơ bản",
    slideRef: "Chương 3 · Slide 54-57",
    q: "Khi đóng một kết nối TCP, cờ điều khiển nào được hai bên sử dụng, và cơ chế Điều khiển luồng (Flow Control) của TCP sử dụng trường nào trong TCP Header để đạt mục đích gì?",
    options: [
      "Đóng kết nối dùng cờ `SYN`; Điều khiển luồng dùng biến `cwnd` để chống nghẽn tại các Router lõi mạng.",
      "Đóng kết nối dùng cờ `FIN` (mỗi chiều gửi `FIN` và nhận `ACK`, sau đó đợi `timed wait` rồi đóng hẳn); còn Điều khiển luồng sử dụng trường `Receive Window (rwnd)` do bên nhận thông báo về dung lượng bộ đệm còn trống để ngăn bên gửi truyền quá nhanh làm tràn bộ đệm của BÊN NHẬN.",
      "Đóng kết nối dùng cờ `URG`; Điều khiển luồng dùng trường `Checksum`.",
      "TCP đóng kết nối ngay lập tức chỉ bằng 1 gói tin `ACK` mà không cần chờ phản hồi."
    ],
    correct: 1,
    explain: "Theo Slide 54-57 Chương 3: Để đóng kết nối TCP song công, các bên trao đổi segment có cờ `FIN bit = 1` và xác nhận bằng `ACK` (quy trình 4 bước + `timed wait`). Cơ chế Điều khiển luồng (Flow Control) bảo vệ bộ đệm của **bên nhận** bằng cách bên nhận ghi số byte bộ đệm còn trống vào trường `rwnd` (Receive Window) trong TCP header gửi cho bên gửi."
  },
  {
    id: "q3-18",
    chapterId: 3,
    topic: "Điều khiển tắc nghẽn: Slow-Start vs Congestion Avoidance",
    difficulty: "Cơ bản",
    slideRef: "Chương 3 · Slide 58-63",
    q: "Trong cơ chế Điều khiển tắc nghẽn (Congestion Control) của TCP nhằm tránh làm quá tải mạng, cửa sổ tắc nghẽn `cwnd` (Congestion Window) tăng trưởng như thế nào trong hai pha Khởi đầu chậm (Slow-Start) và Tránh tắc nghẽn (Congestion Avoidance)?",
    options: [
      "Trong Slow-Start, `cwnd` tăng tuyến tính (+1 MSS mỗi RTT); trong Congestion Avoidance, `cwnd` tăng gấp đôi theo hàm mũ.",
      "Trong pha Slow-Start (khi `cwnd < threshold`), `cwnd` khởi đầu bằng `1 MSS` và tăng gấp đôi theo hàm mũ sau mỗi RTT (1 -> 2 -> 4 -> 8 MSS...); khi `cwnd` chạm tới ngưỡng `threshold`, TCP chuyển sang pha Tránh tắc nghẽn (Congestion Avoidance) và chỉ tăng tuyến tính thêm `+1 MSS` sau mỗi RTT.",
      "Trong cả hai pha, `cwnd` luôn giữ cố định bằng 1 MSS.",
      "Trong Slow-Start, `cwnd` giảm một nửa sau mỗi RTT."
    ],
    correct: 1,
    explain: "Theo Slide 61-63 Chương 3: Mặc dù tên là 'Khởi đầu chậm (Slow-Start)', tốc độ tăng của `cwnd` trong pha này là **tăng theo hàm mũ** (gấp đôi mỗi RTT: `1 -> 2 -> 4 -> 8 MSS` vì mỗi ACK nhận được làm `cwnd` tăng thêm 1 MSS). Khi `cwnd >= threshold`, TCP chuyển sang pha **Tránh tắc nghẽn (Congestion Avoidance)**, tốc độ tăng chậm lại thành **tăng tuyến tính (cấp số cộng)**: mỗi RTT chỉ tăng tổng cộng `+1 MSS`."
  },
  {
    id: "q3-19",
    chapterId: 3,
    topic: "Xử lý nghẽn TCP: Timeout vs 3 Duplicate ACKs",
    difficulty: "Hay bẫy thi",
    slideRef: "Chương 3 · Slide 64-65",
    q: "Trong TCP Reno, bên gửi phản ứng thế nào khi hết thời gian chờ truyền lại và khi nhận ba ACK trùng lặp?",
    options: [
      "Trong cả hai trường hợp Timeout và 3 Duplicate ACKs, TCP đều đặt `cwnd = 1 MSS` và giữ nguyên `threshold`.",
      "Khi hết thời gian chờ, giảm cwnd về 1 MSS và khởi động chậm. Khi nhận ba ACK trùng lặp, truyền lại nhanh và vào pha phục hồi nhanh.",
      "Khi xảy ra Timeout thì giảm `cwnd` một nửa; còn khi nhận 3 Duplicate ACKs thì đặt `cwnd = 1 MSS`.",
      "Khi nhận 3 Duplicate ACKs, TCP tăng gấp đôi `threshold` và giữ nguyên `cwnd`."
    ],
    correct: 1,
    explain: "Trong mô hình Reno này, ssthresh = max(FlightSize/2, 2 MSS). Sau ba ACK trùng lặp, bên gửi truyền lại đoạn thiếu và tạm đặt cwnd = ssthresh + 3 MSS. Khi ACK xác nhận hết dữ liệu đang cần phục hồi, cwnd về ssthresh và tăng theo pha tránh tắc nghẽn."
  },
  {
    id: "q3-20",
    chapterId: 3,
    topic: "Bài tập Đồ thị Cửa sổ tắc nghẽn TCP (cwnd)",
    difficulty: "Vận dụng",
    slideRef: "Chương 3 · Slide 64-66",
    q: "Giả sử TCP Reno dùng hết cửa sổ và hoàn tất phục hồi nhanh trước RTT 9. Kết nối bắt đầu tại RTT = 1 với `cwnd = 1 MSS` và ngưỡng ban đầu `threshold = 8 MSS`. Tại thời điểm `cwnd` tăng lên đạt `12 MSS` (ở RTT = 8) thì bên gửi nhận được **3 ACK trùng lặp (3 Duplicate ACKs)**. Hỏi tại RTT kế tiếp (RTT = 9) và RTT sau đó nữa (RTT = 10, không có lỗi mới), giá trị của ngưỡng `threshold` và cửa sổ `cwnd` lần lượt là bao nhiêu?",
    options: [
      "Tại RTT = 9: `threshold = 6 MSS`, `cwnd = 1 MSS`; Tại RTT = 10: `cwnd = 2 MSS`.",
      "Tại RTT = 9: `threshold = 6 MSS`, `cwnd = 6 MSS` (do gặp 3 Duplicate ACKs khi cwnd = 12); Tại RTT = 10: đang ở pha Tránh tắc nghẽn nên tăng tuyến tính +1 MSS thành `cwnd = 7 MSS`.",
      "Tại RTT = 9: `threshold = 8 MSS`, `cwnd = 6 MSS`; Tại RTT = 10: `cwnd = 12 MSS`.",
      "Tại RTT = 9: `threshold = 4 MSS`, `cwnd = 4 MSS`; Tại RTT = 10: `cwnd = 8 MSS`."
    ],
    correct: 1,
    explain: "Theo đồ thị minh họa ở Slide 65 Chương 3: Ban đầu `cwnd` đi từ 1 -> 2 -> 4 -> 8 MSS (chạm `threshold = 8` ở RTT 4), sau đó tăng tuyến tính +1 MSS mỗi RTT: 9 -> 10 -> 11 -> 12 MSS (ở RTT 8). Tại `cwnd = 12 MSS` xảy ra sự kiện **3 Duplicate ACKs** (không phải Timeout!), nên ở RTT = 9: `threshold mới = 12 / 2 = 6 MSS`, `cwnd = 6 MSS` và ở trạng thái Tránh tắc nghẽn. Sang RTT = 10, `cwnd` tăng tuyến tính thêm 1 MSS là `6 + 1 = 7 MSS`. (Nếu ở RTT 8 xảy ra Timeout thì RTT 9 mới về `cwnd = 1 MSS`)."
  }
];
