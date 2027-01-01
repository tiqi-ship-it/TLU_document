// ============================================================================
// MẠNG MÁY TÍNH — BÀI GIẢNG TRỰC QUAN (INTRO + CHƯƠNG 1 + CHƯƠNG 2)
// Khoa CNTT - Đại học Thủy Lợi (Kurose & Ross: Top-Down Approach)
// ============================================================================

window.MMT_SLIDES_12 = [
  // --------------------------------------------------------------------------
  // INTRO-01: TỔNG QUAN MÔN MẠNG MÁY TÍNH
  // --------------------------------------------------------------------------
  {
    id: "INTRO-01",
    chapter: "intro",
    chapterLabel: "Tổng quan học phần",
    title: "Tổng quan Môn học: Mạng Máy Tính (Computer Networking)",
    subtitle: "Tiếp cận từ trên xuống (Top-Down Approach – Kurose & Ross) · 3 Tín chỉ · Khoa CNTT – ĐH Thủy Lợi",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><circle cx='12' cy='12' r='9'/><path d='M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18'/></svg>",
    keywords: ["tổng quan", "giới thiệu", "lộ trình", "5 chương", "top-down", "tcp/ip", "kurose", "oop", "frontend"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Bối cảnh thực tế -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">1</span>Bối cảnh thực tế</div>
        <ul class="sg-list">
          <li>Khi bạn mở một trang web, trình duyệt gửi yêu cầu đến <strong>máy chủ</strong>. Máy chủ gửi nội dung về cho trình duyệt.</li>
          <li>Máy có thể cần tra địa chỉ bằng DNS. Với HTTP/1.1, dữ liệu đi qua kết nối TCP và được chuyển trong các gói IP.</li>
          <li>Ngay cả khi mất Internet, các thiết bị trong mạng nội bộ vẫn có thể liên lạc với nhau.</li>
        </ul>
        <div class="sg-tip" style="margin-top:6px;">💡 <strong>Đánh giá HP:</strong> Quá trình <strong>50%</strong> (CC 10%, BTVN 20%, GK 20%) &bull; Thi cuối kỳ <strong>50%</strong>.</div>
      </div>

      <!-- ② Mục tiêu học phần (6 trụ cột) -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">2</span>Mục tiêu học phần (6 trụ cột năng lực)</div>
        <div class="sg-grid-3" style="gap:6px;">
          <div class="sg-mini-card"><span class="sg-pill sg-pill-blue">1. Kiến trúc</span><div style="font-size:11px;margin-top:3px;">Biên/Lõi mạng, chuyển mạch gói, OSI &amp; TCP/IP.</div></div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-blue">2. Hiệu năng</span><div style="font-size:11px;margin-top:3px;">Tính 4 loại độ trễ, mất gói &amp; thông lượng cổ chai.</div></div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-green">3. Ứng dụng</span><div style="font-size:11px;margin-top:3px;">Làm chủ HTTP, FTP, SMTP/IMAP, DNS &amp; Socket API.</div></div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-amber">4. Giao vận</span><div style="font-size:11px;margin-top:3px;">UDP, RDT, TCP bắt tay 3 bước, Flow &amp; Congestion.</div></div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-purple">5. Định tuyến</span><div style="font-size:11px;margin-top:3px;">IPv4/IPv6, chia mạng con CIDR, DHCP, Dijkstra/BF.</div></div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-red">6. Liên kết</span><div style="font-size:11px;margin-top:3px;">CRC, CSMA/CD, MAC 48-bit, ARP, Switch &amp; WiFi.</div></div>
        </div>
      </div>

      <!-- ③ Lộ trình 5 chương ngang -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">3</span>Lộ trình 5 Chương theo tiếp cận Top-Down (Từ ứng dụng xuống đường dây)</div>
        <div class="sg-timeline">
          <div class="sg-step"><strong>Ch.1: Tổng quan</strong><span>Biên/Lõi, Độ trễ, OSI/TCP-IP</span></div>
          <div class="sg-step"><strong>Ch.2: Ứng dụng</strong><span>HTTP, FTP, Email, DNS</span></div>
          <div class="sg-step"><strong>Ch.3: Giao vận</strong><span>UDP, RDT, TCP &amp; Tắc nghẽn</span></div>
          <div class="sg-step"><strong>Ch.4: Tầng Mạng</strong><span>IPv4/CIDR, Subnet, Định tuyến</span></div>
          <div class="sg-step"><strong>Ch.5: Liên kết</strong><span>CRC, MAC, ARP, Ethernet/WiFi</span></div>
        </div>
      </div>

      <!-- ④ Hành trình 1 gói tin qua 5 tầng TCP/IP -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">4</span>Hành trình 1 gói tin qua 5 tầng TCP/IP</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 540 138" width="100%" height="auto">
            <defs>
              <marker id="arr-i1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0,1 L8,5 L0,9 z" fill="#1D4ED8"/>
              </marker>
            </defs>
            <!-- 5 layer boxes -->
            <rect x="6" y="10" width="96" height="50" rx="8" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.5"/>
            <text x="54" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">5. Application</text>
            <text x="54" y="46" text-anchor="middle" font-size="10" fill="#1D4ED8">Message</text>

            <line x1="102" y1="35" x2="114" y2="35" stroke="#1D4ED8" stroke-width="1.8" marker-end="url(#arr-i1)"/>

            <rect x="116" y="10" width="96" height="50" rx="8" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.5"/>
            <text x="164" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">4. Transport</text>
            <text x="164" y="46" text-anchor="middle" font-size="10" fill="#1D4ED8">Segment</text>

            <line x1="212" y1="35" x2="224" y2="35" stroke="#1D4ED8" stroke-width="1.8" marker-end="url(#arr-i1)"/>

            <rect x="226" y="10" width="96" height="50" rx="8" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.5"/>
            <text x="274" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#92400E">3. Network</text>
            <text x="274" y="46" text-anchor="middle" font-size="10" fill="#B45309">Datagram</text>

            <line x1="322" y1="35" x2="334" y2="35" stroke="#1D4ED8" stroke-width="1.8" marker-end="url(#arr-i1)"/>

            <rect x="336" y="10" width="96" height="50" rx="8" fill="#D1FAE5" stroke="#10B981" stroke-width="1.5"/>
            <text x="384" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#065F46">2. Data Link</text>
            <text x="384" y="46" text-anchor="middle" font-size="10" fill="#047857">Frame</text>

            <line x1="432" y1="35" x2="444" y2="35" stroke="#1D4ED8" stroke-width="1.8" marker-end="url(#arr-i1)"/>

            <rect x="446" y="10" width="88" height="50" rx="8" fill="#FEE2E2" stroke="#EF4444" stroke-width="1.5"/>
            <text x="490" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#991B1B">1. Physical</text>
            <text x="490" y="46" text-anchor="middle" font-size="10" fill="#B91C1C">010110... Bits</text>

            <!-- Encapsulation bar -->
            <rect x="20" y="76" width="500" height="24" rx="6" fill="#0B2C7A"/>
            <rect x="24" y="79" width="58" height="18" rx="3" fill="#10B981"/><text x="53" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">MAC Hdr</text>
            <rect x="85" y="79" width="58" height="18" rx="3" fill="#F59E0B"/><text x="114" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">IP Hdr</text>
            <rect x="146" y="79" width="64" height="18" rx="3" fill="#3B82F6"/><text x="178" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">TCP Hdr</text>
            <rect x="213" y="79" width="246" height="18" rx="3" fill="#EFF6FF"/><text x="336" y="92" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">HTTP GET /index.html (Application Data)</text>
            <rect x="462" y="79" width="54" height="18" rx="3" fill="#10B981"/><text x="489" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">CRC</text>
            <text x="270" y="122" text-anchor="middle" font-size="10.5" fill="#475569">Đóng gói (Encapsulation): Host gửi thêm Header từ trên xuống → Host nhận gỡ ngược từ dưới lên</text>
          </svg>
        </div>
      </div>

      <!-- ⑤ Kết quả mong đợi -->
      <div class="sg-card sg-col-3">
        <div class="sg-card-head"><span class="sg-num">5</span>Kết quả mong đợi</div>
        <ul class="sg-list">
          <li>Giải thành thạo bài toán <strong>Độ trễ, Throughput, Subnetting CIDR, CRC, Dijkstra</strong>.</li>
          <li>Đọc hiểu gói tin thực tế trên <strong>Wireshark</strong> (HTTP, TCP, IP, ARP).</li>
          <li>Thiết kế &amp; phân tích được kiến trúc mạng doanh nghiệp cơ bản.</li>
        </ul>
      </div>

      <!-- ⑥ Phương pháp học + cầu nối OOP & Frontend -->
      <div class="sg-card sg-col-3">
        <div class="sg-card-head"><span class="sg-num">6</span>Cầu nối OOP &amp; Frontend</div>
        <ul class="sg-list">
          <li><strong>OOP C++:</strong> Mỗi Tầng = 1 <em>Class</em> cung cấp <em>Interface</em> (Service) cho tầng trên; Đóng gói = <em>Object Composition</em>.</li>
          <li><strong>Frontend:</strong> <code>fetch()</code> &rarr; DNS (UDP 53) &rarr; TCP Socket (80/443) &rarr; HTTP Request/Response.</li>
        </ul>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH01-01: BỐI CẢNH, MỤC TIÊU & TỔNG QUAN MẠNG MÁY TÍNH
  // --------------------------------------------------------------------------
  {
    id: "CH01-01",
    chapter: "ch1",
    chapterLabel: "Chương 1: Tổng quan MMT",
    title: "Bối cảnh, Mục tiêu & Tổng quan Mạng Máy Tính",
    subtitle: "3 thành phần cốt lõi, 6 Hình trạng mạng (Topology), Phân loại địa lý (LAN/MAN/WAN/GAN) & Dịch vụ mạng",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><circle cx='6' cy='6' r='3'/><circle cx='18' cy='6' r='3'/><circle cx='12' cy='18' r='3'/><path d='M8.5 7.5L10.8 15.2M15.5 7.5L13.2 15.2M9 6h6'/></svg>",
    keywords: ["mạng máy tính", "3 thành phần", "topology", "bus", "ring", "star", "mesh", "lan", "man", "wan", "gan"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① 3 Thành phần cốt lõi -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">1</span>3 Thành phần cốt lõi của Mạng máy tính</div>
        <div class="sg-flex-col" style="gap:6px;">
          <div class="sg-mini-card"><strong>1. Thiết bị đầu cuối &amp; Thiết bị mạng:</strong> End Systems/Hosts (PC, Server, Mobile) &amp; Packet Switches (Switch, Router).</div>
          <div class="sg-mini-card"><strong>2. Đường truyền vật lý (Links):</strong> Có dây (<em>UTP/STP, Đồng trục, Cáp quang</em>) &amp; Không dây (<em>WiFi, Vi ba, 3G/LTE, Vệ tinh</em>).</div>
          <div class="sg-mini-card"><strong>3. Kiến trúc mạng:</strong> Hình trạng (<em>Topology</em>) + Giao thức (<em>Protocol</em>: khuôn dạng, thứ tự bản tin &amp; hành động xử lý).</div>
        </div>
      </div>

      <!-- ② 6 Hình trạng mạng (Topology) vẽ SVG -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">2</span>6 Hình trạng mạng (Network Topologies)</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 600 175" width="100%" height="auto">
            <!-- 1. BUS -->
            <rect x="4" y="4" width="190" height="80" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
            <line x1="22" y1="38" x2="176" y2="38" stroke="#0B2C7A" stroke-width="3"/>
            <line x1="48" y1="38" x2="48" y2="22" stroke="#3B82F6" stroke-width="1.8"/><circle cx="48" cy="19" r="5" fill="#1D4ED8"/>
            <line x1="99" y1="38" x2="99" y2="54" stroke="#3B82F6" stroke-width="1.8"/><circle cx="99" cy="57" r="5" fill="#1D4ED8"/>
            <line x1="150" y1="38" x2="150" y2="22" stroke="#3B82F6" stroke-width="1.8"/><circle cx="150" cy="19" r="5" fill="#1D4ED8"/>
            <text x="99" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Bus (Đường trục)</text>

            <!-- 2. RING -->
            <rect x="204" y="4" width="190" height="80" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
            <circle cx="299" cy="36" r="21" fill="none" stroke="#1D4ED8" stroke-width="2"/>
            <circle cx="299" cy="15" r="5" fill="#10B981"/><circle cx="320" cy="36" r="5" fill="#10B981"/>
            <circle cx="299" cy="57" r="5" fill="#10B981"/><circle cx="278" cy="36" r="5" fill="#10B981"/>
            <text x="299" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Ring (Mạch vòng)</text>

            <!-- 3. STAR -->
            <rect x="404" y="4" width="190" height="80" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
            <line x1="499" y1="36" x2="472" y2="18" stroke="#3B82F6" stroke-width="1.8"/>
            <line x1="499" y1="36" x2="526" y2="18" stroke="#3B82F6" stroke-width="1.8"/>
            <line x1="499" y1="36" x2="472" y2="54" stroke="#3B82F6" stroke-width="1.8"/>
            <line x1="499" y1="36" x2="526" y2="54" stroke="#3B82F6" stroke-width="1.8"/>
            <circle cx="499" cy="36" r="7" fill="#F59E0B"/>
            <circle cx="472" cy="18" r="5" fill="#1D4ED8"/><circle cx="526" cy="18" r="5" fill="#1D4ED8"/>
            <circle cx="472" cy="54" r="5" fill="#1D4ED8"/><circle cx="526" cy="54" r="5" fill="#1D4ED8"/>
            <text x="499" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Star (Hình sao)</text>

            <!-- 4. EXTENDED STAR -->
            <rect x="4" y="90" width="190" height="80" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
            <line x1="99" y1="122" x2="55" y2="122" stroke="#0B2C7A" stroke-width="2"/>
            <line x1="99" y1="122" x2="143" y2="122" stroke="#0B2C7A" stroke-width="2"/>
            <line x1="55" y1="122" x2="36" y2="105" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="55" y1="122" x2="36" y2="139" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="143" y1="122" x2="162" y2="105" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="143" y1="122" x2="162" y2="139" stroke="#3B82F6" stroke-width="1.5"/>
            <circle cx="99" cy="122" r="6" fill="#EF4444"/>
            <circle cx="55" cy="122" r="5" fill="#F59E0B"/><circle cx="143" cy="122" r="5" fill="#F59E0B"/>
            <circle cx="36" cy="105" r="4" fill="#1D4ED8"/><circle cx="36" cy="139" r="4" fill="#1D4ED8"/>
            <circle cx="162" cy="105" r="4" fill="#1D4ED8"/><circle cx="162" cy="139" r="4" fill="#1D4ED8"/>
            <text x="99" y="162" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Extended Star (Sao mở rộng)</text>

            <!-- 5. HIERARCHY (TREE) -->
            <rect x="204" y="90" width="190" height="80" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
            <line x1="299" y1="104" x2="264" y2="124" stroke="#0B2C7A" stroke-width="1.8"/>
            <line x1="299" y1="104" x2="334" y2="124" stroke="#0B2C7A" stroke-width="1.8"/>
            <line x1="264" y1="124" x2="246" y2="144" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="264" y1="124" x2="282" y2="144" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="334" y1="124" x2="316" y2="144" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="334" y1="124" x2="352" y2="144" stroke="#3B82F6" stroke-width="1.5"/>
            <circle cx="299" cy="104" r="5.5" fill="#0B2C7A"/>
            <circle cx="264" cy="124" r="5" fill="#F59E0B"/><circle cx="334" cy="124" r="5" fill="#F59E0B"/>
            <circle cx="246" cy="144" r="4" fill="#1D4ED8"/><circle cx="282" cy="144" r="4" fill="#1D4ED8"/>
            <circle cx="316" cy="144" r="4" fill="#1D4ED8"/><circle cx="352" cy="144" r="4" fill="#1D4ED8"/>
            <text x="299" y="162" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Hierarchy (Phân cấp/Cây)</text>

            <!-- 6. MESH -->
            <rect x="404" y="90" width="190" height="80" rx="8" fill="#F8FAFC" stroke="#CBD5E1"/>
            <polygon points="499,102 532,122 520,146 478,146 466,122" fill="none" stroke="#1D4ED8" stroke-width="1.5"/>
            <line x1="499" y1="102" x2="520" y2="146" stroke="#93C5FD" stroke-width="1.3"/>
            <line x1="499" y1="102" x2="478" y2="146" stroke="#93C5FD" stroke-width="1.3"/>
            <line x1="532" y1="122" x2="466" y2="122" stroke="#93C5FD" stroke-width="1.3"/>
            <line x1="532" y1="122" x2="478" y2="146" stroke="#93C5FD" stroke-width="1.3"/>
            <line x1="466" y1="122" x2="520" y2="146" stroke="#93C5FD" stroke-width="1.3"/>
            <circle cx="499" cy="102" r="5" fill="#10B981"/><circle cx="532" cy="122" r="5" fill="#10B981"/>
            <circle cx="520" cy="146" r="5" fill="#10B981"/><circle cx="478" cy="146" r="5" fill="#10B981"/><circle cx="466" cy="122" r="5" fill="#10B981"/>
            <text x="499" y="162" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Mesh (Lưới – Chịu lỗi cao)</text>
          </svg>
        </div>
      </div>

      <!-- ③ Phân loại theo địa lý -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">3</span>Phân loại Mạng theo Phạm vi Địa lý</div>
        <table class="sg-table">
          <thead>
            <tr><th>Loại</th><th>Tên đầy đủ</th><th>Phạm vi</th><th>Đặc điểm &amp; Ví dụ</th></tr>
          </thead>
          <tbody>
            <tr><td><span class="sg-pill sg-pill-blue">LAN</span></td><td>Local Area Network</td><td>&lt; 1 km (phòng lab, tòa nhà)</td><td>Tốc độ cao (100 Mbps–10 Gbps), Ethernet/WiFi.</td></tr>
            <tr><td><span class="sg-pill sg-pill-green">MAN</span></td><td>Metropolitan Area Network</td><td>Thành phố (vài chục km)</td><td>Kết nối nhiều LAN, mạng cáp quang đô thị.</td></tr>
            <tr><td><span class="sg-pill sg-pill-amber">WAN</span></td><td>Wide Area Network</td><td>Quốc gia / Liên lục địa</td><td>Kết nối các LAN/MAN qua Router &amp; đường thuê riêng.</td></tr>
            <tr><td><span class="sg-pill sg-pill-purple">GAN</span></td><td>Global Area Network</td><td>Toàn cầu</td><td>Mạng của các mạng &rarr; <strong>Internet</strong> (vệ tinh, cáp biển).</td></tr>
          </tbody>
        </table>
      </div>

      <!-- ④ Dịch vụ mạng -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">4</span>Các Dịch vụ Mạng phổ biến</div>
        <ul class="sg-list">
          <li><strong>Chia sẻ tài nguyên:</strong> File Server, máy in mạng, cơ sở dữ liệu dùng chung.</li>
          <li><strong>Truyền thông &amp; Web:</strong> HTTP/HTTPS, Email (SMTP/IMAP), VoIP, Video Streaming.</li>
          <li><strong>Hạ tầng định danh:</strong> DNS (phân giải tên miền), DHCP (cấp IP tự động).</li>
        </ul>
        <div class="sg-tip" style="margin-top:6px;">📌 <strong>Ghi nhớ:</strong> <em>Star</em> phổ biến nhất trong LAN (dễ quản trị); <em>Mesh</em> dùng ở lõi mạng (tăng độ tin cậy).</div>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH01-02: INTERNET LÀ GÌ? & BIÊN MẠNG (NETWORK EDGE)
  // --------------------------------------------------------------------------
  {
    id: "CH01-02",
    chapter: "ch1",
    chapterLabel: "Chương 1: Tổng quan MMT",
    title: "Internet là gì? & Biên mạng (Network Edge)",
    subtitle: "Góc nhìn \"Nuts & Bolts\" vs \"Services\", chuẩn RFC/IETF và các công nghệ Mạng truy cập (Access Networks)",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='2' y='4' width='8' height='6' rx='1'/><rect x='14' y='14' width='8' height='6' rx='1'/><path d='M10 7h4v10h0'/></svg>",
    keywords: ["internet", "nuts and bolts", "services", "ietf", "rfc", "network edge", "dsl", "cable", "hfc", "ftth", "ethernet", "wifi", "lte"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① 2 Góc nhìn Internet -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">1</span>Internet dưới 2 góc nhìn</div>
        <div class="sg-flex-col" style="gap:6px;">
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-blue">"Nuts &amp; Bolts" (Cấu thành)</span>
            <div style="font-size:11.5px;margin-top:4px;">Hàng tỷ thiết bị (<strong>Hosts/End Systems</strong>) nối qua <strong>Communication Links</strong> &amp; <strong>Packet Switches</strong> (Router/Switch), vận hành bởi các <strong>ISP</strong> theo giao thức TCP/IP.</div>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-green">"Services" (Dịch vụ hạ tầng)</span>
            <div style="font-size:11.5px;margin-top:4px;">Cung cấp <strong>API lập trình (Socket)</strong> cho ứng dụng phân tán (Web, Game, VoIP) truyền dữ liệu như dịch vụ bưu chính.</div>
          </div>
        </div>
        <div class="sg-tip" style="margin-top:6px;">📜 <strong>Chuẩn Internet:</strong> Ban hành bởi <strong>IETF</strong> qua các tài liệu <strong>RFC</strong> (Request for Comments).</div>
      </div>

      <!-- ② Sơ đồ SVG Biên mạng & Mạng truy cập -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">2</span>Sơ đồ Biên mạng (Network Edge) &amp; Access Networks</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 580 185" width="100%" height="auto">
            <!-- Core cloud -->
            <ellipse cx="495" cy="92" rx="76" ry="62" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="2" stroke-dasharray="5,3"/>
            <text x="495" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2C7A">Network Core</text>
            <text x="495" y="100" text-anchor="middle" font-size="10" fill="#1D4ED8">ISP / Edge Router</text>

            <!-- Row 1: DSL -->
            <rect x="8" y="8" width="90" height="32" rx="6" fill="#DBEAFE" stroke="#1D4ED8"/>
            <text x="53" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">PC + Phone</text>
            <line x1="98" y1="24" x2="132" y2="24" stroke="#1D4ED8" stroke-width="1.8"/>
            <rect x="132" y="10" width="68" height="28" rx="5" fill="#FEF3C7" stroke="#F59E0B"/>
            <text x="166" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="#92400E">Splitter</text>
            <line x1="200" y1="24" x2="246" y2="24" stroke="#1D4ED8" stroke-width="1.8"/>
            <rect x="246" y="10" width="96" height="28" rx="5" fill="#0B2C7A"/>
            <text x="294" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">DSLAM (CO)</text>
            <line x1="342" y1="24" x2="430" y2="62" stroke="#1D4ED8" stroke-width="1.8"/>
            <text x="382" y="28" font-size="9.5" fill="#475569">DSL (dây ĐT)</text>

            <!-- Row 2: Cable HFC -->
            <rect x="8" y="54" width="90" height="32" rx="6" fill="#DBEAFE" stroke="#1D4ED8"/>
            <text x="53" y="74" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Home + TV</text>
            <line x1="98" y1="70" x2="132" y2="70" stroke="#F59E0B" stroke-width="2"/>
            <rect x="132" y="56" width="84" height="28" rx="5" fill="#FEF3C7" stroke="#F59E0B"/>
            <text x="174" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#92400E">HFC Shared</text>
            <line x1="216" y1="70" x2="246" y2="70" stroke="#F59E0B" stroke-width="2"/>
            <rect x="246" y="56" width="96" height="28" rx="5" fill="#1D4ED8"/>
            <text x="294" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">CMTS (Headend)</text>
            <line x1="342" y1="70" x2="420" y2="82" stroke="#1D4ED8" stroke-width="1.8"/>

            <!-- Row 3: FTTH -->
            <rect x="8" y="100" width="90" height="32" rx="6" fill="#D1FAE5" stroke="#10B981"/>
            <text x="53" y="120" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">ONT (Nhà)</text>
            <line x1="98" y1="116" x2="132" y2="116" stroke="#10B981" stroke-width="2.2"/>
            <rect x="132" y="102" width="84" height="28" rx="5" fill="#ECFDF5" stroke="#10B981"/>
            <text x="174" y="120" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Opt. Splitter</text>
            <line x1="216" y1="116" x2="246" y2="116" stroke="#10B981" stroke-width="2.2"/>
            <rect x="246" y="102" width="96" height="28" rx="5" fill="#047857"/>
            <text x="294" y="120" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">OLT (Quang)</text>
            <line x1="342" y1="116" x2="420" y2="104" stroke="#10B981" stroke-width="2"/>

            <!-- Row 4: Enterprise & Wireless -->
            <rect x="8" y="146" width="140" height="32" rx="6" fill="#EDE9FE" stroke="#7C3AED"/>
            <text x="78" y="166" text-anchor="middle" font-size="10" font-weight="700" fill="#5B21B6">Ethernet / WiFi 802.11</text>
            <line x1="148" y1="162" x2="184" y2="162" stroke="#7C3AED" stroke-width="1.8"/>
            <rect x="184" y="148" width="158" height="28" rx="5" fill="#6D28D9"/>
            <text x="263" y="166" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">Switch / AP / Base Station</text>
            <line x1="342" y1="162" x2="432" y2="124" stroke="#7C3AED" stroke-width="1.8"/>
          </svg>
        </div>
      </div>

      <!-- ③ Bảng so sánh công nghệ Access Networks -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">3</span>So sánh các công nghệ Mạng truy cập (Access Networks)</div>
        <table class="sg-table">
          <thead>
            <tr><th>Công nghệ</th><th>Môi trường &amp; Thiết bị chính</th><th>Chia sẻ / Dành riêng</th><th>Tốc độ tiêu biểu</th><th>Phạm vi dùng</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>DSL</strong></td><td>Cáp điện thoại đồng &bull; <code>Splitter</code> &rarr; <code>DSLAM</code></td><td>Đường riêng tới tổng đài (CO)</td><td>Down &lt; 24 Mbps, Up &lt; 2.5 Mbps</td><td>Gia đình (bất đối xứng)</td></tr>
            <tr><td><strong>Cable (HFC)</strong></td><td>Cáp quang + đồng trục &bull; <code>Cable Modem</code> &rarr; <code>CMTS</code></td><td><strong>Dùng chung (Shared)</strong> giữa các hộ</td><td>Down 40–100+ Mbps</td><td>Gia đình / Truyền hình cáp</td></tr>
            <tr><td><strong>FTTH</strong></td><td>Cáp quang tận nhà &bull; <code>ONT</code> &rarr; <code>Optical Splitter</code> &rarr; <code>OLT</code></td><td>Cáp quang tốc độ cực cao</td><td>100 Mbps – 10 Gbps</td><td>Gia đình &amp; Doanh nghiệp</td></tr>
            <tr><td><strong>Ethernet</strong></td><td>Cáp xoắn đôi UTP / Quang &bull; <code>Ethernet Switch</code></td><td>Chuyển mạch riêng từng cổng</td><td>100 Mbps, 1 Gbps, 10 Gbps</td><td>Trường học, Doanh nghiệp</td></tr>
            <tr><td><strong>WiFi (802.11)</strong></td><td>Sóng vô tuyến 2.4/5 GHz &bull; <code>Access Point (AP)</code></td><td>Môi trường không dây dùng chung</td><td>11 Mbps – 1+ Gbps</td><td>Nội bộ (vài chục mét)</td></tr>
            <tr><td><strong>3G / 4G LTE</strong></td><td>Mạng di động tế bào &bull; <code>Base Station</code></td><td>Chia sẻ theo tế bào (Cell)</td><td>Vài chục – hàng trăm Mbps</td><td>Diện rộng (vài chục km)</td></tr>
          </tbody>
        </table>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH01-03: LÕI MẠNG – CHUYỂN MẠCH GÓI VS CHUYỂN MẠCH KÊNH
  // --------------------------------------------------------------------------
  {
    id: "CH01-03",
    chapter: "ch1",
    chapterLabel: "Chương 1: Tổng quan MMT",
    title: "Lõi mạng (Network Core): Chuyển mạch Gói vs Chuyển mạch Kênh",
    subtitle: "Nguyên lý Store-and-Forward, Hàng đợi & Mất gói, Ghép kênh FDM vs TDM & Cấu trúc phân cấp ISP",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='3' y='3' width='7' height='7' rx='1.5'/><rect x='14' y='14' width='7' height='7' rx='1.5'/><path d='M10 6.5h4.5a2 2 0 0 1 2 2V14M6.5 10v4.5a2 2 0 0 0 2 2H14'/></svg>",
    keywords: ["lõi mạng", "network core", "packet switching", "circuit switching", "store-and-forward", "fdm", "tdm", "isp", "ixp", "queue"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Chuyển mạch gói & Store-and-Forward -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">1</span>Chuyển mạch gói (Packet Switching) – Internet sử dụng</div>
        <ul class="sg-list">
          <li><strong>Chia nhỏ:</strong> Dữ liệu cắt thành các gói (<em>Packets</em>) dài <code>L</code> bits, chia sẻ động toàn bộ băng thông <code>R</code>.</li>
          <li><strong>Store-and-Forward:</strong> Router phải <strong>nhận trọn vẹn toàn bộ gói</strong> trước khi phát bit đầu tiên ra liên kết kế tiếp.</li>
          <li><strong>Hàng đợi &amp; Mất gói:</strong> Với gói trung bình <code>L</code> bit và tốc độ đến <code>a</code> gói/s, tải đến là <code>La</code> bit/s. Nếu <code>La &gt; R</code>, hàng đợi tăng; bộ đệm đầy có thể gây <strong>Packet Loss</strong>.</li>
        </ul>
        <div class="sg-formula" style="margin-top:6px;">
          Truyền 1 gói qua <strong>N</strong> liên kết tốc độ R (bỏ qua d_prop): &nbsp;<strong>d<sub>e2e</sub> = N &times; (L / R)</strong>
        </div>
      </div>

      <!-- ② Chuyển mạch kênh: FDM vs TDM (SVG) -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">2</span>Chuyển mạch kênh (Circuit Switching): FDM vs TDM</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 500 132" width="100%" height="auto">
            <!-- FDM -->
            <text x="120" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">FDM (Chia theo Tần số)</text>
            <rect x="20" y="22" width="200" height="20" rx="3" fill="#3B82F6"/><text x="120" y="36" text-anchor="middle" font-size="9.5" fill="#fff" font-weight="700">Kênh 1 (f1) – Dành riêng</text>
            <rect x="20" y="45" width="200" height="20" rx="3" fill="#10B981"/><text x="120" y="59" text-anchor="middle" font-size="9.5" fill="#fff" font-weight="700">Kênh 2 (f2) – Dành riêng</text>
            <rect x="20" y="68" width="200" height="20" rx="3" fill="#F59E0B"/><text x="120" y="82" text-anchor="middle" font-size="9.5" fill="#fff" font-weight="700">Kênh 3 (f3) – Dành riêng</text>
            <rect x="20" y="91" width="200" height="20" rx="3" fill="#EF4444"/><text x="120" y="105" text-anchor="middle" font-size="9.5" fill="#fff" font-weight="700">Kênh 4 (f4) – Dành riêng</text>
            <text x="120" y="126" text-anchor="middle" font-size="9.5" fill="#475569">Trục ngang: Thời gian →</text>

            <!-- TDM -->
            <text x="375" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">TDM (Chia theo Khe thời gian)</text>
            <!-- Frame 1 -->
            <rect x="265" y="22" width="26" height="89" rx="3" fill="#3B82F6"/><text x="278" y="70" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">1</text>
            <rect x="293" y="22" width="26" height="89" rx="3" fill="#10B981"/><text x="306" y="70" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">2</text>
            <rect x="321" y="22" width="26" height="89" rx="3" fill="#F59E0B"/><text x="334" y="70" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">3</text>
            <rect x="349" y="22" width="26" height="89" rx="3" fill="#EF4444"/><text x="362" y="70" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">4</text>
            <!-- Frame 2 -->
            <rect x="381" y="22" width="26" height="89" rx="3" fill="#3B82F6"/><text x="394" y="70" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">1</text>
            <rect x="409" y="22" width="26" height="89" rx="3" fill="#10B981"/><text x="422" y="70" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">2</text>
            <rect x="437" y="22" width="26" height="89" rx="3" fill="#F59E0B"/><text x="450" y="70" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">3</text>
            <rect x="465" y="22" width="26" height="89" rx="3" fill="#EF4444"/><text x="478" y="70" text-anchor="middle" font-size="10" fill="#fff" font-weight="700">4</text>
            <text x="378" y="126" text-anchor="middle" font-size="9.5" fill="#475569">Mỗi người dùng chiếm toàn bộ băng thông trong khe t</text>
          </svg>
        </div>
      </div>

      <!-- ③ So sánh Chuyển mạch gói vs Kênh -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">3</span>So sánh Chuyển mạch Gói vs Chuyển mạch Kênh</div>
        <table class="sg-table">
          <thead>
            <tr><th>Tiêu chí</th><th>Chuyển mạch Gói (Packet)</th><th>Chuyển mạch Kênh (Circuit)</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Tài nguyên</strong></td><td>Chia sẻ linh hoạt theo nhu cầu</td><td><strong>Dành riêng</strong> suốt phiên gọi</td></tr>
            <tr><td><strong>Số user hỗ trợ</strong></td><td>Rất nhiều (VD: 1 Mbps &rarr; 35+ user bùng nổ)</td><td>Cố định (VD: 1 Mbps / 100 kbps = 10 user)</td></tr>
            <tr><td><strong>Độ trễ &amp; Mất gói</strong></td><td>Có thể bị <em>d<sub>queue</sub></em> và <em>Packet Loss</em></td><td>Tài nguyên dành riêng nên tải ít biến động; lỗi liên kết vẫn có thể làm gián đoạn</td></tr>
            <tr><td><strong>Ứng dụng</strong></td><td>Internet (Web, Email, Streaming)</td><td>Mạng điện thoại truyền thống (PSTN)</td></tr>
          </tbody>
        </table>
      </div>

      <!-- ④ Cấu trúc phân cấp Internet (ISP / IXP / Content Provider) -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">4</span>Cấu trúc "Mạng của các mạng" (ISP &amp; IXP)</div>
        <ul class="sg-list">
          <li><strong>Tier-1 ISP:</strong> Nhà mạng xương sống toàn cầu (peering trực tiếp với nhau).</li>
          <li><strong>IXP (Internet Exchange Point):</strong> Điểm trung chuyển cho nhiều ISP đấu nối ngang hàng.</li>
          <li><strong>Regional / Access ISP:</strong> ISP khu vực &amp; nội địa kết nối trực tiếp hộ gia đình/doanh nghiệp.</li>
          <li><strong>Content Provider Network:</strong> Mạng riêng của Google, Meta, Akamai đưa dữ liệu tới sát người dùng.</li>
        </ul>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH01-04: HIỆU NĂNG MẠNG – 4 LOẠI ĐỘ TRỄ, TRAFFIC INTENSITY & THÔNG LƯỢNG
  // --------------------------------------------------------------------------
  {
    id: "CH01-04",
    chapter: "ch1",
    chapterLabel: "Chương 1: Tổng quan MMT",
    title: "Hiệu năng mạng: 4 Loại Độ trễ, Traffic Intensity & Thông lượng",
    subtitle: "Công thức vàng d_nodal, cường độ lưu lượng ρ = La/R, thông lượng cổ chai & ví dụ đoàn xe",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><circle cx='12' cy='12' r='9'/><path d='M12 7v5l3 3'/></svg>",
    keywords: ["độ trễ", "delay", "d_proc", "d_queue", "d_trans", "d_prop", "traffic intensity", "throughput", "thông lượng", "bottleneck"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① 4 Thành phần độ trễ tại nút -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">1</span>4 Thành phần Độ trễ tại 1 nút (Nodal Delay)</div>
        <div class="sg-formula" style="margin-bottom:8px;">
          <strong>d<sub>nodal</sub> = d<sub>proc</sub> + d<sub>queue</sub> + d<sub>trans</sub> + d<sub>prop</sub></strong>
        </div>
        <div class="sg-grid-2" style="gap:6px;">
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-blue">1. d_proc (Xử lý)</span>
            <div style="font-size:11px;margin-top:3px;">Kiểm tra lỗi bit, tra bảng định tuyến chọn cổng ra (&lt; vài &mu;s).</div>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-red">2. d_queue (Hàng đợi)</span>
            <div style="font-size:11px;margin-top:3px;">Chờ trong bộ đệm tới lượt phát. Phụ thuộc mức độ tắc nghẽn.</div>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-amber">3. d_trans = L / R</span>
            <div style="font-size:11px;margin-top:3px;">Thời gian đẩy hết <strong>L</strong> (bits) lên dây tốc độ <strong>R</strong> (bps).</div>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-green">4. d_prop = d / s</span>
            <div style="font-size:11px;margin-top:3px;">Thời gian 1 bit chạy hết chiều dài <strong>d</strong> (m) với tốc độ <strong>s</strong> (&approx;2&ndash;3&times;10<sup>8</sup> m/s).</div>
          </div>
        </div>
      </div>

      <!-- ② Cường độ lưu lượng Traffic Intensity -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">2</span>Cường độ lưu lượng (Traffic Intensity)</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 360 112" width="100%" height="auto">
            <!-- Axes -->
            <line x1="42" y1="92" x2="340" y2="92" stroke="#0B2C7A" stroke-width="1.8"/>
            <line x1="42" y1="92" x2="42" y2="12" stroke="#0B2C7A" stroke-width="1.8"/>
            <!-- Asymptote at La/R = 1 -->
            <line x1="250" y1="92" x2="250" y2="14" stroke="#EF4444" stroke-width="1.5" stroke-dasharray="4,3"/>
            <text x="250" y="106" text-anchor="middle" font-size="10" font-weight="700" fill="#EF4444">La/R = 1</text>
            <text x="315" y="106" text-anchor="middle" font-size="9.5" fill="#475569">La/R</text>
            <text x="22" y="20" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">d_q</text>
            <!-- Curve -->
            <path d="M 44 90 Q 170 89, 212 72 T 246 16" fill="none" stroke="#1D4ED8" stroke-width="2.6"/>
            <text x="115" y="76" font-size="9.5" fill="#10B981" font-weight="700">La/R → 0: trễ nhỏ</text>
            <rect x="256" y="24" width="96" height="44" rx="5" fill="#FEF2F2" stroke="#FCA5A5"/>
            <text x="304" y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B91C1C">La/R &gt; 1</text>
            <text x="304" y="58" text-anchor="middle" font-size="9" fill="#991B1B">Tràn queue → Mất gói</text>
          </svg>
        </div>
        <div class="sg-tip" style="margin-top:4px;">📏 Đặt <strong>ρ = L &middot; a / R</strong> (<em>L</em>: bit/gói, <em>a</em>: gói/s, <em>R</em>: bit/s). Điều kiện ổn định cơ bản: <strong>ρ &lt; 1</strong>; tại ρ ≥ 1, tải đến bằng hoặc vượt năng lực phục vụ.</div>
      </div>

      <!-- ③ Độ trễ đầu cuối & Thông lượng -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">3</span>Độ trễ đầu cuối &amp; Thông lượng cổ chai (Throughput)</div>
        <div class="sg-grid-2" style="gap:8px;">
          <div class="sg-formula">
            <div style="font-size:10.5px;color:#475569;">Qua N liên kết đồng nhất (d<sub>queue</sub> = 0):</div>
            <strong>d<sub>e2e</sub> = N &times; (d<sub>proc</sub> + d<sub>trans</sub> + d<sub>prop</sub>)</strong>
          </div>
          <div class="sg-formula">
            <div style="font-size:10.5px;color:#475569;">Thông lượng quyết định bởi Bottleneck:</div>
            <strong>Throughput = min { R<sub>1</sub>, R<sub>2</sub>, ..., R<sub>N</sub> }</strong>
          </div>
        </div>
        <div class="sg-svg-wrap" style="margin-top:6px;">
          <svg viewBox="0 0 540 54" width="100%" height="auto">
            <rect x="4" y="12" width="70" height="30" rx="6" fill="#0B2C7A"/><text x="39" y="31" text-anchor="middle" font-size="10.5" fill="#fff" font-weight="700">Server</text>
            <line x1="74" y1="27" x2="188" y2="27" stroke="#10B981" stroke-width="5"/>
            <text x="131" y="18" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">R1 = 2 Mbps</text>
            <circle cx="204" cy="27" r="14" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.8"/><text x="204" y="31" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">R</text>
            <line x1="218" y1="27" x2="342" y2="27" stroke="#EF4444" stroke-width="2.5"/>
            <text x="280" y="18" text-anchor="middle" font-size="10" font-weight="700" fill="#B91C1C">R2 = 500 kbps (Cổ chai!)</text>
            <circle cx="358" cy="27" r="14" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.8"/><text x="358" y="31" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">R</text>
            <line x1="372" y1="27" x2="466" y2="27" stroke="#3B82F6" stroke-width="4"/>
            <text x="419" y="18" text-anchor="middle" font-size="10" font-weight="700" fill="#1D4ED8">R3 = 1 Mbps</text>
            <rect x="466" y="12" width="70" height="30" rx="6" fill="#0B2C7A"/><text x="501" y="31" text-anchor="middle" font-size="10.5" fill="#fff" font-weight="700">Client</text>
          </svg>
        </div>
      </div>

      <!-- ④ Ví dụ trực quan Đoàn xe trạm thu phí -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">4</span>Ví dụ trực quan: Đoàn xe qua trạm thu phí</div>
        <ul class="sg-list">
          <li><strong>Đoàn 10 xe</strong> (= 1 gói tin <code>L</code>) chạy <strong>100 km</strong> (= <code>d</code>) với vận tốc <strong>100 km/h</strong> (= <code>s</code>).</li>
          <li>Trạm thu phí phục vụ <strong>12 giây/xe</strong> &rarr; đẩy hết 10 xe qua trạm mất <code>120s = 2 phút</code> (= <strong>d<sub>trans</sub></strong>).</li>
          <li>Xe chạy hết 100 km tới trạm kế tiếp mất <code>1 giờ = 60 phút</code> (= <strong>d<sub>prop</sub></strong>).</li>
          <li>Tổng thời gian cả đoàn tới trước trạm 2: <strong>60 + 2 = 62 phút</strong>!</li>
        </ul>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH01-05: KIẾN TRÚC PHÂN TẦNG – OSI 7 TẦNG VS TCP/IP 5 TẦNG & PDU
  // --------------------------------------------------------------------------
  {
    id: "CH01-05",
    chapter: "ch1",
    chapterLabel: "Chương 1: Tổng quan MMT",
    title: "Kiến trúc Phân tầng: Mô hình OSI 7 tầng vs TCP/IP 5 tầng & PDU",
    subtitle: "Nguyên lý mô-đun hóa, đối chiếu chức năng từng tầng và chuỗi Đơn vị dữ liệu (PDU)",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M12 2L2 7l10 5 10-5-10-5z'/><path d='M2 12l10 5 10-5'/><path d='M2 17l10 5 10-5'/></svg>",
    keywords: ["osi", "tcp/ip", "phân tầng", "pdu", "message", "segment", "datagram", "frame", "bit", "7 tầng", "5 tầng"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Bảng đối chiếu OSI vs TCP/IP & PDU -->
      <div class="sg-card sg-col-8">
        <div class="sg-card-head"><span class="sg-num">1</span>Đối chiếu Mô hình OSI (7 tầng) &amp; TCP/IP (5 tầng)</div>
        <table class="sg-table">
          <thead>
            <tr><th>OSI (7 tầng)</th><th>TCP/IP (5 tầng)</th><th>PDU</th><th>Giao thức / Thiết bị</th><th>Chức năng cốt lõi</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>7. Application<br/>6. Presentation<br/>5. Session</td>
              <td><strong>5. Application</strong></td>
              <td><span class="sg-pill sg-pill-blue">Message</span></td>
              <td>HTTP, FTP, SMTP, DNS</td>
              <td>Hỗ trợ ứng dụng mạng; OSI tách riêng định dạng/mã hóa (L6) &amp; phiên (L5).</td>
            </tr>
            <tr>
              <td>4. Transport</td>
              <td><strong>4. Transport</strong></td>
              <td><span class="sg-pill sg-pill-purple">Segment</span></td>
              <td>TCP, UDP (Port 16b)</td>
              <td>Truyền dữ liệu <strong>Process-to-Process</strong> (giữa các tiến trình).</td>
            </tr>
            <tr>
              <td>3. Network</td>
              <td><strong>3. Network</strong></td>
              <td><span class="sg-pill sg-pill-amber">Datagram</span></td>
              <td>IP, ICMP, <strong>Router</strong></td>
              <td>Định tuyến &amp; chuyển tiếp <strong>Host-to-Host</strong> theo địa chỉ IP.</td>
            </tr>
            <tr>
              <td>2. Data Link</td>
              <td><strong>2. Link</strong></td>
              <td><span class="sg-pill sg-pill-green">Frame</span></td>
              <td>Ethernet, WiFi, <strong>Switch</strong></td>
              <td>Truyền khung giữa <strong>2 nút liền kề (Hop-to-Hop)</strong> theo MAC.</td>
            </tr>
            <tr>
              <td>1. Physical</td>
              <td><strong>1. Physical</strong></td>
              <td><span class="sg-pill sg-pill-red">Bit</span></td>
              <td>Cáp, Sóng, <strong>Hub</strong></td>
              <td>Truyền dòng bit 0/1 (tín hiệu điện, quang, radio) trên dây.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- ② Tại sao phải phân tầng? & Mẹo nhớ PDU -->
      <div class="sg-card sg-col-4">
        <div class="sg-card-head"><span class="sg-num">2</span>Lợi ích phân tầng &amp; Chuỗi PDU</div>
        <ul class="sg-list">
          <li><strong>Mô-đun hóa:</strong> Chia hệ thống phức tạp thành các tầng độc lập, dễ bảo trì &amp; nâng cấp.</li>
          <li><strong>Trừu tượng hóa:</strong> Tầng dưới cung cấp <em>Service</em> cho tầng trên, giấu chi tiết cài đặt.</li>
          <li><strong>Gộp trong TCP/IP:</strong> Chức năng Presentation &amp; Session được chuyển cho lập trình viên ứng dụng tự xử lý nếu cần.</li>
        </ul>
        <div class="sg-mini-card" style="margin-top:8px;background:#EFF6FF;border-color:#93C5FD;">
          <div style="font-size:11px;font-weight:700;color:#0B2C7A;margin-bottom:4px;">📌 Thứ tự PDU từ trên xuống (Bắt buộc thuộc!):</div>
          <div style="font-size:11.5px;font-weight:700;color:#1D4ED8;text-align:center;">Message &rarr; Segment &rarr; Datagram &rarr; Frame &rarr; Bit</div>
        </div>
      </div>

      <!-- ③ Phạm vi hoạt động của thiết bị mạng -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">3</span>Phạm vi tầng xử lý của từng thiết bị mạng (Câu hỏi thi kinh điển)</div>
        <div class="sg-grid-4" style="gap:8px;">
          <div class="sg-mini-card"><span class="sg-pill sg-pill-blue">Host (Client/Server)</span><div style="font-size:11.5px;margin-top:4px;">Đủ <strong>5 tầng</strong> (App &rarr; Phys). Chạy ứng dụng &amp; TCP/UDP.</div></div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-amber">Router (L3)</span><div style="font-size:11.5px;margin-top:4px;">Đến <strong>Tầng 3 (Network)</strong>. Đọc IP đích, tra bảng định tuyến.</div></div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-green">Switch / Bridge (L2)</span><div style="font-size:11.5px;margin-top:4px;">Đến <strong>Tầng 2 (Link)</strong>. Đọc &amp; học địa chỉ MAC trong Frame.</div></div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-red">Hub / Repeater (L1)</span><div style="font-size:11.5px;margin-top:4px;">Chỉ <strong>Tầng 1 (Physical)</strong>. Khuếch đại &amp; phát lại tín hiệu bit.</div></div>
        </div>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH01-06: ĐÓNG GÓI DỮ LIỆU (ENCAPSULATION) & LỊCH SỬ INTERNET
  // --------------------------------------------------------------------------
  {
    id: "CH01-06",
    chapter: "ch1",
    chapterLabel: "Chương 1: Tổng quan MMT",
    title: "Đóng gói dữ liệu (Encapsulation) & Lịch sử phát triển Internet",
    subtitle: "Đường đi của gói tin qua Host gửi -> Switch L2 -> Router L3 -> Host đích và dòng thời gian 1961–nay",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M21 8l-9-5-9 5v8l9 5 9-5V8z'/><path d='M3 8l9 5 9-5M12 13v9'/></svg>",
    keywords: ["encapsulation", "đóng gói", "decapsulation", "switch", "router", "arpanet", "lịch sử internet", "1961"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Sơ đồ SVG Đóng gói qua Host -> Switch -> Router -> Host -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">1</span>Quá trình Đóng gói (Encapsulation) &amp; Mở gói qua các Thiết bị mạng</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 840 195" width="100%" height="auto">
            <defs>
              <marker id="arr-e1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M0,1 L8,5 L0,9 z" fill="#EF4444"/>
              </marker>
            </defs>
            <!-- Host Nguồn (5 layers) -->
            <text x="90" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2C7A">Host Nguồn (5 tầng)</text>
            <rect x="20" y="24" width="140" height="24" rx="4" fill="#EFF6FF" stroke="#1D4ED8"/><text x="90" y="40" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Application [M]</text>
            <rect x="20" y="52" width="140" height="24" rx="4" fill="#DBEAFE" stroke="#1D4ED8"/><text x="90" y="68" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Transport [Ht | M]</text>
            <rect x="20" y="80" width="140" height="24" rx="4" fill="#FEF3C7" stroke="#F59E0B"/><text x="90" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400E">Network [Hn|Ht|M]</text>
            <rect x="20" y="108" width="140" height="24" rx="4" fill="#D1FAE5" stroke="#10B981"/><text x="90" y="124" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">Link [Hl|Hn|Ht|M]</text>
            <rect x="20" y="136" width="140" height="24" rx="4" fill="#FEE2E2" stroke="#EF4444"/><text x="90" y="152" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991B1B">Physical (Bits)</text>

            <!-- Switch L2 (2 layers) -->
            <text x="300" y="96" text-anchor="middle" font-size="12" font-weight="700" fill="#047857">Switch (Tầng 2)</text>
            <rect x="235" y="108" width="130" height="24" rx="4" fill="#D1FAE5" stroke="#10B981"/><text x="300" y="124" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">Link (Đọc MAC)</text>
            <rect x="235" y="136" width="130" height="24" rx="4" fill="#FEE2E2" stroke="#EF4444"/><text x="300" y="152" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991B1B">Physical</text>

            <!-- Router L3 (3 layers) -->
            <text x="520" y="68" text-anchor="middle" font-size="12" font-weight="700" fill="#B45309">Router (Tầng 3)</text>
            <rect x="450" y="80" width="140" height="24" rx="4" fill="#FEF3C7" stroke="#F59E0B"/><text x="520" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400E">Network (Đọc IP)</text>
            <rect x="450" y="108" width="140" height="24" rx="4" fill="#D1FAE5" stroke="#10B981"/><text x="520" y="124" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">Link (Đổi MAC mới)</text>
            <rect x="450" y="136" width="140" height="24" rx="4" fill="#FEE2E2" stroke="#EF4444"/><text x="520" y="152" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991B1B">Physical</text>

            <!-- Host Đích (5 layers) -->
            <text x="745" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2C7A">Host Đích (5 tầng)</text>
            <rect x="675" y="24" width="140" height="24" rx="4" fill="#EFF6FF" stroke="#1D4ED8"/><text x="745" y="40" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Application [M]</text>
            <rect x="675" y="52" width="140" height="24" rx="4" fill="#DBEAFE" stroke="#1D4ED8"/><text x="745" y="68" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Transport (Gỡ Ht)</text>
            <rect x="675" y="80" width="140" height="24" rx="4" fill="#FEF3C7" stroke="#F59E0B"/><text x="745" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400E">Network (Gỡ Hn)</text>
            <rect x="675" y="108" width="140" height="24" rx="4" fill="#D1FAE5" stroke="#10B981"/><text x="745" y="124" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">Link (Gỡ Hl)</text>
            <rect x="675" y="136" width="140" height="24" rx="4" fill="#FEE2E2" stroke="#EF4444"/><text x="745" y="152" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991B1B">Physical (Bits)</text>

            <!-- Path arrows -->
            <path d="M 90 160 L 90 178 L 280 178 L 280 162" fill="none" stroke="#EF4444" stroke-width="2" marker-end="url(#arr-e1)"/>
            <path d="M 320 160 L 320 178 L 500 178 L 500 162" fill="none" stroke="#EF4444" stroke-width="2" marker-end="url(#arr-e1)"/>
            <path d="M 540 160 L 540 178 L 745 178 L 745 162" fill="none" stroke="#EF4444" stroke-width="2" marker-end="url(#arr-e1)"/>
            <text x="185" y="191" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">Frame 1</text>
            <text x="410" y="191" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">Frame 1 (giữ MAC)</text>
            <text x="642" y="191" text-anchor="middle" font-size="10" font-weight="700" fill="#475569">Frame 2 (MAC mới, IP giữ nguyên)</text>
          </svg>
        </div>
      </div>

      <!-- ② Quy tắc Đóng gói / Mở gói -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">2</span>Quy tắc vàng về Đóng gói (Encapsulation)</div>
        <ul class="sg-list">
          <li>Mỗi tầng phía gửi gắn thêm <strong>Header</strong> (<code>Ht, Hn, Hl</code>) chứa thông tin điều khiển của tầng đó.</li>
          <li><strong>Switch</strong> chỉ bóc tới L2 (xem MAC) rồi chuyển tiếp Frame.</li>
          <li><strong>Router</strong> bóc tới L3 (xem IP), định tuyến, rồi đóng lại L2 với <strong>MAC chặng mới</strong>.</li>
          <li><strong>Host đích</strong> bóc ngược từng Header (<em>Decapsulation</em>) để khôi phục <code>Message</code>.</li>
        </ul>
      </div>

      <!-- ③ Lịch sử phát triển Internet -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">3</span>Lịch sử Internet (mốc đọc thêm)</div>
        <div class="sg-timeline">
          <div class="sg-step"><strong>1961–1972</strong><span>Lý thuyết chuyển mạch gói &amp; ARPANET (1969)</span></div>
          <div class="sg-step"><strong>1972–1980</strong><span>TCP/IP (Cerf &amp; Kahn), Ethernet (Metcalfe)</span></div>
          <div class="sg-step"><strong>1980–1990</strong><span>Triển khai TCP/IP (1983), DNS, NSFNET</span></div>
          <div class="sg-step"><strong>1990s</strong><span>Thương mại hóa &amp; bùng nổ Web (HTTP/HTML)</span></div>
          <div class="sg-step"><strong>2000s–Nay</strong><span>WiFi, 4G/5G, Cloud, IoT, Video Streaming</span></div>
        </div>
        <div class="sg-tip" style="margin-top:8px;">🌐 <strong>Mốc 1983:</strong> ARPANET chính thức chuyển sang bộ giao thức <strong>TCP/IP</strong> – ngày khai sinh Internet hiện đại.</div>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH01-07: TỔNG KẾT CHƯƠNG 1 – CÔNG THỨC VÀNG, BÀI TẬP MẪU & LỖI HAY NHẦM
  // --------------------------------------------------------------------------
  {
    id: "CH01-07",
    chapter: "ch1",
    chapterLabel: "Chương 1: Tổng quan MMT",
    title: "Tổng kết Chương 1: Công thức Vàng, Bài tập mẫu & Lỗi hay nhầm",
    subtitle: "Hệ thống hóa toàn bộ công thức tính toán Ch.1, giải nhanh 2 bài tập kinh điển & cảnh báo bẫy đổi đơn vị",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M9 11l3 3L22 4'/><path d='M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'/></svg>",
    keywords: ["tổng kết chương 1", "bài tập", "công thức", "d_trans", "d_prop", "throughput", "đổi đơn vị", "bit", "byte"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Bảng Công thức Vàng Ch.1 -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">1</span>Bộ Công thức Vàng Chương 1 (Bắt buộc nhớ đi thi)</div>
        <div class="sg-grid-4" style="gap:8px;">
          <div class="sg-formula"><div style="font-size:10.5px;color:#475569;">Trễ truyền tin</div><strong>d<sub>trans</sub> = L / R</strong></div>
          <div class="sg-formula"><div style="font-size:10.5px;color:#475569;">Trễ lan truyền</div><strong>d<sub>prop</sub> = d / s</strong></div>
          <div class="sg-formula"><div style="font-size:10.5px;color:#475569;">Trễ hàng đợi (n gói + còn L-x)</div><strong>d<sub>q</sub> = [nL + (L-x)] / R</strong></div>
          <div class="sg-formula"><div style="font-size:10.5px;color:#475569;">Thông lượng &amp; Thời gian file</div><strong>T = F / min{R<sub>i</sub>}</strong></div>
        </div>
      </div>

      <!-- ② Bài tập mẫu 1 (Slide Tr.26 - Bài 2) -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">2</span>Bài tập mẫu 1: Độ trễ End-to-End qua 1 Switch</div>
        <div style="font-size:11.5px;margin-bottom:5px;"><strong>Đề (Tr.26):</strong> Gói <code>L = 1000 Bytes</code> qua 2 liên kết nối bằng 1 Switch: <code>R1 = R2 = 1 Mbps</code>, <code>d1 = 6000 km</code>, <code>d2 = 3000 km</code>, <code>s = 2.5&times;10<sup>8</sup> m/s</code>, <code>d_proc = 2 ms</code>, <code>d_queue = 0</code>. Tính <code>d_e2e</code>?</div>
        <div class="sg-code">L = 1000 B &times; 8 = 8.000 bits; R = 10<sup>6</sup> bps
d_trans1 = d_trans2 = 8.000 / 10<sup>6</sup> = 8 ms
d_prop1 = (6&times;10<sup>6</sup>) / (2.5&times;10<sup>8</sup>) = 24 ms
d_prop2 = (3&times;10<sup>6</sup>) / (2.5&times;10<sup>8</sup>) = 12 ms
&rArr; d_e2e = 8 + 24 + 2 + 8 + 12 = <strong>54 ms</strong></div>
      </div>

      <!-- ③ Bài tập mẫu 2 (Slide Tr.27 - Bài 5) -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">3</span>Bài tập mẫu 2: Thông lượng qua 3 liên kết</div>
        <div style="font-size:11.5px;margin-bottom:5px;"><strong>Đề (Tr.27):</strong> Gửi file <code>F = 4 Mb</code> từ A &rarr; B qua 3 liên kết: <code>R1 = 500 Kbps</code>, <code>R2 = 2 Mbps</code>, <code>R3 = 1 Mbps</code>. Tính Throughput &amp; thời gian truyền file? Nếu <code>R2</code> giảm còn <code>100 kbps</code>?</div>
        <div class="sg-code">• Ban đầu: min{500k, 2000k, 1000k} = <strong>500 Kbps</strong>
  T = (4 &times; 10<sup>6</sup> bits) / (500 &times; 10<sup>3</sup> bps) = <strong>8 giây</strong>
• Khi R2 = 100 kbps (cổ chai mới):
  Throughput = <strong>100 kbps</strong> &rArr; T = 4000k / 100k = <strong>40 giây</strong></div>
      </div>

      <!-- ④ Lỗi hay nhầm kinh điển -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">4</span>Cảnh báo Lỗi hay nhầm kinh điển khi làm bài Chương 1</div>
        <div class="sg-warn">
          <div class="sg-grid-3" style="gap:8px;">
            <div><span class="sg-bad-row">✗ Quên đổi Byte &rarr; bit</span><br/><span class="sg-ok-row">✓ 1 Byte (B) = 8 bits (b)</span><div style="font-size:11px;margin-top:2px;"><code>4 MB</code> khác hoàn toàn <code>4 Mb</code> (gấp 8 lần!).</div></div>
            <div><span class="sg-bad-row">✗ Nhầm d_trans với d_prop</span><br/><span class="sg-ok-row">✓ L/R đẩy gói; d/s chạy dây</span><div style="font-size:11px;margin-top:2px;">Tăng R chỉ giảm d<sub>trans</sub>, không đổi d<sub>prop</sub>.</div></div>
            <div><span class="sg-bad-row">✗ Nhầm bội số bps</span><br/><span class="sg-ok-row">✓ 1 kbps = 10<sup>3</sup>; 1 Mbps = 10<sup>6</sup></span><div style="font-size:11px;margin-top:2px;">Tốc độ mạng dùng cơ số 10 (10<sup>3</sup>, 10<sup>6</sup>, 10<sup>9</sup>).</div></div>
          </div>
        </div>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH02-01: BỐI CẢNH, MỤC TIÊU & KIẾN TRÚC ỨNG DỤNG MẠNG
  // --------------------------------------------------------------------------
  {
    id: "CH02-01",
    chapter: "ch2",
    chapterLabel: "Chương 2: Tầng Ứng dụng",
    title: "Bối cảnh, Mục tiêu & Kiến trúc Ứng dụng Mạng",
    subtitle: "Ứng dụng chỉ chạy trên End Systems; So sánh Client-Server, Peer-to-Peer (P2P) và Mô hình Lai (Hybrid)",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='2' y='3' width='20' height='14' rx='2'/><path d='M8 21h8M12 17v4'/></svg>",
    keywords: ["tầng ứng dụng", "client-server", "p2p", "peer-to-peer", "hybrid", "skype", "kiến trúc ứng dụng", "end systems"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Bối cảnh & Nguyên lý vàng -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">1</span>Nguyên lý cốt lõi của Ứng dụng Mạng (Network Applications)</div>
        <div class="sg-grid-3" style="gap:8px;">
          <div class="sg-mini-card"><strong>Chỉ chạy trên End Systems:</strong> Phần mềm ứng dụng chạy trên PC/Mobile/Server; <strong>không viết code ứng dụng cho Router/Switch</strong> ở lõi mạng!</div>
          <div class="sg-mini-card"><strong>Phát triển siêu tốc:</strong> Lõi mạng chỉ lo chuyển gói IP, giúp hàng triệu ứng dụng mới (Web, TikTok, AI) ra đời mà không phải sửa hạ tầng lõi.</div>
          <div class="sg-mini-card"><strong>Mục tiêu Ch.2:</strong> Làm chủ 3 kiến trúc ứng dụng, Socket API, dịch vụ TCP/UDP và 4 giao thức trụ cột: <strong>HTTP, FTP, Email, DNS</strong>.</div>
        </div>
      </div>

      <!-- ② Sơ đồ SVG so sánh 3 kiến trúc -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">2</span>So sánh trực quan 3 Kiến trúc Ứng dụng Mạng</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 820 150" width="100%" height="auto">
            <!-- 1. Client-Server -->
            <rect x="6" y="6" width="260" height="138" rx="10" fill="#F8FAFC" stroke="#B9D0F2" stroke-width="1.5"/>
            <text x="136" y="24" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B2C7A">1. Client – Server</text>
            <rect x="102" y="34" width="68" height="30" rx="6" fill="#0B2C7A"/><text x="136" y="53" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">Server</text>
            <line x1="115" y1="64" x2="54" y2="100" stroke="#1D4ED8" stroke-width="1.8"/>
            <line x1="136" y1="64" x2="136" y2="100" stroke="#1D4ED8" stroke-width="1.8"/>
            <line x1="157" y1="64" x2="218" y2="100" stroke="#1D4ED8" stroke-width="1.8"/>
            <rect x="26" y="100" width="56" height="24" rx="5" fill="#DBEAFE" stroke="#1D4ED8"/><text x="54" y="116" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Client 1</text>
            <rect x="108" y="100" width="56" height="24" rx="5" fill="#DBEAFE" stroke="#1D4ED8"/><text x="136" y="116" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Client 2</text>
            <rect x="190" y="100" width="56" height="24" rx="5" fill="#DBEAFE" stroke="#1D4ED8"/><text x="218" y="116" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Client 3</text>
            <text x="136" y="138" text-anchor="middle" font-size="9.5" fill="#475569">Clients KHÔNG giao tiếp trực tiếp</text>

            <!-- 2. P2P -->
            <rect x="280" y="6" width="260" height="138" rx="10" fill="#F8FAFC" stroke="#B9D0F2" stroke-width="1.5"/>
            <text x="410" y="24" text-anchor="middle" font-size="11.5" font-weight="700" fill="#065F46">2. Peer-to-Peer (P2P)</text>
            <line x1="350" y1="54" x2="470" y2="54" stroke="#10B981" stroke-width="1.8"/>
            <line x1="350" y1="54" x2="350" y2="108" stroke="#10B981" stroke-width="1.8"/>
            <line x1="470" y1="54" x2="470" y2="108" stroke="#10B981" stroke-width="1.8"/>
            <line x1="350" y1="108" x2="470" y2="108" stroke="#10B981" stroke-width="1.8"/>
            <line x1="350" y1="54" x2="470" y2="108" stroke="#10B981" stroke-width="1.4" stroke-dasharray="4,3"/>
            <line x1="470" y1="54" x2="350" y2="108" stroke="#10B981" stroke-width="1.4" stroke-dasharray="4,3"/>
            <circle cx="350" cy="54" r="16" fill="#D1FAE5" stroke="#10B981" stroke-width="1.8"/><text x="350" y="58" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Peer</text>
            <circle cx="470" cy="54" r="16" fill="#D1FAE5" stroke="#10B981" stroke-width="1.8"/><text x="470" y="58" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Peer</text>
            <circle cx="350" cy="108" r="16" fill="#D1FAE5" stroke="#10B981" stroke-width="1.8"/><text x="350" y="112" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Peer</text>
            <circle cx="470" cy="108" r="16" fill="#D1FAE5" stroke="#10B981" stroke-width="1.8"/><text x="470" y="112" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Peer</text>
            <text x="410" y="138" text-anchor="middle" font-size="9.5" fill="#475569">Tự mở rộng (Self-scalability), không cần Server</text>

            <!-- 3. Hybrid -->
            <rect x="554" y="6" width="260" height="138" rx="10" fill="#F8FAFC" stroke="#B9D0F2" stroke-width="1.5"/>
            <text x="684" y="24" text-anchor="middle" font-size="11.5" font-weight="700" fill="#92400E">3. Mô hình Lai (Hybrid – Skype)</text>
            <rect x="636" y="34" width="96" height="26" rx="6" fill="#F59E0B"/><text x="684" y="51" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">Auth / Lookup</text>
            <line x1="654" y1="60" x2="612" y2="96" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="4,2"/>
            <line x1="714" y1="60" x2="756" y2="96" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="4,2"/>
            <line x1="636" y1="108" x2="732" y2="108" stroke="#10B981" stroke-width="2.5"/>
            <text x="684" y="102" text-anchor="middle" font-size="9" font-weight="700" fill="#047857">Gọi thoại / Chat P2P</text>
            <rect x="578" y="96" width="58" height="24" rx="5" fill="#DBEAFE" stroke="#1D4ED8"/><text x="607" y="112" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Peer A</text>
            <rect x="732" y="96" width="58" height="24" rx="5" fill="#DBEAFE" stroke="#1D4ED8"/><text x="761" y="112" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Peer B</text>
            <text x="684" y="138" text-anchor="middle" font-size="9.5" fill="#475569">Server tìm IP/đăng nhập + P2P truyền dữ liệu</text>
          </svg>
        </div>
      </div>

      <!-- ③ Bảng phân tích ưu nhược điểm -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">3</span>Đặc điểm, Ưu/Nhược điểm &amp; Ứng dụng tiêu biểu</div>
        <table class="sg-table">
          <thead>
            <tr><th>Kiến trúc</th><th>Đặc điểm cốt lõi</th><th>Ưu điểm</th><th>Nhược điểm</th><th>Ví dụ</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Client-Server</strong></td><td>Server luôn bật (<em>always-on</em>), IP tĩnh, Data Center lớn.</td><td>Dễ quản lý, bảo mật tập trung.</td><td>Tốn chi phí nâng cấp Server khi tăng user.</td><td>Web (HTTP), FTP, Email</td></tr>
            <tr><td><strong>Peer-to-Peer</strong></td><td>Mỗi Peer vừa tải (request) vừa chia sẻ (provide).</td><td><strong>Self-scalability</strong> (càng đông càng nhanh).</td><td>Khó quản lý, IP thay đổi, rủi ro bảo mật.</td><td>BitTorrent, Blockchain</td></tr>
            <tr><td><strong>Lai (Hybrid)</strong></td><td>Server trung tâm xác thực/tìm địa chỉ + P2P truyền media.</td><td>Kết hợp quản lý tốt &amp; giảm tải Server.</td><td>Thiết kế phức tạp hơn (vượt NAT/Firewall).</td><td>Skype, Chat IM</td></tr>
          </tbody>
        </table>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH02-02: GIAO TIẾP TIẾN TRÌNH, SOCKET API & DỊCH VỤ TẦNG GIAO VẬN
  // --------------------------------------------------------------------------
  {
    id: "CH02-02",
    chapter: "ch2",
    chapterLabel: "Chương 2: Tầng Ứng dụng",
    title: "Giao tiếp Tiến trình, Socket API & Dịch vụ Tầng Giao vận",
    subtitle: "Định danh tiến trình (IP 32-bit + Port 16-bit), Cánh cửa Socket API & Ánh xạ yêu cầu ứng dụng tới TCP/UDP",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M18 8h1a4 4 0 0 1 0 8h-1M6 8H5a4 4 0 0 0 0 8h1M8 12h8'/></svg>",
    keywords: ["process", "tiến trình", "socket", "api", "ip", "port", "tcp", "udp", "data loss", "throughput", "time-sensitive"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Process & Socket API -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">1</span>Tiến trình (Process) &amp; Cánh cửa Socket API</div>
        <div class="sg-svg-wrap" style="margin-bottom:6px;">
          <svg viewBox="0 0 460 105" width="100%" height="auto">
            <!-- Host A -->
            <rect x="6" y="8" width="150" height="88" rx="8" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.5"/>
            <text x="81" y="24" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Client Host</text>
            <rect x="18" y="32" width="126" height="24" rx="4" fill="#fff" stroke="#3B82F6"/><text x="81" y="48" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1D4ED8">Client Process</text>
            <rect x="44" y="56" width="74" height="16" rx="3" fill="#F59E0B"/><text x="81" y="68" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">Socket API</text>
            <rect x="18" y="72" width="126" height="18" rx="3" fill="#0B2C7A"/><text x="81" y="84" text-anchor="middle" font-size="8.5" fill="#fff">OS: TCP/UDP + IP</text>

            <!-- Internet -->
            <line x1="156" y1="81" x2="304" y2="81" stroke="#1D4ED8" stroke-width="2.5" stroke-dasharray="5,3"/>
            <rect x="192" y="66" width="76" height="28" rx="14" fill="#DBEAFE" stroke="#1D4ED8"/><text x="230" y="84" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Internet</text>
            <text x="230" y="34" text-anchor="middle" font-size="9.5" fill="#475569">Lập trình viên chọn:</text>
            <text x="230" y="48" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1D4ED8">TCP hay UDP &amp; Buffer</text>

            <!-- Host B -->
            <rect x="304" y="8" width="150" height="88" rx="8" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
            <text x="379" y="24" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">Server Host</text>
            <rect x="316" y="32" width="126" height="24" rx="4" fill="#fff" stroke="#10B981"/><text x="379" y="48" text-anchor="middle" font-size="9.5" font-weight="700" fill="#047857">Server Process</text>
            <rect x="342" y="56" width="74" height="16" rx="3" fill="#F59E0B"/><text x="379" y="68" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">Socket API</text>
            <rect x="316" y="72" width="126" height="18" rx="3" fill="#065F46"/><text x="379" y="84" text-anchor="middle" font-size="8.5" fill="#fff">OS: TCP/UDP + IP</text>
          </svg>
        </div>
        <ul class="sg-list">
          <li><strong>Client Process:</strong> Chủ động khởi tạo kết nối; <strong>Server Process:</strong> Chờ nhận kết nối.</li>
          <li><strong>Socket:</strong> Giao diện lập trình (<em>Class Interface</em>) giữa Tầng Ứng dụng và Tầng Giao vận (HĐH quản lý).</li>
        </ul>
      </div>

      <!-- ② Định danh tiến trình = IP + Port -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">2</span>Định danh socket/tiến trình trên mạng</div>
        <div class="sg-formula" style="margin-bottom:8px;">
          <strong>Endpoint = giao thức vận chuyển + IP + Port</strong>
        </div>
        <ul class="sg-list">
          <li><strong>Địa chỉ IPv4 (32-bit):</strong> Gắn với interface; địa chỉ public có thể định tuyến toàn cầu, còn IP private có thể lặp lại giữa các LAN (VD: <code>128.119.245.12</code>).</li>
          <li><strong>Port Number (16-bit, 0–65535):</strong> Xác định chính xác <em>tiến trình</em> chạy bên trong Host đó.</li>
        </ul>
        <div class="sg-grid-4" style="gap:5px;margin-top:8px;">
          <div class="sg-mini-card" style="text-align:center;"><span class="sg-pill sg-pill-blue">HTTP</span><div style="font-weight:700;font-size:12px;margin-top:2px;">80</div></div>
          <div class="sg-mini-card" style="text-align:center;"><span class="sg-pill sg-pill-green">SMTP</span><div style="font-weight:700;font-size:12px;margin-top:2px;">25</div></div>
          <div class="sg-mini-card" style="text-align:center;"><span class="sg-pill sg-pill-amber">FTP</span><div style="font-weight:700;font-size:12px;margin-top:2px;">21 / 20</div></div>
          <div class="sg-mini-card" style="text-align:center;"><span class="sg-pill sg-pill-purple">DNS</span><div style="font-weight:700;font-size:12px;margin-top:2px;">53</div></div>
        </div>
      </div>

      <!-- ③ Bảng yêu cầu ứng dụng & Ánh xạ TCP vs UDP -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">3</span>Yêu cầu Dịch vụ của Ứng dụng &amp; Lựa chọn TCP vs UDP</div>
        <table class="sg-table">
          <thead>
            <tr><th>Ứng dụng</th><th>Mất dữ liệu (Data Loss)</th><th>Thông lượng (Throughput)</th><th>Nhạy thời gian (Time-Sensitive)</th><th>Giao thức Giao vận</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Web (HTTP), File (FTP), Email</strong></td><td><strong>Không mất (No loss)</strong></td><td>Co giãn (Elastic)</td><td>Không khắt khe</td><td><span class="sg-pill sg-pill-blue">TCP</span> (Tin cậy, bắt tay, điều khiển luồng/tắc nghẽn)</td></tr>
            <tr><td><strong>VoIP, Video hội nghị, Game</strong></td><td>Chấp nhận mất ít (Loss-tolerant)</td><td>Cần mức tối thiểu (vài kbps–Mbps)</td><td><strong>Rất nhạy (&lt; 100 ms)</strong></td><td><span class="sg-pill sg-pill-amber">UDP</span> (Nhanh, không bắt tay) hoặc TCP</td></tr>
            <tr><td><strong>DNS (Phân giải tên miền)</strong></td><td>Thử lại ở tầng ứng dụng</td><td>Rất nhỏ (1 gói hỏi/đáp)</td><td>Cần phản hồi tức thì</td><td><span class="sg-pill sg-pill-amber">UDP hoặc TCP</span> (Cổng 53)</td></tr>
          </tbody>
        </table>
        <div class="sg-warn" style="margin-top:6px;">
          ⚠️ <strong>Lưu ý hay thi:</strong> Cả <strong>TCP và UDP</strong> trên Internet hiện tại đều <strong>KHÔNG đảm bảo</strong> thông lượng tối thiểu, giới hạn độ trễ cứng hay bảo mật (muốn bảo mật phải bọc thêm <strong>TLS/SSL</strong> trên TCP &rarr; HTTPS).
        </div>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH02-03: WEB & HTTP – URL, STATELESS & NON-PERSISTENT VS PERSISTENT
  // --------------------------------------------------------------------------
  {
    id: "CH02-03",
    chapter: "ch2",
    chapterLabel: "Chương 2: Tầng Ứng dụng",
    title: "Web & HTTP: URL, Stateless & Non-Persistent vs Persistent HTTP",
    subtitle: "Cấu trúc URL, Giao thức không trạng thái trên TCP Port 80 và bài toán tính thời gian tải theo RTT",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><circle cx='12' cy='12' r='10'/><path d='M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'/></svg>",
    keywords: ["http", "web", "url", "stateless", "non-persistent", "persistent", "rtt", "keep-alive", "tcp 80"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Cấu trúc URL & Đặc điểm HTTP -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">1</span>Cấu trúc URL &amp; Bản chất HTTP/1.1</div>
        <div class="sg-packet" style="margin-bottom:8px;">
          <div class="sg-field" style="background:#DBEAFE;color:#0B2C7A;flex:1;"><strong>http://</strong><br/><span style="font-size:9px;">Scheme</span></div>
          <div class="sg-field" style="background:#FEF3C7;color:#92400E;flex:2.2;"><strong>www.tlu.edu.vn</strong><br/><span style="font-size:9px;">Hostname (Tên máy chủ)</span></div>
          <div class="sg-field" style="background:#D1FAE5;color:#065F46;flex:2.3;"><strong>/cntt/pic.gif</strong><br/><span style="font-size:9px;">Path (Đường dẫn)</span></div>
        </div>
        <ul class="sg-list">
          <li><strong>Trang Web</strong> = 1 file HTML cơ sở + nhiều <em>Objects</em> (ảnh JPEG, CSS, JS).</li>
          <li><strong>Dùng TCP (Port 80):</strong> Client khởi tạo kết nối TCP &rarr; gửi HTTP Request &rarr; nhận HTTP Response.</li>
          <li><strong>HTTP không trạng thái (stateless).</strong> Mỗi yêu cầu có thể được hiểu độc lập. Ứng dụng vẫn có thể lưu phiên đăng nhập, chẳng hạn bằng mã phiên trong cookie.</li>
        </ul>
      </div>

      <!-- ② Sơ đồ SVG Non-Persistent vs Persistent HTTP -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">2</span>Chuỗi thời gian: Non-Persistent (HTTP/1.0) vs Persistent (HTTP/1.1)</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 560 170" width="100%" height="auto">
            <defs>
              <marker id="arr-h1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0,1 L8,5 L0,9 z" fill="#1D4ED8"/>
              </marker>
              <marker id="arr-h2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0,1 L8,5 L0,9 z" fill="#10B981"/>
              </marker>
            </defs>
            <!-- Left: Non-Persistent -->
            <text x="135" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="#B91C1C">Non-Persistent (Mỗi Object = 1 TCP mới)</text>
            <line x1="45" y1="22" x2="45" y2="162" stroke="#0B2C7A" stroke-width="2"/>
            <line x1="225" y1="22" x2="225" y2="162" stroke="#0B2C7A" stroke-width="2"/>
            <text x="45" y="16" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Client</text>
            <text x="225" y="16" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Server</text>

            <line x1="45" y1="30" x2="222" y2="44" stroke="#1D4ED8" stroke-width="1.5" marker-end="url(#arr-h1)"/>
            <text x="135" y="34" text-anchor="middle" font-size="8.5" fill="#1D4ED8">1. Khởi tạo TCP (SYN)</text>
            <line x1="225" y1="44" x2="48" y2="58" stroke="#1D4ED8" stroke-width="1.5" marker-end="url(#arr-h1)"/>
            <text x="20" y="47" font-size="9" font-weight="700" fill="#EF4444">1 RTT</text>

            <line x1="45" y1="62" x2="222" y2="76" stroke="#F59E0B" stroke-width="1.5" marker-end="url(#arr-h1)"/>
            <text x="135" y="66" text-anchor="middle" font-size="8.5" fill="#B45309">2. HTTP GET /index.html</text>
            <rect x="221" y="76" width="8" height="24" fill="#10B981"/>
            <line x1="225" y1="78" x2="48" y2="92" stroke="#10B981" stroke-width="1.5" marker-end="url(#arr-h2)"/>
            <line x1="225" y1="98" x2="48" y2="112" stroke="#10B981" stroke-width="1.5" marker-end="url(#arr-h2)"/>
            <text x="20" y="88" font-size="9" font-weight="700" fill="#EF4444">1 RTT</text>
            <text x="135" y="108" text-anchor="middle" font-size="8.5" fill="#047857">Truyền File + Đóng TCP!</text>

            <rect x="40" y="122" width="190" height="32" rx="5" fill="#FEF2F2" stroke="#FCA5A5"/>
            <text x="135" y="136" text-anchor="middle" font-size="9.5" font-weight="700" fill="#991B1B">1 Object = 2 RTT + File trans</text>
            <text x="135" y="149" text-anchor="middle" font-size="8.5" fill="#B91C1C">HTML + 10 ảnh (tuần tự) = 22 RTT!</text>

            <!-- Divider -->
            <line x1="280" y1="10" x2="280" y2="165" stroke="#CBD5E1" stroke-dasharray="4,3"/>

            <!-- Right: Persistent -->
            <text x="425" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="#047857">Persistent HTTP/1.1 (Giữ 1 kết nối TCP)</text>
            <line x1="335" y1="22" x2="335" y2="162" stroke="#0B2C7A" stroke-width="2"/>
            <line x1="515" y1="22" x2="515" y2="162" stroke="#0B2C7A" stroke-width="2"/>
            <text x="335" y="16" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Client</text>
            <text x="515" y="16" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Server</text>

            <line x1="335" y1="30" x2="512" y2="42" stroke="#1D4ED8" stroke-width="1.5" marker-end="url(#arr-h1)"/>
            <line x1="515" y1="42" x2="338" y2="54" stroke="#1D4ED8" stroke-width="1.5" marker-end="url(#arr-h1)"/>
            <text x="310" y="45" font-size="9" font-weight="700" fill="#1D4ED8">1 RTT</text>
            <text x="425" y="34" text-anchor="middle" font-size="8.5" fill="#1D4ED8">Mở TCP 1 lần duy nhất</text>

            <line x1="335" y1="60" x2="512" y2="70" stroke="#10B981" stroke-width="1.5" marker-end="url(#arr-h2)"/>
            <line x1="515" y1="70" x2="338" y2="80" stroke="#10B981" stroke-width="1.5" marker-end="url(#arr-h2)"/>
            <text x="425" y="64" text-anchor="middle" font-size="8.5" fill="#047857">GET HTML → Nhận HTML</text>

            <line x1="335" y1="86" x2="512" y2="96" stroke="#10B981" stroke-width="1.5" marker-end="url(#arr-h2)"/>
            <line x1="335" y1="95" x2="512" y2="105" stroke="#10B981" stroke-width="1.5" marker-end="url(#arr-h2)"/>
            <line x1="515" y1="106" x2="338" y2="116" stroke="#10B981" stroke-width="1.5" marker-end="url(#arr-h2)"/>
            <text x="425" y="100" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">Gửi liên tiếp 10 ảnh (Pipelining)</text>

            <rect x="330" y="122" width="190" height="32" rx="5" fill="#ECFDF5" stroke="#6EE7B7"/>
            <text x="425" y="136" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Chỉ tốn 1 RTT mở TCP ban đầu!</text>
            <text x="425" y="149" text-anchor="middle" font-size="8.5" fill="#047857">Mặc định trong HTTP/1.1 (keep-alive)</text>
          </svg>
        </div>
      </div>

      <!-- ③ Bảng so sánh & Công thức RTT -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">3</span>Công thức tính RTT cho Trang Web (1 HTML + N đối tượng ảnh)</div>
        <div class="sg-grid-3" style="gap:8px;">
          <div class="sg-formula"><div style="font-size:10.5px;color:#475569;">Non-Persistent (tuần tự)</div><strong>2 &times; (N + 1) RTT + t<sub>trans</sub></strong></div>
          <div class="sg-formula"><div style="font-size:10.5px;color:#475569;">Persistent (không pipelining)</div><strong>(N + 2) RTT + t<sub>trans</sub></strong></div>
          <div class="sg-formula"><div style="font-size:10.5px;color:#475569;">Persistent (có pipelining)</div><strong>&approx; 3 RTT + t<sub>trans</sub></strong></div>
        </div>
        <div class="sg-tip" style="margin-top:6px;">Đây là mô hình lý tưởng để luyện tính RTT. HTTP/1.1 cho phép pipelining nhưng vẫn giữ thứ tự phản hồi; HTTP/2 hỗ trợ nhiều luồng đồng thời trên một kết nối và tránh kiểu xếp hàng phản hồi của HTTP/1.1.</div>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH02-04: KHUÔN DẠNG BẢN TIN HTTP, MÃ TRẠNG THÁI & BỘ ĐỆM WEB (PROXY CACHE)
  // --------------------------------------------------------------------------
  {
    id: "CH02-04",
    chapter: "ch2",
    chapterLabel: "Chương 2: Tầng Ứng dụng",
    title: "Khuôn dạng Bản tin HTTP, Mã trạng thái & Bộ đệm Web (Proxy Cache)",
    subtitle: "Giải phẫu bản tin ASCII HTTP Request/Response (Wireshark), 5 Mã trạng thái cốt lõi & Kiến trúc Web Cache",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z'/><path d='M14 2v6h6M8 13h8M8 17h5'/></svg>",
    keywords: ["http request", "http response", "200", "301", "400", "404", "505", "wireshark", "web cache", "proxy"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Giải phẫu HTTP Request -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">1</span>Giải phẫu HTTP Request (ASCII, kết thúc <code>\\r\\n</code>)</div>
        <div class="sg-code"><span style="color:#1D4ED8;font-weight:700;">GET /cs453/index.html HTTP/1.1\\r\\n</span>  ← Request Line
<span style="color:#047857;">Host: gaia.cs.umass.edu\\r\\n</span>         ← Header Lines
User-Agent: Mozilla/5.0 ...\\r\\n
Connection: keep-alive\\r\\n
<span style="color:#EF4444;font-weight:700;">\\r\\n</span>                                ← Dòng trống hết Header
(Entity Body: rỗng với GET; chứa Form/JSON với POST)</div>
        <div class="sg-tip" style="margin-top:6px;">🔍 <strong>Wireshark (Bài 2.1):</strong> Lọc bằng <code>http.host</code>. Bản tin HTTP <strong>KHÔNG chứa IP</strong> nguồn/đích (IP nằm ở Tầng 3!).</div>
      </div>

      <!-- ② Giải phẫu HTTP Response -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">2</span>Giải phẫu HTTP Response &amp; 5 Mã trạng thái bắt buộc</div>
        <div class="sg-code"><span style="color:#1D4ED8;font-weight:700;">HTTP/1.1 200 OK\\r\\n</span>                 ← Status Line
Date: Tue, 07 Mar 2008 12:39:45 GMT\\r\\n
Last-Modified: Sat, 10 Dec 2005 ...\\r\\n
Content-Length: 3874\\r\\n
Content-Type: text/html\\r\\n\\r\\n&lt;!doctype html...</div>
        <div class="sg-flex-row" style="gap:5px;flex-wrap:wrap;margin-top:6px;">
          <span class="sg-pill sg-pill-green">200 OK</span>
          <span class="sg-pill sg-pill-blue">301 Moved Perm.</span>
          <span class="sg-pill sg-pill-amber">400 Bad Request</span>
          <span class="sg-pill sg-pill-red">404 Not Found</span>
          <span class="sg-pill sg-pill-purple">505 Ver. Not Supp.</span>
        </div>
      </div>

      <!-- ③ Web Cache (Proxy Server) SVG -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">3</span>Bộ đệm Web (Web Cache / Proxy Server) – Cache Hit vs Cache Miss</div>
        <div class="sg-grid-12" style="align-items:center;">
          <div class="sg-col-8 sg-svg-wrap">
            <svg viewBox="0 0 540 112" width="100%" height="auto">
              <defs>
                <marker id="arr-p1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L8,5 L0,9 z" fill="#10B981"/></marker>
                <marker id="arr-p2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L8,5 L0,9 z" fill="#EF4444"/></marker>
              </defs>
              <rect x="6" y="34" width="90" height="44" rx="8" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.5"/>
              <text x="51" y="54" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Client</text>
              <text x="51" y="68" text-anchor="middle" font-size="9" fill="#1D4ED8">(Browser)</text>

              <!-- Proxy -->
              <rect x="200" y="24" width="124" height="64" rx="8" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.8"/>
              <text x="262" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#92400E">Proxy Server</text>
              <text x="262" y="63" text-anchor="middle" font-size="9" fill="#B45309">(Vừa Server vừa Client)</text>
              <text x="262" y="77" text-anchor="middle" font-size="8.5" fill="#92400E">Lưu bản sao cục bộ</text>

              <!-- Origin -->
              <rect x="434" y="34" width="100" height="44" rx="8" fill="#0B2C7A"/>
              <text x="484" y="54" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff">Origin Server</text>
              <text x="484" y="68" text-anchor="middle" font-size="9" fill="#93C5FD">(Server gốc)</text>

              <!-- Arrows Client <-> Proxy -->
              <line x1="96" y1="45" x2="196" y2="45" stroke="#10B981" stroke-width="2" marker-end="url(#arr-p1)"/>
              <text x="146" y="39" text-anchor="middle" font-size="9" font-weight="700" fill="#047857">HTTP Request</text>
              <line x1="200" y1="66" x2="100" y2="66" stroke="#10B981" stroke-width="2" marker-end="url(#arr-p1)"/>
              <text x="146" y="80" text-anchor="middle" font-size="9" font-weight="700" fill="#047857">Cache HIT: Trả ngay!</text>

              <!-- Arrows Proxy <-> Origin -->
              <line x1="324" y1="45" x2="430" y2="45" stroke="#EF4444" stroke-width="1.8" stroke-dasharray="4,2" marker-end="url(#arr-p2)"/>
              <text x="377" y="38" text-anchor="middle" font-size="9" font-weight="700" fill="#B91C1C">Cache MISS: Hỏi gốc</text>
              <line x1="434" y1="66" x2="328" y2="66" stroke="#EF4444" stroke-width="1.8" stroke-dasharray="4,2" marker-end="url(#arr-p2)"/>
              <text x="377" y="80" text-anchor="middle" font-size="9" fill="#991B1B">Trả về &amp; lưu Cache</text>
            </svg>
          </div>
          <div class="sg-col-4">
            <ul class="sg-list">
              <li><strong>Giảm thời gian đáp ứng</strong> cho Client nội bộ (LAN tốc độ cao).</li>
              <li><strong>Giảm lưu lượng nghẽn</strong> trên đường truyền truy cập ra Internet của tổ chức.</li>
              <li><strong>Conditional GET:</strong> Dùng <code>If-Modified-Since</code> &rarr; Server trả <code>304 Not Modified</code> nếu file chưa đổi.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH02-05: TRUYỀN TẬP TIN FTP (RFC 959)
  // --------------------------------------------------------------------------
  {
    id: "CH02-05",
    chapter: "ch2",
    chapterLabel: "Chương 2: Tầng Ứng dụng",
    title: "Giao thức Truyền tập tin FTP (File Transfer Protocol – RFC 959)",
    subtitle: "Kênh điều khiển Port 21 và kênh dữ liệu riêng; Port 20 chỉ là mặc định trong FTP active mode",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'/><path d='M12 11v6M9 14l3-3 3 3'/></svg>",
    keywords: ["ftp", "rfc 959", "out-of-band", "port 21", "port 20", "stateful", "user", "pass", "list", "retr", "stor", "331", "125"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Sơ đồ SVG 2 kết nối Out-of-band -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">1</span>Kiến trúc Out-of-band: 2 Kết nối TCP song song của FTP</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 500 142" width="100%" height="auto">
            <defs>
              <marker id="arr-f1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L8,5 L0,9 z" fill="#1D4ED8"/></marker>
              <marker id="arr-f2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L8,5 L0,9 z" fill="#10B981"/></marker>
            </defs>
            <rect x="8" y="18" width="112" height="106" rx="10" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.8"/>
            <text x="64" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#0B2C7A">FTP Client</text>
            <text x="64" y="76" text-anchor="middle" font-size="9.5" fill="#1D4ED8">Khởi tạo phiên</text>
            <text x="64" y="92" text-anchor="middle" font-size="9" fill="#475569">Hệ thống file cục bộ</text>

            <rect x="380" y="18" width="112" height="106" rx="10" fill="#0B2C7A"/>
            <text x="436" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">FTP Server</text>
            <text x="436" y="76" text-anchor="middle" font-size="9.5" fill="#93C5FD">Lưu trạng thái</text>
            <text x="436" y="92" text-anchor="middle" font-size="9" fill="#CBD5E1">(Stateful)</text>

            <!-- Control connection -->
            <line x1="124" y1="48" x2="376" y2="48" stroke="#1D4ED8" stroke-width="2.5" marker-start="url(#arr-f1)" marker-end="url(#arr-f1)"/>
            <rect x="166" y="22" width="168" height="22" rx="5" fill="#EFF6FF" stroke="#1D4ED8"/>
            <text x="250" y="37" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Control Connection (TCP Port 21)</text>
            <text x="250" y="62" text-anchor="middle" font-size="9" fill="#1D4ED8">Giữ suốt phiên: gửi USER, PASS, RETR, STOR</text>

            <!-- Data connection -->
            <line x1="124" y1="100" x2="376" y2="100" stroke="#10B981" stroke-width="2.5" stroke-dasharray="6,3" marker-start="url(#arr-f2)" marker-end="url(#arr-f2)"/>
            <rect x="166" y="74" width="168" height="22" rx="5" fill="#ECFDF5" stroke="#10B981"/>
            <text x="250" y="89" text-anchor="middle" font-size="10" font-weight="700" fill="#065F46">Data Connection (Active: TCP Port 20)</text>
            <text x="250" y="116" text-anchor="middle" font-size="9" fill="#047857">Passive mode: máy chủ chọn và báo cổng dữ liệu</text>
          </svg>
        </div>
      </div>

      <!-- ② So sánh FTP vs HTTP -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">2</span>Điểm khác biệt cốt lõi: FTP vs HTTP</div>
        <table class="sg-table">
          <thead><tr><th>Tiêu chí</th><th>FTP</th><th>HTTP</th></tr></thead>
          <tbody>
            <tr><td><strong>Điều khiển</strong></td><td><strong>Out-of-band</strong> (Port 21 riêng)</td><td><strong>In-band</strong> (chung Port 80)</td></tr>
            <tr><td><strong>Số kết nối</strong></td><td><strong>2 TCP</strong>: điều khiển (21) + dữ liệu (active/passive)</td><td>1 kết nối TCP mỗi connection</td></tr>
            <tr><td><strong>Trạng thái</strong></td><td><strong>Stateful</strong> (nhớ thư mục, auth)</td><td><strong>Stateless</strong></td></tr>
          </tbody>
        </table>
        <div class="sg-tip" style="margin-top:6px;">📌 <strong>Stateful:</strong> FTP Server phải lưu <em>thư mục hiện hành</em> &amp; <em>trạng thái xác thực</em> của từng Client, nên khó mở rộng bằng HTTP.</div>
      </div>

      <!-- ③ Các lệnh FTP chuẩn -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">3</span>Các Lệnh FTP tiêu biểu (Gửi qua Port 21 dạng ASCII)</div>
        <div class="sg-grid-2" style="gap:6px;">
          <div class="sg-mini-card"><code>USER username</code><br/><span style="font-size:11px;">Gửi tên đăng nhập.</span></div>
          <div class="sg-mini-card"><code>PASS password</code><br/><span style="font-size:11px;">Gửi mật khẩu xác thực.</span></div>
          <div class="sg-mini-card"><code>LIST</code><br/><span style="font-size:11px;">Lấy danh sách file qua kênh dữ liệu đã mở.</span></div>
          <div class="sg-mini-card"><code>RETR filename</code><br/><span style="font-size:11px;">Tải file từ Server về (<em>get</em>).</span></div>
          <div class="sg-mini-card"><code>STOR filename</code><br/><span style="font-size:11px;">Đẩy file từ Client lên (<em>put</em>).</span></div>
          <div class="sg-mini-card"><code>QUIT</code><br/><span style="font-size:11px;">Đóng kết nối điều khiển.</span></div>
        </div>
      </div>

      <!-- ④ Các mã phản hồi FTP -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">4</span>Các Mã phản hồi FTP thường gặp</div>
        <ul class="sg-list">
          <li><span class="sg-pill sg-pill-blue">331</span> <strong>Username OK, password required:</strong> Tên hợp lệ, yêu cầu nhập mật khẩu.</li>
          <li><span class="sg-pill sg-pill-green">125</span> <strong>Data connection already open:</strong> Kênh dữ liệu sẵn sàng, bắt đầu truyền.</li>
          <li><span class="sg-pill sg-pill-amber">425</span> <strong>Can't open data connection:</strong> Không thể mở kênh dữ liệu đã thương lượng.</li>
          <li><span class="sg-pill sg-pill-red">452</span> <strong>Error writing file:</strong> Lỗi ghi tập tin trên máy chủ (đầy đĩa/quyền).</li>
        </ul>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH02-06: THƯ ĐIỆN TỬ (EMAIL) – SMTP, POP3, IMAP & HTTP
  // --------------------------------------------------------------------------
  {
    id: "CH02-06",
    chapter: "ch2",
    chapterLabel: "Chương 2: Tầng Ứng dụng",
    title: "Thư điện tử (Email): SMTP, POP3, IMAP & Webmail (HTTP)",
    subtitle: "3 thành phần hệ thống Email, Luồng 6 bước Alice -> Bob, SMTP (Push) vs Giao thức truy cập thư (Pull)",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><rect x='2' y='4' width='20' height='16' rx='2'/><path d='M22 6l-10 7L2 6'/></svg>",
    keywords: ["email", "smtp", "pop3", "imap", "http", "port 25", "push", "pull", "user agent", "mail server", "ascii 7-bit"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Luồng 6 bước gửi thư Alice -> Bob (SVG) -->
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">1</span>Hành trình bức thư từ Alice tới Bob (6 bước kinh điển)</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 820 128" width="100%" height="auto">
            <defs>
              <marker id="arr-m1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L8,5 L0,9 z" fill="#1D4ED8"/></marker>
              <marker id="arr-m2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L8,5 L0,9 z" fill="#10B981"/></marker>
            </defs>
            <!-- Alice UA -->
            <rect x="8" y="24" width="110" height="74" rx="8" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.6"/>
            <text x="63" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Alice's UA</text>
            <text x="63" y="68" text-anchor="middle" font-size="9" fill="#1D4ED8">① Soạn thư</text>
            <text x="63" y="82" text-anchor="middle" font-size="8.5" fill="#475569">(Outlook/Gmail)</text>

            <!-- Arrow 1->2 -->
            <line x1="118" y1="60" x2="210" y2="60" stroke="#1D4ED8" stroke-width="2.2" marker-end="url(#arr-m1)"/>
            <text x="164" y="48" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1D4ED8">② SMTP (Push)</text>
            <text x="164" y="75" text-anchor="middle" font-size="8.5" fill="#475569">TCP Port 25</text>

            <!-- Alice Mail Server -->
            <rect x="214" y="18" width="146" height="86" rx="8" fill="#0B2C7A"/>
            <text x="287" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">Alice's Mail Server</text>
            <rect x="226" y="52" width="122" height="20" rx="4" fill="#EFF6FF"/><text x="287" y="66" text-anchor="middle" font-size="9" font-weight="700" fill="#0B2C7A">Message Queue</text>
            <text x="287" y="92" text-anchor="middle" font-size="8.5" fill="#93C5FD">③ Đóng vai SMTP Client</text>

            <!-- Arrow 3->4 -->
            <line x1="360" y1="60" x2="454" y2="60" stroke="#1D4ED8" stroke-width="2.2" marker-end="url(#arr-m1)"/>
            <text x="407" y="48" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1D4ED8">④ SMTP (Push)</text>
            <text x="407" y="75" text-anchor="middle" font-size="8.5" fill="#475569">TCP Port 25</text>

            <!-- Bob Mail Server -->
            <rect x="458" y="18" width="146" height="86" rx="8" fill="#0B2C7A"/>
            <text x="531" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">Bob's Mail Server</text>
            <rect x="470" y="52" width="122" height="20" rx="4" fill="#FEF3C7"/><text x="531" y="66" text-anchor="middle" font-size="9" font-weight="700" fill="#92400E">⑤ Bob's Mailbox</text>
            <text x="531" y="92" text-anchor="middle" font-size="8.5" fill="#93C5FD">Lưu thư chờ Bob đọc</text>

            <!-- Arrow 5->6 -->
            <line x1="604" y1="60" x2="698" y2="60" stroke="#10B981" stroke-width="2.2" marker-end="url(#arr-m2)"/>
            <text x="651" y="46" text-anchor="middle" font-size="9.5" font-weight="700" fill="#047857">⑥ POP3 / IMAP</text>
            <text x="651" y="75" text-anchor="middle" font-size="8.5" font-weight="700" fill="#047857">hoặc HTTP (Pull)</text>

            <!-- Bob UA -->
            <rect x="702" y="24" width="110" height="74" rx="8" fill="#D1FAE5" stroke="#10B981" stroke-width="1.6"/>
            <text x="757" y="52" text-anchor="middle" font-size="11" font-weight="700" fill="#065F46">Bob's UA</text>
            <text x="757" y="68" text-anchor="middle" font-size="9" fill="#047857">Đọc thư</text>
            <text x="757" y="82" text-anchor="middle" font-size="8.5" fill="#475569">Kéo thư về máy</text>
          </svg>
        </div>
      </div>

      <!-- ② Đặc điểm SMTP & So sánh với HTTP -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">2</span>Giao thức SMTP (RFC 2821) &amp; So sánh với HTTP</div>
        <ul class="sg-list">
          <li><strong>SMTP (TCP Port 25):</strong> Dùng kết nối <em>Persistent</em>, yêu cầu nội dung mã hóa <strong>ASCII 7-bit</strong>, kết thúc bản tin bằng dòng dấu chấm đơn <code>CRLF.CRLF</code>.</li>
          <li><strong>Lệnh chính:</strong> <code>HELO</code>, <code>MAIL FROM:</code>, <code>RCPT TO:</code>, <code>DATA</code>, <code>QUIT</code>.</li>
        </ul>
        <table class="sg-table" style="margin-top:6px;">
          <thead><tr><th>Tiêu chí</th><th>HTTP</th><th>SMTP</th></tr></thead>
          <tbody>
            <tr><td><strong>Chiều truyền</strong></td><td><strong>KÉO (Pull)</strong></td><td><strong>ĐẨY (Push)</strong></td></tr>
            <tr><td><strong>Đóng gói Object</strong></td><td>Mỗi object 1 bản tin riêng</td><td>Nhiều object gộp chung 1 bản tin</td></tr>
            <tr><td><strong>Định dạng</strong></td><td>ASCII + Binary tự do</td><td>SMTP cơ bản dùng 7-bit ASCII; MIME biểu diễn tệp và nội dung mở rộng</td></tr>
          </tbody>
        </table>
      </div>

      <!-- ③ Giao thức Truy cập thư (Mail Access - Pull) -->
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">3</span>Giao thức Truy cập thư (Mail Access – Kéo/Pull)</div>
        <div class="sg-flex-col" style="gap:6px;">
          <div class="sg-mini-card"><span class="sg-pill sg-pill-amber">POP3 (Port 110)</span> Tải thư về máy (<em>download-and-delete</em> hoặc <em>download-and-keep</em>), <strong>Stateless</strong> giữa các phiên, không quản lý thư mục trên Server.</div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-green">IMAP (Port 143)</span> Lưu &amp; tổ chức thư theo <strong>thư mục ngay trên Server</strong>, giữ trạng thái đồng bộ trên nhiều thiết bị (PC + Mobile).</div>
          <div class="sg-mini-card"><span class="sg-pill sg-pill-blue">HTTP (Webmail)</span> Gmail, Outlook Web dùng trình duyệt kéo thư qua HTTP/HTTPS.</div>
        </div>
        <div class="sg-warn" style="margin-top:6px;">⚠️ <strong>Câu hỏi hay thi:</strong> Bước ⑥ Bob đọc thư <strong>KHÔNG dùng SMTP</strong> vì SMTP là giao thức ĐẨY, Bob cần giao thức KÉO (POP3/IMAP/HTTP)!</div>
      </div>
    </div>`
  },

  // --------------------------------------------------------------------------
  // CH02-07: HỆ THỐNG TÊN MIỀN DNS & TỔNG KẾT CHƯƠNG 2
  // --------------------------------------------------------------------------
  {
    id: "CH02-07",
    chapter: "ch2",
    chapterLabel: "Chương 2: Tầng Ứng dụng",
    title: "Hệ thống Tên miền DNS & Tổng kết Chương 2",
    subtitle: "CSDL phân tán 3 tầng (Root -> TLD -> Authoritative), Truy vấn Tuần tự vs Đệ quy, Caching & Bảng Port vàng",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><circle cx='12' cy='5' r='3'/><circle cx='5' cy='19' r='3'/><circle cx='19' cy='19' r='3'/><path d='M12 8v4M12 12l-5.5 4.5M12 12l5.5 4.5'/></svg>",
    keywords: ["dns", "udp 53", "root", "tld", "authoritative", "local dns", "iterative", "recursive", "caching", "tổng kết chương 2", "port"],
    bodyHtml: `<div class="sg-grid-12">
      <!-- ① Cây phân cấp DNS & Truy vấn Tuần tự (SVG) -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">1</span>Cây phân cấp 3 tầng DNS &amp; Truy vấn Tuần tự (Iterative – 8 bước)</div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 520 172" width="100%" height="auto">
            <defs>
              <marker id="arr-d1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,1 L8,5 L0,9 z" fill="#1D4ED8"/></marker>
              <marker id="arr-d2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,1 L8,5 L0,9 z" fill="#10B981"/></marker>
            </defs>
            <!-- Host -->
            <rect x="8" y="122" width="104" height="40" rx="7" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="1.5"/>
            <text x="60" y="140" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Host (Client)</text>
            <text x="60" y="153" text-anchor="middle" font-size="8.5" fill="#1D4ED8">Hỏi gaia.cs.umass.edu</text>

            <!-- Local DNS -->
            <rect x="172" y="114" width="118" height="48" rx="7" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.8"/>
            <text x="231" y="135" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400E">Local DNS Server</text>
            <text x="231" y="150" text-anchor="middle" font-size="8.5" fill="#B45309">(ISP + Cache ~2 ngày)</text>

            <!-- Root DNS -->
            <rect x="358" y="6" width="154" height="38" rx="7" fill="#0B2C7A"/>
            <text x="435" y="23" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">1. Root DNS Server</text>
            <text x="435" y="36" text-anchor="middle" font-size="8.5" fill="#93C5FD">(13 định danh; nhiều máy anycast)</text>

            <!-- TLD DNS -->
            <rect x="358" y="64" width="154" height="38" rx="7" fill="#1D4ED8"/>
            <text x="435" y="81" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">2. TLD DNS Server</text>
            <text x="435" y="94" text-anchor="middle" font-size="8.5" fill="#DBEAFE">(.com, .edu, .org, .vn)</text>

            <!-- Authoritative DNS -->
            <rect x="358" y="122" width="154" height="38" rx="7" fill="#10B981"/>
            <text x="435" y="139" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">3. Authoritative DNS</text>
            <text x="435" y="152" text-anchor="middle" font-size="8.5" fill="#ECFDF5">(dns.umass.edu → IP!)</text>

            <!-- Arrows -->
            <line x1="112" y1="134" x2="168" y2="134" stroke="#1D4ED8" stroke-width="1.6" marker-end="url(#arr-d1)"/><text x="140" y="129" text-anchor="middle" font-size="9" font-weight="700" fill="#1D4ED8">①</text>
            <line x1="172" y1="149" x2="116" y2="149" stroke="#10B981" stroke-width="1.6" marker-end="url(#arr-d2)"/><text x="140" y="162" text-anchor="middle" font-size="9" font-weight="700" fill="#047857">⑧ IP</text>

            <line x1="252" y1="114" x2="354" y2="28" stroke="#1D4ED8" stroke-width="1.5" marker-end="url(#arr-d1)"/>
            <line x1="358" y1="36" x2="266" y2="114" stroke="#10B981" stroke-width="1.5" stroke-dasharray="3,2" marker-end="url(#arr-d2)"/>
            <text x="292" y="54" font-size="9" font-weight="700" fill="#0B2C7A">②③ Root chỉ TLD</text>

            <line x1="286" y1="120" x2="354" y2="82" stroke="#1D4ED8" stroke-width="1.5" marker-end="url(#arr-d1)"/>
            <line x1="358" y1="90" x2="290" y2="128" stroke="#10B981" stroke-width="1.5" stroke-dasharray="3,2" marker-end="url(#arr-d2)"/>
            <text x="315" y="96" font-size="9" font-weight="700" fill="#1D4ED8">④⑤</text>

            <line x1="290" y1="137" x2="354" y2="137" stroke="#1D4ED8" stroke-width="1.5" marker-end="url(#arr-d1)"/>
            <line x1="358" y1="149" x2="294" y2="149" stroke="#10B981" stroke-width="1.5" stroke-dasharray="3,2" marker-end="url(#arr-d2)"/>
            <text x="324" y="133" text-anchor="middle" font-size="9" font-weight="700" fill="#047857">⑥⑦</text>
          </svg>
        </div>
      </div>

      <!-- ② Đặc điểm DNS -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">2</span>Đặc điểm &amp; Cơ chế DNS (UDP/TCP Port 53)</div>
        <ul class="sg-list">
          <li><strong>Chức năng:</strong> Ánh xạ <em>Hostname &harr; IP</em>, bí danh (CNAME), máy chủ thư (MX), phân tải (Load Distribution).</li>
          <li><strong>Tuần tự (Iterative):</strong> Local DNS tự đi hỏi từng cấp (thực tế dùng để tránh quá tải Root).</li>
          <li><strong>Đệ quy (Recursive):</strong> Máy chủ được hỏi tự phân giải thay cho máy khách; mức tải phụ thuộc cấu hình và cache của resolver.</li>
          <li><strong>DNS Caching:</strong> Lưu kết quả theo <strong>TTL do bản ghi quy định</strong>; thời hạn không cố định. Cache giúp phản hồi nhanh &amp; giảm truy vấn lên Root/TLD.</li>
        </ul>
      </div>

      <!-- ③ Bảng tổng kết Giao thức & Port Chương 2 -->
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">3</span>Bảng Tổng kết Giao thức &amp; Port Chương 2 (Học thuộc!)</div>
        <table class="sg-table">
          <thead><tr><th>Giao thức</th><th>Tầng Giao vận</th><th>Port</th><th>Đặc điểm nhớ nhanh</th></tr></thead>
          <tbody>
            <tr><td><strong>HTTP / HTTPS</strong></td><td>TCP</td><td><strong>80 / 443</strong></td><td>Stateless, Pull, In-band, HTTP/1.1 Persistent</td></tr>
            <tr><td><strong>FTP</strong></td><td>TCP</td><td><strong>21 + cổng dữ liệu</strong></td><td>Stateful, out-of-band; Port 20 mặc định ở active mode</td></tr>
            <tr><td><strong>SMTP</strong></td><td>TCP</td><td><strong>25</strong></td><td>Push thư, 7-bit ASCII, kết thúc <code>CRLF.CRLF</code></td></tr>
            <tr><td><strong>POP3 / IMAP</strong></td><td>TCP</td><td><strong>110 / 143</strong></td><td>Pull thư; POP3 tải về, IMAP quản lý thư mục</td></tr>
            <tr><td><strong>DNS</strong></td><td><strong>UDP và TCP</strong></td><td><strong>53</strong></td><td>Phân cấp Root &rarr; TLD &rarr; Authoritative + Cache</td></tr>
          </tbody>
        </table>
      </div>

      <!-- ④ Lỗi hay nhầm Chương 2 -->
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">4</span>Lỗi hay nhầm Chương 2 khi thi</div>
        <div class="sg-warn">
          <ul class="sg-list" style="margin:0;">
            <li><span class="sg-bad-row">✗</span> Nhầm SMTP dùng để <em>đọc</em> thư &rarr; <span class="sg-ok-row">✓</span> SMTP chỉ <strong>ĐẨY</strong>; đọc thư dùng <strong>POP3/IMAP/HTTP</strong>.</li>
            <li><span class="sg-bad-row">✗</span> Tìm IP nguồn trong HTTP GET &rarr; <span class="sg-ok-row">✓</span> IP nằm ở <strong>Tầng 3 (IP Header)</strong>.</li>
            <li><span class="sg-bad-row">✗</span> Nhầm cổng FTP &rarr; <span class="sg-ok-row">✓</span> <strong>21 = Control</strong>; <strong>20 = Data ở active mode</strong>.</li>
          </ul>
        </div>
      </div>
    </div>`
  }
];
