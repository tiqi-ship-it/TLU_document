/* Each step selects the active path, the packet label and the accompanying explanation.
   The last four fields of a lesson are its steps, recall prompt, choices and explanation. */
window.netChapters = [
 ['Tổng quan mạng','globe'],['Tầng ứng dụng','layers'],['Tầng giao vận','swap'],['Tầng mạng','nodes'],['Tầng liên kết','network']
];
// The nth item of each chapter points to the slide for quiz question n.
window.netQuestionSlides = [
 [1,1,1,2,2,3,3,4,4,4,4,4,4,4,4,5,5,6,6,6],
 [1,2,2,2,3,3,4,4,4,4,4,5,5,6,6,6,7,7,7,7],
 [1,1,1,1,2,2,2,2,2,3,4,4,5,5,5,5,6,6,6,6],
 [1,1,2,2,2,3,3,4,4,4,5,6,6,6,7,7,8,8,8,8],
 [1,1,2,3,3,3,2,4,4,4,4,5,5,5,6,6,6,6,7,7]
];
window.netLessons = [
 {
  name:'Hành trình của một gói tin',slug:'goi-tin',slide:6,q:19,types:'pc router cloud server',labels:['Máy gửi','Router','Internet','Máy chủ'],meta:['192.168.1.10','192.168.1.1','Nhiều mạng','203.0.113.8'],
  intro:'Theo dõi cách dữ liệu đi từ máy tính của bạn đến máy chủ qua Internet.',
  steps:[
   [0,1,'Gói tin','Máy gửi đóng gói dữ liệu','Trình duyệt gửi yêu cầu tới máy chủ ở mạng khác. Máy tính đóng gói dữ liệu, đặt IP đích là 203.0.113.8 và gửi khung đầu tiên tới router mặc định.'],
   [1,2,'IP · TTL − 1','Router chọn chặng tiếp theo','Router bỏ khung cũ, giảm TTL và tra IP đích trong bảng chuyển tiếp. Nó tạo khung mới cho đường ra. Router gia đình có thể dùng NAT để thay địa chỉ nguồn riêng.'],
   [2,3,'IP','Gói tin đi qua Internet','Các router trung gian lần lượt chuyển tiếp gói tin. Đám mây trong hình đại diện cho nhiều mạng và đường truyền giữa chúng.'],
   [3,3,'HTTP','Máy chủ nhận yêu cầu','Máy chủ tháo các lớp thông tin điều khiển. Giao thức giao vận chuyển dữ liệu đến đúng ứng dụng để máy chủ xử lý và gửi phản hồi.']
  ],
  ask:'Máy tính đã biết IP của máy chủ ở mạng khác. Địa chỉ MAC đích của khung Ethernet đầu tiên là của ai?',
  opts:['Máy chủ đích','Cổng router trên mạng của máy gửi','Máy chủ DNS'],correct:1,why:'Máy gửi chuyển khung tới cổng mặc định. Địa chỉ IP đích vẫn chỉ máy chủ ở xa.'
 },
 {
  name:'Độ trễ và thông lượng',slug:'do-tre',slide:4,q:10,types:'pc router server',labels:['Máy gửi','Router','Máy nhận'],meta:['1.500 byte','Store-and-forward','Đích'],
  intro:'Thay đổi tốc độ liên kết và quan sát thời gian chuyển hết một gói qua hai đường truyền.',
  control:['Tốc độ đường thứ nhất',[2,5,10,20],'Mb/s',2],
  steps:v=>[
   [0,0,'12.000 bit','Đổi đơn vị trước khi tính','Một gói dài 1.500 byte tương ứng 12.000 bit. Cả hai liên kết đều có trễ lan truyền 2 ms. Bỏ qua thời gian xử lý và xếp hàng.'],
   [0,1,v+' Mb/s','Phát hết gói lên liên kết thứ nhất','Trễ truyền L/R = 12.000 / ('+v+' × 10⁶) giây = '+(12/v)+' ms. Bit cuối tới router sau '+(12/v+2)+' ms, tính cả thời gian lan truyền.'],
   [1,2,'5 Mb/s','Router nhận đủ gói rồi mới gửi','Liên kết thứ hai có tốc độ 5 Mb/s. Cần 2,4 ms để phát hết gói và thêm 2 ms để bit cuối tới đích.'],
   [2,2,Math.min(v,5)+' Mb/s','Phân biệt độ trễ và thông lượng','Gói đầu tới đích sau '+Number((12/v+6.4).toFixed(1))+' ms. Với nhiều gói liên tiếp, tốc độ tối đa của luồng là min('+v+', 5) = '+Math.min(v,5)+' Mb/s.']
  ],
  ask:'Tăng tốc độ truyền R lên gấp đôi nhưng giữ nguyên khoảng cách và môi trường truyền. Đại lượng nào giảm một nửa?',
  opts:['Trễ truyền L/R','Trễ lan truyền d/s','Kích thước gói L'],correct:0,why:'Tốc độ R quyết định thời gian phát hết các bit. Trễ lan truyền phụ thuộc khoảng cách và tốc độ lan truyền tín hiệu.'
 },
 {
  name:'Đóng gói theo tầng',slug:'dong-goi',slide:5,q:18,types:'pc stack router switch',labels:['Ứng dụng','Giao vận','Mạng','Liên kết'],meta:['Thông điệp','TCP segment','IP datagram','Ethernet frame'],
  intro:'Theo dõi phần thông tin mỗi tầng thêm vào khi gửi một yêu cầu HTTP qua TCP và Ethernet.',
  steps:[
   [0,0,'GET /','Ứng dụng tạo thông điệp','Trình duyệt soạn thông điệp HTTP. Ví dụ này dùng HTTP/1.1 qua TCP và bỏ qua mã hóa để nhìn rõ các lớp.'],
   [0,1,'TCP','TCP thêm cổng và số thứ tự','TCP gắn tiêu đề chứa cổng nguồn, cổng đích và số thứ tự. Đơn vị dữ liệu lúc này là TCP segment.'],
   [1,2,'IP + TCP','IP thêm địa chỉ','IP đặt segment vào datagram có IP nguồn và IP đích. Router dùng địa chỉ đích để chọn đường ra.'],
   [2,3,'Frame','Ethernet tạo khung','Tầng liên kết thêm tiêu đề có MAC nguồn và đích cùng trường kiểm tra FCS ở cuối. Tầng vật lý truyền các bit dưới dạng tín hiệu.']
  ],
  ask:'Đơn vị dữ liệu của tầng mạng trong ví dụ này là gì?',opts:['Frame Ethernet','TCP segment','IP datagram'],correct:2,why:'IP datagram chứa TCP segment và được đặt trong khung Ethernet trên mỗi liên kết.'
 },
 {
  name:'Phân giải tên miền DNS',slug:'dns',slide:7,q:18,types:'pc server cloud server server',labels:['Máy tính','Resolver','Root','TLD .com','DNS có thẩm quyền'],meta:['Trình duyệt','DNS cục bộ','Gốc','Tên miền cấp cao','example.com'],
  intro:'Theo dõi cách bộ phân giải DNS tìm IP của www.example.com khi chưa có bản ghi trong bộ nhớ đệm.',
  steps:[
   [0,1,'A?','Trình duyệt cần một địa chỉ IPv4','Máy tính yêu cầu resolver tìm bản ghi A cho www.example.com. Resolver sẽ thay máy tính thực hiện các truy vấn tiếp theo.'],
   [1,2,'Root','Hỏi máy chủ gốc','Resolver hỏi một máy chủ gốc và nhận chỉ dẫn tới các máy chủ quản lý miền .com.'],
   [1,3,'.com','Tìm máy chủ quản lý example.com','Resolver hỏi máy chủ TLD .com. Nó nhận thông tin để liên hệ máy chủ DNS có thẩm quyền với example.com.'],
   [1,4,'A?','Lấy bản ghi của máy chủ web','Máy chủ có thẩm quyền trả bản ghi A cho www.example.com. Trong ví dụ này, địa chỉ trả về là 203.0.113.8.'],
   [1,0,'Bản ghi A','Trả lời và lưu đệm','Resolver gửi kết quả về máy tính và có thể dùng lại bản ghi khi TTL còn hiệu lực. Lần hỏi tiếp theo có thể ngắn hơn.']
  ],
  ask:'Bộ phận nào thực hiện các truy vấn lặp tới Root, TLD và máy chủ có thẩm quyền trong ví dụ?',
  opts:['Resolver','Trình duyệt','Switch ở mạng LAN'],correct:0,why:'Máy tính yêu cầu resolver tìm kết quả. Resolver lần lượt hỏi các máy chủ trong hệ thống phân cấp DNS.'
 },
 {
  name:'HTTP và bộ nhớ đệm',slug:'http',slide:4,q:9,types:'pc stack server',labels:['Trình duyệt','Proxy cache','Máy chủ web'],meta:['HTTP/1.1','Bản sao','Bản gốc'],
  intro:'So sánh lần tải đầu tiên, lần dùng bản sao còn hạn và lần kiểm tra lại tài nguyên trên máy chủ.',
  steps:[
   [0,1,'GET','Trình duyệt yêu cầu một ảnh','Trình duyệt gửi GET /logo.png qua proxy. Bộ đệm chưa có bản sao phù hợp nên phải hỏi máy chủ gốc.'],
   [1,2,'GET','Proxy chuyển yêu cầu','Máy chủ tìm ảnh và trả về 200 OK, dữ liệu ảnh cùng thông tin cho phép lưu đệm và mã phiên bản ETag.'],
   [1,0,'200 OK','Proxy phục vụ bản sao','Proxy lưu ảnh rồi trả cho trình duyệt. Một yêu cầu tương tự khi bản sao còn hạn có thể được trả lời ngay tại proxy.'],
   [1,2,'ETag','Bản sao hết hạn','Proxy gửi GET có điều kiện với If-None-Match và ETag trước đó. Máy chủ so sánh với phiên bản hiện tại.'],
   [2,1,'304','Ảnh vẫn giữ nguyên','Máy chủ trả 304 Not Modified, không gửi lại ảnh. Proxy cập nhật thông tin hiệu lực và dùng bản sao đã lưu để phục vụ trình duyệt.']
  ],
  ask:'Mã phản hồi nào cho phép dùng lại bản sao sau khi kiểm tra với máy chủ?',opts:['404','304','301'],correct:1,why:'304 Not Modified báo rằng bản sao vẫn hợp lệ. 404 là không tìm thấy, 301 là chuyển hướng vĩnh viễn.'
 },
 {
  name:'Đường đi của email',slug:'email',slide:6,q:16,types:'pc server server pc',labels:['Người gửi','Máy chủ gửi','Máy chủ nhận','Người nhận'],meta:['An','Thư đi','Hộp thư','Bình'],
  intro:'Phân biệt giao thức dùng để gửi thư, chuyển thư giữa máy chủ và đọc thư trong hộp thư.',
  steps:[
   [0,1,'SMTP','An gửi thư','Ứng dụng thư của An nộp thư cho máy chủ gửi bằng SMTP. Máy chủ xác định tên miền của người nhận từ địa chỉ thư.'],
   [1,2,'SMTP','Hai máy chủ chuyển thư','Máy chủ gửi tra bản ghi MX của miền đích, kết nối tới máy chủ nhận rồi dùng SMTP để chuyển thư.'],
   [2,2,'Mailbox','Thư nằm trong hộp thư','Máy chủ nhận lưu thư vào hộp thư của Bình. Bình có thể đang ngoại tuyến tại thời điểm này.'],
   [3,2,'IMAP','Bình mở ứng dụng thư','Ứng dụng của Bình đồng bộ hộp thư qua IMAP. Nếu dùng webmail, trình duyệt giao tiếp với dịch vụ web qua HTTPS.']
  ],
  ask:'Giao thức nào chuyển thư giữa hai máy chủ thư?',opts:['IMAP','POP3','SMTP'],correct:2,why:'SMTP dùng để gửi và chuyển thư. IMAP và POP3 cho phép ứng dụng truy cập thư đã nhận.'
 },
 {
  name:'Bắt tay TCP ba bước',slug:'tcp',slide:5,q:16,types:'pc server',labels:['Máy khách','Máy chủ'],meta:['Cổng 51000','Cổng 443'],
  intro:'Theo dõi các cờ SYN, ACK và số thứ tự hai bên chọn khi mở kết nối TCP.',
  steps:[
   [0,1,'SYN · Seq 100','Máy khách xin kết nối','Máy khách chọn số thứ tự khởi đầu 100 và gửi SYN. Cờ SYN chiếm một vị trí trong không gian số thứ tự.'],
   [1,0,'SYN + ACK · 101','Máy chủ xác nhận','Máy chủ chọn Seq = 500, gửi SYN cùng ACK = 101 để xác nhận SYN của máy khách.'],
   [0,1,'ACK · 501','Máy khách xác nhận lại','Máy khách gửi Seq = 101 và ACK = 501. Khi máy chủ nhận ACK hợp lệ, kết nối đã được thiết lập ở cả hai đầu.']
  ],
  ask:'Nếu máy chủ chọn Seq = 900 và gói SYN không có dữ liệu, ACK của máy khách là bao nhiêu?',
  opts:['901','900','902'],correct:0,why:'SYN tiêu thụ một số thứ tự, do đó máy khách chờ byte 901.'
 },
 {
  name:'Số thứ tự và ACK',slug:'ack',slide:5,q:15,types:'pc server',labels:['Bên gửi','Bên nhận'],meta:['Seq bắt đầu từ 100','ACK tích lũy'],
  intro:'Đổi độ dài dữ liệu và thử dự đoán ACK khi một đoạn TCP bị mất giữa đường.',
  control:['Dữ liệu mỗi đoạn',[50,100,200,500],'byte',100],
  steps:v=>[
   [0,1,'Seq = 100','Gửi đoạn đầu tiên','Đoạn TCP mang '+v+' byte từ số 100 đến '+(99+v)+'. Bên nhận đã nhận đủ mọi byte trước đó.'],
   [1,0,'ACK = '+(100+v),'Xác nhận byte tiếp theo','Bên nhận trả ACK = 100 + '+v+' = '+(100+v)+'. Đây là byte đầu tiên còn thiếu.'],
   [0,1,'Mất đoạn','Đoạn thứ hai bị mất','Đoạn có Seq = '+(100+v)+' bị mất. Đoạn thứ ba với Seq = '+(100+2*v)+' vẫn đến và được lưu tạm.', 'lost'],
   [1,0,'ACK = '+(100+v),'ACK vẫn giữ nguyên','Bên nhận lặp lại ACK = '+(100+v)+' vì vẫn thiếu đoạn thứ hai. ACK tích lũy chỉ xác nhận dải dữ liệu liên tục.'],
   [0,1,'Seq = '+(100+v),'Gửi lại dữ liệu còn thiếu','Khi hết thời gian chờ, bên gửi truyền lại đoạn thứ hai. Bên nhận ghép được cả ba đoạn liên tục.'],
   [1,0,'ACK = '+(100+3*v),'Xác nhận cả ba đoạn','ACK mới bằng 100 + 3 × '+v+' = '+(100+3*v)+'. Đoạn thứ ba đã được lưu nên không cần gửi lại.']
  ],
  ask:'Đã nhận liên tục qua byte 535 và chưa có byte 536. ACK tiếp theo là bao nhiêu?',opts:['535','536','537'],correct:1,why:'ACK là số thứ tự byte tiếp theo bên nhận đang chờ.'
 },
 {
  name:'Cửa sổ trượt GBN và SR',slug:'cua-so',slide:4,q:12,types:'pc stack server',labels:['Bên gửi','Đường truyền','Bên nhận'],meta:['Cửa sổ 4 gói','Mất gói số 2','Nhận 1, 3, 4'],
  intro:'Cùng mất gói số 2, Go-Back-N và Selective Repeat sẽ truyền lại những gói nào?',
  steps:[
   [0,1,'1 · 2 · 3 · 4','Phát bốn gói liên tiếp','Cửa sổ cho phép bốn gói chưa được xác nhận. Bên gửi truyền các gói 1, 2, 3, 4 mà không phải chờ từng ACK.'],
   [1,2,'Mất gói 2','Gói số 2 không đến đích','Bên nhận nhận được gói 1 rồi đến 3 và 4. Cách xử lý hai gói đến sai thứ tự phụ thuộc giao thức.', 'lost'],
   [0,2,'GBN · 2, 3, 4','Go-Back-N truyền lại từ gói 2','Bên nhận GBN bỏ các gói đến sai thứ tự. Khi hết hạn chờ gói 2, bên gửi truyền lại các gói chưa được xác nhận là 2, 3, 4.'],
   [0,2,'SR · 2','Selective Repeat chỉ truyền lại gói 2','Xét lại cùng sự cố với SR. Bên nhận lưu và xác nhận riêng gói 3, 4. Khi gói 2 đến, cả ba gói được chuyển lên trên theo thứ tự.']
  ],
  ask:'Giao thức nào cần bộ đệm cho các gói đúng nhưng đến sai thứ tự trong ví dụ?',opts:['Stop-and-Wait','Go-Back-N','Selective Repeat'],correct:2,why:'SR lưu các gói trong cửa sổ để tránh phải truyền lại chúng khi khoảng trống được lấp đầy.'
 },
 {
  name:'Chia mạng con IPv4',slug:'subnet',slide:4,q:9,types:'subnet',intro:'Chọn độ dài tiền tố để tìm mạng chứa địa chỉ 192.168.1.77 và số máy có thể cấp IP.',
  control:['Độ dài tiền tố',[24,25,26,27,28,29,30],'bit',26],
  steps:p=>{
    const block=2**(32-p),base=Math.floor(77/block)*block;
    return [
     [0,0,'/'+p,'Xác định phần host','IPv4 có 32 bit. Với /'+p+', còn '+(32-p)+' bit host. Mỗi mạng con chứa 2^'+(32-p)+' = '+block+' địa chỉ.'],
     [0,0,'AND','Tìm địa chỉ mạng','Mặt nạ là 255.255.255.'+(256-block)+'. Octet cuối của địa chỉ mạng bằng 77 AND '+(256-block)+' = '+base+'. Mạng cần tìm là 192.168.1.'+base+'/'+p+'.'],
     [0,0,'Broadcast','Xác định địa chỉ quảng bá','Địa chỉ cuối khối là 192.168.1.'+(base+block-1)+'. Có thể tính bằng cách cộng '+(block-1)+' vào địa chỉ mạng.'],
     [0,0,'Host','Đếm địa chỉ cấp được','Loại địa chỉ mạng và quảng bá. Có '+(block-2)+' địa chỉ cấp cho máy, từ 192.168.1.'+(base+1)+' đến 192.168.1.'+(base+block-2)+'.']
    ];
  },
  ask:'Một mạng /27 thông thường có bao nhiêu địa chỉ cấp được cho máy?',opts:['32','30','62'],correct:1,why:'Còn 5 bit host nên có 32 địa chỉ. Trừ địa chỉ mạng và địa chỉ quảng bá còn 30.'
 },
 {
  name:'Cấp phát IP bằng DHCP',slug:'dhcp',slide:5,q:11,types:'pc server',labels:['Máy trạm','Máy chủ DHCP'],meta:['Chưa có IP khi bắt đầu','192.168.1.1'],
  intro:'Theo dõi bốn bản tin DORA khi một máy trạm mới tham gia mạng LAN.',
  steps:[
   [0,1,'Discover','Máy trạm tìm máy chủ','Máy trạm chưa có IP nên gửi quảng bá DHCP Discover từ UDP 68 đến UDP 67. Hình minh họa một máy chủ trong cùng LAN.'],
   [1,0,'Offer','Máy chủ đề xuất địa chỉ','Máy chủ gửi DHCP Offer với địa chỉ đề xuất 192.168.1.25, mặt nạ mạng và thời hạn thuê.'],
   [0,1,'Request','Máy trạm chọn đề xuất','Máy trạm quảng bá DHCP Request nêu máy chủ đã chọn và địa chỉ mong muốn. Các máy chủ khác có thể thu hồi đề xuất của mình.'],
   [1,0,'ACK','Máy chủ xác nhận cấp phát','DHCP ACK xác nhận thời hạn thuê. Máy trạm kiểm tra địa chỉ rồi dùng 192.168.1.25 cùng các tham số mạng đã nhận.']
  ],
  ask:'Trong lần cấp phát ban đầu, bản tin nào đi ngay sau Offer?',opts:['Request','Discover','ACK'],correct:0,why:'DORA là Discover → Offer → Request → ACK.'
 },
 {
  name:'Phân mảnh IPv4',slug:'mtu',slide:6,q:13,types:'fragments',intro:'Đổi MTU để xem cách router chia gói IPv4 dài 4.000 byte, có tiêu đề 20 byte và cờ DF bằng 0.',
  control:['MTU đường ra',[1000,1200,1500,2000],'byte',1500],
  steps:m=>{
    const size=Math.floor((m-20)/8)*8, last=Math.ceil(3980/size)-1;
    return [
     [0,0,'IP','Tách phần dữ liệu','Gói IP dài 4.000 byte, trong đó 20 byte là tiêu đề. Cần chuyển 3.980 byte dữ liệu qua liên kết có MTU '+m+' byte.'],
     [0,0,'MTU','Tính tải tối đa của mảnh chưa cuối','Lấy phần nguyên của ('+m+' − 20) / 8 rồi nhân 8, được '+size+' byte. Mỗi mảnh đều cần tiêu đề riêng.'],
     [0,0,'Offset','Tính vị trí theo đơn vị 8 byte','Mảnh đầu có offset 0. Mảnh thứ hai bắt đầu tại byte '+size+' nên offset là '+(size/8)+'. Các mảnh chưa cuối có MF = 1.'],
     [0,0,'MF = 0','Đánh dấu mảnh cuối','Có '+(last+1)+' mảnh. Mảnh cuối chứa '+(3980-last*size)+' byte dữ liệu, offset '+(last*size/8)+' và MF = 0. Máy đích ghép các mảnh lại.']
    ];
  },
  ask:'Một mảnh bắt đầu tại byte 1.480 của dữ liệu gốc. Trường offset bằng bao nhiêu?',opts:['1.480','1.500','185'],correct:2,why:'Offset tính theo khối 8 byte. Chia 1.480 cho 8 được 185.'
 },
 {
  name:'ARP trong mạng LAN',slug:'arp',slide:5,q:13,types:'pc switch pc pc',labels:['Máy A','Switch','Máy B','Máy C'],meta:['192.168.1.10','Cùng VLAN','192.168.1.20','192.168.1.30'],
  intro:'Máy A biết địa chỉ IP của máy B trong cùng mạng. Làm cách nào để tìm địa chỉ MAC tương ứng?',
  steps:[
   [0,1,'ARP Request','A hỏi cả mạng LAN','Bảng ARP của A chưa có địa chỉ cần tìm. A gửi yêu cầu tìm 192.168.1.20 trong khung có MAC đích FF:FF:FF:FF:FF:FF.'],
   [1,2,'Broadcast','Switch chuyển tiếp quảng bá','Switch phát khung ra các cổng còn lại trong cùng VLAN. B và C cùng nhận được câu hỏi nhưng chỉ B có địa chỉ cần tìm.', 'flood'],
   [2,1,'ARP Reply','B trả lời trực tiếp cho A','B gửi phản hồi chứa địa chỉ MAC của mình. Khung trả lời có MAC đích là MAC của A, đã có trong yêu cầu.'],
   [1,0,'MAC B','A cập nhật bảng ARP','Switch chuyển phản hồi về A. A lưu ánh xạ IP và MAC của B trong bộ nhớ đệm để tạo khung dữ liệu tiếp theo.']
  ],
  ask:'Khung ARP Request thông thường có địa chỉ MAC đích nào?',opts:['MAC của B','FF:FF:FF:FF:FF:FF','MAC của DNS'],correct:1,why:'A chưa biết MAC của B nên cần gửi quảng bá trong LAN.'
 },
 {
  name:'Switch học địa chỉ MAC',slug:'switch',slide:6,q:18,types:'pc switch pc pc',labels:['Máy A','Switch','Máy B','Máy C'],meta:['Cổng 1','Bảng MAC','Cổng 2','Cổng 3'],
  intro:'Quan sát cách switch học địa chỉ nguồn và quyết định cổng ra khi bảng MAC ban đầu trống.',
  steps:[
   [0,1,'A → B','Học MAC nguồn đầu tiên','Switch nhận khung từ A qua cổng 1. Nó lưu MAC A → cổng 1 trong bảng MAC của VLAN.'],
   [1,2,'Flood','Chưa biết cổng của B','Switch gửi khung ra các cổng 2 và 3 cùng VLAN. C bỏ khung vì địa chỉ đích là B.', 'flood'],
   [2,1,'B → A','Học cổng của B','Khi B hồi đáp từ cổng 2, switch ghi MAC B → cổng 2. Địa chỉ MAC đích A đã có trong bảng.'],
   [1,0,'Unicast','Chỉ gửi về cổng 1','Switch chuyển khung trả lời qua cổng 1. Những khung từ A tới B tiếp theo cũng chỉ cần đi ra cổng 2 khi mục tương ứng còn hiệu lực.']
  ],
  ask:'Switch vừa nhận khung từ B tới A qua cổng 2. Switch học cặp thông tin nào?',opts:['MAC B và cổng 2','MAC A và cổng 2','IP B và cổng 1'],correct:0,why:'Địa chỉ nguồn cho biết thiết bị phát nằm ở phía cổng vừa nhận khung.'
 },
 {
  name:'Kiểm tra lỗi bằng CRC',slug:'crc',slide:3,q:5,types:'crc',intro:'Thử lật một bit khi truyền và theo dõi cách bên nhận phát hiện lỗi với đa thức sinh G = 1001.',
  control:['Lỗi đường truyền',['Không lỗi','Lật bit cuối'],'','Lật bit cuối'],
  steps:v=>[
   [0,0,'D','Chuẩn bị chuỗi dữ liệu','Dữ liệu D = 1101. Chuỗi sinh G = 1001 dài 4 bit nên có bậc 3. Cần dành 3 bit cho phần dư.'],
   [0,0,'XOR','Chia bằng phép XOR','Nối ba bit 0 vào D rồi chia 1101000 cho 1001 theo modulo 2. Mỗi lần trừ dùng phép XOR, không có nhớ.'],
   [0,0,'R','Ghép phần dư vào dữ liệu','Phần dư 100 thay cho ba bit 0 đã nối. Chuỗi mã được gửi đi là 1101100.'],
   [0,0,'CRC','Kiểm tra tại bên nhận',v==='Không lỗi'?'Chuỗi 1101100 chia cho 1001 dư 000. Bên nhận không phát hiện lỗi. CRC vẫn có thể bỏ sót một số mẫu lỗi nhiều bit.':'Bit cuối đổi từ 0 sang 1. Bên nhận chia 1101101 cho 1001, được dư 001 và phát hiện lỗi.']
  ],
  ask:'Nếu G dài 5 bit, phần dư CRC được ghi bằng bao nhiêu bit?',opts:['3','5','4'],correct:2,why:'Bậc của đa thức sinh bằng độ dài chuỗi G trừ 1 khi bit đầu là 1.'
 }
];
