# Goals — làm mới từng section của thiệp

Mỗi goal là một section, làm **lần lượt** (hoặc tối đa 2–3 cái cùng lúc) vì các section dùng chung
`index.html` và `css/style.css`. Làm xong goal nào thì tick `[x]` và ghi ngày vào dòng **Trạng thái**.

## Quy tắc chung (áp dụng cho mọi goal)

- Thiệp tĩnh: HTML/CSS/JS thuần, không build, deploy Vercel. Không thêm thư viện.
- Theme Song Hỷ đỏ–trắng: dùng biến ở `:root` trong `css/style.css`
  (`--red`, `--red-deep`, `--paper`, `--paper-2`, `--ink`, `--muted`, `--f-display` Cormorant Garamond,
  `--f-script` Great Vibes, `--f-han`).
- Nội dung lấy từ `js/config.js`, không viết cứng tên/ngày vào HTML. Comment bằng tiếng Việt.
- Đẹp trên điện thoại (390px) **và** máy tính (1440px). Tôn trọng `prefers-reduced-motion`.
- Chạy đúng với cả 3 kiểu link: `?to=…&nha=trai`, `?to=…&nha=gai`, không có `nha`.
- Chỉ sửa phần của section mình (CSS gom dưới khối comment của section đó).
- Kiểm tra: Chrome headless, bấm `#openBtn` → `.greet__enter` để vào trang, cuộn tới section,
  chụp màn hình mobile + desktop **trước và sau**, console không lỗi.

---

## 1. Mở thiệp — phong bì & con dấu
`#opening` · index.html ~dòng 20

- [x] Phong bì giấy có texture và chiều sâu 3D
- [x] Con dấu sáp đỏ chữ 囍 nổi khối, gợi ý "chạm để mở" có nhịp thở
- [x] Nắp lật mềm, thiệp trượt ra có tên khách (`?to=`)
- [x] Giữ nguyên luồng bấm trong `main.js`: unlock pháo hoa, `music.start()`, `greeting.prime()`
      phải gọi **ngay trong lúc bấm** (iPhone)

**Xong khi:** bấm con dấu vẫn mở thiệp, màn chào phát bình thường, có ảnh trước/sau.
**Trạng thái:** xong 18/12/2026

## 2. Trang bìa
`header.hero#top` · ~dòng 62

- [ ] Tên cô dâu chú rể chữ lớn, hiện từng ký tự
- [ ] Ảnh bìa vào bằng mask/reveal rồi chuyển động chậm (`coverPhoto.src` desktop, `.mobile` điện thoại)
- [ ] Ngày cưới trình bày như con dấu hoặc tờ lịch nhỏ
- [ ] Chữ 囍 watermark parallax, chỉ báo cuộn xuống tinh tế
- [ ] Tên đứng trước đổi theo `?nha=` (logic đã có)

**Xong khi:** có điểm nhấn riêng, đúng cả 3 kiểu link, có ảnh trước/sau.
**Trạng thái:** chưa làm

## 3. Thiệp mời
`section.invite#invite` · ~dòng 89

- [ ] Trông như tấm thiệp in thật, viền hoa văn truyền thống
- [ ] Hai cột bố mẹ nhà trai / nhà gái (`families` trong config)
- [ ] Tên khách nổi bật, ngày dương + âm lịch
- [ ] Chữ hiện như mực thấm khi cuộn tới

**Xong khi:** đúng nội dung theo `?nha=`, có ảnh trước/sau.
**Trạng thái:** chưa làm

## 4. Cô dâu & chú rể
`section#couple` · ~dòng 111

- [ ] **Sửa lỗi:** `bride.photo` trỏ tới `…1797570797549_…a70f09f….jpg` không tồn tại
      (trong `assets/images/` chỉ có `…1797570797476_…a70f09f….jpg`)
- [ ] Hai chân dung kiểu tạp chí đặt so le, ảnh hiện bằng mask khi cuộn tới
- [ ] Tên bằng chữ script như chữ ký; "Út nam / Thứ nữ" nhỏ tinh tế
- [ ] Biểu tượng 囍 hoặc "&" nối hai người

**Xong khi:** cả hai ảnh hiện đúng, bố cục có điểm nhấn, có ảnh trước/sau.
**Trạng thái:** chưa làm

## 5. Dải ảnh trích dẫn
`section.photo-band#quoteBand` · ~dòng 120

- [ ] Ảnh nền toàn màn hình trôi parallax
- [ ] Câu trích dẫn hiện từng từ theo nhịp cuộn (có thể ghim ngắn)
- [ ] Chữ 囍 tự vẽ nét khi vào khung, chữ ký hai người bằng script
- [ ] Chữ luôn đọc rõ trên ảnh

**Xong khi:** cuộn qua thấy rõ hiệu ứng, có ảnh trước/sau.
**Trạng thái:** chưa làm

## 6. Sự kiện
`section#events` · ~dòng 130

- [ ] Dòng thời gian có đường nối tự vẽ dần theo cuộn
- [ ] Mỗi sự kiện như một tấm vé mời (ngày lớn, giờ, địa điểm, mép răng cưa)
- [ ] Sự kiện chính (`main: true`) nổi bật hơn
- [ ] Nút "Chỉ đường" và "Thêm vào lịch" rõ ràng, bấm được
- [ ] Giữ nguyên lọc sự kiện theo `?nha=`

**Xong khi:** thông tin dễ đọc, nút chạy, có ảnh trước/sau.
**Trạng thái:** chưa làm

## 7. Xác nhận tham dự (RSVP)
`section#rsvp` · ~dòng 158

- [ ] Form như "thiệp hồi âm"
- [ ] "Sẽ tham dự / Rất tiếc" là hai thẻ lớn có biểu tượng
- [ ] Hạn hồi âm (`rsvp.deadline`) nổi bật
- [ ] Gửi thành công có hiệu ứng (phong bì bay / tim nở) + lời cảm ơn có tên khách
- [ ] Giữ nguyên tên trường form, honeypot `.hp`, tự điền tên từ `?to=`, gửi về Google Apps Script

**Xong khi:** gửi thử ở chế độ demo chạy được, có ảnh trước/sau.
**Trạng thái:** chưa làm

## 8. Mừng cưới & chân trang
`section#gifts` + hộp thoại (~dòng 204, 230) · `footer.footer` (~dòng 222)

- [ ] Bao lì xì mở ra, thẻ ngân hàng rút ra từ bao
- [ ] QR (nếu có) và nút sao chép số tài khoản có phản hồi rõ
- [ ] Chân trang: lời cảm ơn, tên hai người chữ script, chữ 囍 lớn
- [ ] Chừa chỗ cho nút nhạc ở góc phải dưới

**Xong khi:** sao chép STK chạy, kết trang trọn vẹn, có ảnh trước/sau.
**Trạng thái:** chưa làm

---

## Đã xong

- [x] **Màn chào** (ảnh động + giọng AI đọc tên khách qua `api/voice.py`, hỗ trợ video) — 18/12/2026
- [x] **Album** (gộp ảnh, ghim dải ảnh và trôi ngang khi cuộn) — 18/12/2026
