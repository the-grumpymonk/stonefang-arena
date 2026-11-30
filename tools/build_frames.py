"""Turn art/raw/frame-<tribe>.png (blank frame with a solid green art window) into
game/art/frame-<tribe>.webp with the window transparent. Prints the window box as
percentages so ui/index.html can line the art up with it.
Run from repo root: python3 tools/build_frames.py"""
from pathlib import Path
from PIL import Image
OUT_W = 640
FRAME_WIDTHS = [140, 180, 240, 320, 480]
for p in sorted(Path('art/raw').glob('frame-*.png')):
    im = Image.open(p).convert('RGBA'); W, H = im.size; px = im.load()
    xs, ys = [], []
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            spill = g - max(r, b)          # how green this pixel is
            if spill <= 25: continue
            if g > 150 and spill > 110:    # the window itself
                px[x, y] = (0, 0, 0, 0); xs.append(x); ys.append(y); continue
            # edge pixel: fade it out in proportion to its greenness and remove the green tint
            alpha = max(0, min(255, 255 - (spill - 25) * 255 // 85))
            px[x, y] = (r, max(r, b), b, alpha)
    out = Path('game/art') / (p.stem + '.webp')
    im.resize((OUT_W, round(H * OUT_W / W)), Image.LANCZOS).save(out, 'WEBP', quality=88, method=6)
    # smaller copies: the game loads the one closest to the drawn size (see FRAME_W in game/ui.js)
    for w in FRAME_WIDTHS:
        im.resize((w, round(H * w / W)), Image.LANCZOS).save(Path('game/art') / f'{p.stem}-{w}.webp', 'WEBP', quality=88, method=6)
    x0, y0, x1, y1 = min(xs), min(ys), max(xs) + 1, max(ys) + 1
    print(f'{p.name} -> {out} {out.stat().st_size // 1024} KB; window left {100*x0/W:.2f}% top {100*y0/H:.2f}% '
          f'width {100*(x1-x0)/W:.2f}% height {100*(y1-y0)/H:.2f}%')
