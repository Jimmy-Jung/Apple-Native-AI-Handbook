#!/bin/zsh
# JunyoungJung · 2026-12-16
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:$HOME/.local/bin:/usr/local/bin:$PATH"
# 배포본은 Python과 패키지를 설치하지 않아도 브라우저에서 열 수 있다.
book="Distribution/Apple-Native-AI-Atlas/Apple-Native-AI-Atlas.html"
if [[ ! -f "$book" ]]; then book="Apple-Native-AI-Atlas.html"; fi
if [[ ! -f "$book" ]]; then
  echo '배포용 HTML이 없습니다. 원고 미리보기는 README.md의 Atlas 실행 방법을 확인하세요.' >&2
  exit 1
fi
if ! command -v python3 >/dev/null; then
  exec open "$book"
fi
exec python3 -B - "$book" <<'PY'
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen
import sys
import webbrowser

book = Path(sys.argv[1]).resolve()
url = "http://127.0.0.1:18764/"

class Reader(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/":
            self.send_error(404)
            return
        html = book.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(html)))
        self.end_headers()
        self.wfile.write(html)

try:
    server = ThreadingHTTPServer(("127.0.0.1", 18764), Reader)
except OSError:
    with urlopen(url, timeout=2) as response:
        if response.read(book.stat().st_size + 1) != book.read_bytes():
            sys.exit("다른 서버가 18764 포트를 사용하고 있습니다. 배포용 HTML을 직접 여세요.")
    webbrowser.open(url)
    sys.exit()
with server:
    print("Apple Native AI 교재", url, "· 종료는 Ctrl+C", flush=True)
    webbrowser.open(url)
    try:
        server.serve_forever(poll_interval=0.5)
    except KeyboardInterrupt:
        pass
PY
