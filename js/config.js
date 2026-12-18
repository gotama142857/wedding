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
  // Ảnh chính thức (assets/images/official/). Ngang 1086×724, dọc 724×1086.
  bienNamTay:   "assets/images/official/1827E72A-DCA6-40FD-B622-2638D714C1D1_1_105_c.jpeg", // dọc  — biển, dắt tay, mây hồng
  hoToanCanh:   "assets/images/official/3EB3B220-743E-4F51-A17B-BDD9BA80FE09_1_105_c.jpeg", // ngang — hồ núi toàn cảnh, nhiều trời
  bienDiDao:    "assets/images/official/4280ACE1-7A17-437E-A7EF-D8D21DF61927_1_105_c.jpeg", // ngang — biển, dắt tay đi dạo
  coNamTay:     "assets/images/official/7E05F1F9-6C45-4F17-858D-565C9173D3C2_1_105_c.jpeg", // dọc  — bãi cỏ, áo vest trắng
  bienNgamSong: "assets/images/official/813FDD0C-076A-4273-8252-7E6969AAF9CE_1_105_c.jpeg", // ngang — biển hoàng hôn
  hoDung:       "assets/images/official/ABC7612B-BDCF-4C65-9221-BCD1D8FE96F1_1_105_c.jpeg", // dọc  — hồ núi, đứng cạnh nhau
  hoVoanBay:    "assets/images/official/B0989F77-F4A7-44D6-9B10-749487CC0673_1_105_c.jpeg", // ngang — hồ núi, voan bay
  trongNha:     "assets/images/official/B19D5463-68EE-4106-B51E-F7980BB7FC6A_1_105_c.jpeg", // dọc  — phòng trắng, đèn chùm
  bienHoangHon: "assets/images/official/D010F13B-A417-42FB-933F-2E7352D1EA37_1_105_c.jpeg", // dọc  — hoàng hôn rực, voan bay
  hoOmNhau:     "assets/images/official/D558CC72-AF72-4760-B98D-4228F3A25E9D_1_105_c.jpeg", // ngang — hồ núi, ôm nhau
  bienHonTay:   "assets/images/official/F5E828E7-9AF8-4279-8CA7-C28DD9510DB0_1_105_c.jpeg", // dọc  — chú rể hôn tay cô dâu
  bienCuoi:     "assets/images/official/F942BFD7-49DD-4371-B7E8-1E6902E2B105_1_105_c.jpeg", // ngang — biển, cả hai cười
  troiXanh:     "assets/images/official/FA8C1713-CF1A-4B54-BB56-11E0891E39A1_1_105_c.jpeg", // dọc  — trời xanh mây trắng
};

window.WEDDING = {
  meta: {
    title: "Tuấn Vũ & Hồ Hiền — Thiệp mời cưới",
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
    name: "Tuấn Vũ",
    fullName: "Cao Tuấn Vũ",
    rank: "Út nam",            // Trưởng nam / Thứ nam / Út nam… (để trống nếu không dùng)
    photo: "assets/images/1797570797541_1485995031599567667_3284640264240947257_b3ec87e6b8f5ed5c68473413a8a41c51.jpg",
    bio: "Kỹ sư phần mềm",
  },

  bride: {
    name: "Hồ Hiền",
    fullName: "Hồ Thị Hiền",
    rank: "Út nữ",
    photo: "assets/images/1797570797541_1485995031599567667_3284640264240947257_b3ec87e6b8f5ed5c68473413a8a41c51.jpg",
    bio: "Luật sư",
  },

  families: {
    trai: {
      label: "Nhà trai",
      ceremony: "Lễ Thành Hôn",     // tên lễ dùng trong lời mời của nhà trai
      father: "Ông Cao Tiến Dũng",
      mother: "Bà Thái Thị Hương",
      address: "Thôn Huyền Thuỷ, xã Tuyên Phú, tỉnh Quảng Trị",
    },
    gai: {
      label: "Nhà gái",
      ceremony: "Lễ Vu Quy",
      father: "Ông Hồ Bá Thượng",
      mother: "Bà Mai Thị Hồng",
      address: "Thôn Minh Cầm Trang, xã Tân Thành, tỉnh Quảng Trị",
    },
  },

  // Ngày giờ hiển thị khi link không có &nha= (trang bìa).
  // Khi có &nha=, thiệp tự dùng sự kiện có main: true của nhà đó.
  weddingDate: "2027-03-20T11:00:00+07:00",
  weddingLunar: "Tức ngày 13 tháng 02 năm Đinh Mùi",

  // Ngày âm lịch (lunar) bên dưới là ví dụ — hãy đối chiếu lại với lịch âm trước khi gửi thiệp.

  // Ảnh bìa: máy tính dùng ảnh ngang, điện thoại dùng ảnh dọc. Để "" → trang bìa dạng chữ trên nền giấy.
  coverPhoto: { src: IMG.hoToanCanh, mobile: IMG.bienHoangHon, pos: "32% 60%" },

  // Ảnh nền cho từng khối. Để "" để dùng nền màu như cũ.
  backgrounds: {
    opening: IMG.bienDiDao,                                          // màn mở thiệp (làm mờ)
    quote: { src: IMG.hoVoanBay, mobile: IMG.hoDung, pos: "50% 55%" }, // dải trích dẫn
    footer: { src: IMG.hoOmNhau, pos: "50% 55%" },                   // chân trang (phủ đỏ sẫm)
  },

  quote: "Yêu nhau không phải là nhìn nhau, mà là cùng nhau nhìn về một hướng.",

  // host: "trai" | "gai" | "chung" (sự kiện chung hiện cho khách của cả hai nhà)
  // main: true → sự kiện chính của nhà đó (dùng cho ngày trên thiệp)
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

  // Album: tất cả ảnh trên một dải cuộn ngang, theo đúng thứ tự dưới đây.
  // Ảnh dọc, ảnh ngang đều được. Để trống [] → ẩn cả phần Album.
  gallery: [
    IMG.bienCuoi, IMG.hoDung, IMG.bienNamTay, IMG.hoVoanBay, IMG.bienHonTay, IMG.coNamTay,
    IMG.bienNgamSong, IMG.trongNha, IMG.hoToanCanh, IMG.bienHoangHon, IMG.hoOmNhau, IMG.troiXanh, IMG.bienDiDao,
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
      { owner: "Cao Tuấn Vũ", bank: "Vietcombank", number: "0123456789", qr: "" },
      { owner: "Hồ Thị Hiền", bank: "Techcombank", number: "9876543210", qr: "" },
    ],
  },

  // Pháo hoa khi khách bấm mở thiệp. Tiếng nổ được tạo ngay trong trình duyệt
  // (Web Audio), không dùng file âm thanh nên không lo bản quyền.
  // Ảnh động sau khi mở thiệp: ảnh hai người chuyển động nhẹ, giọng đọc lời mời
  // (giọng tiếng Việt có sẵn trên máy khách; máy không có thì chỉ hiện chữ).
  greeting: {
    enabled: true,
    photo: IMG.bienHonTay,
    pos: "50% 30%",   // điểm lấy nét khi ảnh bị cắt
    voice: true,      // false = chỉ hiện chữ, không đọc
    rate: 0.92,       // tốc độ đọc giọng máy (1 = bình thường)
    // Giọng AI (Microsoft) đọc lời mời CÓ TÊN KHÁCH lấy từ ?to= trên link (không có → "Quý khách").
    // Giọng được tạo trên Vercel (api/voice.py) lúc khách mở link, mỗi tên tạo một lần rồi lưu lại.
    // Dịch vụ lỗi hoặc mở thiệp ở máy (không có api) → giọng đọc của máy, vẫn đọc tên.
    namedVoice: true,
    // Hai bạn tự ghi âm (không đọc tên khách) thì đặt file vào assets/voice/ rồi ghi đường dẫn,
    // file này sẽ thay cho giọng AI. cues = giây bắt đầu từng dòng chữ, để trống = chia đều.
    audio: "",        // vd. "assets/voice/loi-moi.m4a"
    cues: [],
    // Video thay cho ảnh (vd. video AI hai bạn mấp máy môi đọc lời mời), đặt vào assets/video/.
    // Nên dùng .mp4 (H.264), dọc 9:16 hoặc 2:3, dưới ~8 MB. Ảnh `photo` vẫn hiện trong lúc video tải.
    video: "",        // vd. "assets/video/loi-moi.mp4"
    videoVoice: false, // true = tiếng trong video là lời mời (video lip-sync); false = video chỉ có hình, giọng lấy từ audio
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
      { title: "Em Đồng Ý", src: "assets/music/emdongy.mp3" },
      // Thêm bài: { title: "Tên bài", src: "assets/music/ten-file.mp3" },
    ],
  },
};
