"""Convert art/raw/<name>-art.png into game/art/<name>.webp (web-sized).
Run from repo root: python3 tools/build_art.py"""
from pathlib import Path
from PIL import Image
raw, out = Path('art/raw'), Path('game/art')
out.mkdir(parents=True, exist_ok=True)
for p in sorted(raw.glob('*.png')) + sorted(raw.glob('*.jpg')) + sorted(raw.glob('*.webp')):
    name = p.stem.removesuffix('-art')
    im = Image.open(p).convert('RGB')
    w = 960
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(out / f'{name}.webp', 'WEBP', quality=82, method=6)
    print(p.name, '->', out / f'{name}.webp', (out / f'{name}.webp').stat().st_size // 1024, 'KB')
