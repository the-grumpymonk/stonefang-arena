# Decisions

Newest first. If something here conflicts with a chat in Claude, ChatGPT or GrokBot, **this file wins**.

## 2026-11-22 — autonomous team rounds 2–4
- **First player: seeded coin flip** (shown on screen); first turn draws 3. ChatGPT (design owner); no dissent.
- **Code structure:** `game/engine.js` (pure rules, seeded RNG, AI) + `game/ui.js` + `game/index.html`, classic scripts, works from file://; `node --test tests/`. Claude; no dissent.
- **Balance v1.1:** Fire Starter Amber 2→3, Ember Shaman Amber 2→3, Bone Totem Amber 2→3, Bow Hunter Fang 3→4, Rift Drifter cost 1→2, Echo Seer cost 2→3. Target 42–58% win rate per tribe in AI-vs-AI sims (`tools/balance.js`). 3–0.
- **Art:** signature-card art added for Hatchling, Fire Starter, Lost Traveler (GrokBot). Other cards use drawn tribe scenes until art exists.

## 2026-11-22 — autonomous team round 1 (ChatGPT, Claude, GrokBot; majority rules)
- **Name: Stonefang Arena** (title); *Primordial* stays as world/subtitle and repo name. Unanimous on title.
- **Purge:** owner chooses 1 Amber Chip or Bone Club from hand, deck or discard (not in play); none eligible = no effect; AI auto-picks. 3–0.
- **Market supply:** cost-band rule (cost 1–2 ×3, 3–4 ×2, 5+ ×1) computed from cost; no per-card `copies`. 2–1 — *dissent GrokBot: wanted optional override.*
- **Rules constants:** `RULES` object in `game/engine.js`; no rules.json. 3–0.
- **Tribe ids:** keep `dino/ember/chrono/neutral` internally; display names in UI. 2–1 — *dissent GrokBot: wanted rename to tribe names.*
- **Zoom:** enforce no-zoom on mobile (touch-action + gesture block). 2–1 — *dissent GrokBot: wanted zoom allowed for accessibility.*
- **Local play:** must work from file:// (classic scripts, no fetch/modules, offline fonts). 3–0.
- **Turn rules:** Play All + individual play; Fang hits only on End Turn; Amber/Fang reset each turn; heal cap 25; drawn cards playable same turn; may end turn with cards in hand. 3–0.
- **Scarred Tyrant mockup** stays in `art/cards/`, reference only. 3–0.
- **Trade dress:** original terms and frames; no MTG naming/templating. 3–0.
- **Hosting/deploy:** out of scope until Ric decides. 3–0.
- Stray screenshots `s1/s3/s4.png` moved from repo root to `docs/team/screens/` (non-shipping).

## 2026-11-22
- **The repo is the single source of truth.** Claude, ChatGPT and GrokBot all read from and write to `the-grumpymonk/stonefang-arena`. A chat history is never the official version.
- **Rules: quick deck-builder** (design.md v1). Buy cards with Amber, deal Fang damage, 5–7 minute matches. There are no creatures with power/toughness and no keywords like Trample.
- **Platform: mobile web app** in `game/`, hosted on GitHub Pages. No Unity, Unreal or Godot.
- **Art: GrokBot generates painterly art from `docs/card-art-prompts.md`.** Raw art is saved to `art/raw/<card-name>-art.png`, at 3:2 landscape with no text and no frame.
- **The game draws the card frames and text in code.** Art goes in the art window only, so stats can change without regenerating images. Mockups with baked-in text, like `art/cards/scarred-tyrant-card.png`, are reference only.
- **Tyrant King is renamed Scarred Tyrant** to match the first finished art. Its stats stay the same: cost 7, Fang 8, Ally +3 Fang.
