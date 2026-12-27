'use strict';
lesson({ id: 'quan-he', ch: 3, t: 'Quan hệ chính là cái bảng', ref: 'Chương 3, slide 5 đến 17', min: 15, html: `
<p class="lead">Mô hình quan hệ do E. F. Codd đưa ra năm 1970. Định nghĩa toán học nghe đáng sợ, nhưng kết quả cuối cùng chỉ là một cái bảng.</p>
<h2>Đi từ tập hợp đến bảng</h2>
<p><b>Tích Đề-các</b> D1 × D2 là <b>mọi cặp có thể</b> ghép từ hai tập. Có 3 áo và 2 quần thì có 6 bộ. <b>Quan hệ</b> là những cặp <b>thực sự có nghĩa</b> trong số đó.</p>
${def('<p>Một quan hệ R trên các miền D1, D2, …, Dn là một <b>tập con của tích Đề-các</b>: R ⊆ D1 × D2 × … × Dn. Mỗi bộ chỉ ra mối liên quan nào đó giữa n thành phần giá trị.</p>')}
${use('tichDeCac')}
<h2>Từ điển ba thứ tiếng</h2>
<p>Cùng một thứ có nhiều tên tuỳ người nói. Nắm bảng này thì đọc sách nào cũng hiểu.</p>
<table class="plain"><thead><tr><th>Toán (mô hình quan hệ)</th><th>Nhìn bằng mắt</th><th>Lập trình viên hay gọi</th></tr></thead><tbody><tr><td>Quan hệ (relation)</td><td>Bảng</td><td>Table</td></tr><tr><td>Bộ (tuple)</td><td>Hàng, dòng</td><td>Bản ghi, mẫu tin (record)</td></tr><tr><td>Thuộc tính (attribute)</td><td>Cột</td><td>Trường (field)</td></tr><tr><td>Miền (domain)</td><td>Các giá trị được phép ở một cột</td><td>Kiểu dữ liệu</td></tr><tr><td>Lực lượng</td><td>Số hàng</td><td>Số bản ghi</td></tr></tbody></table>
<p>Kiểu dữ liệu của cột gồm: văn bản (Text, Char, VarChar), số (Number, Float), luận lý (đúng/sai), ngày giờ (Date/Time).</p>
<h2>Sơ đồ quan hệ</h2>
<p>Viết gọn cấu trúc một bảng: tên bảng, rồi danh sách thuộc tính trong ngoặc, gạch chân khoá.</p>
<pre>SINH-VIEN (<u>Masv</u>, Tensv, Que)</pre>
<p>Một sơ đồ quan hệ gồm hai phần: <b>cấu trúc</b> (tên và danh sách thuộc tính) và <b>tập các ràng buộc toàn vẹn</b>. Dữ liệu cụ thể tại một thời điểm gọi là <b>thể hiện của quan hệ</b>.</p>
${plus('<p>Vì quan hệ là một <b>tập hợp</b> nên có hai hệ quả: không có hai bộ giống hệt nhau, và thứ tự các hàng không có ý nghĩa. Bảng trong SQL thì vẫn cho phép dòng trùng nếu bạn không khai báo khoá, nên SQL mới cần từ khoá DISTINCT.</p>')}`,
  quiz: [['HỌ có 3 giá trị, TÊN có 2, NĂM_SINH có 2. Tích Đề-các có bao nhiêu bộ?', ['7', '12', '6'], 1, '3 × 2 × 2 = 12, đúng ví dụ 2 của bài giảng.'], ['“Bộ” trong mô hình quan hệ ứng với gì trong bảng?', ['Hàng', 'Cột', 'Ô'], 0, 'Bộ, hàng, bản ghi là một.'], ['Đổi chỗ hai hàng trong bảng thì quan hệ có thay đổi không?', ['Có', 'Không'], 1, 'Tập hợp không có thứ tự.']] });

lesson({ id: 'rang-buoc', ch: 3, t: 'Ràng buộc toàn vẹn', ref: 'Chương 3, slide 19 đến 27', min: 15, html: `
<p class="lead">Bảng tin điểm ghi “Toán: 85”. Ai cũng biết là gõ nhầm, vì điểm chỉ từ 0 đến 10. Máy thì không biết, trừ khi ta nói cho nó.</p>
${def('<p>Ràng buộc toàn vẹn là một đặc tả về những điều kiện nào đó mà một cơ sở dữ liệu phải thoả mãn <b>bất cứ lúc nào</b> để giữ được tính đúng đắn của nó. Còn gọi là các quy tắc quản lý (Rules).</p>')}
${use('rangBuoc')}
<h2>Phân loại theo phạm vi</h2>
<p>Hỏi: muốn kiểm tra quy tắc này thì phải nhìn vào đâu?</p>
<table class="plain"><thead><tr><th>Phạm vi</th><th>Loại</th><th>Ví dụ</th></tr></thead><tbody>
<tr><td rowspan="3"><b>Một ô</b> (trên thuộc tính)</td><td>Tồn tại</td><td>Họ tên không được NULL</td></tr><tr><td>Giá trị mặc định</td><td>Không nhập số lượng thì lấy 0</td></tr><tr><td>Miền giá trị</td><td>Giới tính chỉ là Nam hoặc Nữ. Biển số xe có dạng XXA-XXXXX</td></tr>
<tr><td><b>Một dòng</b> (trên bộ)</td><td>Liên quan nhiều thuộc tính của cùng bộ</td><td>Hộ khẩu Quảng Ninh thì biển số bắt đầu bằng 14</td></tr>
<tr><td><b>Cả bảng</b> (trên quan hệ)</td><td>Khoá, phụ thuộc hàm, dạng chuẩn, lực lượng</td><td>Không có hai hoá đơn trùng số</td></tr>
<tr><td><b>Nhiều bảng</b></td><td>Tham chiếu, khoá ngoại</td><td>Mỗi dòng chi tiết phải thuộc một hoá đơn có thật</td></tr></tbody></table>
<h2>Viết ràng buộc bằng ký hiệu</h2>
<p>Bài giảng yêu cầu viết được bằng lời và bằng ký hiệu. Dịch từng mảnh một:</p>
<pre>∀cthđ ∈ CHITIẾTHĐ,        với mọi dòng chi tiết hoá đơn,
∃hđ ∈ HÓAĐƠN sao cho      luôn tồn tại một hoá đơn
cthđ.SốHĐ = hđ.SốHĐ       có cùng số hoá đơn.</pre>
<p>Ràng buộc “không trùng khoá”: hai hoá đơn khác nhau thì số khác nhau.</p>
<pre>∀hđ1, hđ2 ∈ HOADON, hđ1 ≠ hđ2 ⇒ hđ1.Sohoadon ≠ hđ2.Sohoadon</pre>
<p>Ràng buộc có tính toán: tổng trị giá trên hoá đơn bằng tổng các dòng.</p>
<pre>∀hđ ∈ HOADON: hđ.Tongtrigia = SUM(cthđ.Trigia)
              với các cthđ ∈ CHITIETHD mà cthđ.Sohoadon = hđ.Sohoadon</pre>
${plus('<p>Trong SQL Server: tồn tại là <code>NOT NULL</code>, mặc định là <code>DEFAULT</code>, miền giá trị và ràng buộc trên bộ là <code>CHECK</code>, khoá là <code>PRIMARY KEY</code> hoặc <code>UNIQUE</code>, tham chiếu là <code>FOREIGN KEY</code>. Ràng buộc cần tính tổng từ bảng khác thì phải dùng trigger, <code>CHECK</code> thông thường không làm được.</p>')}
${warn('<p>Khoá ngoại <b>được phép NULL</b> nếu không khai báo NOT NULL. NULL nghĩa là “chưa biết hoặc chưa có”, khác với việc trỏ tới một mã không tồn tại.</p>')}`,
  quiz: [['“Ngày trả phải sau ngày mượn” trong cùng một phiếu là ràng buộc trên gì?', ['Thuộc tính', 'Bộ', 'Nhiều quan hệ'], 1, 'Nó so hai thuộc tính của cùng một bộ.'], ['“Mã lớp của sinh viên phải có trong bảng LỚP” là ràng buộc gì?', ['Miền giá trị', 'Tồn tại', 'Tham chiếu / khoá ngoại'], 2, 'Phải nhìn sang bảng khác mới kiểm tra được.'], ['Trong SQL, quy tắc “điểm từ 0 đến 10” viết bằng gì?', ['CHECK', 'DEFAULT', 'FOREIGN KEY'], 0, 'CHECK (Diem BETWEEN 0 AND 10).']] });

lesson({ id: 'er-sang-bang', ch: 3, t: 'Chuyển sơ đồ ER thành các bảng', ref: 'Chương 3, slide 29 và 30', min: 15, html: `
<p class="lead">Nếu sơ đồ đã ở dạng hạn chế thì bước này gần như chép lại.</p>
<table class="plain"><thead><tr><th>Thực thể – liên kết</th><th>Quan hệ</th></tr></thead><tbody><tr><td>Kiểu thực thể</td><td>Quan hệ / bảng</td></tr><tr><td>Kiểu thuộc tính</td><td>Thuộc tính / trường</td></tr><tr><td>Thực thể</td><td>Bộ / bản ghi</td></tr><tr><td>Liên kết (2 ngôi, 1-n)</td><td>Khoá ngoại / thuộc tính kết nối</td></tr></tbody></table>
${use('erSangBang')}
<h2>Ví dụ trong bài giảng</h2>
${erd(620, 130, [['b', 'NGOẠI NGỮ', 10, 20, 150, ['_Tên ngoại ngữ', 'Trình độ'], 'mid'], ['a', 'NHÂN VIÊN', 235, 20, 150, ['_Mã số cán bộ', 'Họ tên']], ['c', 'CON', 460, 20, 150, ['_Họ tên', 'Năm sinh'], 'mid']], [['b', 'r', 13, 'a', 'l', 13, 'n', '1'], ['a', 'r', 13, 'c', 'l', 13, '1', 'n']])}
<pre>NHÂN VIÊN (<u>Mã số cán bộ</u>, Họ tên)
NGOẠI NGỮ (<u>Tên ngoại ngữ, Mã số cán bộ</u>, Trình độ)
CON       (<u>Họ tên, Mã số cán bộ</u>, Năm sinh)</pre>
<p>Vì sao khoá của NGOẠI NGỮ phải có Mã số cán bộ? Vì nhiều người cùng biết tiếng Anh. Chỉ “Tiếng Anh” thì chưa biết đang nói trình độ của ai.</p>
<h2>Làm từ sơ đồ kinh điển cũng được</h2>
${plus(`<p>Bạn có thể đi thẳng từ mô hình kinh điển mà không cần vẽ lại dạng hạn chế:</p><ul><li><b>1-n</b>: thêm khoá của bên 1 vào bên n.</li><li><b>n-n và nhiều ngôi</b>: tạo bảng mới, khoá chính gồm khoá của các bên.</li><li><b>1-1</b>: gộp, hoặc đặt khoá ngoại ở một bên và thêm UNIQUE.</li><li><b>Đệ quy 1-n</b> (nhân viên có người quản lý): thêm cột MaQL vào NHANVIEN, trỏ về chính NHANVIEN.</li></ul>`)}
<h2>Tự kiểm tra trước khi đi tiếp</h2>
<ul><li>Bảng nào cũng có khoá chính chưa?</li><li>Mỗi liên kết trong sơ đồ có ứng với một khoá ngoại không?</li><li>Khoá ngoại có cùng kiểu dữ liệu với khoá chính nó trỏ tới không?</li><li>Còn ô nào phải chứa nhiều giá trị không?</li></ul>`,
  quiz: [['Liên kết 1-n giữa KHOA và GIẢNG VIÊN thành gì?', ['Bảng KHOA_GIẢNGVIÊN', 'Cột MãKhoa trong GIẢNG VIÊN', 'Cột MãGV trong KHOA'], 1, 'Khoá của bên 1 đi sang bên n.'], ['Khoá chính của bảng ĐĂNG KÝ sinh ra từ SINH VIÊN n-n MÔN HỌC (mỗi môn học một lần)?', ['MaSV', 'MaMH', '(MaSV, MaMH)'], 2, 'Gộp khoá hai bên.'], ['Sinh viên được học lại cùng một môn ở học kỳ khác và cần lưu cả hai lần. Khoá nên là gì?', ['(MaSV, MaMH)', '(MaSV, MaMH, HocKy)', 'MaSV'], 1, 'Cặp (MaSV, MaMH) khi đó bị trùng, phải thêm HocKy. Quy tắc nghiệp vụ quyết định khoá.']] });

lesson({ id: 'phu-thuoc-ham', ch: 4, t: 'Phụ thuộc hàm', ref: 'Chương 4, slide 3 đến 11', min: 18, html: `
<p class="lead">Tôi nói mã sinh viên, bạn tra ra đúng một họ tên. Tôi nói họ tên, bạn có thể tra ra hai người. Đó là toàn bộ ý tưởng của phụ thuộc hàm.</p>
${def('<p>Cho quan hệ R(U), với X, Y ⊆ U. Nếu hai bộ bất kỳ r1, r2 ∈ R mà r1.X = r2.X thì luôn có r1.Y = r2.Y, ta nói <b>X xác định hàm Y</b>, hay <b>Y phụ thuộc hàm vào X</b>. Ký hiệu X → Y. Tập các phụ thuộc hàm của R ký hiệu là F.</p>')}
<p>Dịch lại: <b>cứ giống nhau ở X thì phải giống nhau ở Y</b>. Tìm được hai dòng giống X mà khác Y là phụ thuộc hàm sai.</p>
${use('kiemTraPTH')}
<h2>Viết phụ thuộc hàm từ đề bài</h2>
<table class="plain"><thead><tr><th>Câu trong đề</th><th>Phụ thuộc hàm</th></tr></thead><tbody><tr><td>Mỗi khách hàng có một mã riêng, một tên, một địa chỉ</td><td>MãKH → TênKH, ĐịaChỉ</td></tr><tr><td>Mỗi hoá đơn của một khách, lập trong một ngày</td><td>SốHĐ → MãKH, NgàyHĐ</td></tr><tr><td>Trong một hoá đơn, mỗi mặt hàng có một số lượng</td><td>SốHĐ, MãMH → SLg</td></tr></tbody></table>
<h2>Các loại phụ thuộc hàm</h2>
<table class="plain"><thead><tr><th>Loại</th><th>Nghĩa</th><th>Ví dụ trên hoá đơn</th></tr></thead><tbody>
<tr><td><b>Hiển nhiên</b></td><td>Vế phải nằm trong vế trái</td><td>MãSV, HọTên → HọTên</td></tr>
<tr><td><b>Sơ đẳng / đầy đủ</b></td><td>Cần đủ cả vế trái</td><td>SốHĐ, MãMH → Đơn giá</td></tr>
<tr class="bad"><td><b>Bộ phận</b></td><td>Chỉ một phần vế trái đã đủ</td><td>SốHĐ, MãMH → TênMH, vì riêng MãMH đã đủ</td></tr>
<tr><td><b>Trực tiếp</b></td><td>Không đi vòng qua thuộc tính nào</td><td>SốHĐ → MãKH</td></tr>
<tr class="bad"><td><b>Bắc cầu</b></td><td>Đi vòng qua thuộc tính trung gian</td><td>SốHĐ → MãKH → HọTên</td></tr>
<tr><td><b>Đa trị</b></td><td>Một giá trị X ứng với một tập giá trị Y</td><td>SốHĐ với MãMH: một hoá đơn có nhiều mặt hàng</td></tr></tbody></table>
<p>Hai loại tô đỏ chính là thủ phạm gây dư thừa. <b>Bộ phận</b> bị loại ở 2NF, <b>bắc cầu</b> bị loại ở 3NF.</p>
${warn('<p>“Đa trị” ở đây <b>không</b> thoả định nghĩa phụ thuộc hàm phía trên: cùng SốHĐ mà MãMH khác nhau. Bài giảng dùng nó để nhận ra nhóm thuộc tính phải tách khi đưa về 1NF. Đừng đưa SốHĐ → MãMH vào F khi tính bao đóng.</p>')}
${plus('<p>X → Y nhìn giống hàm số y = f(x): mỗi x cho đúng một y, nhưng nhiều x có thể cho cùng một y.</p>')}`,
  quiz: [['Hai dòng có cùng MaLop = K1 nhưng TenLop khác nhau. Kết luận?', ['MaLop → TenLop sai', 'TenLop → MaLop sai', 'Không kết luận được'], 0, 'Giống vế trái mà khác vế phải là vi phạm.'], ['F có AB → C và A → C. Phụ thuộc hàm AB → C là loại gì?', ['Đầy đủ', 'Bộ phận', 'Bắc cầu'], 1, 'Riêng A đã xác định C, nên B thừa.'], ['MaSV → MaLop và MaLop → TenLop. MaSV → TenLop là loại gì?', ['Trực tiếp', 'Bắc cầu', 'Hiển nhiên'], 1, 'Đi vòng qua MaLop.'], ['Phụ thuộc hàm nào hiển nhiên?', ['AB → B', 'A → B', 'B → AB'], 0, 'B nằm sẵn trong AB.']] });

lesson({ id: 'armstrong', ch: 4, t: 'Hệ tiên đề Armstrong', ref: 'Chương 4, slide 12 đến 22', min: 15, html: `
<p class="lead">Biết A → B và B → C thì tự khắc suy ra A → C. Armstrong (1974) gom các cách suy như vậy thành ba luật gốc.</p>
<h2>Ba luật gốc</h2>
<table class="plain"><thead><tr><th>Luật</th><th>Phát biểu</th><th>Nói đơn giản</th></tr></thead><tbody><tr><td><b>Phản xạ</b></td><td>B ⊆ A thì A → B</td><td>Biết cả cụm thì biết từng phần</td></tr><tr><td><b>Tăng trưởng</b></td><td>A → B thì AC → BC</td><td>Thêm cùng một thứ vào hai vế vẫn đúng</td></tr><tr><td><b>Bắc cầu</b></td><td>A → B và B → C thì A → C</td><td>Đi hai chặng thành một</td></tr></tbody></table>
<h2>Ba luật suy ra thêm</h2>
<table class="plain"><thead><tr><th>Luật</th><th>Phát biểu</th></tr></thead><tbody><tr><td><b>Hợp</b></td><td>A → B và A → C thì A → BC</td></tr><tr><td><b>Tách</b></td><td>A → BC thì A → B và A → C</td></tr><tr><td><b>Giả bắc cầu</b></td><td>A → B và XB → C thì AX → C</td></tr></tbody></table>
${use('armstrong')}
<h2>Cách nghĩ khi tự chứng minh</h2>
<ol><li>Nhìn đích đến, ví dụ AB → E. Tìm phụ thuộc hàm nào có E ở vế phải: CD → E.</li><li>Vậy phải có được CD từ AB. Tách thành hai việc nhỏ: AB → C và AB → D.</li><li>AB → C có sẵn. AB → D thì đi vòng: AB → B → D.</li><li>Viết xuôi lại, mỗi dòng ghi rõ luật đã dùng.</li></ol>
<h2>F⁺ là gì?</h2>
<p><b>F⁺</b> là tập <b>tất cả</b> phụ thuộc hàm suy ra được từ F. Ký hiệu F ╞ (A → B) nghĩa là A → B suy diễn được từ F, tức là A → B ∈ F⁺. Liệt kê hết F⁺ rất tốn công nên hiếm khi làm. Bài sau có cách kiểm tra nhanh hơn nhiều.</p>
${warn('<p>Từ AB → C <b>không</b> suy ra được A → C. Luật tách chỉ tách vế <b>phải</b>, không bao giờ tách vế trái.</p>')}`,
  quiz: [['Từ A → BC suy ra A → B nhờ luật nào?', ['Hợp', 'Tách', 'Tăng trưởng'], 1, 'Tách vế phải.'], ['Từ AB → C có suy ra được B → C không?', ['Có', 'Không'], 1, 'Không được tách vế trái.'], ['Từ C → A suy ra BC → AB nhờ luật nào?', ['Phản xạ', 'Tăng trưởng thêm B', 'Bắc cầu'], 1, 'Thêm B vào cả hai vế.']] });

lesson({ id: 'bao-dong', ch: 4, t: 'Bao đóng của tập thuộc tính', ref: 'Chương 4, slide 23 đến 28', min: 18, html: `
<p class="lead">Đây là công cụ quan trọng nhất của chương 4 và 5. Tính được bao đóng thì tìm khoá, xét dạng chuẩn, kiểm tra phép tách đều làm được.</p>
${def('<p>Bao đóng của tập thuộc tính X trên tập phụ thuộc hàm F, ký hiệu <b>X⁺</b>, là tập tất cả thuộc tính A sao cho X → A suy diễn được từ F. X⁺ luôn chứa X.</p>')}
<p>Hãy tưởng tượng trò chơi giải đố: bạn cầm trong tay vài manh mối X. Mỗi phụ thuộc hàm là một cánh cửa: <b>đủ mọi chìa ở vế trái thì mở được, và nhặt hết đồ ở vế phải</b>. Đồ nhặt được lại giúp mở cửa khác. Đi mãi đến khi không mở thêm được cửa nào.</p>
<h2>Thuật toán</h2>
<pre>ketqua = X
lặp lại:
    với mỗi phụ thuộc hàm A → B trong F:
        nếu A ⊆ ketqua:  ketqua = ketqua ∪ B
cho đến khi cả một vòng không thêm được gì
X⁺ = ketqua</pre>
${use('baoDong')}
<h2>Dùng bao đóng để làm gì?</h2>
<table class="plain"><thead><tr><th>Câu hỏi</th><th>Cách làm</th></tr></thead><tbody><tr><td>A → B có suy ra từ F không?</td><td>Tính A⁺. Có B trong đó thì có.</td></tr><tr><td>K có phải khoá không?</td><td>Tính K⁺. Bằng U thì phải.</td></tr><tr><td>Thuộc tính, phụ thuộc hàm nào thừa?</td><td>Bỏ thử rồi tính lại bao đóng (bài sau).</td></tr></tbody></table>
<p>Ví dụ slide 28, với F = {CD→A, E→B, BD→C, C→D}:</p>
<ul><li>DE → BC? (DE)⁺ = DEBCA, có BC. <b>Đúng.</b></li><li>AC → BE? (AC)⁺ = ACD, không có B, E. <b>Sai.</b></li></ul>
${warn('<p>Phải có <b>đủ</b> vế trái mới được lấy vế phải. Đang có A mà gặp AB → C thì chưa được lấy C.</p><p>Thêm được thuộc tính mới thì phải <b>quay lại từ đầu</b> F. Phụ thuộc hàm lúc nãy bỏ qua có thể giờ dùng được. Trong ví dụ slide 26, I → K bị bỏ qua ở vòng 1 nhưng dùng được ở vòng 2.</p>')}`,
  quiz: [['F = {A→B, B→C}. A⁺ bằng gì?', ['AB', 'ABC', 'A'], 1, 'A lấy B, B lấy C.'], ['F = {AB→C, C→D}. A⁺ bằng gì?', ['A', 'ACD', 'ABCD'], 0, 'Chưa có B nên không dùng được AB→C.'], ['X⁺ = U cho biết điều gì?', ['X là khoá', 'X rỗng', 'F thừa'], 0, 'X xác định mọi thuộc tính. Có thể chưa tối thiểu.'], ['Muốn kiểm tra CD → E thuộc F⁺, tính bao đóng của gì?', ['E', 'CD', 'CDE'], 1, 'Luôn tính bao đóng của vế trái.']] });

lesson({ id: 'phu-toi-thieu', ch: 4, t: 'Phủ và phủ tối thiểu', ref: 'Chương 4, slide 29 đến 37', min: 18, html: `
<p class="lead">Hai người viết hai danh sách phụ thuộc hàm khác nhau nhưng có thể nói cùng một chuyện. Phủ tối thiểu là phiên bản ngắn gọn, không thừa chữ nào.</p>
<h2>Tương đương và phủ</h2>
${def('<p>F1 và F2 <b>tương đương</b> (F1 ≈ F2) nếu F1⁺ = F2⁺. F1 được gọi là <b>phủ</b> F2 nếu F1⁺ ⊇ F2⁺.</p><p>Tập phụ thuộc hàm <b>không dư thừa (phủ tối thiểu)</b> là tập không có phụ thuộc hàm dư thừa và không có thuộc tính dư thừa trong mỗi phụ thuộc hàm.</p>')}
<p>Kiểm tra tương đương: lấy từng phụ thuộc hàm của F1, tính bao đóng vế trái <b>trên F2</b>, xem có vế phải không. Rồi làm ngược lại.</p>
<h2>Quy trình ba bước</h2>
<ol><li><b>Tách vế phải</b>: A → BC thành A → B và A → C.</li><li><b>Bỏ thuộc tính thừa ở vế trái</b>: với AB → C, thử bỏ A. Nếu B⁺ có C thì A thừa.</li><li><b>Bỏ phụ thuộc hàm thừa</b>: che nó đi, tính bao đóng vế trái trên phần còn lại. Vẫn ra vế phải thì nó thừa.</li></ol>
${use('phuToiThieu')}
${plus('<p>Bài giảng trình bày hai quy trình riêng: cách 1 bỏ phụ thuộc hàm dư thừa, cách 2 bỏ thuộc tính dư thừa. Quy trình ba bước ở đây gộp cả hai, nên kết quả chắc chắn thoả <b>cả hai</b> điều kiện của định nghĩa. Nếu chỉ làm cách 1 thì có thể còn sót thuộc tính thừa ở vế trái. Ví dụ F = {AB → C, A → B}: không phụ thuộc hàm nào thừa, nhưng B trong AB → C thừa vì A⁺ đã có C.</p>')}
${warn('<p>Khi đã xoá một phụ thuộc hàm thì phải <b>bỏ hẳn nó</b> trước khi xét cái tiếp theo. Xét tất cả trên F ban đầu có thể xoá nhầm cả hai cái đang thay thế cho nhau.</p>')}`,
  quiz: [['F = {A→B, B→C, A→C}. Phụ thuộc hàm nào thừa?', ['A→B', 'B→C', 'A→C'], 2, 'Che A→C đi, A⁺ vẫn có C nhờ đi qua B.'], ['Với AB → C, thử xem B có thừa không thì tính bao đóng của gì?', ['A', 'B', 'C'], 0, 'Bỏ B, còn A. A⁺ có C thì B thừa.'], ['Một tập F có thể có nhiều phủ tối thiểu không?', ['Có', 'Không'], 0, 'Tuỳ thứ tự xét. Các kết quả tương đương nhau.']] });

lesson({ id: 'tim-khoa', ch: 4, t: 'Tìm khoá tối thiểu', ref: 'Chương 4, slide 39 đến 52', min: 20, html: `
<p class="lead">Dạng bài gần như chắc chắn có trong đề. Làm đúng quy trình thì không cần đoán.</p>
${def('<p>Cho quan hệ R(U), F. Tập K ⊆ U là <b>khoá</b> nếu (K → U) ∈ F⁺, tức là K⁺ = U. K là <b>khoá tối thiểu</b> nếu không có tập con thực sự nào của K cũng là khoá.</p>')}
<h2>Chia thuộc tính thành nhóm</h2>
<p>Gọi L là tập thuộc tính ở vế trái, R là tập thuộc tính ở vế phải các phụ thuộc hàm.</p>
<table class="plain"><thead><tr><th>Thuộc tính xuất hiện ở</th><th>Vai trò</th><th>Lý do</th></tr></thead><tbody>
<tr class="good"><td>Không ở vế nào, hoặc chỉ ở vế trái</td><td><b>Chắc chắn</b> có trong mọi khoá</td><td>Không ai suy ra được nó, nên phải cầm sẵn</td></tr>
<tr class="bad"><td>Chỉ ở vế phải</td><td><b>Không bao giờ</b> có trong khoá tối thiểu</td><td>Nó luôn được suy ra, lại không giúp suy ra ai</td></tr>
<tr><td>Cả hai vế (L ∩ R)</td><td>Có thể có, phải thử</td><td></td></tr></tbody></table>
<p>Từ đó có hai tập mốc: <b>K₀ = U \\ R</b> là phần khoá nào cũng phải có. <b>Kₘ = U \\ (R \\ L)</b> là phần chắc chắn chứa khoá.</p>
<h2>Cách 1: bớt dần từ trên xuống</h2>
<p>Bắt đầu với K = Kₘ (hoặc U). Thử bỏ từng thuộc tính: bao đóng phần còn lại vẫn bằng U thì bỏ, không thì giữ. Cách này nhanh nhưng chỉ ra <b>một</b> khoá. Đổi thứ tự thử có thể ra khoá khác.</p>
<p>Ví dụ slide 48: R(ABC), F = {A→B, A→C, B→A}. Kₘ = AB. Thử bỏ A: B⁺ = BAC = U nên bỏ được. Còn B, là khoá tối thiểu. Nếu thử bỏ B trước thì ra khoá A.</p>
<h2>Cách 2: thêm dần từ dưới lên</h2>
<ol><li>Tính K₀⁺. Bằng U thì K₀ là <b>khoá tối thiểu duy nhất</b>, xong.</li><li>Chưa đủ thì thêm <b>một</b> thuộc tính lấy từ L ∩ R, thử từng cái.</li><li>Chưa đủ nữa thì thêm <b>hai</b>, rồi <b>ba</b>… Bỏ qua ứng viên chứa khoá đã tìm được.</li></ol>
${use('timKhoa')}
${plus('<p>Ví dụ slide 52 dừng ngay khi tìm được khoá DC, vì đề chỉ hỏi <b>một</b> khoá. Nếu đề hỏi <b>tất cả</b> các khoá thì phải thử tiếp. Bài đó thực ra còn hai khoá nữa là ABD và ADH, bảng trên cho thấy cả ba.</p>')}
${warn('<p>Tìm được khoá có 2 thuộc tính <b>không</b> có nghĩa là mọi khoá đều có 2 thuộc tính. Các khoá tối thiểu có thể dài ngắn khác nhau.</p>')}`,
  quiz: [['Thuộc tính không xuất hiện trong F thì sao?', ['Bỏ khỏi bài toán', 'Phải có trong mọi khoá', 'Không thuộc khoá nào'], 1, 'Không ai suy ra được nó.'], ['U = ABCD, F = {A→B, C→D}. Khoá là gì?', ['A', 'AC', 'ABCD'], 1, 'K₀ = AC, (AC)⁺ = ABCD.'], ['K₀⁺ = U thì có bao nhiêu khoá tối thiểu?', ['Đúng một', 'Có thể nhiều'], 0, 'Khoá nào cũng chứa K₀, mà K₀ đã đủ.'], ['R(ABC), F = {A→B, B→C, C→A}. Có mấy khoá tối thiểu?', ['1', '2', '3'], 2, 'A, B, C đều là khoá.']] });
