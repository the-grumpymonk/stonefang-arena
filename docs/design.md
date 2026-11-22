# Primordial: Game Design v1

A mobile-first, single-player deck-builder against an AI. Matches last 5–7 minutes and the mechanics should take a minute to learn.

## Core rules
- Each player starts with **25 HP**. The starting deck is 6 Amber Chip (+1 Amber), 3 Bone Club (+1 Fang) and 1 tribe signature card.
- **Your turn:** draw 5 cards (the first player draws 3 on turn 1). Tap cards to play them. Spend **Amber** in the Trading Grounds, which is a 5-card market plus an unlimited Amber Shard pile. When you end your turn, your **Fang** total hits the rival.
- **Ally:** when two cards of the same tribe are in play in the same turn, each of them unlocks its bonus row.
- **Purge:** removes an Amber Chip or Bone Club from your deck permanently.
- **Meteor clock:** from round 8, the active player takes meteor damage at the start of their turn: 1, then 2, then 3, and so on. This guarantees every match ends in time.
- Bought cards go to your discard pile. When your deck runs out, your discard pile is shuffled to form a new deck.

## Tribes
Every card uses the same layout. Each tribe has its own frame, texture and palette.
- **Thunderclaw** (dinosaurs): heavy Fang damage. Notched bronze frame, scaled hide, volcanic jungle. Signature card: Hatchling (Fang 2).
- **Emberkin** (protohumans wielding primal fire magic): Amber, healing and staying power. Hand-hewn ochre stone frame, firelit caves. Signature card: Fire Starter (Amber 2).
- **Chrononauts** (stranded time psychics): card draw and deck thinning. Prismatic metal frame, starfield and time rings. Signature card: Lost Traveler (Amber 1, Draw 1).

## Market cards
Copies in the market: cost 1–2 ×3, cost 3–4 ×2, cost 5+ ×1. The source of truth for stats is the `C` table in `game/index.html`.

| Card | Tribe | Cost | Effect | Ally bonus |
|---|---|---|---|---|
| Compy Swarm | Thunderclaw | 1 | Fang 1 | Fang 2 |
| Raptor Pack | Thunderclaw | 2 | Fang 2 | Fang 2 |
| Pteranodon | Thunderclaw | 2 | Fang 1, Draw 1 | Amber 1 |
| Dilophosaur | Thunderclaw | 3 | Fang 2, Draw 1 | Fang 2 |
| Triceratops | Thunderclaw | 3 | Fang 3 | Heal 2 |
| Brachiosaurus | Thunderclaw | 4 | Heal 4, Fang 1 | Draw 1 |
| Spinosaurus | Thunderclaw | 5 | Fang 5 | Draw 1 |
| Scarred Tyrant | Thunderclaw | 7 | Fang 8 | Fang 3 |
| Ember Shaman | Emberkin | 2 | Amber 2 | Heal 2 |
| Cave Painter | Emberkin | 2 | Amber 1, Draw 1 | Amber 1 |
| Bone Totem | Emberkin | 3 | Amber 2, Heal 2 | Amber 1 |
| Bow Hunter | Emberkin | 3 | Fang 3 | Amber 2 |
| Sabertooth Spirit | Emberkin | 4 | Fang 4 | Heal 3 |
| Mammoth Rider | Emberkin | 5 | Fang 4, Amber 2 | Fang 2 |
| Storm Caller | Emberkin | 5 | Amber 3, Draw 1 | Fang 3 |
| Elder of Flame | Emberkin | 6 | Amber 4, Heal 4 | Fang 4 |
| Rift Drifter | Chrononauts | 1 | Fang 2 | Amber 1 |
| Echo Seer | Chrononauts | 2 | Draw 1, Purge 1 | Fang 1 |
| Psi Lancer | Chrononauts | 3 | Fang 3 | Draw 1 |
| Time Anchor | Chrononauts | 4 | Heal 3, Purge 1 | Fang 3 |
| Paradox Weaver | Chrononauts | 4 | Amber 2, Draw 1 | Purge 1 |
| Rift Opener | Chrononauts | 5 | Amber 3, Draw 1 | Amber 2 |
| Hourglass Oracle | Chrononauts | 5 | Fang 4, Draw 1 | Heal 3 |
| Chrono Sage | Chrononauts | 6 | Draw 2, Fang 3 | Amber 3 |
| Amber Shard (unlimited) | Wild | 2 | Amber 2 | — |
