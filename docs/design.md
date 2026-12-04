# Stonefang Arena — *Primordial* v2 Rules

Authoritative implementation specification. Stonefang Arena is a short single-player deck-builder versus an AI. `RULES` in `game/engine.js` implements these values; all randomness uses the game's seeded RNG.

## Setup

- Each player begins at **38 HP** (and can never heal above 38).
- The human chooses Thunderclaw, Emberkin, or Chrononauts. The AI's tribe is chosen uniformly from the other two by seeded RNG.
- **Starting deck: one card.** Each player starts with only their tribe's **signature card** (Hatchling, Ember Hoard or Lost Traveler), drawn on turn 1, and **5 Amber** in their bowl. Every other card is bought. Signature cards are never sold.
- A **seeded coin flip** chooses the first player.
- Each player has their **own Trading Grounds** of **4 slots**, built only from their own tribe's market cards: every cost 1–2 card has 3 copies, every cost 3–4 card has 2, and every cost 5+ card has 1.

## The Amber bowl

- Amber is not a card. It's gems in your **bowl**, which holds at most **10**; any extra spills and is lost.
- Unspent Amber **carries over** between turns, so you can save up for a pricier card.
- **+1 Amber** at the start of each of your turns, from your second turn on.
- **Gather N** adds N Amber to your bowl right away.

## Card types

- **Action** cards **set up your attack** and never deal Strike. Besides Draw, Heal, Gather and Rewind they give buffs for this turn's Attack cards:
  - **Rally N:** every Attack card you play after it this turn gets +N Strike.
  - **Sharpen N:** your next Attack card this turn gets +N Strike.
  - **Extra Attack N:** N more Attack plays this turn.
  They are played in the **Action** phase, so they always come before your attacks.
- **Attack** cards are the only source of Strike (some also Gather or Draw). They are played in the **Attack** phase, and are labeled **Character** or **Spell** (labels only).
- Ally bonuses can be any effect.

## Tribe rules (play limits)

Each tribe may play only so many cards per turn. Unplayed cards stay in hand for later turns. A card returned by Rewind replays without using a play; a taken-back card gives its play back.

| Tribe | Actions per turn | Attacks per turn |
|---|---:|---:|
| Thunderclaw | 1 | 2 |
| Emberkin | 2 | 2 |
| Chrononauts | 3 | 3 |

## Terms and card resolution

- **Strike** is turn-only damage; it hits at End Turn. (The internal Strike field is called `fang`; the bowl is `amber`.)
- **Draw N:** move up to N cards from deck to hand. If the deck is empty, shuffle the discard into a new deck first. If both are empty, draw fewer.
- **Heal N:** add up to N HP, capped at 38.
- **Rewind N:** choose a card you played this turn and take it back into your hand, so you can play it again (free of the play limit). Cards that have Rewind themselves are not eligible. No eligible card: nothing happens.
- When a card is played, resolve its base effects in the order Strike, Heal, Draw, Gather, Rewind, then any newly enabled Ally effects in that order.

## Turn sequence

1. Round and meteor shower: a round is one turn by each player. From round 8, the active player takes meteor shower damage of `round − 7` before drawing.
2. Amber income (+1, from your second turn), then draw 3, but stop at a hand of 5 (kept cards count). A full hand draws nothing; nothing is ever discarded from your hand.
3. **① Buy phase** (green phase button): buy **one** card from your Trading Grounds with Amber from your bowl, or save. The bought card goes to your **hand**, and buying ends the Buy phase (or press the Buy button). No cards are played in this phase.
4. **② Prepare phase** (yellow): play Action cards, up to your tribe's limit. Skipped automatically if you can't play any. When it ends, played Action cards go to the discard (they still count toward Ally this turn).
5. **③ Attack phase** (red): play Attack cards, up to your tribe's limit.
6. **Attack** (pressing the red button, which shows your Strike): your total Strike hits the Rival. Played cards go to the discard; then the **whole discard pile is shuffled back into the deck**. Unplayed cards stay in hand. Amber stays in the bowl; Strike, Ally markers, plays and the buy reset.

## Ally

- A card's Ally bonus fires once there are at least two cards of its tribe in your play area this turn (including Actions cleared at the end of the Action phase), at most once per card per turn.

## Take-back

- Within a phase you may return a played card to your hand; its effects are recomputed. Changing phase, buying, drawing, gathering or rewinding locks every card in play.

## End conditions

- A player at 0 or less HP loses; both at once is a **draw**. Meteor damage can end the game before a draw.

## Enforced rules (testable)

- [x] HP 38; the deck starts as just the signature card; 5 Amber to start.
- [x] Bowl: +1 from the second turn, carries over, capped at 10; Gather adds right away.
- [x] Nothing is played in Buy; Actions only in Action, Attacks only in Attack; an empty Action phase is skipped.
- [x] One buy per turn; the bought card goes to hand; signature cards are not sold.
- [x] Per-tribe play limits; Rewind replays are free; take-back returns the play.
- [x] Played Actions clear to the discard when the Action phase ends and still count for Ally.
- [x] Every End Turn shuffles the discard back into the deck; unplayed cards stay in hand.
- [x] Rewind takes a card played this turn (not a Rewind card) back to hand; none eligible is a no-op.
- [x] Meteor from round 8 at 1, +1 per round; simultaneous 0 HP is a draw.

## Tribe identities

- **Thunderclaw: all-out attack.** Huge hitters for little Amber, but plays the fewest cards a turn (1 Action, 2 Attacks).
- **Emberkin: a bit of everything.** Gather, healing and solid attacks (2 Actions, 2 Attacks). No huge hitters.
- **Chrononauts: actions that bend time.** Plays the most cards a turn (3 Actions, 3 Attacks), with Draw, Rewind and Ally Strike. Mostly small attacks.

## Card table

Card numbers reflect Balance v2.4. “—” means no Ally bonus.

| Card (internal id) | Tribe | Type | Cost | Base effect | Ally bonus |
|---|---|---|---:|---|---|
| Hatchling (`hatch`) · signature | dino | Character | 0 | Strike 2 | — |
| Compy Swarm (`compy`) | dino | Character | 1 | Strike 1 · Swarm, Breed | — |
| Raptor Pack (`raptor`) | dino | Character | 1 | Strike 2 | Strike 1 |
| Pteranodon (`ptera`) | dino | Action | 1 | Gather 1, Sharpen 1 | Sharpen 2 |
| Dilophosaur (`dilo`) | dino | Character | 3 | Strike 3 | Draw 1 |
| Triceratops (`trike`) | dino | Character | 3 | Strike 3 | Heal 2 |
| Brachiosaurus (`brach`) | dino | Action | 4 | Heal 2, Rally 1 | Sharpen 2 |
| Spinosaurus (`spino`) | dino | Character | 5 | Strike 5 | Draw 1 |
| Scarred Tyrant (`rex`) | dino | Character | 7 | Strike 8 | Strike 3 |
| Ember Hoard (`hoard`) · signature | ember | Spell | 0 | Strike 1 per 2 Amber in your bowl (rounded up) | — |
| Fire Starter (`spark`) | ember | Action | 1 | Gather 1 | Gather 1 |
| Ember Shaman (`shaman`) | ember | Action | 2 | Heal 1, Gather 1 | Heal 2 |
| Cave Painter (`painter`) | ember | Action | 2 | Draw 1, Sharpen 1 | Gather 1 |
| Bone Totem (`totem`) | ember | Action | 3 | Gather 2 | Rally 1 |
| Bow Hunter (`hunter`) | ember | Character | 3 | Strike 3 | Heal 1 |
| Sabertooth Spirit (`saber`) | ember | Spell | 4 | Strike 3 | Heal 2 |
| Mammoth Rider (`mammoth`) | ember | Character | 5 | Strike 5 | Strike 2 |
| Storm Caller (`storm`) | ember | Action | 5 | Rally 2 | Heal 2 |
| Elder of Flame (`elder`) | ember | Action | 6 | Heal 3, Gather 3 | Heal 2 |
| Lost Traveler (`lost`) · signature | chrono | Action | 0 | Heal 2, Draw 1 | — |
| Rift Drifter (`drifter`) | chrono | Character | 1 | Strike 2 | Draw 1 |
| Time Thief (`thief`) | chrono | Action | 2 | Gather 1, Play more 1 | Sharpen 2 |
| Echo Seer (`seer`) | chrono | Action | 3 | Draw 1, Rewind 1 | Sharpen 2 |
| Psi Lancer (`lancer`) | chrono | Spell | 3 | Strike 3 | Draw 1 |
| Paradox Weaver (`weaver`) | chrono | Spell | 3 | Strike 3, Draw 1 | Rewind 1 |
| Time Anchor (`anchor`) | chrono | Action | 4 | Heal 3, Rewind 1 | Extra Attack 1 |
| Rift Opener (`rift`) | chrono | Action | 5 | Draw 1, Gather 2 | Gather 1 |
| Hourglass Oracle (`oracle`) | chrono | Action | 5 | Draw 1, Sharpen 3 | Heal 2 |
| Chrono Sage (`sage`) | chrono | Action | 6 | Draw 2, Rally 1 | Extra Attack 1 |

## AI opponent

Pick the Rival's difficulty on the start screen (saved in the browser):

- **Easy:** the original AI. Each phase it plays its best card by a simple score (cost, Strike, Gather, Draw, Rewind, Ally potential). It buys by `cost × 2` plus tribe and situation bonuses, and saves when a much better card is affordable next turn.
- **Normal (default):** values every card in Strike-equivalents (`cardValue`: Strike, buffs, Gather, Heal, Draw, Rewind, plus Ally weighted by how many tribe-mates it owns; Compy Swarm gets a bonus for breeding).
  - Plays buffs before Attacks, takes free Swarm plays first, and scores Actions by how many Attacks they'll boost.
  - Buys the card that raises its deck's average value most, and saves for a much better card.
  - Burns its weakest hand card when it's well under the deck average and Amber allows.
  - Starts with +1 Amber.
- **Hard:** Normal plus race awareness (Heal counts more at 14 HP or less, Strike more when the human is at 12 or less) and +4 starting Amber.
- Measured over seat-swapped games: Normal beats Easy about 58–60%, Hard beats Easy about 76%.

## Sound and music

- All audio is synthesized live with Web Audio in `game/audio.js`: no audio files, so it works offline and from `file://`. Sound starts after the first tap (a browser rule).
- **One fixed theme per tribe** (the human's tribe plays all game; written-out melodies, so a tribe always sounds like itself; every other 4-bar phrase drops the melody):
  - **Thunderclaw:** 84 BPM, D minor pentatonic. Heavy war drums, low saw bass, a horn call.
  - **Emberkin:** 104 BPM, A Phrygian dominant. Hand drums, fire crackle, plucked bass, a wooden flute.
  - **Chrononauts:** 72 BPM, E Lydian. Ticking clock, soft detuned pad, glassy bell arpeggios.
- **Effects** for card play and take-back, buy, each Amber gem, Strike hit, meteor, heal, Ally, Rally, Sharpen, burn, Compy breed, phase and turn changes, the coin flip, a refused move, and victory or defeat.
- Coin toss: 2.6s spin with a triceratops skull (heads) and an ankylosaurus tail club (tails); the result appears when it lands.
- Music and effects mute separately (start screen and the play-area header), saved in the browser.

## Art direction

This is original primal-science-fantasy, not a Magic: The Gathering template. Cards use a tall mobile frame with an irregular tribe-specific border, a hex Amber cost gem, full-bleed 3:2 landscape art window, icon-led effect rows, and a distinct Ally band—no type line, mana symbols, tap symbol, power/toughness box, or copied terminology. Thunderclaw is notched bronze, scaled hide, volcanic jungle; Emberkin is hand-hewn ochre stone and firelit caves; Chrononauts is prismatic metal, starfields, and time rings; Neutral is weathered stone. Art is painterly, dramatic, text-free, and placed only in the art window; `art/cards/scarred-tyrant-card.png` is reference-only.

## Balance v2.4 (Ember Hoard signature, pass and play)

- **Ember Hoard** is Emberkin's new signature card (free, starts in hand): an Attack spell, Strike 1 for every 2 Amber in your bowl, rounded up; the Amber stays. No Ally bonus (with one it won 61%).
- **Fire Starter** moves into the Emberkin shop: cost 1, Gather 1, Ally Gather 1.
- Time Thief cost 1→2, Paradox Weaver cost 4→3 (tuned while Ember Hoard was a shop card).
- 1000-game sim (Normal vs Normal): Thunderclaw 51.4%, Emberkin 48.6%, Chrononauts 50.0%.
- **Pass and play:** two people on one device. The board shows from the side of whoever's turn it is; a full-screen "Pass to Player N" cover (with what the last turn did to you) hides hands between turns. Both may pick the same tribe. Music follows the current player's tribe.

## Balance v2.3 (playtest pass: burn, Compy swarm, Time Thief, smarter Rival)

- **Burn a card:** in the Buy phase, pay 1 Amber to burn a card from your hand for good. Once per turn, on top of the buy. Thins late decks so cheap early buys aren't a trap.
- **Full hand:** a card bought into a full hand (5) goes to your discard.
- **Compy Swarm** (cost 1, Strike 1, no Ally): *Swarm:* after your first Compy each turn, more Compies play free. *Breed:* each Compy played adds a new Compy to your discard. Sims: Thunderclaw end with a median of 1 Compy, max about 12.
- **Pteranodon** is an Action: Gather 1, Sharpen 1, Ally Sharpen 2.
- **Time Thief** returns (Chrononauts Action, cost 1): Gather 1, +1 play of any type this turn. Ally Sharpen 2.
- Tuning with the Normal AI on both sides: Raptor Pack Ally Strike 2→1, Mammoth Rider Strike 4→5.
- 1000-game sim (Normal vs Normal): Thunderclaw 50.3%, Emberkin 49.5%, Chrononauts 50.3%, median 7 rounds.

## Balance v2.2 (signature card to start, not sold)

- Found while checking clogged hands: at 0 Amber, +1 income bought the 1-cost signature card every turn, so AI decks (Chrononauts most) filled with Lost Travelers and never saved. 22% of Chrononauts turns drew nothing.
- Now each player starts with one signature card and it is never sold. Chrononauts turns that draw nothing: 22% → 2.4%.
- With the trap gone Chrononauts hit 70%: Rift Drifter Strike 3 → 2, Psi Lancer 5 → 3, Echo Seer Ally Sharpen 3 → 2.
- 1000 games per matchup: Thunderclaw 48.7%, Emberkin 51.5%, Chrononauts 49.8%; median 8 rounds.

## Balance v2.1 (Actions buff Attacks, hand max 5)

- Action cards no longer give Strike; their Strike Ally bonuses became Rally, Sharpen or Extra Attack (see the table).
- Hand max 7 → 5 (draws only; no discarding).
- Paradox Weaver became an Attack Spell (Strike 3, Draw 1). Bow Hunter Strike 4 → 3. Cave Painter Sharpen 1.
- 1000 games per matchup: Thunderclaw 48.8%, Emberkin 49.5%, Chrononauts 51.7%; median 8 rounds.

## Balance v2 (Amber bowl, no starting deck, tribe play limits)

- Amber Chip, Bone Club and Amber Shard removed; signature cards cost 1 and are always in stock.
- Starting Amber 5 (10 let you buy Scarred Tyrant on turn 1; games ended in 5–6 rounds).
- One shared limit broke Chrononauts (1 Action/turn: 3% wins), so limits are per tribe. Thunderclaw at 3 Attacks won ~68% even with nerfs, so it gets 2.
- Rift Drifter Strike 2 → 3, Psi Lancer 3 → 5, Mammoth Rider 5 → 4, Sabertooth Spirit 4 → 3.
- 1000 games per matchup: Thunderclaw 48.7%, Emberkin 49.5%, Chrononauts 51.8%; median 9 rounds.

## Balance v1.6 (Gather) *(superseded)*

- Only Amber Chips and Amber Shards are Resources. Pteranodon, Fire Starter, Ember Shaman, Bone Totem, Elder of Flame and Rift Opener now Gather Amber Chips into the hand (see the table).
- Retuned: Psi Lancer Strike 4 → 3, Bow Hunter Strike 3 → 4. 1000 games: Thunderclaw 50.7%, Emberkin 50.5%, Chrononauts 48.8%, median 8 rounds.

## Balance v1.5 (phases, card types, 4-slot market, shuffle every turn) *(superseded)*

- Every card got a type (see the table). Pteranodon is now a Resource (cost 1, Amber 2); Raptor Pack cost 1; Hatchling Strike 2; Fire Starter Amber 1; Bow Hunter Strike 3.
- Then spent Resources leaving play pushed Emberkin to 61%; Storm Caller Draw 2 → 1, Psi Lancer Strike 3 → 4, Pteranodon Ally Strike 1 → 2.
- 1000 games per matchup: Thunderclaw 51.5%, Emberkin 50.9%, Chrononauts 47.6%; median 8 rounds.

## Balance v1.4 (single-use starters, one buy into play, Rewind) *(superseded)*

- Start 38 HP (was 25); 8 Chips + 4 Clubs. Hatchling Strike 2 → 1. Rift Drifter Strike 2 → 3. Sabertooth Spirit Ally Heal 3 → 2.
- 1000 games per matchup: Thunderclaw 48.8%, Emberkin 52.5%, Chrononauts 48.7%; median 7 rounds.

## Balance v1.3 (trade-ins, draw 3) *(superseded)*

- Compy Swarm Ally: Fang 2 → Fang 2, Amber 1. Cave Painter Ally: Amber 1 → Amber 1, Fang 1.
- 1000 games per matchup: Thunderclaw 50.9%, Emberkin 49.3%, Chrononauts 49.9%; median 7 rounds.

## Balance v1.2 (own-tribe markets, buys to top of deck)

- Fire Starter, Ember Shaman, Bone Totem: Amber 3 → 2 (v1.1 buffs reverted; Emberkin hit 74% with own-tribe markets).
- Rift Drifter: cost 2 → 1 (v1.1 nerf reverted; Chrononauts fell to 30%).
- Bow Hunter Fang 4 and Echo Seer cost 3 stay from v1.1.
- 1000 games per matchup: Thunderclaw 53.3%, Emberkin 50.4%, Chrononauts 46.4%.

## Balance v1.1 (superseded where v1.2 changes it)

- Fire Starter: Amber 2 → 3, improving Emberkin’s opening purchasing power.
- Ember Shaman: Amber 2 → 3, improving Emberkin’s early market conversion.
- Bone Totem: Amber 2 → 3, strengthening Emberkin’s mid-game economy.
- Bow Hunter: Fang 3 → 4, improving Emberkin’s pressure against stronger tribes.
- Rift Drifter: cost 1 → 2, reducing Chrononauts’ early efficiency.
- Echo Seer: cost 2 → 3, reducing early access to Chrononauts’ draw-and-purge engine.
- Final 500-game AI-vs-AI rates: Thunderclaw 53.0%, Emberkin 43.6%, Chrononauts 53.5%.
