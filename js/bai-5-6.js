'use strict';
lesson({ id: 'chuan-1nf', ch: 5, t: 'Vì sao cần chuẩn, và chuẩn 1NF', ref: 'Chương 5, slide 5 đến 14', min: 15, html: `
<p class="lead">Chuẩn là thước đo xem một thiết kế còn nguy cơ dư thừa hay không. Càng lên cao càng ít dư thừa.</p>
<h2>Bậc thang các chuẩn</h2>
<pre>chưa chuẩn (0NF)  →  1NF  →  2NF  →  3NF  →  BCNF
bỏ ô nhiều giá trị ───┘       │       │        │
bỏ phụ thuộc vào một phần khoá┘       │        │
bỏ phụ thuộc bắc cầu ─────────────────┘        │
mọi vế trái đều là siêu khoá ──────────────────┘</pre>
<p>Đạt bậc trên thì chắc chắn đạt các bậc dưới. Chuẩn của cả CSDL là chuẩn <b>thấp nhất</b> trong các bảng của nó.</p>
<h2>Có phải càng cao càng tốt?</h2>
<p>Không hẳn. Tách càng nhiều bảng thì khi lấy dữ liệu càng phải nối nhiều bảng, tốn thời gian hơn. Bài giảng nhấn mạnh: tuỳ bài toán, nhưng <b>3NF</b> và <b>BCNF</b> là hai mức thông dụng nhất.</p>
<h2>Chuẩn thứ nhất (1NF)</h2>
${def('<p>Một sơ đồ quan hệ đạt chuẩn <b>1NF</b> khi mọi thuộc tính của nó đều là thuộc tính nguyên tố, nghĩa là <b>đơn trị</b> và <b>sơ đẳng</b>.</p>')}
<p>Nói gọn: <b>mỗi ô chỉ chứa một giá trị</b>. Bảng dưới chưa đạt vì có ô ghi hai mặt hàng và địa chỉ ghép hai phần.</p>
${tbl('NCC (chưa chuẩn)', ['*MãNCC', 'TênNCC', 'ĐịaChỉ (Huyện, Tỉnh)', 'MặtHàng', 'GiáMH'], [['S01', 'Trần Gia Khánh', 'Từ Sơn, Bắc Ninh', 'Kẹo', '80'], ['S02', 'Cty Bánh mứt kẹo HN', 'Từ Liêm, Hà Nội', 'Bánh nướng; Bánh dẻo', '50; 25'], ['S03', 'Lương Mạnh Tuấn', 'Vân Đồn, Quảng Ninh', 'Mứt sen', '62']], undefined, (r, i, j) => j === 2 ? 'link' : j > 2 && i === 1 ? 'bad' : '')}
<p>Cách sửa: ĐịaChỉ (xanh) là phức hợp nên tách thành Huyện và Tỉnh. MặtHàng, GiáMH (đỏ) là đa trị nên tách sang bảng riêng cùng với MãNCC.</p>
<div class="cols">${tbl('NCC', ['*MãNCC', 'TênNCC', 'Huyện', 'Tỉnh'], [['S01', 'Trần Gia Khánh', 'Từ Sơn', 'Bắc Ninh'], ['S02', 'Cty Bánh mứt kẹo HN', 'Từ Liêm', 'Hà Nội'], ['S03', 'Lương Mạnh Tuấn', 'Vân Đồn', 'Quảng Ninh']])}${tbl('CUNG_CẤP', ['*>MãNCC', '*MặtHàng', 'GiáMH'], [['S01', 'Kẹo', 80], ['S02', 'Bánh nướng', 50], ['S02', 'Bánh dẻo', 25], ['S03', 'Mứt sen', 62]])}</div>
${plus('<p>Một cách khác để đạt 1NF là giữ một bảng và chép lại NCC trên mỗi dòng mặt hàng, khoá thành (MãNCC, MặtHàng). Bảng đó đúng 1NF nhưng vi phạm 2NF ngay, vì TênNCC chỉ phụ thuộc MãNCC. Tách bảng luôn thì gọn hơn.</p>')}`,
  quiz: [['Ô ghi “0912…, 0987…” vi phạm chuẩn nào?', ['1NF', '2NF', '3NF'], 0, 'Một ô có hai giá trị.'], ['CSDL có ba bảng đạt BCNF, 3NF và 1NF. Chuẩn của CSDL là gì?', ['BCNF', '3NF', '1NF'], 2, 'Lấy mức thấp nhất.'], ['Bất lợi của việc chuẩn hoá rất cao là gì?', ['Dữ liệu sai nhiều hơn', 'Tốn nhiều phép kết nối khi truy vấn', 'Không tạo được khoá'], 1, 'Thông tin nằm rải ở nhiều bảng.']] });

lesson({ id: 'chuan-cao', ch: 5, t: '2NF, 3NF và BCNF', ref: 'Chương 5, slide 15 đến 23', min: 22, html: `
<p class="lead">Có một câu giúp nhớ cả ba chuẩn: mỗi thuộc tính phụ thuộc vào <b>khoá</b>, vào <b>toàn bộ khoá</b>, và <b>chỉ vào khoá</b>.</p>
<h2>2NF: phụ thuộc vào toàn bộ khoá</h2>
${def('<p>Đạt <b>2NF</b> khi: đã đạt 1NF, và mọi thuộc tính không khoá đều phụ thuộc hàm <b>đầy đủ</b> vào khoá, tức là không có thuộc tính không khoá nào phụ thuộc vào một bộ phận của khoá.</p>')}
${tbl('DÒNG HÓA ĐƠN', ['*SốHĐ', '*MãMH', 'MôTả', 'ĐVT', 'SốLượng', 'ĐơnGiá'], [['HD01', 'MH02', 'Kẹo dẻo', 'Hộp 400', 15, 25], ['HD01', 'MH01', 'Bánh nướng', 'Chiếc 250', 20, 50], ['HD03', 'MH01', 'Bánh nướng', 'Chiếc 250', 18, 55]], undefined, (r, i, j) => (j === 2 || j === 3) && i ? 'bad' : '')}
<p>Khoá là (SốHĐ, MãMH), nhưng riêng MãMH đã quyết định MôTả và ĐVT. Hậu quả nhìn thấy ngay: “Bánh nướng, Chiếc 250” lặp lại. Cách sửa: tách <code>MẶTHÀNG(MãMH, MôTả, ĐVT)</code>.</p>
<p><b>Mẹo:</b> khoá chỉ có một thuộc tính thì không có “một phần của khoá”, nên đạt 1NF là đạt luôn 2NF.</p>
<h2>3NF: chỉ phụ thuộc vào khoá</h2>
${def('<p>Đạt <b>3NF</b> khi: đã đạt 2NF, và mọi phụ thuộc hàm vào khoá đều là phụ thuộc hàm <b>trực tiếp</b>, tức là không có thuộc tính không khoá nào phụ thuộc vào thuộc tính không khoá khác.</p>')}
${tbl('HÓA ĐƠN', ['*SốHĐ', 'NgàyHĐ', 'MãKH', 'TênKH', 'SĐT'], [['HD01', '18/07/2020', 'KH01', 'Trần Gia Khánh', '09xx xxx 678'], ['HD02', '02/09/2021', 'KH02', 'Nguyễn Thị Kiều Thu', '07xx xxx 128'], ['HD03', '02/09/2021', 'KH01', 'Trần Gia Khánh', '09xx xxx 678']], undefined, (r, i, j) => j > 2 && i !== 1 ? 'bad' : '')}
<p>SốHĐ → MãKH → TênKH, SĐT: đi vòng qua MãKH. Khách mua bao nhiêu lần thì tên chép bấy nhiêu lần. Cách sửa: tách <code>KHÁCH(MãKH, TênKH, SĐT)</code>, giữ MãKH ở HÓA ĐƠN làm khoá ngoại.</p>
<h2>BCNF: mọi mũi tên đều xuất phát từ khoá</h2>
${def('<p>Đạt <b>BCNF</b> khi: đã đạt 1NF, và với mọi phụ thuộc hàm không hiển nhiên A → B, vế trái A phải là một <b>siêu khoá</b> (chứa khoá tối thiểu). Đạt BCNF thì đạt 3NF, chiều ngược lại chưa chắc.</p>')}
<p>Ví dụ kinh điển đạt 3NF mà chưa đạt BCNF: ĐỊACHỈ(ThànhPhố, ĐườngPhố, ZIP) với ThànhPhố, ĐườngPhố → ZIP và ZIP → ThànhPhố. Hai khoá là {ThànhPhố, ĐườngPhố} và {ĐườngPhố, ZIP}, nên cả ba đều là thuộc tính khoá, không vi phạm 3NF. Nhưng ZIP một mình không phải khoá mà lại xác định ThànhPhố, nên vi phạm BCNF.</p>
<h2>Cách kiểm tra khi làm bài</h2>
<ol><li>Tìm <b>tất cả</b> khoá tối thiểu. Gom thuộc tính có mặt trong ít nhất một khoá: đó là thuộc tính khoá.</li><li>Có phần nào của khoá xác định một thuộc tính không khoá? Có thì dừng ở 1NF.</li><li>Xét từng phụ thuộc hàm X → A: X là siêu khoá, hoặc A là thuộc tính khoá? Có cái không thoả thì dừng ở 2NF.</li><li>Mọi X đều là siêu khoá? Không thì 3NF, có thì BCNF.</li></ol>
${use('dangChuan')}
${plus('<p>Bài giảng định nghĩa theo <b>khoá chính</b> được chọn. Khi bảng có nhiều khoá tối thiểu, cách kiểm tra chuẩn mực là coi thuộc tính nằm trong <b>bất kỳ</b> khoá tối thiểu nào cũng là thuộc tính khoá. Công cụ trên làm theo cách này.</p>')}
${warn('<p>Khoá đơn chỉ đảm bảo <b>2NF</b>, không đảm bảo 3NF. Bảng HÓA ĐƠN ở trên có khoá đơn SốHĐ mà vẫn có phụ thuộc bắc cầu.</p>')}`,
  quiz: [['R(ABCD), khoá AB, có B → D. Chuẩn cao nhất?', ['1NF', '2NF', '3NF'], 0, 'D phụ thuộc vào một phần của khoá.'], ['R(ABCD), F = {AB→C, C→D}. Chuẩn cao nhất?', ['1NF', '2NF', '3NF'], 1, 'Khoá AB, D phụ thuộc bắc cầu qua C. Đây là ý 2 bài 5.2.'], ['Bảng có khoá đơn và đạt 1NF thì chắc chắn đạt gì?', ['2NF', '3NF', 'BCNF'], 0, 'Khoá đơn không có bộ phận. Vẫn có thể có bắc cầu.'], ['Điều kiện BCNF là gì?', ['Vế phải là thuộc tính khoá', 'Vế trái là siêu khoá', 'Mọi khoá đều đơn'], 1, 'Áp dụng cho mọi phụ thuộc hàm không hiển nhiên.']] });

lesson({ id: 'phep-tach', ch: 5, t: 'Tách bảng mà không làm mất gì', ref: 'Chương 5, slide 25 đến 40', min: 25, html: `
<p class="lead">Xé một tờ giấy làm đôi thì dễ. Xé sao cho dán lại được đúng tờ cũ mới khó. Phép tách tốt phải giữ được hai thứ: thông tin và phụ thuộc hàm.</p>
<h2>1. Bảo toàn thông tin</h2>
${def('<p>Phép tách R thành {R1, …, Rk} <b>bảo toàn thông tin</b> nếu nối các bảng con lại thì được đúng bảng ban đầu: r = Π<sub>R1</sub>(r) ⋈ Π<sub>R2</sub>(r) ⋈ … ⋈ Π<sub>Rk</sub>(r).</p>')}
<p>Xem một lần tách sai. Bảng gốc có 2 dòng, tách theo cột Lớp:</p>
<div class="cols c3">${tbl('Gốc', ['SV', 'Lớp', 'Môn'], [['An', 'K1', 'Toán'], ['Bình', 'K1', 'Lý']])}<div>${tbl('R1', ['SV', 'Lớp'], [['An', 'K1'], ['Bình', 'K1']])}${tbl('R2', ['Lớp', 'Môn'], [['K1', 'Toán'], ['K1', 'Lý']])}</div>${tbl('Nối lại: 4 dòng', ['SV', 'Lớp', 'Môn'], [['An', 'K1', 'Toán'], ['An', 'K1', 'Lý'], ['Bình', 'K1', 'Toán'], ['Bình', 'K1', 'Lý']], (r, i) => i === 1 || i === 2 ? 'bad' : '')}</div>
<p>Hai dòng đỏ là <b>dòng ma</b>: An không hề học Lý. Có nhiều dòng hơn nhưng lại <b>mất thông tin</b>, vì không biết dòng nào thật.</p>
<h3>Kiểm tra khi tách làm hai bảng</h3>
<p>Phần chung của hai bảng phải là khoá của ít nhất một bảng:</p>
<pre>U1 ∩ U2 → U1 \\ U2     hoặc     U1 ∩ U2 → U2 \\ U1</pre>
${warn('<p>Slide 28 in hai điều kiện giống hệt nhau. Điều kiện thứ hai đúng ra là U1 ∩ U2 → <b>U2 \\ U1</b>. Slide 36 ghi đúng.</p>', 'Đọc slide cẩn thận')}
<p>Từ đó có cách tách luôn an toàn: có phụ thuộc hàm A → B thì tách thành <b>R1(AB)</b> và <b>R2(U \\ B)</b>. Phần chung là A, và A là khoá của R1.</p>
<h3>Kiểm tra khi tách nhiều bảng: Tableau</h3>
<ol><li>Kẻ bảng: mỗi dòng là một bảng con, mỗi cột là một thuộc tính.</li><li>Bảng con có thuộc tính thì ghi <b>a</b>, không có thì ghi <b>b</b> đánh số.</li><li>Với X → A: hai dòng giống nhau ở X thì làm cho giống nhau ở A, ưu tiên đổi về a.</li><li>Có dòng toàn a thì bảo toàn thông tin.</li></ol>
${use('tableau')}
<h2>2. Bảo toàn phụ thuộc hàm</h2>
<p>Mỗi bảng con Qi giữ được những phụ thuộc hàm nằm trọn trong nó, ký hiệu Fi. Nếu gộp các Fi lại mà vẫn suy ra được toàn bộ F thì phép tách bảo toàn phụ thuộc hàm. Khi bị mất một phụ thuộc hàm, muốn kiểm tra nó phải nối bảng mỗi lần thêm dữ liệu.</p>
<p>Slide 34 cho một cái bẫy hay: Q(ABCD), F = {A→B, B→C, C→D, D→A}, tách thành AB, BC, CD. Nhìn qua tưởng mất D → A. Nhưng Fi là <b>hình chiếu của F⁺</b>, không phải của F. Vì B⁺ = BCDA có A nên F1 có cả B → A. Tương tự có C → B, D → C. Từ D → C → B → A suy lại được D → A. Vậy <b>vẫn bảo toàn</b>.</p>
<h2>3. Hai thuật toán tách</h2>
<table class="plain"><thead><tr><th></th><th>Tách về BCNF</th><th>Tách về 3NF</th></tr></thead><tbody><tr><td>Cách làm</td><td>Tìm X → Y vi phạm, tách thành (XY) và (Q − Y), lặp lại</td><td>Lấy phủ tối thiểu, mỗi phụ thuộc hàm một bảng, thiếu khoá thì thêm bảng khoá</td></tr><tr><td>Bảo toàn thông tin</td><td class="good">Luôn có</td><td class="good">Luôn có</td></tr><tr><td>Bảo toàn phụ thuộc hàm</td><td class="bad">Có thể mất</td><td class="good">Luôn có</td></tr></tbody></table>
${use('tachBang')}`,
  quiz: [['Nối lại sau khi tách ra nhiều dòng hơn bảng gốc. Phép tách đó thế nào?', ['Bảo toàn thông tin', 'Mất thông tin'], 1, 'Dòng thừa là dòng ma, không phân biệt được thật giả.'], ['R(ABC), A → B. Tách thành (AB) và (AC) có bảo toàn thông tin không?', ['Có', 'Không'], 0, 'Phần chung A xác định B.'], ['Thuật toán nào luôn bảo toàn cả thông tin lẫn phụ thuộc hàm?', ['Tách về BCNF', 'Tách về 3NF'], 1, 'BCNF có thể làm mất phụ thuộc hàm.'], ['Trong tách 3NF, khi nào phải thêm một bảng chứa khoá?', ['Luôn luôn', 'Khi chưa bảng nào chứa một khoá của Q', 'Khi có thuộc tính đa trị'], 1, 'Bảng khoá giúp nối được các bảng lại với nhau.']] });

lesson({ id: 'quy-trinh-chuan-hoa', ch: 5, t: 'Chuẩn hoá trọn vẹn một hoá đơn', ref: 'Chương 5, slide 42 đến 57', min: 20, html: `
<p class="lead">Đây là khuôn mẫu cho câu “thiết kế CSDL đạt chuẩn 3NF” trong đề thi. Học thuộc trình tự, thay tên thuộc tính là làm được.</p>
<h2>Năm bước cho một quan hệ</h2>
<table class="plain"><thead><tr><th>Bước</th><th>Việc cần làm</th><th>Dấu hiệu để tách</th></tr></thead><tbody><tr><td><b>Chuẩn bị</b></td><td>Bỏ thuộc tính suy diễn, tính toán, đồng nghĩa. Xử lý phức hợp. Viết F.</td><td></td></tr><tr><td><b>1NF</b></td><td>Tách thuộc tính đa trị</td><td>Vế trái gồm khoá cũ cộng thêm thuộc tính khác</td></tr><tr><td><b>2NF</b></td><td>Tách phụ thuộc bộ phận</td><td>Vế trái là một phần của khoá</td></tr><tr><td><b>3NF</b></td><td>Tách phụ thuộc bắc cầu</td><td>Vế trái là thuộc tính không khoá</td></tr><tr><td><b>BCNF</b></td><td>Tách phần còn lại</td><td>Vế trái không chứa khoá</td></tr></tbody></table>
<p>Sau <b>mỗi lần tách</b>, xác định lại khoá cho từng bảng mới.</p>
${use('chuanHoaHD')}
<h2>Trình bày trong bài thi: bảng bốn cột</h2>
<p>Slide 53 đến 56 trình bày gọn bằng một bảng. Mỗi cột là một mức chuẩn, khoá được gạch chân.</p>
<div class="scroll"><table class="plain"><thead><tr><th>0NF</th><th>1NF</th><th>2NF</th><th>3NF</th></tr></thead><tbody><tr><td rowspan="4"><u>SốHĐ</u>, NgàyHĐ, MãKH, TênKH, ĐịaChỉ, MãMH, MôTả, ĐVT, SLg, Đgiá, ThuNgân</td><td rowspan="2"><u>SốHĐ</u>, NgàyHĐ, MãKH, TênKH, ĐịaChỉ, ThuNgân</td><td rowspan="2"><u>SốHĐ</u>, NgàyHĐ, MãKH, TênKH, ĐịaChỉ, ThuNgân</td><td><u>SốHĐ</u>, NgàyHĐ, MãKH, ThuNgân</td></tr><tr><td><u>MãKH</u>, TênKH, ĐịaChỉ</td></tr><tr><td rowspan="2"><u>SốHĐ, MãMH</u>, MôTả, ĐVT, SLg, Đgiá</td><td><u>SốHĐ, MãMH</u>, SLg, Đgiá</td><td><u>SốHĐ, MãMH</u>, SLg, Đgiá</td></tr><tr><td><u>MãMH</u>, MôTả, ĐVT</td><td><u>MãMH</u>, MôTả, ĐVT</td></tr></tbody></table></div>
<h2>Chuẩn hoá cả CSDL</h2>
<ol><li>Chuẩn hoá lần lượt từng quan hệ.</li><li>Gộp các quan hệ có liên kết 1-1 (thường là các bảng cùng khoá).</li><li>Gộp xong nếu vỡ chuẩn thì quay lại bước 1.</li></ol>
<p>Thiết kế xong, thực tế đôi khi vẫn cố ý thêm một cột hoặc bảng “tình thế” cho nhanh, dù làm vỡ chuẩn. Chấp nhận được, miễn là biết mình đang đánh đổi.</p>
${plus('<p>Tách bằng sơ đồ ER (chương 2) và tách bằng chuẩn hoá (chương 5) là hai con đường tới cùng một đích. Trong ví dụ hoá đơn, cả hai cho ra HÓAĐƠN, DÒNGHÓAĐƠN, MẶTHÀNG, KHÁCHHÀNG. Làm theo cách này rồi soát lại bằng cách kia là cách kiểm tra rất tốt cho bài tập lớn.</p>')}`,
  quiz: [['Vì sao bỏ ThànhTiền ngay từ bước chuẩn bị?', ['Vì nó không quan trọng', 'Vì tính lại được từ SLg × Đgiá'], 1, 'Thuộc tính suy diễn, giữ lại dễ lệch.'], ['Vì sao Đgiá nằm ở DÒNGHÓAĐƠN chứ không ở MẶTHÀNG?', ['Vì giá mỗi lần bán có thể khác nhau', 'Vì đặt đâu cũng được'], 0, 'F ghi SốHĐ, MãMH → Đgiá. Hoá đơn cũ phải giữ giá lúc bán.'], ['Tách MãKH → TênKH, ĐịaChỉ là để đạt chuẩn nào?', ['1NF', '2NF', '3NF'], 2, 'Vế trái là thuộc tính không khoá, tức là bắc cầu.']] });

lesson({ id: 'dai-so', ch: 6, t: 'Đại số quan hệ: hợp, giao, trừ, chọn, chiếu', ref: 'Chương 6, slide 5 đến 25', min: 20, html: `
<p class="lead">Đại số thường tính trên số: 3 + 4 = 7. Đại số quan hệ tính trên bảng: bảng vào, bảng ra. SQL được xây trên chính những phép này.</p>
<h2>Các nhóm phép toán</h2>
<ul><li><b>Cập nhật</b>: thêm bộ (INSERT), loại bỏ bộ (DELETE), sửa (UPDATE).</li><li><b>Tập hợp</b>: hợp ∪, giao ∩, trừ −, tích Đề-các ×.</li><li><b>Quan hệ</b>: chọn σ, chiếu Π, kết nối ⋈, chia ÷.</li></ul>
${def('<p>Hai quan hệ <b>khả hợp</b> khi có cùng số thuộc tính và các miền tương ứng giống nhau. Hợp, giao, trừ chỉ làm được trên hai quan hệ khả hợp.</p>')}
${use('daiSo')}
<h2>Hai phép dùng nhiều nhất</h2>
<table class="plain"><thead><tr><th>Phép</th><th>Cắt theo</th><th>Ký hiệu</th><th>Trong SQL</th></tr></thead><tbody><tr><td><b>Chọn</b></td><td>Chiều ngang: giữ một số <b>dòng</b></td><td>σ<sub>điều kiện</sub>(R)</td><td>WHERE</td></tr><tr><td><b>Chiếu</b></td><td>Chiều dọc: giữ một số <b>cột</b></td><td>Π<sub>cột</sub>(R)</td><td>SELECT DISTINCT</td></tr></tbody></table>
<h2>Ghép phép toán lại</h2>
<p>Đọc từ <b>trong ra ngoài</b>. “Mã các mặt hàng do S1 cung ứng trong ngày 27/11/2023”:</p>
<pre>Π<sub>P#</sub> ( σ<sub>S# = ‘S1’ ∧ DATE = ’11/27/2023’</sub> (SP) )
           └── 1. lọc dòng trước
└── 2. rồi mới lấy cột</pre>
${warn('<p>Đảo lại thành σ<sub>S#=‘S1’</sub>(Π<sub>P#</sub>(SP)) là <b>sai</b>. Sau khi chiếu chỉ còn cột P#, không còn S# để mà lọc. Slide 33 để dấu “?????” ở đúng chỗ này.</p><p>Một bẫy khác ở slide 35: “mặt hàng do cả S1 <b>và</b> S2 cung ứng” không viết được là σ<sub>S#=‘S1’ ∧ S#=‘S2’</sub>(SP). Một dòng không thể vừa là S1 vừa là S2, nên kết quả luôn rỗng. Phải lấy <b>giao</b> của hai tập mã hàng, và phải chiếu lên P# trước rồi mới giao.</p>')}
${plus('<p>Bài giảng chương 6 viết ngày theo kiểu Mỹ, tháng trước ngày sau. Khi làm với SQL Server nên viết \'2023-11-27\' hoặc \'20231127\' để tránh nhầm.</p>')}`,
  quiz: [['Phép nào làm giảm số cột?', ['Chọn σ', 'Chiếu Π', 'Hợp ∪'], 1, 'Chiếu giữ lại một số cột.'], ['R có 5 bộ, S có 4 bộ. R × S có bao nhiêu bộ?', ['9', '20', '5'], 1, '5 × 4 = 20.'], ['Lấy tên hàng màu đỏ: cách nào đúng?', ['Π PNAME (σ COLOR=‘Red’ (P))', 'σ COLOR=‘Red’ (Π PNAME (P))'], 0, 'Phải lọc khi cột COLOR còn đó.'], ['Hợp hai bảng 3 cột và 4 cột được không?', ['Được', 'Không, vì không khả hợp'], 1, 'Phải cùng số thuộc tính và cùng miền.']] });

lesson({ id: 'ket-noi-chia', ch: 6, t: 'Phép kết nối và phép chia', ref: 'Chương 6, slide 26 đến 39', min: 22, html: `
<p class="lead">Chuẩn hoá đã tách thông tin ra nhiều bảng. Phép kết nối ghép chúng lại khi cần.</p>
<h2>Kết nối = tích Đề-các rồi chọn</h2>
${def('<p>Phép kết nối R và S theo điều kiện F gồm tất cả các bộ thu được bằng cách ghép một bộ của R với một bộ của S sao cho thoả F. Bản chất là tích Đề-các rồi chọn theo F: R ⋈<sub>F</sub> S = σ<sub>F</sub>(R × S).</p>')}
<p><b>Kết nối tự nhiên</b> là trường hợp F so sánh bằng trên các thuộc tính cùng tên, và mỗi cột trùng chỉ giữ một.</p>
${use('ketNoi')}
${plus('<p>Bài giảng chỉ trình bày kết nối trong (INNER). LEFT, RIGHT và FULL là <b>kết nối ngoài</b>, rất cần khi hỏi “kể cả những cái chưa có”. Yêu cầu bài tập lớn không ghi tên chúng, nhưng các truy vấn thống kê thường phải dùng.</p>')}
<h2>Phép chia</h2>
<p>Dùng khi câu hỏi có chữ <b>“tất cả”</b>: giáo viên dạy được <b>tất cả</b> các môn, nhà cung cấp cung ứng <b>tất cả</b> mặt hàng.</p>
${use('phepChia')}
<h2>Dịch câu hỏi thành biểu thức</h2>
<p>Dùng ba bảng S (nhà cung cấp), P (mặt hàng), SP (cung ứng).</p>
<div class="scroll"><table class="plain"><thead><tr><th>Câu hỏi</th><th>Từ khoá</th><th>Biểu thức</th></tr></thead><tbody>
<tr><td>Tên nhà cung cấp đã bán P1</td><td>thông tin ở 2 bảng: nối</td><td>Π<sub>SNAME</sub>(S ⋈ σ<sub>P#=‘P1’</sub>(SP))</td></tr>
<tr><td>Mã hàng do S1 hoặc S2 bán</td><td>hoặc: ∨ hay ∪</td><td>Π<sub>P#</sub>(σ<sub>S#=‘S1’ ∨ S#=‘S2’</sub>(SP))</td></tr>
<tr><td>Mã hàng do cả S1 và S2 bán</td><td>cả hai: ∩</td><td>Π<sub>P#</sub>(σ<sub>S#=‘S1’</sub>(SP)) ∩ Π<sub>P#</sub>(σ<sub>S#=‘S2’</sub>(SP))</td></tr>
<tr><td>Mã hàng S1 bán mà S2 không bán</td><td>mà không: −</td><td>Π<sub>P#</sub>(σ<sub>S#=‘S1’</sub>(SP)) − Π<sub>P#</sub>(σ<sub>S#=‘S2’</sub>(SP))</td></tr>
<tr><td>Mã nhà cung cấp chưa bán gì</td><td>chưa: −</td><td>Π<sub>S#</sub>(S) − Π<sub>S#</sub>(SP)</td></tr>
<tr><td>Mã nhà cung cấp bán mọi mặt hàng</td><td>tất cả: ÷</td><td>Π<sub>S#,P#</sub>(SP) ÷ Π<sub>P#</sub>(P)</td></tr></tbody></table></div>
${warn('<p>Dòng cuối: slide 38 viết Π<sub>S#</sub>(SP ÷ Π<sub>P#</sub>(P)). Nếu SP còn cột Qty, Date, Price thì phép chia đòi các cột này cũng phải giống nhau ở mọi mặt hàng, dễ ra rỗng. Chiếu SP lên (S#, P#) trước khi chia thì an toàn.</p><p>Câu “tên nhà cung cấp bán cả P1 và P2” (slide 39): phải giao trên <b>mã S#</b>, rồi mới nối lấy tên. Giao trên tên sẽ sai nếu hai nhà cung cấp trùng tên.</p>')}
<p>Trong bảng S có thêm cột CITY, P cũng có CITY. Vì vậy khi nối cả ba bảng, đừng dùng kết nối tự nhiên một cách máy móc: nó sẽ bắt hai CITY bằng nhau. Hãy ghi rõ điều kiện nối.</p>`,
  quiz: [['Câu hỏi có chữ “tất cả các” thường dùng phép gì?', ['Giao', 'Chia', 'Hợp'], 1, 'R ÷ S tìm những ai ghép đủ với mọi phần tử của S.'], ['Muốn liệt kê cả lớp chưa có sinh viên (LOP bên trái) thì dùng gì?', ['INNER JOIN', 'LEFT JOIN'], 1, 'LEFT JOIN giữ hết dòng bên trái.'], ['“Bán P1 mà không bán P2” dùng phép gì trên tập mã nhà cung cấp?', ['Trừ', 'Giao', 'Tích'], 0, 'Tập bán P1 trừ tập bán P2.'], ['Kết nối về bản chất là gì?', ['Hợp rồi chiếu', 'Tích Đề-các rồi chọn', 'Chia rồi chọn'], 1, 'σ trên R × S.']] });

lesson({ id: 'sql-tao-bang', ch: 6, t: 'SQL: tạo bảng, thêm, sửa, xoá', ref: 'Chương 6, slide 41 đến 53', min: 20, html: `
<p class="lead">SQL là ngôn ngữ nói chuyện với hệ quản trị. Bạn nói <b>muốn gì</b>, không cần nói <b>làm thế nào</b>.</p>
<h2>Ba nhóm lệnh</h2>
<table class="plain"><thead><tr><th>Nhóm</th><th>Để làm gì</th><th>Lệnh</th></tr></thead><tbody><tr><td><b>DDL</b> định nghĩa dữ liệu</td><td>Dựng khung bảng</td><td>CREATE, ALTER, DROP</td></tr><tr><td><b>DML</b> thao tác dữ liệu</td><td>Làm việc với các dòng</td><td>SELECT, INSERT, UPDATE, DELETE</td></tr><tr><td><b>DCL</b> điều khiển</td><td>Giao dịch, tương tranh</td><td>BEGIN TRANSACTION, COMMIT, ROLLBACK</td></tr></tbody></table>
${plus('<p>Nhiều tài liệu xếp GRANT, REVOKE (phân quyền) vào DCL, còn COMMIT, ROLLBACK vào nhóm riêng tên TCL. Bài giảng xếp quyền vào DDL và giao dịch vào DCL. Khi thi hãy trả lời theo bài giảng.</p>')}
<h2>Kiểu dữ liệu hay dùng</h2>
<table class="plain"><thead><tr><th>Kiểu</th><th>Dùng cho</th></tr></thead><tbody><tr><td><code>INT</code></td><td>Số nguyên: số lượng, số tín chỉ</td></tr><tr><td><code>DECIMAL(p, s)</code>, <code>NUMERIC</code></td><td>Số có phần thập phân chính xác, tổng p chữ số, s chữ số sau dấu phẩy: tiền, điểm</td></tr><tr><td><code>FLOAT</code>, <code>REAL</code></td><td>Số thực gần đúng, không dùng cho tiền</td></tr><tr><td><code>CHAR(n)</code></td><td>Chuỗi dài đúng n: mã cố định</td></tr><tr><td><code>VARCHAR(n)</code></td><td>Chuỗi dài tối đa n, không dấu</td></tr><tr><td><code>NVARCHAR(n)</code></td><td>Chuỗi Unicode, dùng cho tiếng Việt có dấu (SQL Server)</td></tr><tr><td><code>DATE</code>, <code>TIME</code></td><td>Ngày, giờ</td></tr></tbody></table>
<h2>Tạo bảng</h2>
${sql(`CREATE TABLE S (
  S#     CHAR(10)     NOT NULL PRIMARY KEY,
  Sname  NVARCHAR(30),
  Status INT          DEFAULT 0,
  City   NVARCHAR(30)
);
CREATE TABLE SP (
  S#  CHAR(10) NOT NULL,
  P#  CHAR(10) NOT NULL,
  Qty INT CHECK (Qty > 0),
  PRIMARY KEY (S#, P#),
  FOREIGN KEY (S#) REFERENCES S(S#)
);`)}
<p>Mỗi dòng gồm: <b>tên cột, kiểu, ràng buộc</b>. Các dòng ngăn nhau bằng dấu phẩy, dòng cuối không có. Bảng cha (S) phải tạo <b>trước</b> bảng con (SP).</p>
<h2>Thêm, sửa, xoá dòng</h2>
${use('sql', `data-title="Chạy thử INSERT, UPDATE, DELETE" data-db="truong" data-q="INSERT INTO SINHVIEN (MaSV, HoTen, GioiTinh, MaLop)
VALUES ('SV11', N'Bùi Gia Bảo', N'Nam', 'K4');

SELECT * FROM SINHVIEN WHERE MaSV = 'SV11';||UPDATE SINHVIEN
SET Que = N'Huế', MaLop = 'K3'
WHERE MaSV = 'SV09';

SELECT * FROM SINHVIEN WHERE MaSV = 'SV09';||-- Xoá điểm trước, xoá sinh viên sau
DELETE FROM DIEM WHERE MaSV = 'SV08';
DELETE FROM SINHVIEN WHERE MaSV = 'SV08';

SELECT COUNT(*) AS ConLai FROM SINHVIEN;||-- Lệnh này sẽ bị từ chối. Đọc thông báo xem vì sao.
DELETE FROM LOP WHERE MaLop = 'K1';"`)}
${warn('<p><b>Quên WHERE là sửa hoặc xoá cả bảng.</b> Hãy viết SELECT với cùng điều kiện WHERE trước, thấy đúng dòng cần sửa rồi mới đổi thành UPDATE hay DELETE.</p><p>Xoá phải theo thứ tự: xoá ở bảng con trước (SP), bảng cha sau (S). Slide 52 làm đúng thứ tự này.</p>')}
<h2>Sửa cấu trúc bảng</h2>
${sql(`ALTER TABLE SP ADD Price INT DEFAULT 0;       -- thêm cột
ALTER TABLE SP ALTER COLUMN Price REAL;       -- đổi kiểu
ALTER TABLE SP DROP COLUMN Price;             -- xoá cột
DROP TABLE SP;                                -- xoá cả bảng`)}
${warn('<p>Slide 49 và 50 viết ADD COLUMN và CHANGE COLUMN, là cú pháp kiểu MySQL. Trong SQL Server (hệ quản trị mà bài tập lớn yêu cầu) phải viết <code>ADD</code> và <code>ALTER COLUMN</code> như trên. Nếu cột có DEFAULT thì SQL Server bắt xoá ràng buộc DEFAULT trước khi đổi kiểu hoặc xoá cột.</p><p>Slide 47 cũng gõ nhầm cột Status thành Sname lần thứ hai. Hai cột trùng tên sẽ báo lỗi.</p>', 'Khác biệt với SQL Server')}`,
  quiz: [['Lệnh nào thuộc DDL?', ['INSERT', 'CREATE TABLE', 'SELECT'], 1, 'DDL định nghĩa cấu trúc.'], ['Cột họ tên tiếng Việt trong SQL Server nên dùng kiểu gì?', ['CHAR', 'VARCHAR', 'NVARCHAR'], 2, 'NVARCHAR lưu Unicode, và viết chuỗi có N phía trước.'], ['DELETE FROM DIEM; (không có WHERE) làm gì?', ['Báo lỗi', 'Xoá mọi dòng', 'Xoá bảng DIEM'], 1, 'Bảng vẫn còn nhưng rỗng. DROP TABLE mới xoá bảng.'], ['SP có khoá ngoại tới S. Tạo bảng nào trước?', ['S', 'SP'], 0, 'Bảng được trỏ tới phải có sẵn.']] });

lesson({ id: 'sql-select', ch: 6, t: 'SQL: hỏi trên một bảng', ref: 'Chương 6, slide 54 đến 62', min: 20, html: `
<p class="lead">Đọc câu SELECT như đọc một yêu cầu: lấy <b>cột nào</b>, từ <b>bảng nào</b>, với <b>điều kiện gì</b>, xếp <b>ra sao</b>.</p>
${sql(`SELECT  P#, Pname          -- cột nào      (phép chiếu)
FROM    P                  -- bảng nào
WHERE   Color = 'Red'      -- điều kiện    (phép chọn)
ORDER BY P#;               -- sắp xếp`)}
<p>Chỉ SELECT và FROM là bắt buộc. <code>SELECT *</code> là lấy mọi cột.</p>
${use('sql', `data-title="Chạy từng ví dụ, rồi sửa thử" data-db="cungung" data-q="SELECT P#, Pname, Weight
FROM P
WHERE Color = 'Red'
ORDER BY Weight DESC;||-- DISTINCT bỏ dòng trùng. Xoá chữ DISTINCT rồi chạy lại để so sánh.
SELECT DISTINCT S# FROM SP;||-- Cột tính toán, đặt tên bằng AS
SELECT S#, P#, Qty * Price AS THANH_TIEN
FROM SP;||SELECT Pname, Weight
FROM P
WHERE Weight BETWEEN 14 AND 20;||SELECT * FROM S
WHERE Sname LIKE N'Nguyễn%';||SELECT * FROM P
ORDER BY City, Weight DESC;"`)}
<h2>Các phép trong WHERE</h2>
<table class="plain"><thead><tr><th>Phép</th><th>Ví dụ</th><th>Ghi chú</th></tr></thead><tbody><tr><td>So sánh</td><td><code>Weight &gt; 50</code>, <code>City &lt;&gt; 'Paris'</code></td><td><code>&lt;&gt;</code> là khác</td></tr><tr><td>Logic</td><td><code>AND</code>, <code>OR</code>, <code>NOT</code></td><td>AND làm trước OR, nên dùng ngoặc</td></tr><tr><td>Khoảng</td><td><code>BETWEEN 50 AND 100</code></td><td>Lấy cả hai đầu</td></tr><tr><td>Mẫu chuỗi</td><td><code>LIKE N'Nguyễn%'</code></td><td><code>%</code> là chuỗi bất kỳ, <code>_</code> là đúng một ký tự</td></tr><tr><td>Trong danh sách</td><td><code>City IN ('London', 'Paris')</code></td><td>Gọn hơn nhiều OR</td></tr><tr><td>Rỗng</td><td><code>MaLop IS NULL</code></td><td>Không viết <code>= NULL</code></td></tr></tbody></table>
<h2>Sắp xếp nhiều tiêu chí</h2>
<p><code>ORDER BY City, Weight DESC</code>: xếp theo City tăng dần trước. Chỉ khi City trùng nhau mới xét tới Weight giảm dần. Mặc định là tăng (ASC).</p>
${warn('<p><b>NULL không bằng cái gì cả, kể cả NULL.</b> <code>WHERE MaLop = NULL</code> không báo lỗi nhưng luôn trả về rỗng.</p><p>Slide 60 có một dấu cách thừa trước nháy đóng: \'Nguyễn% \'. Dấu cách này bắt tên phải kết thúc bằng khoảng trắng, nên bỏ nó đi.</p><p>Chuỗi trong SQL dùng nháy <b>đơn thẳng</b>. Chép từ PowerPoint sang thường dính nháy cong ‘ ’ và bị báo lỗi cú pháp. Phòng SQL ở đây tự sửa giúp, SQL Server thì không.</p>')}`,
  quiz: [['Tìm sinh viên chưa có lớp:', ['WHERE MaLop = NULL', 'WHERE MaLop IS NULL', "WHERE MaLop = ''"], 1, 'NULL phải so bằng IS NULL.'], ["LIKE N'%An' tìm được tên nào?", ['An Bình', 'Lê Văn An', 'Anh'], 1, 'Kết thúc bằng An.'], ['BETWEEN 5 AND 8 có lấy giá trị 8 không?', ['Có', 'Không'], 0, 'Lấy cả hai đầu.'], ['ORDER BY Lop, Diem DESC: Diem được xét khi nào?', ['Luôn xét trước', 'Khi hai dòng cùng Lop'], 1, 'Ưu tiên từ trái sang phải.']] });

lesson({ id: 'sql-join', ch: 6, t: 'SQL: hỏi trên nhiều bảng', ref: 'Chương 6, slide 63 đến 66', min: 18, html: `
<p class="lead">Câu hỏi cần thông tin ở bảng nào thì gọi bảng đó, và chỉ rõ chúng khớp nhau qua cột nào.</p>
<h2>Hai cách viết, cùng kết quả</h2>
<div class="cols"><div><p><b>Kiểu trong bài giảng</b></p>${sql(`SELECT Sname
FROM   S, SP
WHERE  S.S# = SP.S#
  AND  P# = 'P2';`)}</div><div><p><b>Kiểu JOIN … ON</b></p>${sql(`SELECT Sname
FROM   S
JOIN   SP ON S.S# = SP.S#
WHERE  P# = 'P2';`)}</div></div>
${plus('<p>JOIN … ON tách riêng điều kiện <b>nối</b> và điều kiện <b>lọc</b>, nên khó quên điều kiện nối hơn. Đây là cách viết phổ biến hiện nay. Cả hai đều được chấp nhận trong SQL Server.</p>')}
<h2>Cách viết từng bước</h2>
<p>“Tên các nhà cung cấp đã cung ứng ít nhất một mặt hàng màu đỏ.”</p>
<ol><li><b>Cần cột nào?</b> Sname ở bảng S, Color ở bảng P.</li><li><b>S và P nối với nhau thế nào?</b> Không trực tiếp, phải qua SP. Vậy cần cả ba bảng.</li><li><b>Viết điều kiện nối.</b> Ba bảng thì có ít nhất hai điều kiện nối.</li><li><b>Thêm điều kiện lọc</b>: Color = 'Red'.</li></ol>
${use('sql', `data-db="cungung" data-q="SELECT DISTINCT Sname
FROM S
JOIN SP ON S.S# = SP.S#
JOIN P  ON P.P# = SP.P#
WHERE Color = 'Red';||-- Quên điều kiện nối: ra tích Đề-các 4 x 7 = 28 dòng vô nghĩa
SELECT Sname, P#, Qty FROM S, SP;||-- LEFT JOIN: giữ cả nhà cung cấp chưa bán gì
SELECT Sname, P#, Qty
FROM S LEFT JOIN SP ON S.S# = SP.S#;||-- Hai biến bộ trên cùng một bảng: ai bán cả P1 và P2?
SELECT T1.S#
FROM SP AS T1, SP AS T2
WHERE T1.S# = T2.S#
  AND T1.P# = 'P1'
  AND T2.P# = 'P2';"`)}
<h2>AS: đặt tên lại</h2>
<ul><li>Đặt tên cho cột: <code>Sname AS TEN_NCC</code>.</li><li>Đặt tên cho bảng (biến bộ): <code>SP AS T1</code>. Bắt buộc khi dùng <b>một bảng hai lần</b> như ví dụ 4.</li></ul>
<p>Trong ví dụ 4, hãy tưởng tượng photo bảng SP thành hai tờ. Ngón tay trái dò tờ T1 tìm P1, ngón tay phải dò tờ T2 tìm P2, và hai dòng phải cùng một nhà cung cấp.</p>
${warn('<p>Cột có ở nhiều bảng thì phải ghi rõ <code>S.S#</code> hay <code>SP.S#</code>, nếu không sẽ báo lỗi “ambiguous column name”.</p>')}`,
  quiz: [['Nối 4 bảng thì thường cần ít nhất mấy điều kiện nối?', ['2', '3', '4'], 1, 'n bảng cần ít nhất n − 1 điều kiện.'], ['FROM A, B mà không có điều kiện nối thì ra gì?', ['Báo lỗi', 'Tích Đề-các', 'Bảng rỗng'], 1, 'Mọi dòng của A ghép với mọi dòng của B.'], ['Khi nào bắt buộc đặt bí danh cho bảng?', ['Khi bảng nhiều dòng', 'Khi dùng cùng một bảng hai lần'], 1, 'Để phân biệt hai vai trò của nó.']] });

lesson({ id: 'sql-group', ch: 6, t: 'SQL: gom nhóm và thống kê', ref: 'Chương 6, slide 67 đến 71', min: 22, html: `
<p class="lead">“Mỗi lớp có bao nhiêu sinh viên?” Bạn sẽ chia sinh viên thành từng đống theo lớp, rồi đếm từng đống. GROUP BY làm đúng việc đó.</p>
<h2>Các hàm thư viện</h2>
<table class="plain"><thead><tr><th>Hàm</th><th>Trả về</th></tr></thead><tbody><tr><td><code>COUNT(*)</code></td><td>Số dòng</td></tr><tr><td><code>COUNT(cột)</code></td><td>Số dòng mà cột đó khác NULL</td></tr><tr><td><code>COUNT(DISTINCT cột)</code></td><td>Số giá trị khác nhau</td></tr><tr><td><code>SUM, AVG, MAX, MIN</code></td><td>Tổng, trung bình, lớn nhất, nhỏ nhất, đều bỏ qua NULL</td></tr></tbody></table>
<h2>Câu lệnh chạy theo thứ tự nào</h2>
${use('thuTuSQL')}
<h2>WHERE hay HAVING?</h2>
<table class="plain"><thead><tr><th></th><th>WHERE</th><th>HAVING</th></tr></thead><tbody><tr><td>Lọc cái gì</td><td>Từng <b>dòng</b></td><td>Từng <b>nhóm</b></td></tr><tr><td>Lúc nào</td><td>Trước khi gom</td><td>Sau khi gom</td></tr><tr><td>Dùng COUNT, SUM…</td><td class="bad">Không</td><td class="good">Có</td></tr></tbody></table>
${use('sql', `data-db="truong" data-q="-- Mỗi lớp có bao nhiêu sinh viên
SELECT MaLop, COUNT(*) AS SoSV
FROM SINHVIEN
GROUP BY MaLop;||-- Điểm thi trung bình từng môn, chỉ môn có từ 3 bài thi
SELECT MaMH, COUNT(DiemThi) AS SoBai, ROUND(AVG(DiemThi), 2) AS TB
FROM DIEM
GROUP BY MaMH
HAVING COUNT(DiemThi) >= 3
ORDER BY TB DESC;||-- COUNT(*) và COUNT(cột) khác nhau khi có NULL
SELECT COUNT(*) AS SoDong, COUNT(DiemThi) AS DaThi
FROM DIEM WHERE MaMH = 'CSDL';||-- Tổng kết theo sinh viên: 40% quá trình, 60% thi
SELECT SV.MaSV, HoTen,
       ROUND(SUM((0.4*DiemQT + 0.6*DiemThi) * SoTC) / SUM(SoTC), 2) AS DiemTB
FROM SINHVIEN SV
JOIN DIEM D   ON SV.MaSV = D.MaSV
JOIN MONHOC M ON D.MaMH = M.MaMH
WHERE DiemThi IS NOT NULL
GROUP BY SV.MaSV, HoTen
ORDER BY DiemTB DESC;"`)}
${warn('<p><b>Quy tắc vàng:</b> cột nào có trong SELECT mà không nằm trong hàm gộp thì phải có trong GROUP BY.</p><p>Phòng SQL ở đây dùng SQLite, vốn dễ tính nên bỏ qua lỗi này và tự chọn đại một giá trị. SQL Server sẽ báo lỗi. Ví dụ slide 69 (lấy Sname nhưng GROUP BY City) không chạy được trên SQL Server.</p><p><code>AVG</code> trên cột số nguyên: SQL Server trả về số nguyên, phần lẻ bị cắt. Muốn có phần lẻ thì viết <code>AVG(Weight * 1.0)</code>.</p>')}
${plus(`<p>Slide 71 dùng HAVING SET(P#) CONTAIN ('P1', 'P2'). SQL Server không có phép này. Viết thay bằng:</p>${sql(`SELECT S# FROM SP
WHERE P# IN ('P1', 'P2')
GROUP BY S#
HAVING COUNT(DISTINCT P#) = 2;`)}`)}`,
  quiz: [['Lọc các lớp có trên 30 sinh viên thì đặt điều kiện ở đâu?', ['WHERE COUNT(*) > 30', 'HAVING COUNT(*) > 30'], 1, 'Điều kiện trên nhóm.'], ['Chỉ tính điểm các bài thi từ 5 trở lên rồi mới gom nhóm thì đặt DiemThi >= 5 ở đâu?', ['WHERE', 'HAVING'], 0, 'Lọc từng dòng trước khi gom.'], ['SELECT MaLop, HoTen, COUNT(*) … GROUP BY MaLop. Lỗi gì trên SQL Server?', ['Không lỗi', 'HoTen không có trong GROUP BY'], 1, 'Một nhóm có nhiều HoTen, máy không biết lấy cái nào.'], ['Mệnh đề nào chạy trước?', ['SELECT', 'WHERE', 'ORDER BY'], 1, 'FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.']] });

lesson({ id: 'sql-long-nhau', ch: 6, t: 'SQL: truy vấn lồng nhau và phép tập hợp', ref: 'Chương 6, slide 72 đến 74', min: 20, html: `
<p class="lead">Có câu hỏi phải trả lời một câu hỏi nhỏ trước. “Ai có điểm cao nhất?” Trước hết phải biết điểm cao nhất là bao nhiêu.</p>
<h2>Truy vấn con</h2>
<p>Viết câu nhỏ trong ngoặc, máy chạy nó trước rồi dùng kết quả cho câu lớn. Khi viết, hãy chạy riêng phần trong ngoặc để xem nó ra gì.</p>
<table class="plain"><thead><tr><th>Truy vấn con trả về</th><th>Dùng với</th><th>Ví dụ</th></tr></thead><tbody><tr><td>Một giá trị</td><td><code>= &gt; &lt;</code></td><td><code>DiemThi = (SELECT MAX(DiemThi) …)</code></td></tr><tr><td>Một danh sách</td><td><code>IN</code>, <code>NOT IN</code></td><td><code>S# IN (SELECT S# FROM SP …)</code></td></tr><tr><td>Có dòng nào hay không</td><td><code>EXISTS</code>, <code>NOT EXISTS</code></td><td><code>EXISTS (SELECT 1 FROM …)</code></td></tr></tbody></table>
${use('sql', `data-db="cungung" data-q="-- Slide 73: tên nhà cung cấp đã bán P1
SELECT Sname FROM S
WHERE S# IN (SELECT S# FROM SP WHERE P# = 'P1');||-- Slide 74: bán hàng màu đỏ với giá trên 50
SELECT Sname FROM S
WHERE S# IN (SELECT S# FROM SP
             WHERE Price > 50
               AND P# IN (SELECT P# FROM P WHERE Color = 'Red'));||-- Mặt hàng nặng hơn mức trung bình
SELECT Pname, Weight FROM P
WHERE Weight > (SELECT AVG(Weight) FROM P);||-- Bán cả P1 và P2
SELECT S# FROM SP WHERE P# = 'P1'
INTERSECT
SELECT S# FROM SP WHERE P# = 'P2';||-- Phép chia: nhà cung cấp mà KHÔNG CÓ mặt hàng nào họ KHÔNG bán
SELECT S# FROM S
WHERE NOT EXISTS (
  SELECT * FROM P
  WHERE NOT EXISTS (
    SELECT * FROM SP WHERE SP.S# = S.S# AND SP.P# = P.P#));"`)}
<h2>Phép tập hợp</h2>
<table class="plain"><thead><tr><th>Đại số</th><th>SQL Server</th><th>Từ khoá trong câu hỏi</th></tr></thead><tbody><tr><td>∪</td><td><code>UNION</code> (bỏ trùng), <code>UNION ALL</code> (giữ trùng)</td><td>hoặc, tất cả của hai bên</td></tr><tr><td>∩</td><td><code>INTERSECT</code></td><td>vừa … vừa, cả hai</td></tr><tr><td>−</td><td><code>EXCEPT</code></td><td>nhưng không, chưa từng</td></tr></tbody></table>
${warn('<p>Slide 72 dùng tên MINUS, đó là cách viết của Oracle. SQL Server dùng <b>EXCEPT</b>. Ví dụ trên slide cũng gõ nhầm P1 ở cả hai vế, vế sau phải là P2 như ví dụ 4 ở trên.</p><p><b>NOT IN gặp NULL</b> thì trả về rỗng. Nếu truy vấn con có thể chứa NULL, thêm <code>WHERE cột IS NOT NULL</code> hoặc dùng NOT EXISTS.</p>')}
<h2>Phép chia viết bằng SQL</h2>
<p>Ví dụ 5 nhìn rối vì phủ định hai lần. Đọc là: “không tồn tại mặt hàng nào mà nhà cung cấp này không bán”, tức là <b>bán tất cả</b>. Cách dễ viết hơn là đếm:</p>
${sql(`SELECT S# FROM SP
GROUP BY S#
HAVING COUNT(DISTINCT P#) = (SELECT COUNT(*) FROM P);`)}
<p>Bạn đã học hết phần lý thuyết. Sang <a href="#phong-sql">Phòng SQL</a> để luyện ${SQLEX.length} câu có chấm tự động.</p>`,
  quiz: [['“Sinh viên chưa đăng ký môn nào” viết thế nào?', ['MaSV IN (SELECT MaSV FROM DIEM)', 'MaSV NOT IN (SELECT MaSV FROM DIEM)'], 1, 'Chưa: phủ định.'], ['Phép trừ tập hợp trong SQL Server là gì?', ['MINUS', 'EXCEPT', 'DELETE'], 1, 'MINUS là của Oracle.'], ['WHERE Diem = (SELECT Diem FROM DIEM) có thể lỗi vì sao?', ['Truy vấn con trả về nhiều dòng', 'Thiếu DISTINCT'], 0, 'Dấu = chỉ so được với một giá trị. Nhiều giá trị thì dùng IN.']] });
