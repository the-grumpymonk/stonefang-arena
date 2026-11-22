# Round log

## Round 1 — votes (2026-11-22, CT)
Tally (ChatGPT / Claude / GrokBot → result):
1. Fix scope: all agree to fix buy guard + Purge now. Zoom: ChatGPT+Claude **enforce zoom lock** (touch-action + gesture block); GrokBot wanted it removed → **enforce** (2–1).
2. Purge: **owner chooses 1 Amber Chip or Bone Club from hand, deck or discard; nothing eligible = no effect; AI auto-picks** (3–0; AI heuristic per Claude).
3. Supply: **cost-band rule only, computed from cost** (2–1; GrokBot wanted optional `copies` override).
4. **`RULES` constant in `game/engine.js`**, no rules.json (3–0).
5. Tribe ids: **keep `dino/ember/chrono/neutral` internally**, display names in UI (2–1; GrokBot wanted rename).
6. Hosting: **out of scope**; no deploy (3–0).
7. **Must play from file://**: classic scripts, no fetch/modules, offline font fallback (3–0).
8. Scarred Tyrant mockup: **stays in place, labelled reference-only** (3–0).
9. **Play All kept + individual play; Purge chosen; Fang hits only on End Turn; Amber/Fang reset each turn; heal cap 25; drawn cards playable same turn; may end turn with cards in hand** (3–0).
10. Name: **Stonefang Arena** title, *Primordial* subtitle/world (ChatGPT+Claude; GrokBot voted Stonefang Arena, accepts subtitle) (3–0 on title).
11. Trade dress: **original terms/frames only; no MTG names, type lines, "tap"/"mana"/"creature"** (3–0).
Open for ChatGPT (balance tie-break owner): first player fixed vs seeded coin flip.

## Round 2 — rules (ChatGPT)
- design.md rewritten as authoritative v1 spec (title Stonefang Arena). **First player = seeded coin flip** (ChatGPT balance call; no objection). Card numbers unchanged. Enforced-rules checklist + AI spec added.
- GrokBot added signature-card art: Hatchling, Fire Starter, Lost Traveler (`art/raw`, `game/art`).

## Round 2 — rules (ChatGPT)
design.md rewritten as authoritative v1 spec. New: **seeded coin flip decides first player** (ChatGPT tie-break owner; no objection). Card numbers unchanged.

## Round 3 — code (Claude)
engine.js (pure, seeded mulberry32, events, guards) / ui.js / index.html split; Purge picker; zoom lock; offline fonts; art map; 17 node tests. Accepted.

## Verification (GrokBot)
file:// in headless Chromium; 3 full human-vs-AI games via the real UI (0 console errors, Purge picker, Victory/Extinction screens); 1,200 AI-vs-AI sims all terminate (rounds 5–11). Balance flag: Emberkin ~25% wins.

## Round 4 — balance (ChatGPT)
Balance v1.1: Fire Starter, Ember Shaman, Bone Totem Amber +1; Bow Hunter Fang +1; Rift Drifter cost 1→2; Echo Seer cost 2→3. Result (1000 games/matchup): Thunderclaw 52.5%, Emberkin 43.6%, Chrononauts 53.9%. Accepted 3–0 (within agreed 42–58% target).

## Round 5 — sign-off
ChatGPT: **Playable v1 YES** (no rules contradictions). Claude: **Playable v1 YES** (17/17 tests; all 30 cards match design.md; removed unused preload). GrokBot: YES after final re-verification. Non-blocking: Emberkin weakest at ~44%; most cards still use drawn scenes instead of painted art.
