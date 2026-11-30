"""Convert art/raw/<name>-art.png into game/art/<name>.webp (web-sized).
Run from repo root: python3 tools/build_art.py"""
from pathlib import Path
from PIL import Image, ImageFilter
raw, out = Path('art/raw'), Path('game/art')
out.mkdir(parents=True, exist_ok=True)
for p in [q for q in sorted(raw.glob('*.png')) + sorted(raw.glob('*.jpg')) + sorted(raw.glob('*.webp')) if not q.name.startswith('frame-')]:
    name = p.stem.removesuffix('-art')
    im = Image.open(p).convert('RGB')
    # Pre-shrink close to the size cards show at, with a high-quality filter: fine ink detail
    # aliases (looks pixelated) when the browser shrinks a large image a lot on the fly.
    w = 540
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=0.6, percent=40, threshold=2))
    im.save(out / f'{name}.webp', 'WEBP', quality=90, method=6)
    # Small copy for cards shown small (market, play area, hand); the browser picks it via srcset.
    sm = im.resize((240, round(im.height * 240 / im.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=0.5, percent=30, threshold=2))
    sm.save(out / f'{name}-sm.webp', 'WEBP', quality=90, method=6)
    print(p.name, '->', out / f'{name}.webp', (out / f'{name}.webp').stat().st_size // 1024, 'KB')
