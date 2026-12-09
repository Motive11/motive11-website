"""The home page's AIOS slide: clicks through the fictional Halden Roofing & Exteriors demo on
demo.motive11.com (its pack lives in AIOS entities/motive11/showcase/halden-demo-pack, published public):
the owner's Today, the jobs board and one job, the homeowner's side through View As (her portal and a quote
to approve), the assistant staging a change for Confirm, and the Knowledge screen. It screenshots each
state, then draws a cursor easing between the clicks at 60fps, the same way portal_render.py does, because a
live screen capture judders. Writes <work dir>/aios.mp4, the phone copy aios-m.mp4, and the first frame as
aios.png for the still.

    C:/Users/marks/AIOS/.venv/Scripts/python.exe scripts/showcase/aios_demo.py <work dir>

AIOS_DEMO_BASE=http://localhost:3011 records the local starter instead, for a change the live demo doesn't have yet.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

D = Path(sys.argv[1])
D.mkdir(parents=True, exist_ok=True)
BASE = os.environ.get("AIOS_DEMO_BASE", "https://demo.motive11.com").rstrip("/") + "/halden-roofing"
CUSTOMER = "Katie Fitzgerald"
# The demo's assistant is scripted (memory: demos never run live AI); this is one of the phrasings it
# answers with a Confirm card. Re-check it still does before re-recording.
ASK = "Schedule the job that has waited longest"


def nav(href):
    return lambda pg: pg.locator(f'a[href="/halden-roofing{href}"]:visible').first


def knowledge(pg):
    link = pg.locator('a[href="/halden-roofing/knowledge"]:visible').first
    if not link.count():
        return None
    return link


# (shot name, what gets clicked to reach it, ms to settle, seconds the shot holds before the next move)
PLAN = [
    ("jobs", nav("/jobs"), 2500, 2.2),
    ("job", lambda pg: pg.get_by_text("Okafor: storm siding repair", exact=False).first, 2500, 2.0),
    ("viewas", lambda pg: pg.get_by_role("button", name="View As another role"), 600, 0.9),
    ("portal", lambda pg: pg.get_by_text(CUSTOMER, exact=True).first, 2500, 2.6),
    ("quote", lambda pg: pg.get_by_text("Quote #HR-2160", exact=False).first, 2500, 2.4),
    ("exit", lambda pg: pg.get_by_role("button", name="Exit").first, 2000, 0.9),
    ("assistant", lambda pg: pg.get_by_role("button", name="Assistant Control J"), 900, 0.8),
]

steps, shots_meta = [], []
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.goto(BASE, wait_until="networkidle")
    pg.wait_for_timeout(2500)
    pg.screenshot(path=str(D / "s00_today.png"))
    shots_meta.append(("s00_today.png", 2.2))

    def click(el, name, settle, hold):
        el.scroll_into_view_if_needed()
        box = el.bounding_box()
        pt = {"x": box["x"] + min(box["width"] / 2, 60), "y": box["y"] + box["height"] / 2}
        steps.append({"kind": "click", "pt": pt})
        pg.mouse.click(pt["x"], pt["y"])
        pg.wait_for_load_state("networkidle")
        pg.wait_for_timeout(settle)
        fn = f"s{len(shots_meta):02d}_{name}.png"
        pg.screenshot(path=str(D / fn))
        shots_meta.append((fn, hold))

    for name, find, settle, hold in PLAN:
        click(find(pg), name, settle, hold)

    box = pg.get_by_role("textbox", name="Message the assistant")
    bb = box.bounding_box()
    typed_at = {"x": bb["x"] + 40, "y": bb["y"] + bb["height"] / 2 + 14}
    box.click()
    steps.append({"kind": "type", "pt": typed_at, "frames": []})
    for n in range(4, len(ASK) + 4, 4):
        box.fill(ASK[:n])
        fn = f"s{len(shots_meta):02d}_type{n:02d}.png"
        pg.screenshot(path=str(D / fn))
        steps[-1]["frames"].append(fn)
    shots_meta.append((steps[-1]["frames"][-1], 0.5))

    send = pg.locator('aside[aria-label="Assistant"] button[type="submit"], [role="complementary"] button[type="submit"]').first
    if send.count() and send.is_visible():
        click(send, "answer", 3500, 3.0)
    else:
        steps.append({"kind": "key", "pt": typed_at})
        box.press("Enter")
        pg.wait_for_timeout(3500)
        fn = f"s{len(shots_meta):02d}_answer.png"
        pg.screenshot(path=str(D / fn))
        shots_meta.append((fn, 3.0))

    click(pg.get_by_role("button", name="Close the Assistant"), "closed", 700, 0.5)
    if knowledge(pg) is None:
        click(pg.locator(':text-is("AI"):visible').first, "ai-open", 500, 0.4)
    click(knowledge(pg), "knowledge", 2500, 3.0)
    b.close()
(D / "steps.json").write_text(json.dumps({"steps": steps, "shots": shots_meta}, indent=1))

W, H, FPS = 1920, 1200, 60
K = W / 1440


def load(fn):
    return Image.open(D / fn).convert("RGB").resize((W, H), Image.LANCZOS)


def sprite(scale=4, size=30):
    pts = [(0, 0), (0, 22), (5, 17), (9, 26), (12.5, 24.5), (8.6, 15.8), (15.5, 15.8)]
    big = Image.new("RGBA", (int(20 * scale), int(30 * scale)), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    sp = [(x * scale + 2 * scale, y * scale + 2 * scale) for x, y in pts]
    d.polygon(sp, fill=(0, 0, 0, 255))
    inner = [(x * scale * 0.82 + 2 * scale + 1.3 * scale, y * scale * 0.82 + 2 * scale + 2.6 * scale) for x, y in pts]
    d.polygon(inner, fill=(255, 255, 255, 255))
    d.line(sp + [sp[0]], fill=(0, 0, 0, 255), width=int(1.6 * scale))
    return big.resize((int(big.width * size / big.height), size), Image.LANCZOS)


CUR = sprite()


def ease(t):
    return 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2


TRAVEL, FADE, KEY_STEP = 0.75, 0.22, 0.07
pos = (1150, 760)
# Segments: (kind, start, end, from image, to image, cursor from, cursor to)
timeline, t = [], 0.0
cur_img = shots_meta[0][0]
shot_i = 0
for st in steps:
    hold = shots_meta[shot_i][1]
    timeline.append(("hold", t, t + hold, cur_img, cur_img, pos, pos)); t += hold
    target = (st["pt"]["x"] * K, st["pt"]["y"] * K)
    timeline.append(("move", t, t + TRAVEL, cur_img, cur_img, pos, target)); t += TRAVEL
    pos = target
    if st["kind"] == "type":
        timeline.append(("click", t, t + 0.12, cur_img, cur_img, pos, pos)); t += 0.12
        for fn in st["frames"]:
            timeline.append(("hold", t, t + KEY_STEP, fn, fn, pos, pos)); t += KEY_STEP
        cur_img = st["frames"][-1]
    else:
        nxt = shots_meta[shot_i + 1][0]
        timeline.append(("click", t, t + 0.12, cur_img, cur_img, pos, pos)); t += 0.12
        timeline.append(("fade", t, t + FADE, cur_img, nxt, pos, pos)); t += FADE
        cur_img = nxt
    shot_i += 1
FINAL = shots_meta[-1][1]
timeline.append(("hold", t, t + FINAL, cur_img, cur_img, pos, pos)); t += FINAL
total = t
clicks = [s[1] for s in timeline if s[0] == "click"]

cache = {}


def img(fn):
    if fn not in cache:
        cache.clear() if len(cache) > 6 else None
        cache[fn] = load(fn)
    return cache[fn]


ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                       "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-tune", "stillimage",
                       "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", str(D / "aios.mp4")], stdin=subprocess.PIPE)
n = int(round(total * FPS))
for f in range(n):
    tt = f / FPS
    seg = next((s for s in timeline if s[1] <= tt < s[2]), timeline[-1])
    kind, a, b2, i0, i1, p0, p1 = seg
    u = min(1, max(0, (tt - a) / (b2 - a)))
    frame = Image.blend(img(i0), img(i1), ease(u)) if kind == "fade" else img(i0).copy()
    if kind == "move":
        e = ease(u); x, y = p0[0] + (p1[0] - p0[0]) * e, p0[1] + (p1[1] - p0[1]) * e
    else:
        x, y = p1
    for c in clicks:
        r = (tt - c) / 0.45
        if 0 <= r <= 1:
            ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            dr = ImageDraw.Draw(ov)
            rad = 10 + 26 * ease(r)
            dr.ellipse([x - rad, y - rad, x + rad, y + rad], outline=(11, 87, 208, int(170 * (1 - r))), width=4)
            frame = Image.alpha_composite(frame.convert("RGBA"), ov).convert("RGB")
    cur = CUR.resize((int(CUR.width * 0.88), int(CUR.height * 0.88)), Image.LANCZOS) if kind == "click" else CUR
    frame.paste(cur, (int(x) - 2, int(y) - 2), cur)
    if f == 0:
        frame.save(D / "aios.png")
    ff.stdin.write(frame.tobytes())
ff.stdin.close(); ff.wait()
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(D / "aios.mp4"), "-vf", "scale=1280:800:flags=lanczos,format=yuv420p",
                "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-profile:v", "high", "-level:v", "4.2", "-maxrate", "1800k",
                "-bufsize", "3600k", "-an", "-movflags", "+faststart", str(D / "aios-m.mp4")], check=True)
print(f"{total:.1f}s, {n} frames, {(D / 'aios.mp4').stat().st_size / 1e6:.2f} MB")
for s in timeline:
    if s[0] == "click":
        print(f"click at {s[1]:.1f}s")
