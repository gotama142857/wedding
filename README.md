# Thiệp cưới online — Song Hỷ (đỏ – trắng)

Thiệp tĩnh (HTML/CSS/JS, không cần build) deploy lên **Vercel**, kết hợp **một Google Sheet** để quản lý khách mời và nhận xác nhận tham dự (RSVP). Không cần server, không cần database.

```
wedding-invitation/
├── index.html              # Bố cục thiệp
├── css/style.css           # Theme (đổi màu/font ở :root)
├── js/config.js            # ← NỘI DUNG THIỆP: tên, hai họ, sự kiện, ảnh, nhạc, STK…
├── js/main.js              # Logic
├── assets/images/          # Ảnh cưới
├── assets/music/           # Nhạc nền (.mp3)
├── google-apps-script.js   # Dán vào Apps Script của Google Sheet (không deploy)
└── .vercelignore
```

## 1. Sửa nội dung thiệp

Mở `js/config.js` và sửa tên, gia đình hai họ, sự kiện, ảnh, số tài khoản.

**Hai họ.** Mỗi sự kiện có `host: "trai" | "gai" | "chung"`. Link mời quyết định khách thấy thiệp nhà nào:

| Link | Khách thấy |
|---|---|
| `…/?to=Anh%20Nam&nha=trai` | Lễ Thành Hôn + tiệc nhà trai; tên chú rể đứng trước |
| `…/?to=Chị%20Mai&nha=gai` | Lễ Vu Quy + tiệc nhà gái; tên cô dâu đứng trước |
| `…/?to=Bạn%20Long` | Tất cả sự kiện của hai họ |

Sự kiện có `main: true` là ngày chính của nhà đó, được dùng cho ngày trên bìa thiệp và đồng hồ đếm ngược.

**Nhạc nền.** Chép file `.mp3` vào `assets/music/` rồi khai báo trong `music.playlist`. Nhạc bắt đầu khi khách bấm "Mở thiệp", vì trình duyệt không cho tự phát khi khách chưa bấm gì. Bài lỗi sẽ được bỏ qua.

> Nhạc mẫu đi kèm: **"Canon in D Major" — Kevin MacLeod (incompetech.com)**, giấy phép [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Được dùng miễn phí với điều kiện ghi tên tác giả; dòng ghi công nằm trong `js/config.js`. Nếu thay bằng nhạc khác, hãy dùng bài bạn có quyền sử dụng.

**Ảnh.** Chép ảnh vào `assets/images/`, đặt tên ngắn cho từng ảnh trong bảng `IMG` ở đầu `js/config.js`, rồi dùng lại ở các chỗ:
- `coverPhoto`: ảnh trang bìa. `src` là ảnh ngang cho máy tính, `mobile` là ảnh dọc cho điện thoại. Chữ đặt ở vùng trời phía trên ảnh.
- `backgrounds`: ảnh nền cho màn mở thiệp (làm mờ) và chân trang (phủ đỏ sẫm). Để `""` thì dùng nền màu.
- `gallery`: album theo **concept** (ví dụ 2 studio + 2 ngoại cảnh), hiển thị dạng slider trượt ngang. Concept chưa có ảnh sẽ tự ẩn.
- Ảnh bị cắt lệch thì thêm `pos`, ví dụ `{ src: IMG.x, pos: "50% 30%" }` để chọn điểm lấy nét.
- Nên nén ảnh trước khi đưa lên: khoảng 300–600 KB mỗi ảnh, cạnh dài khoảng 2000px.

## 2. Xem thử trên máy

```bash
cd wedding-invitation
python3 -m http.server 5500
```

Mở http://localhost:5500/?to=Anh%20Nam&nha=trai

## 3. Tạo Google Sheet (khách mời + RSVP)

1. Vào https://sheets.new để tạo Sheet mới, đặt tên, ví dụ "Đám cưới — Khách mời".
2. Menu **Tiện ích mở rộng → Apps Script**. Xoá code mẫu, dán toàn bộ nội dung file `google-apps-script.js`, rồi sửa `SITE_URL` và `COUPLE` ở đầu file. Bấm **Lưu**.
3. Trên thanh công cụ, chọn hàm **`setup`** → **Chạy** → cấp quyền. Google sẽ cảnh báo "ứng dụng chưa xác minh"; bấm *Nâng cao → Đi tới …* vì đây là script của chính bạn.
   Sheet sẽ có các tab: **Khách nhà trai**, **Khách nhà gái**, **RSVP nhà trai**, **RSVP nhà gái**, **RSVP chưa rõ nhà**, **Cài đặt**.
   Nếu Sheet đang có tab **Khách mời** / **RSVP** kiểu cũ, `setup` tự chép dữ liệu sang tab mới theo cột *Nhà* và giữ tab cũ với tên "(cũ) …".
4. **Triển khai → Tùy chọn triển khai mới →** biểu tượng bánh răng → **Ứng dụng web**:
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**

   Copy URL dạng `https://script.google.com/macros/s/…/exec`.
5. Dán URL đó vào `js/config.js` → `rsvp.endpoint`.
6. Kiểm tra: mở URL `/exec` trên trình duyệt sẽ thấy "RSVP endpoint đang hoạt động ✓". Sau đó tự gửi thử form trên thiệp (link có `&nha=trai` hoặc `&nha=gai`) và xem tab RSVP của nhà đó có thêm dòng mới.

> Nếu sau này sửa script, cần vào **Triển khai → Quản lý triển khai → Chỉnh sửa → Phiên bản mới** thì thay đổi mới có hiệu lực. URL vẫn giữ nguyên.

**Dùng hằng ngày:** khách nhà trai gõ vào tab **Khách nhà trai**, khách nhà gái gõ vào tab **Khách nhà gái**. Cột **Link** và **Lời mời** tự sinh theo đúng nhà: copy ô *Lời mời* để gửi qua Zalo hoặc Messenger, rồi tick *Đã gửi*. Cột **Phản hồi** tự cập nhật khi khách xác nhận trên thiệp, và chỉ dò trong tab RSVP của nhà đó nên khách trùng tên ở hai nhà không bị lẫn.

## 4. Deploy lên Vercel

**Cách nhanh nhất, không cần cài gì:**
1. Đăng nhập https://vercel.com (bằng tài khoản GitHub hoặc email).
2. Đẩy thư mục này lên một repo GitHub → trên Vercel chọn **Add New → Project → Import** repo đó.
3. Framework Preset: **Other**, không cần lệnh build → **Deploy**.
4. Lấy tên miền (ví dụ `minhanh-thuha.vercel.app`) và dán vào ô **Địa chỉ thiệp** trong tab *Cài đặt* của Google Sheet.

**Hoặc dùng dòng lệnh** (cần Node.js: `brew install node`):
```bash
npx vercel        # lần đầu: đăng nhập + tạo project
npx vercel --prod # đưa lên bản chính thức
```

Mỗi lần sửa thiệp, chỉ cần push lên GitHub hoặc chạy lại `npx vercel --prod`. Các link đã gửi vẫn dùng được.
