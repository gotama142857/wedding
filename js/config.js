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
  // Ảnh chính thức (assets/images/zalo/, nén từ official/zalo). Ngang 2000×1334, dọc 1334×2000.
  bienGioHoa:       "assets/images/zalo/bien-gio-hoa.jpg", // dọc   — biển hoàng hôn, cô dâu giơ hoa, nắm tay
  bienNhinNhau:     "assets/images/zalo/bien-nhin-nhau.jpg", // ngang — biển hoàng hôn, đứng nhìn nhau
  bienNgamSong:     "assets/images/zalo/bien-ngam-song.jpg", // ngang — biển hoàng hôn, nhìn hai phía
  bienDatTay:       "assets/images/zalo/bien-dat-tay.jpg", // dọc   — biển, dắt tay, nhiều trời
  bienDiDao:        "assets/images/zalo/bien-di-dao.jpg", // ngang — biển hoàng hôn, dắt tay đi dạo
  bienNamTay:       "assets/images/zalo/bien-nam-tay.jpg", // ngang — biển hoàng hôn, đưa tay nắm
  bienBeNhau:       "assets/images/zalo/bien-be-nhau.jpg", // dọc   — biển, bế nhau
  bienCanMat:       "assets/images/zalo/bien-can-mat.jpg", // dọc   — biển, cận mặt chạm mũi
  hoVoanBay:        "assets/images/zalo/ho-voan-bay.jpg", // dọc   — hồ núi, voan bay, nhiều trời
  hoMayOm:          "assets/images/zalo/ho-may-om.jpg", // ngang — hồ núi, trời mây, ôm nhau
  hoMayDung:        "assets/images/zalo/ho-may-dung.jpg", // ngang — hồ núi, trời mây, đứng cạnh nhau
  hoCoDung:         "assets/images/zalo/ho-co-dung.jpg", // ngang — hồ núi, cỏ xanh, đứng cạnh nhau
  hoTroiXanh:       "assets/images/zalo/ho-troi-xanh.jpg", // ngang — hồ núi, trời xanh mây trắng
  coDiDao:          "assets/images/zalo/co-di-dao.jpg", // dọc   — đồng cỏ, trời xanh, đi dạo
  coDatTayChu:      "assets/images/zalo/co-dat-tay-chu.jpg", // ngang — đồng cỏ, dắt tay (có chữ "every lifetime")
  coHon:            "assets/images/zalo/co-hon.jpg", // dọc   — đồng cỏ, voan bay, hôn nhau
  coDau:            "assets/images/zalo/co-dau.jpg", // dọc   — chân dung cô dâu (studio trắng)
  studioDung:       "assets/images/zalo/studio-dung.jpg", // dọc   — studio trắng, đứng cạnh nhau
  studioChu:        "assets/images/zalo/studio-chu.jpg", // dọc   — studio trắng (có chữ "Breath of love")
  studioCuoi:       "assets/images/zalo/studio-cuoi.jpg", // dọc   — studio trắng, cười
  studioVayTay:     "assets/images/zalo/studio-vay-tay.jpg", // dọc   — studio trắng, vẫy tay chào
  phongVomChu:      "assets/images/zalo/phong-vom-chu.jpg", // dọc   — phòng vòm cột (có chữ "Loving you")
  phongVomHon:      "assets/images/zalo/phong-vom-hon.jpg", // dọc   — phòng vòm cột, hôn nhau
  phongDenChum:     "assets/images/zalo/phong-den-chum.jpg", // dọc   — phòng đèn chùm, cô dâu chỉnh áo
  phongDenChumDung: "assets/images/zalo/phong-den-chum-dung.jpg", // dọc   — phòng đèn chùm, đứng cạnh nhau
  phongCauThang:    "assets/images/zalo/phong-cau-thang.jpg", // dọc   — phòng vòm cầu thang, đứng xa
  phongHon:         "assets/images/zalo/phong-hon.jpg", // dọc   — phòng đèn chùm, hôn nhau
  bienGioHoa2:      "assets/images/zalo/bien-gio-hoa-2.jpg", // dọc   — biển hoàng hôn, cô dâu giơ hoa, cười
  bienVoanBay:      "assets/images/zalo/bien-voan-bay.jpg", // dọc   — biển, bế nhau, voan bay (có chữ)
  coDatTay:         "assets/images/zalo/co-dat-tay.jpg", // ngang — đồng cỏ, dắt tay
  studioNgoi:       "assets/images/zalo/studio-ngoi.jpg", // dọc   — studio trắng, chú rể đứng sau cô dâu ngồi
  phongCuoi:        "assets/images/zalo/phong-cuoi.jpg", // dọc   — phòng tường vàng, cười, chú rể vest trắng
  studioDung2:      "assets/images/zalo/studio-dung-2.jpg", // dọc   — studio trắng, đứng cạnh nhau, cô dâu ôm hoa
  studioTungHoa:    "assets/images/zalo/studio-tung-hoa.jpg", // dọc   — studio trắng, cánh hoa bay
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
    photo: { src: IMG.studioNgoi, pos: "37.5% 3%", zoom: 2.8 }, // cắt chú rể từ ảnh đôi, mặt cùng tầm với ảnh cô dâu
    bio: "Kỹ sư phần mềm",
  },

  bride: {
    name: "Hồ Hiền",
    fullName: "Hồ Thị Hiền",
    rank: "Út nữ",
    photo: { src: IMG.coDau, pos: "50% 24%", zoom: 3.1 },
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
      address: "Thôn Minh Cầm Trang, xã Tuyên Bình, tỉnh Quảng Trị",
    },
  },

  // Ngày giờ hiển thị khi link không có &nha= (trang bìa).
  // Khi có &nha=, thiệp tự dùng sự kiện có main: true của nhà đó.
  weddingDate: "2027-01-03T09:00:00+07:00",
  weddingLunar: "Tức ngày 26 tháng 11 năm Bính Ngọ",

  // Ngày âm lịch (lunar) bên dưới là ví dụ — hãy đối chiếu lại với lịch âm trước khi gửi thiệp.

  // Ảnh bìa: máy tính dùng ảnh ngang, điện thoại dùng ảnh dọc. Để "" → trang bìa dạng chữ trên nền giấy.
  coverPhoto: { src: IMG.coDatTay, mobile: "assets/images/zalo/co-dat-tay-m.jpg", pos: "50% 62%" },

  // Ảnh nền cho từng khối. Để "" để dùng nền màu như cũ.
  backgrounds: {
    opening: IMG.bienDiDao,                                          // màn mở thiệp (làm mờ)
    footer: { src: IMG.hoTroiXanh, pos: "50% 60%" },                   // chân trang (phủ đỏ sẫm)
  },

  // host: "trai" | "gai" | "chung" (sự kiện chung hiện cho khách của cả hai nhà)
  // main: true → sự kiện chính của nhà đó (dùng cho ngày trên thiệp)
  events: [
    {
      host: "gai",
      title: "Tiệc Cưới Nhà Gái",
      start: "2027-01-02T11:00:00+07:00",
      lunar: "Tức ngày 25 tháng 11 năm Bính Ngọ",
      end: "2027-01-02T14:00:00+07:00",
      venue: "Sân vận động xã Tuyên Bình",
      address: "Thôn Minh Cầm Trang, xã Tuyên Bình, tỉnh Quảng Trị",
      mapUrl: "https://maps.app.goo.gl/F55rsfhQZF6GhbeN9",
    },
    {
      host: "gai",
      main: true,
      title: "Lễ Vu Quy",
      start: "2027-01-02T09:00:00+07:00",
      lunar: "Tức ngày 25 tháng 11 năm Bính Ngọ",
      end: "2027-01-02T10:30:00+07:00",
      venue: "Tư gia nhà gái",
      address: "Thôn Minh Cầm Trang, xã Tuyên Bình, tỉnh Quảng Trị",
      mapUrl: "https://maps.google.com/?q=Th%C3%B4n+Minh+C%E1%BA%A7m+Trang%2C+x%C3%A3+Tuy%C3%AAn+B%C3%ACnh%2C+t%E1%BB%89nh+Qu%E1%BA%A3ng+Tr%E1%BB%8B",
    },
    {
      host: "trai",
      main: true,
      title: "Lễ Thành Hôn",
      start: "2027-01-03T09:00:00+07:00",
      lunar: "Tức ngày 26 tháng 11 năm Bính Ngọ",
      end: "2027-01-03T10:30:00+07:00",
      venue: "Tư gia nhà trai",
      address: "Thôn Huyền Thuỷ, xã Tuyên Phú, tỉnh Quảng Trị",
      mapUrl: "https://maps.google.com/?q=Th%C3%B4n+Huy%E1%BB%81n+Thu%E1%BB%B7%2C+x%C3%A3+Tuy%C3%AAn+Ph%C3%BA%2C+t%E1%BB%89nh+Qu%E1%BA%A3ng+Tr%E1%BB%8B",
    },
    {
      host: "trai",
      title: "Tiệc Cưới Nhà Trai",
      start: "2027-01-03T11:00:00+07:00",
      lunar: "Tức ngày 26 tháng 11 năm Bính Ngọ",
      end: "2027-01-03T14:00:00+07:00",
      venue: "Nhà Văn Hoá thôn Huyền Thuỷ",
      address: "Thôn Huyền Thuỷ, xã Tuyên Phú, tỉnh Quảng Trị",
      mapUrl: "https://maps.app.goo.gl/8AEiwSWHfJqXb7Ni6",
    },
  ],

  // Album: tất cả ảnh trên một dải cuộn ngang, theo đúng thứ tự dưới đây.
  // 12 ảnh theo assets/images/official/zalo (bản nén trong assets/images/zalo). Để trống [] → ẩn cả phần Album.
  gallery: [
    IMG.bienGioHoa, IMG.hoMayDung, IMG.phongDenChum, IMG.studioVayTay, IMG.bienNgamSong,
    IMG.coHon, IMG.phongDenChumDung, IMG.studioNgoi, IMG.bienVoanBay, IMG.coDiDao,
    IMG.studioDung2, IMG.studioTungHoa,
  ],

  rsvp: {
    enabled: true,
    deadline: "25/12/2026",
    // Dán URL Web App của Google Apps Script (dạng https://script.google.com/macros/s/…/exec)
    // — xem hướng dẫn trong README.md. Để trống: chế độ demo, chỉ lưu tạm trong trình duyệt.
    endpoint: "https://script.google.com/macros/s/AKfycbw0AV3sLYvx_SIcJFqfZCDaHGwoym7pmHFta9tHBuhNC2bl7nWjt9zZLQMX2sZh7FWy9A/exec",
  },

  gifts: {
    enabled: true,
    accounts: [
      // person: "groom" | "bride" (thiệp nhà gái hiện QR cô dâu trước, nhà trai hiện QR chú rể trước) · role: dòng nhỏ trên tên · number: số tài khoản (để "" thì ẩn dòng số và nút sao chép, khách vẫn quét / lưu được mã QR)
      { person: "groom", role: "Chú rể", owner: "Cao Tuấn Vũ", bank: "Vietcombank", number: "", qr: "assets/images/qr/qr-chong.png" },
      { person: "bride", role: "Cô dâu", owner: "Hồ Thị Hiền", bank: "Vietcombank", number: "1021049282", qr: "assets/images/qr/qr-vo.png" },
    ],
  },

  // Pháo hoa khi khách bấm mở thiệp. Tiếng nổ được tạo ngay trong trình duyệt
  // (Web Audio), không dùng file âm thanh nên không lo bản quyền.
  // Ảnh động sau khi mở thiệp: ảnh hai người chuyển động nhẹ, giọng đọc lời mời
  // (giọng tiếng Việt có sẵn trên máy khách; máy không có thì chỉ hiện chữ).
  greeting: {
    enabled: true,
    photo: IMG.studioVayTay,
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
