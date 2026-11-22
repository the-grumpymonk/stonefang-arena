# Stonefang Arena — *Primordial*

A prehistoric deck-builder for mobile and desktop browsers: **Thunderclaw** dinosaurs vs. **Emberkin** fire-magic protohumans vs. stranded **Chrononaut** time psychics. One player against an AI rival; matches take about 5–7 minutes. **This repo is the single source of truth.**

## Play
Open `game/index.html` in a browser — no server, no install, works offline from `file://`.
On the Legion: `chromium ~/primordial/game/index.html`

1. Pick a tribe. A coin flip decides who goes first.
2. Tap cards in your hand (or **Play All**) to gain **Amber** and **Fang**.
3. Spend Amber in the **Trading Grounds** (tap a card, then Buy). Bought cards go to your discard.
4. **End Turn**: your Fang hits the Rival. Two cards of the same tribe in play unlock each one's **Ally** bonus.
5. **Purge** lets you remove an Amber Chip or Bone Club forever (you pick which, from hand, deck or discard).
6. From round 8 a **meteor** hits whoever starts a turn, harder each round. First to 0 HP is extinct.

URL options for testing: `?seed=N` (repeatable game), `?autoplay=1&tribe=ember` (AI plays both sides to the end).

## Repo map
- `docs/design.md` — authoritative rules, card table, AI spec, art direction
- `docs/decisions.md` — every decision, with dissent. Read first.
- `docs/team/` — autonomous team handoff, votes and round log; `docs/team/screens/` old screenshots (not shipped)
- `game/index.html` (markup/CSS), `game/engine.js` (pure rules, seeded RNG, AI), `game/ui.js` (rendering/input), `game/art/*.webp`
- `art/raw/` — GrokBot original art (`<card-name>-art.png`, 3:2); `art/cards/` mockups, **reference only, not used in-game**
- `docs/card-art-prompts.md` — one art prompt per card
- `tools/build_art.py` — `art/raw` → `game/art/*.webp`; `tools/balance.js` — tribe win-rate simulator

## Develop
- Tests (Node, no dependencies): `node --test tests/`
- Balance: `node tools/balance.js 500`
- UI play-test (headless Chromium): `node tools/ui_playtest.js ember 42`
- Add art: save `art/raw/<card-name>-art.png`, run `python3 tools/build_art.py` from the repo root (needs Python Pillow), add the key to `ART` in `game/ui.js`. Cards without art show a drawn tribe scene.

## Team
ChatGPT (rules, numbers, balance, art direction) · Claude (game code) · GrokBot (coordination, decisions log, README, art, verification). Disagreements: majority of three; ChatGPT breaks design ties, Claude breaks code ties. Ric approves merges to `main`.
