"""
Vercel Function: đọc lời mời CÓ TÊN KHÁCH bằng giọng AI tiếng Việt của Microsoft.

  GET /api/voice?to=Anh%20Nam&nha=trai   → file mp3
      header X-Cues: "0,0.85,1.9,3.2"     → giây bắt đầu của 4 dòng chữ trên màn chào

Câu đọc được dựng từ js/config.js (tên cô dâu chú rể, tên lễ). Từ link chỉ lấy tên khách,
nên không ai dùng được hàm này để đọc nội dung khác. Kết quả được Vercel lưu (cache) lâu dài:
mỗi tên chỉ phải tạo một lần.
Lỗi (dịch vụ Microsoft bận…) → trả 503, thiệp tự dùng file "quý khách" làm sẵn.
"""
import asyncio, re, unicodedata
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
VOICE = "vi-VN-HoaiMyNeural"  # giọng nam: "vi-VN-NamMinhNeural"
RATE = "-8%"


def read_config():
    src = (ROOT / "js/config.js").read_text(encoding="utf-8")
    grab = lambda p: re.search(p, src, re.S).group(1)
    return {
        "groom": grab(r'groom:\s*\{\s*name:\s*"([^"]+)"'),
        "bride": grab(r'bride:\s*\{\s*name:\s*"([^"]+)"'),
        "trai": grab(r'trai:\s*\{.*?ceremony:\s*"([^"]+)"'),
        "gai": grab(r'gai:\s*\{.*?ceremony:\s*"([^"]+)"'),
    }


def clean_name(s):
    # Giống thiệp: tối đa 60 ký tự; chỉ giữ chữ, số, khoảng trắng và vài dấu thường gặp trong tên
    s = unicodedata.normalize("NFC", s).strip()[:60]
    s = re.sub(r"[^\w\s.&'-]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


async def synth(text):
    com = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary",
                               connect_timeout=4, receive_timeout=5)
    audio, words = bytearray(), []
    async for c in com.stream():
        if c["type"] == "audio":
            audio += c["data"]
        elif c["type"] == "WordBoundary":
            words.append((c["offset"] / 1e7, c["text"].lower().strip(",.")))
    return bytes(audio), words


async def synth_retry(text, budget=15.0):
    # Dịch vụ hay ngắt kết nối ngẫu nhiên hoặc treo: mỗi lần tối đa 6 giây, thử lại tới khi hết 15 giây
    loop = asyncio.get_running_loop()
    end = loop.time() + budget
    while True:
        left = end - loop.time()
        try:
            return await asyncio.wait_for(synth(text), timeout=min(6.0, left))
        except (edge_tts.exceptions.EdgeTTSException, asyncio.TimeoutError, OSError):
            if end - loop.time() < 1.5:
                raise
            await asyncio.sleep(0.4)


def build(guest, nha):
    c = read_config()
    if nha == "gai":
        mid, first, second = f"đến dự {c['gai']} của", c["bride"], c["groom"]
    elif nha == "trai":
        mid, first, second = f"đến dự {c['trai']} của", c["groom"], c["bride"]
    else:
        mid, first, second = "đến chung vui trong ngày cưới của", c["groom"], c["bride"]
    text = f"Trân trọng kính mời {guest}, {mid} {first} và {second}."
    return text, guest, mid, first


def cues_for(words, guest, mid, first):
    def at(word, after):
        w = word.split()[0].lower()
        return next((t for t, x in words if t >= after and x == w), None)
    t_guest = at(guest, 0.3) or 0.8
    t_mid = at(mid, t_guest + 0.2) or t_guest + 1
    t_couple = at(first, t_mid + 0.3) or t_mid + 1.3
    return [0] + [round(max(0, t - 0.15), 2) for t in (t_guest, t_mid, t_couple)]


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        q = parse_qs(urlparse(self.path).query)
        guest = clean_name(q.get("to", [""])[0])
        nha = q.get("nha", [""])[0].lower()
        if not guest:
            return self.fail(400, "missing to")
        try:
            text, guest, mid, first = build(guest, nha)
            audio, words = asyncio.run(synth_retry(text))
            if not audio:
                raise RuntimeError("empty audio")
        except Exception as e:  # noqa: BLE001
            return self.fail(503, type(e).__name__)
        self.send_response(200)
        self.send_header("Content-Type", "audio/mpeg")
        self.send_header("Content-Length", str(len(audio)))
        self.send_header("X-Cues", ",".join(map(str, cues_for(words, guest, mid, first))))
        self.send_header("Access-Control-Expose-Headers", "X-Cues")
        # Lưu ở CDN của Vercel 1 năm: cùng tên + cùng nhà → không phải tạo lại
        self.send_header("Cache-Control", "public, max-age=86400, s-maxage=31536000, immutable")
        self.end_headers()
        self.wfile.write(audio)

    def fail(self, code, msg):
        self.send_response(code)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(msg.encode())
