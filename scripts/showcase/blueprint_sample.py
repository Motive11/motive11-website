"""Retake the four sheet thumbnails /ai-blueprint-day shows, from /ai-blueprint-day/sample.

Run after any change that shows on the sample, a price in src/lib/hq-menu.ts included: the thumbnails are
pictures, and only the sample page itself recomputes. Needs the built site served on localhost:4331, and
Playwright plus Pillow (the AIOS venv has both):

    python scripts/showcase/blueprint_sample.py <scratch dir> src/assets/showcase/blueprint-sample
"""
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

out, dest = sys.argv[1], sys.argv[2]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1100, "height": 1400}, device_scale_factor=2)
    pg.goto("http://localhost:4331/ai-blueprint-day/sample", wait_until="networkidle")
    pg.add_style_tag(content=".site-header{display:none!important} .sheet{box-shadow:none!important;border-radius:0!important}")
    for i in range(1, 5):
        el = pg.locator(f"#sheet-{i}")
        el.scroll_into_view_if_needed()
        pg.wait_for_timeout(500)
        el.screenshot(path=f"{out}/sheet-{i}.png")
        im = Image.open(f"{out}/sheet-{i}.png").convert("RGB")
        w, h = im.size
        # Letter-paper proportion from the top: a thumbnail reads as a page, not a scroll.
        im = im.crop((0, 0, w, min(h, int(w * 1.294))))
        im.thumbnail((900, 1400))
        im.save(f"{dest}/sheet-{i}.webp", quality=82)
    b.close()
