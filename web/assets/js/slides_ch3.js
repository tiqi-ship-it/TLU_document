/* ============================================================================
 * Mạng Máy Tính (Kurose & Ross — Khoa CNTT, ĐH Thủy Lợi)
 * Chương 3: Tầng Giao vận (Transport Layer) — 7 Slide Infographic Trực Quan
 * ============================================================================ */

window.MMT_SLIDES_3 = [
  // ==========================================================================
  // CH03-01: Tổng quan Tầng Giao vận & Dồn kênh / Phân kênh
  // ==========================================================================
  {
    id: "CH03-01",
    chapter: "ch3",
    chapterLabel: "Chương 3: Tầng giao vận",
    title: "Tổng quan Tầng Giao vận & Dồn kênh / Phân kênh",
    subtitle: "Truyền thông Process-to-Process · Ví dụ Ann & Bill · Phân kênh UDP (2-tuple) vs TCP (4-tuple) · 3 dải Port 16-bit",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="16" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></svg>`,
    keywords: ["tầng giao vận", "transport layer", "process-to-process", "host-to-host", "ann", "bill", "multiplexing", "demultiplexing", "dồn kênh", "phân kênh", "udp 2-tuple", "tcp 4-tuple", "port", "well-known", "registered", "dynamic"],
    bodyHtml: `
      <div class="sg-grid-12">
        <div class="sg-card sg-col-5">
          <div class="sg-card-head"><span class="sg-num">1</span>Process-to-Process vs Host-to-Host</div>
          <ul class="sg-list">
            <li><strong>Tầng Mạng (Network):</strong> Kênh logic giữa <strong>các máy chủ (Host-to-Host)</strong> qua địa chỉ IP.</li>
            <li><strong>Tầng Giao vận (Transport):</strong> Kênh logic giữa <strong>các tiến trình ứng dụng (Process-to-Process)</strong> chạy trên các Host khác nhau, thông qua <code>Socket</code> &amp; <code>Port</code>.</li>
          </ul>
          <div class="sg-mini-card" style="margin-top:6px;">
            <div style="font-weight:700;color:#0B2C7A;font-size:11.5px;margin-bottom:3px;">🏡 Ví dụ kinh điển: 2 Trại trẻ mồ côi (Ann &amp; Bill)</div>
            <div style="font-size:11px;line-height:1.45;color:#1E293B;">
              Mỗi trại có <strong>10 em nhỏ</strong> viết thư gửi nhau qua bưu điện:<br/>
              • <strong>10 em nhỏ</strong> = Tiến trình ứng dụng (Processes)<br/>
              • <strong>Bưu điện</strong> = Tầng Mạng (chỉ giao tới cổng nhà)<br/>
              • <strong>Ann &amp; Bill</strong> = Tầng Giao vận (thu gom &amp; phát tận tay từng em dựa vào tên trên phong bì = <strong>Port #</strong>)
            </div>
          </div>
        </div>

        <div class="sg-card sg-col-7">
          <div class="sg-card-head"><span class="sg-num">2</span>Phân kênh UDP (2-tuple) vs TCP (4-tuple)</div>
          <div class="sg-svg-wrap">
            <svg viewBox="0 0 600 185" width="100%" style="max-height:178px;display:block;">
              <defs>
                <marker id="arr31b" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#1D4ED8"/></marker>
                <marker id="arr31g" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#10B981"/></marker>
                <marker id="arr31a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 Z" fill="#F59E0B"/></marker>
              </defs>
              <!-- Left Panel: UDP 2-tuple -->
              <rect x="4" y="4" width="286" height="177" rx="10" fill="#EFF6FF" stroke="#93C5FD" stroke-width="1.3"/>
              <text x="147" y="21" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0B2C7A">UDP Demux: 2-tuple (Dest IP, Dest Port)</text>
              <rect x="14" y="34" width="96" height="36" rx="6" fill="#FFFFFF" stroke="#3B82F6"/>
              <text x="62" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Client A (IP A)</text>
              <text x="62" y="63" text-anchor="middle" font-size="9.5" fill="#1D4ED8">Src: 9157 → Dst: 6428</text>

              <rect x="14" y="128" width="96" height="36" rx="6" fill="#FFFFFF" stroke="#F59E0B"/>
              <text x="62" y="143" text-anchor="middle" font-size="10" font-weight="700" fill="#92400E">Client B (IP B)</text>
              <text x="62" y="157" text-anchor="middle" font-size="9.5" fill="#D97706">Src: 5775 → Dst: 6428</text>

              <rect x="172" y="66" width="108" height="62" rx="8" fill="#FFFFFF" stroke="#1D4ED8" stroke-width="1.6"/>
              <text x="226" y="84" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">Server UDP</text>
              <rect x="184" y="92" width="84" height="26" rx="5" fill="#DBEAFE" stroke="#1D4ED8"/>
              <text x="226" y="109" text-anchor="middle" font-size="10" font-weight="700" fill="#1D4ED8">1 Socket :6428</text>

              <path d="M110,52 L170,96" stroke="#1D4ED8" stroke-width="1.6" fill="none" marker-end="url(#arr31b)"/>
              <path d="M110,146 L170,112" stroke="#F59E0B" stroke-width="1.6" fill="none" marker-end="url(#arr31a)"/>
              <text x="147" y="173" text-anchor="middle" font-size="9.5" font-weight="600" fill="#1E40AF">Cùng Dest IP &amp; Port → Chung 1 Socket!</text>

              <!-- Right Panel: TCP 4-tuple -->
              <rect x="302" y="4" width="294" height="177" rx="10" fill="#ECFDF5" stroke="#6EE7B7" stroke-width="1.3"/>
              <text x="449" y="21" text-anchor="middle" font-size="11.5" font-weight="700" fill="#065F46">TCP Demux: 4-tuple (SrcIP, SrcP, DstIP, DstP)</text>

              <rect x="312" y="34" width="100" height="36" rx="6" fill="#FFFFFF" stroke="#10B981"/>
              <text x="362" y="49" text-anchor="middle" font-size="10" font-weight="700" fill="#065F46">Client A (IP A)</text>
              <text x="362" y="63" text-anchor="middle" font-size="9.5" fill="#047857">Src: 9157 → Dst: 80</text>

              <rect x="312" y="128" width="100" height="36" rx="6" fill="#FFFFFF" stroke="#1D4ED8"/>
              <text x="362" y="143" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Client B (IP B)</text>
              <text x="362" y="157" text-anchor="middle" font-size="9.5" fill="#1D4ED8">Src: 9157 → Dst: 80</text>

              <rect x="470" y="34" width="116" height="128" rx="8" fill="#FFFFFF" stroke="#10B981" stroke-width="1.6"/>
              <text x="528" y="51" text-anchor="middle" font-size="10.5" font-weight="700" fill="#065F46">Web Server :80</text>
              <rect x="480" y="60" width="96" height="38" rx="5" fill="#D1FAE5" stroke="#10B981"/>
              <text x="528" y="75" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Socket 1 (A)</text>
              <text x="528" y="90" text-anchor="middle" font-size="8.5" fill="#047857">(IP A,9157,S,80)</text>

              <rect x="480" y="108" width="96" height="38" rx="5" fill="#DBEAFE" stroke="#1D4ED8"/>
              <text x="528" y="123" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">Socket 2 (B)</text>
              <text x="528" y="138" text-anchor="middle" font-size="8.5" fill="#1D4ED8">(IP B,9157,S,80)</text>

              <path d="M412,52 L477,77" stroke="#10B981" stroke-width="1.6" fill="none" marker-end="url(#arr31g)"/>
              <path d="M412,146 L477,127" stroke="#1D4ED8" stroke-width="1.6" fill="none" marker-end="url(#arr31b)"/>
              <text x="449" y="173" text-anchor="middle" font-size="9.5" font-weight="600" fill="#065F46">Khác IP nguồn → Tách 2 Socket riêng biệt!</text>
            </svg>
          </div>
          <div class="sg-tip" style="margin-top:4px;">
            <strong>Dồn kênh (Mux — bên gửi):</strong> Thu dữ liệu từ nhiều Socket, gắn <code>Src/Dst Port</code> tạo Segment. <strong>Phân kênh (Demux — bên nhận):</strong> Đọc Port để giao đúng Socket.
          </div>
        </div>

        <div class="sg-card sg-col-7">
          <div class="sg-card-head"><span class="sg-num">3</span>3 Dải Địa chỉ Cổng (Port Number 16-bit: 0 – 65535)</div>
          <table class="sg-table">
            <thead>
              <tr><th>Dải Port</th><th>Tên phân vùng</th><th>Mục đích &amp; Cổng chuẩn cần nhớ</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="sg-pill sg-pill-blue">0 – 1023</span></td>
                <td><strong>Well-Known</strong></td>
                <td>Dịch vụ chuẩn: FTP <code>20/21</code>, SSH <code>22</code>, Telnet <code>23</code>, SMTP <code>25</code>, DNS <code>53</code>, HTTP <code>80</code>, POP3 <code>110</code>, HTTPS <code>443</code></td>
              </tr>
              <tr>
                <td><span class="sg-pill sg-pill-amber">1024 – 49151</span></td>
                <td><strong>Registered</strong></td>
                <td>Cổng đăng ký cho phần mềm/ứng dụng doanh nghiệp (MS SQL <code>1433</code>, HTTP alt <code>8080</code>...)</td>
              </tr>
              <tr>
                <td><span class="sg-pill sg-pill-green">49152 – 65535</span></td>
                <td><strong>Dynamic / Private</strong></td>
                <td>Cổng động (Ephemeral) do HĐH cấp tạm thời cho tiến trình <strong>Client</strong> khi mở kết nối</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="sg-card sg-col-5">
          <div class="sg-card-head"><span class="sg-num">4</span>Hai dịch vụ Giao vận Internet</div>
          <div class="sg-grid-2" style="gap:6px;">
            <div class="sg-mini-card" style="border-color:#93C5FD;background:#EFF6FF;">
              <div style="font-weight:700;color:#0B2C7A;font-size:11.5px;">TCP (Tin cậy)</div>
              <div style="font-size:10.5px;line-height:1.38;color:#1E293B;margin-top:2px;">Hướng kết nối, đảm bảo thứ tự, có <strong>Flow Control</strong> &amp; <strong>Congestion Control</strong>.</div>
            </div>
            <div class="sg-mini-card" style="border-color:#FCD34D;background:#FFFBEB;">
              <div style="font-weight:700;color:#92400E;font-size:11.5px;">UDP (Tối giản)</div>
              <div style="font-size:10.5px;line-height:1.38;color:#1E293B;margin-top:2px;">Không kết nối, best-effort, chỉ có Mux/Demux &amp; Checksum. Nhanh, trễ thấp.</div>
            </div>
          </div>
          <div class="sg-warn" style="margin-top:6px;">
            ⚠️ <strong>Lưu ý:</strong> Cả TCP và UDP đều <strong>KHÔNG</strong> đảm bảo băng thông (throughput) hay giới hạn độ trễ (delay)!
          </div>
        </div>
      </div>
    `
  },

  // ==========================================================================
  // CH03-02: Giao thức UDP & Internet Checksum
  // ==========================================================================
  {
    id: "CH03-02",
    chapter: "ch3",
    chapterLabel: "Chương 3: Tầng giao vận",
    title: "Giao thức UDP & Thuật toán Internet Checksum",
    subtitle: "RFC 768 · Không kết nối · Header cố định 8 Byte · Phép cộng bù 1 (1's Complement) có nhớ quay vòng (Wrap-around)",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M12 4v6M8 15h8"/></svg>`,
    keywords: ["udp", "rfc 768", "header 8 byte", "length", "checksum", "internet checksum", "bù 1", "1's complement", "wrap-around", "cộng bit nhớ", "kiểm tra lỗi"],
    bodyHtml: `
      <div class="sg-grid-12">
        <div class="sg-card sg-col-5">
          <div class="sg-card-head"><span class="sg-num">1</span>Đặc điểm UDP (RFC 768)</div>
          <ul class="sg-list">
            <li><strong>Không hướng kết nối:</strong> Không bắt tay (0 RTT thiết lập), không duy trì trạng thái kết nối tại bên gửi/nhận.</li>
            <li><strong>Tiêu đề nhỏ gọn:</strong> Cố định chỉ <strong>8 Bytes</strong> (so với 20 Bytes của TCP).</li>
            <li><strong>Không tự điều khiển tắc nghẽn:</strong> UDP không giới hạn tốc độ gửi; ứng dụng vẫn cần tự điều tiết để tránh làm nghẽn mạng.</li>
            <li>UDP dùng số cổng để chuyển dữ liệu đến đúng ứng dụng và dùng <strong>checksum</strong> để phát hiện lỗi.</li>
          </ul>
        </div>

        <div class="sg-card sg-col-7">
          <div class="sg-card-head"><span class="sg-num">2</span>Cấu trúc UDP Segment Header (8 Bytes = 64 bits)</div>
          <div style="font-size:10.5px;color:#475569;display:flex;justify-content:space-between;padding:0 4px 2px;">
            <span>Bit 0</span><span>Bit 15 | 16</span><span>Bit 31 (32 bits / dòng)</span>
          </div>
          <div class="sg-packet" style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
            <div class="sg-field" style="background:#DBEAFE;border-color:#3B82F6;color:#0B2C7A;"><strong>Source Port #</strong><br/><small>16 bits (2 Bytes)</small></div>
            <div class="sg-field" style="background:#DBEAFE;border-color:#3B82F6;color:#0B2C7A;"><strong>Dest Port #</strong><br/><small>16 bits (2 Bytes)</small></div>
            <div class="sg-field" style="background:#FEF3C7;border-color:#F59E0B;color:#92400E;"><strong>Length (16 bits)</strong><br/><small>= 8 Bytes Header + Data</small></div>
            <div class="sg-field" style="background:#D1FAE5;border-color:#10B981;color:#065F46;"><strong>Checksum (16 bits)</strong><br/><small>Kiểm tra lỗi toàn gói</small></div>
            <div class="sg-field" style="grid-column:1 / -1;background:#F8FAFC;border-color:#94A3B8;color:#334155;"><strong>Application Data (Message — Payload)</strong><br/><small>Nếu số byte lẻ → đệm thêm 1 byte <code>00000000</code> khi tính Checksum</small></div>
          </div>
          <div class="sg-tip" style="margin-top:6px;">
            💡 <strong>Công thức nhớ nhanh:</strong> <code>Length (Bytes) = 8 + Kích thước Data (Bytes)</code>. VD: Data 4 ký tự ASCII (<code>&lt;!do</code>) → <code>Length = 8 + 4 = 12 Bytes</code>.
          </div>
        </div>

        <div class="sg-card sg-col-5">
          <div class="sg-card-head"><span class="sg-num">3</span>Quy trình tính &amp; Kiểm tra Checksum</div>
          <ul class="sg-list">
            <li><strong>Bước 1.</strong> Chia thành các nhóm <strong>16 bit</strong>. Khi tính cho UDP, dùng tiêu đề giả từ IP, tiêu đề UDP với ô checksum đặt bằng 0 và dữ liệu.</li>
            <li><strong>Bước 2 (Cộng quay vòng):</strong> Cộng nhị phân từng đôi; nếu tràn bit nhớ ra ngoài bit thứ 16 (<code>carry = 1</code>) → <strong>cộng quay vòng (wrap-around)</strong> bit 1 đó vào cuối (LSB).</li>
            <li><strong>Bước 3 (Lấy Bù 1):</strong> Đảo toàn bộ bit <code>0 ↔ 1</code> (hệ Hexa: <code>FFFF − Tổng</code>) → thu được <strong>Checksum</strong>.</li>
            <li><strong>Bước 4.</strong> Bên nhận cộng cả checksum theo cách trên. Nếu tổng là <code>FFFF</code> (16 bit 1) thì <strong>chưa phát hiện lỗi</strong>. Nếu khác, phép kiểm tra thất bại.</li>
          </ul>
          <div class="sg-warn" style="margin-top:5px;">
            ⚠️ Phát hiện <strong>100% lỗi 1 bit</strong>, nhưng <strong>có thể bỏ sót lỗi 2 bit</strong> nếu 2 lỗi triệt tiêu nhau (+1 và −1 cùng cột).
          </div>
        </div>

        <div class="sg-card sg-col-7">
          <div class="sg-card-head"><span class="sg-num">4</span>Ví dụ từng bước: Tính Checksum 3 từ 16-bit &amp; Kiểm tra nhận</div>
          <div class="sg-code" style="line-height:1.42;font-size:10.8px;">
  W1:        1110 0110 0110 0110   (E666)
+ W2:        1101 0101 0101 0101   (D555)
-----------------------------------------
Tổng tạm 1: (1) 1011 1011 1011 1011  &larr; Tràn bit nhớ = 1 (wrap-around)
+ Nhớ:                            1
-----------------------------------------
Sum12:       1011 1011 1011 1100   (BBBC)
+ W3:        0101 0101 0101 0101   (5555)
-----------------------------------------
Tổng tạm 2: (1) 0001 0001 0001 0001  &larr; Tràn bit nhớ = 1 (wrap-around)
+ Nhớ:                            1
-----------------------------------------
Sum123:      0001 0001 0001 0010   (1112)
Bù 1 (~):    1110 1110 1110 1101   (EEED) &larr; CHECKSUM gửi đi!</div>
          <div class="sg-ok-row" style="margin-top:5px;font-size:11px;padding:4px 8px;border-radius:6px;background:#ECFDF5;border:1px solid #6EE7B7;color:#065F46;">
            ✅ <strong>Phía nhận kiểm tra:</strong> <code>Sum123 (0001 0001 0001 0010) + Checksum (1110 1110 1110 1101) = 1111 1111 1111 1111 (FFFF)</code> → <strong>Không phát hiện lỗi!</strong>
          </div>
        </div>
      </div>
    `
  },

  // ==========================================================================
  // CH03-03: Nguyên lý Truyền dữ liệu tin cậy – rdt1.0 đến rdt3.0
  // ==========================================================================
  {
    id: "CH03-03",
    chapter: "ch3",
    chapterLabel: "Chương 3: Tầng giao vận",
    title: "Nguyên lý Truyền dữ liệu tin cậy (rdt1.0 → rdt3.0)",
    subtitle: "Tiến hóa 5 phiên bản RDT · Checksum · ACK/NAK · Sequence # · Duplicate ACK · Countdown Timer & 4 kịch bản rdt3.0",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>`,
    keywords: ["rdt", "rdt1.0", "rdt2.0", "rdt2.1", "rdt2.2", "rdt3.0", "truyền dữ liệu tin cậy", "checksum", "ack", "nak", "duplicate ack", "sequence number", "timer", "timeout", "alternating-bit"],
    bodyHtml: `
      <div class="sg-grid-12">
        <div class="sg-card sg-col-12">
          <div class="sg-card-head"><span class="sg-num">1</span>Lộ trình tiến hóa 5 phiên bản từ kênh lý tưởng đến kênh mất gói</div>
          <div class="sg-timeline">
            <div class="sg-step">
              <span class="sg-pill sg-pill-blue">rdt1.0</span>
              <div style="font-weight:700;font-size:11px;color:#0B2C7A;margin-top:3px;">Kênh hoàn hảo</div>
              <div style="font-size:10.5px;color:#334155;">Không lỗi bit, không mất gói → chỉ gửi &amp; nhận.</div>
            </div>
            <div class="sg-step">
              <span class="sg-pill sg-pill-blue">rdt2.0</span>
              <div style="font-weight:700;font-size:11px;color:#0B2C7A;margin-top:3px;">Kênh có lỗi bit</div>
              <div style="font-size:10.5px;color:#334155;">Thêm <strong>Checksum</strong> + <strong>ACK / NAK</strong>. <em>Lỗ hổng:</em> ACK/NAK bị lỗi!</div>
            </div>
            <div class="sg-step">
              <span class="sg-pill sg-pill-amber">rdt2.1</span>
              <div style="font-weight:700;font-size:11px;color:#92400E;margin-top:3px;">ACK/NAK có lỗi</div>
              <div style="font-size:10.5px;color:#334155;">Thêm <strong>Seq # (0, 1)</strong> để phát hiện &amp; hủy gói trùng lặp.</div>
            </div>
            <div class="sg-step">
              <span class="sg-pill sg-pill-purple">rdt2.2</span>
              <div style="font-weight:700;font-size:11px;color:#5B21B6;margin-top:3px;">Bỏ NAK (NAK-free)</div>
              <div style="font-size:10.5px;color:#334155;">Dùng <strong>Duplicate ACK</strong> (gửi lại ACK của gói nhận đúng cuối).</div>
            </div>
            <div class="sg-step">
              <span class="sg-pill sg-pill-green">rdt3.0</span>
              <div style="font-weight:700;font-size:11px;color:#065F46;margin-top:3px;">Lỗi bit + Mất gói</div>
              <div style="font-size:10.5px;color:#334155;">Thêm <strong>Timer (Timeout)</strong> ở bên gửi để tự truyền lại.</div>
            </div>
          </div>
        </div>

        <div class="sg-card sg-col-8">
          <div class="sg-card-head"><span class="sg-num">2</span>Sơ đồ 4 kịch bản hoạt động của rdt3.0 (Alternating-Bit Protocol)</div>
          <div class="sg-svg-wrap">
            <svg viewBox="0 0 680 235" width="100%" style="max-height:226px;display:block;">
              <defs>
                <marker id="a33b" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#1D4ED8"/></marker>
                <marker id="a33g" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#10B981"/></marker>
                <marker id="a33r" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#EF4444"/></marker>
                <marker id="a33a" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#F59E0B"/></marker>
              </defs>
              <!-- Panel A: Normal -->
              <rect x="4" y="4" width="160" height="226" rx="8" fill="#EFF6FF" stroke="#93C5FD"/>
              <text x="84" y="20" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0B2C7A">(a) Bình thường</text>
              <text x="34" y="36" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Gửi</text>
              <text x="134" y="36" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Nhận</text>
              <line x1="34" y1="42" x2="34" y2="218" stroke="#64748B" stroke-width="1.5"/>
              <line x1="134" y1="42" x2="134" y2="218" stroke="#64748B" stroke-width="1.5"/>
              <line x1="34" y1="54" x2="131" y2="72" stroke="#1D4ED8" stroke-width="1.6" marker-end="url(#a33b)"/>
              <text x="84" y="57" text-anchor="middle" font-size="9" font-weight="700" fill="#1D4ED8">pkt0</text>
              <line x1="134" y1="78" x2="37" y2="96" stroke="#10B981" stroke-width="1.6" marker-end="url(#a33g)"/>
              <text x="84" y="102" text-anchor="middle" font-size="9" font-weight="700" fill="#065F46">ACK0</text>
              <line x1="34" y1="122" x2="131" y2="140" stroke="#1D4ED8" stroke-width="1.6" marker-end="url(#a33b)"/>
              <text x="84" y="125" text-anchor="middle" font-size="9" font-weight="700" fill="#1D4ED8">pkt1</text>
              <line x1="134" y1="146" x2="37" y2="164" stroke="#10B981" stroke-width="1.6" marker-end="url(#a33g)"/>
              <text x="84" y="170" text-anchor="middle" font-size="9" font-weight="700" fill="#065F46">ACK1</text>
              <text x="84" y="210" text-anchor="middle" font-size="8.8" fill="#1E40AF">Luân phiên 0 → 1 → 0</text>

              <!-- Panel B: Packet Loss -->
              <rect x="174" y="4" width="160" height="226" rx="8" fill="#FEF2F2" stroke="#FCA5A5"/>
              <text x="254" y="20" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991B1B">(b) Mất gói tin</text>
              <text x="204" y="36" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Gửi</text>
              <text x="304" y="36" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Nhận</text>
              <line x1="204" y1="42" x2="204" y2="218" stroke="#64748B" stroke-width="1.5"/>
              <line x1="304" y1="42" x2="304" y2="218" stroke="#64748B" stroke-width="1.5"/>
              <line x1="204" y1="54" x2="262" y2="66" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="4 2"/>
              <text x="234" y="54" text-anchor="middle" font-size="9" font-weight="700" fill="#DC2626">pkt1</text>
              <text x="270" y="72" font-size="12" font-weight="700" fill="#DC2626">✕</text>
              <rect x="180" y="96" width="48" height="16" rx="4" fill="#FEE2E2" stroke="#EF4444"/>
              <text x="204" y="107" text-anchor="middle" font-size="8.5" font-weight="700" fill="#991B1B">Timeout</text>
              <line x1="204" y1="122" x2="301" y2="140" stroke="#1D4ED8" stroke-width="1.6" marker-end="url(#a33b)"/>
              <text x="254" y="125" text-anchor="middle" font-size="9" font-weight="700" fill="#1D4ED8">gửi lại pkt1</text>
              <line x1="304" y1="146" x2="207" y2="164" stroke="#10B981" stroke-width="1.6" marker-end="url(#a33g)"/>
              <text x="254" y="170" text-anchor="middle" font-size="9" font-weight="700" fill="#065F46">ACK1</text>
              <text x="254" y="210" text-anchor="middle" font-size="8.8" fill="#991B1B">Hết Timer → gửi lại</text>

              <!-- Panel C: ACK Loss -->
              <rect x="344" y="4" width="160" height="226" rx="8" fill="#FFFBEB" stroke="#FCD34D"/>
              <text x="424" y="20" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400E">(c) Mất gói ACK</text>
              <text x="374" y="36" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Gửi</text>
              <text x="474" y="36" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Nhận</text>
              <line x1="374" y1="42" x2="374" y2="218" stroke="#64748B" stroke-width="1.5"/>
              <line x1="474" y1="42" x2="474" y2="218" stroke="#64748B" stroke-width="1.5"/>
              <line x1="374" y1="52" x2="471" y2="68" stroke="#1D4ED8" stroke-width="1.6" marker-end="url(#a33b)"/>
              <text x="424" y="54" text-anchor="middle" font-size="9" font-weight="700" fill="#1D4ED8">pkt1</text>
              <line x1="474" y1="74" x2="418" y2="86" stroke="#EF4444" stroke-width="1.6" stroke-dasharray="4 2"/>
              <text x="450" y="75" text-anchor="middle" font-size="8.5" font-weight="700" fill="#DC2626">ACK1</text>
              <text x="408" y="92" font-size="12" font-weight="700" fill="#DC2626">✕</text>
              <rect x="350" y="104" width="48" height="16" rx="4" fill="#FEF3C7" stroke="#F59E0B"/>
              <text x="374" y="115" text-anchor="middle" font-size="8.5" font-weight="700" fill="#92400E">Timeout</text>
              <line x1="374" y1="128" x2="471" y2="144" stroke="#F59E0B" stroke-width="1.6" marker-end="url(#a33a)"/>
              <text x="424" y="131" text-anchor="middle" font-size="8.5" font-weight="700" fill="#B45309">pkt1 (trùng)</text>
              <line x1="474" y1="152" x2="377" y2="170" stroke="#10B981" stroke-width="1.6" marker-end="url(#a33g)"/>
              <text x="424" y="176" text-anchor="middle" font-size="9" font-weight="700" fill="#065F46">ACK1</text>
              <text x="424" y="210" text-anchor="middle" font-size="8.5" fill="#92400E">Nhận phát hiện trùng → hủy</text>

              <!-- Panel D: Premature Timeout -->
              <rect x="514" y="4" width="162" height="226" rx="8" fill="#F5F3FF" stroke="#C4B5FD"/>
              <text x="595" y="20" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5B21B6">(d) Timeout quá ngắn</text>
              <text x="544" y="36" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Gửi</text>
              <text x="646" y="36" text-anchor="middle" font-size="9.5" font-weight="700" fill="#334155">Nhận</text>
              <line x1="544" y1="42" x2="544" y2="218" stroke="#64748B" stroke-width="1.5"/>
              <line x1="646" y1="42" x2="646" y2="218" stroke="#64748B" stroke-width="1.5"/>
              <line x1="544" y1="50" x2="643" y2="66" stroke="#1D4ED8" stroke-width="1.6" marker-end="url(#a33b)"/>
              <text x="595" y="52" text-anchor="middle" font-size="9" font-weight="700" fill="#1D4ED8">pkt1</text>
              <line x1="646" y1="72" x2="547" y2="128" stroke="#10B981" stroke-width="1.6" marker-end="url(#a33g)"/>
              <text x="612" y="88" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">ACK1 trễ</text>
              <rect x="520" y="92" width="48" height="15" rx="4" fill="#EDE9FE" stroke="#8B5CF6"/>
              <text x="544" y="102" text-anchor="middle" font-size="8" font-weight="700" fill="#5B21B6">Timeout!</text>
              <line x1="544" y1="112" x2="643" y2="132" stroke="#F59E0B" stroke-width="1.6" marker-end="url(#a33a)"/>
              <text x="598" y="138" text-anchor="middle" font-size="8.5" font-weight="700" fill="#B45309">pkt1 (trùng)</text>
              <line x1="646" y1="148" x2="547" y2="168" stroke="#10B981" stroke-width="1.6" marker-end="url(#a33g)"/>
              <text x="595" y="176" text-anchor="middle" font-size="8.5" font-weight="700" fill="#065F46">ACK1 (bỏ qua)</text>
              <text x="595" y="210" text-anchor="middle" font-size="8.5" fill="#5B21B6">Seq # vẫn xử lý đúng!</text>
            </svg>
          </div>
        </div>

        <div class="sg-card sg-col-4">
          <div class="sg-card-head"><span class="sg-num">3</span>Bản chất &amp; Giới hạn rdt3.0</div>
          <ul class="sg-list">
            <li><strong>Checksum:</strong> Phát hiện lỗi bit trong gói tin.</li>
            <li><strong>Seq # (0/1):</strong> Phân biệt gói mới vs gói truyền lại, khử trùng lặp (duplicate).</li>
            <li><strong>Timer (&gt; 1 RTT):</strong> Phát hiện mất gói hoặc mất ACK.</li>
            <li><strong>Đúng về mặt chức năng</strong> nhưng hiệu năng cực kém vì cơ chế <strong>Stop-and-Wait</strong> (gửi 1 gói rồi đứng chờ suốt 1 RTT).</li>
          </ul>
          <div class="sg-tip" style="margin-top:6px;">
            💡 Để tận dụng đường truyền tốc độ cao → phải dùng <strong>Pipelining</strong> (Gửi nhiều gói liên tiếp chưa cần đợi ACK)!
          </div>
        </div>
      </div>
    `
  },

  // ==========================================================================
  // CH03-04: Hiệu năng Stop-and-Wait vs Pipelining (Go-Back-N & Selective Repeat)
  // ==========================================================================
  {
    id: "CH03-04",
    chapter: "ch3",
    chapterLabel: "Chương 3: Tầng giao vận",
    title: "Hiệu năng Stop-and-Wait vs Pipelining (GBN & SR)",
    subtitle: "Công thức hiệu suất U_sender · Tăng tốc bằng Pipeline · Cửa sổ trượt Go-Back-N (GBN) vs Selective Repeat (SR)",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 6v12M10 6v12M14 6v12M18 6v12"/></svg>`,
    keywords: ["stop-and-wait", "pipelining", "u_sender", "hiệu suất", "go-back-n", "gbn", "selective repeat", "sr", "cửa sổ trượt", "cumulative ack", "individual ack", "buffer"],
    bodyHtml: `
      <div class="sg-grid-12">
        <div class="sg-card sg-col-5">
          <div class="sg-card-head"><span class="sg-num">1</span>Hiệu suất Stop-and-Wait vs Pipeline</div>
          <div class="sg-formula" style="margin-bottom:6px;">
            <strong>U<sub>sender</sub></strong> = (L / R) / (RTT + L / R)
          </div>
          <div class="sg-mini-card" style="font-size:11px;line-height:1.45;">
            <strong style="color:#0B2C7A;">Ví dụ chuẩn (Slide Ch.3):</strong> <code>R = 1 Gbps</code>, <code>L = 8000 bits</code>, <code>RTT = 30 ms</code><br/>
            • Trễ truyền: <code>d<sub>trans</sub> = L/R = 8000 / 10<sup>9</sup> = 0,008 ms</code><br/>
            • <strong>Stop-and-Wait (1 gói):</strong> <code>U = 0,008 / 30,008 ≈ <strong style="color:#DC2626;">0,027%</strong></code> (99,97% rỗi!)<br/>
            • <strong>Pipeline (N = 3 gói):</strong> <code>U = (3 × 0,008) / 30,008 ≈ <strong style="color:#059669;">0,08%</strong></code> (tăng <strong>3 lần</strong>!)
          </div>
          <div class="sg-tip" style="margin-top:6px;">
            🚀 Với <strong>Pipeline N gói</strong> chưa ACK cùng lúc: <code>U<sub>sender</sub> ≈ min(1, N · L/R ÷ (RTT + L/R))</code>. Mô hình bỏ qua ACK, mất gói và giới hạn cửa sổ.
          </div>
        </div>

        <div class="sg-card sg-col-7">
          <div class="sg-card-head"><span class="sg-num">2</span>Cửa sổ trượt N = 4 khi mất pkt2: Go-Back-N vs Selective Repeat</div>
          <div class="sg-svg-wrap">
            <svg viewBox="0 0 600 180" width="100%" style="max-height:174px;display:block;">
              <defs>
                <marker id="a34b" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#1D4ED8"/></marker>
                <marker id="a34g" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#10B981"/></marker>
                <marker id="a34r" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#EF4444"/></marker>
              </defs>
              <!-- Left: Go-Back-N -->
              <rect x="4" y="4" width="288" height="172" rx="8" fill="#EFF6FF" stroke="#93C5FD"/>
              <text x="148" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Go-Back-N (N = 4): Hủy gói sai thứ tự</text>
              <!-- Window bar -->
              <rect x="18" y="28" width="26" height="18" rx="3" fill="#10B981"/><text x="31" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">0</text>
              <rect x="47" y="28" width="26" height="18" rx="3" fill="#10B981"/><text x="60" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">1</text>
              <rect x="74" y="25" width="118" height="24" rx="4" fill="none" stroke="#1D4ED8" stroke-width="1.8"/>
              <rect x="77" y="28" width="26" height="18" rx="3" fill="#EF4444"/><text x="90" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">2✕</text>
              <rect x="106" y="28" width="26" height="18" rx="3" fill="#3B82F6"/><text x="119" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">3</text>
              <rect x="135" y="28" width="26" height="18" rx="3" fill="#3B82F6"/><text x="148" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">4</text>
              <rect x="164" y="28" width="26" height="18" rx="3" fill="#3B82F6"/><text x="177" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">5</text>
              <text x="236" y="41" text-anchor="middle" font-size="9" font-weight="700" fill="#1D4ED8">Cửa sổ N=4</text>

              <!-- Flow lines -->
              <text x="24" y="68" font-size="9.5" font-weight="700" fill="#0B2C7A">Gửi:</text>
              <text x="58" y="68" font-size="9.5" fill="#1E293B">pkt2 <tspan fill="#DC2626" font-weight="700">(MẤT ✕)</tspan>, pkt3, pkt4, pkt5</text>
              <text x="24" y="88" font-size="9.5" font-weight="700" fill="#991B1B">Nhận:</text>
              <text x="58" y="88" font-size="9.5" fill="#991B1B">Hủy bỏ pkt3,4,5! Lặp lại <tspan font-weight="700">ACK1</tspan></text>
              <rect x="18" y="102" width="260" height="36" rx="6" fill="#FEE2E2" stroke="#EF4444"/>
              <text x="148" y="117" text-anchor="middle" font-size="9.5" font-weight="700" fill="#991B1B">Khi Timeout(2) xảy ra:</text>
              <text x="148" y="131" text-anchor="middle" font-size="9.5" font-weight="700" fill="#DC2626">Truyền lại CẢ CỤM: pkt2, pkt3, pkt4, pkt5!</text>
              <text x="148" y="160" text-anchor="middle" font-size="9" fill="#1E40AF">1 Timer duy nhất (gói cũ nhất) · Cumulative ACK</text>

              <!-- Right: Selective Repeat -->
              <rect x="304" y="4" width="292" height="172" rx="8" fill="#ECFDF5" stroke="#6EE7B7"/>
              <text x="450" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#065F46">Selective Repeat (N = 4): Đệm gói sai thứ tự</text>
              <!-- Window bar -->
              <rect x="318" y="28" width="26" height="18" rx="3" fill="#10B981"/><text x="331" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">0</text>
              <rect x="347" y="28" width="26" height="18" rx="3" fill="#10B981"/><text x="360" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">1</text>
              <rect x="374" y="25" width="118" height="24" rx="4" fill="none" stroke="#059669" stroke-width="1.8"/>
              <rect x="377" y="28" width="26" height="18" rx="3" fill="#EF4444"/><text x="390" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">2✕</text>
              <rect x="406" y="28" width="26" height="18" rx="3" fill="#F59E0B"/><text x="419" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">3★</text>
              <rect x="435" y="28" width="26" height="18" rx="3" fill="#F59E0B"/><text x="448" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">4★</text>
              <rect x="464" y="28" width="26" height="18" rx="3" fill="#F59E0B"/><text x="477" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#FFF">5★</text>
              <text x="540" y="41" text-anchor="middle" font-size="9" font-weight="700" fill="#065F46">★ Đã đệm</text>

              <text x="324" y="68" font-size="9.5" font-weight="700" fill="#065F46">Gửi:</text>
              <text x="358" y="68" font-size="9.5" fill="#1E293B">pkt2 <tspan fill="#DC2626" font-weight="700">(MẤT ✕)</tspan>, pkt3, pkt4, pkt5</text>
              <text x="324" y="88" font-size="9.5" font-weight="700" fill="#047857">Nhận:</text>
              <text x="358" y="88" font-size="9.5" fill="#047857">Lưu đệm pkt3,4,5 · Gửi riêng <tspan font-weight="700">ACK3,4,5</tspan></text>
              <rect x="318" y="102" width="264" height="36" rx="6" fill="#D1FAE5" stroke="#10B981"/>
              <text x="450" y="117" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">Khi Timeout(2) xảy ra:</text>
              <text x="450" y="131" text-anchor="middle" font-size="9.5" font-weight="700" fill="#047857">CHỈ truyền lại duy nhất pkt2 → giao đủ 2..5!</text>
              <text x="450" y="160" text-anchor="middle" font-size="9" fill="#065F46">Timer riêng từng gói · Individual ACK</text>
            </svg>
          </div>
        </div>

        <div class="sg-card sg-col-12">
          <div class="sg-card-head"><span class="sg-num">3</span>Bảng so sánh trực diện Go-Back-N (GBN) vs Selective Repeat (SR)</div>
          <table class="sg-table">
            <thead>
              <tr>
                <th style="width:18%;">Tiêu chí</th>
                <th style="width:41%;">Go-Back-N (GBN — Quay lui N)</th>
                <th style="width:41%;">Selective Repeat (SR — Chọn lọc lặp lại)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Kiểu xác nhận ACK</strong></td>
                <td><span class="sg-pill sg-pill-blue">Cumulative ACK</span> <code>ACK(n)</code> xác nhận mọi gói từ đầu đến <code>n</code>.</td>
                <td><span class="sg-pill sg-pill-green">Individual ACK</span> Gửi ACK xác nhận riêng cho từng gói nhận đúng.</td>
              </tr>
              <tr>
                <td><strong>Gói đến sai thứ tự</strong></td>
                <td><strong>Hủy bỏ ngay</strong> (không lưu đệm bên nhận), gửi lại ACK gói lớn nhất đúng thứ tự.</td>
                <td><strong>Lưu vào vùng đệm (Buffer)</strong>, chờ gói khuyết đến đủ mới chuyển lên tầng trên.</td>
              </tr>
              <tr>
                <td><strong>Bộ đếm Timer</strong></td>
                <td>Chỉ dùng <strong>1 Timer</strong> cho gói cũ nhất chưa nhận ACK (<code>send_base</code>).</td>
                <td>Mỗi gói chưa nhận ACK có <strong>1 Timer riêng biệt</strong>.</td>
              </tr>
              <tr>
                <td><strong>Xử lý Timeout(n)</strong></td>
                <td>Truyền lại <strong>gói n và TẤT CẢ gói sau n</strong> trong cửa sổ (tốn băng thông).</td>
                <td><strong>Chỉ truyền lại duy nhất gói n</strong> bị mất (tiết kiệm băng thông, phức tạp hơn).</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `
  },

  // ==========================================================================
  // CH03-05: Giao thức TCP – Cấu trúc Segment, Seq/Ack # & Quản lý kết nối
  // ==========================================================================
  {
    id: "CH03-05",
    chapter: "ch3",
    chapterLabel: "Chương 3: Tầng giao vận",
    title: "Giao thức TCP – Segment, Seq/Ack # & Quản lý kết nối",
    subtitle: "Header tối thiểu 20 Byte · Đánh số theo luồng Byte (Seq # & Ack # tích lũy) · Bắt tay 3 bước & Đóng 4 bước",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17l9.2-9.2M17 17V7H7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="7" r="2"/></svg>`,
    keywords: ["tcp", "segment", "header 20 byte", "sequence number", "seq", "acknowledgement number", "ack", "536", "mss", "uaprsf", "syn", "fin", "bắt tay 3 bước", "3-way handshake", "đóng kết nối 4 bước"],
    bodyHtml: `
      <div class="sg-grid-12">
        <div class="sg-card sg-col-6">
          <div class="sg-card-head"><span class="sg-num">1</span>Cấu trúc TCP Segment Header (Tối thiểu 20 Bytes)</div>
          <div class="sg-packet" style="display:grid;grid-template-columns:repeat(12,1fr);gap:3px;font-size:10.5px;">
            <div class="sg-field" style="grid-column:span 6;background:#DBEAFE;border-color:#3B82F6;color:#0B2C7A;"><strong>Source Port</strong> (16b)</div>
            <div class="sg-field" style="grid-column:span 6;background:#DBEAFE;border-color:#3B82F6;color:#0B2C7A;"><strong>Dest Port</strong> (16b)</div>
            <div class="sg-field" style="grid-column:span 12;background:#EFF6FF;border-color:#1D4ED8;color:#0B2C7A;"><strong>Sequence Number</strong> (32 bits — Số thứ tự byte đầu tiên)</div>
            <div class="sg-field" style="grid-column:span 12;background:#D1FAE5;border-color:#10B981;color:#065F46;"><strong>Acknowledgement Number</strong> (32 bits — Byte tiếp theo đang chờ)</div>
            <div class="sg-field" style="grid-column:span 2;background:#F1F5F9;border-color:#94A3B8;color:#334155;"><strong>HLen</strong><br/>4b</div>
            <div class="sg-field" style="grid-column:span 4;background:#FEE2E2;border-color:#EF4444;color:#991B1B;"><strong>U A P R S F</strong><br/>6 cờ điều khiển</div>
            <div class="sg-field" style="grid-column:span 6;background:#FEF3C7;border-color:#F59E0B;color:#92400E;"><strong>Receive Window (rwnd)</strong><br/>16b (Điều khiển luồng)</div>
            <div class="sg-field" style="grid-column:span 6;background:#EDE9FE;border-color:#8B5CF6;color:#5B21B6;"><strong>Checksum</strong> (16b)</div>
            <div class="sg-field" style="grid-column:span 6;background:#F8FAFC;border-color:#CBD5E1;color:#475569;"><strong>Urgent Pointer</strong> (16b)</div>
          </div>
          <div style="font-size:10.5px;color:#475569;margin-top:4px;">
            <strong>6 cờ:</strong> <code>URG</code> · <code>ACK</code> (xác nhận) · <code>PSH</code> · <code>RST</code> (reset) · <code>SYN</code> (thiết lập) · <code>FIN</code> (đóng).
          </div>
        </div>

        <div class="sg-card sg-col-6">
          <div class="sg-card-head"><span class="sg-num">2</span>Đánh số theo Luồng Byte (Byte-Stream Seq &amp; Ack)</div>
          <ul class="sg-list">
            <li><strong>Sequence Number (Seq #):</strong> Số thứ tự của <strong>byte dữ liệu đầu tiên</strong> trong phần payload của Segment.</li>
            <li><strong>Ví dụ File 500.000 B, MSS = 1000 B:</strong>
              <br/><span class="sg-pill sg-pill-blue">Seg 1: Seq=0 (0..999)</span> <span class="sg-pill sg-pill-blue">Seg 2: Seq=1000 (1000..1999)</span> <span class="sg-pill sg-pill-blue">Seg 3: Seq=2000</span>
            </li>
            <li><strong>Acknowledgement Number (Ack #):</strong> Số thứ tự của <strong>byte tiếp theo đang mong đợi</strong> (ACK tích lũy — Cumulative ACK).</li>
          </ul>
          <div class="sg-tip" style="margin-top:5px;">
            🎯 <strong>Ví dụ kinh điển hay thi:</strong> A đã nhận đủ byte <code>0..535</code> và nhận thêm <code>900..1000</code> (đang thiếu <code>536..899</code>) → A vẫn gửi <strong><code>Ack # = 536</code></strong>!
          </div>
        </div>

        <div class="sg-card sg-col-7">
          <div class="sg-card-head"><span class="sg-num">3</span>Thiết lập kết nối (Bắt tay 3 bước) &amp; Đóng kết nối (4 bước)</div>
          <div class="sg-svg-wrap">
            <svg viewBox="0 0 600 175" width="100%" style="max-height:168px;display:block;">
              <defs>
                <marker id="a35b" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#1D4ED8"/></marker>
                <marker id="a35g" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#10B981"/></marker>
                <marker id="a35r" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#EF4444"/></marker>
              </defs>
              <!-- Left: 3-Way Handshake -->
              <rect x="4" y="4" width="308" height="167" rx="8" fill="#EFF6FF" stroke="#93C5FD"/>
              <text x="158" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#0B2C7A">Bắt tay 3 bước (3-Way Handshake)</text>
              <text x="48" y="36" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Client</text>
              <text x="268" y="36" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Server</text>
              <line x1="48" y1="42" x2="48" y2="160" stroke="#1D4ED8" stroke-width="2"/>
              <line x1="268" y1="42" x2="268" y2="160" stroke="#1D4ED8" stroke-width="2"/>

              <line x1="48" y1="54" x2="264" y2="74" stroke="#1D4ED8" stroke-width="1.8" marker-end="url(#a35b)"/>
              <text x="158" y="57" text-anchor="middle" font-size="9.5" font-weight="700" fill="#1D4ED8">① SYN=1, Seq=x (không dữ liệu)</text>

              <line x1="268" y1="86" x2="52" y2="108" stroke="#10B981" stroke-width="1.8" marker-end="url(#a35g)"/>
              <text x="158" y="92" text-anchor="middle" font-size="9.5" font-weight="700" fill="#065F46">② SYN=1, ACK=1, Seq=y, Ack=x+1</text>

              <line x1="48" y1="124" x2="264" y2="146" stroke="#1D4ED8" stroke-width="1.8" marker-end="url(#a35b)"/>
              <text x="158" y="129" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0B2C7A">③ SYN=0, ACK=1, Seq=x+1, Ack=y+1</text>
              <text x="158" y="156" text-anchor="middle" font-size="8.8" font-weight="600" fill="#047857">★ Bước ③ có thể bắt đầu kèm theo dữ liệu!</text>

              <!-- Right: 4-Way Teardown -->
              <rect x="322" y="4" width="274" height="167" rx="8" fill="#FEF2F2" stroke="#FCA5A5"/>
              <text x="459" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#991B1B">Đóng kết nối 4 bước (FIN / ACK)</text>
              <text x="366" y="36" text-anchor="middle" font-size="10" font-weight="700" fill="#991B1B">Client (A)</text>
              <text x="552" y="36" text-anchor="middle" font-size="10" font-weight="700" fill="#991B1B">Server (B)</text>
              <line x1="366" y1="42" x2="366" y2="160" stroke="#EF4444" stroke-width="2"/>
              <line x1="552" y1="42" x2="552" y2="160" stroke="#EF4444" stroke-width="2"/>

              <line x1="366" y1="50" x2="548" y2="64" stroke="#EF4444" stroke-width="1.6" marker-end="url(#a35r)"/>
              <text x="459" y="53" text-anchor="middle" font-size="9" font-weight="700" fill="#DC2626">① FIN = 1</text>

              <line x1="552" y1="74" x2="370" y2="88" stroke="#10B981" stroke-width="1.6" marker-end="url(#a35g)"/>
              <text x="459" y="77" text-anchor="middle" font-size="9" font-weight="700" fill="#065F46">② ACK</text>

              <line x1="552" y1="100" x2="370" y2="114" stroke="#EF4444" stroke-width="1.6" marker-end="url(#a35r)"/>
              <text x="459" y="103" text-anchor="middle" font-size="9" font-weight="700" fill="#DC2626">③ FIN = 1</text>

              <line x1="366" y1="126" x2="548" y2="140" stroke="#10B981" stroke-width="1.6" marker-end="url(#a35g)"/>
              <text x="459" y="129" text-anchor="middle" font-size="9" font-weight="700" fill="#065F46">④ ACK</text>
              <text x="459" y="158" text-anchor="middle" font-size="8.8" font-weight="600" fill="#991B1B">Client chờ Timed Wait → Closed</text>
            </svg>
          </div>
        </div>

        <div class="sg-card sg-col-5">
          <div class="sg-card-head"><span class="sg-num">4</span>Đặc tính TCP &amp; Điểm hay nhầm</div>
          <ul class="sg-list">
            <li><strong>Point-to-Point:</strong> 1 bên gửi – 1 bên nhận (không multicast).</li>
            <li><strong>Full-Duplex:</strong> Truyền nhận song công 2 chiều trên cùng kết nối.</li>
            <li><strong>MSS (Maximum Segment Size):</strong> Kích thước tối đa phần <strong>dữ liệu ứng dụng</strong> (không tính TCP/IP header).</li>
          </ul>
          <div class="sg-warn" style="margin-top:6px;">
            ⚠️ <strong>Cạm bẫy thi:</strong> Bước 1 (<code>SYN</code>) &amp; Bước 2 (<code>SYNACK</code>) <strong>KHÔNG</strong> mang dữ liệu; chỉ Bước 3 (<code>ACK</code>) mới có thể mang dữ liệu!
          </div>
        </div>
      </div>
    `
  },

  // ==========================================================================
  // CH03-06: Điều khiển luồng (Flow Control) & Điều khiển tắc nghẽn (Congestion Control)
  // ==========================================================================
  {
    id: "CH03-06",
    chapter: "ch3",
    chapterLabel: "Chương 3: Tầng giao vận",
    title: "Điều khiển luồng (Flow) & Điều khiển tắc nghẽn (Congestion)",
    subtitle: "rwnd bảo vệ bộ đệm nhận · cwnd điều chỉnh tải mạng · Biểu đồ minh họa TCP Reno",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    keywords: ["flow control", "điều khiển luồng", "rwnd", "rcvbuffer", "4096", "congestion control", "điều khiển tắc nghẽn", "cwnd", "threshold", "ssthresh", "slow-start", "congestion avoidance", "timeout", "3 duplicate acks"],
    bodyHtml: `
      <div class="sg-grid-12">
        <div class="sg-card sg-col-5">
          <div class="sg-card-head"><span class="sg-num">1</span>Điều khiển luồng (Flow Control — rwnd)</div>
          <ul class="sg-list">
            <li><strong>Mục tiêu:</strong> Ngăn bên gửi phát quá nhanh làm <strong>tràn bộ đệm bên nhận</strong> (<code>RcvBuffer</code>; 4096 Bytes chỉ là ví dụ, thực tế tùy hệ điều hành/cấu hình).</li>
            <li>Bên nhận quảng bá khoảng trống bộ đệm qua trường <strong><code>rwnd</code></strong> trong TCP Header phản hồi.</li>
          </ul>
          <div class="sg-formula" style="margin:6px 0;font-size:11px;">
            <strong>rwnd</strong> = RcvBuffer − [LastByteRcvd − LastByteRead]
          </div>
          <div class="sg-tip">
            📌 Bên gửi luôn giữ lượng dữ liệu chưa ACK: <code>≤ min(cwnd, rwnd)</code>. Khi <code>rwnd = 0</code>, gửi gói thăm dò 1 byte để tránh tắc chết.
          </div>
        </div>

        <div class="sg-card sg-col-7">
          <div class="sg-card-head"><span class="sg-num">2</span>Biểu đồ cwnd minh họa theo TCP Reno (cwnd &amp; ssthresh)</div>
          <div class="sg-svg-wrap">
            <svg viewBox="0 0 600 195" width="100%" style="max-height:188px;display:block;">
              <!-- Grid & Axes -->
              <line x1="48" y1="162" x2="582" y2="162" stroke="#334155" stroke-width="1.6"/>
              <line x1="48" y1="18" x2="48" y2="162" stroke="#334155" stroke-width="1.6"/>
              <text x="16" y="92" transform="rotate(-90 16 92)" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">cwnd (MSS)</text>
              <text x="315" y="186" text-anchor="middle" font-size="10" font-weight="700" fill="#0B2C7A">Vòng truyền (Transmission Round / RTT)</text>

              <!-- Horizontal guides -->
              <line x1="48" y1="30" x2="578" y2="30" stroke="#E2E8F0" stroke-dasharray="3 3"/>
              <text x="42" y="34" text-anchor="end" font-size="9" fill="#475569">12</text>
              <line x1="48" y1="74" x2="578" y2="74" stroke="#E2E8F0" stroke-dasharray="3 3"/>
              <text x="42" y="78" text-anchor="end" font-size="9" fill="#475569">8</text>
              <line x1="48" y1="96" x2="578" y2="96" stroke="#E2E8F0" stroke-dasharray="3 3"/>
              <text x="42" y="100" text-anchor="end" font-size="9" fill="#475569">6</text>
              <line x1="48" y1="118" x2="578" y2="118" stroke="#E2E8F0" stroke-dasharray="3 3"/>
              <text x="42" y="122" text-anchor="end" font-size="9" fill="#475569">4</text>
              <text x="42" y="155" text-anchor="end" font-size="9" fill="#475569">1</text>

              <!-- Threshold dashed lines -->
              <line x1="48" y1="74" x2="275" y2="74" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="6 4"/>
              <text x="112" y="68" font-size="9" font-weight="700" fill="#D97706">threshold = 8</text>

              <line x1="275" y1="96" x2="465" y2="96" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="6 4"/>
              <text x="368" y="90" font-size="9" font-weight="700" fill="#D97706">threshold = 6</text>

              <line x1="465" y1="118" x2="575" y2="118" stroke="#F59E0B" stroke-width="1.6" stroke-dasharray="6 4"/>
              <text x="525" y="132" font-size="9" font-weight="700" fill="#D97706">threshold = 4</text>

              <!-- Phase 1: Slow-Start 1->2->4->8 -->
              <polyline points="55,151 85,140 115,118 145,74" fill="none" stroke="#10B981" stroke-width="2.6"/>
              <text x="90" y="108" font-size="9" font-weight="700" fill="#059669">SS (×2)</text>

              <!-- Phase 2: Congestion Avoidance 8->9->10->11->12 -->
              <polyline points="145,74 178,63 210,52 242,41 275,30" fill="none" stroke="#1D4ED8" stroke-width="2.6"/>
              <text x="206" y="42" font-size="9" font-weight="700" fill="#1D4ED8">CA (+1 MSS)</text>

              <!-- Event 1: Timeout at 12 -> drop to 1 -->
              <line x1="275" y1="30" x2="275" y2="151" stroke="#EF4444" stroke-width="2" stroke-dasharray="4 2"/>
              <circle cx="275" cy="30" r="4" fill="#EF4444"/>
              <rect x="218" y="10" width="114" height="16" rx="4" fill="#FEE2E2" stroke="#EF4444"/>
              <text x="275" y="21" text-anchor="middle" font-size="8.8" font-weight="700" fill="#991B1B">Timeout! (cwnd→1)</text>

              <!-- Phase 3: Slow-Start 1->2->4->6, then CA 6->7->8 -->
              <polyline points="275,151 305,140 335,118 365,96" fill="none" stroke="#10B981" stroke-width="2.6"/>
              <text x="310" y="148" font-size="8.8" font-weight="700" fill="#059669">SS</text>
              <polyline points="365,96 415,85 465,74" fill="none" stroke="#1D4ED8" stroke-width="2.6"/>
              <text x="415" y="75" font-size="8.8" font-weight="700" fill="#1D4ED8">CA (+1)</text>

              <!-- Event 2: 3 Dup ACKs at 8 -> drop to 4 -->
              <line x1="465" y1="74" x2="465" y2="118" stroke="#8B5CF6" stroke-width="2" stroke-dasharray="4 2"/>
              <circle cx="465" cy="74" r="4" fill="#8B5CF6"/>
              <rect x="410" y="46" width="118" height="16" rx="4" fill="#EDE9FE" stroke="#8B5CF6"/>
              <text x="469" y="57" text-anchor="middle" font-size="8.8" font-weight="700" fill="#5B21B6">3 Dup ACKs · ssthresh=4</text>

              <!-- Phase 4: Directly to CA 4->5->6->7 -->
              <polyline points="465,118 502,107 538,96 574,85" fill="none" stroke="#1D4ED8" stroke-width="2.6"/>
              <text x="530" y="88" font-size="8.8" font-weight="700" fill="#1D4ED8">CA (+1)</text>
            </svg>
          </div>
        </div>

        <div class="sg-card sg-col-6">
          <div class="sg-card-head"><span class="sg-num">3</span>Hai pha tăng trưởng của cwnd</div>
          <div class="sg-grid-2" style="gap:8px;">
            <div class="sg-mini-card" style="background:#ECFDF5;border-color:#6EE7B7;">
              <div style="font-weight:700;color:#065F46;font-size:11.5px;">🚀 Khởi đầu chậm (Slow-Start)</div>
              <div style="font-size:11px;line-height:1.42;color:#1E293B;margin-top:3px;">
                • Khởi đầu <code>cwnd = 1 MSS</code>.<br/>
                • Mỗi RTT tăng <strong>gấp đôi (×2 hàm mũ)</strong>: 1 → 2 → 4 → 8…<br/>
                • Dừng khi <code>cwnd ≥ threshold</code>.
              </div>
            </div>
            <div class="sg-mini-card" style="background:#EFF6FF;border-color:#93C5FD;">
              <div style="font-weight:700;color:#0B2C7A;font-size:11.5px;">📈 Tránh tắc nghẽn (CA)</div>
              <div style="font-size:11px;line-height:1.42;color:#1E293B;margin-top:3px;">
                • Khi <code>cwnd ≥ threshold</code>.<br/>
                • Mỗi RTT tăng tuyến tính <strong>+1 MSS</strong> (cấp số cộng).<br/>
                • Dò tìm băng thông an toàn.
              </div>
            </div>
          </div>
        </div>

        <div class="sg-card sg-col-6">
          <div class="sg-card-head"><span class="sg-num">4</span>Phản ứng minh họa khi phát hiện tắc nghẽn (Reno)</div>
          <table class="sg-table">
            <thead>
              <tr><th>Sự kiện nghẽn</th><th>ssthresh mới</th><th>cwnd / phản ứng</th><th>Pha kế tiếp</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><span class="sg-pill sg-pill-red">Timeout</span> <small>(nặng)</small></td>
                <td><code>max(FlightSize / 2, 2 MSS)</code></td>
                <td><strong><code>1 MSS</code></strong></td>
                <td>Về <strong>Slow-Start</strong> (×2)</td>
              </tr>
              <tr>
                <td><span class="sg-pill sg-pill-purple">3 Dup ACKs</span> <small>(nhẹ)</small></td>
                <td><code>max(FlightSize / 2, 2 MSS)</code></td>
                <td><strong>Fast Retransmit / Fast Recovery</strong></td>
                <td>Reno trở về <strong>CA</strong> sau ACK mới</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `
  },

  // ==========================================================================
  // CH03-07: Tổng kết Chương 3 – So sánh TCP vs UDP, Bảng RDT & Bài tập mẫu
  // ==========================================================================
  {
    id: "CH03-07",
    chapter: "ch3",
    chapterLabel: "Chương 3: Tầng giao vận",
    title: "Tổng kết Chương 3 – TCP vs UDP, RDT & Bài tập mẫu",
    subtitle: "Đối chiếu TCP vs UDP · 6 cơ chế RDT · Giải nhanh bài tập Telnet & Checksum Hexa · Lỗi hay nhầm khi thi",
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    keywords: ["tổng kết chương 3", "so sánh tcp udp", "bảng rdt", "bài tập telnet", "checksum hexa", "5E8C", "9D7A", "lỗi hay nhầm", "ôn thi"],
    bodyHtml: `
      <div class="sg-grid-12">
        <div class="sg-card sg-col-6">
          <div class="sg-card-head"><span class="sg-num">1</span>Bảng so sánh toàn diện TCP vs UDP</div>
          <table class="sg-table">
            <thead>
              <tr><th>Tiêu chí</th><th>TCP</th><th>UDP</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Kết nối</strong></td><td>Hướng kết nối (3-Way)</td><td>Không kết nối (0 RTT)</td></tr>
              <tr><td><strong>Phân kênh</strong></td><td><strong>4-tuple</strong> (Src/Dst IP &amp; Port)</td><td><strong>2-tuple</strong> (Dst IP &amp; Port)</td></tr>
              <tr><td><strong>Tin cậy</strong></td><td>Có (Seq, ACK, Timer)</td><td>Không (Best-effort)</td></tr>
              <tr><td><strong>Header</strong></td><td>Tối thiểu <strong>20 Bytes</strong></td><td>Cố định <strong>8 Bytes</strong></td></tr>
              <tr><td><strong>Điều khiển</strong></td><td>Flow (<code>rwnd</code>) &amp; Congestion (<code>cwnd</code>)</td><td>Không có</td></tr>
              <tr><td><strong>Ứng dụng</strong></td><td>HTTP, FTP, SMTP, Telnet</td><td>DNS, SNMP, VoIP, Video</td></tr>
            </tbody>
          </table>
        </div>

        <div class="sg-card sg-col-6">
          <div class="sg-card-head"><span class="sg-num">2</span>Bảng tổng kết 6 cơ chế Truyền tin cậy (RDT)</div>
          <table class="sg-table">
            <thead>
              <tr><th>Cơ chế</th><th>Vai trò cốt lõi</th></tr>
            </thead>
            <tbody>
              <tr><td><span class="sg-pill sg-pill-blue">Checksum</span></td><td>Phát hiện lỗi bit trong gói tin truyền qua kênh nhiễu.</td></tr>
              <tr><td><span class="sg-pill sg-pill-blue">Seq #</span></td><td>Đánh thứ tự gói/byte; phát hiện &amp; hủy gói trùng lặp.</td></tr>
              <tr><td><span class="sg-pill sg-pill-green">ACK</span></td><td>Báo nhận gói đúng (Cumulative ở GBN/TCP; Individual ở SR).</td></tr>
              <tr><td><span class="sg-pill sg-pill-amber">NAK</span></td><td>Báo lỗi tường minh (<code>rdt2.0/2.1</code>; <code>rdt2.2</code> thay bằng Dup ACK).</td></tr>
              <tr><td><span class="sg-pill sg-pill-red">Timer</span></td><td>Phát hiện mất gói / mất ACK để tự truyền lại (<code>rdt3.0+</code>).</td></tr>
              <tr><td><span class="sg-pill sg-pill-purple">Pipeline</span></td><td>Gửi N gói cùng lúc tăng <code>U<sub>sender</sub></code> gấp N lần (GBN, SR).</td></tr>
            </tbody>
          </table>
        </div>

        <div class="sg-card sg-col-7">
          <div class="sg-card-head"><span class="sg-num">3</span>Giải nhanh 2 bài tập mẫu trọng tâm (Slide Chương 3)</div>
          <div class="sg-grid-2" style="gap:8px;">
            <div class="sg-mini-card" style="font-size:10.8px;line-height:1.42;">
              <div style="font-weight:700;color:#0B2C7A;margin-bottom:3px;">🔌 BT1: Telnet A, B → Server S (:23)</div>
              • <code>A→S</code>: Src <code>P<sub>A</sub></code>, Dst <code>23</code> · <code>S→A</code>: Src <code>23</code>, Dst <code>P<sub>A</sub></code><br/>
              • <code>B→S</code>: Src <code>P<sub>B</sub></code>, Dst <code>23</code> · <code>S→B</code>: Src <code>23</code>, Dst <code>P<sub>B</sub></code><br/>
              • <strong>Khác Host</strong> (IP<sub>A</sub>≠IP<sub>B</sub>): P<sub>A</sub> <strong style="color:#059669;">CÓ THỂ =</strong> P<sub>B</sub> (4-tuple).<br/>
              • <strong>Cùng Host</strong> (IP<sub>A</sub>=IP<sub>B</sub>): P<sub>A</sub> <strong style="color:#DC2626;">KHÔNG THỂ =</strong> P<sub>B</sub>.
            </div>
            <div class="sg-mini-card" style="font-size:10.8px;line-height:1.42;">
              <div style="font-weight:700;color:#0B2C7A;margin-bottom:3px;">🧮 BT2: Checksum Hexa (16-bit)</div>
              • <strong>Tính:</strong> <code>5E8C + 9D7A = FC06</code> (không tràn).<br/>
              &nbsp;&nbsp;Bù 1: <code>FFFF − FC06 = <strong style="color:#1D4ED8;">03F9</strong></code>.<br/>
              • <strong>Kiểm tra:</strong> <code>253A + 17B4 + C321</code><br/>
              &nbsp;&nbsp;= <code>(1)000F</code> → <code>+1</code> = <code>0010 ≠ FFFF</code> → <strong style="color:#DC2626;">BỊ LỖI!</strong>
            </div>
          </div>
        </div>

        <div class="sg-card sg-col-5">
          <div class="sg-card-head"><span class="sg-num">4</span>4 Lỗi hay nhầm kinh điển khi thi</div>
          <div class="sg-warn" style="line-height:1.44;font-size:11px;">
            1. <strong>UDP Length:</strong> Luôn là <code>8 + Data</code> (Bytes), không phải chỉ Data!<br/>
            2. <strong>TCP Ack #:</strong> Là byte <strong>tiếp theo đang chờ</strong> (<code>536</code>), không phải byte cuối vừa nhận (<code>535</code>)!<br/>
            3. <strong>Timeout vs 3 Dup ACKs:</strong> Timeout → <code>cwnd = 1 MSS</code> (SS); 3 Dup ACKs → Fast Retransmit/Recovery theo Reno!<br/>
            4. <strong>Quên cộng nhớ quay vòng (wrap-around)</strong> ở bit 16 khi tính Checksum!
          </div>
        </div>
      </div>
    `
  }
];
