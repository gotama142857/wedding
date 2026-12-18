/**
 * ============================================================
 *  CẤU HÌNH THIỆP CƯỚI — chỉ cần sửa file này để tạo thiệp mới
 * ============================================================
 *  Ảnh: đặt vào assets/images/, đặt tên ngắn trong bảng IMG bên dưới
 *  rồi dùng lại ở mọi chỗ (ảnh bìa, ảnh nền, album).
 *  Một ảnh có thể ghi dạng chuỗi "đường/dẫn.jpg" hoặc dạng đối tượng:
 *    { src: "ảnh máy tính", mobile: "ảnh điện thoại", pos: "50% 30%" }
 *    pos = điểm lấy nét khi ảnh bị cắt (ngang% dọc%), mặc định "50% 50%".
 */
const IMG = {
  hoNui1: "assets/images/1797570797467_1485995031599567667_3284640264240947257_7a1416d63d7b8f389106bdb113b07d58.jpg", // dọc
  hoNui2: "assets/images/1797570797476_1485995031599567667_3284640264240947257_a70f09f5bd35d717158a77fdc2ccaa67.jpg", // dọc
  hoNui3: "assets/images/1797570797484_1485995031599567667_3284640264240947257_ef68837a4781725238b1e63112c718af.jpg", // ngang
  bien1: "assets/images/1797570797533_1485995031599567667_3284640264240947257_0586cb4b76066dd6a8102ddbc72df6d6.jpg",  // dọc
};

window.WEDDING = {
  meta: {
    title: "Minh Anh & Thu Hà — Thiệp mời cưới",
    description: "Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi.",
  },

  /* ----------------------------------------------------------
   *  HAI HỌ
   *  Mỗi khách nhận link của nhà mời mình:
   *    ...?to=Anh%20Nam&nha=trai   → thiệp nhà trai (Lễ Thành Hôn + tiệc nhà trai)
   *    ...?to=Chi%20Mai&nha=gai    → thiệp nhà gái (Lễ Vu Quy + tiệc nhà gái)
   *    không có &nha=              → hiện tất cả sự kiện của hai họ
   * ---------------------------------------------------------- */
  groom: {
    name: "Minh Anh",
    fullName: "Nguyễn Minh Anh",
    rank: "Trưởng nam",            // Trưởng nam / Thứ nam / Út nam… (để trống nếu không dùng)
    photo: "",
    bio: "Kỹ sư phần mềm, mê cà phê sáng và những chuyến đi xa.",
  },

  bride: {
    name: "Thu Hà",
    fullName: "Lê Thu Hà",
    rank: "Thứ nữ",
    photo: "",
    bio: "Kiến trúc sư, yêu hoa, sách và những buổi chiều yên ả.",
  },

  families: {
    trai: {
      label: "Nhà trai",
      ceremony: "Lễ Thành Hôn",     // tên lễ dùng trong lời mời của nhà trai
      father: "Ông Nguyễn Văn Hùng",
      mother: "Bà Trần Thị Lan",
      address: "45 Nguyễn Đình Chiểu, Quận 3, TP. HCM",
    },
    gai: {
      label: "Nhà gái",
      ceremony: "Lễ Vu Quy",
      father: "Ông Lê Quang Minh",
      mother: "Bà Phạm Thị Hoa",
      address: "12 Võ Văn Ngân, TP. Thủ Đức, TP. HCM",
    },
  },

  // Ngày giờ hiển thị khi link không có &nha= (đếm ngược, trang bìa).
  // Khi có &nha=, thiệp tự dùng sự kiện có main: true của nhà đó.
  weddingDate: "2027-03-20T11:00:00+07:00",
  weddingLunar: "Tức ngày 13 tháng 02 năm Đinh Mùi",

  // Ngày âm lịch (lunar) bên dưới là ví dụ — hãy đối chiếu lại với lịch âm trước khi gửi thiệp.

  // Ảnh bìa: máy tính dùng ảnh ngang, điện thoại dùng ảnh dọc. Để "" → trang bìa dạng chữ trên nền giấy.
  coverPhoto: { src: IMG.hoNui3, mobile: IMG.bien1, pos: "50% 35%" },

  // Ảnh nền cho từng khối. Để "" để dùng nền màu như cũ.
  backgrounds: {
    opening: IMG.bien1,                                          // màn mở thiệp (làm mờ)
    quote: { src: IMG.hoNui3, mobile: IMG.hoNui2, pos: "50% 45%" }, // dải trích dẫn
    countdown: { src: IMG.bien1, pos: "50% 60%" },               // đếm ngược (phủ đỏ)
    footer: { src: IMG.hoNui1, pos: "50% 40%" },                 // chân trang (phủ đỏ sẫm)
  },

  quote: "Yêu nhau không phải là nhìn nhau, mà là cùng nhau nhìn về một hướng.",

  // host: "trai" | "gai" | "chung" (sự kiện chung hiện cho khách của cả hai nhà)
  // main: true → sự kiện chính của nhà đó (dùng cho ngày trên thiệp & đếm ngược)
  events: [
    {
      host: "gai",
      title: "Tiệc Cưới Nhà Gái",
      start: "2027-03-19T17:00:00+07:00",
      lunar: "Tức ngày 12 tháng 02 năm Đinh Mùi",
      end: "2027-03-19T20:00:00+07:00",
      venue: "Nhà hàng Hương Sen",
      address: "88 Kha Vạn Cân, TP. Thủ Đức, TP. HCM",
      mapUrl: "https://maps.google.com/?q=Kha+Van+Can+Thu+Duc",
    },
    {
      host: "gai",
      main: true,
      title: "Lễ Vu Quy",
      start: "2027-03-20T08:00:00+07:00",
      lunar: "Tức ngày 13 tháng 02 năm Đinh Mùi",
      end: "2027-03-20T10:00:00+07:00",
      venue: "Tư gia nhà gái",
      address: "12 Võ Văn Ngân, TP. Thủ Đức, TP. HCM",
      mapUrl: "https://maps.google.com/?q=Vo+Van+Ngan+Thu+Duc",
    },
    {
      host: "trai",
      main: true,
      title: "Lễ Thành Hôn",
      start: "2027-03-20T11:00:00+07:00",
      lunar: "Tức ngày 13 tháng 02 năm Đinh Mùi",
      end: "2027-03-20T13:00:00+07:00",
      venue: "Tư gia nhà trai",
      address: "45 Nguyễn Đình Chiểu, Quận 3, TP. HCM",
      mapUrl: "https://maps.google.com/?q=Nguyen+Dinh+Chieu+Quan+3",
    },
    {
      host: "trai",
      title: "Tiệc Cưới Nhà Trai",
      start: "2027-03-20T18:00:00+07:00",
      lunar: "Tức ngày 13 tháng 02 năm Đinh Mùi",
      end: "2027-03-20T21:00:00+07:00",
      venue: "White Palace — Sảnh Diamond",
      address: "194 Hoàng Văn Thụ, Phú Nhuận, TP. HCM",
      mapUrl: "https://maps.google.com/?q=White+Palace+Hoang+Van+Thu",
    },
  ],

  // Album theo concept. Concept chưa có ảnh sẽ tự ẩn; không còn concept nào → ẩn cả phần Album.
  gallery: [
    { name: "Studio Cổ Điển", type: "Studio", note: "", photos: [] },
    { name: "Studio Hiện Đại", type: "Studio", note: "", photos: [] },
    {
      name: "Hồ Trên Núi", type: "Ngoại cảnh",
      note: "Một buổi chiều lộng gió bên hồ, giữa núi rừng xanh thẳm.",
      photos: [IMG.hoNui3, IMG.hoNui1, IMG.hoNui2],
    },
    {
      name: "Hoàng Hôn Biển", type: "Ngoại cảnh",
      note: "Khoảnh khắc mặt trời lặn, gió biển và tà voan bay.",
      photos: [IMG.bien1],
    },
  ],

  rsvp: {
    enabled: true,
    deadline: "10/03/2027",
    // Dán URL Web App của Google Apps Script (dạng https://script.google.com/macros/s/…/exec)
    // — xem hướng dẫn trong README.md. Để trống: chế độ demo, chỉ lưu tạm trong trình duyệt.
    endpoint: "",
  },

  gifts: {
    enabled: true,
    accounts: [
      { owner: "Nguyễn Minh Anh", bank: "Vietcombank", number: "0123456789", qr: "" },
      { owner: "Lê Thu Hà", bank: "Techcombank", number: "9876543210", qr: "" },
    ],
  },

  // Pháo hoa khi khách bấm mở thiệp. Tiếng nổ được tạo ngay trong trình duyệt
  // (Web Audio), không dùng file âm thanh nên không lo bản quyền.
  // Ảnh động sau khi mở thiệp: ảnh hai người chuyển động nhẹ, giọng đọc lời mời
  // (giọng tiếng Việt có sẵn trên máy khách; máy không có thì chỉ hiện chữ).
  greeting: {
    enabled: true,
    photo: "assets/images/couple.jpg",
    pos: "50% 30%",   // điểm lấy nét khi ảnh bị cắt
    voice: true,      // false = chỉ hiện chữ, không đọc
    rate: 0.92,       // tốc độ đọc giọng máy (1 = bình thường)
    // File ghi âm lời mời (vd. hai bạn tự đọc), đặt vào assets/voice/ rồi ghi đường dẫn.
    // Có file thì phát file thay cho giọng máy, nghe được cả khi iPhone để im lặng.
    audio: "",        // vd. "assets/voice/loi-moi.m4a"
    cues: [],         // giây bắt đầu của từng dòng chữ, vd. [0, 1.8, 3.4, 5.6]; để trống = chia đều
  },

  fireworks: {
    enabled: true,
    sound: true,      // false = chỉ có hình, không có tiếng
    volume: 0.4,      // 0 → 1
  },

  // Nhạc nền: chép file .mp3 vào assets/music/ rồi khai báo bên dưới.
  // Trình duyệt không cho tự phát nhạc khi khách chưa bấm gì, nên nhạc
  // bắt đầu ngay khi khách bấm "Mở thiệp".
  music: {
    enabled: true,
    autoplay: true,   // phát khi khách bấm "Mở thiệp"
    shuffle: false,   // true = trộn ngẫu nhiên thứ tự bài
    volume: 0.6,      // 0 → 1
    playlist: [
      // "Canon in D Major" — Kevin MacLeod (incompetech.com), giấy phép CC BY 3.0
      // Nguồn: https://commons.wikimedia.org/wiki/File:Canon_in_D_Major_(ISRC_USUAN1100301).mp3
      { title: "Canon in D — Kevin MacLeod", src: "assets/music/canon-in-d.mp3" },
      // Thêm bài: { title: "Tên bài", src: "assets/music/ten-file.mp3" },
    ],
  },
};
