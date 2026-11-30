"""Convert art/raw/<name>-art.png (and tribe-*/card-back) into web-sized webps in game/art/.
Run from repo root: python3 tools/build_art.py

Each picture is saved at several widths (<name>-<w>.webp) plus <name>.webp (540).
The game loads the width closest to how big the picture is actually drawn, because
Chrome's GPU drawing shrinks images by skipping pixels, which looks grainy/pixelated."""
from pathlib import Path
from PIL import Image
raw, out = Path('art/raw'), Path('game/art')
out.mkdir(parents=True, exist_ok=True)
WIDTHS = [120, 160, 200, 240, 320, 400, 540]   # keep in sync with ART_W in game/ui.js
for p in [q for q in sorted(raw.glob('*.png')) + sorted(raw.glob('*.jpg')) + sorted(raw.glob('*.webp')) if not q.name.startswith('frame-')]:
    name = p.stem.removesuffix('-art')
    im = Image.open(p).convert('RGB')
    for w in WIDTHS:
        r = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)  # Lanczos from the full-size original each time
        r.save(out / (f'{name}.webp' if w == 540 else f'{name}-{w}.webp'), 'WEBP', quality=90, method=6)
    old = out / f'{name}-sm.webp'
    if old.exists(): old.unlink()
    print(p.name, '->', name, WIDTHS)
