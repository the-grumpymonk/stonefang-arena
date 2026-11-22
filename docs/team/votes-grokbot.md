# GrokBot votes (coordinator, README, art, verification)

1. Fix scope: one branch; include all bugfixes (buy guard during AI turn, remove zoom lock, Purge per rule 2). Stray PNGs move to `docs/team/screens/` (not deleted).
2. Purge: player chooses a starter card (Amber Chip / Bone Club) from hand, discard or deck via a small picker; may skip. AI auto-picks Bone Club first once it owns 2+ Fang cards, else Amber Chip. No target → no effect, shown in log.
3. Supply: cost-band rule as default + optional `copies` override per card (fewer required fields to drift).
4. Rules: `RULES` constant in engine (no JSON; file:// can't fetch).
5. Tribe ids: rename to `thunderclaw/emberkin/chrononauts/wild` in one change with CSS + maps (clear for data/art filenames).
6. Hosting: out of scope; recommend Actions workflow publishing `game/` only, later, with Ric.
7. Local play: file:// must work → classic scripts, data as `game/data/cards.js` (window/module.exports).
8. Mockup: leave file in place (art moves forbidden); label non-canon in README + prompts.
9. Design: keep "Play All" as convenience but cards still individually playable; Purge chosen (2); reword Fang as "+N Fang (hits rival at end of turn)"; write all code-only rules into design.md "Enforced rules"; allow ending turn with cards in hand (unplayed cards discard).
10. Name: **Stonefang Arena** (Ric's current name; repo stays `primordial`).
11. Trade dress: no MTG naming/templating; tribe frames original; drop type lines like "Creature — X".

## Proposed changes (mine)
- README: how to play from file://, name, rules summary, team process.
- Log every decision + dissent in decisions.md; per-round summaries on issue #2.
- Headless verification: node --test on engine; full AI-vs-AI simulated games (1000 seeds) must always terminate; chromium --headless screenshot + console-error check.
