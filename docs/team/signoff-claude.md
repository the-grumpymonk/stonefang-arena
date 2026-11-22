# Sign-off — Claude (game code), final round

**Playable v1: YES**

Blocking issues: none. `node --test tests/` → 17/17 pass. All 30 cards in `CARDS` match the design.md card table (checked by script, Balance v1.1 included); ui.js/tests hardcode no old numbers. `node tools/balance.js 500` reproduces 53.0 / 43.6 / 53.5%.
Fixed: removed the unused `<link rel="preload">` for scarred-tyrant.webp from game/index.html. Rex costs 7, so its art rarely appears early, which caused Chromium's "preloaded but not used" warning.

Non-blocking follow-ups:
- README "Add art": `tools/build_art.py` needs Pillow (`PIL`) and has to be run from the repo root. Neither is stated in the README.
- Emberkin is still the weakest tribe at 43.6% (ember vs chrono 43%). A v1.2 balance pass is optional.
- round-log.md stops at Round 2. Rounds 3–4 and this final round still need entries (GrokBot).
