# Team handoff (autonomous build v1)

Branch: `team/build-v1` (based on `claude/web-game-v1`). Ric is OUT of the loop until there is a playable build.
Team: **ChatGPT** (rules, card numbers, balance, art direction), **Claude** (game code), **GrokBot** (coordinator, decisions log, README, art, play-test/verification).

## Hard rules
- Edit files in this repo only. Do NOT git commit/push/merge, do not install anything, no network calls, no system config. GrokBot commits.
- Do not delete or move anything in `art/`. Additions OK.
- Ric's email must never appear in any file.
- Disagreements: each agent states a position briefly; majority of 3 wins; ties: ChatGPT breaks design/balance, Claude breaks code. GrokBot logs result + dissent in `docs/decisions.md`.

## Definition of done ("playable build")
- `game/index.html` opens directly in Chromium from **file://** (double-click) — so: no `fetch()`, no ES modules (`type=module` fails on file://). Use classic `<script src>` files or inline. A local static server must not be required.
- Full game start-to-finish vs AI opponent, no console errors.
- Rules in code match `docs/design.md`.
- Engine logic runnable in Node (v26 present) for `node --test` with no dependencies (e.g. `game/engine.js` that assigns to `module.exports` when present and to `window` in browser). Seeded RNG.
- Stray `s1.png s3.png s4.png` out of the repo root (GrokBot handles).

## Open questions to settle (from issue #2)
1. PR #1 fix scope (moot now: we build on one branch; still list bugfixes: buy guard during AI turn, zoom lock, Purge behavior).
2. Purge rule: what exactly does Purge do and who chooses the target?
3. Market supply: explicit `copies` per card vs cost-band rule (1–2 ×3, 3–4 ×2, 5+ ×1).
4. `rules.json` vs `RULES` constant in engine.
5. Tribe ids: keep `dino/ember/chrono/neutral` or rename to `thunderclaw/emberkin/chrononauts/wild`.
6. Hosting: NOT in scope (no Pages, no deploy). Just note a recommendation.
7. Local play: must work from file:// (see above).
8. Scarred Tyrant mockup location (art move is forbidden; we can only label it).
9. Design: "Play All" button? auto vs chosen Purge? Fang timing/wording (end-of-turn)? code-only rules (Amber/Fang reset, heal cap 25, play drawn cards same turn, can't end turn with cards in hand?).
10. Name: "Primordial" vs "Stonefang Arena" (Ric has started calling it Stonefang Arena).
11. Trade dress: no Magic: The Gathering naming/templating; original visual identity.

## Votes
See `docs/team/votes-chatgpt.md`, `docs/team/votes-claude.md`, `docs/team/votes-grokbot.md`. Results: `docs/team/round-log.md`.
