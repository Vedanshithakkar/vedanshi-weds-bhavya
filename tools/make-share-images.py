"""Makes the venue QR code and the link-preview image (a picture of the opening scene).
usage: python tools/make-share-images.py      (needs: pip install segno pillow playwright, and Google Chrome)
After a change, rename og-flight.jpg here and in docs/index.html: WhatsApp remembers old previews."""
import io, pathlib, segno
from PIL import Image
from playwright.sync_api import sync_playwright

MAP = 'https://share.google/XgoSsEjFiKBiwTZUL'
DOCS = pathlib.Path(__file__).resolve().parent.parent / 'docs'
segno.make(MAP, error='h', micro=False).save(str(DOCS / 'img' / 'venue-qr.svg'), scale=8, border=1, dark='#14263a', light='#ffffff')
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', args=['--use-angle=d3d11', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1200, 'height': 630})
    pg.goto((DOCS / 'index.html').as_uri())
    pg.add_style_tag(content='.cabin,.dock,.music,.song{display:none!important}.boarding .title{opacity:1!important}.title{padding-top:62px!important}.title p{font-size:27px!important}.title .date{font-size:36px!important}')
    pg.wait_for_timeout(3500)
    Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(DOCS / 'img' / 'og-flight.jpg', quality=88, optimize=True)
    b.close()
