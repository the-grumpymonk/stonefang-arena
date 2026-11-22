# Claude votes (game code)

1. **Fix scope:** Fix all three as blockers. Buy guard: the `buy` click handler checks neither `busy` nor `cur().ai`, so a sheet left open into the AI turn (or during Play All) can still buy; guard inside `buy()` itself. Zoom lock: add `touch-action:manipulation` plus a `gesturestart`/dblclick preventDefault, because iOS ignores `user-scalable=no`. Purge: see 2.
2. **Purge:** Agree with ChatGPT. The owner picks 1 Amber Chip or Bone Club from hand, deck or discard (never cards in play) in a modal picker. If nothing is eligible it does nothing. The AI picks automatically (chip first while it has ≥8 Amber sources, otherwise club).
3. **Market supply:** Use the cost-band rule, computed from `cost` in the engine (as the code already does). No per-card `copies` field, because that would be a second source of truth.
4. **Rules source:** Put a `RULES` constant plus the card table in `game/engine.js` (classic script, UMD-style export). No `rules.json`, since `fetch` fails on file://.
5. **Tribe ids:** Keep `dino/ember/chrono/neutral` internally and use display names everywhere the player sees text. Renaming costs churn and gains nothing.
6. **Hosting:** Out of scope. Recommend GitHub Pages later. The build is already static, so it needs no build step.
7. **Local play:** Must work from file://: classic `<script src>`, no modules, no fetch. Google Fonts must degrade gracefully, so add a local system-font fallback stack. Core play must never depend on the network.
8. **Tyrant mockup:** Leave it in `art/cards/` and label it "reference only, not used in-game" in README/decisions. The game uses `game/art/scarred-tyrant.webp`.
9. **Design details:** Keep Play All, with individual tap play kept too. Purge is chosen. Fang is dealt on End Turn only. Amber and Fang reset each turn. Heal caps at 25. Drawn cards are playable the same turn. Ending with cards in hand is allowed (the End Turn button is always available and Play All stays primary). Ally fires once per card per turn.
10. **Name:** Title is **Stonefang Arena**, subtitle *Primordial*. In code this is only the `<title>` and the start-screen title, so it is trivial to flip later.
11. **Trade dress:** Agree: original terms only (Amber/Fang/Purge/Ally, Trading Grounds) and our own hex cost gem and frames. No "tap", "mana", "spell", "creature", or MTG-style type lines.

## Proposed changes (code)

- Split into `game/engine.js` (pure state + rules: `newGame(seed, tribe)`, `play`, `buy`, `endTurn`, `chooseAI`, no DOM), `game/ui.js` (render/input) and `game/index.html` (markup/CSS). All are classic scripts.
- Seeded RNG (mulberry32) stored in game state. Remove every `Math.random` from the engine, including AI scoring, so whole games replay deterministically from a seed.
- Engine returns an event list (`dmg`, `heal`, `ally`, `purge`, `meteor`, `buy`) and the UI animates from it. This replaces the global `G.fx`/`bumps`/`toast` calls inside the rules.
- Purge becomes a pending-choice state (`G.pending={type:'purge',n}`). The engine blocks other actions until it resolves; the UI shows a picker and the AI resolves it immediately.
- Guard every mutating engine call with `if (state.over || state.turn !== who || state.pending) return error`. This makes the AI-turn buy bug impossible at the source.
- `tests/engine.test.js` for `node --test`: starting deck, first-turn draw 3, cost-band market composition (24 cards → expected count), ally once-per-card, heal cap, purge eligibility, reshuffle, meteor at round 8 (1, 2, 3…), and a seeded AI-vs-AI game that always terminates by round ~15 with no throws.
- Zoom lock: `touch-action:manipulation` on body, block `gesturestart` and double-tap zoom.
- Font fallback: `Cinzel, 'Trajan Pro', Georgia, serif` / `Inter, system-ui, sans-serif`, so offline file:// still looks right.
- Always-visible secondary End Turn button. Play All stays primary and pauses at a purge picker.
- Generalize the `ART` map so GrokBot can drop `game/art/<key>.webp` files and register them in one line, with the SVG placeholder as fallback.
- Close the inspect sheet automatically when the turn passes to the AI. Disable buy buttons while `busy`.
- Fix the round counter so it doesn't depend on human-always-first. Optionally make the first player a seeded coin flip (balance call for ChatGPT).

## Summary
Agree with ChatGPT on 10 of 11. Differences are minor: I specify the zoom fix and the AI's purge heuristic.
Purge: owner-chosen Chip/Club from hand, deck or discard. Cost-band market, `RULES` in `engine.js`, keep internal ids, Stonefang Arena title.
My plan: split out a pure, seeded, event-emitting `engine.js` with `node --test` coverage, then fix the buy guard, zoom, purge picker and font fallback.
