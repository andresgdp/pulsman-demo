"""Prepara la cadena Dubai Ice para el hero a partir de la foto recortada (PNG con transparencia).

Uso:  python tools/rig_cadena.py
Entrada: tools/dubai-ice-recorte.png
Salida:  assets/img/dubai-ice.webp   (foto optimizada)
         assets/js/rig-dubai.js      (eje de la cadena en reposo + puntos de pavé para destellos)

El eje se obtiene de la máscara alfa: centro de cada hebra fila por fila (lados de la U)
y centro por columna en el fondo de la U. Luego se suaviza y se re-muestrea a paso fijo.
"""
import json
import math
import os

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.join(HERE, "dubai-ice-recorte.png")
STEP = 34  # px de la foto entre nodos del eje

im = Image.open(SRC).convert("RGBA")
W, H = im.size
px = im.load()
on = lambda x, y: px[x, y][3] > 128


def runs(y):
    out, s = [], None
    for x in range(W):
        if on(x, y) and s is None:
            s = x
        elif not on(x, y) and s is not None:
            out.append((s, x - 1)); s = None
    if s is not None:
        out.append((s, W - 1))
    return [r for r in out if r[1] - r[0] > 4]


# 1) lados de la U: filas mientras haya dos hebras bien separadas
left, right = [], []
y_split = 0
for y in range(0, H, 4):
    r = runs(y)
    if len(r) >= 2 and r[-1][0] - r[0][1] > 120:
        left.append(((r[0][0] + r[0][1]) / 2, y))
        right.append(((r[-1][0] + r[-1][1]) / 2, y))
        y_split = y
    else:
        break

# 2) fondo de la U: centro vertical por columna, entre las dos hebras
x0, x1 = int(left[-1][0]), int(right[-1][0])
bottom = []
for x in range(x0 + 4, x1 - 3, 4):
    ys = [y for y in range(y_split - 40, H) if on(x, y)]
    if ys:
        bottom.append((x, (min(ys) + max(ys)) / 2))

path = left + bottom + right[::-1]


def smooth(pts, k=5):
    out = []
    for i in range(len(pts)):
        a, b = max(0, i - k), min(len(pts), i + k + 1)
        out.append((sum(p[0] for p in pts[a:b]) / (b - a), sum(p[1] for p in pts[a:b]) / (b - a)))
    out[0], out[-1] = pts[0], pts[-1]
    return out


path = smooth(smooth(path))

# 3) re-muestreo a paso fijo
res = [path[0]]
acc = 0.0
for i in range(1, len(path)):
    (ax, ay), (bx, by) = path[i - 1], path[i]
    d = math.hypot(bx - ax, by - ay)
    while acc + d >= STEP:
        t = (STEP - acc) / d
        ax, ay = ax + (bx - ax) * t, ay + (by - ay) * t
        res.append((ax, ay))
        d = math.hypot(bx - ax, by - ay)
        acc = 0.0
    acc += d
res.append(path[-1])
nodes = [[round(x, 1), round(y, 1)] for x, y in res]

# 4) piedras (pavé): píxeles casi blancos y poco saturados, agrupados en una rejilla de 7 px
cells = {}
for y in range(0, H):
    for x in range(0, W):
        r, g, b, a = px[x, y]
        if a > 250 and min(r, g, b) > 205 and max(r, g, b) - min(r, g, b) < 40:
            cells.setdefault((x // 7, y // 7), []).append((x, y))
stones = []
for pts in cells.values():
    if len(pts) >= 4:
        stones.append([round(sum(p[0] for p in pts) / len(pts)), round(sum(p[1] for p in pts) / len(pts))])

# media anchura de la cadena (para los cortes por tramo)
widths = [r[0][1] - r[0][0] for r in (runs(y) for y in range(0, y_split, 20)) if r]
half = round(max(widths) * 0.85)

os.makedirs(os.path.join(ROOT, "assets", "img"), exist_ok=True)
im.save(os.path.join(ROOT, "assets", "img", "dubai-ice.webp"), "WEBP", quality=90, method=6)

js = (
    "// Generado por tools/rig_cadena.py a partir de la foto recortada de la Cadena Dubai Ice. No editar a mano.\n"
    f"export const RIG = {json.dumps({'src': 'assets/img/dubai-ice.webp', 'w': W, 'h': H, 'half': half, 'nodes': nodes, 'stones': stones}, separators=(',', ':'))};\n"
)
with open(os.path.join(ROOT, "assets", "js", "rig-dubai.js"), "w", encoding="utf-8") as f:
    f.write(js)
print(f"{W}x{H} · nodos {len(nodes)} · piedras {len(stones)} · media anchura {half}px · corte de hebras en y={y_split}")
