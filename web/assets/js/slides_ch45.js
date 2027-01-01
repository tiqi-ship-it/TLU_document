// ============================================================================
// MMT-TLU · BÀI GIẢNG TRỰC QUAN 16:9 · CHƯƠNG 4 (TẦNG MẠNG) & CHƯƠNG 5 (TẦNG LIÊN KẾT & LAN)
// 15 slides: CH04-01..CH04-08 (8 slides), CH05-01..CH05-07 (7 slides)
// ============================================================================
window.MMT_SLIDES_45 = [
  // ==========================================================================
  // CH04-01: Tổng quan Tầng Mạng, Routing vs Forwarding & Kiến trúc Router
  // ==========================================================================
  {
    id: "CH04-01",
    chapter: "ch4",
    chapterLabel: "Chương 4: Tầng mạng",
    title: "Tổng quan Tầng Mạng, Routing vs Forwarding & Kiến trúc Router",
    subtitle: "Chuyển gói tin Datagram từ Host nguồn tới Host đích qua chuỗi Router",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='9'/><path d='M8 12h8M12 8l4 4-4 4'/><path d='M3 12h2M19 12h2M12 3v2M12 19v2'/></svg>",
    keywords: ["Tầng mạng", "Routing", "Forwarding", "Router", "IP", "ICMP", "Forwarding Table"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Định tuyến (Routing) vs Chuyển tiếp (Forwarding)</h3><span class="sg-pill sg-pill-blue">2 chức năng lõi</span></div>
        <div class="sg-grid-2">
          <div class="sg-mini-card">
            <div class="sg-pill sg-pill-purple">Mặt phẳng điều khiển</div>
            <p><strong>Định tuyến (Routing)</strong></p>
            <ul class="sg-list">
              <li>Tính đường đi dựa trên thông tin của mạng/miền định tuyến.</li>
              <li>Tính toán đường đi tối ưu (Dijkstra, Bellman-Ford).</li>
              <li>Được tính từ thông tin mạng; thời gian hội tụ tùy giao thức và sự kiện.</li>
              <li>Sinh ra <strong>Bảng định tuyến</strong>.</li>
            </ul>
          </div>
          <div class="sg-mini-card">
            <div class="sg-pill sg-pill-green">Mặt phẳng dữ liệu</div>
            <p><strong>Chuyển tiếp (Forwarding)</strong></p>
            <ul class="sg-list">
              <li>Phạm vi <strong>cục bộ</strong> tại 1 Router.</li>
              <li>Đẩy gói tin từ cổng vào sang đúng cổng ra.</li>
              <li>Tra cứu bảng chuyển tiếp cho từng gói; tốc độ phụ thuộc thiết bị.</li>
              <li>Tra cứu <strong>Bảng chuyển tiếp</strong>.</li>
            </ul>
          </div>
        </div>
        <div class="sg-tip"><strong>Ví dụ dễ nhớ:</strong> Định tuyến giống <em>lập lộ trình trên Google Maps</em> trước khi đi; Chuyển tiếp giống <em>rẽ đúng làn tại mỗi ngã tư</em>.</div>
      </div>

      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Kiến trúc 4 thành phần của Router</h3><span class="sg-pill sg-pill-amber">Phần cứng + Phần mềm</span></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 460 175" xmlns="http://www.w3.org/2000/svg">
            <rect x="130" y="8" width="200" height="36" rx="8" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.8"/>
            <text x="230" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">4. Bộ xử lý định tuyến</text>
            <text x="230" y="37" text-anchor="middle" font-size="9.5" fill="#1D4ED8">Routing Processor (Control Plane · ms)</text>
            <line x1="230" y1="44" x2="230" y2="66" stroke="#1D4ED8" stroke-width="1.6" stroke-dasharray="4 3"/>
            <polygon points="226,64 234,64 230,70" fill="#1D4ED8"/>

            <rect x="10" y="66" width="110" height="96" rx="8" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.6"/>
            <text x="65" y="84" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">1. Cổng vào</text>
            <text x="65" y="97" text-anchor="middle" font-size="9" fill="#1D4ED8">(Input Ports)</text>
            <rect x="20" y="106" width="90" height="20" rx="4" fill="#FFFFFF" stroke="#3B82F6"/>
            <text x="65" y="119" text-anchor="middle" font-size="9" fill="#0B2C7A">Tra Forwarding Table</text>
            <rect x="20" y="132" width="90" height="20" rx="4" fill="#FFFFFF" stroke="#3B82F6"/>
            <text x="65" y="145" text-anchor="middle" font-size="9" fill="#0B2C7A">Hàng đợi vào</text>

            <rect x="155" y="72" width="150" height="84" rx="10" fill="#0B2C7A"/>
            <text x="230" y="104" text-anchor="middle" font-size="11" font-weight="700" fill="#FFFFFF">2. Mạng chuyển mạch</text>
            <text x="230" y="119" text-anchor="middle" font-size="9.5" fill="#EFF6FF">Switching Fabric</text>
            <text x="230" y="136" text-anchor="middle" font-size="8.5" fill="#93C5FD">Memory · Bus · Crossbar</text>

            <rect x="340" y="66" width="110" height="96" rx="8" fill="#ECFDF5" stroke="#10B981" stroke-width="1.6"/>
            <text x="395" y="84" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">3. Cổng ra</text>
            <text x="395" y="97" text-anchor="middle" font-size="9" fill="#047857">(Output Ports)</text>
            <rect x="350" y="106" width="90" height="20" rx="4" fill="#FFFFFF" stroke="#10B981"/>
            <text x="395" y="119" text-anchor="middle" font-size="9" fill="#065F46">Bộ đệm (Buffer)</text>
            <rect x="350" y="132" width="90" height="20" rx="4" fill="#FFFFFF" stroke="#10B981"/>
            <text x="395" y="145" text-anchor="middle" font-size="9" fill="#065F46">Lập lịch (Scheduling)</text>

            <path d="M120 114 L152 114" stroke="#1D4ED8" stroke-width="2.2"/>
            <polygon points="150,110 156,114 150,118" fill="#1D4ED8"/>
            <path d="M305 114 L337 114" stroke="#10B981" stroke-width="2.2"/>
            <polygon points="335,110 341,114 335,118" fill="#10B981"/>
          </svg>
        </div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>3 thành phần giao thức của Tầng Mạng Internet</h3><span class="sg-pill sg-pill-blue">Có mặt ở mọi Host &amp; Router</span></div>
        <div class="sg-grid-3">
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-blue">Giao thức IP</span>
            <p>Quy định <strong>khuôn dạng Datagram</strong>, quy tắc đánh địa chỉ IPv4/IPv6 và xử lý gói tin (Best-effort, không kết nối).</p>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-amber">Giao thức ICMP</span>
            <p><strong>Báo lỗi tầng mạng</strong> (Destination Unreachable, TTL hết hạn) và kiểm tra kết nối qua lệnh <code>ping</code>, <code>tracert</code>.</p>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-green">Giao thức Định tuyến</span>
            <p>Trao đổi thông tin đường đi giữa các Router (<strong>RIP, OSPF, BGP</strong>) để tự động cập nhật <em>Forwarding Table</em>.</p>
          </div>
        </div>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">04</span><h3>Tra cứu Bảng chuyển tiếp (Longest Prefix)</h3></div>
        <table class="sg-table">
          <thead><tr><th>Tiền tố địa chỉ đích</th><th>Cổng ra (Interface)</th></tr></thead>
          <tbody>
            <tr><td><code>11001000 00010111 00010***</code></td><td><span class="sg-pill sg-pill-blue">Cổng 0</span></td></tr>
            <tr><td><code>11001000 00010111 00011000</code></td><td><span class="sg-pill sg-pill-green">Cổng 1</span></td></tr>
            <tr><td><code>11001000 00010111 00011***</code></td><td><span class="sg-pill sg-pill-amber">Cổng 2</span></td></tr>
            <tr><td><code>Default (0.0.0.0/0)</code></td><td><span class="sg-pill sg-pill-red">Cổng 3</span></td></tr>
          </tbody>
        </table>
        <div class="sg-warn"><strong>Quy tắc:</strong> Khi nhiều dòng cùng khớp địa chỉ đích, Router chọn dòng có <strong>tiền tố khớp dài nhất</strong> (Longest Prefix Matching).</div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH04-02: Địa chỉ IPv4, Phân lớp A/B/C/D/E & IP Public vs Private
  // ==========================================================================
  {
    id: "CH04-02",
    chapter: "ch4",
    chapterLabel: "Chương 4: Tầng mạng",
    title: "Địa chỉ IPv4, Phân lớp A/B/C/D/E & IP Public vs Private",
    subtitle: "32-bit (4 Octet) định danh Interface · 5 lớp địa chỉ & 3 dải IP nội bộ phải thuộc lòng",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='2' y='4' width='20' height='16' rx='2'/><path d='M6 12h.01M10 12h.01M14 12h.01M18 12h.01'/><path d='M2 9h20'/></svg>",
    keywords: ["IPv4", "32-bit", "Octet", "Phân lớp", "IP Private", "Loopback", "Broadcast"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Cấu trúc IPv4 32-bit &amp; Interface</h3></div>
        <div class="sg-packet">
          <div class="sg-field" style="flex:1"><strong>Octet 1</strong><span>8 bit (0–255)</span></div>
          <div class="sg-field" style="flex:1"><strong>Octet 2</strong><span>8 bit (0–255)</span></div>
          <div class="sg-field" style="flex:1"><strong>Octet 3</strong><span>8 bit (0–255)</span></div>
          <div class="sg-field" style="flex:1"><strong>Octet 4</strong><span>8 bit (0–255)</span></div>
        </div>
        <ul class="sg-list">
          <li>IPv4 dài <strong>32 bit = 4 Byte</strong>, viết thập phân có chấm (VD: <code>192.168.1.10</code>).</li>
          <li>Địa chỉ IP gắn với <strong>Giao diện mạng (Interface)</strong>: Host thường có 1–2 Interface; <strong>Router có nhiều Interface</strong> (mỗi cổng 1 IP riêng).</li>
          <li>Gồm 2 phần: <code>Network_ID</code> (N bit cao) + <code>Host_ID</code> (H bit thấp, N + H = 32).</li>
        </ul>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Phân lớp IPv4 kiểu cũ (Classful — kiến thức lịch sử)</h3><span class="sg-pill sg-pill-blue">CIDR hiện dùng</span></div>
        <table class="sg-table">
          <thead><tr><th>Lớp</th><th>Bit đầu</th><th>Dải Octet 1</th><th>Mask mặc định</th><th>Số mạng / Host mỗi mạng</th></tr></thead>
          <tbody>
            <tr><td><span class="sg-pill sg-pill-blue">Lớp A</span></td><td><code>0</code></td><td><strong>0 – 127</strong> (1–126 dùng)</td><td><code>/8</code> (255.0.0.0)</td><td>2⁷−2 = 126 mạng · <strong>2²⁴−2</strong> (~16,7tr) host</td></tr>
            <tr><td><span class="sg-pill sg-pill-green">Lớp B</span></td><td><code>10</code></td><td><strong>128 – 191</strong></td><td><code>/16</code> (255.255.0.0)</td><td>2¹⁴ = 16.384 mạng · <strong>2¹⁶−2</strong> (65.534) host</td></tr>
            <tr><td><span class="sg-pill sg-pill-amber">Lớp C</span></td><td><code>110</code></td><td><strong>192 – 223</strong></td><td><code>/24</code> (255.255.255.0)</td><td>2²¹ ≈ 2tr mạng · <strong>2⁸−2</strong> (254) host</td></tr>
            <tr><td><span class="sg-pill sg-pill-purple">Lớp D</span></td><td><code>1110</code></td><td><strong>224 – 239</strong></td><td>Không chia</td><td>Dành cho truyền nhóm (<strong>Multicast</strong>)</td></tr>
            <tr><td><span class="sg-pill sg-pill-red">Lớp E</span></td><td><code>1111</code></td><td><strong>240 – 255</strong></td><td>Không chia</td><td>Dự phòng nghiên cứu (<strong>Reserved</strong>)</td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>3 dải IP Private (Nội bộ) &amp; Loopback</h3><span class="sg-pill sg-pill-red">Hay hỏi thi!</span></div>
        <table class="sg-table">
          <thead><tr><th>Loại</th><th>Dải địa chỉ IP</th><th>Ghi chú</th></tr></thead>
          <tbody>
            <tr><td><strong>Private Lớp A</strong></td><td><code>10.0.0.0 – 10.255.255.255</code></td><td><code>10.0.0.0/8</code></td></tr>
            <tr><td><strong>Private Lớp B</strong></td><td><code>172.16.0.0 – 172.31.255.255</code></td><td><code>172.16.0.0/12</code></td></tr>
            <tr><td><strong>Private Lớp C</strong></td><td><code>192.168.0.0 – 192.168.255.255</code></td><td><code>192.168.0.0/16</code></td></tr>
            <tr><td><strong>Loopback</strong></td><td><code>127.0.0.0 – 127.255.255.255</code></td><td>Kiểm tra card mạng (<code>127.0.0.1</code>)</td></tr>
          </tbody>
        </table>
        <div class="sg-tip"><strong>Public vs Private:</strong> IP Public duy nhất toàn cầu &amp; định tuyến được trên Internet; IP Private dùng trong LAN, ra Internet qua <strong>NAT</strong>.</div>
      </div>

      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">04</span><h3>3 loại địa chỉ trong mọi Mạng / Mạng con</h3></div>
        <div class="sg-flex-col">
          <div class="sg-bad-row"><strong>1. Địa chỉ Mạng (Network Address):</strong> Toàn bộ bit phần Host = <code>0</code>. Đại diện cho cả mạng — <em>KHÔNG gán cho máy trạm</em>.</div>
          <div class="sg-ok-row"><strong>2. Địa chỉ Máy trạm (Valid Host IP):</strong> Nằm giữa địa chỉ Mạng và Broadcast. Số host gán được = <strong>2<sup>H</sup> − 2</strong>.</div>
          <div class="sg-bad-row"><strong>3. Địa chỉ Quảng bá (Broadcast Address):</strong> Toàn bộ bit phần Host = <code>1</code>. Gửi tới mọi máy trong mạng — <em>KHÔNG gán cho máy trạm</em>.</div>
        </div>
        <div class="sg-warn"><strong>Kiểm nhanh:</strong> <code>172.19.255.18</code> &rarr; Lớp B Private; <code>150.100.255.255</code> &rarr; Lớp B Public; <code>127.34.25.189</code> &rarr; Loopback!</div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH04-03: CIDR (Không phân lớp), Subnet Mask & Phép toán AND
  // ==========================================================================
  {
    id: "CH04-03",
    chapter: "ch4",
    chapterLabel: "Chương 4: Tầng mạng",
    title: "CIDR (Không phân lớp), Subnet Mask & Phép toán AND",
    subtitle: "Xóa bỏ ranh giới /8, /16, /24 cứng nhắc · Tìm địa chỉ mạng bằng Bitwise AND",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 7h16M4 12h10M4 17h6'/><circle cx='17' cy='15' r='3'/><path d='M20 18l1.5 1.5'/></svg>",
    keywords: ["CIDR", "Subnet Mask", "Bitwise AND", "Prefix", "/20", "/25", "/26", "/27"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Từ Phân lớp sang CIDR (a.b.c.d/x)</h3></div>
        <ul class="sg-list">
          <li><strong>Hạn chế phân lớp:</strong> Tổ chức cần 500 host: Lớp C (254) quá nhỏ, Lớp B (65.534) lãng phí &gt; 65.000 IP!</li>
          <li><strong>CIDR (Classless Inter-Domain Routing):</strong> Phần mạng dài tùy ý <code>x</code> bit (<code>0 ≤ x ≤ 32</code>), viết dạng <strong><code>a.b.c.d/x</code></strong>.</li>
          <li><strong>Subnet Mask:</strong> Chuỗi 32 bit gồm <strong><code>x</code> bit <code>1</code></strong> liên tiếp (phần Network) theo sau bởi <strong><code>32−x</code> bit <code>0</code></strong> (phần Host).</li>
        </ul>
        <div class="sg-formula">Địa chỉ Mạng = IP_Host &nbsp;<strong>AND</strong>&nbsp; Subnet_Mask</div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Ví dụ phép AND nhị phân: 144.28.16.17/20</h3><span class="sg-pill sg-pill-green">Chuẩn bài giảng</span></div>
        <div class="sg-code">IP   144.28.16.17  = 10010000 . 00011100 . 0001|0000 . 00010001
Mask /20           = 11111111 . 11111111 . 1111|0000 . 00000000  (255.255.240.0)
───────────────────────────────────────────────────────────────────────────────
AND  Network ID    = 10010000 . 00011100 . 0001|0000 . 00000000  = 144.28.16.0/20</div>
        <div class="sg-grid-3">
          <div class="sg-mini-card"><strong>Network ID</strong><br/><code>144.28.16.0/20</code></div>
          <div class="sg-mini-card"><strong>Dải Host hợp lệ</strong><br/><code>144.28.16.1 – .31.254</code></div>
          <div class="sg-mini-card"><strong>Broadcast</strong><br/><code>144.28.31.255</code></div>
        </div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Bài tập nhận diện nhanh /25, /26, /27 (Trang 20–21)</h3><span class="sg-pill sg-pill-amber">Bẫy thi kinh điển</span></div>
        <table class="sg-table">
          <thead><tr><th>Địa chỉ IP/x</th><th>Bước nhảy M</th><th>Các mốc mạng</th><th>Phân loại chính xác</th></tr></thead>
          <tbody>
            <tr><td><code>203.178.142.130/27</code></td><td>2⁵ = <strong>32</strong></td><td>0, 32, 64, 96, 128...</td><td><span class="sg-pill sg-pill-green">Host</span> (Mạng: <code>.128/27</code>)</td></tr>
            <tr><td><code>133.27.4.128/26</code></td><td>2⁶ = <strong>64</strong></td><td>0, 64, 128, 192</td><td><span class="sg-pill sg-pill-blue">Địa chỉ Mạng</span></td></tr>
            <tr><td><code>133.27.4.160/26</code></td><td>2⁶ = <strong>64</strong></td><td>128 .. 191</td><td><span class="sg-pill sg-pill-green">Host</span> (BC: <code>.191</code>)</td></tr>
            <tr><td><code>203.178.142.128/25</code></td><td>2⁷ = <strong>128</strong></td><td>0, 128</td><td><span class="sg-pill sg-pill-blue">Địa chỉ Mạng</span> (Mạng 2)</td></tr>
            <tr><td><code>203.178.142.127/25</code></td><td>2⁷ = <strong>128</strong></td><td>0 .. 127</td><td><span class="sg-pill sg-pill-red">Broadcast</span> (Mạng 1)</td></tr>
            <tr><td><code>203.178.142.128/24</code></td><td>2⁸ = <strong>256</strong></td><td>0 .. 255</td><td><span class="sg-pill sg-pill-green">Host</span> (Mask /24!)</td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">04</span><h3>Quy tắc nhẩm 8 giá trị Octet Mask</h3></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 380 120" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="10" width="44" height="44" rx="6" fill="#0B2C7A"/><text x="28" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">128</text><text x="28" y="45" text-anchor="middle" font-size="9" fill="#93C5FD">1 bit</text>
            <rect x="53" y="10" width="44" height="44" rx="6" fill="#1D4ED8"/><text x="75" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">192</text><text x="75" y="45" text-anchor="middle" font-size="9" fill="#DBEAFE">2 bit</text>
            <rect x="100" y="10" width="44" height="44" rx="6" fill="#1D4ED8"/><text x="122" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">224</text><text x="122" y="45" text-anchor="middle" font-size="9" fill="#DBEAFE">3 bit</text>
            <rect x="147" y="10" width="44" height="44" rx="6" fill="#3B82F6"/><text x="169" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">240</text><text x="169" y="45" text-anchor="middle" font-size="9" fill="#EFF6FF">4 bit</text>
            <rect x="194" y="10" width="44" height="44" rx="6" fill="#3B82F6"/><text x="216" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">248</text><text x="216" y="45" text-anchor="middle" font-size="9" fill="#EFF6FF">5 bit</text>
            <rect x="241" y="10" width="44" height="44" rx="6" fill="#10B981"/><text x="263" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">252</text><text x="263" y="45" text-anchor="middle" font-size="9" fill="#ECFDF5">6 bit</text>
            <rect x="288" y="10" width="42" height="44" rx="6" fill="#F59E0B"/><text x="309" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">254</text><text x="309" y="45" text-anchor="middle" font-size="9" fill="#FFFBEB">7 bit</text>
            <rect x="333" y="10" width="41" height="44" rx="6" fill="#EF4444"/><text x="353" y="29" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">255</text><text x="353" y="45" text-anchor="middle" font-size="9" fill="#FEF2F2">8 bit</text>
            <text x="190" y="80" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Mẹo: Bước nhảy M = 256 − giá trị Octet Mask</text>
            <text x="190" y="99" text-anchor="middle" font-size="9.5" fill="#475569">VD: /26 (255.255.255.192) → M = 256 − 192 = 64</text>
          </svg>
        </div>
        <div class="sg-tip">Chỉ cần nhớ dãy <code>128, 192, 224, 240, 248, 252</code> là đổi được mọi Subnet Mask trong 3 giây!</div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH04-04: Kỹ thuật Chia mạng con (Subnetting 3 bước & Tính nhanh lớp C)
  // ==========================================================================
  {
    id: "CH04-04",
    chapter: "ch4",
    chapterLabel: "Chương 4: Tầng mạng",
    title: "Kỹ thuật Chia mạng con (Subnetting 3 bước & Tính nhanh lớp C)",
    subtitle: "Mượn s bit từ Host_ID · Bảng tra nhanh /25 → /30 · Giải mẫu 192.168.0.0/24 chia 16 mạng con",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='9' y='2' width='6' height='5' rx='1'/><rect x='2' y='17' width='6' height='5' rx='1'/><rect x='9' y='17' width='6' height='5' rx='1'/><rect x='16' y='17' width='6' height='5' rx='1'/><path d='M12 7v5M5 17v-5h14v5'/></svg>",
    keywords: ["Subnetting", "Chia mạng con", "Mượn bit", "Lớp C", "Bước nhảy", "/28"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Quy trình Subnetting 3 bước chuẩn</h3></div>
        <div class="sg-timeline">
          <div class="sg-step"><strong>Bước 1 — Chọn số bit mượn s:</strong> Từ <code>H</code> bit Host, mượn <code>s</code> bit cao nhất sao cho <strong>2<sup>s</sup> ≥ K</strong> (số mạng con cần). Với subnet thông thường cần ít nhất 2 host dùng được, giữ <strong>H − s ≥ 2</strong>; /31 là ngoại lệ cho point-to-point.</div>
          <div class="sg-step"><strong>Bước 2 — Tính thông số mới:</strong> Mask mới <code>/(N + s)</code>; số mạng con = <strong>2<sup>s</sup></strong>; số bit Host còn lại <code>H' = H − s</code>; số Host/mạng = <strong>2<sup>H'</sup> − 2</strong>.</div>
          <div class="sg-step"><strong>Bước 3 — Liệt kê dải địa chỉ:</strong> Bước nhảy <code>M = 2<sup>H'</sup></code> (lớp C). Mạng con thứ <code>i</code> (<code>i = 1..2<sup>s</sup></code>):</div>
        </div>
        <div class="sg-formula">Net: (i−1)·M &nbsp;|&nbsp; First: (i−1)·M+1 &nbsp;|&nbsp; Last: i·M−2 &nbsp;|&nbsp; BC: i·M−1</div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Bảng tra nhanh Chia mạng con Lớp C (/25 → /30)</h3><span class="sg-pill sg-pill-blue">H = 8 bit</span></div>
        <table class="sg-table">
          <thead><tr><th>Prefix</th><th>Subnet Mask</th><th>Mượn s</th><th>Số mạng (2<sup>s</sup>)</th><th>Bước nhảy M</th><th>Host/mạng (M−2)</th></tr></thead>
          <tbody>
            <tr><td><code>/25</code></td><td><code>255.255.255.128</code></td><td>1 bit</td><td><strong>2</strong></td><td>128</td><td>126</td></tr>
            <tr><td><code>/26</code></td><td><code>255.255.255.192</code></td><td>2 bit</td><td><strong>4</strong></td><td>64</td><td>62</td></tr>
            <tr><td><code>/27</code></td><td><code>255.255.255.224</code></td><td>3 bit</td><td><strong>8</strong></td><td>32</td><td>30</td></tr>
            <tr><td><code>/28</code></td><td><code>255.255.255.240</code></td><td>4 bit</td><td><strong>16</strong></td><td>16</td><td>14</td></tr>
            <tr><td><code>/29</code></td><td><code>255.255.255.248</code></td><td>5 bit</td><td><strong>32</strong></td><td>8</td><td>6</td></tr>
            <tr><td><code>/30</code></td><td><code>255.255.255.252</code></td><td>6 bit</td><td><strong>64</strong></td><td>4</td><td>2 (Point-to-Point)</td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Ví dụ giải chi tiết: Chia 192.168.0.0/24 thành 16 mạng con</h3><span class="sg-pill sg-pill-green">s = 4 · Mask /28 · M = 16 · 14 host/mạng</span></div>
        <div class="sg-grid-2">
          <div>
            <ul class="sg-list">
              <li>Cần <code>K = 16</code> mạng con &rarr; <code>2<sup>s</sup> = 16 &rArr; <strong>s = 4 bit</strong></code> (<code>4 ≤ 8 − 2</code> thỏa mãn).</li>
              <li>Subnet Mask mới: <code>/(24 + 4) = <strong>/28</strong></code> = <code>255.255.255.240</code>.</li>
              <li>Bit Host còn lại: <code>H' = 8 − 4 = 4 bit</code> &rArr; Bước nhảy <code>M = 2⁴ = <strong>16</strong></code>, mỗi mạng có <code>16 − 2 = <strong>14 hosts</strong></code>.</li>
            </ul>
            <div class="sg-warn"><strong>Lưu ý Lớp B (VD 139.12.0.0/16 chia 5 mạng):</strong> Mượn <code>s = 3</code> &rarr; <code>/19</code> (<code>255.255.224.0</code>), bước nhảy ở <strong>Octet 3</strong> là <code>2<sup>24−19</sup> = 32</code>!</div>
          </div>
          <table class="sg-table">
            <thead><tr><th>Mạng i</th><th>Địa chỉ Mạng</th><th>Dải Host hợp lệ</th><th>Broadcast</th></tr></thead>
            <tbody>
              <tr><td><strong>i = 1</strong></td><td><code>192.168.0.0/28</code></td><td><code>.1 – .14</code></td><td><code>192.168.0.15</code></td></tr>
              <tr><td><strong>i = 2</strong></td><td><code>192.168.0.16/28</code></td><td><code>.17 – .30</code></td><td><code>192.168.0.31</code></td></tr>
              <tr><td><strong>i = 3</strong></td><td><code>192.168.0.32/28</code></td><td><code>.33 – .46</code></td><td><code>192.168.0.47</code></td></tr>
              <tr><td><strong>...</strong></td><td><code>... (+16 mỗi mạng)</code></td><td><code>...</code></td><td><code>...</code></td></tr>
              <tr><td><strong>i = 16</strong></td><td><code>192.168.0.240/28</code></td><td><code>.241 – .254</code></td><td><code>192.168.0.255</code></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH04-05: Cấp phát IP động DHCP (DORA) & Phân cấp IP ISP/ICANN
  // ==========================================================================
  {
    id: "CH04-05",
    chapter: "ch4",
    chapterLabel: "Chương 4: Tầng mạng",
    title: "Cấp phát IP động DHCP (DORA) & Phân cấp IP ISP/ICANN",
    subtitle: "Quy trình Plug-and-Play 4 bước trên UDP 67/68 · Gom tuyến phân cấp CIDR của ISP & ICANN",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M12 2v6M12 16v6M4.93 4.93l4.24 4.24M14.83 14.83l4.24 4.24M2 12h6M16 12h6'/></svg>",
    keywords: ["DHCP", "DORA", "Discover", "Offer", "Request", "ACK", "ICANN", "ISP", "CIDR"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Quy trình 4 bước DHCP (D – O – R – A)</h3><span class="sg-pill sg-pill-blue">UDP Port 68 ↔ 67</span></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 500 225" xmlns="http://www.w3.org/2000/svg">
            <rect x="20" y="6" width="120" height="32" rx="7" fill="#0B2C7A"/>
            <text x="80" y="21" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF">DHCP Client</text>
            <text x="80" y="33" text-anchor="middle" font-size="8.5" fill="#93C5FD">Chưa có IP (Port 68)</text>
            <rect x="360" y="6" width="120" height="32" rx="7" fill="#10B981"/>
            <text x="420" y="21" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF">DHCP Server</text>
            <text x="420" y="33" text-anchor="middle" font-size="8.5" fill="#ECFDF5">223.1.2.5 (Port 67)</text>

            <line x1="80" y1="38" x2="80" y2="215" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3"/>
            <line x1="420" y1="38" x2="420" y2="215" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3"/>

            <line x1="86" y1="68" x2="410" y2="82" stroke="#1D4ED8" stroke-width="2.2"/>
            <polygon points="407,77 416,82 407,86" fill="#1D4ED8"/>
            <text x="250" y="62" text-anchor="middle" font-size="10" font-weight="700" fill="#1D4ED8">1. DHCP Discover (Broadcast)</text>
            <text x="250" y="74" text-anchor="middle" font-size="8.5" fill="#475569">src: 0.0.0.0:68 → dest: 255.255.255.255:67 | yiaddr: 0.0.0.0</text>

            <line x1="414" y1="112" x2="90" y2="126" stroke="#10B981" stroke-width="2.2"/>
            <polygon points="93,121 84,126 93,130" fill="#10B981"/>
            <text x="250" y="106" text-anchor="middle" font-size="10" font-weight="700" fill="#047857">2. DHCP Offer (Đề xuất IP)</text>
            <text x="250" y="118" text-anchor="middle" font-size="8.5" fill="#475569">src: 223.1.2.5:67 → dest: 255.255.255.255:68 | yiaddr: 223.1.2.4, Lease 3600s</text>

            <line x1="86" y1="154" x2="410" y2="168" stroke="#F59E0B" stroke-width="2.2"/>
            <polygon points="407,163 416,168 407,172" fill="#F59E0B"/>
            <text x="250" y="148" text-anchor="middle" font-size="10" font-weight="700" fill="#B45309">3. DHCP Request (Chấp nhận IP)</text>
            <text x="250" y="160" text-anchor="middle" font-size="8.5" fill="#475569">src: 0.0.0.0:68 → dest: 255.255.255.255:67 | Xin nhận 223.1.2.4</text>

            <line x1="414" y1="196" x2="90" y2="210" stroke="#0B2C7A" stroke-width="2.2"/>
            <polygon points="93,205 84,210 93,214" fill="#0B2C7A"/>
            <text x="250" y="190" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">4. DHCP ACK (Xác nhận cấp phát)</text>
            <text x="250" y="202" text-anchor="middle" font-size="8.5" fill="#475569">Cấp IP + Subnet Mask + Default Gateway + Local DNS Server</text>
          </svg>
        </div>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>DHCP cấp những thông số gì?</h3></div>
        <ul class="sg-list">
          <li><strong>Địa chỉ IPv4</strong> tạm thời (có thời hạn thuê <em>Lease Time</em>).</li>
          <li><strong>Subnet Mask</strong> xác định mạng con cục bộ.</li>
          <li><strong>Default Gateway</strong> (IP của Router chặng đầu ra ngoài).</li>
          <li><strong>Local DNS Server</strong> (tên miền &amp; IP máy chủ phân giải DNS).</li>
        </ul>
        <div class="sg-tip"><strong>Ưu điểm:</strong> Tự động hóa <em>Plug-and-Play</em>, tái sử dụng địa chỉ IP khi thiết bị rời mạng (rất cần cho WiFi di động).</div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Phân cấp khối CIDR: ISP chia 200.23.16.0/20 cho 8 tổ chức</h3><span class="sg-pill sg-pill-green">Route Aggregation</span></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 500 112" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="34" width="145" height="44" rx="8" fill="#0B2C7A"/>
            <text x="82" y="53" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF">Fly-By-Night ISP</text>
            <text x="82" y="68" text-anchor="middle" font-size="9.5" fill="#93C5FD">200.23.16.0/20</text>
            <line x1="155" y1="56" x2="195" y2="20" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="155" y1="56" x2="195" y2="46" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="155" y1="56" x2="195" y2="72" stroke="#3B82F6" stroke-width="1.5"/>
            <line x1="155" y1="56" x2="195" y2="96" stroke="#3B82F6" stroke-width="1.5"/>

            <rect x="195" y="8" width="140" height="22" rx="4" fill="#EFF6FF" stroke="#3B82F6"/><text x="265" y="23" text-anchor="middle" font-size="9" font-weight="600" fill="#0B2C7A">Org 0: 200.23.16.0/23</text>
            <rect x="195" y="35" width="140" height="22" rx="4" fill="#EFF6FF" stroke="#3B82F6"/><text x="265" y="50" text-anchor="middle" font-size="9" font-weight="600" fill="#0B2C7A">Org 1: 200.23.18.0/23</text>
            <rect x="195" y="61" width="140" height="22" rx="4" fill="#EFF6FF" stroke="#3B82F6"/><text x="265" y="76" text-anchor="middle" font-size="9" font-weight="600" fill="#0B2C7A">Org 2: 200.23.20.0/23</text>
            <rect x="195" y="87" width="140" height="22" rx="4" fill="#ECFDF5" stroke="#10B981"/><text x="265" y="102" text-anchor="middle" font-size="9" font-weight="600" fill="#065F46">... Org 7: 200.23.30.0/23</text>

            <rect x="352" y="22" width="140" height="68" rx="8" fill="#FFFBEB" stroke="#F59E0B" stroke-width="1.5"/>
            <text x="422" y="42" text-anchor="middle" font-size="9.5" font-weight="700" fill="#92400E">Quảng bá gom tuyến</text>
            <text x="422" y="57" text-anchor="middle" font-size="8.8" fill="#78350F">ISP chỉ rao 1 tiền tố duy nhất</text>
            <text x="422" y="71" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1D4ED8">200.23.16.0/20</text>
            <text x="422" y="83" text-anchor="middle" font-size="8.2" fill="#78350F">ra toàn cầu → giảm bảng định tuyến</text>
          </svg>
        </div>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">04</span><h3>Vai trò tổ chức ICANN</h3></div>
        <ul class="sg-list">
          <li><strong>IANA (thuộc hệ sinh thái ICANN)</strong> điều phối phân bổ tài nguyên số Internet cho các RIR như APNIC, ARIN, RIPE.</li>
          <li><strong>ICANN phối hợp chính sách và root zone</strong>; các máy chủ root được vận hành bởi nhiều tổ chức độc lập.</li>
          <li><strong>Điều phối hệ thống tên miền cấp cao</strong>; tranh chấp tên miền xử lý theo chính sách/quy trình liên quan.</li>
        </ul>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH04-06: Cấu trúc IPv4 Datagram & Phân mảnh IP qua MTU
  // ==========================================================================
  {
    id: "CH04-06",
    chapter: "ch4",
    chapterLabel: "Chương 4: Tầng mạng",
    title: "Cấu trúc IPv4 Datagram & Phân mảnh IP qua MTU",
    subtitle: "Tiêu đề IPv4 chuẩn 20 Byte · Nguyên tắc chia hết cho 8 & Bài toán mẫu 4000B qua MTU 1500B",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='2' y='4' width='20' height='6' rx='1'/><rect x='2' y='14' width='6' height='6' rx='1'/><rect x='9' y='14' width='6' height='6' rx='1'/><rect x='16' y='14' width='6' height='6' rx='1'/><path d='M12 10v4'/></svg>",
    keywords: ["IPv4 Datagram", "Header 20B", "MTU", "Fragmentation", "Offset", "TTL", "MF"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Khuôn dạng Tiêu đề IPv4 Datagram (Chuẩn 20 Byte = 5 hàng × 32 bit)</h3></div>
        <div class="sg-flex-col">
          <div class="sg-packet">
            <div class="sg-field" style="flex:1"><strong>VER</strong><span>4b (4)</span></div>
            <div class="sg-field" style="flex:1"><strong>IHL</strong><span>4b (5→20B)</span></div>
            <div class="sg-field" style="flex:2"><strong>Type of Service</strong><span>8 bit (QoS)</span></div>
            <div class="sg-field" style="flex:4"><strong>Total Length</strong><span>16 bit (Header + Data)</span></div>
          </div>
          <div class="sg-packet">
            <div class="sg-field" style="flex:4"><strong>Identification (ID)</strong><span>16 bit (Định danh gói gốc)</span></div>
            <div class="sg-field" style="flex:1"><strong>Flags</strong><span>3b (DF,MF)</span></div>
            <div class="sg-field" style="flex:3"><strong>Fragment Offset</strong><span>13 bit (Byte đầu / 8)</span></div>
          </div>
          <div class="sg-packet">
            <div class="sg-field" style="flex:2"><strong>TTL</strong><span>8b (−1 mỗi Router)</span></div>
            <div class="sg-field" style="flex:2"><strong>Protocol</strong><span>8b (TCP=6, UDP=17)</span></div>
            <div class="sg-field" style="flex:4"><strong>Header Checksum</strong><span>16 bit (Kiểm lỗi Header)</span></div>
          </div>
          <div class="sg-packet">
            <div class="sg-field" style="flex:4"><strong>Source IP Address</strong><span>32 bit (IP nguồn)</span></div>
            <div class="sg-field" style="flex:4"><strong>Destination IP Address</strong><span>32 bit (IP đích)</span></div>
          </div>
        </div>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Công thức Phân mảnh IP (MTU)</h3><span class="sg-pill sg-pill-red">Trọng tâm thi!</span></div>
        <div class="sg-formula">Data_mảnh = ⌊(MTU − 20) / 8⌋ × 8</div>
        <ul class="sg-list">
          <li><strong>Bắt buộc:</strong> Mỗi mảnh có <code>20B Header</code> riêng; phần Data (trừ mảnh cuối) phải <strong>chia hết cho 8</strong>.</li>
          <li><strong>ID:</strong> Giữ nguyên ID gói gốc để đích ghép lại.</li>
          <li><strong>Flag MF (More Fragments):</strong> <code>1</code> nếu còn mảnh sau; <code>0</code> ở <strong>mảnh cuối cùng</strong>.</li>
          <li><strong>Offset:</strong> <code>Byte_bắt_đầu_Data / 8</code>.</li>
          <li><strong>Tái hợp (Reassembly):</strong> Chỉ làm tại <strong>Host đích</strong>, KHÔNG làm ở Router!</li>
        </ul>
      </div>

      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Ví dụ kinh điển: Gói IPv4 4000 Byte đi qua liên kết MTU = 1500 Byte</h3><span class="sg-pill sg-pill-green">3980B Data → 3 mảnh (1500B / 1500B / 1040B)</span></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 820 112" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="22" width="185" height="66" rx="8" fill="#0B2C7A"/>
            <text x="100" y="44" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">Gói gốc: 4000 B</text>
            <text x="100" y="61" text-anchor="middle" font-size="9.5" fill="#93C5FD">20B Header + 3980B Data</text>
            <text x="100" y="77" text-anchor="middle" font-size="9" fill="#DBEAFE">ID = x · MF = 0 · Offset = 0</text>

            <path d="M196 55 L240 55" stroke="#EF4444" stroke-width="2.5"/>
            <polygon points="238,50 247,55 238,60" fill="#EF4444"/>
            <text x="220" y="44" text-anchor="middle" font-size="9" font-weight="700" fill="#EF4444">MTU 1500</text>

            <rect x="252" y="14" width="175" height="82" rx="8" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.8"/>
            <text x="339" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Mảnh 1 · Length = 1500 B</text>
            <text x="339" y="50" text-anchor="middle" font-size="9.2" fill="#1D4ED8">20B Hdr + 1480B Data (0..1479)</text>
            <text x="339" y="68" text-anchor="middle" font-size="9.2" font-weight="700" fill="#047857">ID = x · MF = 1</text>
            <text x="339" y="84" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B45309">Offset = 0 / 8 = 0</text>

            <rect x="442" y="14" width="175" height="82" rx="8" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.8"/>
            <text x="529" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Mảnh 2 · Length = 1500 B</text>
            <text x="529" y="50" text-anchor="middle" font-size="9.2" fill="#1D4ED8">20B Hdr + 1480B Data (1480..2959)</text>
            <text x="529" y="68" text-anchor="middle" font-size="9.2" font-weight="700" fill="#047857">ID = x · MF = 1</text>
            <text x="529" y="84" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B45309">Offset = 1480 / 8 = 185</text>

            <rect x="632" y="14" width="180" height="82" rx="8" fill="#ECFDF5" stroke="#10B981" stroke-width="1.8"/>
            <text x="722" y="33" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">Mảnh 3 (Cuối) · Length = 1040 B</text>
            <text x="722" y="50" text-anchor="middle" font-size="9.2" fill="#047857">20B Hdr + 1020B Data (2960..3979)</text>
            <text x="722" y="68" text-anchor="middle" font-size="9.2" font-weight="700" fill="#EF4444">ID = x · MF = 0 (Hết!)</text>
            <text x="722" y="84" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B45309">Offset = 2960 / 8 = 370</text>
          </svg>
        </div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH04-07: Giao thức ICMP & IPv6
  // ==========================================================================
  {
    id: "CH04-07",
    chapter: "ch4",
    chapterLabel: "Chương 4: Tầng mạng",
    title: "Giao thức ICMP & Thế hệ địa chỉ IPv6",
    subtitle: "Báo lỗi tầng mạng & lệnh ping/traceroute · IPv6 128-bit Hex, Header cố định 40 Byte",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M22 12h-4l-3 9L9 3l-3 9H2'/></svg>",
    keywords: ["ICMP", "Ping", "Type", "Code", "TTL", "IPv6", "128-bit", "Header 40B", "ICMPv6"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>ICMP — Giao thức bản tin điều khiển Internet</h3><span class="sg-pill sg-pill-blue">Nằm trong IP Datagram</span></div>
        <p>Gói tin ICMP được đóng gói bên trong phần <strong>Data của IPv4 Datagram</strong> (<code>Protocol = 1</code>), mang cặp trường <code>Type</code> + <code>Code</code> và 8 byte đầu gói IP gây lỗi.</p>
        <table class="sg-table">
          <thead><tr><th>Type</th><th>Code</th><th>Ý nghĩa &amp; Ứng dụng thực tế</th></tr></thead>
          <tbody>
            <tr><td><span class="sg-pill sg-pill-green">0</span></td><td><code>0</code></td><td><strong>Echo Reply</strong> — Phản hồi lệnh <code>ping</code></td></tr>
            <tr><td><span class="sg-pill sg-pill-blue">8</span></td><td><code>0</code></td><td><strong>Echo Request</strong> — Gửi yêu cầu <code>ping</code></td></tr>
            <tr><td><span class="sg-pill sg-pill-red">3</span></td><td><code>0 / 1 / 3</code></td><td><strong>Destination Unreachable</strong> (Mạng / Host / Port không tới được)</td></tr>
            <tr><td><span class="sg-pill sg-pill-amber">11</span></td><td><code>0</code></td><td><strong>TTL Expired</strong> — Hết thời gian sống (cơ chế của <code>traceroute</code>)</td></tr>
            <tr><td><span class="sg-pill sg-pill-purple">12</span></td><td><code>0</code></td><td><strong>Bad IP Header</strong> — Tiêu đề IP bị lỗi tham số</td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Địa chỉ IPv6 128-bit &amp; Quy tắc rút gọn ::</h3><span class="sg-pill sg-pill-green">2¹²⁸ địa chỉ</span></div>
        <ul class="sg-list">
          <li>Gồm <strong>128 bit = 8 nhóm 16-bit</strong> viết bằng số Hexa, cách nhau bởi dấu <code>:</code>.</li>
          <li><strong>Quy tắc 1 (Bỏ số 0 đầu mỗi nhóm):</strong> <code>0ABC → ABC</code>, <code>000A → A</code>, <code>0000 → 0</code>.</li>
          <li><strong>Quy tắc 2 (Nén cụm 0 liên tiếp thành <code>::</code>):</strong> Chỉ được dùng <strong>tối đa 1 lần</strong> trong toàn địa chỉ để tránh mơ hồ!</li>
        </ul>
        <div class="sg-code">Đầy đủ : 2001:0ABC:00AB:000A:0000:0000:0000:1001
Rút gọn: 2001:ABC:AB:A::1001</div>
        <div class="sg-warn"><strong>Bẫy thi:</strong> <code>2001::AB::1</code> là <strong>SAI</strong> vì dùng <code>::</code> tới 2 lần!</div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Cấu trúc Header IPv6 cố định 40 Byte (Tối ưu tốc độ Router)</h3></div>
        <div class="sg-flex-col">
          <div class="sg-packet">
            <div class="sg-field" style="flex:1"><strong>Ver (6)</strong><span>4 bit</span></div>
            <div class="sg-field" style="flex:2"><strong>Traffic Class</strong><span>8 bit</span></div>
            <div class="sg-field" style="flex:5"><strong>Flow Label</strong><span>20 bit (Định danh luồng)</span></div>
          </div>
          <div class="sg-packet">
            <div class="sg-field" style="flex:4"><strong>Payload Length</strong><span>16 bit</span></div>
            <div class="sg-field" style="flex:2"><strong>Next Header</strong><span>8 bit (Tầng trên/Mở rộng)</span></div>
            <div class="sg-field" style="flex:2"><strong>Hop Limit</strong><span>8 bit (= TTL)</span></div>
          </div>
          <div class="sg-packet">
            <div class="sg-field" style="flex:4"><strong>Source Address</strong><span>128 bit (16 Byte)</span></div>
            <div class="sg-field" style="flex:4"><strong>Destination Address</strong><span>128 bit (16 Byte)</span></div>
          </div>
        </div>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">04</span><h3>4 cải tiến đột phá IPv6 so với IPv4</h3></div>
        <div class="sg-flex-col">
          <div class="sg-ok-row"><strong>1. Header cố định 40B:</strong> Bỏ trường Options khỏi header chính &rarr; chuyển tiếp cực nhanh.</div>
          <div class="sg-ok-row"><strong>2. Không phân mảnh tại Router:</strong> Nếu gói quá MTU, Router hủy &amp; gửi <strong>ICMPv6 Packet Too Big</strong>.</div>
          <div class="sg-ok-row"><strong>3. Bỏ Header Checksum:</strong> Giảm thời gian tính toán lại tại mỗi chặng Router.</div>
          <div class="sg-ok-row"><strong>4. ICMPv6 &amp; Tunneling:</strong> Tích hợp quản lý nhóm Multicast; chuyển đổi từ IPv4 qua đường hầm <em>Tunneling</em>.</div>
        </div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH04-08: Định tuyến – Dijkstra (Link-State), Bellman-Ford (Distance-Vector) & IGP/EGP
  // ==========================================================================
  {
    id: "CH04-08",
    chapter: "ch4",
    chapterLabel: "Chương 4: Tầng mạng",
    title: "Định tuyến: Dijkstra (Link-State), Bellman-Ford (DV) & IGP/EGP",
    subtitle: "Định tuyến Tĩnh vs Động · Bảng chạy từng bước Dijkstra · Phân cấp IGP (RIP/OSPF) & EGP (BGP)",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='5' cy='12' r='2.5'/><circle cx='12' cy='5' r='2.5'/><circle cx='12' cy='19' r='2.5'/><circle cx='19' cy='12' r='2.5'/><path d='M7 10.5l3.5-3.5M7 13.5l3.5 3.5M14 6.5l3.5 3.5M14 17.5l3.5-3.5'/></svg>",
    keywords: ["Dijkstra", "Link-State", "Bellman-Ford", "Distance-Vector", "IGP", "EGP", "RIP", "OSPF", "BGP"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Link-State (Dijkstra): Bảng chạy từ u tới v, w, x, y, z</h3><span class="sg-pill sg-pill-blue">Biết toàn bản đồ</span></div>
        <div class="sg-formula">D(v) = min { D(v), &nbsp;D(w) + c(w, v) } &nbsp;·&nbsp; Chọn w ∉ N' có D(w) nhỏ nhất</div>
        <table class="sg-table">
          <thead><tr><th>Bước</th><th>N'</th><th>D(v),p(v)</th><th>D(w),p(w)</th><th>D(x),p(x)</th><th>D(y),p(y)</th><th>D(z),p(z)</th></tr></thead>
          <tbody>
            <tr><td><strong>0</strong></td><td><code>u</code></td><td>2, u</td><td>5, u</td><td><strong>[1, u]</strong></td><td>∞</td><td>∞</td></tr>
            <tr><td><strong>1</strong></td><td><code>ux</code></td><td>2, u</td><td>4, x</td><td>—</td><td><strong>[2, x]</strong></td><td>∞</td></tr>
            <tr><td><strong>2</strong></td><td><code>uxy</code></td><td><strong>[2, u]</strong></td><td>3, y</td><td>—</td><td>—</td><td>4, y</td></tr>
            <tr><td><strong>3</strong></td><td><code>uxyv</code></td><td>—</td><td><strong>[3, y]</strong></td><td>—</td><td>—</td><td>4, y</td></tr>
            <tr><td><strong>4</strong></td><td><code>uxyvw</code></td><td>—</td><td>—</td><td>—</td><td>—</td><td><strong>[4, y]</strong></td></tr>
            <tr><td><strong>5</strong></td><td><code>uxyvwz</code></td><td colspan="5"><strong>Hoàn tất!</strong> Đường ngắn nhất <code>u → z</code>: <code>u → x → y → z</code> (chi phí 4)</td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Distance-Vector (Bellman-Ford)</h3><span class="sg-pill sg-pill-amber">Phân tán · Cục bộ</span></div>
        <div class="sg-formula">d<sub>x</sub>(y) = min<sub>v</sub> { c(x, v) + d<sub>v</sub>(y) }</div>
        <ul class="sg-list">
          <li>Mỗi nút <strong>chỉ biết chi phí tới láng giềng trực tiếp</strong> và trao đổi vector khoảng cách định kỳ.</li>
          <li><strong>Định tuyến Tĩnh vs Động:</strong> Tĩnh do admin cấu hình tay (ổn định, mạng nhỏ); Động tự cập nhật khi đứt cáp/thay đổi tải.</li>
          <li><strong>Hạn chế DV:</strong> Hội tụ chậm khi tin xấu (vấn đề <em>Count-to-Infinity</em>).</li>
        </ul>
      </div>

      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Định tuyến phân cấp trên Internet: IGP (Trong AS) vs EGP (Giữa các AS)</h3><span class="sg-pill sg-pill-green">AS = Hệ tự quản</span></div>
        <div class="sg-grid-2">
          <div class="sg-svg-wrap">
            <svg viewBox="0 0 430 112" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="10" width="165" height="92" rx="12" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.6" stroke-dasharray="5 3"/>
              <text x="90" y="27" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">AS 1 · IGP (OSPF / RIP)</text>
              <circle cx="48" cy="64" r="16" fill="#1D4ED8"/><text x="48" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">R1a</text>
              <circle cx="132" cy="64" r="16" fill="#0B2C7A"/><text x="132" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">R1b</text>
              <line x1="64" y1="64" x2="116" y2="64" stroke="#3B82F6" stroke-width="2"/>

              <rect x="257" y="10" width="165" height="92" rx="12" fill="#ECFDF5" stroke="#10B981" stroke-width="1.6" stroke-dasharray="5 3"/>
              <text x="339" y="27" text-anchor="middle" font-size="10" font-weight="700" fill="#065F46">AS 2 · IGP (OSPF / RIP)</text>
              <circle cx="298" cy="64" r="16" fill="#047857"/><text x="298" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">R2a</text>
              <circle cx="382" cy="64" r="16" fill="#10B981"/><text x="382" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">R2b</text>
              <line x1="314" y1="64" x2="366" y2="64" stroke="#10B981" stroke-width="2"/>

              <line x1="148" y1="64" x2="282" y2="64" stroke="#EF4444" stroke-width="2.6"/>
              <rect x="180" y="47" width="70" height="32" rx="6" fill="#FEF2F2" stroke="#EF4444"/>
              <text x="215" y="61" text-anchor="middle" font-size="9.5" font-weight="700" fill="#B91C1C">EGP: BGP</text>
              <text x="215" y="73" text-anchor="middle" font-size="8" fill="#EF4444">Liên miền AS</text>
            </svg>
          </div>
          <table class="sg-table">
            <thead><tr><th>Giao thức</th><th>Nhóm</th><th>Thuật toán / Đặc điểm cốt lõi</th></tr></thead>
            <tbody>
              <tr><td><strong>RIP</strong></td><td><span class="sg-pill sg-pill-blue">IGP</span></td><td><strong>Distance-Vector</strong>, thước đo theo số hop (tối đa 15 hop).</td></tr>
              <tr><td><strong>OSPF</strong></td><td><span class="sg-pill sg-pill-green">IGP</span></td><td><strong>Link-State (Dijkstra)</strong>, hỗ trợ mạng lớn, hội tụ nhanh.</td></tr>
              <tr><td><strong>BGP</strong></td><td><span class="sg-pill sg-pill-red">EGP</span></td><td><strong>Định tuyến liên miền (giữa các AS)</strong> dựa trên chính sách (Policy).</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH05-01: Tổng quan Tầng Liên kết dữ liệu & Card mạng (NIC/Adapter)
  // ==========================================================================
  {
    id: "CH05-01",
    chapter: "ch5",
    chapterLabel: "Chương 5: Tầng liên kết & LAN",
    title: "Tổng quan Tầng Liên kết dữ liệu & Card mạng (NIC / Adapter)",
    subtitle: "Chuyển Datagram giữa 2 nút liền kề (Node-to-Node) dưới dạng Khung tin (Frame)",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='6' width='18' height='12' rx='2'/><path d='M7 10h2v4H7zM11 10h6M11 14h4M6 18v2M10 18v2M14 18v2M18 18v2'/></svg>",
    keywords: ["Tầng liên kết", "Node", "Link", "Frame", "NIC", "Adapter", "Half-duplex", "Full-duplex"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Thuật ngữ cốt lõi &amp; Chế độ truyền</h3></div>
        <ul class="sg-list">
          <li><strong>Nút (Node):</strong> Các thiết bị chạy tầng liên kết — <em>Host</em> và <em>Router</em>.</li>
          <li><strong>Liên kết (Link):</strong> Kênh truyền nối 2 nút liền kề (cáp đồng, cáp quang, sóng WiFi).</li>
          <li><strong>Khung (Frame):</strong> Đơn vị dữ liệu (PDU) tầng liên kết, bọc <code>Datagram</code> bên trong.</li>
        </ul>
        <div class="sg-grid-2">
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-amber">Half-duplex</span>
            <p>Bán song công: 2 đầu đều truyền được nhưng <strong>không đồng thời</strong> (VD: Hub, WiFi).</p>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-green">Full-duplex</span>
            <p>Song công toàn phần: 2 đầu <strong>truyền &amp; nhận cùng lúc</strong> (VD: Switch Ethernet).</p>
          </div>
        </div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>4 dịch vụ chính của Tầng Liên kết dữ liệu</h3><span class="sg-pill sg-pill-blue">Node-to-Node</span></div>
        <div class="sg-grid-2">
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-blue">1. Đóng khung (Framing)</span>
            <p>Bọc gói tin <code>Datagram</code> từ tầng mạng thành <strong>Frame</strong> bằng cách gắn thêm <em>Header</em> (địa chỉ MAC) và <em>Trailer</em> (mã kiểm lỗi CRC).</p>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-purple">2. Truy cập đường truyền (MAC)</span>
            <p>Điều phối quyền phát lên kênh chia sẻ chung (ALOHA, CSMA/CD, Token) và định danh bằng địa chỉ vật lý <strong>MAC 48-bit</strong>.</p>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-amber">3. Điều khiển luồng (Flow Control)</span>
            <p>Điều tốc độ giữa nút gửi và nút nhận liền kề để tránh tràn bộ đệm (Buffer Overflow) tại card mạng thu.</p>
          </div>
          <div class="sg-mini-card">
            <span class="sg-pill sg-pill-green">4. Kiểm soát lỗi (Error Control)</span>
            <p>Phát hiện lỗi bit (Parity, Checksum, <strong>CRC</strong>) và sửa lỗi / truyền lại (<strong>ARQ</strong>) do nhiễu vật lý trên đường truyền.</p>
          </div>
        </div>
      </div>

      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Vị trí cài đặt trên Card mạng (NIC / Adapter) &amp; Đóng gói Datagram → Frame</h3><span class="sg-pill sg-pill-green">Phần cứng (Chip Controller) + Driver</span></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 820 120" xmlns="http://www.w3.org/2000/svg">
            <rect x="10" y="12" width="225" height="96" rx="10" fill="#EFF6FF" stroke="#1D4ED8" stroke-width="1.6"/>
            <text x="122" y="29" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Host Gửi (CPU + Bus → NIC)</text>
            <rect x="24" y="38" width="82" height="28" rx="5" fill="#1D4ED8"/>
            <text x="65" y="56" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">Datagram</text>
            <path d="M108 52 L126 52" stroke="#0B2C7A" stroke-width="2"/>
            <polygon points="124,48 131,52 124,56" fill="#0B2C7A"/>
            <rect x="132" y="36" width="90" height="60" rx="6" fill="#0B2C7A"/>
            <text x="177" y="54" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">Adapter / NIC</text>
            <text x="177" y="69" text-anchor="middle" font-size="8.2" fill="#93C5FD">Đóng khung + CRC</text>
            <text x="177" y="83" text-anchor="middle" font-size="8.2" fill="#DBEAFE">Tầng 2 + Tầng 1</text>

            <path d="M238 66 L278 66" stroke="#10B981" stroke-width="2.4"/>
            <polygon points="276,61 285,66 276,71" fill="#10B981"/>

            <rect x="288" y="34" width="244" height="64" rx="8" fill="#FFFFFF" stroke="#0B2C7A" stroke-width="1.8"/>
            <text x="410" y="25" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Khung tin (Frame) trên liên kết vật lý</text>
            <rect x="296" y="44" width="58" height="44" rx="4" fill="#F59E0B"/>
            <text x="325" y="63" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">Header</text>
            <text x="325" y="77" text-anchor="middle" font-size="8" fill="#FFFBEB">MAC src/dst</text>
            <rect x="358" y="44" width="104" height="44" rx="4" fill="#1D4ED8"/>
            <text x="410" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#FFF">Payload</text>
            <text x="410" y="77" text-anchor="middle" font-size="8.2" fill="#DBEAFE">(IP Datagram)</text>
            <rect x="466" y="44" width="58" height="44" rx="4" fill="#10B981"/>
            <text x="495" y="63" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">Trailer</text>
            <text x="495" y="77" text-anchor="middle" font-size="8" fill="#ECFDF5">EDC / CRC</text>

            <path d="M535 66 L575 66" stroke="#10B981" stroke-width="2.4"/>
            <polygon points="573,61 582,66 573,71" fill="#10B981"/>

            <rect x="585" y="12" width="225" height="96" rx="10" fill="#ECFDF5" stroke="#10B981" stroke-width="1.6"/>
            <text x="697" y="29" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">Host Nhận (NIC → Bus → CPU)</text>
            <rect x="598" y="36" width="90" height="60" rx="6" fill="#047857"/>
            <text x="643" y="54" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">Adapter / NIC</text>
            <text x="643" y="69" text-anchor="middle" font-size="8.2" fill="#ECFDF5">Kiểm CRC &amp; tách</text>
            <text x="643" y="83" text-anchor="middle" font-size="8.2" fill="#A7F3D0">Bỏ lỗi nếu sai!</text>
            <path d="M690 52 L708 52" stroke="#065F46" stroke-width="2"/>
            <polygon points="706,48 713,52 706,56" fill="#065F46"/>
            <rect x="714" y="38" width="82" height="28" rx="5" fill="#1D4ED8"/>
            <text x="755" y="56" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">Datagram</text>
          </svg>
        </div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH05-02: Điều khiển lỗi – EDC, Parity 1D/2D, Checksum & ARQ
  // ==========================================================================
  {
    id: "CH05-02",
    chapter: "ch5",
    chapterLabel: "Chương 5: Tầng liên kết & LAN",
    title: "Điều khiển lỗi: EDC, Parity 1D/2D, Checksum & ARQ",
    subtitle: "Nguyên lý bit dư phát hiện/sửa lỗi (EDC) · Parity 2 chiều tự sửa 1 bit · 3 phiên bản ARQ",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'/><path d='M9 12l2 2 4-4'/></svg>",
    keywords: ["EDC", "Parity 1D", "Parity 2D", "Checksum", "ARQ", "Stop-and-Wait", "Go-Back-N", "Selective Repeat"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Nguyên lý EDC (Error Detection &amp; Correction)</h3></div>
        <div class="sg-packet">
          <div class="sg-field" style="flex:3"><strong>D (Dữ liệu cần bảo vệ)</strong><span>Gồm cả Header tầng trên</span></div>
          <div class="sg-field" style="flex:2"><strong>EDC (Bit dư kiểm lỗi)</strong><span>Parity / Checksum / CRC</span></div>
        </div>
        <ul class="sg-list">
          <li><strong>Bên gửi:</strong> Tính <code>EDC</code> từ <code>D</code> rồi truyền <code>⟨D, EDC⟩</code>.</li>
          <li><strong>Bên nhận:</strong> Kiểm tra lại <code>⟨D', EDC'⟩</code>. Lưu ý: phát hiện lỗi <em>không bao giờ đạt 100%</em> (vẫn có xác suất sót lỗi nếu nhiều bit đảo khớp mã), nhưng <strong>EDC càng dài → độ tin cậy càng cao</strong>.</li>
        </ul>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Parity 1D (Đơn) vs Parity 2D (Hai chiều — Sửa được lỗi 1 bit!)</h3><span class="sg-pill sg-pill-green">Chẵn (Even)</span></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 490 138" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="8" width="185" height="122" rx="8" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.5"/>
            <text x="98" y="25" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Parity đơn 1D (1 bit P)</text>
            <rect x="18" y="36" width="122" height="28" rx="4" fill="#FFF" stroke="#1D4ED8"/>
            <text x="79" y="54" text-anchor="middle" font-size="10.5" font-family="monospace" font-weight="700" fill="#0B2C7A">1 0 1 1 0 1 0</text>
            <rect x="144" y="36" width="34" height="28" rx="4" fill="#10B981"/>
            <text x="161" y="54" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#FFF">0</text>
            <text x="98" y="82" text-anchor="middle" font-size="8.8" fill="#1D4ED8">Tổng số bit 1 = 4 (chẵn) → P = 0</text>
            <text x="98" y="100" text-anchor="middle" font-size="8.5" font-weight="700" fill="#047857">✓ Phát hiện số LẺ bit lỗi</text>
            <text x="98" y="116" text-anchor="middle" font-size="8.5" font-weight="700" fill="#EF4444">✗ Không sửa được · Sót lỗi chẵn</text>

            <rect x="206" y="8" width="278" height="122" rx="8" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
            <text x="345" y="25" text-anchor="middle" font-size="10" font-weight="700" fill="#065F46">Parity hai chiều 2D (Phát hiện &amp; Sửa lỗi 1 bit)</text>
            <g font-family="monospace" font-size="10.5" text-anchor="middle">
              <text x="235" y="48" fill="#0B2C7A">1</text><text x="260" y="48" fill="#0B2C7A">0</text><text x="285" y="48" fill="#0B2C7A">1</text><text x="310" y="48" fill="#0B2C7A">0</text><text x="340" y="48" font-weight="700" fill="#10B981">0</text>
              <rect x="275" y="55" width="20" height="18" rx="3" fill="#FEE2E2" stroke="#EF4444"/>
              <text x="235" y="68" fill="#0B2C7A">1</text><text x="260" y="68" fill="#0B2C7A">1</text><text x="285" y="68" font-weight="700" fill="#EF4444">0</text><text x="310" y="68" fill="#0B2C7A">1</text><text x="340" y="68" font-weight="700" fill="#EF4444">0 ✗</text>
              <text x="235" y="88" fill="#0B2C7A">0</text><text x="260" y="88" fill="#0B2C7A">1</text><text x="285" y="88" fill="#0B2C7A">1</text><text x="310" y="88" fill="#0B2C7A">0</text><text x="340" y="88" font-weight="700" fill="#10B981">0</text>
              <line x1="222" y1="95" x2="352" y2="95" stroke="#94A3B8" stroke-width="1"/>
              <line x1="326" y1="34" x2="326" y2="115" stroke="#94A3B8" stroke-width="1"/>
              <text x="235" y="111" font-weight="700" fill="#10B981">0</text><text x="260" y="111" font-weight="700" fill="#10B981">0</text><text x="285" y="111" font-weight="700" fill="#EF4444">1✗</text><text x="310" y="111" font-weight="700" fill="#10B981">1</text><text x="340" y="111" font-weight="700" fill="#0B2C7A">0</text>
            </g>
            <text x="422" y="54" text-anchor="middle" font-size="8.8" font-weight="700" fill="#EF4444">Sai Hàng 2</text>
            <text x="422" y="69" text-anchor="middle" font-size="8.8" font-weight="700" fill="#EF4444">&amp; Sai Cột 3</text>
            <text x="422" y="88" text-anchor="middle" font-size="8.6" font-weight="700" fill="#065F46">→ Giao điểm (2,3)</text>
            <text x="422" y="103" text-anchor="middle" font-size="8.6" fill="#047857">Đảo 0 → 1 để sửa!</text>
          </svg>
        </div>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Internet Checksum (Tầng 3 &amp; 4)</h3></div>
        <ul class="sg-list">
          <li>Chia dữ liệu thành các từ <strong>16-bit</strong>, cộng bù 1 (tràn bit thì cộng vòng xuống bit cuối) rồi lấy <strong>phần bù 1 (đảo bit)</strong>.</li>
          <li><strong>Phía nhận:</strong> Cộng tất cả các từ 16-bit kể cả Checksum — nếu ra toàn bit <code>1</code> (<code>1111...1111</code>) thì không phát hiện lỗi.</li>
          <li><strong>Ưu/Nhược:</strong> Tính rất nhanh bằng phần mềm, nhưng phát hiện lỗi yếu hơn CRC.</li>
        </ul>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">04</span><h3>3 phiên bản Điều khiển lỗi truyền lại ARQ</h3><span class="sg-pill sg-pill-purple">Automatic Repeat Request</span></div>
        <table class="sg-table">
          <thead><tr><th>Phiên bản ARQ</th><th>Cơ chế truyền &amp; xử lý khi lỗi/mất khung</th><th>Hiệu năng</th></tr></thead>
          <tbody>
            <tr><td><strong>Stop-and-Wait</strong></td><td>Gửi 1 khung, dừng đợi ACK mới gửi tiếp; quá hạn thì gửi lại.</td><td><span class="sg-pill sg-pill-red">Thấp (đợi lâu)</span></td></tr>
            <tr><td><strong>Go-Back-N (GBN)</strong></td><td>Gửi liên tiếp cửa sổ <code>N</code> khung; lỗi khung <code>k</code> phải <strong>gửi lại từ k trở đi</strong>.</td><td><span class="sg-pill sg-pill-amber">Trung bình</span></td></tr>
            <tr><td><strong>Selective Repeat (SR)</strong></td><td>Chỉ <strong>gửi lại đúng khung bị lỗi/mất</strong>; bên nhận lưu đệm các khung đúng sau đó.</td><td><span class="sg-pill sg-pill-green">Hiệu suất tốt; phức tạp hơn</span></td></tr>
          </tbody>
        </table>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH05-03: Mã vòng CRC (Cyclic Redundancy Check) – Phép chia Modulo-2 XOR
  // ==========================================================================
  {
    id: "CH05-03",
    chapter: "ch5",
    chapterLabel: "Chương 5: Tầng liên kết & LAN",
    title: "Mã vòng CRC (Cyclic Redundancy Check) — Phép chia Modulo-2 XOR",
    subtitle: "Trọng tâm bài tập Chương 5 · Công thức R = (D·2ʳ) mod G & Ví dụ chia đầy đủ từng bước",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><circle cx='12' cy='12' r='9'/><path d='M8 12h8M12 8v8'/></svg>",
    keywords: ["CRC", "Modulo-2", "XOR", "Đa thức sinh", "Phần dư R", "CRC-32"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Công thức CRC &amp; Bảng chân trị XOR</h3><span class="sg-pill sg-pill-red">Không nhớ / Không mượn</span></div>
        <div class="sg-formula">R = (D · 2<sup>r</sup>) mod<sub>2</sub> G &nbsp;→&nbsp; Gửi ⟨D, R⟩</div>
        <ul class="sg-list">
          <li><strong>D:</strong> Chuỗi dữ liệu gốc dài <code>d</code> bit.</li>
          <li><strong>G:</strong> Đa thức sinh dài <strong><code>r + 1</code> bit</strong> (bậc cao nhất là <code>r</code>, luôn bắt đầu và kết thúc bằng <code>1</code>).</li>
          <li><strong>R:</strong> Mã dư CRC dài đúng <strong><code>r</code> bit</strong> (thêm <code>r</code> bit <code>0</code> vào đuôi <code>D</code> rồi chia XOR cho <code>G</code>).</li>
        </ul>
        <table class="sg-table">
          <thead><tr><th>A</th><th>B</th><th>A ⊕ B (XOR)</th><th>Quy tắc nhớ nhanh</th></tr></thead>
          <tbody>
            <tr><td><code>0</code></td><td><code>0</code></td><td><strong><code>0</code></strong></td><td rowspan="2"><strong>Giống nhau = 0</strong></td></tr>
            <tr><td><code>1</code></td><td><code>1</code></td><td><strong><code>0</code></strong></td></tr>
            <tr><td><code>0</code></td><td><code>1</code></td><td><strong><code>1</code></strong></td><td rowspan="2"><strong>Khác nhau = 1</strong></td></tr>
            <tr><td><code>1</code></td><td><code>0</code></td><td><strong><code>1</code></strong></td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Ví dụ chia đầy đủ: D = 10101001, G = 1001 (r = 3)</h3><span class="sg-pill sg-pill-green">R = 110 → Gửi 10101001110</span></div>
        <div class="sg-code">Nối ba bit 0 vào D rồi căn bit 1 đầu tiên của G với bit 1 đầu tiên còn lại.
10101001000 ⊕ 10010000000 = 00111001000
00111001000 ⊕ 00100100000 = 00011101000
00011101000 ⊕ 00010010000 = 00001111000
00001111000 ⊕ 00001001000 = 00000110000
00000110000 ⊕ 00000100100 = 00000010100
00000010100 ⊕ 00000010010 = 00000000110
Số dư 3 bit là 110.</div>
        <div class="sg-ok-row"><strong>Khung truyền đi ⟨D, R⟩:</strong> <code>10101001</code> + <code>110</code> = <strong><code>10101001110</code></strong> (11 bit).</div>
      </div>

      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Kiểm tra lỗi tại phía nhận</h3></div>
        <p>Phía nhận lấy nguyên chuỗi nhận được <code>⟨D', R'⟩</code> (<strong>KHÔNG thêm bit 0</strong>) chia XOR cho <code>G</code>:</p>
        <div class="sg-ok-row"><strong>Số dư = 0 (<code>000...0</code>):</strong> Không phát hiện lỗi → Chấp nhận khung!</div>
        <div class="sg-bad-row"><strong>Số dư ≠ 0:</strong> Chắc chắn có lỗi bit trên đường truyền → Hủy khung!</div>
      </div>

      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">04</span><h3>Các đa thức sinh chuẩn quốc tế</h3></div>
        <table class="sg-table">
          <thead><tr><th>Chuẩn</th><th>r</th><th>Đa thức sinh G(x) / Ứng dụng</th></tr></thead>
          <tbody>
            <tr><td><strong>CRC-8</strong></td><td>8</td><td><code>x⁸ + x² + x + 1</code> (Header ATM)</td></tr>
            <tr><td><strong>CRC-12</strong></td><td>12</td><td><code>x¹² + x¹¹ + x³ + x² + x + 1</code></td></tr>
            <tr><td><strong>CRC-16</strong></td><td>16</td><td><code>x¹⁶ + x¹⁵ + x² + 1</code> (HDLC, Modbus)</td></tr>
            <tr><td><strong>CRC-32</strong></td><td>32</td><td>Chuẩn <strong>Ethernet IEEE 802.3 &amp; WiFi 802.11</strong></td></tr>
          </tbody>
        </table>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH05-04: Giao thức Đa truy nhập (Multiple Access)
  // ==========================================================================
  {
    id: "CH05-04",
    chapter: "ch5",
    chapterLabel: "Chương 5: Tầng liên kết & LAN",
    title: "Giao thức Đa truy nhập Đường truyền (Multiple Access)",
    subtitle: "3 nhóm giải pháp chống xung đột (Collision) trên kênh quảng bá dùng chung",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M2 12h20M6 8v8M10 5v14M14 8v8M18 6v12'/></svg>",
    keywords: ["Multiple Access", "TDMA", "FDMA", "CDMA", "ALOHA", "CSMA", "CSMA/CD", "Token Ring", "Token Bus"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-4">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Nhóm 1: Phân chia kênh</h3><span class="sg-pill sg-pill-blue">Tốt khi tải nặng</span></div>
        <ul class="sg-list">
          <li><strong>TDMA:</strong> Chia thời gian thành các khe (slot) cố định cho từng trạm.</li>
          <li><strong>FDMA:</strong> Chia phổ tần số thành các băng tần con riêng biệt.</li>
          <li><strong>CDMA:</strong> Mỗi trạm dùng 1 mã trải phổ trực giao, truyền cùng lúc cùng tần số.</li>
        </ul>
        <div class="sg-ok-row">Có thể truyền đồng thời nhờ phân chia tài nguyên/mã; mức công bằng tùy cơ chế.</div>
        <div class="sg-bad-row">Lãng phí kênh khi tải nhẹ (trạm rỗi vẫn giữ khe).</div>
      </div>

      <div class="sg-card sg-col-8">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Nhóm 2: Truy cập ngẫu nhiên (Random Access)</h3><span class="sg-pill sg-pill-amber">Tốt khi tải nhẹ</span></div>
        <table class="sg-table">
          <thead><tr><th>Giao thức</th><th>Cơ chế hoạt động</th><th>Hiệu suất / Đặc điểm</th></tr></thead>
          <tbody>
            <tr><td><strong>Slotted ALOHA</strong></td><td>Chia khe đồng bộ, chỉ truyền ở đầu khe; đụng độ thì truyền lại với xác suất <code>p</code>.</td><td>Tối đa <strong>1/e ≈ 37%</strong> theo mô hình tải chuẩn</td></tr>
            <tr><td><strong>Pure ALOHA</strong></td><td>Không đồng bộ khe, có khung là truyền ngay → cửa sổ dễ đụng độ gấp đôi.</td><td>Tối đa <strong>1/(2e) ≈ 18%</strong> theo mô hình tải chuẩn</td></tr>
            <tr><td><strong>CSMA</strong></td><td><em>"Nghe trước khi truyền"</em> — kênh rỗi mới phát, bận thì hoãn.</td><td>Vẫn đụng độ do <strong>trễ lan truyền d<sub>prop</sub></strong>!</td></tr>
            <tr><td><strong>CSMA/CD</strong></td><td><em>"Vừa truyền vừa nghe"</em> trên Ethernet chia sẻ half-duplex — phát hiện xung đột thì dừng và backoff.</td><td>Kiến thức lịch sử; Ethernet switched full-duplex hiện đại không dùng CSMA/CD.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Nhóm 3: Truy cập luân phiên — Token Bus/Token Ring (chuẩn lịch sử)</h3><span class="sg-pill sg-pill-green">Đọc thêm</span></div>
        <div class="sg-grid-2">
          <div>
            <ul class="sg-list">
              <li><strong>Nguyên lý Thẻ bài (Token):</strong> Một khung điều khiển đặc biệt chạy vòng qua các trạm. Chỉ trạm đang giữ <strong>Token rỗi</strong> mới được phép truyền dữ liệu (tối đa 1 khoảng thời gian rồi phải thả Token).</li>
              <li><strong>Token Bus (IEEE 802.4):</strong> Cáp vật lý dạng <em>Bus</em>, nhưng Token truyền theo vòng logic.</li>
              <li><strong>Token Ring (IEEE 802.5):</strong> Nối vòng khép kín <em>Ring</em>, Token chạy 1 chiều qua từng nút.</li>
            </ul>
            <div class="sg-warn"><strong>Điểm yếu:</strong> Nếu mất Token hoặc 1 nút hỏng có thể làm gián đoạn cả vòng (cần cơ chế phục hồi).</div>
          </div>
          <div class="sg-svg-wrap">
            <svg viewBox="0 0 420 125" xmlns="http://www.w3.org/2000/svg">
              <rect x="6" y="8" width="195" height="108" rx="8" fill="#EFF6FF" stroke="#3B82F6"/>
              <text x="103" y="25" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Token Bus (IEEE 802.4)</text>
              <line x1="22" y1="68" x2="185" y2="68" stroke="#0B2C7A" stroke-width="3"/>
              <rect x="30" y="38" width="26" height="18" rx="4" fill="#1D4ED8"/><text x="43" y="51" text-anchor="middle" font-size="9" fill="#FFF" font-weight="700">A</text><line x1="43" y1="56" x2="43" y2="68" stroke="#1D4ED8" stroke-width="1.5"/>
              <rect x="90" y="38" width="26" height="18" rx="4" fill="#1D4ED8"/><text x="103" y="51" text-anchor="middle" font-size="9" fill="#FFF" font-weight="700">B</text><line x1="103" y1="56" x2="103" y2="68" stroke="#1D4ED8" stroke-width="1.5"/>
              <rect x="150" y="38" width="26" height="18" rx="4" fill="#1D4ED8"/><text x="163" y="51" text-anchor="middle" font-size="9" fill="#FFF" font-weight="700">C</text><line x1="163" y1="56" x2="163" y2="68" stroke="#1D4ED8" stroke-width="1.5"/>
              <path d="M43 82 Q103 108 163 82" fill="none" stroke="#F59E0B" stroke-width="1.8" stroke-dasharray="4 2"/>
              <text x="103" y="106" text-anchor="middle" font-size="8.5" font-weight="700" fill="#B45309">Vòng logic Token: A → B → C → A</text>

              <rect x="216" y="8" width="198" height="108" rx="8" fill="#ECFDF5" stroke="#10B981"/>
              <text x="315" y="25" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Token Ring (IEEE 802.5)</text>
              <circle cx="315" cy="70" r="32" fill="none" stroke="#10B981" stroke-width="2.4"/>
              <circle cx="315" cy="38" r="10" fill="#0B2C7A"/><text x="315" y="41" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">A</text>
              <circle cx="347" cy="70" r="10" fill="#0B2C7A"/><text x="347" y="73" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">B</text>
              <circle cx="315" cy="102" r="10" fill="#0B2C7A"/><text x="315" y="105" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">C</text>
              <circle cx="283" cy="70" r="10" fill="#0B2C7A"/><text x="283" y="73" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">D</text>
              <rect x="295" y="61" width="40" height="18" rx="9" fill="#F59E0B"/>
              <text x="315" y="73" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">Token ↻</text>
            </svg>
          </div>
        </div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH05-05: Địa chỉ MAC 48-bit & Giao thức ARP (Cùng LAN vs Qua Router)
  // ==========================================================================
  {
    id: "CH05-05",
    chapter: "ch5",
    chapterLabel: "Chương 5: Tầng liên kết & LAN",
    title: "Địa chỉ MAC 48-bit & Giao thức ARP (Cùng LAN vs Qua Router)",
    subtitle: "ARP tìm MAC của chặng kế tiếp · MAC đổi từng chặng; IP thường giữ nguyên nếu không có NAT",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='2' y='5' width='20' height='14' rx='2'/><path d='M6 10h4M6 14h8M16 10h2'/></svg>",
    keywords: ["MAC 48-bit", "OUI", "ARP", "Broadcast", "FF-FF-FF-FF-FF-FF", "Router", "TTL 20 phút"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Địa chỉ vật lý MAC 48-bit (6 Byte Hexa)</h3></div>
        <div class="sg-packet">
          <div class="sg-field" style="flex:1"><strong>3 byte đầu</strong><span>Thường là mã tổ chức (OUI) khi nhà sản xuất dùng tiền tố 24 bit. MAC cục bộ có thể không chỉ ra hãng.</span></div>
          <div class="sg-field" style="flex:1"><strong>3 Byte sau — Serial</strong><span>Số định danh NIC · VD: <code>76-09-AD</code></span></div>
        </div>
        <table class="sg-table">
          <thead><tr><th>Tiêu chí</th><th>Địa chỉ MAC (Tầng 2)</th><th>Địa chỉ IP (Tầng 3)</th></tr></thead>
          <tbody>
            <tr><td>Độ dài</td><td><strong>48 bit</strong> (Ethernet)</td><td><strong>32 bit</strong> (IPv4)</td></tr>
            <tr><td>Cấu trúc</td><td>Không chỉ ra vị trí trong mạng</td><td>Gồm phần mạng và phần máy</td></tr>
            <tr><td>Đổi mạng LAN</td><td>Có thể giữ hoặc dùng MAC ngẫu nhiên</td><td>Phải phù hợp với mạng mới</td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Giao thức ARP trong cùng mạng LAN</h3><span class="sg-pill sg-pill-blue">IP → MAC</span></div>
        <div class="sg-timeline">
            <div class="sg-step"><strong>1. Tra bảng ARP:</strong> Cache lưu ánh xạ IP–MAC có thời hạn do hệ điều hành quyết định. Nếu đã có MAC của đích cục bộ hoặc gateway → đóng khung gửi.</div>
          <div class="sg-step"><strong>2. ARP Query (Broadcast):</strong> Chưa có → A phát quảng bá tới <code>FF-FF-FF-FF-FF-FF</code> hỏi <em>"Ai có IP_B?"</em>. Mọi máy trong LAN đều nhận.</div>
          <div class="sg-step"><strong>3. ARP Reply (Unicast):</strong> Chỉ riêng B trả lời trực tiếp tới <code>MAC_A</code> báo <code>MAC_B</code> → A cập nhật bảng ARP.</div>
        </div>
        <div class="sg-tip">Xem bảng ARP trên Windows: <code>arp -a</code> · Xem MAC máy mình: <code>ipconfig /all</code>.</div>
      </div>

      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Truyền từ Host A (LAN 1) sang Host B (LAN 2) qua Router R</h3><span class="sg-pill sg-pill-red">Hay hỏi thi cuối kỳ!</span></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 820 135" xmlns="http://www.w3.org/2000/svg">
            <rect x="8" y="28" width="138" height="76" rx="8" fill="#0B2C7A"/>
            <text x="77" y="48" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF">Host A (LAN 1)</text>
            <text x="77" y="66" text-anchor="middle" font-size="8.8" fill="#93C5FD">IP: 111.111.111.111</text>
            <text x="77" y="83" text-anchor="middle" font-size="8.5" fill="#FDE68A">MAC: 74-29-9C-E8-FF-55</text>

            <rect x="336" y="20" width="148" height="92" rx="10" fill="#1D4ED8"/>
            <text x="410" y="40" text-anchor="middle" font-size="11" font-weight="700" fill="#FFF">Router R</text>
            <text x="410" y="57" text-anchor="middle" font-size="8.4" fill="#DBEAFE">Trái: .111.110 | E6-E9-00-17-BB-4B</text>
            <text x="410" y="74" text-anchor="middle" font-size="8.4" fill="#A7F3D0">Phải: .222.220 | 1A-23-F9-CD-06-9B</text>
            <text x="410" y="96" text-anchor="middle" font-size="8.6" font-weight="700" fill="#FDE68A">Bóc Frame 1 → Bọc Frame 2</text>

            <rect x="674" y="28" width="138" height="76" rx="8" fill="#10B981"/>
            <text x="743" y="48" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFF">Host B (LAN 2)</text>
            <text x="743" y="66" text-anchor="middle" font-size="8.8" fill="#ECFDF5">IP: 222.222.222.222</text>
            <text x="743" y="83" text-anchor="middle" font-size="8.5" fill="#FEF3C7">MAC: 4A-BD-D2-C7-56-2A</text>

            <line x1="146" y1="66" x2="332" y2="66" stroke="#1D4ED8" stroke-width="2.4"/>
            <polygon points="329,61 337,66 329,71" fill="#1D4ED8"/>
            <rect x="158" y="6" width="166" height="52" rx="6" fill="#EFF6FF" stroke="#1D4ED8"/>
            <text x="241" y="21" text-anchor="middle" font-size="8.8" font-weight="700" fill="#0B2C7A">Chặng 1 (Frame A → R)</text>
            <text x="241" y="35" text-anchor="middle" font-size="8.2" fill="#047857">SrcIP: A → DstIP: B (Giữ nguyên)</text>
            <text x="241" y="49" text-anchor="middle" font-size="8.2" font-weight="700" fill="#EF4444">SrcMAC: A → DstMAC: R_trái</text>

            <line x1="484" y1="66" x2="670" y2="66" stroke="#10B981" stroke-width="2.4"/>
            <polygon points="667,61 675,66 667,71" fill="#10B981"/>
            <rect x="496" y="6" width="166" height="52" rx="6" fill="#ECFDF5" stroke="#10B981"/>
            <text x="579" y="21" text-anchor="middle" font-size="8.8" font-weight="700" fill="#065F46">Chặng 2 (Frame R → B)</text>
            <text x="579" y="35" text-anchor="middle" font-size="8.2" fill="#047857">SrcIP: A → DstIP: B (Giữ nguyên)</text>
            <text x="579" y="49" text-anchor="middle" font-size="8.2" font-weight="700" fill="#EF4444">SrcMAC: R_phải → DstMAC: B</text>

            <text x="410" y="128" text-anchor="middle" font-size="9.8" font-weight="700" fill="#0B2C7A">Thông thường IP giữ nguyên (NAT có thể sửa); MAC được tạo lại theo từng liên kết</text>
          </svg>
        </div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH05-06: Ethernet IEEE 802.3 & Thiết bị LAN (Hub, Bridge, Switch)
  // ==========================================================================
  {
    id: "CH05-06",
    chapter: "ch5",
    chapterLabel: "Chương 5: Tầng liên kết & LAN",
    title: "Ethernet IEEE 802.3 & Thiết bị LAN (Hub, Bridge, Switch)",
    subtitle: "Khung MAC Ethernet và đồng bộ trên đường truyền · Switch tự học bảng MAC",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='2' y='7' width='20' height='10' rx='2'/><path d='M6 12h.01M10 12h.01M14 12h.01M18 12h.01'/></svg>",
    keywords: ["Ethernet", "IEEE 802.3", "Ethernet Frame", "Preamble", "Hub", "Bridge", "Switch", "Self-Learning", "MAC Table"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-12">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Khung MAC Ethernet và phần đồng bộ trên đường truyền</h3><span class="sg-pill sg-pill-blue">Ethernet II</span></div>
        <div class="sg-packet">
          <div class="sg-field" style="flex:2"><strong>Preamble + SFD</strong><span>7B đồng bộ + 1B đánh dấu đầu khung (trước MAC frame)</span></div>
          <div class="sg-field" style="flex:2"><strong>Dest MAC</strong><span>6 Byte</span></div>
          <div class="sg-field" style="flex:2"><strong>Src MAC</strong><span>6 Byte</span></div>
          <div class="sg-field" style="flex:1"><strong>EtherType</strong><span>2B (IP/ARP)</span></div>
          <div class="sg-field" style="flex:3"><strong>Data (Payload)</strong><span>46 – 1500 Byte (IP Datagram)</span></div>
          <div class="sg-field" style="flex:1"><strong>FCS (CRC)</strong><span>4 Byte</span></div>
        </div>
        <div class="sg-tip">Preamble/SFD đồng bộ trước MAC frame. Khung Ethernet II gồm MAC đích, MAC nguồn, EtherType, dữ liệu/padding và FCS 4 byte.</div>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Các chuẩn Ethernet &amp; DTE vs DCE</h3></div>
        <table class="sg-table">
          <thead><tr><th>Chuẩn</th><th>Tốc độ</th><th>Cáp truyền dẫn</th></tr></thead>
          <tbody>
            <tr><td><code>10BASE-T / F</code></td><td>10 Mbps</td><td>Cáp xoắn đôi UTP / Cáp quang</td></tr>
            <tr><td><code>100BASE-TX/T4/FX</code></td><td>100 Mbps</td><td>Fast Ethernet (UTP Cat-5 / Quang)</td></tr>
            <tr><td><code>1000BASE-SX/LX/CX/T</code></td><td>1 Gbps</td><td>Gigabit (Quang ngắn/dài / Đồng / 4 đôi UTP)</td></tr>
          </tbody>
        </table>
        <div class="sg-tip"><strong>DTE</strong> (Data Terminal Equipment: PC, Router) kết nối qua <strong>DCE</strong> (Data Circuit-terminating: Modem, Switch, Hub).</div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>So sánh Hub (Tầng 1) vs Bridge / Switch (Tầng 2) &amp; Self-Learning</h3><span class="sg-pill sg-pill-green">Switch tách miền đụng độ</span></div>
        <div class="sg-grid-2">
          <div>
            <div class="sg-bad-row"><strong>Hub (L1 — Vật lý):</strong> Lặp bit ra <strong>mọi cổng</strong> → <em>Chung 1 miền đụng độ</em> (Thụ động / Chủ động / Thông minh).</div>
            <div class="sg-ok-row"><strong>Bridge / Switch (L2):</strong> Lọc &amp; chuyển tiếp theo <strong>MAC</strong> → <em>Mỗi cổng 1 miền đụng độ riêng</em>, hỗ trợ <strong>Full-duplex</strong>.</div>
            <ul class="sg-list">
              <li><strong>Học (Learn):</strong> Ghi <code>(Src MAC → cổng vào)</code>.</li>
              <li><strong>Chưa biết Dst MAC:</strong> <strong>Flooding</strong> ra mọi cổng trừ cổng vào.</li>
              <li><strong>Đã biết Dst MAC:</strong> <strong>Unicast</strong> thẳng tới đúng 1 cổng!</li>
            </ul>
          </div>
          <div class="sg-svg-wrap">
            <svg viewBox="0 0 245 138" xmlns="http://www.w3.org/2000/svg">
              <rect x="66" y="42" width="112" height="44" rx="8" fill="#0B2C7A"/>
              <text x="122" y="61" text-anchor="middle" font-size="10" font-weight="700" fill="#FFF">Switch L2</text>
              <text x="122" y="76" text-anchor="middle" font-size="8.2" fill="#93C5FD">MAC Table: A→p1, B→p2</text>
              <rect x="6" y="10" width="44" height="24" rx="5" fill="#1D4ED8"/><text x="28" y="26" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">A (p1)</text>
              <rect x="195" y="10" width="44" height="24" rx="5" fill="#10B981"/><text x="217" y="26" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">B (p2)</text>
              <rect x="195" y="102" width="44" height="24" rx="5" fill="#64748B"/><text x="217" y="118" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">C (p3)</text>
              <line x1="50" y1="24" x2="72" y2="48" stroke="#1D4ED8" stroke-width="2"/>
              <line x1="178" y1="48" x2="195" y2="24" stroke="#10B981" stroke-width="2.2"/>
              <line x1="178" y1="78" x2="195" y2="108" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="4 2"/>
              <text x="122" y="108" text-anchor="middle" font-size="8.2" font-weight="700" fill="#B45309">1) A→B (chưa biết B): Flood p2,p3</text>
              <text x="122" y="123" text-anchor="middle" font-size="8.2" font-weight="700" fill="#047857">2) B→A (đã biết A): Unicast p1!</text>
            </svg>
          </div>
        </div>
      </div>
    </div>`
  },

  // ==========================================================================
  // CH05-07: Wireless LAN IEEE 802.11 & Tổng kết toàn môn Mạng Máy Tính
  // ==========================================================================
  {
    id: "CH05-07",
    chapter: "ch5",
    chapterLabel: "Chương 5: Tầng liên kết & LAN",
    title: "Wireless LAN IEEE 802.11 & Tổng kết toàn môn Mạng Máy Tính",
    subtitle: "Các chuẩn WiFi 802.11a/b/g/n/ac · Ad-hoc vs Infrastructure BSS · Bản đồ 5 chương & Bẫy thi cuối kỳ",
    icon: "<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M5 12.55a11 11 0 0 1 14.08 0'/><path d='M1.42 9a16 16 0 0 1 21.16 0'/><path d='M8.53 16.11a6 6 0 0 1 6.95 0'/><circle cx='12' cy='20' r='1'/></svg>",
    keywords: ["WiFi", "IEEE 802.11", "BSS", "Ad-hoc", "Infrastructure", "Access Point", "Tổng kết 5 chương"],
    bodyHtml: `<div class="sg-grid-12">
      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">01</span><h3>Các thế hệ Wireless LAN (IEEE 802.11)</h3><span class="sg-pill sg-pill-blue">CSMA/CA</span></div>
        <table class="sg-table">
          <thead><tr><th>Chuẩn</th><th>Băng tần</th><th>Tốc độ tối đa</th><th>Đặc điểm nổi bật</th></tr></thead>
          <tbody>
            <tr><td><strong>802.11b</strong></td><td>2.4 GHz</td><td>11 Mbps</td><td>Chuẩn phổ biến đời đầu</td></tr>
            <tr><td><strong>802.11a</strong></td><td>5 GHz</td><td>54 Mbps</td><td>Ít nhiễu, tầm phủ hẹp hơn</td></tr>
            <tr><td><strong>802.11g</strong></td><td>2.4 GHz</td><td>54 Mbps</td><td>Tương thích ngược 802.11b</td></tr>
            <tr><td><strong>802.11n</strong></td><td>2.4 / 5 GHz</td><td>600 Mbps</td><td>Công nghệ đa ăng-ten <strong>MIMO</strong></td></tr>
            <tr><td><strong>802.11ac</strong></td><td>5 GHz</td><td><strong>1 Gbps+</strong></td><td>WiFi 5 tốc độ Gigabit</td></tr>
            <tr><td><strong>802.11ax</strong></td><td>2.4 / 5 GHz; 6 GHz ở Wi-Fi 6E</td><td>Phụ thuộc cấu hình</td><td>Wi-Fi 6/6E · hiệu quả cao ở nơi đông thiết bị</td></tr>
            <tr><td><strong>802.11be</strong></td><td>2.4 / 5 / 6 GHz</td><td>Thế hệ EHT</td><td>Wi-Fi 7 · nhiều liên kết và kênh rộng</td></tr>
          </tbody>
        </table>
        <div class="sg-tip"><strong>3 thành phần WLAN:</strong> <code>Station</code> (Trạm di động), <code>Access Point (AP)</code> (Trạm gốc), và <code>Medium</code> (Môi trường truyền sóng vô tuyến).</div>
      </div>

      <div class="sg-card sg-col-6">
        <div class="sg-card-head"><span class="sg-num">02</span><h3>Kiến trúc BSS: Ad-hoc (Độc lập) vs Infrastructure (Hạ tầng)</h3></div>
        <div class="sg-svg-wrap">
          <svg viewBox="0 0 430 142" xmlns="http://www.w3.org/2000/svg">
            <rect x="6" y="8" width="198" height="126" rx="10" fill="#EFF6FF" stroke="#3B82F6" stroke-width="1.5"/>
            <text x="105" y="25" text-anchor="middle" font-size="9.8" font-weight="700" fill="#0B2C7A">Independent BSS (Ad-hoc)</text>
            <text x="105" y="38" text-anchor="middle" font-size="8.2" fill="#1D4ED8">Không cần Access Point (P2P trực tiếp)</text>
            <circle cx="52" cy="76" r="14" fill="#1D4ED8"/><text x="52" y="80" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">STA1</text>
            <circle cx="158" cy="76" r="14" fill="#1D4ED8"/><text x="158" y="80" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">STA2</text>
            <circle cx="105" cy="112" r="14" fill="#1D4ED8"/><text x="105" y="116" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">STA3</text>
            <line x1="66" y1="76" x2="144" y2="76" stroke="#3B82F6" stroke-width="1.6" stroke-dasharray="3 2"/>
            <line x1="62" y1="86" x2="93" y2="104" stroke="#3B82F6" stroke-width="1.6" stroke-dasharray="3 2"/>
            <line x1="148" y1="86" x2="117" y2="104" stroke="#3B82F6" stroke-width="1.6" stroke-dasharray="3 2"/>

            <rect x="218" y="8" width="206" height="126" rx="10" fill="#ECFDF5" stroke="#10B981" stroke-width="1.5"/>
            <text x="321" y="25" text-anchor="middle" font-size="9.8" font-weight="700" fill="#065F46">Infrastructure BSS (Có hạ tầng)</text>
            <text x="321" y="38" text-anchor="middle" font-size="8.2" fill="#047857">Các trạm kết nối qua AP → Router/Internet</text>
            <rect x="296" y="48" width="50" height="24" rx="6" fill="#0B2C7A"/>
            <text x="321" y="64" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFF">AP</text>
            <circle cx="255" cy="108" r="14" fill="#10B981"/><text x="255" y="112" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">STA1</text>
            <circle cx="321" cy="112" r="14" fill="#10B981"/><text x="321" y="116" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">STA2</text>
            <circle cx="387" cy="108" r="14" fill="#10B981"/><text x="387" y="112" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFF">STA3</text>
            <line x1="305" y1="72" x2="266" y2="96" stroke="#10B981" stroke-width="1.8"/>
            <line x1="321" y1="72" x2="321" y2="98" stroke="#10B981" stroke-width="1.8"/>
            <line x1="337" y1="72" x2="376" y2="96" stroke="#10B981" stroke-width="1.8"/>
          </svg>
        </div>
      </div>

      <div class="sg-card sg-col-7">
        <div class="sg-card-head"><span class="sg-num">03</span><h3>Bản đồ Tổng kết 5 Chương Mạng Máy Tính (Top-Down)</h3><span class="sg-pill sg-pill-purple">5 tầng TCP/IP</span></div>
        <table class="sg-table">
          <thead><tr><th>Chương</th><th>Tầng / PDU</th><th>Trọng tâm bài tập &amp; lý thuyết thi</th></tr></thead>
          <tbody>
            <tr><td><strong>Ch.1</strong></td><td>Tổng quan · OSI/TCP-IP</td><td>4 độ trễ (<code>d_trans=L/R</code>, <code>d_prop=d/s</code>), Throughput, Encapsulation.</td></tr>
            <tr><td><strong>Ch.2</strong></td><td>Ứng dụng · <code>Message</code></td><td>HTTP (Persistent/Non), DNS (đệ quy/lặp), SMTP/POP3/IMAP, P2P.</td></tr>
            <tr><td><strong>Ch.3</strong></td><td>Giao vận · <code>Segment</code></td><td>UDP vs TCP (3-way handshake, Seq/ACK, Flow &amp; Congestion Control).</td></tr>
            <tr><td><strong>Ch.4</strong></td><td>Mạng · <code>Datagram</code></td><td><strong>Subnetting CIDR</strong>, <strong>Phân mảnh MTU</strong>, DHCP, IPv6, <strong>Dijkstra / DV</strong>.</td></tr>
            <tr><td><strong>Ch.5</strong></td><td>Liên kết · <code>Frame</code></td><td><strong>Chia XOR CRC</strong>, CSMA/CD, <strong>MAC &amp; ARP qua Router</strong>, Switch Self-Learning.</td></tr>
          </tbody>
        </table>
      </div>

      <div class="sg-card sg-col-5">
        <div class="sg-card-head"><span class="sg-num">04</span><h3>5 Lỗi hay nhầm kinh điển khi thi cuối kỳ</h3><span class="sg-pill sg-pill-red">Tránh mất điểm!</span></div>
        <div class="sg-flex-col">
          <div class="sg-bad-row"><strong>1. Subnetting:</strong> Quên trừ 2 địa chỉ (Mạng &amp; Broadcast) khi tính số Host <code>2<sup>H'</sup> − 2</code>.</div>
          <div class="sg-bad-row"><strong>2. Phân mảnh IP:</strong> Quên trừ <code>20B Header</code> trước khi lấy bội số của 8 &amp; quên chia 8 khi tính <code>Offset</code>.</div>
          <div class="sg-bad-row"><strong>3. Mã vòng CRC:</strong> Phía gửi thêm <code>r</code> bit <code>0</code> (với <code>r = len(G) − 1</code>); phía nhận chia trực tiếp <strong>không thêm 0</strong>.</div>
          <div class="sg-bad-row"><strong>4. Qua Router:</strong> MAC đổi theo từng liên kết; IP đầu-cuối thường giữ nguyên, nhưng NAT có thể thay địa chỉ IP.</div>
          <div class="sg-bad-row"><strong>5. Thiết bị:</strong> Hub = Tầng 1 (1 miền đụng độ); Switch = Tầng 2 (tự học MAC); Router = Tầng 3.</div>
        </div>
      </div>
    </div>`
  }
];
