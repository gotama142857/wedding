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
  coXa:           "assets/images/official/03FF819A-DF67-4106-9561-44B5812CE518_1_105_c.jpeg", // dọc   — đồng cỏ, hai người nhỏ giữa khung
  studioHoaGiay:  "assets/images/official/hh-studio-khoac-tay.jpg", // dọc   — studio trắng, cô dâu khoác tay (HIEN HO/60X90 (2))
  bienGioHoa:     "assets/images/official/11798D63-B715-4E05-BE87-8B59E2BC34A6_1_105_c.jpeg", // dọc   — biển hoàng hôn, cô dâu giơ hoa
  coDau:          "assets/images/official/2260ED9C-35F4-4C7C-A0D2-B7D98AB788B4_1_105_c.jpeg", // dọc   — chân dung cô dâu (studio trắng)
  phongDenChum:   "assets/images/official/27DF8FDE-4D9F-4DDB-9C55-6F7FFB6C359A_1_105_c.jpeg", // dọc   — phòng đèn chùm, nắng hồng
  hoMayDen:       "assets/images/official/36148EE2-42D5-475A-BD36-C745D8D650F0_1_105_c.jpeg", // ngang — hồ núi, trời mây, đứng ôm
  studioDung:     "assets/images/official/3BD1AFF8-1464-4C5E-B453-AE2B6EB0068B_1_105_c.jpeg", // dọc   — studio trắng, đứng cạnh nhau
  bienNgamSong:   "assets/images/official/5AE5212C-9F46-4A2B-AD42-4B372DD88FF2_1_105_c.jpeg", // ngang — biển hoàng hôn, nhìn hai phía
  hoTroiXanh:     "assets/images/official/5ECC6362-635B-4237-9AD6-D3C0D41EA065_1_105_c.jpeg", // ngang — hồ núi, nửa trên là trời xanh mây
  bienDiDao:      "assets/images/official/6914EB66-E6EC-41DE-A509-DA34FBAE63AE_1_105_c.jpeg", // ngang — biển, dắt tay đi dạo
  phongHong:      "assets/images/official/hh-phong-vang.jpg", // dọc   — phòng tường vàng, chú rể vest trắng bên trái (HIEN HO/15X21 (1))
  bienBeNhau:     "assets/images/official/6E78FB57-34BD-4EB4-837B-E73BEA66C5B5_1_105_c.jpeg", // dọc   — biển, bế nhau cận cảnh
  coDatTay:       "assets/images/official/cover-dong-co.jpg", // ngang — đồng cỏ, dắt tay
  hoVoanBay:      "assets/images/official/96CAE559-7C82-42A7-8F9B-343C912BBFD5_1_105_c.jpeg", // dọc   — hồ núi, voan bay, nhiều trời
  coDiDao:        "assets/images/official/990E93C3-D1B5-4340-9FF1-97028A3D2E9C_1_105_c.jpeg", // ngang — đồng cỏ, đi dạo, rừng phía sau
  studioDung2:    "assets/images/official/hh-studio-dung.jpg", // dọc   — studio trắng, đứng cạnh nhau
  phongVom:       "assets/images/official/AF9561ED-F65A-4851-976B-2AE3D2B306D4_1_105_c.jpeg", // dọc   — phòng vòm cột, nắm tay
  phongDenChum2:  "assets/images/official/BAD773EE-F059-4FE1-98B1-CA90AF2AB906_1_105_c.jpeg", // dọc   — phòng đèn chùm, đứng cạnh nhau
  hoOmNhau:       "assets/images/official/C569BC98-F9A0-4B25-ABB3-B4A7539DF420_1_105_c.jpeg", // dọc   — hồ núi, ôm nhau trên tảng đá
  studioHon:      "assets/images/official/CCF586FD-00C2-475C-94ED-92438922EC90_1_105_c.jpeg", // dọc   — studio trắng, hôn trán
  phongHon:       "assets/images/official/CED1660A-BCA1-4A61-A77D-95108C44E44C_1_105_c.jpeg", // dọc   — phòng đèn chùm, hôn nhau
  studioHoaGiay2: "assets/images/official/CFD98BFB-64E5-4464-8A84-911FBCF64424_1_105_c.jpeg", // dọc   — studio trắng, hoa giấy
  bienVoanBay:    "assets/images/official/hh-bien-voan-bay.jpg", // dọc   — biển, bế nhau, voan bay, nhiều trời
  bienHoangHon:   "assets/images/official/EA898F53-68CD-48BA-A3C4-6EA6D1896CF0_1_105_c.jpeg", // ngang — biển hoàng hôn, ngước nhìn trời
  bienGioHoa2:    "assets/images/official/hh-bien-gio-hoa.jpg", // dọc   — biển, giơ hoa
  studioNgoi:     "assets/images/official/hh-studio-ngoi.jpg", // dọc   — studio trắng, chú rể đứng sau cô dâu ngồi
  bienDatTay:     "assets/images/official/ED43C63E-1150-4334-B3E3-F3EF7FFA803F_1_105_c.jpeg", // ngang — biển, dắt tay, cả hai cười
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
    // Ảnh chân dung: "đường/dẫn.jpg" hoặc { src, pos, zoom }: pos = điểm lấy nét, zoom = phóng to quanh điểm đó
    // (dùng để cắt riêng một người từ ảnh chụp đôi).
    photo: { src: IMG.studioNgoi, pos: "41% 5%", zoom: 2.35 }, // cắt chú rể từ ảnh đôi
    bio: "Kỹ sư phần mềm",
  },

  bride: {
    name: "Hồ Hiền",
    fullName: "Hồ Thị Hiền",
    rank: "Út nữ",
    photo: { src: IMG.coDau, pos: "50% 30%", zoom: 2.3 },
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
  coverPhoto: { src: IMG.coDatTay, mobile: "assets/images/official/cover-dong-co-m.jpg", pos: "50% 62%" },

  // Ảnh nền cho từng khối. Để "" để dùng nền màu như cũ.
  backgrounds: {
    opening: IMG.bienDatTay,                                          // màn mở thiệp (làm mờ)
    quote: { src: IMG.hoMayDen, mobile: IMG.hoVoanBay, pos: "50% 50%" }, // dải trích dẫn
    footer: { src: IMG.coDiDao, pos: "50% 55%" },                   // chân trang (phủ đỏ sẫm)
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
    IMG.bienDatTay, IMG.studioHoaGiay, IMG.hoTroiXanh, IMG.phongDenChum, IMG.bienBeNhau, IMG.coDatTay,
    IMG.studioHon, IMG.bienGioHoa, IMG.phongVom, IMG.hoMayDen, IMG.bienVoanBay, IMG.studioNgoi,
    IMG.coDiDao, IMG.phongHon, IMG.bienNgamSong, IMG.hoOmNhau, IMG.studioDung2, IMG.bienHoangHon,
    IMG.phongHong, IMG.bienGioHoa2,
  ],

  rsvp: {
    enabled: true,
    deadline: "10/03/2027",
    // Dán URL Web App của Google Apps Script (dạng https://script.google.com/macros/s/…/exec)
    // — xem hướng dẫn trong README.md. Để trống: chế độ demo, chỉ lưu tạm trong trình duyệt.
    endpoint: "https://script.google.com/macros/s/AKfycbwcw6MOBxUIzTZCcL6qfTMwlyqmLxJmVx9JtB-vkUjrr_z2NfEr-hnNYJcaEUquWaeZwg/exec",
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
    photo: IMG.studioHoaGiay,
    pos: "50% 22%",   // điểm lấy nét khi ảnh bị cắt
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
