# Stonefang Arena — *Primordial* v1 Rules

Authoritative implementation specification. Stonefang Arena is a 5–7 minute, single-player deck-builder versus an AI. `RULES` in `game/engine.js` implements these values; all randomness uses the game's seeded RNG.

## Resources and Gathering (built 2026-11-29, Balance v1.6)

- **Resource cards are objects only:** Amber Chips (starters) and Amber Shards (the only Resource in the shop). Tribe shops sell only Characters, Spells and Actions.
- **Gather N** is a new effect on some Characters and Actions: put N **Amber Chips** into your hand. They're played in next turn's Buy phase and burn when used, like starter Chips.
- Only Resource cards give Amber directly. Any other card that made Amber (base or Ally) Gathers instead.
- Gathered Chips **count toward the hand cap of 7**, so they cost you draws next turn.
- Gathering is a tribe trait: Emberkin gathers most, Thunderclaw least.
- Built in v1.6: every tribe Resource became a Gather card (see the table).

## Setup

- Each player begins at **38 HP** (and can never heal above 38).
- The human chooses Thunderclaw, Emberkin, or Chrononauts. The AI's tribe is chosen uniformly from the other two by seeded RNG.
- Each player's starting deck is **8 Amber Chips, 4 Bone Clubs**, and that tribe's signature card: Hatchling, Fire Starter, or Lost Traveler. Shuffle each 13-card deck with seeded RNG.
- A **seeded coin flip** chooses the first player. The first player draws **3** on that first turn; the second player draws **4** on their first turn; every later turn draws **3**, never taking a hand above **7**.
- Each player has their **own Trading Grounds** of **4 slots**, built only from their own tribe's market cards: every cost 1–2 card has 3 copies, every cost 3–4 card has 2, and every cost 5+ card has 1. Amber Shards are a separate unlimited pile open to both.

## Card types

- **Resource** cards make Amber. They are played in the **Buy** phase.
- **Action** cards draw, heal and rewind. They are played in the **Action** phase.
- **Attack** cards add Strike. They are played in the **Attack** phase, and are labeled **Character** or **Spell** (labels only for now; Bone Club is just "Attack").
- A card's base effect always matches its type. Ally bonuses can be any effect.
- **Single use:** Amber Chips and Bone Clubs burn up for good at the end of the turn they are played.

## Terms and card resolution

- **Amber** is turn-only buying power. **Strike** is turn-only damage; it hits at End Turn. (The internal Strike field is called `fang`.)
- **Draw N:** move up to N cards from deck to hand. If the deck is empty, shuffle the discard into a new deck first. If both are empty, draw fewer.
- **Heal N:** add up to N HP, capped at 38.
- **Rewind N:** choose a card you played this turn and take it back into your hand, so you can play it again. Cards that have Rewind themselves (base or Ally) are not eligible, so it cannot loop. No eligible card: nothing happens.
- When a card is played, resolve its base effects in the order Amber, Strike, Heal, Draw, Rewind, then any newly enabled Ally effects in that order.

## Turn sequence

1. Round and meteor: a round is one turn by each player. From round 8, the active player takes meteor damage of `round − 7` before drawing.
2. Draw 3, but stop at a hand of 7 (kept cards count).
3. **① Buy phase:** play Resource cards for Amber, then buy **one** card (market or Amber Shard). The bought card goes to your **hand**, and buying ends the Buy phase (or press Finish Buying). When the Buy phase ends, played Resources leave play: Amber Chips burn, others go to the discard. They still count toward Ally for the rest of the turn.
4. **② Action phase:** play Action cards. Skipped automatically if you have no Action cards.
5. **③ Attack phase:** play Attack cards (Characters and Spells).
6. **End Turn** (legal in any phase): your total Strike hits the Rival. Played Amber Chips and Bone Clubs burn; other played cards go to the discard; then the **whole discard pile is shuffled back into the deck**. Unplayed cards stay in hand. Amber, Strike, Ally markers and the buy reset.

## Ally

- A non-Neutral card's Ally bonus fires once there are at least two cards of its tribe in your play area this turn, at most once per card per turn. Cards stay in play across phases, so a Buy-phase Resource can pair with an Attack-phase card.

## Take-back

- Within a phase you may return a played card to your hand; its effects are recomputed. Changing phase, buying, drawing or rewinding locks every card in play. In the Buy phase, played Resources stay shown in your hand, raised; tap one to take it back.

## End conditions

- A player at 0 or less HP loses; both at once is a **draw**. Meteor damage can end the game before a draw.

## Enforced rules (testable)

- [x] HP 38; healing capped at 38; starting deck 8 Chips, 4 Clubs, 1 signature.
- [x] Seeded first player; draws 3 / 4 / then 3 up to a hand of 7.
- [x] Three phases; a card can only be played in its type's phase; Action phase skipped with no Action cards.
- [x] One buy per turn, Buy phase only; the bought card goes to hand and ends the Buy phase.
- [x] Played Chips and Clubs burn; every End Turn shuffles the discard back into the deck.
- [x] End Turn legal in any phase; unplayed cards stay in hand.
- [x] Own-tribe market of 4; supply count from cost; bought slot refills.
- [x] Ally once per card per turn after a same-tribe pair; Neutral never participates.
- [x] Rewind takes a card played this turn (not a Rewind card) back to hand; none eligible is a no-op.
- [x] Meteor from round 8 at 1, +1 per round; simultaneous 0 HP is a draw.

## Tribe identities

- **Thunderclaw: all-out attack.** 7 Attack cards (Pteranodon Gathers 1), 1 Action (Brachiosaurus). Weakness: little Amber or healing.
- **Emberkin: a blend.** 3 Resource, 2 Action, 3 Attack cards; the best economy and steady healing. Weakness: no big hitters.
- **Chrononauts: actions that bend time.** 5 Action cards (draw, heal, Rewind) whose Ally bonuses add Strike; 2 Attack cards; 1 Resource. Weakness: few Attack cards.

## Card table

Card numbers reflect Balance v1.6. “—” means no Ally bonus.

| Card (internal id) | Tribe | Type | Cost | Base effect | Ally bonus |
|---|---|---|---:|---|---|
| Amber Chip (`chip`) | neutral | Resource | 0 | Amber 1 | — |
| Bone Club (`club`) | neutral | Attack | 0 | Strike 1 | — |
| Hatchling (`hatch`) | dino | Character | 0 | Strike 2 | — |
| Fire Starter (`spark`) | ember | Action | 0 | Gather 1 | — |
| Lost Traveler (`lost`) | chrono | Action | 0 | Heal 2, Draw 1 | — |
| Compy Swarm (`compy`) | dino | Character | 1 | Strike 1 | Strike 2 |
| Raptor Pack (`raptor`) | dino | Character | 1 | Strike 2 | Strike 2 |
| Pteranodon (`ptera`) | dino | Character | 1 | Strike 1, Gather 1 | Strike 2 |
| Dilophosaur (`dilo`) | dino | Character | 3 | Strike 3 | Draw 1 |
| Triceratops (`trike`) | dino | Character | 3 | Strike 3 | Heal 2 |
| Brachiosaurus (`brach`) | dino | Action | 4 | Heal 3, Draw 1 | Strike 2 |
| Spinosaurus (`spino`) | dino | Character | 5 | Strike 5 | Draw 1 |
| Scarred Tyrant (`rex`) | dino | Character | 7 | Strike 8 | Strike 3 |
| Ember Shaman (`shaman`) | ember | Action | 2 | Heal 1, Gather 1 | Heal 2 |
| Cave Painter (`painter`) | ember | Action | 2 | Draw 2 | Strike 1 |
| Bone Totem (`totem`) | ember | Action | 3 | Gather 2 | Heal 2 |
| Bow Hunter (`hunter`) | ember | Character | 3 | Strike 4 | Heal 1 |
| Sabertooth Spirit (`saber`) | ember | Spell | 4 | Strike 4 | Heal 2 |
| Mammoth Rider (`mammoth`) | ember | Character | 5 | Strike 5 | Strike 2 |
| Storm Caller (`storm`) | ember | Action | 5 | Heal 2, Draw 1 | Strike 3 |
| Elder of Flame (`elder`) | ember | Action | 6 | Heal 3, Gather 3 | Strike 4 |
| Rift Drifter (`drifter`) | chrono | Character | 1 | Strike 2 | Draw 1 |
| Echo Seer (`seer`) | chrono | Action | 3 | Draw 1, Rewind 1 | Strike 1 |
| Psi Lancer (`lancer`) | chrono | Spell | 3 | Strike 3 | Draw 1 |
| Time Anchor (`anchor`) | chrono | Action | 4 | Heal 3, Rewind 1 | Strike 3 |
| Paradox Weaver (`weaver`) | chrono | Action | 4 | Draw 2 | Rewind 1 |
| Rift Opener (`rift`) | chrono | Action | 5 | Draw 1, Gather 2 | Gather 1 |
| Hourglass Oracle (`oracle`) | chrono | Action | 5 | Heal 2, Draw 2 | Strike 3 |
| Chrono Sage (`sage`) | chrono | Action | 6 | Draw 3 | Strike 4 |
| Amber Shard (`shard`, unlimited) | neutral | Resource | 2 | Amber 2 | — |

## AI opponent

- The AI plays every card it can in each phase, left to right. In the Buy phase it then makes its one buy; then it moves to the next phase, and ends its turn after the Attack phase. Its Rewind takes the priciest eligible card it can replay in the current phase (otherwise the priciest eligible card).
- For each affordable market card, score: `cost × 2`, +4 for its own tribe, +0.5 per owned card of that tribe, +3 for Strike when the rival has 10 HP or less, +3 for Heal when the AI has 12 HP or less, and +2 for Draw or Rewind before round 8. Buy the highest score; seeded RNG breaks ties.
- Buy an Amber Shard only when no market card is affordable and it has at least 2 Amber. Then End Turn.

## Art direction

This is original primal-science-fantasy, not a Magic: The Gathering template. Cards use a tall mobile frame with an irregular tribe-specific border, a hex Amber cost gem, full-bleed 3:2 landscape art window, icon-led effect rows, and a distinct Ally band—no type line, mana symbols, tap symbol, power/toughness box, or copied terminology. Thunderclaw is notched bronze, scaled hide, volcanic jungle; Emberkin is hand-hewn ochre stone and firelit caves; Chrononauts is prismatic metal, starfields, and time rings; Neutral is weathered stone. Art is painterly, dramatic, text-free, and placed only in the art window; `art/cards/scarred-tyrant-card.png` is reference-only.

## Balance v1.6 (Gather)

- Only Amber Chips and Amber Shards are Resources. Pteranodon, Fire Starter, Ember Shaman, Bone Totem, Elder of Flame and Rift Opener now Gather Amber Chips into the hand (see the table).
- Retuned: Psi Lancer Strike 4 → 3, Bow Hunter Strike 3 → 4. 1000 games: Thunderclaw 50.7%, Emberkin 50.5%, Chrononauts 48.8%, median 8 rounds.

## Balance v1.5 (phases, card types, 4-slot market, shuffle every turn)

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
