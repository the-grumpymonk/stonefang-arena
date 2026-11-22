# Decisions

Newest first. If something here conflicts with a chat in Claude, ChatGPT or GrokBot, **this file wins**.

## 2026-11-22
- **The repo is the single source of truth.** Claude, ChatGPT and GrokBot all read from and write to `the-grumpymonk/stonefang-arena`. A chat history is never the official version.
- **Rules: quick deck-builder** (design.md v1). Buy cards with Amber, deal Fang damage, 5–7 minute matches. There are no creatures with power/toughness and no keywords like Trample.
- **Platform: mobile web app** in `game/`, hosted on GitHub Pages. No Unity, Unreal or Godot.
- **Art: GrokBot generates painterly art from `docs/card-art-prompts.md`.** Raw art is saved to `art/raw/<card-name>-art.png`, at 3:2 landscape with no text and no frame.
- **The game draws the card frames and text in code.** Art goes in the art window only, so stats can change without regenerating images. Mockups with baked-in text, like `art/cards/scarred-tyrant-card.png`, are reference only.
- **Tyrant King is renamed Scarred Tyrant** to match the first finished art. Its stats stay the same: cost 7, Fang 8, Ally +3 Fang.
