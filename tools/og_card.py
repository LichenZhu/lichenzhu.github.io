#!/usr/bin/env python3
"""Render the link-preview card, assets/images/og-card.jpg (1200x630).

When the site is shared (LinkedIn, WeChat, Slack, X, iMessage), the preview
shows this image. It used to be the square profile photo, which most
platforms either crop or shrink to a thumbnail. The card is set from the same
fonts, colours, lockup and photo as the site, so re-run this whenever one of
those or the role line changes:

    python3 tools/og_card.py

Needs Google Chrome (macOS path below) and Pillow. The page is served from the
repo root over a local port so the fonts and images resolve as they do live.
"""
import http.server
import os
import pathlib
import shutil
import socket
import subprocess
import tempfile
import threading

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'images' / 'og-card.jpg'
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

# Kept in step with the sidebar and the homepage's research-interest tags.
NAME = 'Lichen Zhu'
ROLE = 'M.S. Student, Electrical &amp; Computer Engineering'
SCHOOL = 'Duke University'
TAGS = ['Multimodal LLMs', 'Long-Form Video Understanding',
        'Long-Context Reasoning', 'Memory-Augmented LLMs']

PAGE = """<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: Inter; font-weight: 400 600;
  src: url(assets/fonts/inter-latin.woff2) format('woff2'); }
@font-face { font-family: 'EB Garamond'; font-weight: 400 700;
  src: url(assets/fonts/eb-garamond-latin.woff2) format('woff2'); }
html, body { margin: 0; }
body { width: 1200px; height: 630px; overflow: hidden; position: relative;
  background: #fff; color: #0a0c10; font-family: Inter, sans-serif; }
.band { height: 96px; background: #012169; display: flex; align-items: center;
  padding: 0 64px; }
.band img { height: 46px; }
.main { display: flex; align-items: center; gap: 56px; padding: 56px 64px 0; }
.photo { width: 336px; height: 336px; flex: none; border-radius: 24px;
  object-fit: cover; border: 1px solid rgba(9, 14, 24, .09);
  box-shadow: 0 22px 44px -26px rgba(1, 33, 105, .55); }
h1 { font-family: 'EB Garamond', serif; font-weight: 600; font-size: 96px;
  line-height: 1; letter-spacing: -.01em; margin: 0 0 20px; }
p { margin: 0; font-size: 29px; line-height: 1.4; color: #262b33; }
b { font-weight: 600; color: #0a0c10; }
.tags { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 30px; }
.tags span { font-size: 20px; padding: 7px 16px; border-radius: 100px;
  border: 1px solid rgba(9, 14, 24, .17); color: #262b33; }
.url { position: absolute; left: 64px; right: 64px; bottom: 34px;
  border-top: 1px solid rgba(9, 14, 24, .09); padding-top: 20px;
  font-size: 23px; font-weight: 600; color: #0f62c9; }
</style></head><body>
<div class="band"><img src="assets/images/logos/cei-lockup.svg" alt=""></div>
<div class="main">
  <img class="photo" src="assets/images/profile/lichen-zhu.jpg" alt="">
  <div>
    <h1>%(name)s</h1>
    <p>%(role)s</p>
    <p><b>%(school)s</b></p>
    <div class="tags">%(tags)s</div>
  </div>
</div>
<div class="url">lichenzhu.github.io</div>
</body></html>"""


def main():
    page = ROOT / ('_og-%d.html' % os.getpid())
    page.write_text(PAGE % {'name': NAME, 'role': ROLE, 'school': SCHOOL,
                            'tags': ''.join('<span>%s</span>' % t for t in TAGS)})
    sock = socket.socket()
    sock.bind(('127.0.0.1', 0))
    port = sock.getsockname()[1]
    sock.close()

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    httpd = http.server.ThreadingHTTPServer(
        ('127.0.0.1', port), lambda *a, **k: Quiet(*a, directory=str(ROOT), **k))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    profile = tempfile.mkdtemp(prefix='og-')
    shot = pathlib.Path(profile) / 'card.png'
    try:
        # Drawn at 2x and brought down, so the type is antialiased the way a
        # phone shows it rather than the way a 1x screenshot rasterises it.
        subprocess.run([CHROME, '--headless=old', '--hide-scrollbars',
                        '--user-data-dir=' + profile, '--virtual-time-budget=3000',
                        '--force-device-scale-factor=2', '--window-size=1200,630',
                        '--screenshot=' + str(shot), 'http://127.0.0.1:%d/%s' % (port, page.name)],
                       capture_output=True, timeout=120, check=True)
        img = Image.open(shot).convert('RGB').resize((1200, 630), Image.LANCZOS)
        img.save(OUT, 'JPEG', quality=90, optimize=True, progressive=True)
        print('%s  %d KB' % (OUT.relative_to(ROOT), OUT.stat().st_size // 1024))
    finally:
        httpd.shutdown()
        shutil.rmtree(profile, ignore_errors=True)
        page.unlink(missing_ok=True)


if __name__ == '__main__':
    main()
