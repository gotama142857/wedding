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
- **Ảnh: chỉ dùng ảnh chính thức trong `assets/images/official/`**, gọi qua tên ngắn trong bảng `IMG`
  đầu `js/config.js` (vd. `IMG.bienHoangHon`). Không dùng lại ảnh cũ ở `assets/images/*.jpg`.

## Ảnh chính thức (`assets/images/official/`, 27 ảnh)

Ảnh cỡ 1086×724 (ngang) / 724×1086 (dọc), hơi nhỏ cho màn hình máy tính lớn: nên xuất lại bản
cạnh dài ~2000px cùng tên file nếu có. Bảng dưới là tên ngắn trong `IMG` và chỗ đang dùng.

| Tên trong `IMG` | File | Hướng | Nội dung | Dùng cho |
|---|---|---|---|---|
| `coXa` | 03FF819A | dọc | đồng cỏ, hai người nhỏ giữa khung | — |
| `studioHoaGiay` | 0A86CCFF | dọc | studio trắng, hoa giấy rơi | **màn chào (ảnh động)**, album |
| `bienGioHoa` | 11798D63 | dọc | biển hoàng hôn, cô dâu giơ hoa | album |
| `coDau` | 2260ED9C | dọc | chân dung cô dâu (studio trắng) | **chân dung cô dâu (goal 4)** |
| `phongDenChum` | 27DF8FDE | dọc | phòng đèn chùm, nắng hồng | album |
| `hoMayDen` | 36148EE2 | ngang | hồ núi, trời mây, đứng ôm | **nền trích dẫn (máy tính)**, album |
| `studioDung` | 3BD1AFF8 | dọc | studio trắng, đứng cạnh nhau | chân dung chú rể: cắt từ ảnh đôi (goal 4), album |
| `bienNgamSong` | 5AE5212C | ngang | biển hoàng hôn, nhìn hai phía | album |
| `hoTroiXanh` | 5ECC6362 | ngang | hồ núi, nửa trên là trời xanh mây | **bìa (máy tính)**, album |
| `bienDiDao` | 6914EB66 | ngang | biển, dắt tay đi dạo | — |
| `phongHong` | 6D92E1F0 | dọc | phòng hồng, chú rể vest trắng bên trái | chân dung chú rể: cắt từ ảnh đôi (goal 4) |
| `bienBeNhau` | 6E78FB57 | dọc | biển, bế nhau cận cảnh | album |
| `coDatTay` | 736D934D | ngang | đồng cỏ, dắt tay | album |
| `hoVoanBay` | 96CAE559 | dọc | hồ núi, voan bay, nhiều trời | **nền trích dẫn (điện thoại)** |
| `coDiDao` | 990E93C3 | ngang | đồng cỏ, đi dạo, rừng phía sau | **nền chân trang**, album |
| `studioDung2` | A6DD74CC | dọc | studio trắng, đứng cạnh nhau | — |
| `phongVom` | AF9561ED | dọc | phòng vòm cột, nắm tay | album |
| `phongDenChum2` | BAD773EE | dọc | phòng đèn chùm, đứng cạnh nhau | — |
| `hoOmNhau` | C569BC98 | dọc | hồ núi, ôm nhau trên tảng đá | album |
| `studioHon` | CCF586FD | dọc | studio trắng, hôn trán | album |
| `phongHon` | CED1660A | dọc | phòng đèn chùm, hôn nhau | album |
| `studioHoaGiay2` | CFD98BFB | dọc | studio trắng, hoa giấy | — |
| `bienVoanBay` | DEDE4909 | dọc | biển, bế nhau, voan bay, nhiều trời | **bìa (điện thoại)**, album |
| `bienHoangHon` | EA898F53 | ngang | biển hoàng hôn, ngước nhìn trời | album |
| `bienGioHoa2` | EAD3E848 | dọc | biển, giơ hoa | — |
| `studioNgoi` | ED112D0A | dọc | studio trắng, chú rể đứng sau cô dâu ngồi | album |
| `bienDatTay` | ED43C63E | ngang | biển, dắt tay, cả hai cười | **nền mở thiệp**, album |

Có chân dung riêng **cô dâu** (`coDau`); **chú rể chưa có ảnh riêng**: cắt từ ảnh đôi (vd. `phongHong`,
`studioDung`) bằng `pos` + phóng to, hoặc xin thêm ảnh riêng.

---|---|---|---|---|
| `bienNamTay` | 1827E72A | dọc | biển, dắt tay, trời mây hồng | album |
| `hoToanCanh` | 3EB3B220 | ngang | hồ núi toàn cảnh, đứng trên tảng đá, nhiều trời | **bìa (máy tính)** |
| `bienDiDao` | 4280ACE1 | ngang | biển, dắt tay đi dạo | **nền mở thiệp**, album |
| `coNamTay` | 7E05F1F9 | dọc | bãi cỏ, rừng, áo vest trắng | album |
| `bienNgamSong` | 813FDD0C | ngang | biển hoàng hôn, hai người nhìn về hai phía | album |
| `hoDung` | ABC7612B | dọc | hồ núi, đứng cạnh nhau, nhiều trời | **nền trích dẫn (điện thoại)**, album |
| `hoVoanBay` | B0989F77 | ngang | hồ núi, voan bay dài | **nền trích dẫn (máy tính)**, album |
| `trongNha` | B19D5463 | dọc | phòng trắng, đèn chùm, hôn | album |
| `bienHoangHon` | D010F13B | dọc | hoàng hôn rực, bế nhau, voan bay | **bìa (điện thoại)**, album |
| `hoOmNhau` | D558CC72 | ngang | hồ núi, ôm nhau, mây trắng | **nền chân trang**, album |
| `bienHonTay` | F5E828E7 | dọc | biển, chú rể hôn tay cô dâu | **màn chào (ảnh động)**, album |
| `bienCuoi` | F942BFD7 | ngang | biển, dắt tay, cả hai nhìn máy cười | album |
| `troiXanh` | FA8C1713 | dọc | trời xanh mây trắng | album |

Chưa có ảnh chân dung riêng từng người cho phần Cô dâu & chú rể (goal 4): tạm cắt từ ảnh đôi
bằng `pos`, hoặc xin thêm ảnh riêng.

---

## 0. Chuyển sang ảnh chính thức
`js/config.js` (bảng `IMG`, `coverPhoto`, `backgrounds`, `gallery`, `greeting.photo`)

- [x] Khai báo 13 ảnh vào `IMG` với tên ngắn như bảng trên
- [x] Bìa, nền mở thiệp, nền trích dẫn, nền chân trang, màn chào dùng ảnh theo bảng; chỉnh `pos` cho đẹp
- [x] Album dùng cả 13 ảnh, xếp xen kẽ biển / hồ / dọc / ngang
- [x] Bỏ các ảnh cũ khỏi `IMG` (không xoá file)

**Xong khi:** mọi chỗ trên thiệp hiện ảnh chính thức, không còn ảnh cũ, có ảnh chụp kiểm tra.
**Trạng thái:** xong 18/12/2026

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

- [x] Tên cô dâu chú rể chữ lớn, hiện từng ký tự
- [x] Ảnh bìa vào bằng mask/reveal rồi chuyển động chậm (`coverPhoto.src` desktop, `.mobile` điện thoại)
- [x] Ngày cưới trình bày như con dấu hoặc tờ lịch nhỏ
- [x] Chữ 囍 watermark parallax, chỉ báo cuộn xuống tinh tế
- [x] Tên đứng trước đổi theo `?nha=` (logic đã có)

**Xong khi:** có điểm nhấn riêng, đúng cả 3 kiểu link, có ảnh trước/sau.
**Trạng thái:** xong 18/12/2026

## 3. Thiệp mời
`section.invite#invite` · ~dòng 89

- [x] Trông như tấm thiệp in thật, viền hoa văn truyền thống
- [x] Hai cột bố mẹ nhà trai / nhà gái (`families` trong config)
- [x] Tên khách nổi bật, ngày dương + âm lịch
- [x] Chữ hiện như mực thấm khi cuộn tới

**Xong khi:** đúng nội dung theo `?nha=`, có ảnh trước/sau.
**Trạng thái:** xong 18/12/2026

## 4. Cô dâu & chú rể
`section#couple` · ~dòng 111

- [x] Ảnh chú rể / cô dâu từ ảnh chính thức (hiện `groom.photo` và `bride.photo` cùng trỏ một ảnh cũ):
      cắt từng người từ ảnh đôi bằng `pos`, hoặc dùng ảnh đôi nếu chưa có ảnh riêng
- [x] Hai chân dung kiểu tạp chí đặt so le, ảnh hiện bằng mask khi cuộn tới
- [x] Tên bằng chữ script như chữ ký; "Út nam / Thứ nữ" nhỏ tinh tế
- [x] Biểu tượng 囍 hoặc "&" nối hai người

**Xong khi:** cả hai ảnh hiện đúng, bố cục có điểm nhấn, có ảnh trước/sau.
**Trạng thái:** xong 18/12/2026 — chú rể cắt từ ảnh đôi `studioNgoi` (pos + zoom), cô dâu dùng `coDau`

## 5. Dải ảnh trích dẫn
`section.photo-band#quoteBand` · ~dòng 120

- [x] Ảnh nền toàn màn hình trôi parallax
- [x] Câu trích dẫn hiện từng từ theo nhịp cuộn (có thể ghim ngắn)
- [x] Chữ 囍 tự vẽ nét khi vào khung, chữ ký hai người bằng script
- [x] Chữ luôn đọc rõ trên ảnh

**Xong khi:** cuộn qua thấy rõ hiệu ứng, có ảnh trước/sau.
**Trạng thái:** xong 18/12/2026

## 6. Sự kiện
`section#events` · ~dòng 130

- [x] Dòng thời gian có đường nối tự vẽ dần theo cuộn
- [x] Mỗi sự kiện như một tấm vé mời (ngày lớn, giờ, địa điểm, mép răng cưa)
- [x] Sự kiện chính (`main: true`) nổi bật hơn
- [x] Nút "Chỉ đường" và "Thêm vào lịch" rõ ràng, bấm được
- [x] Giữ nguyên lọc sự kiện theo `?nha=`

**Xong khi:** thông tin dễ đọc, nút chạy, có ảnh trước/sau.
**Trạng thái:** xong 18/12/2026

## 7. Xác nhận tham dự (RSVP)
`section#rsvp` · ~dòng 158

- [x] Form như "thiệp hồi âm"
- [x] "Sẽ tham dự / Rất tiếc" là hai thẻ lớn có biểu tượng
- [x] Hạn hồi âm (`rsvp.deadline`) nổi bật
- [x] Gửi thành công có hiệu ứng (phong bì bay / tim nở) + lời cảm ơn có tên khách
- [x] Giữ nguyên tên trường form, honeypot `.hp`, tự điền tên từ `?to=`, gửi về Google Apps Script

**Xong khi:** gửi thử ở chế độ demo chạy được, có ảnh trước/sau.
**Trạng thái:** xong 18/12/2026

## 8. Mừng cưới & chân trang
`section#gifts` + hộp thoại (~dòng 204, 230) · `footer.footer` (~dòng 222)

- [x] Bao lì xì mở ra, thẻ ngân hàng rút ra từ bao
- [x] QR (nếu có) và nút sao chép số tài khoản có phản hồi rõ
- [x] Chân trang: lời cảm ơn, tên hai người chữ script, chữ 囍 lớn
- [x] Chừa chỗ cho nút nhạc ở góc phải dưới

**Xong khi:** sao chép STK chạy, kết trang trọn vẹn, có ảnh trước/sau.
**Trạng thái:** xong 18/12/2026

---

## Đã xong

- [x] **Màn chào** (ảnh động + giọng AI đọc tên khách qua `api/voice.py`, hỗ trợ video) — 18/12/2026
- [x] **Album** (gộp ảnh, ghim dải ảnh và trôi ngang khi cuộn) — 18/12/2026
