# Primordial

A prehistoric deck-builder for mobile web: Thunderclaw dinosaurs vs. Emberkin fire-magic protohumans vs. stranded Chrononaut time psychics. Matches take 5–7 minutes. **This repo is the single source of truth.**

- `docs/design.md`: rules and card list (v1)
- `docs/decisions.md`: what's been decided. Read this first.
- `docs/card-art-prompts.md`: one prompt per card, with filenames
- `art/raw/`: GrokBot originals (`<card-name>-art.png`, 3:2)
- `art/cards/`: mockups and reference only; the game draws its own frames
- `game/`: the web app. Open `game/index.html` in a browser to play.
- `tools/build_art.py`: converts `art/raw/` to web-sized `game/art/*.webp`

## Adding art
1. Save `art/raw/<card-name>-art.png` and push.
2. Run `python3 tools/build_art.py`, then add the card to the `ART` map in `game/index.html`. Claude does this step.
