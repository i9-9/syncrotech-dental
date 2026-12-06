#!/usr/bin/env python3
"""Renderiza cada slide de la web (1920x1080) y genera:
  - public/slides/render/<key>.jpg  (miniaturas fieles para la vista general)
  - public/Syncrotech-Dental-RRSS.pdf (todo el deck, una página por slide)
Uso: npm run build && npx next start -p 3070 &  python3 scripts/render-slides.py 3070
"""
import sys, os, re
from playwright.sync_api import sync_playwright
from PIL import Image

port = sys.argv[1] if len(sys.argv) > 1 else "3070"
root = os.path.join(os.path.dirname(__file__), "..")
out = os.path.join(root, "public/slides/render")
os.makedirs(out, exist_ok=True)
src = open(os.path.join(root, "lib/slides.ts")).read()
keys = re.findall(r'\{ key: "([^"]+)", num', src)
pages = []
with sync_playwright() as p:
    b = p.chromium.launch()
    # 1920 de ancho exacto: la barra del deck mide 52px
    pg = b.new_page(viewport={"width": 1920, "height": 1080 + 52})
    pg.goto(f"http://localhost:{port}/")
    pg.add_style_tag(content=".deck-hud{display:none!important}")
    for i, k in enumerate(keys):
        pg.goto(f"http://localhost:{port}/#{i + 1}")
        pg.reload()
        pg.add_style_tag(content=".deck-hud{display:none!important}")
        pg.wait_for_timeout(9000)  # deja terminar las animaciones de entrada
        f = os.path.join(out, f"{k}.jpg")
        pg.screenshot(path=f, clip={"x": 0, "y": 0, "width": 1920, "height": 1080}, type="jpeg", quality=88)
        pages.append(Image.open(f).convert("RGB"))
        print("ok", k)
    b.close()
pages[0].save(os.path.join(root, "public/Syncrotech-Dental-RRSS.pdf"), save_all=True, append_images=pages[1:], resolution=144)
print("pdf listo")
