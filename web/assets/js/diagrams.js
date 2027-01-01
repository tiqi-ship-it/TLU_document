window.MMT_DIAGRAMS = {
  // ==================== CHƯƠNG 1 ====================
  ch1_architecture: {
    chapterId: 1,
    pdfPage: 12,
    title: "Hình 1.1: Cấu trúc Internet (Biên mạng - Mạng truy cập - Lõi mạng) & Các hình trạng (Topology)",
    caption: "Biên mạng gồm các End Systems (Client/Server), kết nối vào Lõi mạng (các Router đan lưới) thông qua Mạng truy cập (DSL, FTTH, Ethernet, WiFi).",
    svg: `<svg viewBox="0 0 900 380" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="380" rx="14" fill="#0f172a"/>
      <!-- Left: Network Edge & Access -->
      <rect x="20" y="20" width="270" height="340" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="155" y="48" fill="#38bdf8" font-weight="700" font-size="15" text-anchor="middle">1. BIÊN MẠNG &amp; TRUY CẬP</text>
      <text x="155" y="68" fill="#94a3b8" font-size="11" text-anchor="middle">(Network Edge &amp; Access Networks)</text>
      
      <rect x="40" y="88" width="230" height="68" rx="8" fill="#0f172a" stroke="#38bdf8" stroke-dasharray="4 2"/>
      <text x="55" y="112" fill="#e2e8f0" font-weight="700" font-size="13">🏠 Mạng gia đình (Home)</text>
      <text x="55" y="132" fill="#94a3b8" font-size="11">DSL, Cable (HFC), FTTH (ONT/OLT)</text>
      <text x="55" y="147" fill="#38bdf8" font-size="11" font-family="JetBrains Mono">WiFi 802.11 / Ethernet</text>

      <rect x="40" y="172" width="230" height="68" rx="8" fill="#0f172a" stroke="#818cf8" stroke-dasharray="4 2"/>
      <text x="55" y="196" fill="#e2e8f0" font-weight="700" font-size="13">🏢 Mạng tổ chức (Enterprise)</text>
      <text x="55" y="216" fill="#94a3b8" font-size="11">Ethernet Switch (100Mbps - 10Gbps)</text>
      <text x="55" y="231" fill="#818cf8" font-size="11" font-family="JetBrains Mono">Client PCs + Data Center Servers</text>

      <rect x="40" y="256" width="230" height="68" rx="8" fill="#0f172a" stroke="#34d399" stroke-dasharray="4 2"/>
      <text x="55" y="280" fill="#e2e8f0" font-weight="700" font-size="13">📱 Không dây diện rộng</text>
      <text x="55" y="300" fill="#94a3b8" font-size="11">Trạm thu phát Base Station (vài chục km)</text>
      <text x="55" y="315" fill="#34d399" font-size="11" font-family="JetBrains Mono">3G (&gt;1 Mbps) / 4G LTE (&gt;10 Mbps)</text>

      <!-- Middle: Network Core -->
      <rect x="310" y="20" width="290" height="340" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="455" y="48" fill="#a78bfa" font-weight="700" font-size="15" text-anchor="middle">2. LÕI MẠNG (NETWORK CORE)</text>
      <text x="455" y="68" fill="#94a3b8" font-size="11" text-anchor="middle">Lưới các Packet Switches (Routers)</text>

      <!-- Router Mesh -->
      <line x1="365" y1="135" x2="455" y2="105" stroke="#6366f1" stroke-width="2.5"/>
      <line x1="365" y1="135" x2="455" y2="185" stroke="#6366f1" stroke-width="2.5"/>
      <line x1="455" y1="105" x2="545" y2="135" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="455" y1="185" x2="545" y2="135" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="455" y1="105" x2="455" y2="185" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 2"/>
      <line x1="270" y1="125" x2="345" y2="135" stroke="#38bdf8" stroke-width="2"/>
      <line x1="270" y1="205" x2="345" y2="145" stroke="#818cf8" stroke-width="2"/>

      <circle cx="365" cy="135" r="22" fill="#4f46e5" stroke="#c7d2fe" stroke-width="2"/>
      <text x="365" y="140" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">R1</text>
      <circle cx="455" cy="105" r="22" fill="#4f46e5" stroke="#c7d2fe" stroke-width="2"/>
      <text x="455" y="110" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">R2</text>
      <circle cx="455" cy="185" r="22" fill="#4f46e5" stroke="#c7d2fe" stroke-width="2"/>
      <text x="455" y="190" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">R3</text>
      <circle cx="545" cy="135" r="22" fill="#0284c7" stroke="#bae6fd" stroke-width="2"/>
      <text x="545" y="140" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">ISP</text>

      <rect x="330" y="230" width="250" height="110" rx="8" fill="#0f172a" stroke="#475569"/>
      <text x="455" y="252" fill="#f8fafc" font-weight="700" font-size="12" text-anchor="middle">So sánh Chuyển mạch Gói vs Kênh</text>
      <text x="342" y="274" fill="#38bdf8" font-size="11">• CM Gói (Packet):</text>
      <text x="350" y="290" fill="#cbd5e1" font-size="10.5">Store-and-Forward, chia sẻ băng thông,</text>
      <text x="350" y="305" fill="#cbd5e1" font-size="10.5">có trễ hàng đợi &amp; mất gói (Internet dùng).</text>
      <text x="342" y="325" fill="#fbbf24" font-size="11">• CM Kênh (Circuit):</text>
      <text x="455" y="325" fill="#cbd5e1" font-size="10.5">Dành riêng kênh (FDM/TDM).</text>

      <!-- Right: Network Topologies -->
      <rect x="620" y="20" width="260" height="340" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="750" y="48" fill="#fbbf24" font-weight="700" font-size="15" text-anchor="middle">3. CÁC TOPO MẠNG</text>
      <text x="750" y="68" fill="#94a3b8" font-size="11" text-anchor="middle">(Hình trạng kết nối vật lý / logic)</text>

      <!-- Star -->
      <rect x="638" y="88" width="105" height="110" rx="8" fill="#0f172a"/>
      <circle cx="690" cy="132" r="9" fill="#f59e0b"/>
      <line x1="690" y1="132" x2="665" y2="105" stroke="#94a3b8" stroke-width="2"/>
      <line x1="690" y1="132" x2="715" y2="105" stroke="#94a3b8" stroke-width="2"/>
      <line x1="690" y1="132" x2="665" y2="158" stroke="#94a3b8" stroke-width="2"/>
      <line x1="690" y1="132" x2="715" y2="158" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="665" cy="105" r="6" fill="#38bdf8"/><circle cx="715" cy="105" r="6" fill="#38bdf8"/>
      <circle cx="665" cy="158" r="6" fill="#38bdf8"/><circle cx="715" cy="158" r="6" fill="#38bdf8"/>
      <text x="690" y="186" fill="#e2e8f0" font-size="11" font-weight="600" text-anchor="middle">Sao (Star)</text>

      <!-- Bus -->
      <rect x="755" y="88" width="108" height="110" rx="8" fill="#0f172a"/>
      <line x1="770" y1="132" x2="848" y2="132" stroke="#f59e0b" stroke-width="3"/>
      <line x1="785" y1="132" x2="785" y2="108" stroke="#94a3b8" stroke-width="2"/>
      <line x1="810" y1="132" x2="810" y2="156" stroke="#94a3b8" stroke-width="2"/>
      <line x1="835" y1="132" x2="835" y2="108" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="785" cy="108" r="6" fill="#38bdf8"/><circle cx="810" cy="156" r="6" fill="#38bdf8"/><circle cx="835" cy="108" r="6" fill="#38bdf8"/>
      <text x="809" y="186" fill="#e2e8f0" font-size="11" font-weight="600" text-anchor="middle">Trục (Bus)</text>

      <!-- Ring -->
      <rect x="638" y="214" width="105" height="125" rx="8" fill="#0f172a"/>
      <circle cx="690" cy="265" r="26" fill="none" stroke="#f59e0b" stroke-width="2.5"/>
      <circle cx="690" cy="239" r="6" fill="#34d399"/><circle cx="716" cy="265" r="6" fill="#34d399"/>
      <circle cx="690" cy="291" r="6" fill="#34d399"/><circle cx="664" cy="265" r="6" fill="#34d399"/>
      <text x="690" y="325" fill="#e2e8f0" font-size="11" font-weight="600" text-anchor="middle">Vòng (Ring)</text>

      <!-- Mesh -->
      <rect x="755" y="214" width="108" height="125" rx="8" fill="#0f172a"/>
      <line x1="785" y1="242" x2="833" y2="242" stroke="#818cf8" stroke-width="1.5"/>
      <line x1="785" y1="242" x2="785" y2="290" stroke="#818cf8" stroke-width="1.5"/>
      <line x1="833" y1="242" x2="833" y2="290" stroke="#818cf8" stroke-width="1.5"/>
      <line x1="785" y1="290" x2="833" y2="290" stroke="#818cf8" stroke-width="1.5"/>
      <line x1="785" y1="242" x2="833" y2="290" stroke="#818cf8" stroke-width="1.5"/>
      <line x1="833" y1="242" x2="785" y2="290" stroke="#818cf8" stroke-width="1.5"/>
      <circle cx="785" cy="242" r="6" fill="#a78bfa"/><circle cx="833" cy="242" r="6" fill="#a78bfa"/>
      <circle cx="785" cy="290" r="6" fill="#a78bfa"/><circle cx="833" cy="290" r="6" fill="#a78bfa"/>
      <text x="809" y="325" fill="#e2e8f0" font-size="11" font-weight="600" text-anchor="middle">Lưới (Mesh)</text>
    </svg>`
  },

  ch1_delay: {
    chapterId: 1,
    pdfPage: 22,
    title: "Hình 1.2: Bốn thành phần độ trễ tại nút mạng (d_nodal) & Cơ chế Store-and-Forward",
    caption: "d_nodal = d_proc (xử lý) + d_queue (hàng đợi) + d_trans (L/R - đẩy bit lên dây) + d_prop (d/s - lan truyền vật lý).",
    svg: `<svg viewBox="0 0 900 320" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="320" rx="14" fill="#0f172a"/>
      <text x="450" y="36" fill="#38bdf8" font-weight="800" font-size="16" text-anchor="middle">MÔ HÌNH 4 LOẠI ĐỘ TRỄ TẠI ROUTER: d_nodal = d_proc + d_queue + d_trans + d_prop</text>

      <!-- Incoming packets -->
      <rect x="40" y="105" width="45" height="26" rx="4" fill="#38bdf8"/><text x="62" y="122" fill="#0f172a" font-size="11" font-weight="700" text-anchor="middle">Pkt</text>
      <line x1="90" y1="118" x2="145" y2="118" stroke="#38bdf8" stroke-width="3"/>

      <!-- Router A box -->
      <rect x="150" y="65" width="350" height="130" rx="14" fill="#1e293b" stroke="#6366f1" stroke-width="2"/>
      <text x="325" y="88" fill="#c7d2fe" font-weight="700" font-size="14" text-anchor="middle">BỘ ĐỊNH TUYẾN (ROUTER A)</text>

      <!-- 1. d_proc -->
      <rect x="170" y="102" width="95" height="72" rx="8" fill="#312e81" stroke="#818cf8"/>
      <text x="217" y="126" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">1. d_proc</text>
      <text x="217" y="144" fill="#c7d2fe" font-size="10" text-anchor="middle">Kiểm tra lỗi bit</text>
      <text x="217" y="159" fill="#c7d2fe" font-size="10" text-anchor="middle">Tra bảng định tuyến</text>

      <!-- 2. d_queue -->
      <rect x="280" y="102" width="115" height="72" rx="8" fill="#0f172a" stroke="#f59e0b"/>
      <text x="337" y="122" fill="#fbbf24" font-weight="700" font-size="12" text-anchor="middle">2. d_queue</text>
      <rect x="292" y="132" width="22" height="28" rx="3" fill="#f59e0b"/>
      <rect x="318" y="132" width="22" height="28" rx="3" fill="#f59e0b"/>
      <rect x="344" y="132" width="22" height="28" rx="3" fill="#38bdf8"/>
      <text x="337" y="170" fill="#94a3b8" font-size="9.5" text-anchor="middle">Xếp hàng chờ (La/R)</text>

      <!-- 3. d_trans -->
      <rect x="410" y="102" width="75" height="72" rx="8" fill="#064e3b" stroke="#34d399"/>
      <text x="447" y="125" fill="#34d399" font-weight="700" font-size="12" text-anchor="middle">3. d_trans</text>
      <text x="447" y="145" fill="#ecfdf5" font-family="JetBrains Mono" font-weight="700" font-size="13" text-anchor="middle">L / R</text>
      <text x="447" y="162" fill="#a7f3d0" font-size="9.5" text-anchor="middle">Đẩy bit ra link</text>

      <!-- Physical Link to Router B -->
      <line x1="500" y1="130" x2="750" y2="130" stroke="#38bdf8" stroke-width="6"/>
      <rect x="550" y="116" width="38" height="28" rx="4" fill="#34d399"/>
      <rect x="640" y="116" width="38" height="28" rx="4" fill="#34d399"/>
      <text x="625" y="98" fill="#38bdf8" font-weight="700" font-size="13" text-anchor="middle">4. Trễ lan truyền: d_prop = d / s</text>
      <text x="625" y="165" fill="#94a3b8" font-size="11" text-anchor="middle">Chiều dài d (m) / Tốc độ ánh sáng trong cáp s (~2×10⁸ m/s)</text>

      <!-- Router B -->
      <circle cx="800" cy="130" r="42" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
      <text x="800" y="126" fill="#fff" font-weight="700" font-size="13" text-anchor="middle">Router B</text>
      <text x="800" y="144" fill="#38bdf8" font-size="10.5" text-anchor="middle">(Nút kế)</text>

      <!-- Bottom Formula Summary -->
      <rect x="40" y="218" width="820" height="80" rx="10" fill="#1e293b" stroke="#334155"/>
      <text x="65" y="245" fill="#f8fafc" font-family="JetBrains Mono" font-size="13" font-weight="700">• d_trans = L (bits) / R (bps)   |   d_prop = d (m) / s (m/s)   |   Lưu lượng: Traffic Intensity = (L × a) / R</text>
      <text x="65" y="270" fill="#34d399" font-family="JetBrains Mono" font-size="12.5">• Trễ đầu cuối (N liên kết, N-1 router, không nghẽn): d_end-to-end = N × (d_proc + d_trans + d_prop)</text>
      <text x="65" y="290" fill="#fbbf24" font-family="JetBrains Mono" font-size="12.5">• Thông lượng đầu cuối (Throughput): R_end-to-end = min { R_1, R_2, ..., R_N } (cổ chai - bottleneck link)</text>
    </svg>`
  },

  ch1_layers: {
    chapterId: 1,
    pdfPage: 52,
    title: "Hình 1.3: Đối chiếu Mô hình OSI (7 tầng) vs TCP/IP (5 tầng) & Quá trình Đóng gói (Encapsulation)",
    caption: "Mỗi tầng nhận đơn vị dữ liệu từ tầng trên, bọc thêm Header của tầng mình (giống Object Composition trong OOP C++) rồi truyền xuống tầng dưới.",
    svg: `<svg viewBox="0 0 900 360" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="360" rx="14" fill="#0f172a"/>
      
      <!-- OSI 7 Layers -->
      <text x="125" y="34" fill="#fbbf24" font-weight="700" font-size="14" text-anchor="middle">MÔ HÌNH OSI (7 TẦNG)</text>
      <g font-size="12" font-weight="700" text-anchor="middle">
        <rect x="35" y="48" width="180" height="36" rx="6" fill="#be185d"/><text x="125" y="71" fill="#fff">7. Application (Ứng dụng)</text>
        <rect x="35" y="90" width="180" height="36" rx="6" fill="#9d174d"/><text x="125" y="113" fill="#fff">6. Presentation (Trình diễn)</text>
        <rect x="35" y="132" width="180" height="36" rx="6" fill="#831843"/><text x="125" y="155" fill="#fff">5. Session (Phiên)</text>
        <rect x="35" y="174" width="180" height="36" rx="6" fill="#4f46e5"/><text x="125" y="197" fill="#fff">4. Transport (Giao vận)</text>
        <rect x="35" y="216" width="180" height="36" rx="6" fill="#0284c7"/><text x="125" y="239" fill="#fff">3. Network (Mạng)</text>
        <rect x="35" y="258" width="180" height="36" rx="6" fill="#059669"/><text x="125" y="281" fill="#fff">2. Data Link (Liên kết DL)</text>
        <rect x="35" y="300" width="180" height="36" rx="6" fill="#d97706"/><text x="125" y="323" fill="#fff">1. Physical (Vật lý)</text>
      </g>

      <!-- TCP/IP 5 Layers -->
      <text x="345" y="34" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">MÔ HÌNH TCP/IP (5 TẦNG)</text>
      <g font-size="12" font-weight="700" text-anchor="middle">
        <rect x="255" y="48" width="180" height="120" rx="8" fill="#be185d" stroke="#f472b6" stroke-width="1.5"/>
        <text x="345" y="102" fill="#fff" font-size="14">5. Application</text>
        <text x="345" y="124" fill="#fbcfe8" font-size="11" font-weight="400">HTTP, SMTP, FTP, DNS</text>
        
        <rect x="255" y="174" width="180" height="36" rx="6" fill="#4f46e5"/><text x="345" y="197" fill="#fff">4. Transport (TCP, UDP)</text>
        <rect x="255" y="216" width="180" height="36" rx="6" fill="#0284c7"/><text x="345" y="239" fill="#fff">3. Network (IP, ICMP)</text>
        <rect x="255" y="258" width="180" height="36" rx="6" fill="#059669"/><text x="345" y="281" fill="#fff">2. Link (Ethernet, WiFi)</text>
        <rect x="255" y="300" width="180" height="36" rx="6" fill="#d97706"/><text x="345" y="323" fill="#fff">1. Physical (Cáp, Sóng)</text>
      </g>

      <!-- Right: PDU & Encapsulation -->
      <text x="665" y="34" fill="#34d399" font-weight="700" font-size="14" text-anchor="middle">ĐƠN VỊ DỮ LIỆU (PDU) &amp; ĐÓNG GÓI (ENCAPSULATION)</text>
      
      <!-- Message -->
      <rect x="470" y="88" width="120" height="36" rx="6" fill="#1e293b" stroke="#f472b6"/>
      <text x="530" y="111" fill="#f472b6" font-weight="700" font-size="12" text-anchor="middle">Message (Bản tin)</text>
      <rect x="615" y="88" width="140" height="36" rx="6" fill="#be185d"/><text x="685" y="111" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">M (App Data)</text>

      <!-- Segment -->
      <rect x="470" y="174" width="120" height="36" rx="6" fill="#1e293b" stroke="#818cf8"/>
      <text x="530" y="197" fill="#818cf8" font-weight="700" font-size="12" text-anchor="middle">Segment (Đoạn)</text>
      <rect x="615" y="174" width="45" height="36" rx="4" fill="#4f46e5"/><text x="637" y="197" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">H_t</text>
      <rect x="662" y="174" width="140" height="36" rx="4" fill="#be185d"/><text x="732" y="197" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">M</text>

      <!-- Datagram -->
      <rect x="470" y="216" width="120" height="36" rx="6" fill="#1e293b" stroke="#38bdf8"/>
      <text x="530" y="239" fill="#38bdf8" font-weight="700" font-size="12" text-anchor="middle">Datagram (Gói)</text>
      <rect x="615" y="216" width="45" height="36" rx="4" fill="#0284c7"/><text x="637" y="239" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">H_n</text>
      <rect x="662" y="216" width="45" height="36" rx="4" fill="#4f46e5"/><text x="684" y="239" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">H_t</text>
      <rect x="709" y="216" width="120" height="36" rx="4" fill="#be185d"/><text x="769" y="239" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">M</text>

      <!-- Frame -->
      <rect x="470" y="258" width="120" height="36" rx="6" fill="#1e293b" stroke="#34d399"/>
      <text x="530" y="281" fill="#34d399" font-weight="700" font-size="12" text-anchor="middle">Frame (Khung)</text>
      <rect x="615" y="258" width="42" height="36" rx="4" fill="#059669"/><text x="636" y="281" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">H_l</text>
      <rect x="659" y="258" width="42" height="36" rx="4" fill="#0284c7"/><text x="680" y="281" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">H_n</text>
      <rect x="703" y="258" width="42" height="36" rx="4" fill="#4f46e5"/><text x="724" y="281" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">H_t</text>
      <rect x="747" y="258" width="85" height="36" rx="4" fill="#be185d"/><text x="789" y="281" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">M</text>
      <rect x="834" y="258" width="38" height="36" rx="4" fill="#047857"/><text x="853" y="281" fill="#fff" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">CRC</text>

      <!-- Bits -->
      <rect x="470" y="300" width="120" height="36" rx="6" fill="#1e293b" stroke="#fbbf24"/>
      <text x="530" y="323" fill="#fbbf24" font-weight="700" font-size="12" text-anchor="middle">Bits (Chuỗi bit)</text>
      <rect x="615" y="300" width="257" height="36" rx="6" fill="#1e293b" stroke="#d97706"/>
      <text x="743" y="323" fill="#fbbf24" font-family="JetBrains Mono" font-size="13" font-weight="700" text-anchor="middle">01011010 11001010 00110101...</text>
    </svg>`
  },

  // ==================== CHƯƠNG 2 ====================
  ch2_arch_socket: {
    chapterId: 2,
    pdfPage: 11,
    title: "Hình 2.1: Giao tiếp Tiến trình qua Socket API & Định danh Địa chỉ IP + Port Number",
    caption: "Socket là cánh cửa (API) giữa Tiến trình Ứng dụng (do Developer điều khiển) và Tầng Giao vận TCP/UDP (do Hệ điều hành điều khiển).",
    svg: `<svg viewBox="0 0 900 310" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="310" rx="14" fill="#0f172a"/>
      
      <!-- Client Host -->
      <rect x="35" y="25" width="280" height="260" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
      <text x="175" y="52" fill="#38bdf8" font-weight="800" font-size="15" text-anchor="middle">MÁY KHÁCH (CLIENT HOST)</text>
      <text x="175" y="70" fill="#94a3b8" font-family="JetBrains Mono" font-size="11.5" text-anchor="middle">IP: 192.168.1.10</text>

      <ellipse cx="175" cy="112" rx="95" ry="26" fill="#312e81" stroke="#818cf8" stroke-width="2"/>
      <text x="175" y="110" fill="#fff" font-weight="700" font-size="12.5" text-anchor="middle">Tiến trình Trình duyệt</text>
      <text x="175" y="126" fill="#c7d2fe" font-size="10.5" text-anchor="middle">(Controlled by App Developer)</text>

      <rect x="115" y="152" width="120" height="34" rx="6" fill="#f59e0b"/>
      <text x="175" y="174" fill="#0f172a" font-weight="800" font-size="12.5" text-anchor="middle">SOCKET (Port: 49152)</text>

      <rect x="65" y="200" width="220" height="62" rx="8" fill="#0f172a" stroke="#475569"/>
      <text x="175" y="224" fill="#38bdf8" font-weight="700" font-size="12.5" text-anchor="middle">TCP / UDP với Buffers, Variables</text>
      <text x="175" y="244" fill="#94a3b8" font-size="10.5" text-anchor="middle">(Controlled by Operating System)</text>

      <!-- Server Host -->
      <rect x="585" y="25" width="280" height="260" rx="12" fill="#1e293b" stroke="#34d399" stroke-width="2"/>
      <text x="725" y="52" fill="#34d399" font-weight="800" font-size="15" text-anchor="middle">MÁY CHỦ (WEB SERVER)</text>
      <text x="725" y="70" fill="#94a3b8" font-family="JetBrains Mono" font-size="11.5" text-anchor="middle">IP: 203.113.135.55 (Cố định)</text>

      <ellipse cx="725" cy="112" rx="95" ry="26" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
      <text x="725" y="110" fill="#fff" font-weight="700" font-size="12.5" text-anchor="middle">Tiến trình Apache/Nginx</text>
      <text x="725" y="126" fill="#a7f3d0" font-size="10.5" text-anchor="middle">(Luôn lắng nghe yêu cầu)</text>

      <rect x="665" y="152" width="120" height="34" rx="6" fill="#f59e0b"/>
      <text x="725" y="174" fill="#0f172a" font-weight="800" font-size="12.5" text-anchor="middle">SOCKET (Port: 80)</text>

      <rect x="615" y="200" width="220" height="62" rx="8" fill="#0f172a" stroke="#475569"/>
      <text x="725" y="224" fill="#34d399" font-weight="700" font-size="12.5" text-anchor="middle">TCP / UDP với Buffers, Variables</text>
      <text x="725" y="244" fill="#94a3b8" font-size="10.5" text-anchor="middle">(Controlled by Operating System)</text>

      <!-- Internet Cloud in Middle -->
      <ellipse cx="450" cy="230" rx="90" ry="38" fill="#1e1b4b" stroke="#6366f1" stroke-width="2"/>
      <text x="450" y="226" fill="#c7d2fe" font-weight="700" font-size="13" text-anchor="middle">MẠNG INTERNET</text>
      <text x="450" y="244" fill="#818cf8" font-size="11" text-anchor="middle">(TCP/IP Stack)</text>
      <line x1="285" y1="230" x2="360" y2="230" stroke="#38bdf8" stroke-width="3"/>
      <line x1="540" y1="230" x2="615" y2="230" stroke="#34d399" stroke-width="3"/>

      <!-- Ports Legend -->
      <rect x="335" y="35" width="230" height="135" rx="10" fill="#1e293b" stroke="#334155"/>
      <text x="450" y="58" fill="#fbbf24" font-weight="700" font-size="12.5" text-anchor="middle">CÁC CỔNG DỊCH VỤ CHUẨN</text>
      <text x="350" y="80" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11.5">• HTTP Web:    Port 80 (TCP)</text>
      <text x="350" y="99" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11.5">• HTTPS Web:   Port 443 (TCP)</text>
      <text x="350" y="118" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11.5">• FTP:         Port 21 &amp; 20 (TCP)</text>
      <text x="350" y="137" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11.5">• SMTP Email:  Port 25 (TCP)</text>
      <text x="350" y="156" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11.5">• DNS:         Port 53 (UDP)</text>
    </svg>`
  },

  ch2_http: {
    chapterId: 2,
    pdfPage: 18,
    title: "Hình 2.2: So sánh Non-Persistent HTTP (2 RTT + file) vs Persistent HTTP & Khuôn dạng Bản tin HTTP",
    caption: "Non-persistent đóng kết nối TCP sau mỗi object (tốn 2 RTT cho mỗi object), còn Persistent giữ kết nối TCP mở để tải nhiều objects liên tiếp.",
    svg: `<svg viewBox="0 0 900 350" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="350" rx="14" fill="#0f172a"/>
      
      <!-- Left: Non-Persistent vs Persistent -->
      <rect x="20" y="20" width="420" height="310" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="230" y="46" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">NON-PERSISTENT vs PERSISTENT HTTP</text>

      <!-- Non-persistent timeline -->
      <line x1="65" y1="80" x2="65" y2="305" stroke="#94a3b8" stroke-width="2"/>
      <line x1="205" y1="80" x2="205" y2="305" stroke="#94a3b8" stroke-width="2"/>
      <text x="65" y="72" fill="#e2e8f0" font-size="11" font-weight="700" text-anchor="middle">Client</text>
      <text x="205" y="72" fill="#e2e8f0" font-size="11" font-weight="700" text-anchor="middle">Server</text>

      <line x1="65" y1="95" x2="205" y2="115" stroke="#fbbf24" stroke-width="2"/>
      <text x="135" y="98" fill="#fbbf24" font-size="9.5" text-anchor="middle">1. Mở TCP</text>
      <line x1="205" y1="115" x2="65" y2="135" stroke="#fbbf24" stroke-width="2"/>
      <text x="38" y="118" fill="#fbbf24" font-size="10" font-weight="700">1 RTT</text>

      <line x1="65" y1="145" x2="205" y2="165" stroke="#38bdf8" stroke-width="2"/>
      <text x="135" y="148" fill="#38bdf8" font-size="9.5" text-anchor="middle">2. GET index.html</text>
      <line x1="205" y1="165" x2="65" y2="195" stroke="#34d399" stroke-width="3"/>
      <text x="38" y="172" fill="#34d399" font-size="10" font-weight="700">1 RTT</text>
      <text x="135" y="208" fill="#f87171" font-size="10" font-weight="700" text-anchor="middle">× Đóng TCP (Lặp lại 10 lần cho 10 ảnh!)</text>

      <rect x="235" y="82" width="190" height="225" rx="8" fill="#0f172a" stroke="#475569"/>
      <text x="330" y="105" fill="#a78bfa" font-weight="700" font-size="12" text-anchor="middle">Công thức Tính Thời gian</text>
      <text x="247" y="130" fill="#38bdf8" font-weight="700" font-size="11">• Non-Persistent (HTTP/1.0):</text>
      <text x="247" y="148" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11">T = 2×RTT + T_truyền_file</text>
      <text x="247" y="166" fill="#94a3b8" font-size="10.5">(Với 1 trang HTML + N ảnh tuần tự: tốn (N+1) × 2 RTT)</text>
      <text x="247" y="202" fill="#34d399" font-weight="700" font-size="11">• Persistent (HTTP/1.1):</text>
      <text x="247" y="220" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11">Giữ TCP mở (keep-alive)</text>
      <text x="247" y="238" fill="#94a3b8" font-size="10.5">Chỉ tốn 1 RTT bắt tay TCP ban đầu cho mọi objects!</text>
      <text x="247" y="272" fill="#fbbf24" font-weight="700" font-size="11">• HTTP là Stateless:</text>
      <text x="247" y="289" fill="#94a3b8" font-size="10.5">Server không lưu trạng thái request cũ.</text>

      <!-- Right: HTTP Message Format -->
      <rect x="460" y="20" width="420" height="310" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="670" y="46" fill="#34d399" font-weight="700" font-size="14" text-anchor="middle">KHUÔN DẠNG BẢN TIN HTTP (ASCII + \\r\\n)</text>

      <rect x="480" y="64" width="380" height="34" rx="6" fill="#312e81" stroke="#818cf8"/>
      <text x="670" y="85" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">Request/Status Line: GET /page.html HTTP/1.1\\r\\n</text>

      <rect x="480" y="106" width="380" height="82" rx="6" fill="#0f172a" stroke="#38bdf8"/>
      <text x="495" y="128" fill="#38bdf8" font-family="JetBrains Mono" font-size="11.5">Host: www.tlu.edu.vn\\r\\n</text>
      <text x="495" y="148" fill="#38bdf8" font-family="JetBrains Mono" font-size="11.5">Connection: keep-alive\\r\\n</text>
      <text x="495" y="168" fill="#38bdf8" font-family="JetBrains Mono" font-size="11.5">User-Agent: Mozilla/5.0 ... \\r\\n</text>

      <rect x="480" y="196" width="380" height="28" rx="6" fill="#422006" stroke="#f59e0b"/>
      <text x="670" y="214" fill="#fbbf24" font-family="JetBrains Mono" font-size="11.5" font-weight="700" text-anchor="middle">Dòng trống bắt buộc: \\r\\n (CR + LF báo hết Header)</text>

      <rect x="480" y="232" width="380" height="80" rx="6" fill="#064e3b" stroke="#34d399"/>
      <text x="670" y="255" fill="#a7f3d0" font-weight="700" font-size="12" text-anchor="middle">Entity Body (Phần thân dữ liệu HTML / JSON / File)</text>
      <text x="670" y="276" fill="#ecfdf5" font-family="JetBrains Mono" font-size="11" text-anchor="middle">&lt;!doctype html&gt;&lt;html&gt;...&lt;/html&gt;</text>
      <text x="670" y="298" fill="#6ee7b7" font-size="10.5" text-anchor="middle">Mã trạng thái: 200 OK | 301 Moved | 400 Bad Request | 404 Not Found | 505</text>
    </svg>`
  },

  ch2_dns_email: {
    chapterId: 2,
    pdfPage: 42,
    title: "Hình 2.3: Hệ thống phân giải tên miền DNS (8 bước truy vấn) & Kiến trúc Thư điện tử (SMTP / POP3 / IMAP)",
    caption: "DNS phân cấp gồm Root (13 cụm) -> TLD (.com, .edu, .vn) -> Authoritative DNS. Email dùng SMTP (port 25) để đẩy thư và POP3/IMAP/HTTP để kéo thư về.",
    svg: `<svg viewBox="0 0 900 340" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="340" rx="14" fill="#0f172a"/>
      
      <!-- Left: DNS Hierarchy -->
      <rect x="20" y="20" width="430" height="300" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="235" y="45" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">TRUY VẤN DNS TUẦN TỰ (ITERATIVE QUERY)</text>

      <!-- Host & Local DNS -->
      <rect x="40" y="230" width="110" height="58" rx="8" fill="#0f172a" stroke="#38bdf8"/>
      <text x="95" y="255" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Host Client</text>
      <text x="95" y="272" fill="#94a3b8" font-size="10" text-anchor="middle">cis.poly.edu</text>

      <rect x="40" y="105" width="120" height="65" rx="8" fill="#312e81" stroke="#818cf8" stroke-width="2"/>
      <text x="100" y="132" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Local DNS</text>
      <text x="100" y="150" fill="#c7d2fe" font-size="10" text-anchor="middle">dns.poly.edu</text>

      <!-- Root, TLD, Authoritative -->
      <rect x="285" y="65" width="140" height="50" rx="8" fill="#7c2d12" stroke="#fb923c"/>
      <text x="355" y="88" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">1. Root DNS Server</text>
      <text x="355" y="104" fill="#fed7aa" font-size="10" text-anchor="middle">(13 cụm toàn cầu)</text>

      <rect x="285" y="145" width="140" height="50" rx="8" fill="#065f46" stroke="#34d399"/>
      <text x="355" y="168" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">2. TLD DNS (.edu)</text>
      <text x="355" y="184" fill="#a7f3d0" font-size="10" text-anchor="middle">(.com, .org, .edu, .vn)</text>

      <rect x="285" y="225" width="140" height="55" rx="8" fill="#1e3a8a" stroke="#60a5fa"/>
      <text x="355" y="248" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">3. Authoritative DNS</text>
      <text x="355" y="266" fill="#bfdbfe" font-size="10" text-anchor="middle">dns.umass.edu</text>

      <!-- Arrows -->
      <line x1="95" y1="230" x2="95" y2="170" stroke="#38bdf8" stroke-width="2"/>
      <text x="72" y="205" fill="#38bdf8" font-size="11" font-weight="700">(1) &amp; (8)</text>
      <line x1="160" y1="120" x2="285" y2="90" stroke="#fb923c" stroke-width="2"/>
      <text x="220" y="94" fill="#fb923c" font-size="11" font-weight="700">(2),(3)</text>
      <line x1="160" y1="140" x2="285" y2="168" stroke="#34d399" stroke-width="2"/>
      <text x="225" y="150" fill="#34d399" font-size="11" font-weight="700">(4),(5)</text>
      <line x1="160" y1="158" x2="285" y2="245" stroke="#60a5fa" stroke-width="2"/>
      <text x="220" y="220" fill="#60a5fa" font-size="11" font-weight="700">(6),(7)</text>

      <!-- Right: Email & FTP -->
      <rect x="465" y="20" width="415" height="300" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="672" y="45" fill="#fbbf24" font-weight="700" font-size="14" text-anchor="middle">LUỒNG THƯ ĐIỆN TỬ (EMAIL) &amp; FTP HAI KẾT NỐI</text>

      <!-- Email Flow -->
      <rect x="482" y="72" width="75" height="50" rx="6" fill="#0f172a" stroke="#38bdf8"/>
      <text x="519" y="95" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Alice UA</text>
      <text x="519" y="110" fill="#94a3b8" font-size="9.5" text-anchor="middle">(Gửi thư)</text>

      <rect x="582" y="65" width="85" height="64" rx="6" fill="#312e81" stroke="#818cf8"/>
      <text x="624" y="92" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Alice Mail</text>
      <text x="624" y="108" fill="#c7d2fe" font-size="10" text-anchor="middle">Server (Queue)</text>

      <rect x="695" y="65" width="85" height="64" rx="6" fill="#312e81" stroke="#818cf8"/>
      <text x="737" y="92" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Bob Mail</text>
      <text x="737" y="108" fill="#c7d2fe" font-size="10" text-anchor="middle">Server (Box)</text>

      <rect x="802" y="72" width="65" height="50" rx="6" fill="#0f172a" stroke="#34d399"/>
      <text x="834" y="95" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">Bob UA</text>
      <text x="834" y="110" fill="#94a3b8" font-size="9.5" text-anchor="middle">(Đọc thư)</text>

      <line x1="557" y1="97" x2="582" y2="97" stroke="#fbbf24" stroke-width="2.5"/>
      <text x="570" y="88" fill="#fbbf24" font-size="9.5" font-weight="700" text-anchor="middle">SMTP</text>
      <line x1="667" y1="97" x2="695" y2="97" stroke="#fbbf24" stroke-width="2.5"/>
      <text x="681" y="88" fill="#fbbf24" font-size="9.5" font-weight="700" text-anchor="middle">SMTP</text>
      <line x1="780" y1="97" x2="802" y2="97" stroke="#34d399" stroke-width="2.5"/>
      <text x="791" y="85" fill="#34d399" font-size="9" font-weight="700" text-anchor="middle">POP3/</text>
      <text x="791" y="118" fill="#34d399" font-size="9" font-weight="700" text-anchor="middle">IMAP</text>

      <!-- FTP Dual Connection Box -->
      <rect x="482" y="155" width="380" height="145" rx="8" fill="#0f172a" stroke="#475569"/>
      <text x="672" y="180" fill="#38bdf8" font-weight="700" font-size="12.5" text-anchor="middle">GIAO THỨC FTP (RFC 959) - STATEFUL (CÓ TRẠNG THÁI)</text>
      <text x="500" y="205" fill="#fbbf24" font-family="JetBrains Mono" font-size="11.5">1. Kết nối Điều khiển (TCP Port 21):</text>
      <text x="515" y="223" fill="#cbd5e1" font-size="11">Duy trì suốt phiên: gửi USER, PASS, LIST, RETR, STOR</text>
      <text x="500" y="248" fill="#34d399" font-family="JetBrains Mono" font-size="11.5">2. Kết nối Dữ liệu (TCP Port 20):</text>
      <text x="515" y="266" fill="#cbd5e1" font-size="11">Mở mới mỗi khi truyền file/danh sách file, đóng ngay khi xong.</text>
      <text x="500" y="288" fill="#94a3b8" font-size="10.5">Mã phản hồi: 331 (Username OK) | 125 (Data open) | 425 | 452</text>
    </svg>`
  },

  // ==================== CHƯƠNG 3 ====================
  ch3_mux_udp: {
    chapterId: 3,
    pdfPage: 16,
    title: "Hình 3.1: Cấu trúc gói tin UDP Segment (8 Bytes) & Phép cộng bù 1 Internet Checksum",
    caption: "Tiêu đề UDP chỉ gồm 8 bytes (4 trường × 16-bit): Source Port, Dest Port, Length (tổng byte cả header + data) và Checksum.",
    svg: `<svg viewBox="0 0 900 320" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="320" rx="14" fill="#0f172a"/>
      
      <!-- Left: UDP Segment Structure -->
      <rect x="25" y="20" width="400" height="280" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="225" y="46" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">CẤU TRÚC UDP SEGMENT (32 BITS / DÒNG)</text>
      <text x="130" y="68" fill="#94a3b8" font-family="JetBrains Mono" font-size="11" text-anchor="middle">Bit 0 .............. Bit 15</text>
      <text x="315" y="68" fill="#94a3b8" font-family="JetBrains Mono" font-size="11" text-anchor="middle">Bit 16 ............. Bit 31</text>

      <rect x="45" y="78" width="175" height="48" rx="6" fill="#312e81" stroke="#818cf8" stroke-width="1.5"/>
      <text x="132" y="106" fill="#fff" font-weight="700" font-size="13" text-anchor="middle">Source Port (16 bit)</text>

      <rect x="225" y="78" width="180" height="48" rx="6" fill="#312e81" stroke="#818cf8" stroke-width="1.5"/>
      <text x="315" y="106" fill="#fff" font-weight="700" font-size="13" text-anchor="middle">Dest Port (16 bit)</text>

      <rect x="45" y="132" width="175" height="48" rx="6" fill="#065f46" stroke="#34d399" stroke-width="1.5"/>
      <text x="132" y="155" fill="#fff" font-weight="700" font-size="13" text-anchor="middle">Length (16 bit)</text>
      <text x="132" y="172" fill="#a7f3d0" font-size="10" text-anchor="middle">(Header 8B + Data)</text>

      <rect x="225" y="132" width="180" height="48" rx="6" fill="#7c2d12" stroke="#fb923c" stroke-width="1.5"/>
      <text x="315" y="155" fill="#fff" font-weight="700" font-size="13" text-anchor="middle">Checksum (16 bit)</text>
      <text x="315" y="172" fill="#fed7aa" font-size="10" text-anchor="middle">(Bù 1 tổng các từ 16b)</text>

      <rect x="45" y="186" width="360" height="90" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="225" y="225" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">Application Data (Message)</text>
      <text x="225" y="248" fill="#94a3b8" font-size="11" text-anchor="middle">Độ dài thay đổi (Mã hóa ASCII / Nhị phân)</text>

      <!-- Right: Internet Checksum Algorithm -->
      <rect x="445" y="20" width="430" height="280" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="660" y="46" fill="#fbbf24" font-weight="700" font-size="14" text-anchor="middle">QUY TẮC TÍNH INTERNET CHECKSUM (16-BIT)</text>

      <rect x="465" y="62" width="390" height="220" rx="8" fill="#0f172a" stroke="#475569"/>
      <text x="480" y="88" fill="#38bdf8" font-weight="700" font-size="12">1. Tại Bên Gửi (Sender):</text>
      <text x="480" y="108" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11.5">• Chia dữ liệu thành các từ 16-bit: W1, W2, ...</text>
      <text x="480" y="128" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11.5">• Cộng nhị phân từng cặp 16-bit.</text>
      <text x="480" y="148" fill="#fbbf24" font-family="JetBrains Mono" font-size="11.5">• Lưu ý: Nếu tràn bit nhớ (bit thứ 17 = 1)</text>
      <text x="480" y="166" fill="#fbbf24" font-family="JetBrains Mono" font-size="11.5">  -&gt; Cộng quay vòng bit 1 đó vào bit cuối (LSB)!</text>
      <text x="480" y="186" fill="#34d399" font-family="JetBrains Mono" font-size="11.5">• Lấy BÙ 1 (đảo 0-&gt;1, 1-&gt;0) của tổng Sum -&gt; Checksum.</text>

      <text x="480" y="218" fill="#a78bfa" font-weight="700" font-size="12">2. Tại Bên Nhận (Receiver):</text>
      <text x="480" y="238" fill="#e2e8f0" font-family="JetBrains Mono" font-size="11.5">• Cộng tất cả các từ 16-bit + trường Checksum.</text>
      <text x="480" y="258" fill="#34d399" font-family="JetBrains Mono" font-size="11.5">• Nếu kết quả = 1111 1111 1111 1111 (FFFF₁₆) -&gt; Không lỗi!</text>
      <text x="480" y="274" fill="#f87171" font-family="JetBrains Mono" font-size="11">• Nếu xuất hiện bất kỳ bit 0 nào -&gt; Chắc chắn CÓ LỖI BIT.</text>
    </svg>`
  },

  ch3_rdt_pipeline: {
    chapterId: 3,
    pdfPage: 37,
    title: "Hình 3.2: Truyền dữ liệu theo Pipeline - So sánh Go-Back-N (GBN) và Selective Repeat (SR)",
    caption: "Pipeline tăng hiệu suất sử dụng đường truyền gấp N lần so với Stop-and-Wait: U_sender = (N × L/R) / (RTT + L/R).",
    svg: `<svg viewBox="0 0 900 320" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="320" rx="14" fill="#0f172a"/>
      
      <!-- Left: Go-Back-N -->
      <rect x="20" y="20" width="420" height="280" rx="12" fill="#1e293b" stroke="#38bdf8"/>
      <text x="230" y="48" fill="#38bdf8" font-weight="800" font-size="15" text-anchor="middle">1. GO-BACK-N (GBN)</text>
      
      <!-- Window visualization -->
      <rect x="40" y="65" width="380" height="45" rx="6" fill="#0f172a"/>
      <rect x="50" y="74" width="28" height="26" rx="3" fill="#059669"/><rect x="82" y="74" width="28" height="26" rx="3" fill="#059669"/>
      <rect x="118" y="70" width="164" height="34" rx="4" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 2"/>
      <rect x="124" y="74" width="28" height="26" rx="3" fill="#eab308"/><rect x="156" y="74" width="28" height="26" rx="3" fill="#eab308"/><rect x="188" y="74" width="28" height="26" rx="3" fill="#38bdf8"/><rect x="220" y="74" width="28" height="26" rx="3" fill="#38bdf8"/>
      <text x="345" y="91" fill="#fbbf24" font-size="11" font-weight="700" text-anchor="middle">Cửa sổ N</text>

      <text x="42" y="138" fill="#e2e8f0" font-size="12">• <tspan fill="#fbbf24" font-weight="700">ACK tích lũy (Cumulative ACK):</tspan> ACK(n) xác nhận</text>
      <text x="54" y="158" fill="#cbd5e1" font-size="11.5">mọi gói tin có số thứ tự ≤ n đều đã nhận đúng.</text>
      <text x="42" y="185" fill="#e2e8f0" font-size="12">• <tspan fill="#f87171" font-weight="700">Bên nhận KHÔNG lưu đệm</tspan> gói đến sai thứ tự:</text>
      <text x="54" y="205" fill="#cbd5e1" font-size="11.5">Nếu mất pkt2, các gói pkt3, pkt4, pkt5 đến sau sẽ bị</text>
      <text x="54" y="223" fill="#cbd5e1" font-size="11.5">HỦY BỎ ngay và gửi lặp lại ACK1.</text>
      <text x="42" y="250" fill="#e2e8f0" font-size="12">• <tspan fill="#38bdf8" font-weight="700">Khi Timeout(n):</tspan> Bên gửi truyền lại gói n và TẤT CẢ</text>
      <text x="54" y="270" fill="#cbd5e1" font-size="11.5">các gói từ n trở đi trong cửa sổ (pkt2, pkt3, pkt4, pkt5).</text>

      <!-- Right: Selective Repeat -->
      <rect x="460" y="20" width="420" height="280" rx="12" fill="#1e293b" stroke="#34d399"/>
      <text x="670" y="48" fill="#34d399" font-weight="800" font-size="15" text-anchor="middle">2. SELECTIVE REPEAT (SR)</text>

      <rect x="480" y="65" width="380" height="45" rx="6" fill="#0f172a"/>
      <rect x="490" y="74" width="28" height="26" rx="3" fill="#059669"/><rect x="522" y="74" width="28" height="26" rx="3" fill="#059669"/>
      <rect x="558" y="70" width="164" height="34" rx="4" fill="none" stroke="#34d399" stroke-width="2" stroke-dasharray="4 2"/>
      <rect x="564" y="74" width="28" height="26" rx="3" fill="#ef4444"/><rect x="596" y="74" width="28" height="26" rx="3" fill="#8b5cf6"/><rect x="628" y="74" width="28" height="26" rx="3" fill="#8b5cf6"/><rect x="660" y="74" width="28" height="26" rx="3" fill="#8b5cf6"/>
      <text x="785" y="91" fill="#a78bfa" font-size="11" font-weight="700" text-anchor="middle">Lưu đệm (Buffer)</text>

      <text x="482" y="138" fill="#e2e8f0" font-size="12">• <tspan fill="#34d399" font-weight="700">ACK riêng lẻ (Individual ACK):</tspan> Nhận đúng gói nào</text>
      <text x="494" y="158" fill="#cbd5e1" font-size="11.5">thì xác nhận riêng gói đó (ACK3, ACK4, ACK5).</text>
      <text x="482" y="185" fill="#e2e8f0" font-size="12">• <tspan fill="#a78bfa" font-weight="700">Bên nhận CÓ vùng đệm (Receiver Window):</tspan></text>
      <text x="494" y="205" fill="#cbd5e1" font-size="11.5">Nếu mất pkt2, bên nhận vẫn lưu tạm pkt3, pkt4, pkt5 vào</text>
      <text x="494" y="223" fill="#cbd5e1" font-size="11.5">buffer. Khi nhận bù được pkt2 sẽ ghép chuyển cả cụm.</text>
      <text x="482" y="250" fill="#e2e8f0" font-size="12">• <tspan fill="#fbbf24" font-weight="700">Khi Timeout(n):</tspan> Mỗi gói có Timer riêng, chỉ truyền lại</text>
      <text x="494" y="270" fill="#cbd5e1" font-size="11.5">ĐÚNG gói tin n bị mất (tiết kiệm băng thông).</text>
    </svg>`
  },

  ch3_tcp_congestion: {
    chapterId: 3,
    pdfPage: 56,
    title: "Hình 3.3: Bắt tay 3 bước TCP (3-Way Handshake) & Đồ thị Điều khiển tắc nghẽn TCP (Slow-Start & Congestion Avoidance)",
    caption: "TCP tăng cwnd theo hàm mũ trong pha Slow-Start (gấp đôi mỗi RTT) cho đến ngưỡng Threshold, sau đó tăng tuyến tính (+1 MSS mỗi RTT).",
    svg: `<svg viewBox="0 0 900 340" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="340" rx="14" fill="#0f172a"/>
      
      <!-- Left: 3-Way Handshake -->
      <rect x="20" y="20" width="340" height="300" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="190" y="45" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">BẮT TAY 3 BƯỚC TCP (HANDSHAKE)</text>

      <line x1="75" y1="75" x2="75" y2="295" stroke="#94a3b8" stroke-width="2"/>
      <line x1="305" y1="75" x2="305" y2="295" stroke="#94a3b8" stroke-width="2"/>
      <text x="75" y="66" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Client A</text>
      <text x="305" y="66" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Server B</text>

      <line x1="75" y1="95" x2="305" y2="130" stroke="#38bdf8" stroke-width="2.5"/>
      <text x="190" y="102" fill="#38bdf8" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">1. SYN=1, Seq=x</text>

      <line x1="305" y1="150" x2="75" y2="185" stroke="#fbbf24" stroke-width="2.5"/>
      <text x="190" y="158" fill="#fbbf24" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">2. SYN=1, ACK=1, Seq=y, Ack=x+1</text>

      <line x1="75" y1="205" x2="305" y2="240" stroke="#34d399" stroke-width="2.5"/>
      <text x="190" y="213" fill="#34d399" font-family="JetBrains Mono" font-size="11" font-weight="700" text-anchor="middle">3. ACK=1, Seq=x+1, Ack=y+1 (+Data)</text>

      <rect x="40" y="255" width="300" height="50" rx="6" fill="#0f172a"/>
      <text x="190" y="275" fill="#c7d2fe" font-size="11" text-anchor="middle">• Seq #: Số thứ tự byte đầu tiên của segment</text>
      <text x="190" y="293" fill="#a7f3d0" font-size="11" text-anchor="middle">• Ack #: Số thứ tự byte TIẾP THEO đang mong đợi</text>

      <!-- Right: Congestion Control Graph -->
      <rect x="380" y="20" width="500" height="300" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="630" y="45" fill="#fbbf24" font-weight="700" font-size="14" text-anchor="middle">ĐIỀU KHIỂN TẮC NGHẼN TCP (CWND &amp; THRESHOLD)</text>

      <!-- Axes -->
      <line x1="430" y1="270" x2="850" y2="270" stroke="#94a3b8" stroke-width="2"/>
      <line x1="430" y1="270" x2="430" y2="70" stroke="#94a3b8" stroke-width="2"/>
      <text x="415" y="78" fill="#cbd5e1" font-size="10" text-anchor="end">20</text>
      <text x="415" y="110" fill="#cbd5e1" font-size="10" text-anchor="end">16</text>
      <text x="415" y="150" fill="#cbd5e1" font-size="10" text-anchor="end">12</text>
      <text x="415" y="170" fill="#cbd5e1" font-size="10" text-anchor="end">10</text>
      <text x="415" y="210" fill="#cbd5e1" font-size="10" text-anchor="end">6</text>
      <text x="415" y="260" fill="#cbd5e1" font-size="10" text-anchor="end">1</text>

      <!-- Threshold 1 = 16 -->
      <line x1="430" y1="110" x2="600" y2="110" stroke="#f472b6" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="485" y="103" fill="#f472b6" font-size="10" font-weight="700">Threshold = 16</text>

      <!-- Curve 1: Slow start 1->2->4->8->16 then linear 17->18->19->20 (Timeout) -->
      <polyline points="430,260 455,250 480,230 505,190 530,110 555,100 580,90 605,80" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="530" cy="110" r="4" fill="#fbbf24"/>
      <circle cx="605" cy="80" r="5" fill="#ef4444"/>
      <text x="605" y="68" fill="#f87171" font-size="11" font-weight="700" text-anchor="middle">Timeout (cwnd=20)</text>

      <!-- Drop to 1 on Timeout -->
      <line x1="605" y1="80" x2="605" y2="260" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3 3"/>

      <!-- Threshold 2 = 10 -->
      <line x1="605" y1="170" x2="755" y2="170" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4 3"/>
      <text x="665" y="163" fill="#fbbf24" font-size="10" font-weight="700">Threshold = 20/2 = 10</text>

      <!-- Curve 2: 1->2->4->8->10->11->12 (3 Dup ACKs) -->
      <polyline points="605,260 630,250 655,230 680,190 705,170 730,160 755,150" fill="none" stroke="#34d399" stroke-width="3"/>
      <circle cx="755" cy="150" r="5" fill="#fbbf24"/>
      <text x="765" y="140" fill="#fbbf24" font-size="11" font-weight="700">3 ACKs lặp (cwnd=12)</text>

      <!-- Drop to 6 on 3 Dup ACKs -->
      <line x1="755" y1="150" x2="755" y2="210" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="3 3"/>
      <polyline points="755,210 785,200 815,190" fill="none" stroke="#a78bfa" stroke-width="3"/>
      <text x="800" y="226" fill="#c7d2fe" font-size="10" font-weight="700">Threshold = 6, cwnd = 6</text>

      <text x="640" y="298" fill="#cbd5e1" font-size="11" text-anchor="middle">• Timeout: Threshold = cwnd/2, cwnd = 1 MSS (Slow-start)  |  • 3 Dup ACKs: Threshold = cwnd/2, cwnd = Threshold</text>
    </svg>`
  },

  // ==================== CHƯƠNG 4 ====================
  ch4_router_ipv4: {
    chapterId: 4,
    pdfPage: 23,
    title: "Hình 4.1: Phân lớp địa chỉ IPv4 (A, B, C, D, E) & Kỹ thuật Chia mạng con (Subnetting: Mượn s bit phần Host)",
    caption: "Mượn s bit cao của phần Host làm Subnet_ID: Số mạng con = 2^s, Số địa chỉ IP mỗi mạng con = 2^(H-s), Số Host dùng được = 2^(H-s) - 2.",
    svg: `<svg viewBox="0 0 900 330" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="330" rx="14" fill="#0f172a"/>
      
      <!-- Top: IPv4 Classes -->
      <text x="450" y="34" fill="#38bdf8" font-weight="800" font-size="15" text-anchor="middle">BẢNG PHÂN LỚP ĐỊA CHỈ IPv4 (32 BITS = 4 OCTETS) &amp; DẢI IP PRIVATE</text>

      <rect x="25" y="48" width="850" height="122" rx="10" fill="#1e293b" stroke="#334155"/>
      <g font-family="JetBrains Mono" font-size="12">
        <text x="45" y="74" fill="#fbbf24" font-weight="700">Lớp A (0xxx):</text>
        <text x="165" y="74" fill="#e2e8f0">Octet 1: 0 - 127   | Mask: /8  (255.0.0.0)       | Private: 10.0.0.0 - 10.255.255.255</text>
        
        <text x="45" y="100" fill="#38bdf8" font-weight="700">Lớp B (10xx):</text>
        <text x="165" y="100" fill="#e2e8f0">Octet 1: 128 - 191 | Mask: /16 (255.255.0.0)     | Private: 172.16.0.0 - 172.31.255.255</text>

        <text x="45" y="126" fill="#34d399" font-weight="700">Lớp C (110x):</text>
        <text x="165" y="126" fill="#e2e8f0">Octet 1: 192 - 223 | Mask: /24 (255.255.255.0)   | Private: 192.168.0.0 - 192.168.255.255</text>

        <text x="45" y="152" fill="#a78bfa" font-weight="700">Lớp D &amp; E:</text>
        <text x="165" y="152" fill="#94a3b8">Lớp D (1110): 224 - 239 (Multicast) | Lớp E (1111): 240 - 255 (Dự phòng) | 127.x.x.x: Loopback</text>
      </g>

      <!-- Bottom: Subnetting Structure -->
      <rect x="25" y="185" width="850" height="128" rx="10" fill="#1e293b" stroke="#6366f1"/>
      <text x="450" y="210" fill="#c7d2fe" font-weight="700" font-size="14" text-anchor="middle">KỸ THUẬT CHIA MẠNG CON (SUBNETTING) &amp; CIDR (a.b.c.d / N+s)</text>

      <!-- Bar before -->
      <rect x="55" y="224" width="260" height="32" rx="6" fill="#312e81" stroke="#818cf8"/>
      <text x="185" y="245" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Network_ID (N bit)</text>

      <rect x="320" y="224" width="160" height="32" rx="6" fill="#d97706" stroke="#fbbf24"/>
      <text x="400" y="245" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Subnet_ID (Mượn s bit)</text>

      <rect x="485" y="224" width="360" height="32" rx="6" fill="#065f46" stroke="#34d399"/>
      <text x="665" y="245" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Host_ID còn lại (H' = H - s bit)</text>

      <text x="55" y="280" fill="#e2e8f0" font-family="JetBrains Mono" font-size="12">• Địa chỉ mạng (Network Address): Toàn bộ bit phần Host = 0  (IP AND Subnet_Mask)</text>
      <text x="55" y="300" fill="#fbbf24" font-family="JetBrains Mono" font-size="12">• Địa chỉ quảng bá (Broadcast):   Toàn bộ bit phần Host = 1  |  Dải Host: [Network + 1 .. Broadcast - 1]</text>
    </svg>`
  },

  ch4_dhcp_frag: {
    chapterId: 4,
    pdfPage: 36,
    title: "Hình 4.2: Quy trình DHCP 4 bước (DORA) & Phân mảnh gói tin IPv4 Datagram qua liên kết MTU nhỏ",
    caption: "Khi gói IP lớn hơn MTU (ví dụ 4000B qua MTU 1500B), Router cắt phần Data thành các mảnh có kích thước là bội số của 8 bytes. Offset = Vị trí byte đầu / 8.",
    svg: `<svg viewBox="0 0 900 320" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="320" rx="14" fill="#0f172a"/>
      
      <!-- Left: DHCP 4 Steps -->
      <rect x="20" y="20" width="340" height="280" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="190" y="46" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">KỊCH BẢN DHCP (D-O-R-A)</text>

      <line x1="70" y1="75" x2="70" y2="280" stroke="#94a3b8" stroke-width="2"/>
      <line x1="310" y1="75" x2="310" y2="280" stroke="#94a3b8" stroke-width="2"/>
      <text x="70" y="66" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle">DHCP Client</text>
      <text x="310" y="66" fill="#fff" font-size="11.5" font-weight="700" text-anchor="middle">DHCP Server</text>

      <line x1="70" y1="90" x2="310" y2="115" stroke="#fbbf24" stroke-width="2"/>
      <text x="190" y="94" fill="#fbbf24" font-size="10.5" font-weight="700" text-anchor="middle">1. DHCP Discover (Broadcast 255.255.255.255)</text>

      <line x1="310" y1="135" x2="70" y2="160" stroke="#38bdf8" stroke-width="2"/>
      <text x="190" y="139" fill="#38bdf8" font-size="10.5" font-weight="700" text-anchor="middle">2. DHCP Offer (Đề xuất IP + Lease time)</text>

      <line x1="70" y1="185" x2="310" y2="210" stroke="#a78bfa" stroke-width="2"/>
      <text x="190" y="189" fill="#a78bfa" font-size="10.5" font-weight="700" text-anchor="middle">3. DHCP Request (Xác nhận xin nhận IP)</text>

      <line x1="310" y1="235" x2="70" y2="260" stroke="#34d399" stroke-width="2"/>
      <text x="190" y="239" fill="#34d399" font-size="10.5" font-weight="700" text-anchor="middle">4. DHCP ACK (Chính thức cấp IP, Mask, DNS)</text>

      <!-- Right: IPv4 Fragmentation -->
      <rect x="380" y="20" width="500" height="280" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="630" y="46" fill="#fbbf24" font-weight="700" font-size="14" text-anchor="middle">VÍ DỤ PHÂN MẢNH GÓI IPv4 (4000 Bytes qua MTU = 1500 Bytes)</text>

      <!-- Original Packet -->
      <rect x="405" y="64" width="450" height="40" rx="6" fill="#312e81" stroke="#818cf8"/>
      <text x="630" y="89" fill="#fff" font-family="JetBrains Mono" font-size="12" font-weight="700" text-anchor="middle">Gói gốc: Length = 4000B (20B Header + 3980B Data) | ID = x | Flag = 0 | Offset = 0</text>

      <text x="630" y="124" fill="#94a3b8" font-size="11.5" text-anchor="middle">↓ Mỗi mảnh tối đa 1500B = 20B IP Header + 1480B Data (1480 chia hết cho 8) ↓</text>

      <!-- Frag 1 -->
      <rect x="405" y="138" width="450" height="38" rx="6" fill="#064e3b" stroke="#34d399"/>
      <text x="630" y="162" fill="#ecfdf5" font-family="JetBrains Mono" font-size="11.5" font-weight="700" text-anchor="middle">Mảnh 1: Length = 1500 (1480B Data: byte 0..1479)    | ID = x | Flag = 1 | Offset = 0/8 = 0</text>

      <!-- Frag 2 -->
      <rect x="405" y="186" width="450" height="38" rx="6" fill="#064e3b" stroke="#34d399"/>
      <text x="630" y="210" fill="#ecfdf5" font-family="JetBrains Mono" font-size="11.5" font-weight="700" text-anchor="middle">Mảnh 2: Length = 1500 (1480B Data: byte 1480..2959) | ID = x | Flag = 1 | Offset = 1480/8 = 185</text>

      <!-- Frag 3 -->
      <rect x="405" y="234" width="450" height="38" rx="6" fill="#7c2d12" stroke="#fb923c"/>
      <text x="630" y="258" fill="#fff" font-family="JetBrains Mono" font-size="11.5" font-weight="700" text-anchor="middle">Mảnh 3: Length = 1040 (1020B Data: byte 2960..3979) | ID = x | Flag = 0 | Offset = 2960/8 = 370</text>
    </svg>`
  },

  ch4_routing_algo: {
    chapterId: 4,
    pdfPage: 63,
    title: "Hình 4.3: Đồ thị Định tuyến mẫu (6 Router u, v, w, x, y, z) cho Giải thuật Dijkstra & Bellman-Ford",
    caption: "Đường đi ngắn nhất từ nguồn u tới đích z trên đồ thị chuẩn trong giáo trình Kurose & Ross: u -> x -> y -> z (tổng chi phí = 1 + 1 + 2 = 4).",
    svg: `<svg viewBox="0 0 900 310" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="310" rx="14" fill="#0f172a"/>
      
      <!-- Left: Network Graph -->
      <rect x="20" y="20" width="450" height="270" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="245" y="45" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">ĐỒ THỊ MẠNG G = (N, E) TRONG SLIDE BÀI GIẢNG</text>

      <!-- Edges -->
      <!-- u(75,165), v(185,95), x(185,235), w(310,95), y(310,235), z(415,165) -->
      <path d="M 75 140 Q 190 25 310 75" fill="none" stroke="#64748b" stroke-width="2"/>
      <text x="190" y="58" fill="#cbd5e1" font-weight="700" font-size="13">5</text>

      <line x1="75" y1="165" x2="185" y2="95" stroke="#64748b" stroke-width="2.5"/>
      <text x="120" y="120" fill="#cbd5e1" font-weight="700" font-size="13">2</text>

      <line x1="75" y1="165" x2="185" y2="235" stroke="#34d399" stroke-width="4"/>
      <text x="120" y="218" fill="#34d399" font-weight="800" font-size="14">1</text>

      <line x1="185" y1="95" x2="185" y2="235" stroke="#64748b" stroke-width="2.5"/>
      <text x="198" y="170" fill="#cbd5e1" font-weight="700" font-size="13">2</text>

      <line x1="185" y1="95" x2="310" y2="95" stroke="#64748b" stroke-width="2.5"/>
      <text x="247" y="86" fill="#cbd5e1" font-weight="700" font-size="13">3</text>

      <line x1="185" y1="235" x2="310" y2="95" stroke="#64748b" stroke-width="2.5"/>
      <text x="258" y="175" fill="#cbd5e1" font-weight="700" font-size="13">3</text>

      <line x1="185" y1="235" x2="310" y2="235" stroke="#34d399" stroke-width="4"/>
      <text x="247" y="255" fill="#34d399" font-weight="800" font-size="14">1</text>

      <line x1="310" y1="95" x2="310" y2="235" stroke="#34d399" stroke-width="3.5" stroke-dasharray="5 3"/>
      <text x="323" y="170" fill="#34d399" font-weight="800" font-size="14">1</text>

      <line x1="310" y1="95" x2="415" y2="165" stroke="#64748b" stroke-width="2.5"/>
      <text x="370" y="120" fill="#cbd5e1" font-weight="700" font-size="13">5</text>

      <line x1="310" y1="235" x2="415" y2="165" stroke="#34d399" stroke-width="4"/>
      <text x="370" y="218" fill="#34d399" font-weight="800" font-size="14">2</text>

      <!-- Nodes -->
      <circle cx="75" cy="165" r="22" fill="#4f46e5" stroke="#fff" stroke-width="2"/>
      <text x="75" y="170" fill="#fff" font-weight="800" font-size="15" text-anchor="middle">u</text>

      <circle cx="185" cy="95" r="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
      <text x="185" y="100" fill="#fff" font-weight="800" font-size="15" text-anchor="middle">v</text>

      <circle cx="185" cy="235" r="22" fill="#065f46" stroke="#34d399" stroke-width="2.5"/>
      <text x="185" y="240" fill="#fff" font-weight="800" font-size="15" text-anchor="middle">x</text>

      <circle cx="310" cy="95" r="22" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
      <text x="310" y="100" fill="#fff" font-weight="800" font-size="15" text-anchor="middle">w</text>

      <circle cx="310" cy="235" r="22" fill="#065f46" stroke="#34d399" stroke-width="2.5"/>
      <text x="310" y="240" fill="#fff" font-weight="800" font-size="15" text-anchor="middle">y</text>

      <circle cx="415" cy="165" r="22" fill="#d97706" stroke="#fff" stroke-width="2"/>
      <text x="415" y="170" fill="#fff" font-weight="800" font-size="15" text-anchor="middle">z</text>

      <!-- Right: Comparison Table -->
      <rect x="490" y="20" width="390" height="270" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="685" y="45" fill="#fbbf24" font-weight="700" font-size="14" text-anchor="middle">BẢNG CHẠY THUẬT TOÁN DIJKSTRA TỪ NÚT u</text>

      <g font-family="JetBrains Mono" font-size="11.5" fill="#e2e8f0">
        <text x="505" y="75" fill="#38bdf8" font-weight="700">Bước | N'     | D(v),p | D(w),p | D(x),p | D(y),p | D(z),p</text>
        <line x1="505" y1="83" x2="865" y2="83" stroke="#475569"/>
        <text x="505" y="102">0    | u      | 2,u    | 5,u    | [1,u]  | ∞      | ∞</text>
        <text x="505" y="124">1    | ux     | [2,u]  | 4,x    |        | [2,x]  | ∞</text>
        <text x="505" y="146">2    | uxy    | [2,u]  | 3,y    |        |        | 4,y</text>
        <text x="505" y="168">3    | uxyv   |        | [3,y]  |        |        | 4,y</text>
        <text x="505" y="190">4    | uxyvw  |        |        |        |        | [4,y]</text>
        <text x="505" y="212">5    | uxyvwz | Hoàn tất cây đường đi ngắn nhất!</text>
      </g>

      <rect x="505" y="226" width="360" height="50" rx="6" fill="#0f172a"/>
      <text x="518" y="246" fill="#34d399" font-size="11.5" font-weight="700">• Link-State (Dijkstra): Tập trung, dùng trong OSPF</text>
      <text x="518" y="266" fill="#fbbf24" font-size="11.5" font-weight="700">• Distance-Vector (Bellman-Ford): Phân tán, dùng trong RIP</text>
    </svg>`
  },

  // ==================== CHƯƠNG 5 ====================
  ch5_crc_parity: {
    chapterId: 5,
    pdfPage: 14,
    title: "Hình 5.1: Kiểm soát lỗi tại Tầng Liên Kết - Parity 2 chiều & Sơ đồ Tính Mã vòng CRC (Cyclic Redundancy Check)",
    caption: "Cho dữ liệu D (d bit) và chuỗi sinh G (r+1 bit). Dịch trái D thêm r bit 0 (D·2^r) rồi chia modulo-2 (phép XOR không nhớ) cho G để lấy phần dư R (r bit).",
    svg: `<svg viewBox="0 0 900 320" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="320" rx="14" fill="#0f172a"/>
      
      <!-- Left: CRC Concept -->
      <rect x="20" y="20" width="430" height="280" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="235" y="46" fill="#38bdf8" font-weight="700" font-size="14" text-anchor="middle">NGUYÊN LÝ MÃ VÒNG CRC (CHIA ĐA THỨC XOR)</text>

      <rect x="45" y="65" width="240" height="38" rx="6" fill="#312e81" stroke="#818cf8"/>
      <text x="165" y="89" fill="#fff" font-weight="700" font-size="12.5" text-anchor="middle">Dữ liệu gốc D (d bits)</text>
      <rect x="290" y="65" width="135" height="38" rx="6" fill="#d97706" stroke="#fbbf24"/>
      <text x="357" y="89" fill="#fff" font-weight="700" font-size="12.5" text-anchor="middle">Mã CRC R (r bits)</text>

      <text x="45" y="128" fill="#e2e8f0" font-size="12">• Chuỗi sinh <tspan fill="#38bdf8" font-weight="700">G có r + 1 bit</tspan> (bậc đa thức cao nhất là r).</text>
      <text x="55" y="148" fill="#94a3b8" font-family="JetBrains Mono" font-size="11.5">VD: G = x⁴ + x + 1 = 1·x⁴ + 0·x³ + 0·x² + 1·x¹ + 1·x⁰ = 10011 (r=4)</text>
      <text x="45" y="176" fill="#e2e8f0" font-size="12">• <tspan fill="#fbbf24" font-weight="700">Bước 1:</tspan> Thêm r bit 0 vào cuối D -&gt; tạo chuỗi D · 2^r.</text>
      <text x="45" y="202" fill="#e2e8f0" font-size="12">• <tspan fill="#34d399" font-weight="700">Bước 2:</tspan> Chia (D · 2^r) cho G bằng phép <tspan fill="#34d399" font-weight="700">XOR</tspan> (cùng=0, khác=1).</text>
      <text x="45" y="228" fill="#e2e8f0" font-size="12">• <tspan fill="#a78bfa" font-weight="700">Bước 3:</tspan> Phần dư cuối cùng chính là R (đủ r bit).</text>
      <text x="45" y="254" fill="#e2e8f0" font-size="12">• <tspan fill="#38bdf8" font-weight="700">Bên nhận:</tspan> Chia khung nhận được &lt;D', R'&gt; cho G:</text>
      <text x="55" y="274" fill="#34d399" font-family="JetBrains Mono" font-size="11.5">Dư = 0 -&gt; Không lỗi  |  Dư ≠ 0 -&gt; Phát hiện có lỗi bit!</text>

      <!-- Right: Step-by-step Division Example -->
      <rect x="470" y="20" width="410" height="280" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="675" y="46" fill="#fbbf24" font-weight="700" font-size="14" text-anchor="middle">VÍ DỤ CHIA CRC: D = 10101001, G = 1001 (r = 3)</text>

      <rect x="490" y="62" width="370" height="220" rx="8" fill="#0f172a" stroke="#475569"/>
      <g font-family="JetBrains Mono" font-size="12.5" fill="#e2e8f0">
        <text x="515" y="88">D·2³ = 10101001<tspan fill="#fbbf24">000</tspan>  | <tspan fill="#38bdf8">G = 1001</tspan></text>
        <text x="515" y="108">Căn trái theo bit 1 đầu tiên rồi XOR</text>
        <text x="515" y="128">10101001000 ⊕ 10010000000 = 00111001000</text>
        <text x="515" y="151">00111001000 ⊕ 00100100000 = 00011101000</text>
        <text x="515" y="174">00011101000 ⊕ 00010010000 = 00001111000</text>
        <text x="515" y="197">00001111000 ⊕ 00001001000 = 00000110000</text>
        <text x="515" y="220">00000110000 ⊕ 00000100100 = 00000010100</text>
        <text x="515" y="243">00000010100 ⊕ 00000010010 = 00000000110</text>
        <text x="515" y="270" fill="#34d399" font-weight="700">Phần dư R =   110  =&gt; &lt;D,R&gt; = 10101001110</text>
      </g>
    </svg>`
  },

  ch5_mac_access: {
    chapterId: 5,
    pdfPage: 21,
    title: "Hình 5.2: Phân loại Giao thức Đa truy cập Đường truyền (MAC): Chia kênh TDMA/FDMA/CDMA, Ngẫu nhiên Slotted ALOHA & CSMA/CD, Lần lượt Token Bus/Ring",
    caption: "3 nhóm giao thức MAC trên kênh quảng bá: Phân chia kênh (không đụng độ khi tải cao), Truy cập ngẫu nhiên (toàn bộ băng thông R khi tải nhẹ, xử lý đụng độ) và Theo phiên lần lượt (Token).",
    svg: `<svg viewBox="0 0 900 340" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="340" rx="14" fill="#0f172a"/>
      <text x="450" y="32" fill="#38bdf8" font-weight="800" font-size="15" text-anchor="middle">PHÂN LOẠI 3 NHÓM GIAO THỨC ĐA TRUY CẬP ĐƯỜNG TRUYỀN (MULTIPLE ACCESS PROTOCOLS - MAC)</text>

      <!-- Group 1: Channel Partitioning -->
      <rect x="20" y="48" width="275" height="272" rx="12" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="157" y="74" fill="#38bdf8" font-weight="800" font-size="13.5" text-anchor="middle">1. PHÂN CHIA KÊNH</text>
      <text x="157" y="91" fill="#94a3b8" font-size="10.5" text-anchor="middle">(Channel Partitioning Protocols)</text>

      <!-- TDMA visualization -->
      <rect x="35" y="104" width="245" height="58" rx="8" fill="#0f172a" stroke="#334155"/>
      <text x="47" y="122" fill="#e2e8f0" font-weight="700" font-size="11.5">• TDMA (Chia khe thời gian):</text>
      <rect x="47" y="130" width="42" height="22" rx="3" fill="#0284c7"/><text x="68" y="145" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">Slot 1</text>
      <rect x="93" y="130" width="42" height="22" rx="3" fill="#334155"/><text x="114" y="145" fill="#94a3b8" font-size="10" text-anchor="middle">Rỗi</text>
      <rect x="139" y="130" width="42" height="22" rx="3" fill="#4f46e5"/><text x="160" y="145" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">Slot 3</text>
      <rect x="185" y="130" width="42" height="22" rx="3" fill="#059669"/><text x="206" y="145" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">Slot 4</text>
      <rect x="231" y="130" width="38" height="22" rx="3" fill="#334155"/><text x="250" y="145" fill="#94a3b8" font-size="10" text-anchor="middle">Rỗi</text>

      <!-- FDMA & CDMA -->
      <rect x="35" y="170" width="245" height="72" rx="8" fill="#0f172a" stroke="#334155"/>
      <text x="47" y="190" fill="#e2e8f0" font-weight="700" font-size="11.5">• FDMA (Chia dải tần số):</text>
      <text x="55" y="206" fill="#cbd5e1" font-size="10.5">Mỗi trạm 1 băng tần riêng cố định R/N bps</text>
      <text x="47" y="224" fill="#38bdf8" font-weight="700" font-size="11.5">• CDMA (Chia theo mã trải phổ):</text>
      <text x="55" y="238" fill="#cbd5e1" font-size="10.5">Dùng trong 3G/4G, mã trực giao riêng</text>

      <rect x="35" y="250" width="245" height="56" rx="8" fill="#1e1b4b" stroke="#6366f1"/>
      <text x="47" y="269" fill="#34d399" font-size="10.5" font-weight="700">✓ Ưu: Không đụng độ, công bằng khi tải cao</text>
      <text x="47" y="287" fill="#fbbf24" font-size="10.5" font-weight="700">✗ Nhược: Lãng phí băng thông khi tải nhẹ</text>
      <text x="47" y="301" fill="#94a3b8" font-size="9.5">(1 trạm duy nhất vẫn chỉ được dùng tốc độ R/N)</text>

      <!-- Group 2: Random Access -->
      <rect x="310" y="48" width="280" height="272" rx="12" fill="#1e293b" stroke="#fbbf24" stroke-width="1.5"/>
      <text x="450" y="74" fill="#fbbf24" font-weight="800" font-size="13.5" text-anchor="middle">2. TRUY CẬP NGẪU NHIÊN</text>
      <text x="450" y="91" fill="#94a3b8" font-size="10.5" text-anchor="middle">(Random Access Protocols - Truyền tốc độ R)</text>

      <rect x="325" y="104" width="250" height="58" rx="8" fill="#0f172a" stroke="#334155"/>
      <text x="337" y="123" fill="#fbbf24" font-weight="700" font-size="11.5">• Slotted ALOHA &amp; Pure ALOHA:</text>
      <text x="345" y="140" fill="#e2e8f0" font-family="JetBrains Mono" font-size="10.5">Slotted (chia khe): Hiệu suất = 1/e ≈ 37%</text>
      <text x="345" y="155" fill="#94a3b8" font-family="JetBrains Mono" font-size="10.5">Pure (tự do):       Hiệu suất = 1/2e ≈ 18%</text>

      <rect x="325" y="170" width="250" height="72" rx="8" fill="#0f172a" stroke="#334155"/>
      <text x="337" y="189" fill="#38bdf8" font-weight="700" font-size="11.5">• CSMA (Nghe trước khi nói):</text>
      <text x="345" y="205" fill="#cbd5e1" font-size="10.5">Vẫn đụng độ do trễ lan truyền tín hiệu d_prop!</text>
      <text x="337" y="223" fill="#34d399" font-weight="700" font-size="11.5">• CSMA/CD (Ethernet IEEE 802.3):</text>
      <text x="345" y="237" fill="#cbd5e1" font-size="10.5">Nghe khi đang nói -&gt; Đụng độ thì HỦY NGAY!</text>

      <rect x="325" y="250" width="250" height="56" rx="8" fill="#422006" stroke="#f59e0b"/>
      <text x="337" y="269" fill="#fde68a" font-size="10.5" font-weight="700">✓ Ưu: 1 trạm dùng trọn băng thông R khi tải nhẹ</text>
      <text x="337" y="287" fill="#f87171" font-size="10.5" font-weight="700">✗ Nhược: Xung đột (Collision) cao khi tải nặng</text>
      <text x="337" y="301" fill="#fcd34d" font-size="9.5">(WiFi 802.11 dùng CSMA/CA - Tránh xung đột)</text>

      <!-- Group 3: Taking-Turns -->
      <rect x="605" y="48" width="275" height="272" rx="12" fill="#1e293b" stroke="#34d399" stroke-width="1.5"/>
      <text x="742" y="74" fill="#34d399" font-weight="800" font-size="13.5" text-anchor="middle">3. THEO PHIÊN LẦN LƯỢT</text>
      <text x="742" y="91" fill="#94a3b8" font-size="10.5" text-anchor="middle">(Taking-Turns: Token Bus &amp; Token Ring)</text>

      <!-- Token Ring Diagram -->
      <rect x="620" y="104" width="245" height="138" rx="8" fill="#0f172a" stroke="#334155"/>
      <circle cx="742" cy="172" r="42" fill="none" stroke="#34d399" stroke-width="2.5" stroke-dasharray="5 3"/>
      <circle cx="742" cy="130" r="13" fill="#065f46" stroke="#34d399" stroke-width="2"/><text x="742" y="134" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">T1</text>
      <circle cx="784" cy="172" r="13" fill="#065f46" stroke="#34d399" stroke-width="2"/><text x="784" y="176" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">T2</text>
      <circle cx="742" cy="214" r="13" fill="#065f46" stroke="#34d399" stroke-width="2"/><text x="742" y="218" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">T3</text>
      <circle cx="700" cy="172" r="13" fill="#d97706" stroke="#fbbf24" stroke-width="2"/><text x="700" y="176" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">T4</text>
      <rect x="630" y="114" width="68" height="22" rx="4" fill="#fbbf24"/>
      <text x="664" y="129" fill="#0f172a" font-size="10" font-weight="800" text-anchor="middle">TOKEN</text>
      <text x="822" y="155" fill="#a7f3d0" font-size="10" font-weight="700" text-anchor="middle">IEEE 802.4</text>
      <text x="822" y="170" fill="#94a3b8" font-size="9.5" text-anchor="middle">(Token Bus)</text>
      <text x="822" y="192" fill="#38bdf8" font-size="10" font-weight="700" text-anchor="middle">IEEE 802.5</text>
      <text x="822" y="207" fill="#94a3b8" font-size="9.5" text-anchor="middle">(Token Ring)</text>
      <text x="742" y="236" fill="#cbd5e1" font-size="10" text-anchor="middle">Chỉ trạm giữ Thẻ bài (Token) rỗi mới được phát</text>

      <rect x="620" y="250" width="245" height="56" rx="8" fill="#064e3b" stroke="#34d399"/>
      <text x="632" y="269" fill="#a7f3d0" font-size="10.5" font-weight="700">✓ Ưu: Kết hợp ưu điểm cả 2 nhóm (nhanh &amp; không đụng)</text>
      <text x="632" y="287" fill="#fbbf24" font-size="10.5" font-weight="700">✗ Nhược: Trễ chờ Token; Mất Token/Hỏng nút chủ</text>
      <text x="632" y="301" fill="#d1fae5" font-size="9.5">(Gồm 2 cơ chế: Polling mời lần lượt &amp; Token Passing)</text>
    </svg>`
  },

  ch5_arp_switch: {
    chapterId: 5,
    pdfPage: 35,
    title: "Hình 5.3: Cấu trúc Khung Ethernet (IEEE 802.3), Giao thức ARP qua Router & Cơ chế Switch tự học bảng MAC",
    caption: "Khi đi từ LAN 1 sang LAN 2 qua Router R: Địa chỉ IP nguồn/đích giữ nguyên (A -> B), nhưng địa chỉ MAC nguồn/đích trong Frame thay đổi ở từng chặng!",
    svg: `<svg viewBox="0 0 900 340" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro, sans-serif">
      <rect width="900" height="340" rx="14" fill="#0f172a"/>
      
      <!-- Top: Ethernet Frame -->
      <text x="450" y="32" fill="#38bdf8" font-weight="800" font-size="15" text-anchor="middle">CẤU TRÚC KHUNG ETHERNET (ETHERNET FRAME - IEEE 802.3)</text>
      
      <rect x="30" y="45" width="130" height="44" rx="6" fill="#ca8a04"/><text x="95" y="65" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Preamble (8B)</text><text x="95" y="81" fill="#fef08a" font-size="10" text-anchor="middle">10101010...11</text>
      <rect x="165" y="45" width="145" height="44" rx="6" fill="#0284c7"/><text x="237" y="65" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Dest MAC (6B)</text><text x="237" y="81" fill="#bae6fd" font-size="10" text-anchor="middle">48-bit Hex</text>
      <rect x="315" y="45" width="145" height="44" rx="6" fill="#4f46e5"/><text x="387" y="65" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Source MAC (6B)</text><text x="387" y="81" fill="#c7d2fe" font-size="10" text-anchor="middle">48-bit Hex</text>
      <rect x="465" y="45" width="85" height="44" rx="6" fill="#9333ea"/><text x="507" y="65" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Type (2B)</text><text x="507" y="81" fill="#f3e8ff" font-size="10" text-anchor="middle">IP (0x0800)</text>
      <rect x="555" y="45" width="215" height="44" rx="6" fill="#059669"/><text x="662" y="65" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Data / Payload (46 - 1500B)</text><text x="662" y="81" fill="#a7f3d0" font-size="10" text-anchor="middle">IP Datagram / ARP Packet</text>
      <rect x="775" y="45" width="95" height="44" rx="6" fill="#dc2626"/><text x="822" y="65" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">CRC (4B)</text><text x="822" y="81" fill="#fecaca" font-size="10" text-anchor="middle">Kiểm tra lỗi</text>

      <!-- Bottom Left: ARP & Routing across LANs -->
      <rect x="30" y="108" width="510" height="212" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="285" y="132" fill="#fbbf24" font-weight="700" font-size="13.5" text-anchor="middle">HÀNH TRÌNH GÓI TIN TỪ HOST A (LAN 1) SANG HOST B (LAN 2) QUA ROUTER</text>

      <!-- Host A, Switch, Router, Host B -->
      <rect x="48" y="152" width="110" height="60" rx="8" fill="#0f172a" stroke="#38bdf8"/>
      <text x="103" y="172" fill="#38bdf8" font-weight="700" font-size="12" text-anchor="middle">Host A (LAN 1)</text>
      <text x="103" y="188" fill="#e2e8f0" font-family="JetBrains Mono" font-size="10" text-anchor="middle">IP: 111.111.111.111</text>
      <text x="103" y="203" fill="#94a3b8" font-family="JetBrains Mono" font-size="9.5" text-anchor="middle">MAC: 74-29-9C-E8</text>

      <rect x="215" y="152" width="140" height="60" rx="8" fill="#312e81" stroke="#818cf8"/>
      <text x="285" y="172" fill="#fff" font-weight="700" font-size="12" text-anchor="middle">Router R (2 cổng)</text>
      <text x="285" y="188" fill="#c7d2fe" font-family="JetBrains Mono" font-size="9.5" text-anchor="middle">Trái: E6-E9-00-17</text>
      <text x="285" y="203" fill="#c7d2fe" font-family="JetBrains Mono" font-size="9.5" text-anchor="middle">Phải: 1A-23-F9-CD</text>

      <rect x="412" y="152" width="110" height="60" rx="8" fill="#0f172a" stroke="#34d399"/>
      <text x="467" y="172" fill="#34d399" font-weight="700" font-size="12" text-anchor="middle">Host B (LAN 2)</text>
      <text x="467" y="188" fill="#e2e8f0" font-family="JetBrains Mono" font-size="10" text-anchor="middle">IP: 222.222.222.222</text>
      <text x="467" y="203" fill="#94a3b8" font-family="JetBrains Mono" font-size="9.5" text-anchor="middle">MAC: 49-BD-D2-C7</text>

      <line x1="158" y1="182" x2="215" y2="182" stroke="#38bdf8" stroke-width="3"/>
      <line x1="355" y1="182" x2="412" y2="182" stroke="#34d399" stroke-width="3"/>

      <text x="48" y="238" fill="#e2e8f0" font-size="11.5">• <tspan fill="#38bdf8" font-weight="700">Chặng 1 (A -&gt; R):</tspan> Dùng ARP hỏi MAC cổng trái R. Frame: Src MAC = A, Dest MAC = R_trái.</text>
      <text x="48" y="260" fill="#e2e8f0" font-size="11.5">• <tspan fill="#34d399" font-weight="700">Chặng 2 (R -&gt; B):</tspan> R bóc Frame, đọc IP đích B, dùng ARP hỏi MAC B. Frame mới: Src = R_phải, Dest = B.</text>
      <text x="48" y="282" fill="#fbbf24" font-size="11.5">• <tspan font-weight="700">Gói ARP Query:</tspan> Quảng bá với Dest MAC = FF-FF-FF-FF-FF-FF; Gói ARP Reply trả lời Unicast.</text>

      <!-- Bottom Right: Hub vs Switch -->
      <rect x="555" y="108" width="315" height="212" rx="12" fill="#1e293b" stroke="#334155"/>
      <text x="712" y="132" fill="#34d399" font-weight="700" font-size="13.5" text-anchor="middle">SO SÁNH HUB vs SWITCH vs ROUTER</text>

      <text x="572" y="160" fill="#fbbf24" font-weight="700" font-size="12">1. Hub (Tầng 1 - Vật lý):</text>
      <text x="572" y="178" fill="#cbd5e1" font-size="11">Sao chép bit ra mọi cổng (1 miền đụng độ).</text>

      <text x="572" y="206" fill="#38bdf8" font-weight="700" font-size="12">2. Switch / Bridge (Tầng 2 - Liên kết):</text>
      <text x="572" y="224" fill="#cbd5e1" font-size="11">• Tự học MAC nguồn ghi vào MAC Table.</text>
      <text x="572" y="242" fill="#cbd5e1" font-size="11">• Chưa biết MAC đích -&gt; Flood ra các cổng khác.</text>
      <text x="572" y="260" fill="#cbd5e1" font-size="11">• Đã biết MAC đích -&gt; Chuyển đúng cổng (Unicast).</text>

      <text x="572" y="288" fill="#a78bfa" font-weight="700" font-size="12">3. Router (Tầng 3 - Mạng):</text>
      <text x="572" y="305" fill="#cbd5e1" font-size="11">Định tuyến gói tin dựa trên Địa chỉ IP &amp; Subnet.</text>
    </svg>`
  }
};
