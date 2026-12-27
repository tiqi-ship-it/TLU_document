'use strict';
const CHUONG = ['Bắt đầu', 'Chương 1: Tổng quan', 'Chương 2: Mô hình thực thể – liên kết', 'Chương 3: Mô hình quan hệ', 'Chương 4: Phụ thuộc hàm và khoá', 'Chương 5: Chuẩn cơ sở dữ liệu', 'Chương 6: Đại số quan hệ và SQL'];

lesson({ id: 'bat-dau', ch: 0, t: 'Trước khi học: vài thứ cần biết', ref: 'Phần bổ sung, không có trong bài giảng', min: 10, html: `
<p class="lead">Bạn không cần biết lập trình để học môn này. Bạn cần hình dung được một cái bảng, và biết đọc vài ký hiệu toán.</p>
<h2>Môn này học cái gì?</h2>
<p>Bất kỳ phần mềm nào cũng phải nhớ thông tin: cổng sinh viên nhớ điểm, cửa hàng nhớ đơn hàng. Khi chương trình tắt đi, các biến trong code mất hết. Thông tin cần giữ lâu dài phải nằm ở một nơi khác, đó là <b>cơ sở dữ liệu</b>, viết tắt là CSDL.</p>
<p>Cả môn trả lời ba câu hỏi:</p>
<ol><li><b>Cần lưu những gì?</b> Khảo sát bài toán rồi vẽ sơ đồ (chương 2).</li><li><b>Chia thành những bảng nào cho tốt?</b> Chuyển sơ đồ thành bảng, kiểm tra và sửa thiết kế (chương 3, 4, 5).</li><li><b>Làm sao hỏi và lấy dữ liệu ra?</b> Dùng đại số quan hệ và SQL (chương 6).</li></ol>
<h2>Đọc một cái bảng</h2>
<p>Đây là bảng SINHVIEN. Mỗi <b>dòng</b> là một sinh viên. Mỗi <b>cột</b> là một điều ta muốn biết về sinh viên đó.</p>
${tbl('SINHVIEN', ['*MaSV', 'HoTen', '>MaLop'], [['SV01', 'An', 'K1'], ['SV02', 'Bình', 'K1'], ['SV03', 'Chi', 'K2']])}
<p>Trên trang này, cột <b>màu vàng</b> luôn là <b>khoá chính</b>: giá trị không bao giờ trùng, dùng để chỉ đích danh một dòng. Cột <b>gạch xanh</b> luôn là <b>khoá ngoại</b>: giá trị chỉ sang một dòng ở bảng khác. Nhớ hai màu này là bạn đọc được mọi hình trong trang.</p>
<h2>Bảng ký hiệu</h2>
<p>Bài giảng dùng nhiều ký hiệu tập hợp. Quên thì quay lại đây.</p>
<table class="plain"><thead><tr><th>Ký hiệu</th><th>Đọc là</th><th>Ví dụ</th></tr></thead><tbody>
<tr><td><b>{ }</b></td><td>tập hợp</td><td>{A, B, C} có ba phần tử. Trong môn này hay viết gọn là ABC.</td></tr>
<tr><td><b>∈, ∉</b></td><td>thuộc, không thuộc</td><td>A ∈ ABC</td></tr>
<tr><td><b>⊆, ⊂</b></td><td>là tập con</td><td>AB ⊆ ABC: mọi thứ trong AB đều có trong ABC</td></tr>
<tr><td><b>∪, ∩</b></td><td>hợp, giao</td><td>AB ∪ BC = ABC, còn AB ∩ BC = B</td></tr>
<tr><td><b>\\ hoặc −</b></td><td>trừ (hiệu)</td><td>ABC \\ B = AC</td></tr>
<tr><td><b>∅</b></td><td>tập rỗng</td><td>AB ∩ CD = ∅</td></tr>
<tr><td><b>∀, ∃, ∄</b></td><td>với mọi, tồn tại, không tồn tại</td><td>∀ sinh viên, ∃ một mã: ai cũng có mã</td></tr>
<tr><td><b>∧, ∨</b></td><td>và, hoặc</td><td>tuổi ≥ 18 ∧ tuổi ≤ 25</td></tr>
<tr><td><b>X → Y</b></td><td>X xác định Y</td><td>MaSV → HoTen: biết mã là biết tên</td></tr>
<tr><td><b>X⁺</b></td><td>bao đóng của X</td><td>mọi thứ suy ra được khi biết X</td></tr></tbody></table>
<h2>Cách học với trang này</h2>
<ul><li>Đọc đến khung có viền đen thì dừng lại <b>bấm thử</b>, đừng chỉ nhìn.</li><li>Khung vàng nhạt là <b>định nghĩa trong bài giảng</b>, cần thuộc khi đi thi. Khung xám ghi “Bổ sung ngoài bài giảng” là phần thêm để dễ hiểu hoặc để dùng thực tế.</li><li>Cuối mỗi bài có câu hỏi ngắn. Trả lời đúng hết thì bài được đánh dấu đã học.</li></ul>`,
  quiz: [['Cột màu vàng trong các bảng trên trang này là gì?', ['Khoá chính', 'Khoá ngoại', 'Cột quan trọng nhất'], 0, 'Vàng là khoá chính, gạch xanh là khoá ngoại.'], ['ABCD \\ BC bằng gì?', ['AD', 'BC', 'ABCD'], 0, 'Lấy ABCD rồi bỏ B và C, còn A và D.'], ['MaSV → HoTen nghĩa là gì?', ['Biết mã sinh viên thì biết được họ tên', 'Biết họ tên thì biết được mã sinh viên', 'Đổi mã thành tên'], 0, 'Mũi tên chỉ đi một chiều. Hai người có thể trùng tên nên biết tên chưa chắc biết mã.']] });

lesson({ id: 'vi-sao-can-csdl', ch: 1, t: 'Vì sao không dùng Excel cho xong?', ref: 'Chương 1, slide 8. Ví dụ bảng NCC ở chương 5, slide 6 và 7', min: 12, html: `
<p class="lead">Một tệp Excel vẫn chạy tốt khi chỉ một người dùng. Rắc rối đến khi nhiều người cùng dùng và dữ liệu bắt đầu lặp lại.</p>
<h2>Chuyện thường gặp</h2>
<p>Phòng đào tạo có tệp điểm. Phòng tài vụ có tệp học phí. Thư viện có tệp thẻ mượn sách. Cả ba đều chép tên, lớp, số điện thoại của bạn. Bạn đổi số điện thoại và báo phòng đào tạo. Hai nơi kia vẫn giữ số cũ.</p>
<p>Bài giảng gọi tên bốn vấn đề của cách lưu rời rạc này:</p>
<table class="plain"><thead><tr><th>Vấn đề</th><th>Nói đơn giản</th></tr></thead><tbody><tr><td>Dư thừa và không nhất quán</td><td>Một thông tin chép nhiều nơi, sửa chỗ này quên chỗ kia</td></tr><tr><td>Cô lập, khó chia sẻ</td><td>Muốn biết “sinh viên nợ học phí có điểm bao nhiêu” phải mở hai tệp rồi dò tay</td></tr><tr><td>Không độc lập dữ liệu</td><td>Đổi cấu trúc tệp là mọi chương trình đọc tệp đó phải sửa theo</td></tr><tr><td>Khó đảm bảo an toàn</td><td>Mất điện giữa chừng, hai người sửa cùng lúc, ai mở tệp cũng xem được hết</td></tr></tbody></table>
<h2>Xem tận mắt dữ liệu hỏng như thế nào</h2>
${use('diThuong')}
<p>Tách bảng ra sao cho đúng là nội dung của cả chương 4 và chương 5. Lúc này chỉ cần nhớ ý chính: <b>mỗi sự thật chỉ nên ghi ở một chỗ</b>.</p>
${plus('<p>Excel vẫn là lựa chọn tốt khi dữ liệu nhỏ, một người dùng và cần tính toán nhanh. CSDL hợp khi dữ liệu dùng chung, sống lâu và phải luôn đúng.</p>')}`,
  quiz: [['Một thông tin bị chép lại ở nhiều dòng gọi là gì?', ['Dư thừa dữ liệu', 'Độc lập dữ liệu', 'Khung nhìn'], 0, 'Dư thừa kéo theo nguy cơ không nhất quán khi cập nhật.'], ['Xoá một mặt hàng mà mất luôn thông tin nhà cung cấp là dị thường nào?', ['Khi thêm', 'Khi sửa', 'Khi xoá'], 2, 'Vì thông tin nhà cung cấp nằm chung dòng với mặt hàng.'], ['Cách chữa gốc rễ cho dư thừa là gì?', ['Nhắc nhân viên nhập cẩn thận hơn', 'Tách bảng để mỗi sự thật chỉ ghi ở một chỗ', 'Mua máy mạnh hơn'], 1, 'Khi thông tin chỉ có một bản thì không thể lệch nhau.']] });

lesson({ id: 'he-csdl', ch: 1, t: 'CSDL, hệ quản trị CSDL và hệ CSDL', ref: 'Chương 1, slide 9 đến 12', min: 12, html: `
<p class="lead">Ba cụm từ nghe gần giống nhau và rất hay bị lẫn trong bài thi. Hãy nghĩ tới một thư viện.</p>
<table class="plain"><thead><tr><th>Trong thư viện</th><th>Trong tin học</th></tr></thead><tbody><tr><td>Kho sách xếp theo quy cách</td><td><b>Cơ sở dữ liệu</b> (Database): dữ liệu</td></tr><tr><td>Thủ thư, người duy nhất được vào kho lấy sách</td><td><b>Hệ quản trị CSDL</b> (DBMS): phần mềm</td></tr><tr><td>Cả thư viện: kho, thủ thư, toà nhà, người đọc</td><td><b>Hệ CSDL</b> (Database System): toàn hệ thống</td></tr></tbody></table>
<h2>Cơ sở dữ liệu</h2>
${def('<p>Cơ sở dữ liệu là một bộ sưu tập các dữ liệu tác nghiệp được lưu trữ lại theo một quy cách nào đó và được các hệ ứng dụng của một xí nghiệp cụ thể sử dụng.</p>')}
<p><b>Dữ liệu tác nghiệp</b> là dữ liệu gốc phản ánh hoạt động bên trong tổ chức: sản phẩm, khách hàng, nguyên liệu. Thông báo từ bên ngoài gửi vào không phải dữ liệu tác nghiệp. Báo cáo rút ra từ dữ liệu gốc cũng không phải, vì lúc nào cũng tính lại được.</p>
<h2>Hệ quản trị cơ sở dữ liệu</h2>
${def('<p>Hệ quản trị CSDL là một hệ thống phần mềm cho phép tạo lập cơ sở dữ liệu và điều khiển mọi truy nhập đối với cơ sở dữ liệu đó.</p>')}
<p>Ví dụ: SQL Server, MySQL, Oracle, MS Access, DB2. Chương trình của bạn không tự mở tệp dữ liệu, nó gửi yêu cầu cho hệ quản trị và nhận kết quả.</p>
<pre>Ứng dụng  ──  “cho tôi điểm của SV01”  ──▶  Hệ quản trị CSDL  ──▶  Dữ liệu trên đĩa
          ◀──        CSDL: 7.5         ──                     ◀──</pre>
<p>Bảy tính năng mà bài giảng nêu, viết lại cho dễ nhớ:</p>
<ol><li>Hỗ trợ ít nhất một <b>mô hình dữ liệu</b> (ví dụ dạng bảng).</li><li>Đảm bảo <b>độc lập dữ liệu</b>: đổi cách lưu mà không phải sửa chương trình.</li><li>Có <b>ngôn ngữ cấp cao</b> để định nghĩa, truy nhập và thao tác dữ liệu (SQL).</li><li><b>Quản trị giao dịch</b>: nhiều người dùng cùng lúc mà kết quả vẫn đúng.</li><li><b>Điều khiển truy nhập</b>: ai được xem, ai được sửa cái gì.</li><li><b>Kiểm tra tính đúng đắn</b> của dữ liệu.</li><li><b>Phục hồi</b> dữ liệu khi hệ thống gặp lỗi.</li></ol>
${plus('<p><b>Giao dịch</b> là nhóm thao tác phải xong hết hoặc không làm gì cả. Chuyển khoản gồm hai việc: trừ tiền A và cộng tiền B. Mất điện ngay sau khi trừ tiền A thì hệ quản trị phải hoàn lại, không để tiền biến mất.</p>')}
<h2>Hệ cơ sở dữ liệu có bốn thành phần</h2>
<ul><li><b>Cơ sở dữ liệu</b> hợp nhất, có hai tính chất: tối thiểu hoá dư thừa và cho phép chia sẻ.</li><li><b>Hệ quản trị CSDL</b> tương ứng.</li><li><b>Phần cứng</b>: các thiết bị nhớ thứ cấp như ổ đĩa.</li><li><b>Người sử dụng</b>: người quản trị CSDL, người lập trình ứng dụng, người phân tích dữ liệu, người sử dụng cuối.</li></ul>`,
  quiz: [['SQL Server là gì?', ['Một cơ sở dữ liệu', 'Một hệ quản trị cơ sở dữ liệu', 'Một hệ cơ sở dữ liệu'], 1, 'Nó là phần mềm quản lý. Dữ liệu trường bạn lưu trong đó mới là cơ sở dữ liệu.'], ['Báo cáo doanh thu tháng 5 có phải dữ liệu tác nghiệp không?', ['Có', 'Không, vì nó rút ra được từ dữ liệu gốc'], 1, 'Dữ liệu tác nghiệp là dữ liệu gốc, đầu vào.'], ['Hệ CSDL gồm mấy thành phần theo bài giảng?', ['2', '3', '4'], 2, 'CSDL, hệ quản trị CSDL, phần cứng và người sử dụng.'], ['Hai người cùng đặt chiếc vé cuối cùng mà chỉ một người được. Đó là nhờ tính năng nào?', ['Quản trị giao dịch', 'Hỗ trợ mô hình dữ liệu', 'Phục hồi dữ liệu'], 0, 'Quản trị giao dịch giữ cho truy nhập đồng thời vẫn đúng đắn.']] });

lesson({ id: 'ba-muc', ch: 1, t: 'Ba mức trừu tượng, sơ đồ và thể hiện', ref: 'Chương 1, slide 14 đến 19', min: 15, html: `
<p class="lead">Bạn lái xe mà không cần biết động cơ đốt xăng ra sao. Trừu tượng hoá dữ liệu cũng vậy: mỗi người chỉ nhìn phần mình cần.</p>
<h2>Ba mức nhìn dữ liệu</h2>
${use('baMuc')}
<table class="plain"><thead><tr><th>Mức</th><th>Trả lời câu hỏi</th><th>Ai quan tâm</th></tr></thead><tbody><tr><td><b>Khung nhìn</b> (cao nhất)</td><td>Người này được thấy gì?</td><td>Người sử dụng cuối</td></tr><tr><td><b>Logic</b></td><td>Lưu những dữ liệu gì, quan hệ với nhau thế nào?</td><td>Người thiết kế, lập trình viên</td></tr><tr><td><b>Vật lý</b> (thấp nhất)</td><td>Lưu thế nào trên thiết bị?</td><td>Hệ quản trị, người quản trị</td></tr></tbody></table>
<h2>Độc lập dữ liệu</h2>
${def('<p>Độc lập dữ liệu là khả năng thay đổi một định nghĩa sơ đồ trong một mức mà không ảnh hưởng đến định nghĩa sơ đồ trong mức cao hơn tiếp theo. Có hai mức: độc lập dữ liệu <b>mức vật lý</b> và độc lập dữ liệu <b>mức logic</b>.</p>')}
<p>Trong mô hình trên, hãy bấm hai nút ở cuối để thấy từng loại.</p>
<h2>Sơ đồ và thể hiện</h2>
<p><b>Sơ đồ</b> (schema) là cái khuôn bánh. <b>Thể hiện</b> (instance) là mẻ bánh đang có trong khay. Khuôn hiếm khi đổi, còn bánh thì ra vào liên tục.</p>
${use('theHien')}
<h2>Ba mô hình biểu diễn dữ liệu</h2>
<table class="plain"><thead><tr><th>Mô hình</th><th>Ý tưởng</th><th>Mạnh</th><th>Yếu</th></tr></thead><tbody><tr><td><b>Thực thể – liên kết</b></td><td>Nhìn thế giới như các đối tượng và mối nối giữa chúng</td><td>Gần trực giác, cho cái nhìn tổng thể</td><td>Khó biết thiết kế đã hiệu quả chưa</td></tr><tr><td><b>Quan hệ</b></td><td>Mọi thứ là bảng</td><td>Có nền tảng toán học để chứng minh thiết kế đúng, được hầu hết hệ quản trị hỗ trợ</td><td>Trừu tượng hơn</td></tr><tr><td><b>Hướng đối tượng</b></td><td>Đối tượng có định danh, cấu trúc và hành động</td><td>Mô tả được đối tượng phức tạp</td><td>Ít phổ biến hơn</td></tr></tbody></table>
<p>Cách làm thông thường: vẽ bằng mô hình thực thể – liên kết trước, rồi chuyển sang mô hình quan hệ. Đó cũng là thứ tự chương 2 và chương 3.</p>`,
  quiz: [['Chuyển tệp dữ liệu sang ổ SSD mà bảng và chương trình không đổi. Đó là gì?', ['Độc lập dữ liệu mức vật lý', 'Độc lập dữ liệu mức logic'], 0, 'Mức vật lý thay đổi, mức logic không bị ảnh hưởng.'], ['Thêm 100 sinh viên mới làm thay đổi cái gì?', ['Sơ đồ CSDL', 'Thể hiện của CSDL', 'Cả hai'], 1, 'Khuôn bảng vẫn thế, chỉ dữ liệu bên trong khác đi.'], ['Mức nào là mức trừu tượng cao nhất?', ['Vật lý', 'Logic', 'Khung nhìn'], 2, 'Khung nhìn gần với người dùng nhất.']] });

lesson({ id: 'thuc-the', ch: 2, t: 'Thực thể và thuộc tính', ref: 'Chương 2, slide 5 đến 10, 21 đến 23, 29', min: 15, html: `
<p class="lead">Mô hình thực thể – liên kết (gọi tắt là ER hoặc TT-LK) do P. P. Chen đề xuất năm 1976. Nó giống như kể lại bài toán bằng danh từ và động từ.</p>
<h2>Từ một câu kể ra sơ đồ</h2>
<p>“<b>Sinh viên</b> có mã, họ tên, ngày sinh. Sinh viên <b>đăng ký</b> <b>môn học</b>.” Danh từ chính (Sinh viên, Môn học) thành thực thể. Chi tiết đi kèm (mã, họ tên) thành thuộc tính. Động từ (đăng ký) thành liên kết.</p>
<h2>Cá thể và kiểu</h2>
<p>Bài giảng phân biệt rất kỹ hai mức. Nếu bạn đã học lập trình hướng đối tượng, nó giống đối tượng và lớp.</p>
<table class="plain"><thead><tr><th>Một cái cụ thể</th><th>Cả một loại</th></tr></thead><tbody><tr><td><b>Thực thể</b>: sinh viên Nguyễn Nghĩa Minh, đơn hàng số 78596</td><td><b>Kiểu thực thể</b>: Sinh viên, Đơn hàng</td></tr><tr><td><b>Thuộc tính</b>: tuổi 19</td><td><b>Kiểu thuộc tính</b>: Tuổi, nhận số từ 0 đến 150</td></tr><tr><td><b>Liên kết</b>: An là học trò của thầy Ba</td><td><b>Kiểu liên kết</b>: Dạy, giữa Thầy và Sinh viên</td></tr></tbody></table>
${def('<p><b>Thực thể</b> là một vật thể cụ thể hoặc trừu tượng tồn tại thực sự và khá ổn định trong thế giới thực mà ta muốn phản ánh trong bài toán quản lý. <b>Kiểu thực thể</b> là tập hợp các thực thể có cùng bản chất, cùng được mô tả bởi một tập tính chất chung.</p>')}
<p>Thực thể có thể trừu tượng: Khoa Công nghệ thông tin, tài khoản ngân hàng. Không cầm nắm được nhưng vẫn cần quản lý.</p>
<h2>Chọn thuộc tính nào?</h2>
<p>Chỉ ghi thứ sẽ dùng đến. Với Khách hàng, Địa chỉ cần cho việc giao hàng nên giữ. Chiều cao không báo cáo nào cần nên bỏ, dù nó có thật.</p>
<h2>Hai cặp tính chất phải nhận ra ngay</h2>
<table class="plain"><thead><tr><th></th><th>Là gì</th><th>Ví dụ</th></tr></thead><tbody><tr><td><b>Đơn trị</b></td><td>Một thực thể có nhiều nhất một giá trị</td><td>Ngày đơn hàng</td></tr><tr class="bad"><td><b>Đa trị</b></td><td>Một thực thể có thể có nhiều giá trị</td><td>Hàng đặt trong đơn hàng, ngoại ngữ của nhân viên</td></tr><tr><td><b>Sơ đẳng</b></td><td>Không tách nhỏ được nữa</td><td>Giới tính</td></tr><tr class="bad"><td><b>Phức hợp</b></td><td>Ghép từ nhiều thành phần</td><td>Địa chỉ = số nhà + đường phố</td></tr></tbody></table>
<p>Hai loại tô đỏ sẽ phải xử lý trước khi biến thành bảng. Cách nhận ra đa trị: với một giá trị khoá K, thuộc tính A có thể nhận <b>hơn một</b> giá trị không? Có thì A đa trị.</p>
${warn('<p>Đa trị và phức hợp là hai chuyện khác nhau. “12 Tây Sơn” là <b>một</b> địa chỉ gồm nhiều phần: phức hợp. “Anh, Pháp, Nhật” là <b>ba</b> ngoại ngữ: đa trị.</p><p>Họ tên là phức hợp nếu bài toán cần tách Họ đệm và Tên. Nếu chỉ dùng như một xâu thống nhất thì nó là sơ đẳng. Tuỳ định nghĩa, không tuỳ bản thân cái tên.</p>')}
<h2>Cách vẽ trong bài giảng</h2>
${erd(620, 200, [['a', 'MẶT HÀNG', 60, 15, 180, ['_SH mặt hàng', 'Tên mặt hàng', 'Mô tả']], ['b', 'HOÁ ĐƠN', 370, 15, 180, ['_SH hoá đơn', 'Ngày hoá đơn', 'Tên khách hàng', '*SH mặt hàng', '*Mô tả mặt hàng', '*Số lượng', '*Đơn giá']]])}
<p>Tên ở ô trên, thuộc tính ở ô dưới. <b>Gạch chân</b> là khoá. Dấu <b>*</b> là đa trị.</p>
${plus('<p>Nhiều sách khác vẽ thuộc tính bằng hình elip nối vào hình chữ nhật, đa trị là elip nét đôi. Nội dung như nhau, chỉ khác ký pháp. Khi thi môn này hãy vẽ theo kiểu của bài giảng.</p>')}`,
  quiz: [['“Khoa Công nghệ thông tin” là gì?', ['Thực thể', 'Kiểu thực thể', 'Thuộc tính'], 0, 'Nó là một khoa cụ thể. Kiểu thực thể là “Khoa”.'], ['Số điện thoại của nhân viên, mỗi người có thể có vài số. Đây là thuộc tính gì?', ['Phức hợp', 'Đa trị', 'Đơn trị'], 1, 'Nhiều giá trị cho cùng một người là đa trị.'], ['Bài toán giao hàng có nên lưu chiều cao khách hàng không?', ['Có, càng nhiều dữ liệu càng tốt', 'Không, vì không kết xuất nào cần đến'], 1, 'Chỉ ghi nhận kiểu thuộc tính có ích.'], ['Khoá chính có thể đa trị không?', ['Có', 'Không'], 1, 'Khoá chính đương nhiên đơn trị, nếu không thì không chỉ đích danh được.']] });

lesson({ id: 'khoa-thuc-the', ch: 2, t: 'Các loại khoá', ref: 'Chương 2, slide 13 đến 20', min: 15, html: `
<p class="lead">Lớp có hai bạn tên An. Thầy gọi “An” thì cả hai cùng đứng lên. Khoá là thứ gọi lên thì chỉ đúng một người đứng.</p>
${def('<p><b>Khoá</b> của kiểu thực thể là một kiểu thuộc tính hay một tập con các kiểu thuộc tính mà giá trị của nó cho phép xác định duy nhất một thực thể. Các thuộc tính khác gọi chung là <b>thuộc tính mô tả</b>.</p>')}
${use('doKhoa')}
<h2>Phân biệt các từ có chữ “khoá”</h2>
<table class="plain"><thead><tr><th>Tên</th><th>Nghĩa</th><th>Ở bảng HỌC SINH trên</th></tr></thead><tbody>
<tr><td><b>Siêu khoá</b></td><td>Xác định duy nhất, nhưng có thể thừa thuộc tính</td><td>{HoTen, NgaySinh, QueQuan}</td></tr>
<tr><td><b>Khoá tối thiểu</b></td><td>Bỏ bớt bất kỳ thuộc tính nào cũng hết là khoá</td><td>{HoTen, NgaySinh}, {MaHS}</td></tr>
<tr class="on"><td><b>Khoá chính</b></td><td>Khoá được chọn để dùng</td><td>MaHS</td></tr>
<tr><td><b>Khoá dự tuyển</b></td><td>Những khoá còn lại, không được chọn</td><td>{HoTen, NgaySinh}</td></tr>
<tr><td><b>Khoá đơn / khoá bội</b></td><td>Một thuộc tính / từ hai thuộc tính trở lên</td><td>{MaHS} / {HoTen, NgaySinh}</td></tr>
<tr class="link"><td><b>Khoá ngoại</b></td><td>Thuộc tính mô tả ở kiểu này nhưng là khoá ở kiểu kia</td><td>MaLop trong SINHVIEN trỏ tới LOP</td></tr></tbody></table>
<h2>Vì sao hay thêm một cột mã?</h2>
<p>Hôm nay không ai trùng họ tên và ngày sinh, nhưng ngày mai có thể có. Cấm trùng thì vô lý. Lấy cả họ tên, ngày sinh, quê quán, tên bố mẹ làm khoá thì cồng kềnh mà vẫn chưa chắc. Vì vậy người ta thêm một thuộc tính bên ngoài, quy định không trùng: Mã sinh viên, Số hiệu mặt hàng.</p>
<h2>Khoá ngoại nằm ở phía nào?</h2>
<p>Với liên kết 1-n, khoá của phía <b>một</b> được đặt sang phía <b>nhiều</b>. Một lớp có nhiều sinh viên: đặt MaLop vào SINHVIEN. Làm ngược lại thì ô “sinh viên” trong LOP phải chứa cả danh sách, tức là đa trị.</p>
${plus('<p>Nhiều sách gọi <b>khoá dự tuyển</b> (candidate key) là <i>mọi</i> khoá tối thiểu, kể cả cái được chọn làm khoá chính. Bài giảng chỉ gọi những khoá <i>không</i> được chọn. Khi đọc tài liệu khác hãy để ý chỗ này. Tên khoá ngoại có thể đặt khác tên khoá chính mà nó trỏ tới, ví dụ GD_DA trỏ tới MaNV.</p>')}
${warn('<p>Trong bài giảng, siêu khoá được định nghĩa là khoá <b>chưa tối thiểu</b>. Một số giáo trình coi khoá tối thiểu cũng là một siêu khoá. Khi xét BCNF ở chương 5 ta dùng nghĩa rộng: “siêu khoá” là mọi tập có chứa khoá.</p>')}`,
  quiz: [['{MaSV, HoTen} với MaSV không trùng là gì?', ['Khoá tối thiểu', 'Siêu khoá', 'Không phải khoá'], 1, 'Bỏ HoTen đi vẫn còn MaSV là khoá, nên chưa tối thiểu.'], ['Một phòng ban có nhiều nhân viên. Khoá ngoại đặt ở đâu?', ['Ở PHÒNG BAN', 'Ở NHÂN VIÊN'], 1, 'Đặt ở phía nhiều.'], ['Khoá gồm hai thuộc tính gọi là gì?', ['Khoá đơn', 'Khoá bội (khoá phức)', 'Khoá ngoại'], 1, 'Từ hai thuộc tính trở lên là khoá bội.']] });

lesson({ id: 'lien-ket', ch: 2, t: 'Liên kết và ứng số', ref: 'Chương 2, slide 11, 12, 24 đến 34', min: 18, html: `
<p class="lead">Thực thể đứng một mình thì ít giá trị. Phần thú vị là ai nối với ai, và nối được bao nhiêu.</p>
<h2>Ngôi của liên kết</h2>
<p>Đếm số kiểu thực thể tham gia:</p>
<ul><li><b>1 ngôi</b> (đệ quy): Kết hôn, giữa Công dân và chính Công dân.</li><li><b>2 ngôi</b>: Đặt mua, giữa Đơn hàng và Mặt hàng. Gặp nhiều nhất.</li><li><b>3 ngôi</b>: Học phần, giữa Thầy, Lớp sinh viên và Môn học.</li></ul>
<h2>Ứng số</h2>
${def('<p>Ứng số của kiểu liên kết về phía T1 là cặp số <b>m..n</b>, trong đó m là số tối thiểu, n là số tối đa các thực thể trong <b>T1</b> có thể liên kết với <b>một</b> thực thể trong T2.</p>')}
<p>Mẹo đọc: đứng ở <b>một</b> phần tử bên kia, đếm xem nối được với mấy phần tử bên này.</p>
${use('ungSo')}
<h2>Ba kiểu liên kết hai ngôi</h2>
${erd(620, 235, [['a', 'Trưởng phòng', 60, 15, 160, []], ['b', 'Phòng ban', 400, 15, 160, []], ['c', 'Phòng ban', 60, 95, 160, []], ['d', 'Nhân viên', 400, 95, 160, []], ['e', 'Thầy', 60, 175, 160, []], ['f', 'Sinh viên', 400, 175, 160, []]], [['a', 'r', 13, 'b', 'l', 13, '1', '1'], ['c', 'r', 13, 'd', 'l', 13, '1', 'n'], ['e', 'r', 13, 'f', 'l', 13, 'n', 'n']], '<text class="lb" x="285" y="22">1-1</text><text class="lb" x="285" y="102">1-n</text><text class="lb" x="285" y="182">n-n</text>')}
<p>Đầu <b>chân quạ</b> (ba nhánh) là đầu “nhiều”. Để xác định kiểu, luôn hỏi <b>hai câu</b>, mỗi câu từ một phía:</p>
<ol><li>Một phòng ban có tối đa mấy nhân viên? Nhiều.</li><li>Một nhân viên thuộc tối đa mấy phòng ban? Một.</li></ol>
<p>Kết luận: Phòng ban 1-n Nhân viên. Nếu cả hai câu đều trả lời “nhiều” thì là n-n.</p>
<h2>Tên và thuộc tính của liên kết</h2>
<p>Tên liên kết đọc theo một chiều: Thầy <b>Dạy</b> Sinh viên. Khi chuyển sang bảng, tên này thường bị bỏ, vì bản chất của liên kết khi đó là khoá ngoại.</p>
<p>Có thông tin không thuộc riêng bên nào. Thầy Ba dạy An môn Toán <b>năm 2009</b>: năm học không phải của thầy, cũng không phải của An, mà của việc dạy. Nó đặt ở đâu tuỳ kiểu liên kết:</p>
<table class="plain"><thead><tr><th>Kiểu</th><th>Thuộc tính của liên kết đặt ở</th></tr></thead><tbody><tr><td>1-1</td><td>Một trong hai bên</td></tr><tr><td>1-n</td><td>Bên đầu nhiều</td></tr><tr><td>n-n</td><td>Kiểu thực thể trung gian</td></tr></tbody></table>
${warn('<p>Chỉ hỏi một chiều là sai. “Một sinh viên học nhiều môn” chưa đủ để kết luận 1-n, vì một môn cũng có nhiều sinh viên, và đó là n-n.</p>')}`,
  quiz: [['Một độc giả lập nhiều phiếu mượn, mỗi phiếu của một độc giả. Kiểu liên kết Độc giả và Phiếu mượn?', ['1-1', '1-n', 'n-n'], 1, 'Đầu nhiều ở phía Phiếu mượn.'], ['Một tác giả viết nhiều sách, một sách có thể nhiều tác giả. Kiểu liên kết?', ['1-1', '1-n', 'n-n'], 2, 'Cả hai chiều đều là nhiều.'], ['Điểm thi của sinh viên ở một môn đặt ở đâu?', ['SINH VIÊN', 'MÔN HỌC', 'Kiểu trung gian giữa hai bên'], 2, 'Điểm chỉ có nghĩa khi biết cả sinh viên lẫn môn, và liên kết là n-n.'], ['Ứng số phía Thầy là 0..2 nghĩa là gì?', ['Một thầy dạy 0 đến 2 học sinh', 'Một học sinh học 0 đến 2 thầy'], 1, 'Đứng ở một học sinh, đếm số thầy.']] });

lesson({ id: 'bien-doi-er', ch: 2, t: 'Biến đổi sơ đồ: mở rộng, kinh điển, hạn chế', ref: 'Chương 2, slide 36 đến 50', min: 20, html: `
<p class="lead">Sơ đồ vẽ lần đầu thường gần đời thực nhưng chưa thành bảng được. Ta tinh chỉnh nó qua ba phiên bản, mỗi lần chặt chẽ hơn.</p>
<table class="plain"><thead><tr><th></th><th>Mở rộng</th><th>Kinh điển</th><th>Hạn chế</th></tr></thead><tbody>
<tr><td>Thuộc tính đa trị</td><td>Có</td><td class="good">Không</td><td class="good">Không</td></tr>
<tr><td>Thuộc tính phức hợp</td><td>Có</td><td class="good">Không</td><td class="good">Không</td></tr>
<tr><td>Kiểu thực thể con</td><td>Có</td><td class="good">Không</td><td class="good">Không</td></tr>
<tr><td>Liên kết 1-1, n-n, nhiều ngôi</td><td>Có</td><td>Có</td><td class="good">Không, chỉ còn 1-n</td></tr>
<tr><td>Tên của liên kết</td><td>Có</td><td>Có</td><td class="good">Không cần</td></tr></tbody></table>
<p>Mở rộng để <b>nghĩ cho dễ</b>. Hạn chế để <b>làm cho được</b>: mỗi ô của sơ đồ hạn chế thành đúng một bảng.</p>
<h2>Sáu trường hợp phải thuộc</h2>
${use('bienDoiER')}
<h2>Chứng từ có bảng</h2>
<p>Bài giảng đánh dấu phần này là <b>quan trọng</b>, vì hoá đơn, phiếu nhập, bảng điểm đều thuộc dạng này. Nhìn tờ giấy:</p>
<ul><li>Thông tin nằm <b>ngoài</b> bảng kẻ (số, ngày, khách hàng) chỉ có một giá trị: đơn trị.</li><li>Thông tin nằm <b>trong</b> bảng kẻ (mã hàng, số lượng, đơn giá) có nhiều dòng: đa trị.</li></ul>
<p>Vì vậy một tờ chứng từ luôn tách thành hai: <b>phần đầu</b> và <b>phần dòng</b>.</p>
${erd(620, 220, [['a', 'HOÁ ĐƠN', 60, 15, 190, ['_SH hoá đơn', 'Ngày hoá đơn', 'Mã khách hàng', 'Tên khách hàng', 'Điện thoại', 'Địa chỉ', 'Tổng tiền HĐ', 'Nhân viên kế toán']], ['b', 'DÒNG HOÁ ĐƠN', 380, 15, 180, ['Mã hàng', 'Tên hàng', 'Số lượng', 'Đơn vị tính', 'Đơn giá', 'Thành tiền'], 'mid']], [['a', 'r', 13, 'b', 'l', 13, '1', 'n']])}
<p>Thành tiền và Tổng tiền là <b>thuộc tính suy diễn</b>: tính được từ cột khác. Giữ lại thì có nguy cơ lệch nhau, nên khi chuẩn hoá thường bỏ.</p>
${warn('<p>Khi tách n-n, cả hai chân quạ đều quay <b>vào giữa</b>, về phía kiểu trung gian. Vẽ quay ra ngoài là lỗi hay bị trừ điểm.</p>')}
${plus('<p>Gộp 1-1 không phải lúc nào cũng tốt trong thực tế. Ví dụ hồ sơ sức khoẻ thường tách khỏi NHÂN VIÊN để phân quyền xem riêng. Trong bài làm môn này, hãy theo quy tắc gộp của bài giảng.</p>')}`,
  quiz: [['Mô hình kinh điển còn cho phép điều gì?', ['Thuộc tính đa trị', 'Liên kết n-n', 'Thuộc tính phức hợp'], 1, 'n-n chỉ bị loại ở mô hình hạn chế.'], ['Tách SINHVIÊN n-n MÔN HỌC bằng kiểu trung gian. Khoá của nó là gì?', ['Mã SV', 'Mã môn', 'Mã SV và Mã môn'], 2, 'Tập hợp khoá của các bên tham gia.'], ['Trên phiếu nhập kho, “Số lượng” nằm trong bảng kẻ. Nó thuộc phần nào sau khi tách?', ['Phần đầu phiếu', 'Dòng phiếu nhập'], 1, 'Trong bảng kẻ là đa trị, đi về phần dòng.'], ['Hai kiểu thực thể có liên kết 1-1 được xử lý thế nào khi về mô hình hạn chế?', ['Gộp thành một', 'Tạo kiểu trung gian', 'Giữ nguyên'], 0, 'Lấy hợp hai tập thuộc tính.']] });

lesson({ id: 'nha-may-z', ch: 2, t: 'Bài toán mẫu: cung ứng vật tư nhà máy Z', ref: 'Chương 2, slide 52 đến 70', min: 25, html: `
<p class="lead">Ví dụ dài nhất của chương 2, dùng lại mọi thứ vừa học. Đi chậm từng bước, vì bài tập lớn của bạn cũng làm đúng quy trình này.</p>
<h2>Quy trình bốn bước</h2>
<ol><li><b>Phát hiện kiểu thực thể.</b> Tìm trong tài nguyên (người, vật tư, tiền), giao dịch (đơn đặt, giao hàng) và thông tin đã có cấu trúc (hồ sơ, sổ sách, hoá đơn).</li><li><b>Lập danh sách thuộc tính</b> và chọn khoá cho từng kiểu.</li><li><b>Xét từng cặp</b> kiểu thực thể để tìm liên kết.</li><li><b>Biến đổi</b> từ mở rộng về kinh điển rồi về hạn chế.</li></ol>
<h2>Câu chuyện</h2>
<ul><li>Phân xưởng cần vật tư thì lập <b>Dự trù</b>, ghi các mặt hàng và số lượng.</li><li>Hệ thống chọn nhà cung cấp rồi gửi <b>Đơn hàng</b>. Một khoản đơn hàng giải quyết trọn một khoản dự trù, không tách, không gộp.</li><li>Nhà cung cấp chở hàng tới kèm <b>Phiếu giao hàng</b>. Một khoản đặt có thể giao làm nhiều lần.</li><li>Hàng về thì phát cho đúng phân xưởng kèm <b>Phiếu phát hàng</b>.</li><li>Căn cứ phiếu giao hàng, hệ thống lập <b>Hoá đơn</b> trả tiền. Mỗi khoản giao ứng với một khoản hoá đơn. Một phiếu giao có thể có nhiều hoá đơn.</li></ul>
<p>Bôi đậm danh từ, ta có 8 kiểu thực thể: PHÂN XƯỞNG, MẶT HÀNG, DỰ TRÙ, NHÀ CUNG CẤP, ĐƠN HÀNG, GIAO HÀNG, HOÁ ĐƠN, PHÁT HÀNG.</p>
<h2>Câu chữ nào sinh ra liên kết nào?</h2>
<table class="plain"><thead><tr><th>Câu trong đề</th><th>Liên kết</th></tr></thead><tbody><tr><td>“Một phân xưởng sẽ lập một bản dự trù” mỗi khi có nhu cầu</td><td>PHÂN XƯỞNG 1-n DỰ TRÙ</td></tr><tr><td>“Các khoản trong một đơn hàng có thể từ nhiều dự trù”, và ngược lại</td><td>DỰ TRÙ n-n ĐƠN HÀNG</td></tr><tr><td>“Một khoản đơn hàng giải quyết trọn vẹn một khoản dự trù”</td><td>DÒNG ĐH 1-1 DÒNG DỰ TRÙ</td></tr><tr><td>“Mỗi khoản trong đơn hàng có thể giao thành nhiều lần”</td><td>DÒNG ĐH 1-n DÒNG GH</td></tr><tr><td>“Mỗi khoản giao hàng tương ứng một khoản hoá đơn”</td><td>DÒNG GH 1-1 DÒNG HĐ</td></tr></tbody></table>
${use('nhaMayZ')}
${plus('<p>Để ý DÒNG DT/ĐH dùng một mã dòng mới làm khoá, thay cho cặp (Số DT, Mã MH). Khi gộp hai kiểu có hai khoá khác nhau, thêm một khoá mới như vậy là cách gọn nhất.</p>')}`,
  quiz: [['Vì sao DỰ TRÙ trong mô hình mở rộng có dấu * ở Mã MH?', ['Vì Mã MH là khoá', 'Vì một bản dự trù có nhiều mặt hàng', 'Vì Mã MH quan trọng'], 1, 'Dự trù là chứng từ có bảng, các cột trong bảng là đa trị.'], ['Vì sao DÒNG DỰ TRÙ và DÒNG ĐH gộp được?', ['Vì chúng có liên kết 1-1', 'Vì chúng cùng tên', 'Vì cùng có Mã MH'], 0, 'Mỗi khoản đơn hàng giải quyết trọn một khoản dự trù.'], ['Bước đầu tiên khi thiết kế là gì?', ['Viết CREATE TABLE', 'Phát hiện các kiểu thực thể', 'Chuẩn hoá'], 1, 'Khảo sát và tìm thực thể trước.']] });
