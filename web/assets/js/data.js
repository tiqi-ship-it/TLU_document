window.MMT_DATA = {
  course: {
    code: "CSE-MMT",
    title: "Mạng Máy Tính — Học 5 Chặng Từ Gốc Đến Thực Chiến",
    subtitle: "COMPUTER NETWORKING: A TOP-DOWN APPROACH · 3 TÍN CHỈ (2 LT - 1 BT)",
    school: "Khoa Công Nghệ Thông Tin - Trường Đại học Thủy Lợi",
    lecturer: "Giảng viên hướng dẫn: AI Personal Mentor (dựa trên bộ bài giảng ThS. Nguyễn Thị Phương Thảo & Kurose-Ross)",
    assessment: "Quá trình 50% (Chuyên cần 10%, Kiểm tra/BTVN 20%, Giữa kỳ 20%) · Thi kết thúc 50% (60–90 phút)"
  },

  chapters: [
    // =========================================================================
    // CHƯƠNG 1
    // =========================================================================
    {
      id: 1,
      chip: "01",
      title: "Chương 1: Tổng quan về Mạng máy tính",
      shortTitle: "Tổng quan & OSI/TCP-IP",
      pdfFile: "../MMT-Chuong1-v2.pdf",
      slideCount: 106,
      duration: "6 tiết LT + 3 tiết BT",
      clo: "CLO1 · CLO2",
      lecturerAct: "Thuyết giảng kiến trúc Biên – Lõi mạng, minh họa chuyển mạch gói Store-and-Forward vs chuyển mạch kênh, hướng dẫn giải mẫu bài toán 4 thành phần độ trễ & thông lượng, phân tích mô hình OSI 7 tầng và TCP/IP 5 tầng.",
      studentAct: "Thảo luận phân loại mạng, tự giải 5 bài tập tính d_trans, d_prop, d_queue, d_end-to-end & Throughput (trang 26–27 slide), thực hành truy vết quá trình đóng gói PDU qua các tầng và thiết bị mạng.",
      pdfBookmarks: [
        { title: "1.1 Khái niệm, Thành phần & Phân loại Mạng", page: 3, note: "Khái niệm mạng máy tính, đường truyền, topo & giao thức" },
        { title: "1.2 Biên mạng (Network Edge) & Mạng truy cập", page: 12, note: "End systems, DSL, Cable, FTTH, Ethernet & WiFi" },
        { title: "1.3 Lõi mạng: Chuyển mạch Kênh vs Chuyển mạch Gói", page: 18, note: "FDM/TDM vs Store-and-Forward Packet Switching" },
        { title: "1.4 Bốn loại Độ trễ (d_proc, d_queue, d_trans, d_prop) & Thông lượng", page: 22, note: "Công thức tính độ trễ tại nút, mất gói và bottleneck link" },
        { title: "Bài tập Chương 1: Độ trễ & Thông lượng (Bài 1 – 5)", page: 26, note: "Trang 26–27: 5 bài tập cốt lõi về d_trans, d_prop, d_queue, Throughput" },
        { title: "1.5 Kiến trúc Phân tầng OSI (7 tầng) & TCP/IP (5 tầng)", page: 38, note: "Nguyên lý phân tầng, chức năng từng tầng và đối chiếu OSI vs TCP/IP" },
        { title: "1.6 Đóng gói dữ liệu (Encapsulation) & PDU qua các thiết bị", page: 52, note: "Message -> Segment -> Datagram -> Frame -> Bit qua Host, Switch, Router" }
      ],
      syllabusItems: [
        {
          id: "1.1",
          code: "1.1",
          title: "Khái niệm, Thành phần & Phân loại Mạng máy tính",
          secNum: "1.1",
          criteria: [
            "Trình bày được định nghĩa mạng máy tính và 3 thành phần cốt lõi (Thiết bị đầu cuối/mạng, Đường truyền vật lý, Kiến trúc mạng = Topology + Protocol).",
            "Phân biệt được truyền dẫn có dây (cáp xoắn đôi UTP/STP, cáp đồng trục, cáp quang) và không dây (WiFi, vi ba, 3G/4G LTE, vệ tinh).",
            "Nhận diện được 6 hình trạng mạng (Bus, Ring, Star, Extended Star, Hierarchy, Mesh) và phân loại mạng theo địa lý (LAN, MAN, WAN, GAN/Internet)."
          ]
        },
        {
          id: "1.2",
          code: "1.2",
          title: "Cấu trúc Internet: Biên mạng (Network Edge) & Lõi mạng (Network Core)",
          secNum: "1.2",
          criteria: [
            "Giải thích được cấu trúc Internet dưới góc độ thành phần ('Nuts and Bolts', RFC/IETF) và góc độ dịch vụ ('Services' cung cấp API cho ứng dụng phân tán).",
            "So sánh các công nghệ mạng truy cập ở Biên mạng: DSL (Splitter/DSLAM), Cable (HFC/CMTS), FTTH (ONT/OLT), Ethernet và WiFi.",
            "Phân biệt bản chất Chuyển mạch kênh (Circuit Switching: FDM vs TDM, dành riêng tài nguyên) với Chuyển mạch gói (Packet Switching: Store-and-Forward, chia sẻ băng thông)."
          ]
        },
        {
          id: "1.3",
          code: "1.3",
          title: "Công thức Vàng: 4 Loại Độ trễ, Độ mất gói & Thông lượng",
          secNum: "1.3",
          criteria: [
            "Phân biệt chính xác Trễ truyền tin d_trans = L/R (thời gian đẩy hết L bits lên dây) và Trễ lan truyền d_prop = d/s (thời gian 1 bit chạy hết chiều dài d).",
            "Tính được Cường độ lưu lượng (Traffic Intensity = L·a/R), giải thích tại sao khi L·a/R > 1 thì trễ hàng đợi d_queue tăng vô hạn và gây mất gói (Packet Loss).",
            "Giải thành thạo 5 bài tập trang 26–27: tính độ trễ đầu cuối d_end-to-end qua Switch/Router trung gian và Thông lượng qua liên kết cổ chai Throughput = min{R_i}."
          ]
        },
        {
          id: "1.4",
          code: "1.4",
          title: "Kiến trúc Phân tầng: Mô hình OSI (7 tầng) vs TCP/IP (5 tầng) & Đóng gói",
          secNum: "1.4",
          criteria: [
            "Nêu được lợi ích của kiến trúc phân tầng và chức năng cốt lõi của 7 tầng OSI đối chiếu với 5 tầng TCP/IP (Application, Transport, Network, Link, Physical).",
            "Nhớ chính xác thứ tự tên gọi Đơn vị dữ liệu (PDU) khi đóng gói từ trên xuống: Message -> Segment -> Datagram (Packet) -> Frame -> Bit.",
            "Xác định đúng phạm vi tầng xử lý của từng thiết bị: Host (đủ 5 tầng), Router (đến Tầng 3 - Network), Switch/Bridge (đến Tầng 2 - Link), Hub/Repeater (Tầng 1 - Physical)."
          ]
        }
      ],
      summary: "Nắm vững kiến trúc Biên mạng – Lõi mạng, phân biệt chuyển mạch gói và chuyển mạch kênh, công thức tính 4 loại độ trễ & thông lượng, và cơ chế Đóng gói (Encapsulation) qua 7 tầng OSI / 5 tầng TCP/IP.",
      outcomes: [
        "Phân biệt rõ Biên mạng (End Systems, Access Networks) và Lõi mạng (Packet Switches, Routers, Links) cùng các hình trạng (Topology: Bus, Ring, Star, Mesh).",
        "So sánh bản chất Chuyển mạch gói (Store-and-Forward, chia sẻ băng thông) với Chuyển mạch kênh (FDM, TDM).",
        "Tính toán chính xác 4 thành phần độ trễ (d_proc, d_queue, d_trans = L/R, d_prop = d/s), độ trễ đầu cuối (d_end-to-end) và thông lượng (Throughput) qua liên kết cổ chai (bottleneck).",
        "Hiểu sâu nguyên tắc phân tầng (OSI 7 tầng vs TCP/IP 5 tầng) và quá trình Đóng gói (Encapsulation: Message -> Segment -> Datagram -> Frame -> Bits)."
      ],
      bridgeNote: {
        title: "Liên hệ với OOP C++ & Frontend em đã học",
        text: "Hãy hình dung mỗi Tầng mạng (Layer) giống như một Class trong C++: tầng dưới cung cấp các phương thức public (Service/Interface) cho tầng trên gọi mà giấu đi cài đặt bên trong (Encapsulation & Abstraction). Quá trình đóng gói gói tin từ tầng Ứng dụng xuống Vật lý chính là Object Composition: Frame(Datagram(Segment(Message)))."
      },
      diagrams: ["ch1_architecture", "ch1_delay", "ch1_layers"],
      theory: [
        {
          num: "1.1",
          title: "Khái niệm, Thành phần & Phân loại Mạng máy tính",
          html: String.raw`
            <p><strong>Mạng máy tính</strong> là tập hợp các máy tính và thiết bị phụ trợ kết nối với nhau qua các đường truyền vật lý theo một <strong>kiến trúc mạng</strong> (Hình trạng <em>Topology</em> + Giao thức <em>Protocol</em>) để trao đổi dữ liệu và chia sẻ tài nguyên.</p>
            <ul>
              <li><strong>3 thành phần cốt lõi:</strong>
                <ol>
                  <li><strong>Hệ thống cuối (End Systems / Hosts) &amp; Thiết bị mạng:</strong> Client, Server (nơi chạy ứng dụng) và Switch, Router (chuyển tiếp gói dữ liệu).</li>
                  <li><strong>Đường truyền vật lý (Links):</strong> Có dây (<em>Guided media</em>: cáp xoắn đôi UTP/STP, cáp đồng trục, cáp quang) và Không dây (<em>Unguided media</em>: sóng radio WiFi, vi ba, 3G/4G LTE, vệ tinh).</li>
                  <li><strong>Kiến trúc mạng:</strong> Topo hình học (<em>Bus, Ring, Star, Extended Star, Hierarchy, Mesh</em>) + Giao thức (<em>Protocol</em>: quy định khuôn dạng, thứ tự truyền nhận và hành động xử lý bản tin).</li>
                </ol>
              </li>
              <li><strong>Phân loại theo phạm vi địa lý:</strong> <code>LAN</code> (Mạng cục bộ: phòng lab, tòa nhà) &rarr; <code>MAN</code> (Mạng đô thị) &rarr; <code>WAN</code> (Mạng diện rộng) &rarr; <code>GAN / Internet</code> (Mạng toàn cầu - "Mạng của các mạng").</li>
            </ul>
          `
        },
        {
          num: "1.2",
          title: "Cấu trúc Internet: Biên mạng (Network Edge) & Lõi mạng (Network Core)",
          html: String.raw`
            <p>Internet được nhìn dưới 2 góc độ: <strong>"Nuts and Bolts"</strong> (cấu thành từ phần cứng/phần mềm, chuẩn hóa bởi <code>IETF</code> qua các tài liệu <code>RFC</code>) và <strong>"Services"</strong> (hạ tầng cung cấp Internet API cho các ứng dụng phân tán).</p>
            <ul>
              <li><strong>Biên mạng (Network Edge):</strong> Gồm các <code>Hosts</code> (Clients &amp; Data Center Servers) kết nối vào bộ định tuyến đầu tiên (<em>Edge Router</em>) qua <strong>Mạng truy cập (Access Networks)</strong>:
                <ul>
                  <li><em>Gia đình:</em> <strong>DSL</strong> (dùng dây điện thoại qua bộ tách Splitter tới DSLAM: lên &lt; 2.5 Mbps, xuống &lt; 24 Mbps), <strong>Cable</strong> (HFC cáp quang-đồng trục dùng chung tới CMTS), <strong>FTTH</strong> (cáp quang tới tận nhà: ONT &rarr; Optical Splitter &rarr; OLT).</li>
                  <li><em>Doanh nghiệp &amp; Nội bộ:</em> <strong>Ethernet</strong> (100 Mbps – 10 Gbps) và <strong>WiFi IEEE 802.11</strong> (phạm vi vài chục mét qua Access Point).</li>
                  <li><em>Diện rộng không dây:</em> <strong>3G / 4G LTE</strong> (vài chục km qua trạm thu phát Base Station).</li>
                </ul>
              </li>
              <li><strong>Lõi mạng (Network Core):</strong> Lưới các bộ chuyển mạch gói (<em>Packet Switches: Routers &amp; Switches</em>) hoạt động theo 2 kỹ thuật:
                <ul>
                  <li><strong>Chuyển mạch gói (Packet Switching - Internet sử dụng):</strong> Chia Message thành các <code>Packets</code> kích thước $L$ bits. Truyền theo cơ chế <strong>Store-and-Forward</strong> (Router phải nhận trọn vẹn toàn bộ gói tin mới bắt đầu phát bit đầu tiên ra liên kết kế tiếp). Chia sẻ dung lượng đường truyền cực tốt cho dữ liệu ngẫu nhiên nhưng có thể xảy ra <em>trễ hàng đợi (Queuing delay)</em> và <em>mất gói (Packet loss)</em> khi bộ đệm đầy.</li>
                  <li><strong>Chuyển mạch kênh (Circuit Switching - Điện thoại truyền thống):</strong> Thiết lập và dành riêng 1 kênh vật lý/logic suốt phiên gọi (ghép kênh theo tần số <strong>FDM</strong> hoặc theo khe thời gian <strong>TDM</strong>). Đảm bảo tốc độ ổn định cho thời gian thực nhưng <em>lãng phí băng thông</em> khi kênh rỗi (không nói chuyện).</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          num: "1.3",
          title: "Công thức Vàng: 4 Loại Độ trễ, Độ mất gói & Thông lượng (Chắc chắn có trong đề thi!)",
          html: String.raw`
            <p>Khi một gói tin kích thước $L$ (bits) đi qua một Router ra đường truyền có tốc độ truyền $R$ (bps), chiều dài vật lý $d$ (mét) và vận tốc lan truyền tín hiệu $s$ ($\approx 2 \times 10^8$ đến $3 \times 10^8\text{ m/s}$), tổng độ trễ tại nút là:</p>
            <div class="callout bridge">
              <div class="callout-title">📐 Công thức tổng độ trễ tại 1 nút (Nodal Delay)</div>
              <code>d_nodal = d_proc + d_queue + d_trans + d_prop</code>
            </div>
            <ul>
              <li><strong>1. Trễ xử lý ($d_{proc}$):</strong> Thời gian Router kiểm tra lỗi bit và tra bảng chuyển tiếp (vài micro-giây, thường rất nhỏ hoặc đề bài cho sẵn).</li>
              <li><strong>2. Trễ hàng đợi ($d_{queue}$):</strong> Thời gian gói tin nằm chờ trong bộ đệm trước khi được phát. Phụ thuộc vào <strong>cường độ lưu lượng (Traffic Intensity)</strong> $= \dfrac{L \cdot a}{R}$ (với $a$ là tốc độ gói đến trung bình tính theo packets/s).
                <ul>
                  <li>Nếu $\dfrac{L \cdot a}{R} \to 0$: trễ hàng đợi rất nhỏ.</li>
                  <li>Khi $\rho = La/R$ tiến sát 1, trễ hàng đợi có thể tăng nhanh. Khi $\rho > 1$, tải đến vượt khả năng phục vụ và bộ đệm có thể tràn. Điều kiện ổn định cơ bản là $\rho &lt; 1$.</li>
                </ul>
              </li>
              <li><strong>3. Trễ truyền tin ($d_{trans}$ - Transmission Delay):</strong> Thời gian để đẩy hết $L$ bits của gói tin từ bộ nhớ Router lên dây dẫn:
                <br/><code>d_trans = L / R</code> (đơn vị: giây). <em>Lưu ý đổi đúng đơn vị: $1\text{ Byte} = 8\text{ bits}$; $1\text{ Kbps} = 10^3\text{ bps}$; $1\text{ Mbps} = 10^6\text{ bps}$; $1\text{ Gbps} = 10^9\text{ bps}$ (hoặc theo đề bài).</em></li>
              <li><strong>4. Trễ lan truyền ($d_{prop}$ - Propagation Delay):</strong> Thời gian 1 bit tín hiệu di chuyển hết chiều dài vật lý $d$ của sợi cáp:
                <br/><code>d_prop = d / s</code> (đơn vị: giây).</li>
              <li><strong>Độ trễ đầu cuối (End-to-End Delay):</strong> Qua $N$ liên kết (có $N-1$ Router ở giữa), nếu các liên kết đồng nhất và không tắc nghẽn ($d_{queue} \approx 0$):
                <br/><code>d_end-to-end = N × (d_proc + d_trans + d_prop)</code> (Nếu chỉ tính Store-and-Forward bỏ qua $d_{proc}, d_{prop}$ cho 1 gói: $d_{e2e} = N \cdot \dfrac{L}{R}$; nếu gửi $K$ gói liên tiếp qua $N$ liên kết cùng tốc độ: $d_{e2e} = (N + K - 1) \cdot \dfrac{L}{R}$).</li>
              <li><strong>Thông lượng (Throughput):</strong> Tốc độ bit thực tế truyền từ nguồn tới đích. Qua chuỗi các liên kết nối tiếp $R_1, R_2, \dots, R_N$, thông lượng bị quyết định bởi <strong>liên kết thắt cổ chai (Bottleneck Link)</strong>:
                <br/><code>Throughput = min { R_1, R_2, ..., R_N }</code> (bps). Thời gian truyền file kích thước $F$ (bits) $\approx \dfrac{F}{\text{Throughput}}$.</li>
            </ul>
          `
        },
        {
          num: "1.4",
          title: "Kiến trúc Phân tầng: Mô hình OSI (7 tầng) vs TCP/IP (5 tầng) & Đóng gói",
          html: String.raw`
            <p>Phân tầng giúp chia bài toán truyền thông phức tạp thành các mô-đun độc lập: mỗi tầng sử dụng dịch vụ của tầng ngay dưới nó và cung cấp dịch vụ cho tầng ngay trên nó. Thay đổi cài đặt bên trong 1 tầng không làm ảnh hưởng các tầng khác.</p>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Tầng OSI (7 tầng)</th>
                    <th>Tầng TCP/IP (5 tầng)</th>
                    <th>Đơn vị dữ liệu (PDU)</th>
                    <th>Thiết bị / Giao thức tiêu biểu</th>
                    <th>Chức năng cốt lõi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>7. Application</strong><br/><strong>6. Presentation</strong><br/><strong>5. Session</strong></td>
                    <td><strong>5. Application</strong><br/>(Tầng Ứng dụng)</td>
                    <td><code>Message</code><br/>(Bản tin / Data)</td>
                    <td>HTTP, HTTPS, FTP, SMTP, POP3, IMAP, DNS (Chạy trên End Systems)</td>
                    <td>Hỗ trợ các ứng dụng mạng của người dùng. (Trong OSI: Presentation định dạng/mã hóa dữ liệu; Session đồng bộ &amp; quản lý phiên).</td>
                  </tr>
                  <tr>
                    <td><strong>4. Transport</strong></td>
                    <td><strong>4. Transport</strong><br/>(Tầng Giao vận)</td>
                    <td><code>Segment</code><br/>(Đoạn tin)</td>
                    <td><strong>TCP</strong> (tin cậy, hướng kết nối), <strong>UDP</strong> (không kết nối)</td>
                    <td>Truyền dữ liệu logic từ <strong>tiến trình tới tiến trình (Process-to-Process)</strong> thông qua Port Number.</td>
                  </tr>
                  <tr>
                    <td><strong>3. Network</strong></td>
                    <td><strong>3. Network</strong><br/>(Tầng Mạng / IP)</td>
                    <td><code>Datagram</code> / <code>Packet</code> (Gói tin)</td>
                    <td><strong>Router</strong>, Giao thức <strong>IP</strong> (IPv4/IPv6), ICMP, RIP, OSPF, BGP</td>
                    <td>Định tuyến &amp; chuyển tiếp gói tin từ <strong>Host nguồn tới Host đích (Host-to-Host)</strong> qua nhiều mạng dựa vào địa chỉ IP.</td>
                  </tr>
                  <tr>
                    <td><strong>2. Data Link</strong></td>
                    <td><strong>2. Link</strong><br/>(Tầng Liên kết)</td>
                    <td><code>Frame</code><br/>(Khung tin)</td>
                    <td><strong>Switch, Bridge, NIC</strong>, Ethernet (802.3), WiFi (802.11), ARP, PPP</td>
                    <td>Truyền khung tin giữa <strong>2 nút liền kề trực tiếp (Node-to-Node / Hop-to-Hop)</strong> dựa vào địa chỉ vật lý MAC.</td>
                  </tr>
                  <tr>
                    <td><strong>1. Physical</strong></td>
                    <td><strong>1. Physical</strong><br/>(Tầng Vật lý)</td>
                    <td><code>Bit</code><br/>(Dòng bit 0/1)</td>
                    <td><strong>Hub, Repeater</strong>, Cáp xoắn đôi, Cáp quang, Sóng vô tuyến</td>
                    <td>Truyền từng bit tín hiệu điện/quang/sóng qua môi trường vật lý giữa 2 nút kề nhau.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="callout warn">
              <div class="callout-title">⚠️ Điểm hay hỏi thi về Đóng gói (Encapsulation) trên các thiết bị</div>
              <ul>
                <li><strong>Host (Client / Server):</strong> Chứa đầy đủ cả <strong>5 tầng</strong> (Application &rarr; Transport &rarr; Network &rarr; Link &rarr; Physical).</li>
                <li><strong>Router (Bộ định tuyến):</strong> Hoạt động đến <strong>Tầng 3 (Network)</strong> (chứa Physical, Link, Network) để đọc địa chỉ IP đích và định tuyến.</li>
                <li><strong>Switch / Bridge (Bộ chuyển mạch):</strong> Hoạt động đến <strong>Tầng 2 (Link)</strong> (chỉ chứa Physical, Link) để đọc địa chỉ MAC đích trong Frame.</li>
                <li><strong>Hub / Repeater:</strong> Chỉ hoạt động ở <strong>Tầng 1 (Physical)</strong> (khuếch đại và sao chép bit).</li>
              </ul>
            </div>
          `
        }
      ],
      rubric: [
        "Phân biệt được d_trans = L/R (thời gian đẩy toàn bộ gói tin lên dây) và d_prop = d/s (thời gian 1 bit chạy trên dây từ đầu này sang đầu kia).",
        "Giải thích được tại sao khi Traffic Intensity La/R > 1 thì trễ hàng đợi tiến tới vô cùng và xảy ra mất gói.",
        "Nhớ chính xác tên đơn vị dữ liệu (PDU) của 5 tầng từ trên xuống: Message -> Segment -> Datagram (Packet) -> Frame -> Bit.",
        "Xác định đúng thông lượng đầu cuối qua nhiều liên kết nối tiếp bằng tốc độ của liên kết chậm nhất (min{R_i})."
      ],
      exercises: [
        {
          id: "c1-ex1",
          badge: "Bài tập 1 (Trang 26 Slide Chương 1)",
          title: "Phân tích chuyên sâu Trễ truyền (d_trans) và Trễ lan truyền (d_prop)",
          problem: String.raw`
            <p>Cho hai nút mạng A và B kết nối bởi một liên kết có tốc độ là $R\text{ bps}$. Khoảng cách giữa hai nút là $m\text{ mét}$ và tốc độ lan truyền tín hiệu trên liên kết là $s\text{ mét/giây}$. Nút A gửi một gói tin kích thước $L\text{ bits}$ tới nút B.</p>
            <ol type="a">
              <li>Tính propagation delay ($d_{prop}$) theo $m$ và $s$.</li>
              <li>Tính thời gian truyền của gói tin ($d_{trans}$) theo $L$ và $R$.</li>
              <li>Bỏ qua processing delay và queuing delay, tính end-to-end delay.</li>
              <li>Giả sử nút A bắt đầu truyền tại $t = 0$. Tại $t = d_{trans}$, <strong>bit cuối cùng</strong> của gói tin đang ở đâu?</li>
              <li>Giả sử $d_{prop} > d_{trans}$. Tại $t = d_{trans}$, <strong>bit đầu tiên</strong> của gói tin đang ở đâu?</li>
              <li>Giả sử $d_{prop} < d_{trans}$. Tại $t = d_{trans}$, <strong>bit đầu tiên</strong> của gói tin đang ở đâu?</li>
              <li>Cho $s = 2.5 \times 10^8\text{ m/s}$, $L = 120\text{ bits}$, $R = 56\text{ kbps}$. Tìm khoảng cách $m$ để $d_{prop} = d_{trans}$.</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>a) Trễ lan truyền:</strong> $d_{prop} = \dfrac{m}{s}\text{ (giây)}$.</li>
              <li><strong>b) Trễ truyền tin:</strong> $d_{trans} = \dfrac{L}{R}\text{ (giây)}$.</li>
              <li><strong>c) Trễ đầu cuối (bỏ qua $d_{proc}, d_{queue}$):</strong> $d_{end-to-end} = d_{trans} + d_{prop} = \dfrac{L}{R} + \dfrac{m}{s}\text{ (giây)}$.</li>
              <li><strong>d) Vị trí bit cuối cùng tại $t = d_{trans}$:</strong> Bit cuối cùng <strong>vừa mới rời khỏi nút mạng A</strong> để bước lên đầu đường truyền vật lý.</li>
              <li><strong>e) Khi $d_{prop} > d_{trans}$, tại $t = d_{trans}$:</strong> Bit đầu tiên (xuất phát lúc $t=0$) mới đi được thời gian $d_{trans} < d_{prop}$ nên nó <strong>vẫn đang nằm trên đường truyền vật lý</strong>, chưa tới được nút B.</li>
              <li><strong>f) Khi $d_{prop} < d_{trans}$, tại $t = d_{trans}$:</strong> Bit đầu tiên chỉ mất thời gian $d_{prop} < d_{trans}$ để tới B, nên tại thời điểm $t = d_{trans}$ bit đầu tiên <strong>đã tới nút mạng B</strong> rồi.</li>
              <li><strong>g) Tính khoảng cách $m$ để $d_{prop} = d_{trans}$:</strong>
                <br/>Đổi đơn vị: $R = 56\text{ kbps} = 56 \times 10^3\text{ bps} = 56.000\text{ bps}$.
                <br/>Ta có: $\dfrac{m}{s} = \dfrac{L}{R} \Rightarrow m = \dfrac{L \cdot s}{R} = \dfrac{120 \times 2.5 \times 10^8}{56 \times 10^3} \approx 535.714,29\text{ mét} \approx 535,71\text{ km}$.
              </li>
            </ul>
          `
        },
        {
          id: "c1-ex2",
          badge: "Bài tập 2 (Trang 26 Slide Chương 1)",
          title: "Tính độ trễ End-to-End qua Switch trung gian",
          problem: String.raw`
            <p>Cho gói tin có độ dài $L$ gửi từ nút A qua 2 liên kết tới nút đích B. Hai liên kết được nối với nhau bởi 1 packet switch. Gọi $d_i, s_i, R_i$ là chiều dài, tốc độ lan truyền và tốc độ truyền của liên kết $i$ ($i = 1, 2$). Trễ xử lý tại switch là $d_{proc}$.</p>
            <ol type="a">
              <li>Giả sử $d_{queue} = 0$, viết công thức tính $d_{end-to-end}$ theo $d_i, s_i, R_i$ ($i=1,2$), $d_{proc}$ và $L$.</li>
              <li>Thay số: Kích thước gói tin $L = 1.000\text{ bytes}$, tốc độ lan truyền $s_1 = s_2 = 2.5 \times 10^8\text{ m/s}$, tốc độ truyền $R_1 = R_2 = 1\text{ Mbps}$, trễ xử lý tại switch $d_{proc} = 2\text{ msec}$, chiều dài liên kết 1 là $d_1 = 6000\text{ km}$, chiều dài liên kết 2 là $d_2 = 3000\text{ km}$. Tính $d_{end-to-end}$?</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>a) Công thức tổng quát:</strong>
                <br/>Gói tin cần truyền hết lên liên kết 1 ($\dfrac{L}{R_1}$), lan truyền trên liên kết 1 ($\dfrac{d_1}{s_1}$), được xử lý tại Switch ($d_{proc}$), truyền hết lên liên kết 2 ($\dfrac{L}{R_2}$) và lan truyền tới B ($\dfrac{d_2}{s_2}$):
                <br/><code>d_end-to-end = (L / R_1) + (d_1 / s_1) + d_proc + (L / R_2) + (d_2 / s_2)</code>
              </li>
              <li><strong>b) Thay số chi tiết:</strong>
                <ul>
                  <li>Đổi đơn vị chuẩn:
                    <br/>$L = 1.000\text{ bytes} = 1.000 \times 8 = 8.000\text{ bits}$.
                    <br/>$R_1 = R_2 = 1\text{ Mbps} = 10^6\text{ bps}$.
                    <br/>$d_1 = 6000\text{ km} = 6 \times 10^6\text{ m}$; $d_2 = 3000\text{ km} = 3 \times 10^6\text{ m}$.
                  </li>
                  <li>Trễ truyền trên mỗi liên kết: $d_{trans1} = d_{trans2} = \dfrac{8.000}{10^6} = 0,008\text{ s} = 8\text{ ms}$.</li>
                  <li>Trễ lan truyền liên kết 1: $d_{prop1} = \dfrac{6 \times 10^6}{2.5 \times 10^8} = 0,024\text{ s} = 24\text{ ms}$.</li>
                  <li>Trễ lan truyền liên kết 2: $d_{prop2} = \dfrac{3 \times 10^6}{2.5 \times 10^8} = 0,012\text{ s} = 12\text{ ms}$.</li>
                  <li>Trễ xử lý tại Switch: $d_{proc} = 2\text{ ms}$.</li>
                  <li><strong>Tổng độ trễ End-to-End:</strong> $d_{e2e} = 8 + 24 + 2 + 8 + 12 = \mathbf{54\text{ ms}}$ ($0,054\text{ giây}$).</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c1-ex3",
          badge: "Bài tập 3 & 4 (Trang 26 Slide Chương 1)",
          title: "Tính Trễ hàng đợi (Queuing Delay) & Độ trễ giữa 2 Router R1 -> R2",
          problem: String.raw`
            <p><strong>Bài 3:</strong> Một packet switch nhận một gói tin. Khi gói tin này tới, <strong>1 gói tin khác đã truyền được một nửa</strong> trên liên kết ra và <strong>4 gói tin khác đang nằm đợi</strong> trong hàng đợi. Các gói truyền theo thứ tự FIFO. Cho kích thước mỗi gói $L = 1.250\text{ bytes}$, tốc độ liên kết $R = 1\text{ Mbps}$.
            <br/>a) Tính độ trễ hàng đợi ($d_{queue}$) của gói tin vừa đến?
            <br/>b) Viết công thức tổng quát khi gói tin có kích thước $L$, tốc độ $R$, gói đang truyền đã truyền được $x\text{ bits}$ và có $n$ gói nguyên đang chờ trong hàng đợi.</p>
            <p><strong>Bài 4:</strong> Router R1 gửi 1 gói tin kích thước $512\text{ B}$ tới R2 qua liên kết dài $150\text{ m}$, tốc độ $100\text{ Mbps}$. Bỏ qua $d_{proc}$ và $d_{queue}$, vận tốc lan truyền $s = 2 \times 10^8\text{ m/s}$. Tính $d_{R1 \to R2}$?</p>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Giải Bài 3:</strong>
                <ul>
                  <li>Đổi đơn vị: $L = 1.250\text{ bytes} \times 8 = 10.000\text{ bits}$; $R = 1\text{ Mbps} = 10^6\text{ bps}$.</li>
                  <li>Thời gian truyền 1 gói nguyên: $d_{trans} = \dfrac{10.000}{10^6} = 10\text{ ms}$.</li>
                  <li>Gói tin mới đến phải đợi: <strong>0,5 gói đang truyền dở</strong> ($5.000\text{ bits}$) + <strong>4 gói đang xếp hàng</strong> $= 4,5\text{ gói}$ ($45.000\text{ bits}$).</li>
                  <li>$\Rightarrow d_{queue} = 4,5 \times 10\text{ ms} = \mathbf{45\text{ ms}}$ ($0,045\text{ s}$).</li>
                  <li><strong>Công thức tổng quát:</strong> Số bit còn phải đợi là $(L - x)$ bit của gói đang truyền cộng với $n \cdot L$ bit của $n$ gói trong hàng đợi:
                    <br/><code>d_queue = [ n × L + (L - x) ] / R</code> (giây).</li>
                </ul>
              </li>
              <li><strong>Giải Bài 4:</strong>
                <ul>
                  <li>$L = 512\text{ Bytes} \times 8 = 4.096\text{ bits}$; $R = 100\text{ Mbps} = 10^8\text{ bps}$; $d = 150\text{ m}$.</li>
                  <li>$d_{trans} = \dfrac{4.096}{10^8} = 4,096 \times 10^{-5}\text{ s} = 40,96\ \mu\text{s}$.</li>
                  <li>$d_{prop} = \dfrac{150}{2 \times 10^8} = 7,5 \times 10^{-7}\text{ s} = 0,75\ \mu\text{s}$.</li>
                  <li>$\Rightarrow d_{R1 \to R2} = d_{trans} + d_{prop} = 40,96 + 0,75 = \mathbf{41,71\ \mu\text{s}}$ ($0,04171\text{ ms}$).</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c1-ex5",
          badge: "Bài tập 5 (Trang 27 Slide Chương 1)",
          title: "Tính Thông lượng (Throughput) và Thời gian truyền File qua 3 liên kết",
          problem: String.raw`
            <p>Host A muốn gửi 1 file lớn dung lượng $4\text{ Mb}$ ($4\text{ Megabits}$) đến Host B qua 3 liên kết nối tiếp có tốc độ lần lượt là: $R_1 = 500\text{ Kbps}$, $R_2 = 2\text{ Mbps}$, và $R_3 = 1\text{ Mbps}$.</p>
            <ol type="a">
              <li>Giả sử không có tắc nghẽn khác trong mạng. Tính thông lượng truyền file?</li>
              <li>Tính thời gian xấp xỉ để truyền toàn bộ file $4\text{ Mb}$ đến Host B?</li>
              <li>Làm lại câu a, b nếu tốc độ liên kết $R_2$ giảm xuống chỉ còn $100\text{ kbps}$.</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>a) Thông lượng truyền file ban đầu:</strong>
                <br/>Đổi về cùng đơn vị Kbps: $R_1 = 500\text{ Kbps}$, $R_2 = 2000\text{ Kbps}$, $R_3 = 1000\text{ Kbps}$.
                <br/>$\text{Throughput} = \min\{R_1, R_2, R_3\} = \min\{500, 2000, 1000\} = \mathbf{500\text{ Kbps}}$ ($5 \times 10^5\text{ bps}$).
              </li>
              <li><strong>b) Thời gian truyền file $4\text{ Mb}$ ($4 \times 10^6\text{ bits}$):</strong>
                <br/>$T = \dfrac{\text{Kích thước file}}{\text{Throughput}} = \dfrac{4 \times 10^6\text{ bits}}{500 \times 10^3\text{ bps}} = \mathbf{8\text{ giây}}$.
                <br/><em>(Nếu tính theo $1\text{ Mb} = 1024\text{ Kb}$ thì $T = \dfrac{4 \times 1024}{500} = 8,192\text{ giây}$).</em>
              </li>
              <li><strong>c) Khi $R_2$ giảm còn $100\text{ kbps}$:</strong>
                <br/>Liên kết thắt cổ chai mới là $R_2$: $\text{Throughput mới} = \min\{500, 100, 1000\} = \mathbf{100\text{ kbps}}$.
                <br/>Thời gian truyền file mới: $T = \dfrac{4 \times 10^6}{100 \times 10^3} = \mathbf{40\text{ giây}}$ (chậm đi gấp 5 lần!).
              </li>
            </ul>
          `
        }
      ],
      quizzes: [
        {
          q: "Trong mạng chuyển mạch gói (Packet-Switched Network) sử dụng cơ chế Store-and-Forward, phát biểu nào sau đây là ĐÚNG?",
          options: [
            "Một kênh vật lý cố định được dành riêng cho hai host trong suốt phiên truyền.",
            "Bộ định tuyến (Router) phải nhận toàn bộ các bit của gói tin trước khi bắt đầu truyền bit đầu tiên của gói đó ra liên kết kế tiếp.",
            "Không bao giờ xảy ra hiện tượng trễ hàng đợi (Queuing Delay) hay mất gói tin.",
            "Tầng mạng luôn đảm bảo gói tin đi tới đích theo đúng một đường cố định duy nhất."
          ],
          correct: 1,
          explain: "Theo nguyên lý Store-and-Forward (Lưu và Chuyển tiếp), Router phải nhận trọn vẹn toàn bộ gói tin vào bộ đệm, kiểm tra lỗi rồi mới phát bit đầu tiên ra liên kết đầu ra."
        },
        {
          q: "Gọi a là tốc độ gói tin đến hàng đợi (packets/s), L là kích thước gói tin (bits), R là tốc độ truyền của liên kết ra (bps). Điều gì xảy ra khi tỷ số lưu lượng (Traffic Intensity) La/R > 1?",
          options: [
            "Độ trễ hàng đợi bằng 0 vì liên kết truyền nhanh hơn tốc độ gói đến.",
            "Tốc độ bit đến trung bình vượt quá khả năng phát của liên kết, hàng đợi nhanh chóng bị đầy và xảy ra mất gói (Packet Loss).",
            "Trễ lan truyền (Propagation delay) tăng lên gấp đôi.",
            "Router tự động chuyển sang chế độ chuyển mạch kênh TDM."
          ],
          correct: 1,
          explain: "Khi La/R > 1, lượng bit đổ vào hàng đợi mỗi giây (L×a) lớn hơn lượng bit tối đa liên kết có thể đẩy đi (R), khiến hàng đợi tăng vô hạn và tràn bộ đệm (mất gói)."
        },
        {
          q: "Theo mô hình TCP/IP 5 tầng trong bài giảng, thứ tự đúng của các Đơn vị dữ liệu (PDU) khi đóng gói từ tầng Ứng dụng xuống tầng Vật lý là:",
          options: [
            "Message -> Segment -> Datagram (Packet) -> Frame -> Bit",
            "Message -> Frame -> Datagram -> Segment -> Bit",
            "Segment -> Message -> Packet -> Frame -> Bit",
            "Datagram -> Segment -> Message -> Frame -> Bit"
          ],
          correct: 0,
          explain: "Tầng Ứng dụng tạo Message -> Tầng Giao vận đóng gói thành Segment -> Tầng Mạng đóng gói thành Datagram (Packet) -> Tầng Liên kết đóng gói thành Frame -> Tầng Vật lý truyền từng Bit."
        },
        {
          q: "Thiết bị Switch hoạt động ở tầng nào và thiết bị Router hoạt động đến tầng nào trong mô hình mạng?",
          options: [
            "Switch ở tầng Vật lý (Tầng 1), Router ở tầng Liên kết (Tầng 2).",
            "Switch ở tầng Liên kết (Tầng 2 - đọc địa chỉ MAC), Router ở tầng Mạng (Tầng 3 - đọc địa chỉ IP).",
            "Cả Switch và Router đều hoạt động ở tầng Giao vận (Tầng 4).",
            "Switch ở tầng Mạng (Tầng 3), Router ở tầng Ứng dụng (Tầng 5)."
          ],
          correct: 1,
          explain: "Link-layer Switch chỉ xử lý đến Tầng 2 (đọc/học địa chỉ MAC trong Frame), còn Router xử lý đến Tầng 3 (đọc địa chỉ IP trong Datagram để tra bảng định tuyến)."
        }
      ]
    },

    // =========================================================================
    // CHƯƠNG 2
    // =========================================================================
    {
      id: 2,
      chip: "02",
      title: "Chương 2: Tầng Ứng dụng (Application Layer)",
      shortTitle: "Tầng Ứng dụng (HTTP, FTP, DNS)",
      pdfFile: "../MMT-Chuong2-v2.pdf",
      slideCount: 61,
      duration: "6 tiết LT + 3 tiết BT",
      clo: "CLO2 · CLO3",
      lecturerAct: "Giảng giải 3 kiến trúc ứng dụng mạng (Client-Server, P2P, Hybrid) và cơ chế định danh Socket (IP + Port); phân tích chi tiết giao thức HTTP (Non-persistent vs Persistent), FTP, SMTP/POP3/IMAP và truy vấn DNS; demo bắt gói HTTP bằng Wireshark.",
      studentAct: "Phân tích bản tin HTTP GET/Response thực tế từ Wireshark (Bài tập 2.1 & 2.2 trang 60–61), tính thời gian tải trang Web theo RTT, so sánh cơ chế Push/Pull trong Email và vẽ sơ đồ 8 bước truy vấn DNS tuần tự/đệ quy.",
      pdfBookmarks: [
        { title: "2.1 Nguyên lý Ứng dụng Mạng: Client-Server, P2P & Hybrid", page: 2, note: "Kiến trúc ứng dụng mạng, tiến trình giao tiếp và Socket API" },
        { title: "2.2 Định danh Tiến trình (IP + Port) & Yêu cầu Dịch vụ TCP/UDP", page: 11, note: "Cặp địa chỉ IP + Port number và bảng chọn TCP vs UDP cho ứng dụng" },
        { title: "2.3 Web & Giao thức HTTP: Non-Persistent vs Persistent", page: 18, note: "Cấu trúc URL, kết nối không giữ vs giữ kết nối, tính thời gian theo RTT" },
        { title: "2.4 Khuôn dạng bản tin HTTP Request/Response, Mã trạng thái & Web Cache", page: 27, note: "Cấu trúc ASCII HTTP GET/Response, mã 200/301/400/404/505, Cookies & Proxy" },
        { title: "2.5 Giao thức truyền tập tin FTP (Cổng 21 Điều khiển & Cổng 20 Dữ liệu)", page: 38, note: "Kiến trúc 2 kết nối song song Out-of-band của FTP và các lệnh USER/PASS/RETR/STOR" },
        { title: "2.6 Thư điện tử (SMTP, POP3, IMAP) & Hệ thống phân giải tên miền DNS", page: 42, note: "Hành trình gửi/nhận Email và truy vấn DNS phân cấp Root -> TLD -> Authoritative" },
        { title: "Bài tập Chương 2: Phân tích gói tin HTTP Wireshark (Bài 2.1 & 2.2)", page: 60, note: "Trang 60–61: Bài tập đọc hiểu bản tin HTTP GET & HTTP Response thực tế" }
      ],
      syllabusItems: [
        {
          id: "2.1",
          code: "2.1",
          title: "Kiến trúc Ứng dụng Mạng, Giao tiếp Tiến trình & Socket API",
          secNum: "2.1",
          criteria: [
            "So sánh được ưu/nhược điểm của 3 kiến trúc ứng dụng mạng: Client-Server (Web, FTP), Peer-to-Peer P2P (BitTorrent) và Lai (Hybrid: Skype, IM).",
            "Giải thích được khái niệm Tiến trình (Process), vai trò cửa giao tiếp của Socket API giữa tầng Ứng dụng và tầng Giao vận.",
            "Xác định đúng bộ định danh tiến trình trên Internet gồm Địa chỉ IP (32-bit định danh Host) kết hợp với Số hiệu cổng Port (16-bit định danh tiến trình)."
          ]
        },
        {
          id: "2.2",
          code: "2.2",
          title: "Yêu cầu Dịch vụ của Ứng dụng & So sánh Dịch vụ TCP vs UDP",
          secNum: "2.2",
          criteria: [
            "Phân tích được 4 tiêu chí dịch vụ mà ứng dụng cần ở tầng giao vận: Độ tin cậy (Data loss), Thông lượng (Throughput), Độ trễ (Time-sensitivity) và Bảo mật.",
            "Giải thích được tại sao Web (HTTP), FTP, Email (SMTP) bắt buộc chọn TCP (tin cậy, hướng kết nối), trong khi DNS, VoIP, Video hội nghị ưu tiên UDP (nhanh, không bắt tay).",
            "Hiểu rõ cả TCP và UDP trên Internet hiện tại đều không đảm bảo thông lượng tối thiểu hay giới hạn độ trễ cứng."
          ]
        },
        {
          id: "2.3",
          code: "2.3",
          title: "Web và Giao thức HTTP (HyperText Transfer Protocol - RFC 2616)",
          secNum: "2.3",
          criteria: [
            "Tính toán chính xác số RTT cần thiết để tải trang Web gồm HTML + N đối tượng ảnh theo kiểu Non-Persistent HTTP (2 RTT/object) và Persistent HTTP (keep-alive).",
            "Đọc hiểu mọi trường trong bản tin HTTP Request (GET/POST, Host, User-Agent, Connection) và HTTP Response (Status line, Date, Last-Modified, Content-Length) ở Bài tập 2.1 & 2.2 (trang 60–61).",
            "Nhớ chính xác ý nghĩa 5 mã trạng thái (200 OK, 301 Moved Permanently, 400 Bad Request, 404 Not Found, 505) và giải thích cơ chế Cookie cùng Web Cache (Proxy Server)."
          ]
        },
        {
          id: "2.4",
          code: "2.4",
          title: "Truyền tập tin FTP, Thư điện tử (SMTP, POP3, IMAP) & Hệ thống tên miền DNS",
          secNum: "2.4",
          criteria: [
            "Phân biệt kênh điều khiển và kênh dữ liệu của FTP với cách truyền thông điệp HTTP.",
            "Vẽ được hành trình bức thư điện tử từ Alice tới Bob: dùng SMTP (TCP port 25 - giao thức ĐẨY/Push) để gửi/chuyển tiếp thư, và dùng POP3/IMAP/HTTP (giao thức KÉO/Pull) để đọc thư.",
            "Mô tả được cây phân cấp 3 tầng máy chủ DNS (Root -> TLD -> Authoritative) cùng Local DNS Server, và phân biệt truy vấn tuần tự (Iterative) với truy vấn đệ quy (Recursive)."
          ]
        }
      ],
      summary: "Hiểu rõ kiến trúc ứng dụng mạng (Client-Server, P2P, Lai), giao tiếp tiến trình qua Socket (IP + Port), lựa chọn dịch vụ TCP/UDP, và nắm vững 4 giao thức cốt lõi: HTTP, FTP, SMTP/POP3/IMAP, và DNS.",
      outcomes: [
        "Phân biệt 3 kiến trúc ứng dụng: Client-Server (Web, FTP), Peer-to-Peer P2P (BitTorrent) và Mô hình Lai (Skype, Instant Messaging).",
        "Giải thích cơ chế định danh tiến trình bằng cặp (Địa chỉ IP 32-bit + Cổng Port 16-bit) thông qua giao diện lập trình Socket API.",
        "Phân tích chi tiết giao thức Web HTTP (Stateless, Non-persistent 2 RTT vs Persistent, cấu trúc bản tin Request/Response, mã trạng thái, Web Cache/Proxy).",
        "So sánh sự khác biệt giữa HTTP, FTP (2 kết nối song song port 21 & 20), Email (SMTP đẩy thư vs POP3/IMAP kéo thư) và Hệ thống tên miền DNS (Truy vấn tuần tự vs đệ quy qua Root, TLD, Authoritative)."
      ],
      bridgeNote: {
        title: "Liên hệ trực tiếp với kỹ năng Frontend của em",
        text: "Mỗi khi em gọi hàm fetch('https://api.../users') trong JavaScript hay gõ URL lên trình duyệt: (1) Trình duyệt gọi DNS (UDP port 53) đổi tên miền ra IP; (2) Mở TCP Socket tới cổng 80/443 của Server; (3) Gửi chuỗi văn bản ASCII HTTP Request; (4) Nhận lại HTTP Response (200 OK, 404 Not Found...) để render DOM!"
      },
      diagrams: ["ch2_arch_socket", "ch2_http", "ch2_dns_email"],
      theory: [
        {
          num: "2.1",
          title: "Kiến trúc Ứng dụng Mạng, Giao tiếp Tiến trình & Socket API",
          html: String.raw`
            <p>Các ứng dụng mạng chỉ chạy trên các <strong>Hệ thống đầu cuối (End Systems / Hosts)</strong>, hoàn toàn không cần viết phần mềm chạy trên các Router ở lõi mạng!</p>
            <ul>
              <li><strong>3 Kiến trúc ứng dụng:</strong>
                <ul>
                  <li><strong>Client-Server:</strong> <em>Server</em> luôn bật (always-on), có địa chỉ IP tĩnh cố định, phục vụ nhiều <em>Client</em>. Các Client không giao tiếp trực tiếp với nhau (VD: Web, FTP, Email).</li>
                  <li><strong>Peer-to-Peer (P2P):</strong> Không phụ thuộc máy chủ trung tâm; các máy ngang hàng (Peers) vừa là client vừa là server giao tiếp trực tiếp với nhau, có khả năng tự mở rộng (self-scalability) nhưng khó quản lý vì IP thay đổi liên tục.</li>
                  <li><strong>Kiến trúc Lai (Hybrid):</strong> Dùng Server trung tâm để đăng nhập/xác thực/tìm kiếm, sau đó các Client kết nối trực tiếp P2P để truyền dữ liệu/thoại (VD: Skype, chat trực tuyến).</li>
                </ul>
              </li>
              <li><strong>Tiến trình (Process) &amp; Socket API:</strong> Chương trình đang chạy trên HĐH gọi là tiến trình. Tiến trình đẩy/nhận thông điệp qua mạng thông qua một "cánh cửa" phần mềm gọi là <strong>Socket</strong> (Giao diện lập trình ứng dụng API giữa Tầng Ứng dụng và Tầng Giao vận).</li>
              <li><strong>Định danh tiến trình nhận = Địa chỉ IP + Số hiệu cổng (Port Number):</strong>
                <ul>
                  <li><strong>Địa chỉ IP (32-bit):</strong> Xác định duy nhất máy tính (Host) trên Internet.</li>
                  <li><strong>Port Number (16-bit):</strong> Xác định đúng tiến trình nào bên trong Host đó (VD: Web Server dùng port <code>80</code>, Mail Server SMTP dùng port <code>25</code>, FTP dùng port <code>21</code> cho điều khiển, DNS dùng port <code>53</code>).</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          num: "2.2",
          title: "Yêu cầu Dịch vụ của Ứng dụng & So sánh Dịch vụ TCP vs UDP",
          html: String.raw`
            <p>Một ứng dụng mạng có thể cần 4 tiêu chí từ tầng giao vận: <strong>(1) Truyền dữ liệu tin cậy (Không mất mát - No loss)</strong>, <strong>(2) Thông lượng (Throughput)</strong>, <strong>(3) Thời gian/Độ trễ (Time-Sensitive)</strong>, và <strong>(4) An toàn bảo mật</strong>.</p>
            <ul>
              <li><strong>Dịch vụ TCP:</strong> Hướng kết nối (bắt tay trước khi truyền), truyền dữ liệu <strong>tin cậy 100%</strong>, có điều khiển luồng và điều khiển tắc nghẽn. <em>Dùng cho:</em> Web (HTTP), Email (SMTP), Truyền file (FTP), Telnet. (Để bảo mật thì bọc thêm tầng TLS/SSL trên TCP &rarr; HTTPS).</li>
              <li><strong>Dịch vụ UDP:</strong> Không hướng kết nối, truyền <strong>không tin cậy</strong>, không điều khiển luồng/tắc nghẽn nhưng <strong>nhanh, không mất thời gian bắt tay</strong>. <em>Dùng cho:</em> DNS, Thoại Internet (VoIP), Video hội nghị, Game thời gian thực (chấp nhận mất vài gói tin còn hơn bị trễ).</li>
              <li><em>Lưu ý quan trọng:</em> Cả TCP và UDP của Internet hiện tại <strong>KHÔNG đảm bảo</strong> mức thông lượng tối thiểu hay giới hạn độ trễ cứng.</li>
            </ul>
          `
        },
        {
          num: "2.3",
          title: "Web và Giao thức HTTP (HyperText Transfer Protocol - RFC 2616)",
          html: String.raw`
            <p>Một trang Web gồm 1 file HTML cơ sở và nhiều <strong>đối tượng (objects)</strong> (ảnh JPEG, file CSS, JS...) được định vị bằng địa chỉ <strong>URL</strong> gồm 2 phần: <code>Tên máy chủ (Hostname)</code> + <code>Đường dẫn (Path)</code>. Ví dụ: <code>http://www.someSchool.edu/someDepartment/picture.gif</code> có Hostname là <code>www.someSchool.edu</code> và Path là <code>/someDepartment/picture.gif</code>.</p>
            <ul>
              <li><strong>Đặc điểm cốt lõi của HTTP:</strong> Sử dụng <strong>TCP (cổng 80)</strong> và là giao thức <strong>Không trạng thái (Stateless)</strong> – Server không lưu bất kỳ thông tin gì về các yêu cầu trước đó của Client.</li>
              <li><strong>Phân biệt Kết nối Non-Persistent vs Persistent HTTP:</strong>
                <ul>
                  <li><strong>Non-Persistent HTTP (HTTP/1.0 - Không giữ kết nối):</strong> Mỗi kết nối TCP chỉ tải <strong>tối đa 1 đối tượng</strong> rồi đóng ngay. Thời gian tải 1 đối tượng = <code>2 × RTT + Thời gian truyền file</code> (1 RTT để bắt tay TCP 3 bước, 1 RTT để gửi HTTP GET và nhận byte đầu tiên). Nếu trang HTML tham chiếu tới 10 bức ảnh (tải tuần tự) &rarr; phải mở 11 kết nối TCP, tốn <strong>$11 \times 2 = 22\text{ RTT}$</strong>!</li>
                  <li><strong>Persistent HTTP (HTTP/1.1 mặc định - Giữ kết nối <code>Connection: keep-alive</code>):</strong> Server giữ nguyên kết nối TCP mở sau khi gửi phản hồi; nhiều đối tượng (HTML + 10 ảnh) được gửi liên tiếp trên <strong>cùng 1 kết nối TCP duy nhất</strong>. Chỉ mất 1 RTT bắt tay TCP ban đầu!</li>
                </ul>
              </li>
              <li><strong>Khuôn dạng bản tin HTTP (Định dạng văn bản ASCII, mỗi dòng kết thúc bằng <code>\r\n</code> - CR LF):</strong>
                <ul>
                  <li><strong>HTTP Request:</strong> Dòng đầu là <em>Request Line</em> (<code>Method URL Version\r\n</code>, VD: <code>GET /index.html HTTP/1.1\r\n</code>), theo sau là các dòng <em>Header lines</em> (<code>Host: ...</code>, <code>Connection: ...</code>, <code>User-Agent: ...</code>), một <strong>dòng trống <code>\r\n</code></strong> báo hiệu hết Header, và cuối cùng là <em>Entity Body</em> (rỗng với GET, chứa dữ liệu form/JSON với POST).</li>
                  <li><strong>HTTP Response:</strong> Dòng đầu là <em>Status Line</em> (<code>Version Status-Code Phrase\r\n</code>, VD: <code>HTTP/1.1 200 OK\r\n</code>), các dòng <em>Header lines</em> (<code>Date:</code> thời điểm server tạo phản hồi, <code>Last-Modified:</code> thời điểm file được sửa lần cuối, <code>Content-Length:</code> số byte của phần thân dữ liệu, <code>Content-Type:</code>), dòng trống <code>\r\n</code>, và <em>Entity Body</em> (nội dung file HTML/ảnh).</li>
                </ul>
              </li>
              <li><strong>5 Mã trạng thái HTTP bắt buộc thuộc lòng:</strong>
                <code>200 OK</code> (Thành công), <code>301 Moved Permanently</code> (Chuyển hướng vĩnh viễn sang URL mới trong trường Location), <code>400 Bad Request</code> (Server không hiểu cú pháp request), <code>404 Not Found</code> (Không tìm thấy tài liệu trên server), <code>505 HTTP Version Not Supported</code>.</li>
              <li><strong>Bộ đệm Web (Web Cache / Proxy Server):</strong> Vừa đóng vai trò Server (với trình duyệt nội bộ) vừa là Client (với Server gốc). Nếu có sẵn bản sao (<em>Cache Hit</em>) thì trả ngay giúp <strong>giảm thời gian đáp ứng</strong> và <strong>giảm lưu lượng nghẽn trên đường truyền truy cập ra Internet</strong> của tổ chức.</li>
            </ul>
          `
        },
        {
          num: "2.4",
          title: "Truyền tập tin FTP, Thư điện tử (SMTP, POP3, IMAP) & Hệ thống tên miền DNS",
          html: String.raw`
            <ul>
              <li><strong>Giao thức truyền file FTP (RFC 959):</strong>
                <ul>
                  <li>Khác hẳn HTTP, FTP sử dụng <strong>2 kết nối TCP song song riêng biệt (Out-of-band control)</strong>:
                    <strong>(1) Kết nối điều khiển (Port 21)</strong> để gửi lệnh xác thực và điều hướng;
                    <strong>(2) Kết nối dữ liệu</strong> dùng để truyền tệp hoặc danh sách thư mục. Ở chế độ chủ động, cổng nguồn mặc định trên máy chủ là 20. Ở chế độ thụ động, máy chủ thông báo cổng dữ liệu để máy khách kết nối.</li>
                  <li>FTP là giao thức <strong>Có trạng thái (Stateful)</strong>: Server phải ghi nhớ thư mục hiện hành và trạng thái đăng nhập của user.</li>
                  <li>Các lệnh ASCII: <code>USER username</code>, <code>PASS password</code>, <code>LIST</code> (lấy danh sách file qua kết nối dữ liệu), <code>RETR filename</code> (tải file về - get), <code>STOR filename</code> (đẩy file lên - put). Mã phản hồi: <code>331</code> (Username OK, cần password), <code>125</code> (Data connection open), <code>425</code> (Can't open data connection), <code>452</code> (Error writing file).</li>
                </ul>
              </li>
              <li><strong>Thư điện tử (Electronic Mail):</strong> Gồm 3 thành phần: <em>User Agent (UA)</em>, <em>Mail Server</em> (chứa Hộp thư Mailbox &amp; Hàng đợi gửi Message Queue), và giao thức <strong>SMTP (TCP Port 25)</strong>.
                <ul>
                  <li><strong>So sánh SMTP với HTTP:</strong> Cả hai đều dùng lệnh/phản hồi ASCII và dùng kết nối Persistent. Nhưng <strong>HTTP là giao thức KÉO (Pull protocol)</strong> và mỗi object đặt trong 1 bản tin riêng; còn <strong>SMTP là giao thức ĐẨY (Push protocol)</strong>, yêu cầu mã hóa <strong>ASCII 7-bit</strong>, kết thúc bản tin bằng <code>CRLF.CRLF</code> và gộp nhiều objects vào chung 1 bản tin.</li>
                  <li><strong>Tại sao bước cuối Bob đọc thư không dùng SMTP?</strong> Vì SMTP là giao thức ĐẨY, để Bob chủ động KÉO thư từ Mail Server của Bob về máy cá nhân, Bob phải dùng giao thức truy cập thư: <strong>POP3</strong> (tải thư về và không quản lý thư mục trên server), <strong>IMAP</strong> (quản lý, đồng bộ thư mục ngay trên server), hoặc <strong>HTTP</strong> (Webmail như Gmail).</li>
                </ul>
              </li>
              <li><strong>Hệ thống tên miền DNS (Domain Name System - UDP Port 53):</strong>
                <ul>
                  <li>Là cơ sở dữ liệu <strong>phân tán và phân cấp 3 tầng</strong> để ánh xạ Tên miền &harr; Địa chỉ IP:
                    <strong>(1) Root DNS Servers</strong> (13 cụm gốc) &rarr;
                    <strong>(2) Top-Level Domain (TLD) Servers</strong> (quản lý <code>.com, .org, .edu, .vn</code>...) &rarr;
                    <strong>(3) Authoritative DNS Servers</strong> (máy chủ tên miền có thẩm quyền của từng tổ chức như <code>tlu.edu.vn</code>).</li>
                  <li><strong>Resolver</strong> thay máy khách tìm bản ghi DNS. Nó có thể lưu kết quả theo TTL của bản ghi để giảm thời gian chờ và số lần hỏi lại các máy chủ DNS.</li>
                  <li><strong>Truy vấn tuần tự (Iterative - Thực tế sử dụng):</strong> Local DNS lần lượt hỏi Root &rarr; Root chỉ sang TLD &rarr; hỏi TLD &rarr; TLD chỉ sang Authoritative &rarr; hỏi Authoritative lấy IP. <strong>Truy vấn đệ quy (Recursive):</strong> Nút trước tự đi hỏi nút sau giúp (ít dùng ở tầng Root vì gây quá tải).</li>
                </ul>
              </li>
            </ul>
          `
        }
      ],
      rubric: [
        "Giải thích được tại sao bản tin HTTP GET ở tầng ứng dụng chỉ chứa tên miền (Host:) mà KHÔNG chứa địa chỉ IP của máy gửi hay máy nhận (địa chỉ IP nằm ở tiêu đề gói IP Datagram tầng 3!).",
        "Phân biệt cách FTP giữ trạng thái phiên và tách riêng kết nối dữ liệu với cách HTTP gửi yêu cầu và phản hồi.",
        "Chỉ ra đúng vai trò của SMTP (đẩy thư từ UA -> Mail Server gửi -> Mail Server nhận) và POP3/IMAP/HTTP (kéo thư từ Mail Server nhận về UA người nhận).",
        "Vẽ và đánh số đúng 8 bước truy vấn DNS tuần tự (Iterative) từ máy trạm cis.poly.edu tìm IP của gaia.cs.umass.edu."
      ],
      exercises: [
        {
          id: "c2-ex1",
          badge: "Bài tập 2.1 (Trang 60 Slide Chương 2)",
          title: "Phân tích bản tin HTTP GET bắt từ phần mềm Wireshark",
          problem: String.raw`
            <p>Cho chuỗi các ký tự mà phần mềm Wireshark đã ghi lại khi trình duyệt gửi bản tin HTTP GET (ký tự <code>&lt;cr&gt;&lt;lf&gt;</code> là về đầu dòng và xuống dòng):</p>
            <div class="code-block"><pre>GET /cs453/index.html HTTP/1.1&lt;cr&gt;&lt;lf&gt;
Host: gaia.cs.umass.edu&lt;cr&gt;&lt;lf&gt;
User-Agent: Mozilla/5.0 (Windows;U; Windows NT 5.1; en-US; rv:1.7.2) Gecko/20040804 Netscape/7.2 (ax)&lt;cr&gt;&lt;lf&gt;
Accept: text/xml, application/xml, application/xhtml+xml, text/html;q=0.9, text/plain;q=0.8,image/png,*/*;q=0.5&lt;cr&gt;&lt;lf&gt;
Accept-Language: en-us,en;q=0.5&lt;cr&gt;&lt;lf&gt;
Accept-Encoding: zip,deflate&lt;cr&gt;&lt;lf&gt;
Accept-Charset: ISO-8859-1,utf-8;q=0.7,*;q=0.7&lt;cr&gt;&lt;lf&gt;
Keep-Alive: 300&lt;cr&gt;&lt;lf&gt;
Connection: keep-alive&lt;cr&gt;&lt;lf&gt;&lt;cr&gt;&lt;lf&gt;</pre></div>
            <ol type="a">
              <li>Xác định địa chỉ URL đầy đủ của văn bản mà trình duyệt đã yêu cầu?</li>
              <li>Chỉ ra phiên bản của HTTP mà trình duyệt đang dùng?</li>
              <li>Trình duyệt yêu cầu kết nối kiểu non-persistent hay persistent? Vì sao?</li>
              <li>Xác định địa chỉ IP của nút mạng mà trình duyệt đang chạy?</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>a) Địa chỉ URL đầy đủ:</strong> Ghép trường <code>Host: gaia.cs.umass.edu</code> và đường dẫn trong dòng GET <code>/cs453/index.html</code>:
                <br/>&rarr; <code>http://gaia.cs.umass.edu/cs453/index.html</code></li>
              <li><strong>b) Phiên bản HTTP:</strong> Trình duyệt đang dùng phiên bản <strong><code>HTTP/1.1</code></strong> (ghi ở cuối dòng Request Line đầu tiên).</li>
              <li><strong>c) Kiểu kết nối:</strong> Trình duyệt yêu cầu kết nối kiểu <strong>Persistent (giữ kết nối)</strong>, vì có dòng tiêu đề <code>Connection: keep-alive</code> (và <code>Keep-Alive: 300</code>).</li>
              <li><strong>d) Địa chỉ IP của máy chạy trình duyệt (Câu hỏi phân loại sinh viên giỏi!):</strong>
                <br/><strong>Không thể xác định được</strong> chỉ từ nội dung bản tin HTTP này! Vì bản tin HTTP thuộc <strong>Tầng Ứng dụng</strong> (chỉ chứa thông tin về tên miền và tài nguyên Web), còn địa chỉ IP nguồn của máy khách nằm ở phần tiêu đề <strong>IP Header của Tầng Mạng (Network Layer)</strong> bên dưới.</li>
            </ul>
          `
        },
        {
          id: "c2-ex2",
          badge: "Bài tập 2.2 (Trang 61 Slide Chương 2)",
          title: "Phân tích bản tin phản hồi HTTP Response từ Server",
          problem: String.raw`
            <p>Đoạn văn bản dưới đây là phản hồi của Server khi nhận được gói tin HTTP GET trong Bài 2.1:</p>
            <div class="code-block"><pre>HTTP/1.1 200 OK&lt;cr&gt;&lt;lf&gt;
Date: Tue, 07 Mar 2008 12:39:45GMT&lt;cr&gt;&lt;lf&gt;
Server: Apache/2.0.52 (Fedora)&lt;cr&gt;&lt;lf&gt;
Last-Modified: Sat, 10 Dec 2005 18:27:46 GMT&lt;cr&gt;&lt;lf&gt;
ETag: "526c3-f22-a88a4c80"&lt;cr&gt;&lt;lf&gt;
Accept-Ranges: bytes&lt;cr&gt;&lt;lf&gt;
Content-Length: 3874&lt;cr&gt;&lt;lf&gt;
Keep-Alive: timeout=max=100&lt;cr&gt;&lt;lf&gt;
Connection: Keep-Alive&lt;cr&gt;&lt;lf&gt;
Content-Type: text/html; charset=ISO-8859-1&lt;cr&gt;&lt;lf&gt;&lt;cr&gt;&lt;lf&gt;&lt;!doctype html public "-//w3c//dtd html 4.0 transitional//en"&gt;&lt;lf&gt;&lt;html&gt;&lt;lf&gt;&lt;head&gt;... &lt;bỏ qua các phần sau&gt;</pre></div>
            <ol type="a">
              <li>Server có tìm thấy văn bản được yêu cầu hay không? Dựa vào đâu?</li>
              <li>Xác định thời gian mà văn bản trả lời được cung cấp (gửi đi)?</li>
              <li>Xác định thời gian cuối cùng mà văn bản được chỉnh sửa trên Server?</li>
              <li>Xác định tổng số byte của văn bản (tài liệu HTML) được trả lời?</li>
              <li>Xác định 5 byte đầu tiên trong phần thân văn bản trả lời?</li>
              <li>Có phải Server đồng ý chấp nhận kiểu kết nối persistent không?</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>a) Server CÓ tìm thấy văn bản:</strong> Dựa vào mã trạng thái <strong><code>200 OK</code></strong> ở dòng Status Line đầu tiên.</li>
              <li><strong>b) Thời gian văn bản trả lời được cung cấp:</strong> Xem trường <code>Date</code> &rarr; <strong><code>Tue, 07 Mar 2008 12:39:45 GMT</code></strong>.</li>
              <li><strong>c) Thời gian cuối cùng văn bản được sửa đổi:</strong> Xem trường <code>Last-Modified</code> &rarr; <strong><code>Sat, 10 Dec 2005 18:27:46 GMT</code></strong>.</li>
              <li><strong>d) Số byte trong văn bản trả lời:</strong> Xem trường <code>Content-Length</code> &rarr; <strong><code>3874 bytes</code></strong>.</li>
              <li><strong>e) 5 byte (ký tự ASCII) đầu tiên của văn bản trả lời:</strong> Ngay sau cặp xuống dòng kép kết thúc Header <code>&lt;cr&gt;&lt;lf&gt;&lt;cr&gt;&lt;lf&gt;</code> là phần Entity Body bắt đầu bằng chuỗi <code>&lt;!doctype...</code>. Do đó 5 byte đầu tiên chính là 5 ký tự: <strong><code>&lt;!doc</code></strong>.</li>
              <li><strong>f) Server CÓ chấp nhận kết nối persistent:</strong> Dựa vào trường <code>Connection: Keep-Alive</code> (và <code>Keep-Alive: timeout=max=100</code>) trong phản hồi của Server.</li>
            </ul>
          `
        },
        {
          id: "c2-ex3",
          badge: "Bài tập 2.3 (Bài toán RTT kinh điển)",
          title: "Tính tổng thời gian tải trang Web theo Non-Persistent vs Persistent HTTP",
          problem: String.raw`
            <p>Giả sử người dùng nhấp vào liên kết mở trang <code>www.someSchool.edu/someDepartment/index.html</code>. Địa chỉ IP của máy chủ chưa có trong bộ nhớ đệm cục bộ nên cần truy vấn qua $n$ máy chủ DNS với thời gian khứ hồi lần lượt là $RTT_1, RTT_2, \dots, RTT_n$.</p>
            <p>Biết trang HTML cơ sở rất nhỏ (thời gian truyền file xấp xỉ bằng 0) và chứa tham chiếu tới <strong>8 bức ảnh nhỏ</strong> nằm trên cùng máy chủ đó. Gọi $RTT_0$ là thời gian khứ hồi giữa trình duyệt và Web Server. Tính tổng thời gian từ lúc bấm chuột đến khi nhận xong toàn bộ trang web trong 2 trường hợp:</p>
            <ol type="a">
              <li>Sử dụng <strong>Non-Persistent HTTP</strong> không có kết nối song song (trình duyệt tải tuần tự từng đối tượng).</li>
              <li>Sử dụng <strong>Persistent HTTP</strong> (gửi tuần tự từng yêu cầu trên cùng 1 kết nối TCP).</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Thời gian phân giải DNS ban đầu:</strong> $T_{DNS} = RTT_1 + RTT_2 + \dots + RTT_n$.</li>
              <li><strong>Tổng số đối tượng cần tải:</strong> $1\text{ file HTML} + 8\text{ file ảnh} = 9\text{ đối tượng (objects)}$.</li>
              <li><strong>a) Với Non-Persistent HTTP (tuần tự):</strong>
                <br/>Mỗi đối tượng cần mở 1 kết nối TCP mới ($1\ RTT_0$) và gửi GET/nhận đối tượng ($1\ RTT_0$), tức là tốn $2\ RTT_0$ cho mỗi đối tượng.
                <br/>Với 9 đối tượng: $T_{HTTP} = 9 \times 2\ RTT_0 = 18\ RTT_0$.
                <br/>&rarr; <strong>Tổng thời gian:</strong> $T = RTT_1 + RTT_2 + \dots + RTT_n + \mathbf{18\ RTT_0}$.
              </li>
              <li><strong>b) Với Persistent HTTP (giữ kết nối TCP):</strong>
                <br/>Chỉ mất <strong>$1\ RTT_0$</strong> duy nhất ban đầu để bắt tay TCP. Sau đó mất $1\ RTT_0$ tải file HTML, và $8\ RTT_0$ để tải tuần tự 8 ảnh trên kết nối đã mở (hoặc chỉ $1\ RTT_0$ nếu dùng Pipelining gửi đồng thời 8 request!).
                <br/>&rarr; <strong>Tổng thời gian (Persistent không pipeline):</strong> $T = RTT_1 + \dots + RTT_n + 1\ RTT_0\text{ (TCP)} + 9\ RTT_0 = RTT_1 + \dots + RTT_n + \mathbf{10\ RTT_0}$.
                <br/>&rarr; <strong>Tổng thời gian (Persistent có pipeline):</strong> $T = RTT_1 + \dots + RTT_n + \mathbf{3\ RTT_0}$.
              </li>
            </ul>
          `
        }
      ],
      quizzes: [
        {
          q: "Để xác định chính xác một tiến trình ứng dụng đang chạy trên một Host đích từ xa, gói tin cần có bộ thông tin địa chỉ nào?",
          options: [
            "Chỉ cần Địa chỉ MAC 48-bit của card mạng.",
            "Địa chỉ IP của Host đích và Số hiệu cổng (Port Number) gắn với Socket của tiến trình đó.",
            "Tên miền URL và mã trạng thái HTTP.",
            "Chỉ cần Địa chỉ IPv4 32-bit của Host đích."
          ],
          correct: 1,
          explain: "Một Host (xác định bởi địa chỉ IP) có thể chạy hàng chục ứng dụng mạng cùng lúc. Do đó cần thêm Port Number (16-bit) để giao đúng dữ liệu cho Socket của tiến trình nhận."
        },
        {
          q: "Điểm khác biệt cơ bản giữa giao thức FTP và giao thức HTTP là gì?",
          options: [
            "HTTP dùng UDP còn FTP dùng TCP.",
            "FTP duy trì trạng thái phiên và dùng kết nối riêng cho dữ liệu. HTTP gửi tiêu đề và dữ liệu trong cùng thông điệp và có ngữ nghĩa phi trạng thái.",
            "HTTP chỉ truyền được văn bản còn FTP chỉ truyền được hình ảnh.",
            "FTP không cần xác thực người dùng còn HTTP bắt buộc xác thực."
          ],
          correct: 1,
          explain: "FTP tách riêng kết nối điều khiển (port 21) và kết nối dữ liệu (cổng nguồn mặc định 20 ở chế độ chủ động), đồng thời FTP server lưu trạng thái thư mục hiện tại và tài khoản đăng nhập của người dùng."
        },
        {
          q: "Khi Alice gửi một email cho Bob (bob@someschool.edu), các giao thức nào lần lượt được sử dụng trên hành trình của bức thư?",
          options: [
            "POP3 từ Alice tới Mail Server của Alice -> SMTP giữa hai Mail Server -> SMTP từ Mail Server của Bob về máy Bob.",
            "SMTP từ Alice tới Mail Server của Alice -> SMTP từ Mail Server của Alice tới Mail Server của Bob -> POP3/IMAP/HTTP để Bob lấy thư về đọc.",
            "HTTP trên toàn bộ các chặng giữa các Mail Server.",
            "FTP để đẩy file thư và DNS để đọc nội dung thư."
          ],
          correct: 1,
          explain: "SMTP là giao thức ĐẨY (Push), dùng để gửi thư từ UA của Alice lên Mail Server của Alice và chuyển tiếp sang Mail Server của Bob. Để Bob KÉO (Pull) thư về đọc, Bob dùng POP3, IMAP hoặc HTTP."
        },
        {
          q: "Trong hệ thống tên miền DNS phân cấp, máy chủ nào lưu giữ bản ghi chính thức ánh xạ tên miền (ví dụ www.tlu.edu.vn) sang địa chỉ IP của các máy chủ thuộc tổ chức đó?",
          options: [
            "Root DNS Server",
            "Top-Level Domain (TLD) DNS Server",
            "Authoritative DNS Server (Máy chủ DNS có thẩm quyền của tổ chức)",
            "DHCP Server"
          ],
          correct: 2,
          explain: "Root chỉ biết địa chỉ TLD (.vn, .edu); TLD chỉ biết địa chỉ Authoritative DNS; còn Authoritative DNS Server của tổ chức mới là nơi lưu bản ghi IP chính thức của các host (web, mail) thuộc tổ chức đó."
        }
      ]
    },

    // =========================================================================
    // CHƯƠNG 3
    // =========================================================================
    {
      id: 3,
      chip: "03",
      title: "Chương 3: Tầng Giao vận (Transport Layer)",
      shortTitle: "Tầng Giao vận (UDP, RDT, TCP)",
      pdfFile: "../MMT-Chuong3-v2.pdf",
      slideCount: 68,
      duration: "9 tiết LT + 4 tiết BT",
      clo: "CLO3 · CLO4",
      lecturerAct: "Thuyết giảng cơ chế Dồn kênh/Phân kênh theo Port, cấu trúc gói UDP 8-byte và thuật toán cộng bù 1 Internet Checksum; phân tích máy trạng thái truyền tin cậy (rdt1.0 -> rdt3.0), hiệu năng Pipeline (GBN vs SR) và toàn bộ hoạt động của TCP (Seq/Ack, Bắt tay 3 bước, rwnd & cwnd).",
      studentAct: "Làm chủ 7 bài tập tính & kiểm tra Internet Checksum (nhị phân/Hexa) và đóng gói/giải mã gói tin UDP từ chuỗi ASCII (trang 21–23), giải bài tập phân kênh Telnet (trang 67) và bài toán điều khiển tắc nghẽn TCP (Slow-Start, Congestion Avoidance, Timeout vs 3 Dup ACKs).",
      pdfBookmarks: [
        { title: "3.1 Tổng quan Tầng Giao vận & Dồn kênh / Phân kênh (Mux / Demux)", page: 2, note: "Truyền thông Process-to-Process, dải Port 0–65535, phân kênh UDP (2-tuple) vs TCP (4-tuple)" },
        { title: "3.2 Giao thức UDP (Header 8-byte) & Thuật toán Internet Checksum 16-bit", page: 16, note: "4 trường tiêu đề UDP và quy tắc cộng nhị phân có nhớ quay vòng lấy bù 1" },
        { title: "Bài tập UDP & Internet Checksum (Bài 1 – 7 & Bảng mã ASCII)", page: 21, note: "Trang 21–23: 7 bài tập tính Checksum nhị phân/Hexa và đóng gói/giải mã gói UDP" },
        { title: "3.3 Nguyên lý Truyền dữ liệu tin cậy (rdt1.0 -> rdt3.0)", page: 24, note: "Xử lý lỗi bit và mất gói bằng Checksum, ACK/NAK, Sequence Number và Timer" },
        { title: "3.4 Giao thức Pipeline: Go-Back-N (GBN) vs Selective Repeat (SR)", page: 37, note: "So sánh hiệu suất Stop-and-Wait với Pipeline và cơ chế trượt cửa sổ GBN vs SR" },
        { title: "3.5 Giao thức TCP: Cấu trúc Segment, Số thứ tự Byte (Seq/Ack) & Bắt tay 3 bước", page: 44, note: "Tiêu đề TCP 20B, quy tắc đánh số Seq/Ack theo luồng byte và thiết lập/đóng kết nối" },
        { title: "3.6 Điều khiển luồng (rwnd), Điều khiển tắc nghẽn TCP (cwnd) & Bài tập cuối chương", page: 56, note: "Trang 56–67: Slow-Start, Congestion Avoidance, Timeout/3 Dup ACKs & Bài tập Telnet trang 67" }
      ],
      syllabusItems: [
        {
          id: "3.1",
          code: "3.1",
          title: "Tổng quan Tầng Giao vận, Dồn kênh (Multiplexing) & Phân kênh (Demultiplexing)",
          secNum: "3.1",
          criteria: [
            "Phân biệt rõ vai trò của Tầng Mạng (giao tiếp Host-to-Host) và Tầng Giao vận (giao tiếp Process-to-Process thông qua Socket và Port Number).",
            "Nhớ chính xác 3 phân vùng số hiệu cổng 16-bit: Well-Known Ports (0–1023: HTTP 80, SMTP 25, Telnet 23, DNS 53, FTP 20/21), Registered (1024–49151) và Dynamic/Private (49152–65535).",
            "Giải thích được sự khác biệt giữa Phân kênh UDP (dựa vào bộ 2 thông số: Dest IP, Dest Port) và Phân kênh TCP (dựa vào bộ 4 thông số: Source IP, Source Port, Dest IP, Dest Port) qua bài tập Telnet trang 67."
          ]
        },
        {
          id: "3.2",
          code: "3.2",
          title: "Giao thức UDP (RFC 768) & Thuật toán Internet Checksum 16-bit",
          secNum: "3.2",
          criteria: [
            "Vẽ được cấu trúc gói tin UDP Segment Header cố định 8 bytes (4 trường × 16-bit: Source Port, Dest Port, Length = 8 + Data_bytes, Checksum).",
            "Thực hiện chính xác phép cộng từ 16-bit (nhị phân và Hexa) có cộng quay vòng bit nhớ tràn (wrap-around carry) rồi đảo bit lấy Bù 1 để tìm Checksum (Bài 1–5 trang 21–22).",
            "Đóng gói hoàn chỉnh thông điệp ASCII (ví dụ '<!do') thành gói tin UDP 32-bit/dòng và giải mã ngược gói tin UDP nhị phân ở phía nhận để tìm Port, dịch vụ, kích thước Data và kiểm tra lỗi (Bài 6–7 trang 22)."
          ]
        },
        {
          id: "3.3",
          code: "3.3",
          title: "Nguyên lý Truyền dữ liệu tin cậy (rdt1.0 -> rdt3.0) & Pipeline (Go-Back-N vs Selective Repeat)",
          secNum: "3.3",
          criteria: [
            "Trình bày được vai trò của từng cơ chế trong tiến hóa rdt1.0 -> rdt3.0: Checksum (phát hiện lỗi bit), ACK/NAK, Sequence Number (chống trùng gói khi ACK lỗi), Duplicate ACK và Timer (xử lý mất gói).",
            "Tính được hiệu suất sử dụng đường truyền U_sender của Stop-and-Wait so với kỹ thuật Pipeline gửi liên tiếp N gói.",
            "So sánh rành mạch Go-Back-N (ACK tích lũy, hủy gói sai thứ tự, Timeout truyền lại toàn bộ từ gói n) và Selective Repeat (ACK riêng lẻ, lưu đệm gói sai thứ tự, chỉ truyền lại gói mất)."
          ]
        },
        {
          id: "3.4",
          code: "3.4",
          title: "Giao thức TCP: Segment Header, Seq/Ack, Bắt tay 3 bước, Điều khiển luồng & Tắc nghẽn",
          secNum: "3.4",
          criteria: [
            "Xác định đúng Sequence Number (số thứ tự byte đầu tiên của Segment) và Acknowledgement Number (số thứ tự byte tiếp theo đang mong đợi theo cơ chế ACK tích lũy).",
            "Mô tả chi tiết quy trình Bắt tay 3 bước (SYN -> SYNACK -> ACK) để thiết lập kết nối TCP và quy trình 4 bước (FIN/ACK) để đóng kết nối.",
            "Phân biệt Điều khiển luồng (dùng rwnd bảo vệ bộ đệm bên nhận) và Điều khiển tắc nghẽn (dùng cwnd & threshold qua Slow-Start tăng hàm mũ, Congestion Avoidance tăng tuyến tính +1 MSS, xử lý Timeout vs 3 Duplicate ACKs)."
          ]
        }
      ],
      summary: "Làm chủ cơ chế Dồn kênh/Phân kênh theo Port, cấu trúc gói UDP 8-byte và thuật toán cộng bù 1 Internet Checksum, nguyên lý truyền dữ liệu tin cậy (rdt, Go-Back-N, Selective Repeat) và toàn bộ cơ chế hoạt động của TCP (Seq/Ack, Bắt tay 3 bước, Điều khiển luồng & Tắc nghẽn).",
      outcomes: [
        "Giải thích cơ chế Dồn kênh (Multiplexing tại nút gửi) và Phân kênh (Demultiplexing tại nút nhận) cùng 3 phân vùng số hiệu cổng (Port 0–65535).",
        "Tính toán thành thạo bài toán Internet Checksum 16-bit (nhị phân & Hexa) và đóng gói/giải mã hoàn chỉnh một gói tin UDP từ chuỗi ký tự ASCII.",
        "So sánh hiệu năng Stop-and-Wait với Pipeline và phân biệt rõ cơ chế trượt cửa sổ của Go-Back-N (GBN) với Selective Repeat (SR).",
        "Hiểu sâu cấu trúc TCP Segment (20 bytes), cách tính Sequence Number & ACK Number theo byte, Bắt tay 3 bước, Điều khiển luồng (rwnd) và Điều khiển tắc nghẽn (cwnd, Slow-Start, Congestion Avoidance)."
      ],
      bridgeNote: {
        title: "Liên hệ với Toán tử Bit trong C++ (uint16_t, ~, +)",
        text: "Thuật toán Internet Checksum ở Chương 3 chính là bài toán cộng hai số nguyên không dấu 16-bit (uint16_t) trong C++: nếu tổng vượt quá 0xFFFF (có bit nhớ ở bit thứ 16: sum > 0xFFFF), em lấy (sum & 0xFFFF) + (sum >> 16), sau đó đảo bit bằng toán tử bù 1 (~sum)!"
      },
      diagrams: ["ch3_mux_udp", "ch3_rdt_pipeline", "ch3_tcp_congestion"],
      theory: [
        {
          num: "3.1",
          title: "Tổng quan Tầng Giao vận, Dồn kênh (Multiplexing) & Phân kênh (Demultiplexing)",
          html: String.raw`
            <p>Trong khi <strong>Tầng Mạng</strong> cung cấp kênh truyền logic giữa <strong>các máy tính (Host-to-Host)</strong>, thì <strong>Tầng Giao vận</strong> cung cấp kênh truyền logic giữa <strong>các tiến trình ứng dụng (Process-to-Process)</strong> chạy trên các Host khác nhau (giống như ví dụ 2 bạn Ann và Bill thu gom/phát thư cho 10 em nhỏ trong 2 trại trẻ).</p>
            <ul>
              <li><strong>Dồn kênh (Multiplexing tại nút gửi):</strong> Thu thập dữ liệu từ nhiều Socket của các tiến trình khác nhau, đóng gói thêm tiêu đề tầng giao vận (chứa <code>Source Port</code> và <code>Dest Port</code>) để tạo các <code>Segments</code> rồi đẩy xuống tầng mạng.</li>
              <li><strong>Phân kênh (Demultiplexing tại nút nhận):</strong> Đọc trường <code>Source Port</code> và <code>Dest Port</code> trong tiêu đề Segment để chuyển dữ liệu lên đúng Socket của tiến trình nhận.
                <ul>
                  <li><em>Phân kênh không hướng kết nối (UDP):</em> Socket UDP được định danh bởi <strong>bộ 2 thông số</strong> <code>(Dest IP, Dest Port)</code>. Hai gói tin từ 2 máy khác nhau nhưng gửi tới cùng <code>(Dest IP, Dest Port)</code> sẽ đi vào chung 1 Socket UDP của Server.</li>
                  <li><em>Phân kênh hướng kết nối (TCP):</em> Mỗi kết nối TCP được định danh bởi <strong>bộ 4 thông số</strong> <code>(Source IP, Source Port, Dest IP, Dest Port)</code>. Nhờ đó Web Server (cùng cổng đích 80) vẫn phân biệt và tạo Socket riêng cho từng kết nối của từng Client!</li>
                </ul>
              </li>
              <li><strong>3 Dải địa chỉ cổng (Port Number 16-bit: từ <code>0</code> đến $2^{16}-1 = \mathbf{65535}$):</strong>
                <ol>
                  <li><strong><code>0 – 1023</code> (Well-Known Ports):</strong> Cổng chuẩn quy định sẵn cho các dịch vụ phổ biến (FTP: <code>20, 21</code>; SSH: <code>22</code>; Telnet: <code>23</code>; SMTP: <code>25</code>; DNS: <code>53</code>; TFTP: <code>69</code>; HTTP: <code>80</code>; POP3: <code>110</code>; SNMP: <code>161</code>; HTTPS: <code>443</code>).</li>
                  <li><strong><code>1024 – 49151</code> (Registered Ports):</strong> Cổng đăng ký cho các phần mềm/dịch vụ doanh nghiệp (MS SQL: 1433, HTTP thay thế: 8080...).</li>
                  <li><strong><code>49152 – 65535</code> (Dynamic / Private Ports):</strong> Cổng động được HĐH cấp tự động (ephemeral port) cho tiến trình Client mỗi khi khởi tạo kết nối tới Server.</li>
                </ol>
              </li>
            </ul>
          `
        },
        {
          num: "3.2",
          title: "Giao thức UDP (RFC 768) & Thuật toán Internet Checksum 16-bit",
          html: String.raw`
            <p><strong>UDP (User Datagram Protocol)</strong> là giao thức tối giản, không hướng kết nối (không bắt tay &rarr; không trễ thiết lập), không duy trì trạng thái kết nối, không điều khiển luồng hay tắc nghẽn. UDP chỉ có <strong>2 chức năng cơ bản</strong>: (1) Dồn kênh/Phân kênh theo Port và (2) Kiểm tra lỗi bit bằng Checksum.</p>
            <ul>
              <li><strong>Cấu trúc UDP Segment Header (Cố định 8 Bytes = 64 bits):</strong>
                Gồm đúng 4 trường, mỗi trường dài <strong>16 bits (2 bytes)</strong>:
                <ol>
                  <li><code>Source Port #</code> (16 bits): Cổng tiến trình gửi.</li>
                  <li><code>Destination Port #</code> (16 bits): Cổng tiến trình nhận.</li>
                  <li><code>Length</code> (16 bits): Tổng chiều dài của <strong>toàn bộ gói UDP Segment tính theo Bytes</strong> (<code>Length = 8 bytes Header + Số bytes Data</code>).</li>
                  <li><code>Checksum</code> (16 bits): Giá trị kiểm tra lỗi của toàn bộ gói UDP.</li>
                </ol>
              </li>
              <li><strong>Các bước tính Internet Checksum (Dạng bài tập bắt buộc phải thành thạo!):</strong>
                <ol>
                  <li>Chia toàn bộ các trường của gói tin (hoặc các từ đề bài cho) thành các từ <strong>16-bit</strong> ($W_1, W_2, \dots, W_k$). <em>(Nếu đóng gói thông điệp ASCII có số byte lẻ thì đệm thêm 1 byte <code>00000000</code> vào cuối để chẵn từ 16-bit).</em></li>
                  <li>Cộng nhị phân (hoặc Hexa) các từ 16-bit lại với nhau. <strong>Quy tắc vàng:</strong> Mỗi khi phép cộng sinh ra <strong>bit nhớ tràn ra ngoài bit thứ 16 (carry = 1)</strong>, phải đem <strong>cộng bit 1 đó quay vòng vào vị trí cuối cùng (LSB)</strong> của tổng!</li>
                  <li>Lấy <strong>Bù 1 (1's complement)</strong> của tổng cuối cùng bằng cách đảo tất cả các bit <code>0 &rarr; 1</code> và <code>1 &rarr; 0</code> (trong hệ Hexa: lấy <code>FFFF - Tổng</code>). Kết quả chính là <code>Checksum</code> ghi vào gói tin.</li>
                  <li><strong>Tại phía nhận:</strong> Cộng tất cả các từ 16-bit nhận được <strong>cùng với trường Checksum</strong>. Nếu tổng thu được toàn bit 1 (<code>1111 1111 1111 1111</code> hay <code>FFFF</code>) &rarr; kết luận <em>Không phát hiện lỗi</em>. Nếu có ít nhất một bit <code>0</code> &rarr; <em>Chắc chắn có lỗi bit</em>!</li>
                </ol>
              </li>
            </ul>
          `
        },
        {
          num: "3.3",
          title: "Nguyên lý Truyền dữ liệu tin cậy (rdt1.0 -> rdt3.0) & Pipeline (Go-Back-N vs Selective Repeat)",
          html: String.raw`
            <p>Làm sao xây dựng một kênh truyền tin cậy (<code>rdt</code>) trên một tầng mạng không tin cậy (có thể làm <em>hỏng bit</em> và <em>mất gói tin</em>)?</p>
            <ul>
              <li><strong>Tiến hóa từ rdt1.0 đến rdt3.0:</strong>
                <ul>
                  <li><code>rdt1.0</code>: Kênh hoàn hảo, cứ gửi và nhận.</li>
                  <li><code>rdt2.0</code> (Kênh có lỗi bit): Dùng <strong>Checksum</strong> phát hiện lỗi + báo nhận <strong>ACK</strong> (tốt) và <strong>NAK</strong> (lỗi, yêu cầu truyền lại). <em>Điểm yếu:</em> Nếu chính gói ACK/NAK bị lỗi bit thì bên gửi không biết bên nhận nói gì!</li>
                  <li><code>rdt2.1</code>: Khắc phục lỗi ACK/NAK bằng cách thêm <strong>Số thứ tự gói (Sequence Number 0 và 1)</strong> để bên nhận phát hiện và hủy gói tin truyền lại bị trùng lặp (duplicate).</li>
                  <li><code>rdt2.2</code> (Không dùng NAK): Thay NAK bằng cách gửi <strong>ACK lặp (Duplicate ACK)</strong> kèm số thứ tự của gói tin cuối cùng nhận đúng.</li>
                  <li><code>rdt3.0</code> (Kênh có cả lỗi bit và mất gói): Bổ sung <strong>Bộ đếm thời gian chờ (Countdown Timer / Timeout)</strong> ở bên gửi (ít nhất $> 1\text{ RTT}$). Nếu hết Timeout chưa nhận được ACK thì truyền lại gói tin.</li>
                </ul>
              </li>
              <li><strong>Hiệu suất của Stop-and-Wait vs Pipeline:</strong>
                <ul>
                  <li>Với <em>Stop-and-Wait</em> (gửi 1 gói rồi dừng đợi ACK), hiệu suất sử dụng đường truyền của bên gửi là:
                    <code>U_sender = (L / R) / (RTT + L / R)</code> (Ví dụ liên kết $1\text{ Gbps}$, $RTT = 30\text{ ms}$, gói $L = 8000\text{ bits}$ &rarr; $d_{trans} = 0,008\text{ ms} \Rightarrow U_{sender} = \dfrac{0,008}{30,008} \approx 0,000267$, tức là 99,97% thời gian đường truyền bị bỏ không!).</li>
                  <li>Với <em>Pipeline</em> (cho phép gửi liên tục $N$ gói chưa cần đợi ACK), hiệu suất tăng gấp $N$ lần:
                    <code>U_sender = (N × L / R) / (RTT + L / R)</code>.</li>
                </ul>
              </li>
              <li><strong>So sánh 2 giao thức Pipeline: Go-Back-N (GBN) và Selective Repeat (SR):</strong>
                <div class="data-table-wrap">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Tiêu chí</th>
                        <th>Go-Back-N (GBN - Quay lui N)</th>
                        <th>Selective Repeat (SR - Chọn lọc lặp lại)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Kiểu xác nhận ACK</strong></td>
                        <td><strong>ACK tích lũy (Cumulative ACK):</strong> <code>ACK(n)</code> xác nhận mọi gói từ đầu đến <code>n</code> đều đã nhận đúng.</td>
                        <td><strong>ACK riêng lẻ (Individual ACK):</strong> Nhận đúng gói nào thì gửi ACK xác nhận riêng cho gói đó.</td>
                      </tr>
                      <tr>
                        <td><strong>Xử lý gói đến sai thứ tự ở bên nhận</strong></td>
                        <td><strong>HỦY BỎ NGAY (Không lưu đệm)</strong> và gửi lặp lại ACK của gói lớn nhất đúng thứ tự trước đó.</td>
                        <td><strong>LƯU VÀO VÙNG ĐỆM (Buffer)</strong> và gửi ACK riêng cho gói đó; chờ gói bị khuyết tới đủ sẽ chuyển cả cụm lên tầng trên.</td>
                      </tr>
                      <tr>
                        <td><strong>Khi xảy ra Timeout(n)</strong></td>
                        <td>Chỉ dùng 1 Timer cho gói cũ nhất chưa ACK. Khi Timeout(n), truyền lại <strong>gói n và TẤT CẢ các gói sau n</strong> đã gửi trong cửa sổ.</td>
                        <td>Mỗi gói có Timer riêng. Khi Timeout(n), <strong>chỉ truyền lại duy nhất gói n</strong> bị mất.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </li>
            </ul>
          `
        },
        {
          num: "3.4",
          title: "Giao thức TCP: Segment Header, Seq/Ack, Bắt tay 3 bước, Điều khiển luồng & Tắc nghẽn",
          html: String.raw`
            <p><strong>TCP (Transmission Control Protocol)</strong> là giao thức hướng kết nối, song công toàn phần (full-duplex), truyền dữ liệu tin cậy theo <strong>luồng byte (byte stream)</strong> đảm bảo thứ tự.</p>
            <ul>
              <li><strong>Cấu trúc TCP Segment Header (Cố định tối thiểu 20 Bytes):</strong>
                <ul>
                  <li><code>Source Port</code> (16b) &amp; <code>Dest Port</code> (16b).</li>
                  <li><strong><code>Sequence Number</code> (32b):</strong> Số thứ tự của <strong>byte dữ liệu đầu tiên</strong> trong phần payload của Segment đó. (VD: File 500.000B chia thành các segment 1.000B &rarr; Segment 1 có <code>Seq = 0</code> (byte 0..999), Segment 2 có <code>Seq = 1000</code> (byte 1000..1999), Segment 3 có <code>Seq = 2000</code>...).</li>
                  <li><strong><code>Acknowledgement Number</code> (32b):</strong> Số thứ tự của <strong>byte tiếp theo mà bên nhận đang mong đợi</strong> từ phía bên kia (ACK tích lũy). <em>Ví dụ:</em> A đã nhận đủ các byte từ <code>0</code> đến <code>535</code> (và dù có nhận thêm gói byte <code>900..1000</code>), A vẫn đang thiếu byte <code>536</code> nên A gửi <strong><code>Ack # = 536</code></strong>!</li>
                  <li><code>Header Length</code> (4b), 6 cờ điều khiển (<code>URG, ACK, PSH, RST, SYN, FIN</code>), <strong><code>Receive Window - rwnd</code> (16b)</strong> phục vụ điều khiển luồng, <code>Checksum</code> (16b), <code>Urgent Pointer</code> (16b).</li>
                </ul>
              </li>
              <li><strong>Thiết lập kết nối (Bắt tay 3 bước - 3-Way Handshake):</strong>
                <ol>
                  <li><strong>Bước 1 (SYN):</strong> Client gửi segment với cờ <code>SYN = 1, Seq = x</code> (chưa mang dữ liệu).</li>
                  <li><strong>Bước 2 (SYNACK):</strong> Server cấp phát bộ đệm, trả lời <code>SYN = 1, ACK = 1, Seq = y, Ack = x + 1</code>.</li>
                  <li><strong>Bước 3 (ACK):</strong> Client trả lời <code>SYN = 0, ACK = 1, Seq = x + 1, Ack = y + 1</code> (bước 3 này <strong>có thể bắt đầu kèm theo dữ liệu</strong>!).</li>
                </ol>
                <em>Đóng kết nối (4 bước):</em> Bên A gửi <code>FIN</code> &rarr; Bên B trả lời <code>ACK</code> &rarr; Bên B gửi <code>FIN</code> &rarr; Bên A trả lời <code>ACK</code> và đợi <code>timed wait</code> rồi đóng hẳn.
              </li>
              <li><strong>Phân biệt Điều khiển luồng (Flow Control) vs Điều khiển tắc nghẽn (Congestion Control):</strong>
                <ul>
                  <li><strong>Điều khiển luồng:</strong> Để bên gửi <strong>không làm tràn bộ đệm của bên nhận</strong>. Bên nhận báo dung lượng bộ đệm còn trống qua trường <strong><code>rwnd</code> (Receive Window)</strong> trong TCP header. Bên gửi giới hạn lượng dữ liệu chưa được ACK $\le rwnd$.</li>
                  <li><strong>Điều khiển tắc nghẽn:</strong> Để bên gửi <strong>không làm quá tải các Router trong lõi mạng</strong>. Bên gửi duy trì biến <strong><code>cwnd</code> (Congestion Window)</strong> và ngưỡng <strong><code>threshold</code> (ssthresh)</strong> theo 2 pha:
                    <ol>
                      <li><strong>Khởi đầu chậm (Slow-Start):</strong> Trong ví dụ này, bắt đầu với <code>cwnd = 1 MSS</code>. Cứ sau mỗi RTT nhận được ACK tốt, <strong><code>cwnd</code> tăng gấp đôi theo hàm mũ</strong> ($1 \to 2 \to 4 \to 8 \to 16\text{ MSS}$) cho đến khi chạm ngưỡng <code>threshold</code>.</li>
                      <li><strong>Tránh tắc nghẽn (Congestion Avoidance):</strong> Khi <code>cwnd &ge; threshold</code>, chuyển sang <strong>tăng tuyến tính (cấp số cộng)</strong>: mỗi RTT chỉ tăng thêm <strong><code>+1 MSS</code></strong>.</li>
                      <li><strong>Phản ứng của TCP Reno.</strong> Trong mô hình này, đặt <code>ssthresh = max(FlightSize/2, 2 MSS)</code> khi phát hiện mất gói lần đầu.
                        <ul>
                          <li><strong>Hết thời gian chờ.</strong> Đưa <code>cwnd</code> về 1 MSS, truyền lại và khởi động chậm.</li>
                          <li><strong>Ba ACK trùng lặp.</strong> Truyền lại nhanh, đặt <code>cwnd = ssthresh + 3 MSS</code> khi vào phục hồi nhanh. Khi nhận ACK xác nhận hết dữ liệu cần phục hồi, đưa <code>cwnd</code> về ssthresh và chuyển sang tránh tắc nghẽn.</li>
                        </ul>
                      </li>
                    </ol>
                  </li>
                </ul>
              </li>
            </ul>
          `
        }
      ],
      rubric: [
        "Thực hiện đúng phép cộng nhị phân/Hexa 16-bit có bit nhớ quay vòng (wrap-around carry) rồi lấy bù 1 khi tính Internet Checksum.",
        "Nhớ đúng bảng mã ASCII cơ bản hoặc cách tra bảng để đóng gói thông điệp thành gói tin UDP 32-bit/dòng (Source Port, Dest Port, Length = 8 + Data_bytes, Checksum, Data).",
        "Phân biệt chính xác ý nghĩa của Sequence Number (số thứ tự byte đầu tiên của segment) và ACK Number (số thứ tự byte tiếp theo đang chờ nhận) trong TCP.",
        "Đọc và vẽ được đồ thị biến thiên của cửa sổ tắc nghẽn cwnd và ngưỡng threshold qua các pha Slow-Start, Congestion Avoidance, Timeout và 3 Duplicate ACKs."
      ],
      exercises: [
        {
          id: "c3-ex1",
          badge: "Bài tập 1 & 2 (Trang 21 Slide Chương 3)",
          title: "Tính Internet Checksum nhị phân 16-bit và 8-bit",
          problem: String.raw`
            <p><strong>Bài 1:</strong> Dữ liệu truyền đi gồm 2 từ 16-bit sau:
            <br/><code>W1 = 1110 1011 0001 1100</code>
            <br/><code>W2 = 1010 0111 0110 0111</code>
            <br/>Hãy tính giá trị Internet Checksum của 2 từ này.</p>
            <p><strong>Bài 2:</strong> Giả sử có 3 byte 8-bit sau: <code>B1 = 01010101</code>, <code>B2 = 01110000</code>, <code>B3 = 01001100</code>.
            <br/>a) Tính giá trị bù 1 của tổng 3 byte 8-bit trên.
            <br/>b) Tại sao UDP dùng bù 1 của tổng mà không chỉ dùng tổng? Lỗi 1 bit hoặc lỗi 2 bit có thể không bị phát hiện không?</p>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Giải Bài 1 (Checksum 16-bit):</strong>
                <div class="code-block"><pre>  W1:      1110 1011 0001 1100
+ W2:      1010 0111 0110 0111
------------------------------
Tổng tạm: 11001 0010 1000 0011  (Tràn bit nhớ = 1 ở đầu)
+ Nhớ:                       1  (Cộng quay vòng bit nhớ vào cuối)
------------------------------
Sum:       1001 0010 1000 0100
Bù 1:      0110 1101 0111 1011  &lt;-- Giá trị Checksum cần tìm!</pre></div>
              </li>
              <li><strong>Giải Bài 2 (Checksum 8-bit &amp; Lý thuyết phát hiện lỗi):</strong>
                <ul>
                  <li><strong>a) Cộng 3 byte 8-bit:</strong>
                    <br/><code>B1 + B2 = 01010101 + 01110000 = 11000101</code> (không tràn nhớ).
                    <br/>Cộng tiếp <code>B3 = 01001100</code>:
                    <br/><code>11000101 + 01001100 = (1) 00010001</code> (tràn bit nhớ <code>1</code>).
                    <br/>Cộng bit nhớ <code>1</code> vào cuối: <code>00010001 + 1 = 00010010</code>.
                    <br/>Lấy <strong>Bù 1</strong> (đảo bit): <strong><code>Checksum = 11101101</code></strong>.
                  </li>
                  <li><strong>b) Giải thích bản chất:</strong>
                    <ul>
                      <li>Dùng bù 1 giúp bên nhận chỉ cần cộng tất cả các từ cùng với Checksum: nếu không lỗi thì tổng luôn bằng <strong>toàn bit 1 (<code>11111111</code>)</strong>, rất nhanh và độc lập với thứ tự byte (endianness) của kiến trúc CPU.</li>
                      <li><strong>Lỗi 1 bit:</strong> <em>KHÔNG THỂ</em> lọt qua (luôn bị phát hiện 100%) vì đổi 1 bit sẽ làm tổng thay đổi $\pm 2^k$, chắc chắn xuất hiện bit 0 trong tổng.</li>
                      <li><strong>Lỗi 2 bit (Câu 2d &amp; Bài 3):</strong> <em>CÓ THỂ không bị phát hiện</em>! Ví dụ nếu bit cuối của từ thứ nhất bị đổi từ $0 \to 1$ ($+1$) và đồng thời bit cuối của từ thứ hai bị đổi từ $1 \to 0$ ($-1$), hai lỗi này tự triệt tiêu nhau nên tổng không đổi!</li>
                    </ul>
                  </li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c3-ex2",
          badge: "Bài tập 4 & 5 (Trang 21-22 Slide Chương 3)",
          title: "Tính và Kiểm tra Checksum ở hệ Thập lục phân (Hexa)",
          problem: String.raw`
            <p><strong>Bài 4:</strong> Cho hai từ 16-bit dạng Hexa: <code>5E8C</code> và <code>9D7A</code>. Hãy tính giá trị Checksum.</p>
            <p><strong>Bài 5:</strong> Giả sử bên nhận nhận được gói tin gồm 3 từ 16-bit Hexa (đã bao gồm checksum) như sau: <code>253A</code>, <code>17B4</code>, <code>C321</code>. Xác định xem gói tin có bị lỗi hay không?</p>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Giải Bài 4 (Tính Checksum của <code>5E8C</code> và <code>9D7A</code>):</strong>
                <ul>
                  <li>Cộng từng cột Hexa (hệ 16) từ phải sang trái:
                    <br/>- Cột 4: $C (12) + A (10) = 22 = 16 + 6 \Rightarrow$ viết <strong><code>6</code></strong>, nhớ <code>1</code>.
                    <br/>- Cột 3: $8 + 7 + 1\text{ (nhớ)} = 16 = 16 + 0 \Rightarrow$ viết <strong><code>0</code></strong>, nhớ <code>1</code>.
                    <br/>- Cột 2: $E (14) + D (13) + 1\text{ (nhớ)} = 28 = 16 + 12 (C) \Rightarrow$ viết <strong><code>C</code></strong>, nhớ <code>1</code>.
                    <br/>- Cột 1: $5 + 9 + 1\text{ (nhớ)} = 15 (F) \Rightarrow$ viết <strong><code>F</code></strong> (không tràn nhớ).
                    <br/>&rarr; Tổng <code>Sum = F0C6</code> (nhị phân: <code>1111 0000 1100 0110</code>).
                  </li>
                  <li>Lấy Bù 1 bằng cách lấy <code>FFFF - F0C6</code>:
                    <br/>$F-F=0,\ F-0=F,\ F-C=3,\ F-6=9 \Rightarrow$ <strong><code>Checksum = 0F39</code></strong> (nhị phân: <code>0000 1111 0011 1001</code>).</li>
                </ul>
              </li>
              <li><strong>Giải Bài 5 (Kiểm tra lỗi gói tin <code>253A 17B4 C321</code>):</strong>
                <ul>
                  <li>Bước 1: Cộng <code>253A + 17B4</code>:
                    <br/>$A(10)+4=E(14)$; $3+B(11)=E(14)$; $5+7=C(12)$; $2+1=3 \Rightarrow \text{Tổng tạm} = \mathbf{3CEE}$.</li>
                  <li>Bước 2: Cộng tiếp <code>3CEE + C321</code>:
                    <br/>- Cột 4: $E(14) + 1 = F(15)$.
                    <br/>- Cột 3: $E(14) + 2 = 16 \Rightarrow$ viết <code>0</code>, nhớ <code>1</code>.
                    <br/>- Cột 2: $C(12) + 3 + 1 = 16 \Rightarrow$ viết <code>0</code>, nhớ <code>1</code>.
                    <br/>- Cột 1: $3 + C(12) + 1 = 16 \Rightarrow$ viết <code>0</code>, nhớ tràn <code>1</code> ra ngoài!
                    <br/>&rarr; Tổng = <code>(1) 000F</code>. Cộng bit nhớ <code>1</code> quay vòng vào cuối: <code>000F + 1 = 0010</code>.</li>
                  <li><strong>Kết luận:</strong> Vì tổng cuối cùng là <code>0010</code> $\ne$ <code>FFFF</code> (xuất hiện rất nhiều bit 0) nên <strong>Gói tin ĐÃ BỊ LỖI trên đường truyền!</strong></li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c3-ex3",
          badge: "Bài tập 6 & 7 (Trang 22 Slide Chương 3 - Rất hay thi!)",
          title: "Đóng gói và Giải mã hoàn chỉnh gói tin UDP từ thông điệp ASCII",
          problem: String.raw`
            <p><strong>Bài 6:</strong> Cho thông điệp tầng ứng dụng (mã hóa ASCII) bên gửi như sau: <strong><code>&lt;!do</code></strong>. Hãy viết gói tin UDP hoàn chỉnh của thông điệp này ở dạng nhị phân, biết địa chỉ cổng nguồn là <code>46900</code>, địa chỉ cổng đích là <code>80</code>. <em>(Tra bảng ASCII trang 23: <code>'&lt;' = 60</code>, <code>'!' = 33</code>, <code>'d' = 100</code>, <code>'o' = 111</code>).</em></p>
            <p><strong>Bài 7:</strong> Cho gói tin tầng giao vận UDP bên nhận nhận được gồm 3 dòng 32-bit như sau:</p>
            <div class="code-block"><pre>1110 0001 0000 0000 0000 0000 0001 1001
0000 0000 0000 1100 0001 1011 1101 1010
0010 0000 0000 1110 1101 0000 1111 0001</pre></div>
            <ol type="a">
              <li>Xác định địa chỉ cổng bên gửi và bên nhận. Dịch vụ tầng ứng dụng của gói tin này là gì?</li>
              <li>Xác định kích thước phần dữ liệu (Data) của gói tin?</li>
              <li>Kiểm tra xem gói tin này có bị lỗi hay không?</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Giải chi tiết Bài 6 (Đóng gói UDP cho thông điệp <code>&lt;!do</code>):</strong>
                <ol>
                  <li><strong>Đổi các trường sang nhị phân 16-bit:</strong>
                    <ul>
                      <li><code>Source Port = 46900</code> $= 0\text{xB734}_{16} = \mathbf{1011\ 0111\ 0011\ 0100}$ ($W_1$).</li>
                      <li><code>Dest Port = 80</code> $= 0\text{x0050}_{16} = \mathbf{0000\ 0000\ 0101\ 0000}$ ($W_2$).</li>
                      <li><code>Length</code>: Thông điệp <code>&lt;!do</code> có 4 ký tự = 4 bytes Data. Cộng với 8 bytes UDP Header $\Rightarrow \text{Length} = 8 + 4 = \mathbf{12\text{ bytes}} = \mathbf{0000\ 0000\ 0000\ 1100}$ ($W_3$).</li>
                      <li><strong>Phần Data (4 bytes = 2 từ 16-bit):</strong>
                        <br/>- Ký tự <code>'&lt;'</code> (60) $= 0011\ 1100$; Ký tự <code>'!'</code> (33) $= 0010\ 0001$
                        <br/>&rarr; Từ dữ liệu 1 ($W_4$): $\mathbf{0011\ 1100\ 0010\ 0001}$ (<code>3C21</code>).
                        <br/>- Ký tự <code>'d'</code> (100) $= 0110\ 0100$; Ký tự <code>'o'</code> (111) $= 0110\ 1111$
                        <br/>&rarr; Từ dữ liệu 2 ($W_5$): $\mathbf{0110\ 0100\ 0110\ 1111}$ (<code>646F</code>).</li>
                    </ul>
                  </li>
                  <li><strong>Tính Checksum ($W_1 + W_2 + W_3 + W_4 + W_5$):</strong>
                    <br/>Tính nhanh qua Hexa rồi đổi ra nhị phân:
                    <br/>$W_1 + W_2 + W_3 = \text{B734} + \text{0050} + \text{000C} = \text{B790}$.
                    <br/>Cộng tiếp $W_4$ (<code>3C21</code>): $\text{B790} + \text{3C21} = \text{F3B1}$.
                    <br/>Cộng tiếp $W_5$ (<code>646F</code>): $\text{F3B1} + \text{646F} = (1)\ \text{5820} \xrightarrow{+1\text{ nhớ}} \mathbf{5821}$ (nhị phân: <code>0101 1000 0010 0001</code>).
                    <br/>Lấy Bù 1 (<code>FFFF - 5821</code>) $= \mathbf{A7DE}$ &rarr; <strong><code>Checksum = 1010 0111 1101 1110</code></strong>.
                  </li>
                  <li><strong>Gói tin UDP hoàn chỉnh (3 dòng × 32-bit):</strong>
                    <div class="code-block"><pre>1011 0111 0011 0100 0000 0000 0101 0000   (Source Port 46900 | Dest Port 80)
0000 0000 0000 1100 1010 0111 1101 1110   (Length 12         | Checksum A7DE)
0011 1100 0010 0001 0110 0100 0110 1111   (Data: '&lt;' '!'     | 'd' 'o')</pre></div>
                  </li>
                </ol>
              </li>
              <li><strong>Giải chi tiết Bài 7 (Giải mã gói tin UDP bên nhận):</strong>
                <ul>
                  <li><strong>a) Xác định cổng và dịch vụ:</strong>
                    <br/>- 16 bit đầu dòng 1 là <code>Source Port = 1110 0001 0000 0000</code> $= 2^{15}+2^{14}+2^{13}+2^8 = 32768+16384+8192+256 = \mathbf{57600}$ (Hex: <code>E100</code>).
                    <br/>- 16 bit sau dòng 1 là <code>Dest Port = 0000 0000 0001 1001</code> $= 16 + 8 + 1 = \mathbf{25}$ (Hex: <code>0019</code>).
                    <br/>- Cổng đích <code>25</code> là cổng chuẩn của giao thức <strong>SMTP (Dịch vụ thư điện tử Email)</strong>!
                  </li>
                  <li><strong>b) Kích thước phần dữ liệu (Data):</strong>
                    <br/>- 16 bit đầu dòng 2 là trường <code>Length = 0000 0000 0000 1100</code> $= \mathbf{12\text{ bytes}}$ (tổng gói UDP).
                    <br/>- Kích thước phần Data $= \text{Length} - 8\text{ bytes Header} = 12 - 8 = \mathbf{4\text{ bytes}}$ ($32\text{ bits}$ - chính là dòng thứ 3).
                  </li>
                  <li><strong>c) Kiểm tra lỗi gói tin bằng Checksum:</strong>
                    <br/>Chia 3 dòng thành 6 từ 16-bit (kể cả trường Checksum <code>0001 1011 1101 1010</code> = <code>1BDA</code>):
                    <br/>$W_1 = \text{E100}$, $W_2 = \text{0019}$, $W_3 = \text{000C}$, $\text{Checksum} = \text{1BDA}$, $W_4 = \text{200E}$, $W_5 = \text{D0F1}$.
                    <br/>Cộng các từ dữ liệu và header:
                    <br/>- $\text{E100} + \text{0019} + \text{000C} = \text{E125}$.
                    <br/>- $W_4 + W_5 = \text{200E} + \text{D0F1} = \text{F0FF}$.
                    <br/>- Cộng lại: $\text{E125} + \text{F0FF} = (1)\ \text{D224} \xrightarrow{+1\text{ nhớ}} \mathbf{D225}$.
                    <br/>- Cộng với trường Checksum (<code>1BDA</code>): $\text{D225} + \text{1BDA} = \mathbf{EEFF} \ne \text{FFFF}$ (nhị phân: <code>1110 1110 1111 1111</code> có 2 bit 0!).
                    <br/>&rarr; <strong>Kết luận:</strong> Gói tin <strong>ĐÃ BỊ LỖI</strong> (vì tổng khác <code>1111 1111 1111 1111</code>).
                  </li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c3-ex4",
          badge: "Bài tập Cuối chương (Trang 67 Slide Chương 3)",
          title: "Phân kênh các phiên kết nối Telnet đồng thời",
          problem: String.raw`
            <p>Client A khởi tạo một phiên Telnet tới Server S. Tại cùng một thời điểm, Client B cũng khởi tạo một phiên Telnet tới Server S. Chỉ ra các giá trị có thể của <strong>cổng nguồn (Source Port)</strong> và <strong>cổng đích (Dest Port)</strong> của:</p>
            <ol type="a">
              <li>Segment gửi từ A tới S.</li>
              <li>Segment gửi từ B tới S.</li>
              <li>Segment gửi từ S trả lời tới A.</li>
              <li>Segment gửi từ S trả lời tới B.</li>
              <li>Nếu A và B là hai Host khác nhau, cổng nguồn từ A tới S và cổng nguồn từ B tới S có thể trùng nhau được không?</li>
              <li>Nếu A và B là hai tiến trình chạy trên CÙNG một Host, cổng nguồn của chúng có thể trùng nhau được không?</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><em>Lưu ý:</em> Dịch vụ <strong>Telnet Server</strong> sử dụng cổng chuẩn Well-Known là <strong><code>Port 23</code></strong>. Giả sử Client A lấy cổng động là $P_A$ (ví dụ <code>49152</code>) và Client B lấy cổng động là $P_B$ (ví dụ <code>50100</code>).</li>
              <li><strong>a) Segment từ A &rarr; S:</strong> <code>Source Port = P_A</code> (VD: 49152), <code>Dest Port = 23</code>.</li>
              <li><strong>b) Segment từ B &rarr; S:</strong> <code>Source Port = P_B</code> (VD: 50100), <code>Dest Port = 23</code>.</li>
              <li><strong>c) Segment từ S &rarr; A:</strong> Đảo ngược nguồn/đích: <code>Source Port = 23</code>, <code>Dest Port = P_A</code> (49152).</li>
              <li><strong>d) Segment từ S &rarr; B:</strong> Đảo ngược nguồn/đích: <code>Source Port = 23</code>, <code>Dest Port = P_B</code> (50100).</li>
              <li><strong>e) Khi A và B là 2 Host khác nhau ($IP_A \ne IP_B$):</strong> Cổng nguồn $P_A$ và $P_B$ <strong>HOÀN TOÀN CÓ THỂ GIỐNG NHAU</strong>! Vì Server S phân kênh TCP dựa vào bộ 4 thông số <code>(Source IP, Source Port, Dest IP, Dest Port)</code>; do $IP_A \ne IP_B$ nên Server S vẫn phân biệt được 2 socket kết nối khác nhau.</li>
              <li><strong>f) Khi A và B là 2 tiến trình trên CÙNG một Host ($IP_A = IP_B$):</strong> Cổng nguồn $P_A$ và $P_B$ <strong>KHÔNG THỂ GIỐNG NHAU</strong> ($P_A \ne P_B$). Vì trên cùng 1 hệ điều hành (cùng 1 địa chỉ IP), hai socket TCP không thể bind vào cùng một cổng nguồn tại cùng một thời điểm.</li>
            </ul>
          `
        }
      ],
      quizzes: [
        {
          q: "Trong tiêu đề gói tin UDP Segment (8 bytes), trường Length (16-bit) biểu diễn giá trị gì?",
          options: [
            "Chỉ độ dài của phần dữ liệu (Application Data) tính theo bits.",
            "Độ dài của toàn bộ gói UDP Segment (bao gồm cả 8 bytes Header + phần Data) tính theo đơn vị Bytes.",
            "Độ dài của tiêu đề UDP cố định là 8 bits.",
            "Số thứ tự của gói tin UDP trong luồng truyền."
          ],
          correct: 1,
          explain: "Theo slide 18 Chương 3, trường Length (16-bit) trong UDP header chỉ tổng độ dài toàn bộ gói UDP segment (bao gồm cả 8 bytes header + data), tính theo đơn vị bytes."
        },
        {
          q: "Giả sử trong kết nối TCP, Host A đã nhận được trọn vẹn các byte từ 0 đến 535 và một segment khác chứa các byte từ 900 đến 1000 từ Host B (chưa nhận được các byte 536..899). Khi Host A gửi segment phản hồi cho B, trường Acknowledgement Number (Ack #) sẽ mang giá trị bao nhiêu?",
          options: [
            "535",
            "536",
            "900",
            "1001"
          ],
          correct: 1,
          explain: "TCP sử dụng ACK tích lũy (Cumulative ACK): trường Ack # luôn ghi số thứ tự của byte TIẾP THEO mà máy nhận đang chờ để tạo luồng liên tục. Đã nhận 0..535 nên đang chờ byte 536 -> Ack # = 536."
        },
        {
          q: "TCP Reno đang có 12 MSS chưa được xác nhận và nhận ba ACK trùng lặp. Khi đã hoàn tất phục hồi nhanh, ssthresh và cwnd bằng bao nhiêu?",
          options: [
            "Đặt threshold = 6 MSS, đặt cwnd = 1 MSS và chuyển về pha Slow-Start.",
            "Đặt threshold = 6 MSS, đặt cwnd = 6 MSS và chuyển sang trạng thái Tránh tắc nghẽn (tăng tuyến tính).",
            "Giữ nguyên threshold cũ và tăng cwnd lên 24 MSS.",
            "Đóng ngay kết nối TCP bằng cờ RST."
          ],
          correct: 1,
          explain: "Với FlightSize = 12 MSS, ssthresh bằng 6 MSS. Cửa sổ tạm tăng lên 9 MSS khi bắt đầu phục hồi nhanh và về 6 MSS khi hoàn tất phục hồi."
        },
        {
          q: "Sự khác nhau giữa Điều khiển luồng (Flow Control) và Điều khiển tắc nghẽn (Congestion Control) trong TCP là gì?",
          options: [
            "Điều khiển luồng dùng cwnd bảo vệ Router, còn Điều khiển tắc nghẽn dùng rwnd bảo vệ máy nhận.",
            "Điều khiển luồng (dùng rwnd) ngăn bên gửi làm tràn bộ đệm của BÊN NHẬN; còn Điều khiển tắc nghẽn (dùng cwnd) ngăn bên gửi làm quá tải MẠNG (các Router).",
            "Hai khái niệm này hoàn toàn giống nhau.",
            "UDP có điều khiển tắc nghẽn còn TCP chỉ có điều khiển luồng."
          ],
          correct: 1,
          explain: "Flow control bảo vệ bộ đệm của nút nhận thông qua trường Receive Window (rwnd); Congestion control bảo vệ lõi mạng thông qua Congestion Window (cwnd)."
        }
      ]
    },

    // =========================================================================
    // CHƯƠNG 4
    // =========================================================================
    {
      id: 4,
      chip: "04",
      title: "Chương 4: Tầng Mạng (Network Layer)",
      shortTitle: "Tầng Mạng (IPv4, Subnetting, Routing)",
      pdfFile: "../MMT-Chuong4-V2.pdf",
      slideCount: 84,
      duration: "9 tiết LT + 5 tiết BT",
      clo: "CLO4 · CLO5",
      lecturerAct: "Phân tích kiến trúc Router, quy hoạch địa chỉ IPv4 (Classful A/B/C/D/E, Private/Public) và phương pháp chia mạng con (Subnetting / CIDR); hướng dẫn giải bài toán Phân mảnh gói IPv4 theo MTU và lập bảng chạy từng bước thuật toán định tuyến Dijkstra (Link-State) & Bellman-Ford (Distance-Vector).",
      studentAct: "Giải trọn bộ bài tập nhận diện lớp IP & địa chỉ Mạng/Host/Broadcast (trang 14, 20–21), bài tập chia mạng con các tiền tố /12, /18, /19, /21, /26, /27, /28 (trang 28–35, 56, 83–84), bài toán phân mảnh gói IP 3000B qua MTU 500B (trang 48, 84) và lập bảng Dijkstra (trang 70–74).",
      pdfBookmarks: [
        { title: "4.1 Tổng quan Tầng Mạng: Định tuyến (Routing) vs Chuyển tiếp (Forwarding) & Router", page: 2, note: "Chức năng tầng mạng, kiến trúc 4 thành phần của Router" },
        { title: "4.2 Địa chỉ IPv4, Phân lớp A/B/C/D/E & IP Private/Public (Bài tập Trang 14)", page: 9, note: "Trang 9–15: Cấu trúc IPv4 32-bit, phân lớp địa chỉ và Bài tập nhận diện IP trang 14" },
        { title: "4.3 Địa chỉ Mạng, Máy trạm, Quảng bá & Bài tập nhận diện /24, /25, /26, /27 (Trang 20–21)", page: 16, note: "Trang 16–22: Quy tắc tìm Network/Host/Broadcast và Bài tập trang 20–21" },
        { title: "4.4 Kỹ thuật Chia mạng con (Subnetting) & Bài tập Lớp B, Lớp C (Trang 28–35)", page: 23, note: "Trang 23–35: Công thức mượn bit phần Host và chuỗi bài tập chia mạng con" },
        { title: "4.5 DHCP, Cấu trúc gói IPv4 Datagram & Bài tập Phân mảnh MTU (Trang 48 & 56)", page: 36, note: "Trang 36–56: Quy trình DHCP 4 bước, tiêu đề IPv4 20B, phân mảnh gói tin trang 48 & BT trang 56" },
        { title: "4.6 Giải thuật Định tuyến Link-State (Dijkstra) & Distance-Vector (Trang 70–74)", page: 63, note: "Trang 63–82: Thuật toán Dijkstra (bài tập trang 70–74), Bellman-Ford, RIP/OSPF/BGP" },
        { title: "Bài tập Tổng hợp Chương 4: Chia mạng con CIDR & Phân mảnh IP (Trang 83–84)", page: 83, note: "Trang 83–84: 6 bài tập tổng hợp trọng tâm ôn thi cuối kỳ" }
      ],
      syllabusItems: [
        {
          id: "4.1",
          code: "4.1",
          title: "Chức năng Tầng Mạng: Định tuyến (Routing) vs Chuyển tiếp (Forwarding) & Kiến trúc Router",
          secNum: "4.1",
          criteria: [
            "Phân biệt rõ chức năng Định tuyến (Routing - tính toán đường đi toàn cục trên mặt phẳng điều khiển) và Chuyển tiếp (Forwarding - đẩy gói tin từ cổng vào ra cổng ra tại 1 Router).",
            "Trình bày được 4 thành phần trong kiến trúc một Router: Input ports, Switching fabric, Output ports và Routing processor."
          ]
        },
        {
          id: "4.2",
          code: "4.2",
          title: "Địa chỉ IPv4, Phân lớp (Classful), CIDR & Kỹ thuật Chia mạng con (Subnetting)",
          secNum: "4.2",
          criteria: [
            "Nhận diện tức thì lớp địa chỉ IPv4 (A, B, C, D, E), địa chỉ Loopback (127.x.x.x) và 3 dải IP Private (10.0.0.0/8, 172.16.0.0–172.31.255.255, 192.168.0.0/16) (Bài tập trang 14).",
            "Xác định chính xác một địa chỉ IP/x bất kỳ là Địa chỉ mạng (Host toàn bit 0), Địa chỉ quảng bá Broadcast (Host toàn bit 1) hay Địa chỉ máy trạm hợp lệ (Bài tập trang 20–21).",
            "Giải thành thạo mọi bài toán Chia mạng con (Subnetting) cho mạng Lớp A, B, C và CIDR (/12, /18, /19, /21, /26, /27, /28): tính số bit mượn s, Subnet Mask mới, bước nhảy, dải Host và số lượng Host (2^H' - 2) (Trang 28–35, 56, 83–84)."
          ]
        },
        {
          id: "4.3",
          code: "4.3",
          title: "DHCP, Cấu trúc IPv4 Datagram, Phân mảnh (Fragmentation), ICMP & IPv6",
          secNum: "4.3",
          criteria: [
            "Mô tả được 4 bước cấp phát IP động của giao thức DHCP (Discover -> Offer -> Request -> ACK) và ý nghĩa các trường trong tiêu đề IPv4 Datagram chuẩn 20 bytes.",
            "Giải chính xác bài toán Phân mảnh gói tin IPv4 qua liên kết có MTU nhỏ (như gói 3000B qua MTU 500B trang 84): trừ 20B Header, chọn Data mỗi mảnh chia hết cho 8, lập bảng Length, ID, Flag (MF=1/0) và Offset = Byte_đầu / 8.",
            "Nêu được vai trò báo lỗi/ping của ICMP và các cải tiến cốt lõi của IPv6 (địa chỉ 128-bit rút gọn '::', header cố định 40 bytes, không phân mảnh tại Router, bỏ Header Checksum)."
          ]
        },
        {
          id: "4.4",
          code: "4.4",
          title: "Thuật toán Định tuyến: Link-State (Dijkstra) & Distance-Vector (Bellman-Ford)",
          secNum: "4.4",
          criteria: [
            "Lập chuẩn xác bảng chạy từng bước thuật toán Dijkstra (Link-State) tìm đường đi ngắn nhất từ đỉnh nguồn u tới tất cả các đỉnh với cặp thông số [D(v), p(v)] (Bài tập trang 70–74).",
            "Vận dụng được phương trình quy hoạch động Bellman-Ford d_x(y) = min_v { c(x,v) + d_v(y) } trong thuật toán phân tán Distance-Vector.",
            "Phân loại đúng các giao thức định tuyến trên Internet: định tuyến nội miền IGP (RIP dùng Distance-Vector, OSPF dùng Link-State) và định tuyến liên miền EGP giữa các AS (BGP)."
          ]
        }
      ],
      summary: "Trọng tâm thi lớn nhất môn học: Phân biệt Định tuyến & Chuyển tiếp, Phân lớp IPv4 (A/B/C/D/E, Private/Public), Kỹ thuật chia mạng con (Subnetting & CIDR), Phân mảnh gói tin IPv4 theo MTU, DHCP, ICMP, IPv6, và 2 giải thuật định tuyến kinh điển Dijkstra (Link-State) & Bellman-Ford (Distance-Vector).",
      outcomes: [
        "Phân biệt chức năng Định tuyến (Routing - toàn cục) và Chuyển tiếp (Forwarding - cục bộ tại 1 Router) cùng kiến trúc 4 phần của Router.",
        "Xác định tức thì lớp địa chỉ IPv4 (A, B, C, D, E), IP Private/Public, và giải mọi bài toán Chia mạng con (Subnetting: tính Subnet Mask, Địa chỉ mạng, Địa chỉ Broadcast, Dải địa chỉ Host).",
        "Giải chính xác bài toán Phân mảnh gói tin IPv4 Datagram qua liên kết có MTU nhỏ (tính số mảnh, Length, ID, Flag, Offset chia 8).",
        "Lập bảng chạy từng bước thuật toán định tuyến Link-State (Dijkstra) và Distance-Vector (Bellman-Ford) để tìm đường đi chi phí nhỏ nhất."
      ],
      bridgeNote: {
        title: "Liên hệ với Toán tử Bitwise AND (&) và Thuật toán Đồ thị trong C++",
        text: "1) Tìm địa chỉ mạng từ IP và Subnet Mask chính là phép toán Bitwise AND từng byte trong C++: network_ip = host_ip & subnet_mask. 2) Giải thuật định tuyến Link-State ở mục 4.3 chính là thuật toán Dijkstra tìm đường đi ngắn nhất trên đồ thị có trọng số G = (N, E) mà em đã code trong Cấu trúc dữ liệu & Giải thuật!"
      },
      diagrams: ["ch4_router_ipv4", "ch4_dhcp_frag", "ch4_routing_algo"],
      theory: [
        {
          num: "4.1",
          title: "Chức năng Tầng Mạng: Định tuyến (Routing) vs Chuyển tiếp (Forwarding) & Kiến trúc Router",
          html: String.raw`
            <p>Tầng mạng có nhiệm vụ chuyển các gói tin <strong>Datagram</strong> từ <strong>Host nguồn tới Host đích</strong> qua chuỗi các bộ định tuyến (Routers). Giao thức tầng mạng có mặt trong <strong>mọi Host và mọi Router</strong>.</p>
            <ul>
              <li><strong>Định tuyến / Dẫn đường (Routing - Phần điều khiển / Phần mềm):</strong> Quá trình tính toán và xác định tuyến đường đi tốt nhất từ nguồn tới đích trên toàn mạng bằng các giao thức/thuật toán định tuyến để xây dựng bảng định tuyến.</li>
              <li><strong>Chuyển tiếp (Forwarding - Phần dữ liệu / Phần cứng):</strong> Hành động cục bộ tại một Router: dựa vào bảng chuyển tiếp (<em>Forwarding Table</em>) để đẩy gói tin từ cổng vào (input port) sang đúng cổng ra (output port).</li>
              <li><strong>Kiến trúc Router gồm 4 phần:</strong> (1) Các cổng vào (Input ports), (2) Mạng chuyển mạch (Switching fabric), (3) Các cổng ra (Output ports), và (4) Bộ xử lý định tuyến (Routing processor).</li>
            </ul>
          `
        },
        {
          num: "4.2",
          title: "Địa chỉ IPv4, Phân lớp (Classful), CIDR & Kỹ thuật Chia mạng con (Subnetting)",
          html: String.raw`
            <p>Một địa chỉ <strong>IPv4 dài 32 bits (4 bytes = 4 octets)</strong> biểu diễn dạng thập phân có chấm (VD: <code>192.168.1.10</code>), định danh duy nhất cho một <strong>Giao diện mạng (Interface)</strong> của Host hoặc Router. Mỗi địa chỉ IP gồm 2 phần: <code>Network_ID</code> (Phần mạng - $N$ bit cao) và <code>Host_ID</code> (Phần máy trạm - $H$ bit thấp, với $N + H = 32$).</p>
            <ul>
              <li><strong>3 Loại địa chỉ đặc biệt trong mọi mạng / mạng con:</strong>
                <ol>
                  <li><strong>Địa chỉ mạng (Network Address):</strong> Tất cả các bit phần Host đều bằng <strong><code>0</code></strong> (Tính bằng phép <code>IP AND Subnet_Mask</code>). <em>Không được gán cho máy trạm!</em></li>
                  <li><strong>Địa chỉ quảng bá (Broadcast Address):</strong> Tất cả các bit phần Host đều bằng <strong><code>1</code></strong> (Dùng để gửi cho toàn bộ máy trong mạng con đó). <em>Không được gán cho máy trạm!</em></li>
                  <li><strong>Địa chỉ máy trạm (Valid Host IP):</strong> Các giá trị nằm giữa Địa chỉ mạng và Địa chỉ quảng bá. Số lượng Host tối đa gán được luôn là <strong>$2^H - 2$</strong> (trừ 2 địa chỉ Mạng và Broadcast).</li>
                </ol>
              </li>
              <li><strong>Quy tắc Vàng Giải Bài Tập Chia Mạng Con (Subnetting):</strong>
                <ul>
                  <li>Giả sử mạng ban đầu có $N$ bit mạng, $H = 32 - N$ bit host. Để chia thành ít nhất $K$ mạng con, ta <strong>mượn $s$ bit cao nhất của phần Host</strong> làm <code>Subnet_ID</code> sao cho <strong>$2^s \ge K$</strong> (lưu ý điều kiện mượn tối đa: $s \le H - 2$).</li>
                  <li><strong>Subnet Mask mới:</strong> <code>/(N + s)</code> (gồm $N + s$ bit <code>1</code> liên tiếp từ trái sang phải, còn lại $H' = H - s$ bit <code>0</code>).</li>
                  <li><strong>Số mạng con tạo thành:</strong> $2^s$ mạng con.</li>
                  <li><strong>Bước nhảy (Số địa chỉ IP trong mỗi mạng con):</strong> $M = 2^{H'}$ (ở octet bị chia, nếu chia ở octet thứ 4 thì bước nhảy là $2^{H'}$; nếu chia ở octet thứ 3 thì bước nhảy ở octet 3 là $2^{24 - (N+s)}$).</li>
                  <li><strong>Số máy trạm (Host) thực sự của mỗi mạng con:</strong> $2^{H'} - 2$.</li>
                  <li><strong>Công thức tính nhanh mạng con thứ $i$ ($i = 1, 2, \dots, 2^s$ với mạng lớp C):</strong>
                    <ul>
                      <li>Byte cuối Địa chỉ mạng thứ $i$: <code>(i - 1) × M</code></li>
                      <li>Byte cuối Host đầu tiên: <code>(i - 1) × M + 1</code></li>
                      <li>Byte cuối Host cuối cùng: <code>i × M - 2</code></li>
                      <li>Byte cuối Địa chỉ Broadcast thứ $i$: <code>i × M - 1</code></li>
                    </ul>
                  </li>
                </ul>
              </li>
            </ul>
            <div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Prefix / Mask</th>
                    <th>Thập phân Subnet Mask</th>
                    <th>Số bit mượn (Lớp C)</th>
                    <th>Số mạng con ($2^s$)</th>
                    <th>Bước nhảy $M$ ($2^{H'}$)</th>
                    <th>Số Host/mạng ($M-2$)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td><code>/24</code></td><td><code>255.255.255.0</code></td><td>$s = 0$</td><td>1 mạng</td><td>256</td><td>254 hosts</td></tr>
                  <tr><td><code>/25</code></td><td><code>255.255.255.128</code></td><td>$s = 1$</td><td>2 mạng</td><td>128</td><td>126 hosts</td></tr>
                  <tr><td><code>/26</code></td><td><code>255.255.255.192</code></td><td>$s = 2$</td><td>4 mạng</td><td>64</td><td>62 hosts</td></tr>
                  <tr><td><code>/27</code></td><td><code>255.255.255.224</code></td><td>$s = 3$</td><td>8 mạng</td><td>32</td><td>30 hosts</td></tr>
                  <tr><td><code>/28</code></td><td><code>255.255.255.240</code></td><td>$s = 4$</td><td>16 mạng</td><td>16</td><td>14 hosts</td></tr>
                  <tr><td><code>/29</code></td><td><code>255.255.255.248</code></td><td>$s = 5$</td><td>32 mạng</td><td>8</td><td>6 hosts</td></tr>
                  <tr><td><code>/30</code></td><td><code>255.255.255.252</code></td><td>$s = 6$</td><td>64 mạng</td><td>4</td><td>2 hosts</td></tr>
                </tbody>
              </table>
            </div>
          `
        },
        {
          num: "4.3",
          title: "DHCP, Cấu trúc IPv4 Datagram, Phân mảnh (Fragmentation), ICMP & IPv6",
          html: String.raw`
            <ul>
              <li><strong>Cấp phát IP động DHCP (4 bước D-O-R-A):</strong>
                <code>1. DHCP Discover</code> (Client quảng bá tìm server: src <code>0.0.0.0:68</code>, dest <code>255.255.255.255:67</code>) &rarr;
                <code>2. DHCP Offer</code> (Server đề xuất IP) &rarr;
                <code>3. DHCP Request</code> (Client xin nhận IP đó) &rarr;
                <code>4. DHCP ACK</code> (Server xác nhận cấp IP kèm Subnet Mask, Default Gateway Router và Local DNS Server).</li>
              <li><strong>Cấu trúc gói tin IPv4 Datagram (Tiêu đề chuẩn 20 Bytes khi không có Options):</strong>
                Gồm các trường: <code>VER</code> (4b: bằng 4), <code>IHL</code> (4b: độ dài header theo từ 32-bit, chuẩn là 5 &rarr; 20 bytes), <code>Type of Service</code> (8b), <code>Datagram Length</code> (16b: tổng byte cả header + data), 3 trường phục vụ phân mảnh (<code>Identification</code> 16b, <code>Flags</code> 3b, <code>Fragment Offset</code> 13b), <code>Time To Live - TTL</code> (8b: số hop tối đa, qua mỗi Router giảm đi 1, về 0 thì hủy gói và báo ICMP), <code>Protocol</code> (8b: chỉ giao thức tầng 4 như TCP=6, UDP=17), <code>Header Checksum</code> (16b), <code>Source IP</code> (32b) và <code>Destination IP</code> (32b).</li>
              <li><strong>Công thức Phân mảnh gói tin IPv4 (IP Fragmentation qua liên kết có MTU nhỏ):</strong>
                <ul>
                  <li>Giả sử gói IP gốc có tổng kích thước $L_{total}$ bytes (gồm $20\text{ B}$ IP Header + $D = L_{total} - 20$ bytes Data) đi qua liên kết có kích thước truyền tối đa là $\text{MTU}$ bytes.</li>
                  <li>Mỗi mảnh (fragment) cũng phải có $20\text{ B}$ IP Header riêng, và <strong>số byte dữ liệu (Data) của mỗi mảnh (trừ mảnh cuối) bắt buộc phải là số lớn nhất $\le (\text{MTU} - 20)$ và CHIA HẾT CHO 8</strong>:
                    <br/><code>Data_mỗi_mảnh = floor( (MTU - 20) / 8 ) × 8</code> (bytes).</li>
                  <li>Thông số của từng mảnh thứ $k$ ($k = 1, 2, \dots$ tính từ vị trí byte đầu tiên $B_{start} = 0, Data_{mảnh}, 2 \cdot Data_{mảnh}, \dots$):
                    <ul>
                      <li><code>ID</code>: Giữ nguyên bằng <code>ID</code> của gói tin gốc.</li>
                      <li><code>Length</code> $= 20\text{ (IP Header)} + \text{Số byte Data của mảnh đó}$.</li>
                      <li><code>Fragflag (More Fragments - MF)</code>: Bằng <strong><code>1</code> (hoặc <code>001</code>)</strong> nếu phía sau còn mảnh tiếp theo; bằng <strong><code>0</code> (hoặc <code>000</code>)</strong> ở <strong>mảnh cuối cùng</strong>.</li>
                      <li><code>Offset</code> $= \dfrac{\text{Tổng số byte Data của các mảnh đứng trước nó}}{8} = \dfrac{B_{start}}{8}$.</li>
                    </ul>
                  </li>
                </ul>
              </li>
              <li><strong>ICMP &amp; IPv6:</strong>
                <ul>
                  <li><strong>ICMP:</strong> Giao thức báo lỗi tầng mạng và lệnh <code>ping</code> (Type 8 Code 0: Echo Request; Type 0 Code 0: Echo Reply; Type 11 Code 0: TTL quá hạn). Gói ICMP được đóng gói bên trong phần Data của IP Datagram.</li>
                  <li><strong>IPv6:</strong> Địa chỉ <strong>128-bit</strong> viết dạng 8 cụm Hexa phân cách bởi dấu <code>:</code> (được bỏ các số 0 đứng đầu cụm và rút gọn một chuỗi cụm 0 liên tiếp thành <code>::</code>, VD: <code>2001:0ABC:00AB:000A:0000:0000:0000:1001</code> &rarr; <code>2001:ABC:AB:A::1001</code>). Tiêu đề IPv6 có <strong>chiều dài cố định 40 bytes</strong>, <strong>không cho phép phân mảnh tại Router</strong> và <strong>bỏ trường Header Checksum</strong> để tăng tốc độ chuyển tiếp.</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          num: "4.4",
          title: "Thuật toán Định tuyến: Link-State (Dijkstra) & Distance-Vector (Bellman-Ford)",
          html: String.raw`
            <ul>
              <li><strong>1. Thuật toán Tập trung Link-State (Giải thuật Dijkstra - Dùng trong giao thức OSPF):</strong>
                <ul>
                  <li>Mọi Router đều quảng bá trạng thái liên kết nên biết bản đồ toàn mạng.</li>
                  <li>Ký hiệu: $N'$ là tập các nút đã tìm được đường đi ngắn nhất; $D(v)$ là tổng chi phí ngắn nhất hiện tại từ nguồn $u$ tới nút $v$; $p(v)$ là nút đứng ngay trước $v$ trên đường đi đó.</li>
                  <li>Ở mỗi bước lặp: Chọn nút $w \notin N'$ có $D(w)$ nhỏ nhất đưa vào $N'$, sau đó cập nhật mọi nút $v$ kề với $w$ ($v \notin N'$):
                    <br/><code>D(v) = min { D(v), D(w) + c(w, v) }</code> (nếu $D(w) + c(w,v) < D(v)$ thì đổi $p(v) = w$).</li>
                </ul>
              </li>
              <li><strong>2. Thuật toán Phân tán Distance-Vector (Công thức Bellman-Ford - Dùng trong giao thức RIP):</strong>
                <ul>
                  <li>Mỗi Router chỉ biết chi phí tới các láng giềng trực tiếp và trao đổi vector khoảng cách với láng giềng theo công thức quy hoạch động Bellman-Ford:
                    <br/><code>d_x(y) = min_v { c(x, v) + d_v(y) }</code> (với $v$ chạy qua các nút láng giềng liền kề của $x$).</li>
                </ul>
              </li>
              <li><strong>3. Giao thức dẫn đường trên Internet:</strong>
                <ul>
                  <li><strong>IGP (Định tuyến nội miền trong cùng 1 hệ tự quản AS):</strong> <code>RIP</code> (dùng Distance-Vector theo số hop), <code>OSPF</code> (dùng Link-State Dijkstra), <code>IGRP</code>.</li>
                  <li><strong>EGP (Định tuyến liên miền giữa các AS khác nhau):</strong> <code>BGP</code> (Border Gateway Protocol).</li>
                </ul>
              </li>
            </ul>
          `
        }
      ],
      rubric: [
        "Thuộc lòng 3 dải IP Private: Lớp A (10.0.0.0/8), Lớp B (172.16.0.0 – 172.31.255.255), Lớp C (192.168.0.0 – 192.168.255.255) và địa chỉ Loopback (127.x.x.x).",
        "Xác định nhanh một địa chỉ IP/x bất kỳ là Địa chỉ mạng (phần host toàn bit 0), Địa chỉ quảng bá (phần host toàn bit 1) hay Địa chỉ máy trạm.",
        "Khi làm bài toán Phân mảnh IP (IP Fragmentation), luôn nhớ trừ 20 bytes IP Header trước khi chia payload cho 8 để tìm kích thước dữ liệu mỗi mảnh và tính Offset = Vị trí byte / 8.",
        "Lập đúng bảng chạy từng bước thuật toán Dijkstra với các cột: Bước, N', và D(v), p(v) cho từng đỉnh còn lại."
      ],
      exercises: [
        {
          id: "c4-ex1",
          badge: "Bài tập Trang 14 & 20-21 (Slide Chương 4)",
          title: "Phân lớp địa chỉ IP và Xác định Địa chỉ Mạng / Máy trạm / Quảng bá",
          problem: String.raw`
            <p><strong>Phần 1 (Trang 14):</strong> Xác định lớp của các địa chỉ sau và cho biết địa chỉ nào dùng trong mạng nội bộ (IP Private)?</p>
            <p><code>1) 150.100.255.255</code> &nbsp;|&nbsp; <code>2) 172.19.255.18</code> &nbsp;|&nbsp; <code>3) 19.234.253.0</code> &nbsp;|&nbsp; <code>4) 10.10.110.23</code> &nbsp;|&nbsp; <code>5) 192.168.221.176</code> &nbsp;|&nbsp; <code>6) 127.34.25.189</code> &nbsp;|&nbsp; <code>7) 203.162.217.73</code></p>
            <p><strong>Phần 2 (Trang 20-21):</strong> Xác định mỗi địa chỉ sau là <strong>Địa chỉ mạng</strong>, <strong>Địa chỉ quảng bá (Broadcast)</strong> hay <strong>Địa chỉ máy trạm (Host)</strong>?</p>
            <ol type="a">
              <li><code>203.178.142.130/27</code> (Tính địa chỉ mạng của IP này)</li>
              <li><code>133.27.4.160/26</code> và <code>133.27.4.128/26</code></li>
              <li>Bộ 4 địa chỉ: <code>203.178.142.128/25</code>, <code>203.178.142.128/24</code>, <code>203.178.142.127/25</code>, <code>203.178.142.127/24</code></li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Giải Phần 1 (Phân lớp dựa vào Octet đầu tiên &amp; IP Private):</strong>
                <ol>
                  <li><code>150.100.255.255</code>: Octet 1 = $150 \in [128..191]$ &rarr; <strong>Lớp B (IP Public)</strong>.</li>
                  <li><code>172.19.255.18</code>: Octet 1 = $172 \in [128..191]$ &rarr; <strong>Lớp B</strong>. Vì nằm trong dải <code>172.16.0.0 – 172.31.255.255</code> nên đây là <strong>IP Private (Mạng nội bộ)</strong>!</li>
                  <li><code>19.234.253.0</code>: Octet 1 = $19 \in [0..127]$ &rarr; <strong>Lớp A (IP Public)</strong>.</li>
                  <li><code>10.10.110.23</code>: Octet 1 = $10 \in [0..127]$ &rarr; <strong>Lớp A</strong>. Thuộc dải <code>10.0.0.0/8</code> nên là <strong>IP Private (Mạng nội bộ)</strong>!</li>
                  <li><code>192.168.221.176</code>: Octet 1 = $192 \in [192..223]$ &rarr; <strong>Lớp C</strong>. Thuộc dải <code>192.168.0.0/16</code> nên là <strong>IP Private (Mạng nội bộ)</strong>!</li>
                  <li><code>127.34.25.189</code>: Octet 1 = $127$ &rarr; <strong>Lớp A (Địa chỉ Loopback đặc biệt</strong> dùng kiểm tra card mạng cục bộ localhost).</li>
                  <li><code>203.162.217.73</code>: Octet 1 = $203 \in [192..223]$ &rarr; <strong>Lớp C (IP Public)</strong>.</li>
                </ol>
              </li>
              <li><strong>Giải Phần 2 (Nhận diện Địa chỉ Mạng / Host / Broadcast):</strong>
                <ul>
                  <li><strong>a) <code>203.178.142.130/27</code>:</strong> Với <code>/27</code>, số bit phần Host là $H' = 32 - 27 = 5\text{ bit}$ &rarr; Bước nhảy ở octet thứ 4 là $M = 2^5 = 32$. Các mạng con bắt đầu tại bội số của 32: <code>0, 32, 64, 96, 128, 160...</code>. Vì $130 \in [128..159]$ nên <strong>Địa chỉ mạng là <code>203.178.142.128/27</code></strong> (và <code>.130</code> là một địa chỉ máy trạm).</li>
                  <li><strong>b) Với <code>/26</code>:</strong> Số bit phần Host là $H' = 32 - 26 = 6\text{ bit}$ &rarr; Bước nhảy ở octet 4 là $M = 2^6 = 64$. Các mạng con lần lượt là:
                    <br/>- Mạng 0: <code>.0</code> (Broadcast <code>.63</code>)
                    <br/>- Mạng 1: <code>.64</code> (Broadcast <code>.127</code>)
                    <br/>- Mạng 2: <strong><code>133.27.4.128/26</code></strong> (Host từ <code>.129</code> đến <code>.190</code>, Broadcast là <strong><code>133.27.4.191/26</code></strong>).
                    <br/>&rarr; Do đó: <code>133.27.4.160/26</code> là <strong>Địa chỉ máy trạm (Host)</strong> thuộc mạng con <code>133.27.4.128/26</code>; còn <code>133.27.4.128/26</code> chính là <strong>Địa chỉ mạng con (Subnet Address)</strong>! (Cả hai cùng có địa chỉ quảng bá là <code>133.27.4.191/26</code>).
                  </li>
                  <li><strong>c) Bộ 4 địa chỉ Trang 21 (So sánh cực hay giữa <code>/24</code> và <code>/25</code>):</strong>
                    <br/>Với <code>/24</code> (1 mạng duy nhất từ <code>.0</code> đến <code>.255</code>): Địa chỉ mạng là <code>.0</code>, Broadcast là <code>.255</code>, mọi số từ <code>.1</code> đến <code>.254</code> đều là Host!
                    <br/>Với <code>/25</code> (bước nhảy $2^{32-25} = 128$): Chia làm 2 mạng con: Mạng 1 từ <code>.0</code> đến <code>.127</code> (Mạng: <code>.0</code>, Broadcast: <code>.127</code>) và Mạng 2 từ <code>.128</code> đến <code>.255</code> (Mạng: <code>.128</code>, Broadcast: <code>.255</code>).
                    <br/>&rarr; Kết quả:
                    <ol>
                      <li><code>203.178.142.128/25</code>: Là <strong>Địa chỉ mạng</strong> (của mạng con thứ 2).</li>
                      <li><code>203.178.142.128/24</code>: Là <strong>Địa chỉ máy trạm (Host)</strong>.</li>
                      <li><code>203.178.142.127/25</code>: Là <strong>Địa chỉ quảng bá (Broadcast)</strong> (của mạng con thứ 1).</li>
                      <li><code>203.178.142.127/24</code>: Là <strong>Địa chỉ máy trạm (Host)</strong>.</li>
                    </ol>
                  </li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c4-ex2",
          badge: "Bài tập Trang 28-29 & Bài 2 Trang 83 (Slide Chương 4)",
          title: "Chia mạng Lớp B 139.12.0.0/16 thành 4 mạng con và 5 mạng con",
          problem: String.raw`
            <p>Cho địa chỉ mạng <strong><code>139.12.0.0</code></strong> (Subnet mask mặc định <code>255.255.0.0</code> hay <code>/16</code>).</p>
            <ol type="a">
              <li>Địa chỉ mạng này thuộc lớp nào? Có bao nhiêu bit phần Network và phần Host ban đầu?</li>
              <li><strong>Trường hợp 1 (Trang 29):</strong> Chia mạng trên thành <strong>4 mạng con</strong>. Xác định địa chỉ mạng, địa chỉ quảng bá, dải địa chỉ host và số lượng host của mỗi mạng con.</li>
              <li><strong>Trường hợp 2 (Trang 28 &amp; 83):</strong> Chia mạng trên thành <strong>5 mạng con</strong>. Xác định các thông số tương tự.</li>
            </ol>
          `,
          solution: String.raw`
            <ul>
              <li><strong>a) Phân tích ban đầu:</strong> Octet 1 = $139 \in [128..191]$ &rarr; <strong>Lớp B</strong>. Số bit Network ban đầu $N = 16\text{ bit}$, số bit Host ban đầu $H = 16\text{ bit}$ (2 octet cuối).</li>
              <li><strong>b) Trường hợp 1: Chia thành 4 mạng con ($2^s = 4 \Rightarrow$ mượn $s = 2\text{ bit}$ ở octet thứ 3):</strong>
                <ul>
                  <li>Subnet Mask mới: <code>/18</code> (<code>255.255.192.0</code>). Số bit Host còn lại: $H' = 16 - 2 = 14\text{ bit}$.</li>
                  <li>Số lượng Host thực sự mỗi mạng con: $2^{14} - 2 = \mathbf{16.382\text{ hosts}}$.</li>
                  <li>Bước nhảy ở octet thứ 3: $2^{8 - 2} = 64$. Danh sách 4 mạng con:
                    <ol>
                      <li><strong>Mạng con 1:</strong> Network: <code>139.12.0.0/18</code> | Dải Host: <code>139.12.0.1 – 139.12.63.254</code> | Broadcast: <code>139.12.63.255</code></li>
                      <li><strong>Mạng con 2:</strong> Network: <code>139.12.64.0/18</code> | Dải Host: <code>139.12.64.1 – 139.12.127.254</code> | Broadcast: <code>139.12.127.255</code></li>
                      <li><strong>Mạng con 3:</strong> Network: <code>139.12.128.0/18</code> | Dải Host: <code>139.12.128.1 – 139.12.191.254</code> | Broadcast: <code>139.12.191.255</code></li>
                      <li><strong>Mạng con 4:</strong> Network: <code>139.12.192.0/18</code> | Dải Host: <code>139.12.192.1 – 139.12.255.254</code> | Broadcast: <code>139.12.255.255</code></li>
                    </ol>
                  </li>
                </ul>
              </li>
              <li><strong>c) Trường hợp 2: Chia thành 5 mạng con ($2^s \ge 5 \Rightarrow$ phải mượn $s = 3\text{ bit}$ ở octet thứ 3, tạo được $2^3 = 8$ mạng con, lấy 5 mạng):</strong>
                <ul>
                  <li>Subnet Mask mới: <code>/19</code> (<code>255.255.224.0</code>). Số bit Host còn lại: $H' = 16 - 3 = 13\text{ bit}$.</li>
                  <li>Số lượng Host thực sự mỗi mạng con: $2^{13} - 2 = \mathbf{8.190\text{ hosts}}$.</li>
                  <li>Bước nhảy ở octet thứ 3: $2^{8 - 3} = 32$. Danh sách các mạng con (tăng 32 ở octet 3):
                    <ol>
                      <li><strong>Mạng con 1:</strong> Network: <code>139.12.0.0/19</code> | Host: <code>139.12.0.1 – 139.12.31.254</code> | Broadcast: <code>139.12.31.255</code></li>
                      <li><strong>Mạng con 2:</strong> Network: <code>139.12.32.0/19</code> | Host: <code>139.12.32.1 – 139.12.63.254</code> | Broadcast: <code>139.12.63.255</code></li>
                      <li><strong>Mạng con 3:</strong> Network: <code>139.12.64.0/19</code> | Host: <code>139.12.64.1 – 139.12.95.254</code> | Broadcast: <code>139.12.95.255</code></li>
                      <li><strong>Mạng con 4:</strong> Network: <code>139.12.96.0/19</code> | Host: <code>139.12.96.1 – 139.12.127.254</code> | Broadcast: <code>139.12.127.255</code></li>
                      <li><strong>Mạng con 5:</strong> Network: <code>139.12.128.0/19</code> | Host: <code>139.12.128.1 – 139.12.159.254</code> | Broadcast: <code>139.12.159.255</code></li>
                      <li><em>(3 mạng con dự phòng 6, 7, 8 bắt đầu tại <code>139.12.160.0/19</code>, <code>139.12.192.0/19</code>, <code>139.12.224.0/19</code>).</em></li>
                    </ol>
                  </li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c4-ex3",
          badge: "Bài tập Tổng hợp 1, 3, 4, 5 (Trang 56 & 83-84 Slide Chương 4)",
          title: "Giải trọn bộ Bài tập Tổng hợp Chia mạng con CIDR (/12, /18, /19, /21, /28)",
          problem: String.raw`
            <p><strong>Câu 1 (Trang 83):</strong> Cho 2 địa chỉ IP: <code>192.168.5.9/28</code> và <code>192.168.5.39/28</code>. Tìm địa chỉ mạng, dải host, broadcast của từng IP và cho biết 2 máy này có cùng mạng con không?</p>
            <p><strong>Câu 2 (Trang 56):</strong> Cho IP <code>145.23.11.24/19</code>. Tìm subnet mask, địa chỉ mạng, broadcast và dải host chứa IP này.</p>
            <p><strong>Câu 3 (Trang 83):</strong> Cho IP <code>102.16.10.107/12</code>. Tìm địa chỉ mạng con, dải host và broadcast.</p>
            <p><strong>Câu 4 &amp; 5 (Trang 84):</strong> Chia mạng <code>172.19.160.0/21</code> làm 4 mạng con; Chia mạng <code>172.16.192.0/18</code> làm 4 mạng con.</p>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Giải Câu 1 (<code>192.168.5.9/28</code> và <code>192.168.5.39/28</code>):</strong>
                <br/>Với <code>/28</code> (Mask <code>255.255.255.240</code>), phần Host có $32 - 28 = 4\text{ bit} \Rightarrow$ Bước nhảy ở octet 4 là $M = 2^4 = 16$. Các mạng con bắt đầu tại <code>0, 16, 32, 48...</code>:
                <ul>
                  <li>IP <code>192.168.5.9/28</code> ($9 \in [0..15]$):
                    <br/>- Địa chỉ mạng: <strong><code>192.168.5.0/28</code></strong> | Broadcast: <strong><code>192.168.5.15</code></strong> | Dải Host: <code>192.168.5.1 – 192.168.5.14</code>.</li>
                  <li>IP <code>192.168.5.39/28</code> ($39 \in [32..47]$):
                    <br/>- Địa chỉ mạng: <strong><code>192.168.5.32/28</code></strong> | Broadcast: <strong><code>192.168.5.47</code></strong> | Dải Host: <code>192.168.5.33 – 192.168.5.46</code>.</li>
                  <li>&rarr; <strong>Kết luận:</strong> Hai máy này <strong>KHÔNG cùng mạng con</strong> (muốn giao tiếp phải qua Router).</li>
                </ul>
              </li>
              <li><strong>Giải Câu 2 (<code>145.23.11.24/19</code>):</strong>
                <br/>Thuộc <strong>Lớp B</strong>. Mask <code>/19</code> = <code>255.255.224.0</code>. Phần chia nằm ở octet thứ 3 với bước nhảy $2^{24-19} = 2^5 = 32$. Vì octet 3 là $11 \in [0..31]$ nên:
                <br/>- Địa chỉ mạng: <strong><code>145.23.0.0/19</code></strong> | Broadcast: <strong><code>145.23.31.255</code></strong> | Dải Host: <code>145.23.0.1 – 145.23.31.254</code>.
              </li>
              <li><strong>Giải Câu 3 (<code>102.16.10.107/12</code>):</strong>
                <br/>Thuộc <strong>Lớp A</strong>. Mask <code>/12</code> = <code>255.240.0.0</code>. Phần chia nằm ở octet thứ 2 với bước nhảy $2^{16-12} = 2^4 = 16$. Vì octet 2 là $16 \in [16..31]$ nên:
                <br/>- Địa chỉ mạng con: <strong><code>102.16.0.0/12</code></strong> | Broadcast: <strong><code>102.31.255.255</code></strong> | Dải Host: <code>102.16.0.1 – 102.31.255.254</code>.
              </li>
              <li><strong>Giải Câu 4 (Chia <code>172.19.160.0/21</code> làm 4 mạng con):</strong>
                <br/>Mượn thêm $s = 2\text{ bit}$ ($2^2 = 4$) &rarr; Mask mới là <code>/(21 + 2) = /23</code> (<code>255.255.254.0</code>). Bước nhảy ở octet thứ 3 là $2^{24-23} = 2^1 = 2$:
                <ol>
                  <li>Mạng 1: <code>172.19.160.0/23</code> | Host: <code>172.19.160.1 – 172.19.161.254</code> | Broadcast: <code>172.19.161.255</code></li>
                  <li>Mạng 2: <code>172.19.162.0/23</code> | Host: <code>172.19.162.1 – 172.19.163.254</code> | Broadcast: <code>172.19.163.255</code></li>
                  <li>Mạng 3: <code>172.19.164.0/23</code> | Host: <code>172.19.164.1 – 172.19.165.254</code> | Broadcast: <code>172.19.165.255</code></li>
                  <li>Mạng 4: <code>172.19.166.0/23</code> | Host: <code>172.19.166.1 – 172.19.167.254</code> | Broadcast: <code>172.19.167.255</code></li>
                </ol>
              </li>
              <li><strong>Giải Câu 5 (Chia <code>172.16.192.0/18</code> làm 4 mạng con):</strong>
                <br/>Mượn thêm $s = 2\text{ bit}$ &rarr; Mask mới là <code>/(18 + 2) = /20</code> (<code>255.255.240.0</code>). Bước nhảy ở octet thứ 3 là $2^{24-20} = 2^4 = 16$:
                <ol>
                  <li>Mạng 1: <code>172.16.192.0/20</code> | Host: <code>172.16.192.1 – 172.16.207.254</code> | Broadcast: <code>172.16.207.255</code></li>
                  <li>Mạng 2: <code>172.16.208.0/20</code> | Host: <code>172.16.208.1 – 172.16.223.254</code> | Broadcast: <code>172.16.223.255</code></li>
                  <li>Mạng 3: <code>172.16.224.0/20</code> | Host: <code>172.16.224.1 – 172.16.239.254</code> | Broadcast: <code>172.16.239.255</code></li>
                  <li>Mạng 4: <code>172.16.240.0/20</code> | Host: <code>172.16.240.1 – 172.16.255.254</code> | Broadcast: <code>172.16.255.255</code></li>
                </ol>
              </li>
            </ul>
          `
        },
        {
          id: "c4-ex4",
          badge: "Bài tập Tổng hợp 6 (Trang 84 Slide Chương 4) & Bài tập Dijkstra (Trang 72)",
          title: "Phân mảnh gói tin IPv4 (3000B qua MTU 500B) & Giải thuật Dijkstra",
          problem: String.raw`
            <p><strong>Bài 6 (Trang 84):</strong> Gửi một gói IP datagram kích thước <strong><code>3000 Bytes</code></strong> qua liên kết có <strong><code>MTU = 500 Bytes</code></strong>. Giả sử datagram gốc có <code>ID = 422</code> (và tiêu đề IP chuẩn dài 20 Bytes).
            <br/>a) Xác định số lượng mảnh (fragments) được sinh ra.
            <br/>b) Lập bảng xác định giá trị các trường (<code>Length</code>, <code>ID</code>, <code>Fragflag / MF</code>, <code>Offset</code>) của từng mảnh.</p>
            <p><strong>Bài tập Dijkstra (Trang 72a):</strong> Cho đồ thị mạng 6 đỉnh <code>u, x, v, w, e, z</code> với các cạnh:
            <code>c(u,x)=4, c(u,v)=2, c(x,v)=1, c(x,w)=5, c(v,w)=8, c(v,e)=10, c(w,e)=2, c(w,z)=6, c(e,z)=3</code>. Tìm đường đi ngắn nhất từ <code>u</code> tới các đỉnh còn lại.</p>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Giải Bài 6 (Phân mảnh gói IP 3000B qua MTU 500B):</strong>
                <ul>
                  <li>Gói IP gốc dài $3000\text{ B} = 20\text{ B (IP Header)} + \mathbf{2980\text{ B (Data)}}$.</li>
                  <li>Với $\text{MTU} = 500\text{ B}$, mỗi mảnh mang được tối đa $500 - 20 = \mathbf{480\text{ B Data}}$. Kiểm tra: $480 \div 8 = 60$ (chia hết cho 8!).</li>
                  <li>Số mảnh cần thiết: Chia $2980\text{ B}$ cho $480\text{ B}$:
                    <br/>$2980 = 6 \times 480 + 100$ (6 mảnh đầu mỗi mảnh chứa $480\text{ B}$ Data, mảnh thứ 7 cuối cùng chứa $100\text{ B}$ Data còn lại).
                    <br/>&rarr; <strong>Tổng cộng sinh ra <code>7 mảnh (fragments)</code>!</strong></li>
                  <li><strong>Bảng thông số 7 mảnh (IP Fragments):</strong>
                    <div class="data-table-wrap">
                      <table class="data-table">
                        <thead>
                          <tr><th>Mảnh</th><th>Dải Byte Data</th><th>Số Byte Data</th><th>Length (Header + Data)</th><th>ID</th><th>Fragflag (MF)</th><th>Offset (Byte đầu / 8)</th></tr>
                        </thead>
                        <tbody>
                          <tr><td><strong>Mảnh 1</strong></td><td>Byte 0 .. 479</td><td>480 B</td><td><strong>500 B</strong></td><td>422</td><td><strong>1</strong> (001)</td><td>$0 / 8 = \mathbf{0}$</td></tr>
                          <tr><td><strong>Mảnh 2</strong></td><td>Byte 480 .. 959</td><td>480 B</td><td><strong>500 B</strong></td><td>422</td><td><strong>1</strong> (001)</td><td>$480 / 8 = \mathbf{60}$</td></tr>
                          <tr><td><strong>Mảnh 3</strong></td><td>Byte 960 .. 1439</td><td>480 B</td><td><strong>500 B</strong></td><td>422</td><td><strong>1</strong> (001)</td><td>$960 / 8 = \mathbf{120}$</td></tr>
                          <tr><td><strong>Mảnh 4</strong></td><td>Byte 1440 .. 1919</td><td>480 B</td><td><strong>500 B</strong></td><td>422</td><td><strong>1</strong> (001)</td><td>$1440 / 8 = \mathbf{180}$</td></tr>
                          <tr><td><strong>Mảnh 5</strong></td><td>Byte 1920 .. 2399</td><td>480 B</td><td><strong>500 B</strong></td><td>422</td><td><strong>1</strong> (001)</td><td>$1920 / 8 = \mathbf{240}$</td></tr>
                          <tr><td><strong>Mảnh 6</strong></td><td>Byte 2400 .. 2879</td><td>480 B</td><td><strong>500 B</strong></td><td>422</td><td><strong>1</strong> (001)</td><td>$2400 / 8 = \mathbf{300}$</td></tr>
                          <tr><td><strong>Mảnh 7</strong></td><td>Byte 2880 .. 2979</td><td>100 B</td><td><strong>120 B</strong></td><td>422</td><td><strong>0</strong> (000)</td><td>$2880 / 8 = \mathbf{360}$</td></tr>
                        </tbody>
                      </table>
                    </div>
                  </li>
                </ul>
              </li>
              <li><strong>Giải Bài tập Dijkstra (Trang 72a - Từ đỉnh nguồn <code>u</code>):</strong>
                <div class="code-block"><pre>Bước | N'     | D(v),p(v) | D(x),p(x) | D(w),p(w) | D(e),p(e) | D(z),p(z)
-----+--------+-----------+-----------+-----------+-----------+----------
  0  | u      | [2,u]     | 4,u       | ∞         | ∞         | ∞
  1  | uv     |           | [3,v]     | 10,v      | 12,v      | ∞
  2  | uvx    |           |           | [8,x]     | 12,v      | ∞
  3  | uvxw   |           |           |           | [10,w]    | 14,w
  4  | uvxwe  |           |           |           |           | [13,e]
  5  | uvxwez | Hoàn tất!</pre></div>
                <p><strong>Kết luận đường đi ngắn nhất từ <code>u</code>:</strong>
                <code>u &rarr; v</code> (chi phí 2); <code>u &rarr; v &rarr; x</code> (chi phí 3); <code>u &rarr; v &rarr; x &rarr; w</code> (chi phí 8); <code>u &rarr; v &rarr; x &rarr; w &rarr; e</code> (chi phí 10); <code>u &rarr; v &rarr; x &rarr; w &rarr; e &rarr; z</code> (chi phí 13).</p>
              </li>
            </ul>
          `
        }
      ],
      quizzes: [
        {
          q: "Một mạng Lớp C có địa chỉ 192.168.10.0/24 cần chia thành 6 mạng con. Cần mượn bao nhiêu bit phần Host, Subnet Mask mới là gì và mỗi mạng con có tối đa bao nhiêu địa chỉ Host khả dụng?",
          options: [
            "Mượn 2 bit, Mask /26 (255.255.255.192), mỗi mạng con có 62 hosts.",
            "Mượn 3 bit, Mask /27 (255.255.255.224), tạo 8 mạng con, mỗi mạng con có 2^5 - 2 = 30 hosts.",
            "Mượn 4 bit, Mask /28 (255.255.255.240), mỗi mạng con có 14 hosts.",
            "Mượn 3 bit, Mask /27, mỗi mạng con có 32 hosts."
          ],
          correct: 1,
          explain: "Để chia 6 mạng con cần 2^s >= 6 => s = 3 bit (tạo 8 mạng con). Mask mới là /(24+3) = /27 (255.255.255.224). Số bit Host còn lại là 8 - 3 = 5 bit => Số Host khả dụng mỗi mạng con là 2^5 - 2 = 30 hosts."
        },
        {
          q: "Cho địa chỉ IP đi kèm tiền tố mạng là 203.178.142.127/25. Đây là loại địa chỉ gì?",
          options: [
            "Địa chỉ mạng con (Subnet Address).",
            "Địa chỉ quảng bá (Broadcast Address) của mạng con 203.178.142.0/25.",
            "Địa chỉ máy trạm (Host Address) hợp lệ.",
            "Địa chỉ Multicast lớp D."
          ],
          correct: 1,
          explain: "Với /25, 7 bit cuối là phần Host. Số 127 ở octet thứ 4 có dạng nhị phân là 0111 1111 (bit đầu thuộc phần mạng bằng 0, toàn bộ 7 bit phần Host đều bằng 1). Do đó 203.178.142.127/25 chính là địa chỉ Broadcast của mạng con 203.178.142.0/25!"
        },
        {
          q: "Khi một gói tin IPv4 Datagram kích thước 4000 bytes (20B Header + 3980B Data) đi qua liên kết có MTU = 1500 bytes, mảnh thứ hai (Fragment 2) sẽ có giá trị trường Fragment Offset bằng bao nhiêu?",
          options: [
            "1480",
            "1500",
            "185 (vì 1480 / 8 = 185)",
            "370"
          ],
          correct: 2,
          explain: "Mảnh 1 mang 1480 bytes dữ liệu (từ byte 0 đến 1479). Mảnh 2 bắt đầu từ byte dữ liệu thứ 1480, nên trường Fragment Offset = 1480 / 8 = 185."
        },
        {
          q: "Giao thức định tuyến nào sau đây sử dụng thuật toán trạng thái liên kết (Link-State / Dijkstra) và giao thức nào sử dụng cho định tuyến liên miền (EGP) giữa các Hệ tự quản (AS)?",
          options: [
            "RIP dùng Link-State; OSPF dùng cho định tuyến liên miền EGP.",
            "OSPF dùng thuật toán Link-State (Dijkstra); BGP là giao thức định tuyến ngoài (EGP) giữa các AS.",
            "ICMP dùng cho định tuyến nội miền; DHCP dùng cho định tuyến liên miền.",
            "BGP dùng thuật toán Dijkstra trong nội bộ mạng LAN."
          ],
          correct: 1,
          explain: "Trong nội bộ một AS (IGP): RIP dùng Distance-Vector còn OSPF dùng Link-State (Dijkstra). Giữa các AS khác nhau (EGP): Internet sử dụng giao thức BGP (Border Gateway Protocol)."
        }
      ]
    },

    // =========================================================================
    // CHƯƠNG 5
    // =========================================================================
    {
      id: 5,
      chip: "05",
      title: "Chương 5: Tầng Liên kết dữ liệu (Data Link Layer) & Mạng LAN",
      shortTitle: "Tầng Liên kết (CRC, MAC, ARP, Switch)",
      pdfFile: "../MMT-Chuong5-V2.pdf",
      slideCount: 66,
      duration: "6 tiết LT + 3 tiết BT",
      clo: "CLO5 · CLO6",
      lecturerAct: "Thuyết giảng dịch vụ Tầng Liên kết, kỹ thuật kiểm tra chẵn lẻ (Parity 1D/2D) và thuật toán chia đa thức Mã vòng CRC (XOR); phân tích 3 nhóm giao thức đa truy cập MAC (TDMA/FDMA/CDMA, ALOHA, CSMA/CD, Token), địa chỉ MAC, giao thức ARP và cơ chế tự học của Switch.",
      studentAct: "Thực hành giải các bài tập tính mã dư CRC R và kiểm tra lỗi khung tin tại phía thu bằng phép chia XOR (trang 17–20), truy vết sự thay đổi địa chỉ IP & MAC khi gói tin đi qua Router bằng ARP (trang 39–44) và lập bảng MAC Table tự học của Switch (trang 52–60).",
      pdfBookmarks: [
        { title: "5.1 Tổng quan Tầng Liên kết dữ liệu, Card mạng (NIC) & Kiểm tra Parity", page: 2, note: "Các dịch vụ tầng liên kết, cài đặt trên NIC, Parity 1 chiều & 2 chiều" },
        { title: "5.2 Mã kiểm tra dư vòng CRC (Cyclic Redundancy Check) & Bài tập (Trang 17–20)", page: 14, note: "Trang 14–20: Phép chia đa thức modulo-2 (XOR) tìm mã CRC R và 3 bài tập trang 19–20" },
        { title: "5.3 Giao thức Đa truy cập Đường truyền (MAC): Chia kênh, Ngẫu nhiên (CSMA/CD) & Lần lượt", page: 21, note: "TDMA/FDMA/CDMA, Slotted/Pure ALOHA, CSMA, CSMA/CD và Token Bus/Ring" },
        { title: "5.4 Địa chỉ vật lý MAC 48-bit & Giao thức phân giải địa chỉ ARP (Trang 35–44)", page: 35, note: "Trang 35–44: Cấu trúc MAC, bảng ARP và hành trình gói tin từ A qua Router R tới B" },
        { title: "5.5 Mạng LAN Ethernet (IEEE 802.3) & Cấu trúc Khung tin Ethernet", page: 45, note: "Các chuẩn 10BASE-T, 100BASE-TX, 1000BASE-T và 6 trường của Ethernet Frame" },
        { title: "5.6 Thiết bị Liên kết Mạng: Hub, Bridge & Cơ chế Tự học của Switch (Trang 52–60)", page: 52, note: "Trang 52–60: Phân biệt miền đụng độ Hub vs Switch và thuật toán Self-Learning MAC Table" },
        { title: "5.7 Mạng LAN Không dây (Wireless LAN - IEEE 802.11 a/b/g/n/ac)", page: 61, note: "Kiến trúc BSS, Access Point, mô hình Ad-hoc vs Infrastructure và các chuẩn WiFi" }
      ],
      syllabusItems: [
        {
          id: "5.1",
          code: "5.1",
          title: "Vai trò Tầng Liên kết dữ liệu, Card mạng (NIC) & Kiểm soát lỗi (Parity, Mã vòng CRC)",
          secNum: "5.1",
          criteria: [
            "Trình bày được các dịch vụ của tầng liên kết dữ liệu (Framing, MAC addressing, điều khiển truy cập, phát hiện/sửa lỗi) và vị trí cài đặt trên Card mạng (NIC).",
            "Phân biệt khả năng của Parity đơn 1 bit (chỉ phát hiện số lẻ bit lỗi) và Parity 2 chiều (phát hiện và tự sửa được lỗi 1 bit nhờ giao điểm hàng/cột).",
            "Giải chính xác các bài toán Mã vòng CRC (trang 19–20): đổi đa thức sinh G(x) ra chuỗi r+1 bit, thêm r bit 0 vào cuối dữ liệu D, chia modulo-2 (XOR) để tìm phần dư R (r bit) và kiểm tra lỗi tại phía thu."
          ]
        },
        {
          id: "5.2",
          code: "5.2",
          title: "Điều khiển truy cập đường truyền (Multiple Access Protocols - MAC)",
          secNum: "5.2",
          criteria: [
            "Giải thích được nguyên nhân gây Xung đột (Collision) trên kênh quảng bá dùng chung và phân loại 3 nhóm giao thức đa truy cập đường truyền.",
            "So sánh nhóm Phân chia kênh (TDMA, FDMA, CDMA - tốt khi tải nặng, lãng phí khi tải nhẹ) với nhóm Truy cập ngẫu nhiên (Slotted ALOHA hiệu suất 37%, Pure ALOHA 18%, CSMA, CSMA/CD).",
            "Giải thích tại sao CSMA ('nghe trước khi nói') vẫn xảy ra xung đột do trễ lan truyền d_prop, và cơ chế phát hiện xung đột hủy truyền ngay của CSMA/CD cùng nhóm thẻ bài (Token Bus 802.4, Token Ring 802.5)."
          ]
        },
        {
          id: "5.3",
          code: "5.3",
          title: "Địa chỉ MAC, Giao thức ARP, Ethernet (IEEE 802.3), Hub/Bridge/Switch & Wireless LAN",
          secNum: "5.3",
          criteria: [
            "So sánh tính chất địa chỉ vật lý MAC (48-bit Hexa phẳng, cố định theo NIC) với địa chỉ logic IP (32-bit phân cấp theo mạng) và mô tả cơ chế ARP Query (Broadcast FF-FF-FF-FF-FF-FF) / ARP Reply (Unicast).",
            "Truy vết chính xác 4 địa chỉ (Source IP, Dest IP, Source MAC, Dest MAC) khi gửi gói tin từ Host A (LAN 1) qua Router R sang Host B (LAN 2) (trang 41–44): IP nguồn/đích giữ nguyên, MAC nguồn/đích thay đổi theo từng chặng.",
            "Phân biệt preamble và SFD với các trường trong khung Ethernet II. Giải thích cách switch học địa chỉ MAC và chọn cổng chuyển tiếp (trang 52–60)."
          ]
        },
        {
          id: "5.4",
          code: "5.4",
          title: "Mạng LAN Không dây (Wireless LAN - IEEE 802.11) & Bảo mật WPA2",
          secNum: "5.3",
          criteria: [
            "Phân biệt các chuẩn mạng không dây IEEE 802.11a/b/g/n/ac về băng tần (2.4GHz vs 5GHz), tốc độ truyền dữ liệu và chuẩn bảo mật 802.11i (WPA2).",
            "So sánh hai mô hình kiến trúc khối dịch vụ cơ bản BSS: Mạng không dây độc lập Ad-hoc (Independent BSS - không dùng AP) và Mạng có hạ tầng Infrastructure BSS (kết nối qua trạm thu phát Access Point)."
          ]
        }
      ],
      summary: "Nắm chắc các dịch vụ tầng liên kết, kỹ thuật kiểm tra lỗi chẵn lẻ (Parity) và bài toán chia đa thức Mã vòng CRC (XOR), các giao thức đa truy cập đường truyền (TDMA/FDMA/CDMA, ALOHA, CSMA/CD, Token Ring/Bus), địa chỉ MAC 48-bit, giao thức ARP, chuẩn Ethernet 802.3, thiết bị Hub/Bridge/Switch và mạng không dây WLAN 802.11.",
      outcomes: [
        "Thực hiện thành thạo phép chia nhị phân không nhớ (modulo-2 / XOR) để tìm mã dư CRC R và kiểm tra lỗi khung tin tại phía thu.",
        "Phân loại và so sánh 3 nhóm giao thức đa truy cập đường truyền (MAC): Phân chia kênh (TDMA, FDMA, CDMA), Truy cập ngẫu nhiên (Pure/Slotted ALOHA, CSMA, CSMA/CD) và Theo phiên lần lượt (Token Bus, Token Ring).",
        "Giải thích cấu trúc địa chỉ vật lý MAC 48-bit, hoạt động của giao thức ARP trong cùng LAN và khi gửi gói tin qua Router sang LAN khác.",
        "Phân biệt rõ cơ chế hoạt động của Hub (Tầng 1), Bridge/Switch (Tầng 2 - tự học địa chỉ MAC vào bảng MAC Table) và các chuẩn Ethernet 802.3 / WiFi 802.11."
      ],
      bridgeNote: {
        title: "Liên hệ với Toán tử XOR (^) trong C++",
        text: "Phép chia đa thức để tính mã vòng CRC ở Chương 5 thực chất hoàn toàn không có phép mượn hay phép nhớ như số học thông thường, mà dùng 100% phép XOR bitwise (^) trong C++: hai bit giống nhau (0^0 hoặc 1^1) thì bằng 0, hai bit khác nhau (1^0 hoặc 0^1) thì bằng 1!"
      },
      diagrams: ["ch5_crc_parity", "ch5_mac_access", "ch5_arp_switch"],
      theory: [
        {
          num: "5.1",
          title: "Vai trò Tầng Liên kết dữ liệu, Card mạng (NIC) & Kiểm soát lỗi (Parity, Mã vòng CRC)",
          html: String.raw`
            <p><strong>Tầng liên kết dữ liệu (Link Layer)</strong> có nhiệm vụ chuyển gói tin <code>Datagram</code> từ một nút (Host/Router) tới <strong>nút liền kề trực tiếp (Node-to-Node)</strong> qua một liên kết đơn lẻ dưới dạng các <strong>Khung tin (Frames)</strong>. Tầng liên kết được cài đặt ngay trên chip của <strong>Card mạng (NIC - Network Interface Card / Adapter)</strong>.</p>
            <ul>
              <li><strong>Các dịch vụ của Tầng Liên kết:</strong> Đóng gói (<em>Framing</em>: bọc Datagram bằng Header + Trailer), Địa chỉ hóa vật lý (<em>MAC Addressing</em>), Điều khiển truy cập đường truyền (<em>MAC</em>), Điều khiển luồng và <strong>Phát hiện / Sửa lỗi bit</strong>.</li>
              <li><strong>1. Kiểm tra chẵn lẻ (Parity Check):</strong>
                <ul>
                  <li><em>Parity đơn (1 bit):</em> Thêm 1 bit $P$ để tổng số bit <code>1</code> là chẵn (Parity chẵn) hoặc lẻ (Parity lẻ). Chỉ phát hiện được khi số bit lỗi là số lẻ.</li>
                  <li><em>Parity 2 chiều (Ma trận hàng &amp; cột):</em> Có khả năng <strong>phát hiện VÀ tự sửa được lỗi 1 bit</strong> (nhờ giao điểm của hàng và cột bị sai parity)!</li>
                </ul>
              </li>
              <li><strong>2. Mã vòng CRC (Cyclic Redundancy Check - Trọng tâm bài tập Chương 5!):</strong>
                <ul>
                  <li>Cho chuỗi dữ liệu gốc $D$ dài $d\text{ bit}$, và chuỗi sinh (đa thức sinh) $G$ dài $r + 1\text{ bit}$ (luôn bắt đầu và kết thúc bằng bit <code>1</code>; bậc cao nhất của đa thức $G(x)$ chính là $r$).</li>
                  <li><strong>Cách tính mã CRC $R$ (dài đúng $r\text{ bit}$) tại bên gửi:</strong>
                    <ol>
                      <li>Viết đa thức $G(x)$ thành chuỗi nhị phân $r+1$ bit (VD: $G = x^4 + x + 1 = 1\cdot x^4 + 0\cdot x^3 + 0\cdot x^2 + 1\cdot x^1 + 1\cdot x^0 \Rightarrow G = \mathbf{10011}$, có $5\text{ bit} \Rightarrow r = 4$).</li>
                      <li>Thêm $r$ bit <code>0</code> vào bên phải dữ liệu $D$ để tạo chuỗi $D \cdot 2^r$.</li>
                      <li>Thực hiện chia $(D \cdot 2^r)$ cho $G$ theo phép chia modulo-2 (dùng phép <strong>XOR</strong>: hễ bit đầu của số bị chia là <code>1</code> thì thương là <code>1</code> và đem XOR với $G$; nếu bit đầu là <code>0</code> thì hạ bit tiếp theo xuống).</li>
                      <li><strong>Phần dư cuối cùng (lấy đủ $r$ bit) chính là mã CRC $R$</strong>. Khung truyền đi là $\langle D, R \rangle$ (ghép $R$ vào đuôi $D$).</li>
                    </ol>
                  </li>
                  <li><strong>Cách kiểm tra lỗi tại bên nhận:</strong> Đem toàn bộ chuỗi nhận được $\langle D', R' \rangle$ chia modulo-2 (XOR) cho $G$. Nếu <strong>số dư bằng <code>0</code></strong> &rarr; Không có lỗi; Nếu <strong>số dư khác <code>0</code></strong> &rarr; Phát hiện có lỗi bit!</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          num: "5.2",
          title: "Điều khiển truy cập đường truyền (Multiple Access Protocols - MAC)",
          html: String.raw`
            <p>Khi nhiều nút cùng chia sẻ chung một kênh truyền quảng bá (như sóng WiFi hoặc cáp Ethernet dùng chung), nếu 2 nút truyền cùng lúc sẽ gây <strong>Xung đột / Đụng độ (Collision)</strong>. Các giao thức đa truy cập chia làm 3 nhóm:</p>
            <ul>
              <li><strong>Nhóm 1: Phân chia kênh (Channel Partitioning):</strong>
                <ul>
                  <li><strong>TDMA (Time Division):</strong> Chia thời gian thành các khung và khe thời gian cố định cho từng trạm.</li>
                  <li><strong>FDMA (Frequency Division):</strong> Chia dải tần thành các băng tần con riêng biệt cho từng trạm.</li>
                  <li><strong>CDMA (Code Division):</strong> Mỗi trạm dùng một mã trải phổ duy nhất.</li>
                  <li><em>Ưu/Nhược:</em> Công bằng, không bao giờ đụng độ khi tải nặng; nhưng <strong>lãng phí băng thông khi tải nhẹ</strong> (khe thời gian/băng tần của trạm không có dữ liệu bị bỏ rỗi).</li>
                </ul>
              </li>
              <li><strong>Nhóm 2: Truy cập ngẫu nhiên (Random Access):</strong> Không chia kênh; trạm nào có dữ liệu thì truyền ở toàn bộ tốc độ kênh $R$, nếu đụng độ thì đợi thời gian ngẫu nhiên rồi truyền lại. Hiệu quả khi tải nhẹ nhưng dễ đụng độ khi tải nặng:
                <ul>
                  <li><strong>Slotted ALOHA:</strong> Chia khe thời gian đồng bộ, chỉ phát ở đầu khe. Hiệu suất tối đa = <strong>$1/e \approx 0,37$ ($37\%$)</strong>.</li>
                  <li><strong>Pure ALOHA (Không chia khe):</strong> Có khung là truyền ngay, khoảng thời gian dễ đụng độ gấp đôi $[t_0-1, t_0+1]$ nên hiệu suất giảm một nửa còn $1/(2e) \approx 18\%$.</li>
                  <li><strong>CSMA (Carrier Sense Multiple Access):</strong> <em>"Nghe trước khi nói"</em> – Kênh rỗi mới truyền, kênh bận thì hoãn. Tuy nhiên <strong>vẫn xảy ra đụng độ</strong> do độ trễ lan truyền tín hiệu ($d_{prop}$) khiến 2 trạm ở xa chưa kịp nghe thấy tín hiệu của nhau!</li>
                  <li><strong>CSMA/CD (Collision Detection - Dùng trong Ethernet có dây IEEE 802.3):</strong> <em>"Nghe trong khi nói"</em> – Nếu phát hiện xung đột thì <strong>hủy bỏ truyền ngay lập tức</strong> (không truyền cố hết khung bị hỏng) và rút lui đợi ngẫu nhiên (backoff).</li>
                </ul>
              </li>
              <li><strong>Nhóm 3: Truy cập theo phiên lần lượt (Taking-Turns):</strong> Dung hòa ưu điểm của cả 2 nhóm trên bằng cách dùng <strong>Thẻ bài (Token)</strong> chạy vòng quanh các trạm (<strong>Token Bus IEEE 802.4</strong> và <strong>Token Ring IEEE 802.5</strong>): chỉ trạm nào giữ thẻ bài "rỗi" mới được phép truyền dữ liệu.</li>
            </ul>
          `
        },
        {
          num: "5.3",
          title: "Địa chỉ MAC, Giao thức ARP, Ethernet (IEEE 802.3), Hub/Bridge/Switch & Wireless LAN",
          html: String.raw`
            <ul>
              <li><strong>Địa chỉ vật lý MAC (48 bits = 6 Bytes):</strong> Biểu diễn thành 6 cặp số Hexa (VD: <code>1A-2F-BB-76-09-AD</code>, trong đó 3 bytes đầu là mã nhà sản xuất do IEEE cấp, 3 bytes sau là số serial duy nhất của card mạng). Địa chỉ MAC có cấu trúc phẳng (mang card đi mạng nào cũng giữ nguyên, giống số CCCD), còn địa chỉ IP có cấu trúc phân cấp (đổi mạng phải đổi IP, giống địa chỉ bưu điện). Để xem địa chỉ MAC trên Windows dùng lệnh: <code>ipconfig /all</code> (trường <em>Physical Address</em>).</li>
              <li><strong>Giao thức phân giải địa chỉ ARP (Address Resolution Protocol):</strong>
                <ul>
                  <li>Dùng để <strong>tìm địa chỉ MAC khi đã biết địa chỉ IP</strong> của một nút nằm trong cùng mạng LAN. Mỗi máy lưu bảng bộ đệm <code>ARP Table</code> gồm các bộ <code>&lt;IP address; MAC address; thời hạn tùy hệ điều hành&gt;</code>.</li>
                  <li>Khi A muốn gửi khung cho B nhưng chưa có MAC của B trong bảng ARP: A gửi gói <strong>ARP Query quảng bá (Broadcast)</strong> với địa chỉ MAC đích = <strong><code>FF-FF-FF-FF-FF-FF</code></strong>. Mọi máy trong LAN đều nhận được, nhưng chỉ máy B trả lời lại bằng gói <strong>ARP Reply (Unicast)</strong> gửi riêng tới MAC của A.</li>
                </ul>
              </li>
              <li><strong>Chuẩn Ethernet (IEEE 802.3) &amp; Cấu trúc Khung Ethernet:</strong>
                <ul>
                  <li>Các chuẩn phổ biến: <code>10BASE-T</code> (10Mbps, cáp UTP), <code>100BASE-TX</code> (Fast Ethernet 802.3u, 100Mbps, 2 đôi cáp UTP Cat-5), <code>1000BASE-T</code> (Gigabit Ethernet 802.3ab, 1Gbps, 4 đôi UTP), <code>1000BASE-SX/LX</code> (cáp quang).</li>
                  <li><strong>Ethernet II không gắn thẻ VLAN.</strong> Trước khung có 7 byte preamble và 1 byte SFD để đồng bộ và đánh dấu đầu khung. Khung MAC gồm MAC đích và nguồn (mỗi địa chỉ 6 byte), EtherType (2 byte), dữ liệu kèm phần đệm (46–1.500 byte) và FCS (4 byte) để phát hiện lỗi.</li>
                </ul>
              </li>
              <li><strong>Phân biệt thiết bị Hub, Bridge và Switch:</strong>
                <ul>
                  <li><strong>Hub (Tầng 1 - Vật lý):</strong> Sao chép bit từ 1 cổng ra <strong>tất cả các cổng còn lại</strong> (các máy nối vào Hub nằm chung 1 miền đụng độ). Có 3 loại: Hub thụ động (chỉ nối dây), Hub chủ động (khuếch đại tín hiệu), Hub thông minh (hỗ trợ quản trị).</li>
                  <li><strong>Bridge &amp; Switch (Tầng 2 - Liên kết dữ liệu):</strong> Có khả năng <strong>lọc và chuyển tiếp khung theo địa chỉ MAC</strong>, phân tách mỗi cổng thành một miền đụng độ riêng (không đụng độ, hỗ trợ truyền song công Full-duplex).
                    <br/><strong>Cơ chế Switch tự học địa chỉ MAC (Self-Learning):</strong>
                    (1) Khi nhận Frame từ máy A ở cổng <code>f0/1</code>, Switch ghi ngay <code>(MAC_A &rarr; cổng f0/1)</code> vào bảng MAC Table.
                    (2) Nếu chưa có <code>MAC_B</code> trong bảng &rarr; Switch <strong>Flood (chuyển tiếp ra tất cả các cổng trừ cổng vào f0/1)</strong>.
                    (3) Khi B trả lời từ cổng <code>f0/2</code>, Switch học thêm <code>(MAC_B &rarr; cổng f0/2)</code> và chuyển thẳng khung về riêng cổng <code>f0/1</code> của A!</li>
                </ul>
              </li>
              <li><strong>Mạng không dây Wireless LAN (IEEE 802.11):</strong>
                Gồm các chuẩn <code>802.11b</code> (2.4GHz, 11Mbps), <code>802.11a</code> (5GHz, 54Mbps), <code>802.11g</code> (2.4GHz, 54Mbps), <code>802.11n</code> (2.4/5GHz, MIMO 600Mbps), <code>802.11ac</code> (5GHz, 1Gbps), <code>802.11i</code> (bảo mật WPA2). Khối cơ bản là <strong>BSS</strong>: có 2 mô hình là <em>Ad-hoc (Independent BSS - không có AP)</em> và <em>Infrastructure BSS (qua trạm phát Access Point)</em>.</li>
            </ul>
          `
        }
      ],
      rubric: [
        "Đổi đúng đa thức sinh G(x) ra chuỗi bit nhị phân (ví dụ G = x^4 + x + 1 -> 10011 có 5 bit => bậc r = 4, cần thêm 4 bit 0 vào cuối D trước khi chia).",
        "Chia nhị phân không nhớ (XOR) chính xác để tìm phần dư R và kiểm tra lại bằng cách chia <D, R> cho G phải ra số dư bằng 0.",
        "Nhớ rõ khi gói tin đi từ Host A (LAN 1) qua Router R sang Host B (LAN 2): Địa chỉ IP nguồn/đích giữ nguyên suốt hành trình, nhưng Địa chỉ MAC nguồn/đích đổi mới ở mỗi chặng liên kết.",
        "Mô tả đúng từng bước Switch tự học địa chỉ MAC nguồn (Source MAC) của khung tin đi vào cổng và tra bảng MAC Table theo địa chỉ MAC đích (Dest MAC)."
      ],
      exercises: [
        {
          id: "c5-ex1",
          badge: "Bài tập 1 (Trang 19 Slide Chương 5)",
          title: "Tính Mã vòng CRC và Chuỗi truyền đi ⟨D, R⟩ với G = x^4 + x + 1",
          problem: String.raw`
            <p>Cho chuỗi dữ liệu ban đầu cần truyền là <strong><code>D = 10100101</code></strong> (8 bits). Đa thức sinh là <strong>$G = x^4 + x + 1$</strong>.</p>
            <p>Hãy xác định chuỗi bit của $G$, số bit dư $r$, tính mã CRC $R$ và viết chuỗi dữ liệu truyền đi $\langle D, R \rangle$.</p>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Bước 1: Đổi đa thức sinh $G(x)$ ra chuỗi nhị phân:</strong>
                <br/>$G = 1\cdot x^4 + 0\cdot x^3 + 0\cdot x^2 + 1\cdot x^1 + 1\cdot x^0 \Rightarrow \mathbf{G = 10011}$ (gồm $5\text{ bits} \Rightarrow$ bậc $r = 4\text{ bits}$).
              </li>
              <li><strong>Bước 2: Tạo chuỗi $D \cdot 2^4$ bằng cách thêm $r = 4$ bit <code>0</code> vào cuối $D$:</strong>
                <br/>$D \cdot 2^4 = \mathbf{10100101\ 0000}$ (12 bits).
              </li>
              <li><strong>Bước 3: Thực hiện phép chia modulo-2 (XOR) của <code>101001010000</code> cho <code>10011</code>:</strong>
                <div class="code-block"><pre>101001010000 ⊕ 100110000000 = 001111010000
001111010000 ⊕ 001001100000 = 000110110000
000110110000 ⊕ 000100110000 = 000010000000
000010000000 ⊕ 000010011000 = 000000011000
000000011000 ⊕ 000000010011 = 000000001011</pre></div>
              </li>
              <li><strong>Kết luận:</strong>
                <ul>
                  <li>Mã CRC (4 bits): <strong><code>R = 1011</code></strong>.</li>
                  <li>Chuỗi dữ liệu truyền đi $\langle D, R \rangle$: <strong><code>101001011011</code></strong> (12 bits).</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c5-ex2",
          badge: "Bài tập 2 (Trang 19 Slide Chương 5)",
          title: "Tính Mã vòng CRC với D = 1101 1100 và Đa thức sinh G = x^4 + x^2 + 1",
          problem: String.raw`
            <p>Cho chuỗi dữ liệu cần truyền là <strong><code>D = 1101 1100</code></strong> (8 bits) với đa thức sinh <strong>$G = x^4 + x^2 + 1$</strong>. Hãy tính mã CRC $R$ và chuỗi truyền đi $\langle D, R \rangle$.</p>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Bước 1: Đổi đa thức sinh $G(x)$ ra chuỗi nhị phân:</strong>
                <br/>$G = 1\cdot x^4 + 0\cdot x^3 + 1\cdot x^2 + 0\cdot x^1 + 1\cdot x^0 \Rightarrow \mathbf{G = 10101}$ ($5\text{ bits} \Rightarrow r = 4\text{ bits}$).
              </li>
              <li><strong>Bước 2: Thêm $r = 4$ bit <code>0</code> vào cuối $D$:</strong>
                <br/>$D \cdot 2^4 = \mathbf{11011100\ 0000}$ (12 bits).
              </li>
              <li><strong>Bước 3: Chia modulo-2 (XOR) <code>110111000000</code> cho <code>10101</code>:</strong>
                <div class="code-block"><pre>110111000000 ⊕ 101010000000 = 011101000000
011101000000 ⊕ 010101000000 = 001000000000
001000000000 ⊕ 001010100000 = 000010100000
000010100000 ⊕ 000010101000 = 000000001000</pre></div>
              </li>
              <li><strong>Kết luận:</strong>
                <ul>
                  <li>Mã CRC (4 bits): <strong><code>R = 1000</code></strong>.</li>
                  <li>Chuỗi dữ liệu truyền đi $\langle D, R \rangle$: <strong><code>110111001000</code></strong>.</li>
                </ul>
              </li>
            </ul>
          `
        },
        {
          id: "c5-ex3",
          badge: "Bài tập 3 (Trang 19 Slide Chương 5)",
          title: "Kiểm tra lỗi chuỗi dữ liệu nhận được tại phía thu bằng CRC",
          problem: String.raw`
            <p>Chuỗi dữ liệu nhận được tại phía thu là <strong><code>&lt;D', R'&gt; = 1001 0100 1101</code></strong> (12 bits). Với đa thức sinh <strong>$G = x^4 + x + 1$</strong>, hãy xác định xem dữ liệu nhận được có bị lỗi trên đường truyền hay không?</p>
          `,
          solution: String.raw`
            <ul>
              <li>Đa thức sinh $G = x^4 + x + 1 \Rightarrow \mathbf{G = 10011}$ (5 bits).</li>
              <li>Tại phía thu, ta đem chia trực tiếp chuỗi nhận được <code>100101001101</code> (12 bits, <em>không thêm bit 0</em>) cho <code>10011</code> bằng phép XOR:
                <div class="code-block"><pre>100101001101 ⊕ 100110000000 = 000011001101
000011001101 ⊕ 000010011000 = 000001010101
000001010101 ⊕ 000001001100 = 000000011001
000000011001 ⊕ 000000010011 = 000000001010</pre></div>
              </li>
              <li><strong>Kết luận:</strong> Vì phép chia $\langle D', R' \rangle$ cho $G$ cho <strong>số dư là <code>1010</code> $\ne 0$</strong>, nên chuỗi dữ liệu nhận được tại phía thu <strong>ĐÃ BỊ LỖI BIT trên đường truyền!</strong></li>
            </ul>
          `
        },
        {
          id: "c5-ex4",
          badge: "Bài tập Tổng hợp LAN (Trang 41-43 & 57-59 Slide Chương 5)",
          title: "Phân tích địa chỉ IP/MAC qua Router & Bảng MAC Table của Switch",
          problem: String.raw`
            <p>Cho sơ đồ mạng (Trang 42-43 Slide Chương 5):
            <br/>- <strong>Host A (LAN 1):</strong> <code>IP_A = 111.111.111.111</code>, <code>MAC_A = 74-29-9C-E8-FF-55</code>.
            <br/>- <strong>Router R:</strong> Cổng trái nối LAN 1 có <code>IP_R1 = 111.111.111.110</code>, <code>MAC_R1 = E6-E9-00-17-BB-4B</code>; Cổng phải nối LAN 2 có <code>IP_R2 = 222.222.222.220</code>, <code>MAC_R2 = 1A-23-F9-CD-06-9B</code>.
            <br/>- <strong>Host B (LAN 2):</strong> <code>IP_B = 222.222.222.222</code>, <code>MAC_B = 49-BD-D2-C7-56-2A</code>.</p>
            <p>Hãy chỉ rõ giá trị của 4 trường: <code>Source IP, Dest IP, Source MAC, Dest MAC</code> trong khung tin ở <strong>Chặng 1 (từ A tới R)</strong> và ở <strong>Chặng 2 (từ R tới B)</strong>.</p>
          `,
          solution: String.raw`
            <ul>
              <li><strong>Chặng 1 (Khung Ethernet đi trên LAN 1 từ Host A tới cổng trái của Router R):</strong>
                <ul>
                  <li><code>Source IP</code> = <code>111.111.111.111</code> (IP của A)</li>
                  <li><code>Dest IP</code> = <code>222.222.222.222</code> (IP của B)</li>
                  <li><code>Source MAC</code> = <strong><code>74-29-9C-E8-FF-55</code></strong> (MAC của A)</li>
                  <li><code>Dest MAC</code> = <strong><code>E6-E9-00-17-BB-4B</code></strong> (MAC cổng trái của Router R – tìm được nhờ giao thức ARP trong LAN 1!).</li>
                </ul>
              </li>
              <li><strong>Chặng 2 (Khung Ethernet mới do Router R đóng gói gửi trên LAN 2 tới Host B):</strong>
                <ul>
                  <li><code>Source IP</code> = <code>111.111.111.111</code> (IP của A – <em>Giữ nguyên không đổi!</em>)</li>
                  <li><code>Dest IP</code> = <code>222.222.222.222</code> (IP của B – <em>Giữ nguyên không đổi!</em>)</li>
                  <li><code>Source MAC</code> = <strong><code>1A-23-F9-CD-06-9B</code></strong> (MAC cổng phải của Router R)</li>
                  <li><code>Dest MAC</code> = <strong><code>49-BD-D2-C7-56-2A</code></strong> (MAC của Host B – tìm được nhờ Router R chạy giao thức ARP trên LAN 2!).</li>
                </ul>
              </li>
            </ul>
          `
        }
      ],
      quizzes: [
        {
          q: "Với kỹ thuật kiểm tra lỗi Mã vòng CRC, nếu bên gửi sử dụng đa thức sinh G = x^4 + x + 1 (chuỗi 5 bit: 10011), thì mã dư CRC (R) gắn vào đuôi dữ liệu sẽ có độ dài bao nhiêu bit?",
          options: [
            "5 bits (bằng độ dài của G)",
            "4 bits (bằng bậc cao nhất r của đa thức G, tức là độ dài G trừ 1)",
            "8 bits (1 byte cố định)",
            "16 bits (như Internet Checksum)"
          ],
          correct: 1,
          explain: "Chuỗi sinh G gồm r + 1 bits thì phần dư CRC R luôn có độ dài đúng bằng r bits (bằng bậc của đa thức sinh G). Với G = x^4 + x + 1 (5 bits), r = 4 bits."
        },
        {
          q: "Khi Host A muốn tìm địa chỉ MAC của Host B trong cùng mạng LAN bằng giao thức ARP, gói tin ARP Query do A gửi đi sẽ có địa chỉ MAC đích là gì?",
          options: [
            "00-00-00-00-00-00",
            "Địa chỉ MAC quảng bá (Broadcast): FF-FF-FF-FF-FF-FF",
            "Địa chỉ MAC của Default Gateway Router",
            "127.0.0.1"
          ],
          correct: 1,
          explain: "Vì A chưa biết địa chỉ MAC của B nên A phải phát gói ARP Query quảng bá tới tất cả các máy trong LAN bằng địa chỉ MAC đích quảng bá FF-FF-FF-FF-FF-FF."
        },
        {
          q: "Phương pháp điều khiển truy cập đường truyền nào được sử dụng trong chuẩn mạng LAN có dây Ethernet (IEEE 802.3)?",
          options: [
            "TDMA (Phân chia khe thời gian cố định)",
            "Token Ring (Dùng thẻ bài chạy vòng tròn)",
            "CSMA/CD (Đa truy cập cảm nhận sóng mang có phát hiện xung đột)",
            "FDMA (Phân chia tần số)"
          ],
          correct: 2,
          explain: "Ethernet IEEE 802.3 sử dụng giao thức truy cập ngẫu nhiên CSMA/CD: nghe trước khi truyền, vừa truyền vừa nghe ngóng, nếu phát hiện xung đột thì hủy truyền ngay và rút lui ngẫu nhiên."
        },
        {
          q: "Khi một bộ chuyển mạch Switch (có bảng MAC Table ban đầu đang trống) nhận được một Frame từ máy A (ở cổng f0/1) gửi tới máy B (ở cổng f0/2), Switch sẽ xử lý như thế nào?",
          options: [
            "Hủy bỏ Frame vì chưa có địa chỉ của B trong bảng MAC Table.",
            "Ghi địa chỉ MAC của A gắn với cổng f0/1 vào bảng MAC Table, sau đó chuyển tiếp (Flood) Frame đó ra tất cả các cổng còn lại (trừ cổng f0/1).",
            "Chỉ gửi Frame ra cổng f0/2 ngay lập tức mà không cần học địa chỉ.",
            "Gửi gói tin ICMP báo lỗi về cho máy A."
          ],
          correct: 1,
          explain: "Switch luôn tự học địa chỉ MAC nguồn của Frame đi vào cổng (ghi MAC A -> f0/1). Vì chưa biết MAC đích B nằm ở cổng nào nên Switch sẽ chuyển tiếp (flood) Frame đó ra tất cả các cổng khác trừ cổng nguồn f0/1."
        }
      ]
    }
  ]
};
