# Decisions

Newest first. If something here conflicts with a chat in Claude, ChatGPT or GrokBot, **this file wins**.

## 2026-11-29 (night, later) — Resources are objects; Characters Gather (Ric + Claude)
- Creatures and people shouldn't be Resources. **Resources are objects:** starter Amber Chips and the shop's Amber Shards only.
- **Gather N:** some Characters and Actions put N Amber Chips into your hand for next turn's Buy phase. The Chips burn when used and count toward the hand cap.
- Gathering is a tribe trait (Emberkin most, Thunderclaw least). Card list rework to follow.

## 2026-11-29 (night) — Table layout (Ric + Claude)
- **The Rival has their own side of the table:** deck, cards in play and discard pile, above the center.
- **The shop is dealt into the center** one card at a time during your Buy phase and slides away after. The top Trading Grounds strip is gone.
- **Spent Resources leave play when buying ends** (Chips burn, others to discard) but still count for Ally.
- Selected cards keep their place in your hand; your shuffle plays at the start of your next turn; the button always says "Attack for N!".
- Rebalanced: Storm Caller Draw 1, Psi Lancer Strike 4, Pteranodon Ally Strike 2 → 51.5 / 50.9 / 47.6%.
- **Open question (Ric):** creatures like Pteranodon shouldn't be Resources. Options under discussion: Resources are objects only, or Amber becomes fixed income per turn.

## 2026-11-29 (late) — Three phases and card types (Ric + Claude)
- **Turns have three phases: Buy → Action → Attack.** Cards are typed Resource, Action or Attack (Characters and Spells, labels only for now) and only play in their phase. Ric picked: bought card goes to hand; unplayed cards stay in hand; base effects match the type, Allies can be anything.
- **Tribe mix:** Thunderclaw attack-heavy, Emberkin a blend, Chrononauts action-heavy.
- **The discard pile is shuffled back into the deck every turn**, with shuffle and draw animations.
- **Rewind now takes a card played this turn** back to hand (the discard is always empty now). Rewind cards are excluded so it can't loop.
- **Trading Grounds cut to 4 slots** (Ric). During the Buy phase they show in the play area; played Resources stay raised in the hand.
- **No Play All button**; one button steps through the phases and ends the turn.
- **Balance v1.5:** 50.2 / 49.8 / 50.0%, median 8 rounds. *ChatGPT (balance owner) has not reviewed.*
- **New art:** Brachiosaurus, Triceratops, Pteranodon, Hatchling, Amber Chip, Bone Club, a Neutral frame, tribe pictures on the start screen, and a card back.

## 2026-11-29 (evening) — Single-use starters, one buy into play, Rewind, Strike (Ric + Claude)
- **Amber Chips and Bone Clubs are single use:** they burn at the end of the turn they're played. Start with 8 Chips + 4 Clubs. Ric: trade-ins didn't make sense.
- **One buy per turn; the bought card goes straight into play.** One buy stops self-paying loops (an Amber card refunding its own cost).
- **Trade-ins removed.** Amber Shards stay reusable.
- **Chrononauts: Purge → Rewind** (take a card from your discard into your hand). Purge lost its point once starters burn themselves.
- **"Wild" → "Neutral"** for the tribe-less cards (Amber Chip, Bone Club, Amber Shard). Ric, 2026-11-29.
- **"Fang" → "Strike"** on screen: Fang only fit Thunderclaw. The internal field name stays `fang`.
- **Balance v1.4:** HP 38, Hatchling Strike 1, Rift Drifter Strike 3, Sabertooth Ally Heal 2. 48.8 / 52.5 / 48.7%, median 7 rounds. *ChatGPT (balance owner) has not reviewed.*
- **Look:** painted tribe frames, new SVG icons (gem, impact burst, heart, cards, rewind clock, tribe sigils), Barlow Condensed lettering.

## 2026-11-29 — Trade-ins and Draw 3 (Ric + Claude) *(superseded the same evening)*
- **Every buy trades in:** it burns one Amber Chip or Bone Club for good (Amber Shards too). You choose Chip or Club, and the card comes from your discard first, then deck, then hand. If only one kind is left it's automatic; with none left the buy just adds the card. The AI uses the Purge heuristic. Ric: with Draw 2 a growing deck made buying a penalty; burning starters is good *as long as other cards make Amber*.
- **Draw 3 each turn,** hand cap 7. Openers: 3 for the first player, 4 for the second. Supersedes Draw 2.
- **Balance v1.3:** Compy Swarm Ally gains Amber 1 (Thunderclaw needs some Amber to replace burned Chips). Cave Painter Ally gains Fang 1. 1000 games per matchup: Thunderclaw 50.9% / Emberkin 49.3% / Chrononauts 49.9%, median 7 rounds. The AI still plays every card. *ChatGPT (balance owner) has not reviewed.*

## 2026-11-28 (later) — Draw 2 (Ric + Claude) *(superseded by 2026-11-29)*
- **Draw 2 each turn** instead of drawing back up to 5, so holding a card can be a real choice. Opening hands: the first player draws 3 on the game's first turn and the second player draws 5 on theirs. The turn draw never takes a hand above **7** (no discard step needed).
- Ric: with draw-up-to-5, unusable Amber always gets played and games come down to random draws.
- **Balance is open.** Sim (500 games per matchup, AI plays every card): Thunderclaw 54% / Emberkin 64% / Chrononauts 32%, median 11 rounds (was 6). Lower HP (18–20) or draw 3 shortened games but didn't close the tribe gap. The AI never holds cards, so the sim doesn't yet measure the strategy this rule is for. *ChatGPT (balance owner) has not reviewed.*

## 2026-11-28 — Ric play-test (Ric + Claude)
- **Own-tribe Trading Grounds:** each player buys only from a market of their own tribe's cards (+ Amber Shard). Ric: buying the other tribes' cards made no sense.
- **Bought cards go on top of your deck** (drawn next turn), with a fly-to-deck animation and a clickable deck/discard viewer. Ric: cards "disappearing" into the discard was confusing.
- **Unplayed cards stay in hand;** each turn you draw back up to 5 *(superseded: Draw 2, above)*. Ric: unplayed cards shouldn't be thrown away.
- **Take-back:** drag a played card back to hand (or tap it, then Take back). Buying, drawing or purging locks cards in.
- **Balance v1.2** to fit the above: Fire Starter/Ember Shaman/Bone Totem Amber 3→2, Rift Drifter cost 2→1. 53.3 / 50.4 / 46.4%. *ChatGPT (balance owner) has not reviewed yet.*
- **UI:** turn guide (Play → Buy → End Turn), drag-to-play, desktop layout scaled to the window, hover explanations, distinct Amber Chip / Bone Club looks, Rival's purchases shown during their turn.
- Floated, not decided: a board-style redesign where creatures stay in play and attack.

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

## 2026-11-29: Gather built; lore text; no-cost frames

- Tribe Resources became Gather cards (Characters or Actions that put Amber Chips into your hand). Balance v1.6.
- Card text box: type at the top, effect icons, then a line of lore. Rules live in the tap/hover popups.
- Icons: one flat colour each with a black outline.
- Cost-0 cards use the `frame-<tribe>-nocost` frames.

## 2026-11-30: Amber bowl, no starting deck, tribe play limits (Balance v2)

- Problem: late hands filled with Amber cards with nothing to spend them on, and turns were "dump your whole hand".
- Amber is gems in a bowl, not cards: start with 5, +1 each turn, carries over, max 10. Gather adds to the bowl.
- No starting deck: every card is bought. One buy per turn, to hand. The signature card is always in stock for 1.
- Play limits per tribe (the tribe's special rules, shown on the selection screen): Thunderclaw 1 Action / 2 Attacks, Emberkin 2 / 2, Chrononauts 3 / 3. A single shared limit made Chrononauts unwinnable.
- Action cards clear to the discard when the Action phase ends. The deck only nudges when you draw.

## 2026-12-01: Actions set up Attacks; hand max 5 (Balance v2.1)

- Actions and Attacks felt the same because Action Ally bonuses gave Strike. Now only Attacks give Strike; Actions give Rally (each later Attack +N), Sharpen (next Attack +N) and Extra Attack plays, plus Draw/Heal/Gather/Rewind.
- Hands stacked up (4 cards in per turn vs 3–4 plays). Hand max is now 5 for drawing. Ric chose: no auto-discard, a full hand just doesn't draw.

## 2026-12-01: Signature card to start, not sold (Balance v2.2)

- Exploring clogged hands showed an Amber trap: +1 income exactly bought the 1-cost signature card every turn, so decks filled with signature cards and never saved.
- Ric: each player starts with one signature card (drawn turn 1) and signature cards aren't in the shop. They now cost 0 and use the no-cost frame.
- Time Thief (Chrononauts "Draw 1, play 2 more cards") was drafted, then paused: it wouldn't have fixed the trap. The engine keeps the generic `more` effect for it.

## 2026-12-01: Playtest pass (Balance v2.3)

- From Ric's playtest notes: a round Amber bowl on the left (Strike stays on the right), a phase banner, play-limit slots in the play area, a type marker on cards (red-bronze fang = Attack, teal spiral = Action), a two-sided coin with tribe sigils, no seed shown, and dragging works from the illustration.
- Late decks had no use for cheap cards. Ric chose **burning** over upgrades or self-replacing cards: 1 Amber, Buy phase, from your hand, once per turn, on top of the buy (replacing the buy would make burning rarely worth it).
- The Rival was too easy. Added **Easy / Normal / Hard**. The planning AI alone beat the old AI only about 58%, so Normal and Hard also get a small Amber head start (+1 / +4); Hard beats Easy about 76%.
- **Compy Swarm** became Ric's breeding swarm; with the old Ally removed, it doesn't snowball in sims.
- **Time Thief** returned as "Gather 1, +1 play" now that dilution has an answer.
- Sound effects, music and a per-tribe special rule are next.

## 2026-12-01: Compy stacks, buffed numbers, sound and music

- Compy Swarms of the same kind show as one stack with a ×N count, in hand and in play (tap plays one).
- Buffed cards show the change on the card: the base Strike is crossed out with the new number beside it. In hand, Attack cards preview pending Rally and Sharpen.
- Sound and music are synthesized (Web Audio), not recorded, so there's nothing to license or download and the game still runs from a file. Ric asked for each tribe to have its own consistent music, so each theme is a fixed, written-out loop.

## 2026-12-01: Playtest notes round 3 (Balance v2.4)

- One popup per Ally bonus ("Ally: Sharpen +2") instead of two, to cut on-screen text.
- The meteor became a track in the play area's header: it drifts toward the impact rounds, with each round's damage marked below. It first had its own row, which squeezed the play area; cards there now also shrink to fit the room.
- Clearer tribe blurbs: Thunderclaw "huge hitters, worth saving up for"; Emberkin "rich in Amber".
- Ric's Ember Hoard: "Strike 1 for every 2 Amber, rounded up", chosen over spending the bowl so players want to keep Amber. It then became Emberkin's signature in place of Fire Starter; that needed its Ally bonus removed to stay balanced.
- Pass and play now; online play with room codes (peer-to-peer, sending moves only) is next.
- Coin: Ric wanted a real "head", so heads is a triceratops skull and tails an ankylosaurus tail club, with a longer toss.
- Future tribes to design later: Anunnaki (frequency-wielding, god-like, Egyptian/Babylonian/Assyrian look) and Reptilians (underground, deceptive, at war with the Anunnaki over Earth).

## 2026-12-02: Carved look, phase button, no coach (Balance v2.5)

- Ric picked the **Carved** direction (`?theme=carved`): every panel wears a card frame's own stone rim; your side your tribe's stone, the Rival's theirs. Gritty v2 was rejected as not cohesive.
- The bottom End Turn button is gone. The Strike badge became the **phase button**: it names the phase you're in (**Buy**, **Prepare**, **Attack**) with what to expect under it (Amber to spend, buffs, Strike) and what pressing it does. It goes green, yellow, red as the turn moves on, and grey on the Rival's turn. The middle phase is "Prepare" (Ric preferred it to "Act"); the card type is still "Action".
- The coach bar is gone. Its jobs moved to the button, hover tips, toasts and a slower Rival turn: each card the Rival buys or plays is shown big in the middle first, then moves to its side; "Your Turn" says what the Rival did to you.
- Each side of the table is one panel (name line on top, cards under it). On your turn the Rival's side folds to its name line, with its pile counts in it.
- **Going second gets +1 Bonus Amber**, shown at the coin flip. In sims the first player won 57.9% before, 49.8% after. A free cost-1 card was the other idea; it overshot (44.8%) and Emberkin and Chrononauts have only one cost-1 card each.
- Tall windows (like a 922x910 browser) put the bowl and button under the cards, so the market gets the full width.
- Ric found the animations too fast all around. Every animation and pause now runs through one pacing number (`PACE` in ui.js, `--pace` in CSS), set to 1.7x the old speed; `?pace=N` tries others. A Rival turn now takes about 15-20 seconds.
- Effects no longer land all at once. Each card's effects take turns on one timeline (card, then each gain, heal or buff, about a second apart), and the numbers in the bars, bowl and button change only when their pop-up shows.
- The **meteor is now a meteor shower** (Ric: one meteor can't hit more than once). On the track it's a lead meteor with two smaller ones behind it, each with a tapered tail and a slow glow, with no wobble. It grows and warms up 2 rounds before it arrives. When it hits, a few meteors streak from the track into whoever it hits.
- **Tutorial** button on the start screen; it glows until you've finished it once (`localStorage stonefang.tutDone`). It starts a guided game as the Thunderclaw against an Easy Emberkin Rival. You go first, and the market is set to Raptor Pack, Pteranodon, Triceratops and Compy Swarm. Tips with a highlight ring walk through two turns: buy Raptor Pack, attack, Ally bonus, the Rival's turn, then buy and play Pteranodon to Sharpen. Turn 3 covers burning and the meteor shower, then the game is yours. Skip any time.
- **Pacing pass 2 (2026-12-03).** Ric found the effects too long and too many, and they kept popping after the turn ended. Changes:
  - Each card now gets one pop-up per kind: all of its Strike (Sharpen and Ally included) as one "+3 Strike", then Amber, HP and buffs.
  - Ally bonuses no longer float as text. Instead, the Ally line on the card lights up.
  - Gaps are about half as long, and a backed-up timeline runs at double speed.
  - Pressing the phase button, or ending the turn, drops any pop-ups still waiting and shows the real numbers.
  - The default pace went from 1.7 to 1.3.
  - A Rival turn now takes about 13-20 seconds.
  - A settings screen was considered and skipped for now. Only 3 settings exist, and a text-size option can't enlarge card faces without breaking them.
