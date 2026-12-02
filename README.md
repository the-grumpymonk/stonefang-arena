# Stonefang Arena — *Primordial*

A prehistoric deck-builder for mobile and desktop browsers: **Thunderclaw** dinosaurs vs. **Emberkin** fire-magic protohumans vs. stranded **Chrononaut** time psychics. One player against an AI rival; matches take about 5–7 minutes. **This repo is the single source of truth.**

## Play
Open `game/index.html` in a browser — no server, no install, works offline from `file://`.
Play online: https://the-grumpymonk.github.io/stonefang-arena/

1. Play against the Rival (Easy, Normal or Hard) or **2 Players** on one device (pass and play), and pick a tribe. Each tribe has its own rules for how many Actions and Attacks it can play a turn. A coin flip decides who goes first.
2. You start with just your tribe's **signature card** and **5 Amber** in your bowl (+1 each turn, max 10; unspent Amber carries over).
3. **Buy:** buy one card from your **Trading Grounds** (or save up). It goes to your hand, or your discard if your hand is full. You can also drag the **flame** onto a weak card to **burn** it for 1 Amber (once a turn).
4. **Action:** play Action cards to set up your attack (**Rally**, **Sharpen**, extra plays) or to draw, heal, **Gather** Amber and **Rewind** (replay a card).
5. **Attack:** play Characters and Spells for **Strike**, then **Attack** and your Strike hits the Rival. Cards you don't play stay in your hand. Your discards shuffle back into your deck every turn, and two cards of the same tribe in play unlock each one's **Ally** bonus.
6. Each tribe has its own music; mute music or sound effects with the buttons on the start screen or above the play area.
7. From round 8 a **meteor** hits whoever starts a turn, harder each round. First to 0 HP is extinct.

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
