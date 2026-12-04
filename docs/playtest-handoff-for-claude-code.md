# Stonefang Arena: playtest hand-off for Claude Code (2 Dec 2026)

From: IT (Grok Bot). Nothing in the game code was changed or committed. Full detail: `docs/playtest-2026-12-02.md`, raw data and screenshots: `logs/playtest-2026-12-02/`.

## What I did
- Played 15 full games through the real UI (5 each: Thunderclaw, Emberkin, Chrononauts), `?theme=carved`, fullscreen 1920x1080 on the MSI monitor, Normal Rival, different seed each game.
- One fixed "sensible human" strategy: buy best affordable card by Strike-equivalent, keep ~2 Attack cards per Action, play everything each turn.
- Neutral is not selectable (picker only has dino, ember, chrono), so 3 tribes.
- Also ran engine sims: 300 games/tribe/level with the same strategy, `balance.js 500`, and 2400 AI-vs-AI games for first-player advantage.
- Zero console errors, exceptions, failed loads, stalls or illegal moves in all 15 games.

## Results
| Tribe | UI wins (Normal) | Sim win% Easy / Normal / Hard |
|---|---|---|
| Thunderclaw | 2/5 | 47 / 38 / 23 |
| Emberkin | 1/5 | 54 / 37 / 26 |
| Chrononauts | 5/5 | 83 / 66 / 41 |

AI-vs-AI is balanced (about 50% each), so the gap is in how easy each tribe is for a human. Median game is 7 rounds.

## Balance findings (most important first)
1. **First player wins 59%** (AI-vs-AI). With the human strategy: Thunderclaw 47% first vs 29% second, Emberkin 49 vs 26, Chrononauts 74 vs 59. 5 starting Amber buys a Strike-5 card (Spinosaurus / Mammoth Rider) on turn 1 for 7-8 damage immediately.
2. **Chrononauts is too easy by just playing everything.** Sharpen was 131 of its Strike in 5 games; Hourglass Oracle (Sharpen 3, cost 5) was bought first in 3 of 5.
3. **Normal Rival Chrononauts duds out.** In 2 of 5 games it bought only Actions and dealt 0 Strike for 8-9 turns. Sim: it ends with zero Attack cards in 4.2% of AI-vs-AI games (50/1200). Thunderclaw and Emberkin never do. The Rival buy valuation over-weights Actions for this tribe.
4. **Emberkin is hardest.** Ember Hoard averaged ~1.4 Strike per play (36 in 25 plays) because Amber is spent each turn; the Gather-heavy build did not turn into damage. It lost all 3 games vs a Thunderclaw Rival. A Storm Caller opening with no Attack cards lost seed 24.
5. **Cheap buffs carry the game.** Sharpen/Rally were most of the damage. Pteranodon (10 buys) and Rift Drifter are staples. Scarred Tyrant (cost 7) was never bought by either side.
6. "Draw 1" often returns nothing early (small decks): 24 / 24 / 81 times for Thunderclaw / Emberkin / Chrononauts. Not a bug, but Echo Seer and Dilophosaur Ally text is often dead early.
7. Meteor only mattered in 5 of 15 games (round 8+).

## Suggested fixes
- AI: Chrononauts Rival must have at least one Attack card by turn 3.
- Give the second player +1 Amber, or soften the turn-1 Strike-5 spike.
- Emberkin: let Hoard count Amber spent that turn, or add a cheap Strike-focused Ember card.
- Chrononauts: consider capping Sharpen stacking / Time Thief extra plays, if not intended.

## UI bugs
- **Start screen "How to play" panel is clipped at 1920x1080** (panel bottom at y=1156 of 1080; meteor line off-screen; no scroll hint). Screenshot: `logs/playtest-2026-12-02/games/dino-2-start-monitor.png`.
- **"YOUR TURN" banner draws over the coin flip and over a card sheet** opened in the first second of a turn.
- **Burn can destroy your only card** on turn 1 (e.g. Ember Hoard), leaving an empty deck. Allowed by rules; consider a warning or blocking it.
- **At 1024x560** market cards shrink to ~65 px with unreadable text while hand cards stay huge, and the card sheet's Close/Buy buttons fall below the fold (y up to 572 of 560). Screenshots: `logs/playtest-2026-12-02/probe/1024x560-board.png`, `1024x560-sheet.png`.
- Tribe hover tooltip on the start screen covers the title.
- Small text: flavour text and Ally strip are ~9-10 px at 1080p (legible, but small). Board is scaled x1.35 and fits fine otherwise; the End Turn button is 8 px from the bottom.

## Testing notes
- The old `tools/ui_playtest.js` runs at 430x900, which never triggers `desk` layout (needs hover:hover, pointer:fine, width >= 700). Use `tools/ui_playtest_carved.js` for desktop.
- Re-run: `tools/ui_playtest_carved.js <dino|ember|chrono> <seed> <outPrefix> [--visible --pace=1] [--size=WxH] [--level=hard]`; `node tools/playtest_analyze.js logs/playtest-2026-12-02/games`; visible batch via `logs/playtest-2026-12-02/run-all.sh`.
- New files (uncommitted): `tools/ui_playtest_carved.js`, `playtest_analyze.js`, `playtest_strategy_sim.js`, `ui_probe_sizes.js`, `ui_probe_burn_takeback.js`, plus the two docs above and `logs/playtest-2026-12-02/`.
