"""
Vercel Function: trả về index.html đã chèn TÊN KHÁCH vào tiêu đề và mô tả,
và NGÀY CƯỚI của nhà mời vào ảnh xem trước.

  GET /?to=Anh%20Nam&nha=trai   (vercel.json chuyển "/" về đây)

Zalo, Messenger, Facebook không chạy JavaScript khi tạo ô xem trước link,
nên tên khách phải có sẵn trong HTML. Khách mở thiệp thì main.js vẫn đặt lại như cũ.
Có lỗi → trả nguyên index.html, thiệp vẫn chạy bình thường.

Ngày lấy từ js/config.js: ?nha=trai|gai → sự kiện main: true của nhà đó, không có nha → weddingDate.
Ngày trên ẢNH thì in sẵn: đổi ngày trong config.js phải làm lại ảnh trong assets/icons/
(og-thiep.jpg = nhà trai và link chung, og-thiep-gai.jpg = nhà gái).
"""
import html, re, unicodedata
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://tuanvu-hohien.vercel.app/"  # khớp og:url / og:image trong index.html


def clean_name(s):
    # Giống thiệp: tối đa 60 ký tự, gộp khoảng trắng
    s = unicodedata.normalize("NFC", s).strip()[:60]
    return re.sub(r"\s+", " ", s).strip()


def set_meta(doc, attr, key, value):
    # Thay content="…" của đúng thẻ meta (name=… hoặc property=…)
    pat = re.compile(r'(<meta\s+%s="%s"\s+content=")[^"]*(")' % (attr, re.escape(key)))
    return pat.sub(lambda m: m.group(1) + value + m.group(2), doc, count=1)


def wedding_date(nha):
    # → ("2027", "01", "03"), cùng cách chọn ngày với main.js
    src = (ROOT / "js/config.js").read_text(encoding="utf-8")
    day = r':\s*"(\d{4})-(\d\d)-(\d\d)T'
    if nha in ("trai", "gai"):
        for ev in re.findall(r"\{[^{}]*\}", src[src.index("events: ["):]):
            if re.search(r'host:\s*"%s"' % nha, ev) and re.search(r"main:\s*true", ev):
                return re.search(r"\bstart" + day, ev).groups()
    return re.search(r"\bweddingDate" + day, src).groups()


def set_date(doc, nha):
    y, m, d = wedding_date(nha)
    img = "og-thiep-gai.jpg" if nha == "gai" else "og-thiep.jpg"
    # ?v=ngày: đổi ngày thì Zalo, Facebook tải lại ảnh thay vì dùng ảnh đã lưu
    doc = set_meta(doc, "property", "og:image", f"{SITE}assets/icons/{img}?v={y}{m}{d}")
    alt = re.search(r'property="og:image:alt"\s+content="([^"]*)"', doc).group(1)
    return set_meta(doc, "property", "og:image:alt", re.sub(r"\d\d\.\d\d\.\d{4}", f"{d}.{m}.{y}", alt))


def personalize(doc, guest):
    couple = re.search(r"<title>(.*?)</title>", doc, re.S).group(1)  # "Tuấn Vũ & Hồ Hiền — Thiệp mời cưới"
    g = html.escape(guest, quote=True)
    desc = f"Trân trọng kính mời {g} đến chung vui cùng gia đình chúng tôi."
    title = f"Kính mời {g} — {couple}"
    doc = doc.replace(f"<title>{couple}</title>", f"<title>{title}</title>", 1)
    doc = set_meta(doc, "name", "description", desc)
    doc = set_meta(doc, "property", "og:title", title)
    doc = set_meta(doc, "property", "og:description", desc)
    return doc


class handler(BaseHTTPRequestHandler):
    def do_GET(self, body=True):
        doc = (ROOT / "index.html").read_text(encoding="utf-8")
        url = urlparse(self.path)
        q = parse_qs(url.query)
        guest = clean_name(q.get("to", [""])[0])
        nha = q.get("nha", [""])[0].lower()
        original = doc
        try:
            doc = set_date(doc, nha)
            if guest:
                doc = personalize(doc, guest)
            if guest or nha in ("trai", "gai"):
                # og:url phải là chính link này, không thì Facebook đọc lại trang gốc (không tên, sai nhà)
                doc = set_meta(doc, "property", "og:url", html.escape(SITE + "?" + url.query, quote=True))
        except Exception:  # noqa: BLE001  lỗi gì cũng trả trang gốc
            doc = original
        data = doc.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        # CDN giữ 1 ngày mỗi link; mỗi lần deploy Vercel tự xoá cache cũ
        self.send_header("Cache-Control", "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800")
        self.end_headers()
        if body:
            self.wfile.write(data)

    def do_HEAD(self):
        self.do_GET(body=False)
