"""Recorta las piezas raster (posts, fotos, mockups) de los PNG exportados.
Uso: python3 scripts/make-crops.py   -> public/slides/crops/*.png + lib/crops.ts"""
import json, math, sys
SRC = sys.argv[1] if len(sys.argv) > 1 else "public/slides"  # PNG originales de Figma (sin recolorear)
from PIL import Image
Z = {
 "07-vista-general": [(1296,77,440,926.7)],
 "08-grilla-completa": [(1281.3,51.4,193.5,241.2),(1478.9,51.4,193.5,241.2),(1676.5,51.4,193.5,241.2),
   (1281.3,296.7,193.5,241.2),(1478.9,296.7,193.5,241.2),(1676.5,296.7,193.5,241.2),
   (1281.3,542,193.5,241.2),(1478.9,542,193.5,241.2),(1676.5,542,193.5,241.2),(1281.3,787.4,193.5,241.2),
   (1010,566,226,282.5)],
 "09-producto": [(50,300,583.5,730),(672,300,582.4,728),(1293,300,577,395.4)],
 "10-variantes": [(50,488.8,432.9,541.2),(512.5,488.8,432.9,541.2),(975,489,432.9,541.2),(1437.4,488.8,432.6,541.2)],
 "11-lineas": [(50,327.5,563.1,702.1),(683,327.5,563.1,702.1)],
 "12-institucional": [(50,290.3,1820,739.7)],
 "13-educacion": [(765,356.3,540,673.7),(1329,356.3,540,673.7)],
 "15-cirugia": [(50 + i * 383.25, 370, 287, 359) for i in range(5)],
 "16-destacados": [(75 + round(i * 308), 436, 230, 230, "o") for i in range(6)],
 "14-carrusel": [(50,370,287,359),(356.6,370,287,359),(663.2,370,287,359),(969.8,370,287,359),(1276.4,370,287,359),(1583,370,287,359)],
}
out = {}
for key, zs in Z.items():
    im = Image.open(f"{SRC}/{key}.png").convert("RGB")
    out[key] = []
    for i, (x, y, w, h, *mode) in enumerate(zs):
        # solo píxeles completamente cubiertos (sin bordes mezclados con el fondo)
        x0, y0, x1, y1 = math.ceil(x - 1e-6), math.ceil(y - 1e-6), math.floor(x + w + 1e-6), math.floor(y + h + 1e-6)
        name = f"{key}__{i+1}.png"
        piece = im.crop((x0, y0, x1, y1))
        if mode and mode[0] == "o":  # recorte circular con transparencia (destacados)
            from PIL import ImageDraw
            big = Image.new("L", ((x1 - x0) * 4, (y1 - y0) * 4), 0)
            ImageDraw.Draw(big).ellipse((0, 0, big.width - 1, big.height - 1), fill=255)
            piece = piece.convert("RGBA"); piece.putalpha(big.resize(piece.size, Image.LANCZOS))
        piece.save(f"public/slides/crops/{name}", optimize=True)
        out[key].append([name, x0, y0, x1 - x0, y1 - y0])
with open("lib/crops.ts", "w") as f:
    f.write("// Generado por scripts/make-crops.py (no editar a mano)\n")
    f.write("export const crops: Record<string, [string, number, number, number, number][]> = ")
    f.write(json.dumps(out, indent=1) + ";\n")

# El tile 3 de la grilla (08) tiene el folio del slide impreso encima en el PNG exportado.
# Se reemplaza por el mismo post (MultiNeO, variante verde) tomado limpio del slide 10 y reducido.
try:
    src = Image.open(f"{SRC}/10-variantes.png").convert("RGB")
    name, x0, y0, w, h = out["08-grilla-completa"][2]
    src.resize((w, h), Image.LANCZOS, box=(1437.4, 488.8, 1437.4 + 432.6, 488.8 + 541.2)).save(f"public/slides/crops/{name}", optimize=True)
except Exception as e:  # noqa
    print("tile 3 sin reemplazar:", e)
