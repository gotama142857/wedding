"""
Vercel Function: trả về index.html đã chèn TÊN KHÁCH vào tiêu đề và mô tả.

  GET /?to=Anh%20Nam&nha=trai   (vercel.json chuyển "/" về đây)

Zalo, Messenger, Facebook không chạy JavaScript khi tạo ô xem trước link,
nên tên khách phải có sẵn trong HTML. Khách mở thiệp thì main.js vẫn đặt lại như cũ.
Không có tên (hoặc có lỗi) → trả nguyên index.html, thiệp vẫn chạy bình thường.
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


def personalize(doc, guest, path):
    couple = re.search(r"<title>(.*?)</title>", doc, re.S).group(1)  # "Tuấn Vũ & Hồ Hiền — Thiệp mời cưới"
    g = html.escape(guest, quote=True)
    desc = f"Trân trọng kính mời {g} đến chung vui cùng gia đình chúng tôi."
    title = f"Kính mời {g} — {couple}"
    doc = doc.replace(f"<title>{couple}</title>", f"<title>{title}</title>", 1)
    doc = set_meta(doc, "name", "description", desc)
    doc = set_meta(doc, "property", "og:title", title)
    doc = set_meta(doc, "property", "og:description", desc)
    # og:url phải là chính link có tên, không thì Facebook đọc lại trang gốc (không tên)
    doc = set_meta(doc, "property", "og:url", html.escape(SITE.rstrip("/") + path, quote=True))
    return doc


class handler(BaseHTTPRequestHandler):
    def do_GET(self, body=True):
        doc = (ROOT / "index.html").read_text(encoding="utf-8")
        url = urlparse(self.path)
        guest = clean_name(parse_qs(url.query).get("to", [""])[0])
        if guest:
            try:
                doc = personalize(doc, guest, "/?" + url.query)
            except Exception:  # noqa: BLE001  lỗi gì cũng trả trang gốc
                doc = (ROOT / "index.html").read_text(encoding="utf-8")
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
