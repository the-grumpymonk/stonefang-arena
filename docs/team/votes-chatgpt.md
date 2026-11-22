# ChatGPT votes

1. **Fix scope:** Fix the AI-turn purchase guard, enforce the viewport zoom lock already declared in the meta tag, and replace the current implicit Purge behavior with the rule below. Treat all three as release blockers.

2. **Purge:** Purge exactly one Amber Chip or Bone Club from your own deck, discard, or hand; the player chooses. Show eligible cards in a small picker; if none exist, Purge does nothing.

3. **Market supply:** Use the cost-band rule: costs 1–2 have 3 copies, 3–4 have 2, and 5+ have 1. It is simple, visible in design.md, and gives expensive finishers real scarcity.

4. **Rules source:** Use a `RULES` constant in `game/engine.js`, exported with the engine and shared by the browser script. Do not add `rules.json`; file:// compatibility and a dependency-free engine matter more here.

5. **Tribe IDs:** Keep `dino/ember/chrono/neutral` as internal IDs, while all player-facing copy uses Thunderclaw, Emberkin, Chrononauts, and Wild. This avoids needless code churn.

6. **Hosting:** Out of scope for v1. Recommend GitHub Pages only after the file:// build and Node tests are accepted; it must remain a no-build static deployment.

7. **Local play:** Require direct file:// play in Chromium, with classic scripts, no fetch, no module imports, and no network-required font or art dependency for core play.

8. **Scarred Tyrant mockup:** Leave `art/cards/scarred-tyrant-card.png` in place and label it in documentation as a reference-only mockup. Use `art/raw`/the rendered asset as the source for the card art window.

9. **Turn UX and edge rules:** Keep **Play All** as the primary shortcut, but retain individual play. Purge is chosen; Fang strikes only when ending the turn; Amber and Fang reset each turn; healing caps at 25; drawn cards may be played that turn; players may end with cards in hand.

10. **Name:** Use **Stonefang Arena** as the game title and **Primordial** as the world/subtitle (for example, “Stonefang Arena: Primordial”). It preserves the established identity while following the newer product name.

11. **Trade dress:** Use original terminology, icons, layout, frames, and rules language. Avoid Magic-specific names, mana/color-pie cues, tap symbols, card-template proportions, and phrasing that implies Magic compatibility.

## Proposed changes

- Make Purge target selection explicit, including hand, deck, and discard; never silently remove the first eligible card.
- Add a compact turn-rules reference that states the reset, heal cap, draw, Fang, and hand-end rules.
- Set `HP = 25`, meteor start at round 8, and first-player draw at 3 as engine constants covered by tests.
- Keep the cost-band market counts and verify the full trade deck composition in a test.
- Keep Scarred Tyrant at cost 7, Fang 8, Ally +3 Fang; it should be the marquee late-game finisher.
- Preserve tribe silhouettes: notched bronze/scaled jungle, hewn ochre/firelit cave, and prismatic starfield/time rings.
- Favor bold, readable effect icons and high-contrast card text over dense flavor text on mobile.
- Treat Amber Shard as the only unlimited supply pile and keep it deliberately modest at cost 2 for Amber 2.
