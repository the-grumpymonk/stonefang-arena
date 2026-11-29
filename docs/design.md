# Stonefang Arena — *Primordial* v1 Rules

Authoritative implementation specification. Stonefang Arena is a 5–7 minute, single-player deck-builder versus an AI. `RULES` in `game/engine.js` implements these values; all randomness uses the game's seeded RNG.

## Setup

- Each player begins at **25 HP** (and can never heal above 25).
- The human chooses Thunderclaw, Emberkin, or Chrononauts. The AI's tribe is chosen uniformly from the other two by seeded RNG.
- Each player's starting deck is 6 Amber Chips, 3 Bone Clubs, and that tribe's one signature card: Hatchling, Fire Starter, or Lost Traveler. Shuffle each 10-card deck with seeded RNG.
- Use a **seeded coin flip** to choose the first player; the result is shown. This is a balance feature, not a fixed human-first rule. Round 1 begins with that player's turn. The first player draws **3** cards on that first turn; the second player draws **4** on their first turn; every later turn draws **3**, never taking a hand above **7**.
- Each player has their **own Trading Grounds**, built only from their own tribe's market cards: every cost 1–2 card has 3 copies, every cost 3–4 card has 2, and every cost 5+ card has 1. Seed-shuffle each player's supply, then fill that player's five market slots from it. Amber Shards are a separate unlimited pile open to both.

## Terms and card resolution

- **Amber** is turn-only buying power. **Fang** is turn-only damage; it does not hit immediately.
- **Draw N:** move up to N cards from deck to hand. If the deck is empty, shuffle the discard into a new deck before each needed draw. If both are empty, draw fewer cards; do not reshuffle cards in hand or in play.
- **Heal N:** add up to N HP, capped at 25. **Purge 1:** permanently remove one eligible starter card (defined below).
- When a card is played, resolve its base effects in this fixed order: Amber, Fang, Heal, Draw, Purge. Then resolve any newly enabled Ally effects in that same order. Effects created by a draw are not played automatically.
- Check defeat after any HP loss, after all simultaneous parts of that resolution finish. No player can act after a defeat.

## Turn sequence

1. If this is the first player's next turn after both players have taken a turn, increase the round by 1. A round is exactly one turn by each player.
2. Starting at round 8, the active player takes meteor damage equal to `round − 7` (round 8 = 1, round 9 = 2, etc.). Check defeat before drawing.
3. Draw 3 cards, but stop at a hand of 7 (cards kept from last turn count). Exceptions: the game's first turn draws 3, and the second player's first turn draws 4. Drawn cards may be played this turn.
4. Play any number of cards from hand, in any order. Playing moves the card to this turn's play area and resolves it. **Play All** plays every card currently in hand, left to right; cards drawn by those effects remain in hand, so a later Play All or individual play is required.
5. Buy any number of affordable cards. Spend Amber immediately. A bought card (market card or Amber Shard) goes on **top of the buyer's deck**, so it is drawn next turn. **Trade-in:** every buy then burns one Amber Chip or Bone Club for good (the buyer chooses the kind; it is taken from discard, then deck, then hand; automatic when only one kind remains; no trade-in once none remain); a market slot immediately refills from the buyer's supply; an exhausted slot stays empty. Buying an Amber Shard costs 2 and does not affect a slot. A player may buy and play in either order.
6. End Turn is always legal, including with cards in hand. Deal the active player's total Fang to the rival once, then check defeat. Move that player's play-area cards to their discard (unplayed cards **stay in hand**); reset that player's Amber and Fang to 0; pass the turn.

## Ally and Purge

- **Ally:** a non-Wild card's Ally bonus becomes eligible when there are at least two cards of its tribe in that player's play area this turn. Whenever a card is played, trigger the Ally bonus of every eligible same-tribe card whose Ally has not triggered this turn, including the new card. A card's Ally bonus triggers **at most once per card per turn**.
- Ally eligibility and its once-per-turn markers reset when the turn ends. Wild cards never have Ally bonuses and never count toward one.
- **Purge 1** requires its owner to choose exactly one Amber Chip or Bone Club from their own hand, deck, or discard; cards in play are ineligible. Remove it permanently from the game. If no eligible card exists, it does nothing. A human Purge opens a mandatory choice and pauses other actions; the AI resolves it immediately.
- AI Purge heuristic: remove an Amber Chip while it owns at least 8 Amber-producing cards (Amber Chip, Fire Starter, Amber Shard, or a card whose base effect grants Amber); otherwise remove a Bone Club. Within an eligible source pile, any matching copy is equivalent. If the preferred type is absent, remove the other type.

## End conditions and reset rules

- A player at 0 or less HP loses. If both players are at 0 or less from the same completed resolution, the game is a **draw**. Otherwise the surviving player wins.
- Meteor damage is applied only to the active player at the start of their turn; it can end the game before a draw or action.
- On End Turn, only the departing player's hand, play area, Amber, Fang, and Ally markers reset. Deck, discard, purged cards, HP, market supply, and round persist.
- A deck reshuffle happens only when a draw needs a card and that deck is empty: shuffle that player's entire discard into deck, clear discard, and continue the draw.

## Enforced rules (testable)

- [x] HP starts at 25; healing never exceeds 25; starting deck has exactly 6 Chips, 3 Clubs, and 1 chosen signature.
- [x] First player comes from seeded RNG, draws 3 only on the game's first turn, the second player opens with 4, and all later turns draw 3 up to a hand cap of 7.
- [x] Every buy (including Amber Shards) burns one Chip or Club while any remain; deck size is unchanged by a buy until starters run out.
- [x] Amber/Fang start at 0 each turn, bought cards go on top of the deck, and Fang damages only at End Turn.
- [x] End Turn is legal with a nonempty hand; unplayed cards stay in hand; the play area is discarded; Amber/Fang/Ally state resets.
- [x] A card drawn this turn is playable this turn; empty deck reshuffles discard only; no cards means a partial draw.
- [x] Each player's market holds only their tribe's cards; supply count derives solely from cost (1–2: 3; 3–4: 2; 5+: 1); a bought slot refills immediately if supply remains.
- [x] Ally fires once per played card per turn only after a same-tribe pair exists; Wild never participates.
- [x] Purge targets only the owner's Chip/Club in hand, deck, or discard, never play; no target is a no-op.
- [x] Meteor starts on each active turn in round 8 at 1 and increases by 1 per round; simultaneous 0-or-less HP is a draw.

## Tribe identities

- **Thunderclaw: early damage.** The cheapest Fang, including the free Hatchling (Fang 2), Ally Fang bonuses on Compy and Raptor, and Scarred Tyrant as a finisher. Weakness: little Amber (only Compy's and Pteranodon's Ally bonuses), so it leans on Amber Chips and Shards and fades if its fast start doesn't win.
- **Emberkin: Amber and healing.** The free Fire Starter (Amber 2) leads the best economy, and its heals outlast the meteor. Weakness: real Fang starts at cost 3 (Bow Hunter), so early turns go to buying rather than hitting.
- **Chrononauts: card draw and deck thinning.** Draw and Purge permanently remove Chips and Clubs, so the deck improves each reshuffle. Weakness: the payoff is slow and its Fang is modest, so the meteor clock punishes it.

## Card table

Internal tribe ids are `dino` = Thunderclaw, `ember` = Emberkin, `chrono` = Chrononauts, and `neutral` = Wild. “—” means no Ally bonus. Card numbers reflect Balance v1.1 below.

| Card (internal id) | Tribe id | Cost | Base effect | Ally bonus |
|---|---:|---:|---|---|
| Amber Chip (`chip`) | neutral | 0 | Amber 1 | — |
| Bone Club (`club`) | neutral | 0 | Fang 1 | — |
| Hatchling (`hatch`) | dino | 0 | Fang 2 | — |
| Fire Starter (`spark`) | ember | 0 | Amber 2 | — |
| Lost Traveler (`lost`) | chrono | 0 | Amber 1, Draw 1 | — |
| Compy Swarm (`compy`) | dino | 1 | Fang 1 | Fang 2, Amber 1 |
| Raptor Pack (`raptor`) | dino | 2 | Fang 2 | Fang 2 |
| Pteranodon (`ptera`) | dino | 2 | Fang 1, Draw 1 | Amber 1 |
| Dilophosaur (`dilo`) | dino | 3 | Fang 2, Draw 1 | Fang 2 |
| Triceratops (`trike`) | dino | 3 | Fang 3 | Heal 2 |
| Brachiosaurus (`brach`) | dino | 4 | Heal 4, Fang 1 | Draw 1 |
| Spinosaurus (`spino`) | dino | 5 | Fang 5 | Draw 1 |
| Scarred Tyrant (`rex`) | dino | 7 | Fang 8 | Fang 3 |
| Ember Shaman (`shaman`) | ember | 2 | Amber 2 | Heal 2 |
| Cave Painter (`painter`) | ember | 2 | Amber 1, Draw 1 | Amber 1, Fang 1 |
| Bone Totem (`totem`) | ember | 3 | Amber 2, Heal 2 | Amber 1 |
| Bow Hunter (`hunter`) | ember | 3 | Fang 4 | Amber 2 |
| Sabertooth Spirit (`saber`) | ember | 4 | Fang 4 | Heal 3 |
| Mammoth Rider (`mammoth`) | ember | 5 | Fang 4, Amber 2 | Fang 2 |
| Storm Caller (`storm`) | ember | 5 | Amber 3, Draw 1 | Fang 3 |
| Elder of Flame (`elder`) | ember | 6 | Amber 4, Heal 4 | Fang 4 |
| Rift Drifter (`drifter`) | chrono | 1 | Fang 2 | Amber 1 |
| Echo Seer (`seer`) | chrono | 3 | Draw 1, Purge 1 | Fang 1 |
| Psi Lancer (`lancer`) | chrono | 3 | Fang 3 | Draw 1 |
| Time Anchor (`anchor`) | chrono | 4 | Heal 3, Purge 1 | Fang 3 |
| Paradox Weaver (`weaver`) | chrono | 4 | Amber 2, Draw 1 | Purge 1 |
| Rift Opener (`rift`) | chrono | 5 | Amber 3, Draw 1 | Amber 2 |
| Hourglass Oracle (`oracle`) | chrono | 5 | Fang 4, Draw 1 | Heal 3 |
| Chrono Sage (`sage`) | chrono | 6 | Draw 2, Fang 3 | Amber 3 |
| Amber Shard (`shard`, unlimited) | neutral | 2 | Amber 2 | — |

## AI opponent

- The AI plays all cards in hand left-to-right, resolving Purges with the stated heuristic, then buys until it cannot afford anything.
- For each affordable market card, score: `cost × 2`, +4 for its own tribe, +0.5 per owned card of that tribe, +3 for Fang when the rival has 10 HP or less, +3 for Heal when the AI has 12 HP or less, and +2 for Draw or Purge before round 8. Buy the highest score; seeded RNG breaks ties.
- Buy an Amber Shard only when no market card is affordable and it has at least 2 Amber. Then End Turn.

## Art direction

This is original primal-science-fantasy, not a Magic: The Gathering template. Cards use a tall mobile frame with an irregular tribe-specific border, a hex Amber cost gem, full-bleed 3:2 landscape art window, icon-led effect rows, and a distinct Ally band—no type line, mana symbols, tap symbol, power/toughness box, or copied terminology. Thunderclaw is notched bronze, scaled hide, volcanic jungle; Emberkin is hand-hewn ochre stone and firelit caves; Chrononauts is prismatic metal, starfields, and time rings; Wild is weathered neutral stone. Art is painterly, dramatic, text-free, and placed only in the art window; `art/cards/scarred-tyrant-card.png` is reference-only.

## Balance v1.3 (trade-ins, draw 3)

- Compy Swarm Ally: Fang 2 → Fang 2, Amber 1. Cave Painter Ally: Amber 1 → Amber 1, Fang 1.
- 1000 games per matchup: Thunderclaw 50.9%, Emberkin 49.3%, Chrononauts 49.9%; median 7 rounds.

## Take-back (v1.2)

- During your turn you may return a card from your play area to your hand; its Amber, Fang, Heal and Ally effects are recomputed as if it had never been played. Buying anything, or resolving a Draw or Purge, locks every card currently in play.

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
