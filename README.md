# Stonefang Arena — Primordial

A prehistoric deck-builder you play in the browser. Pick a tribe — Thunderclaw dinosaurs, Emberkin fire-magic protohumans, or Chrononaut time psychics — and build a deck to beat an AI rival, or pass-and-play with a friend on one device. Matches take about 5–7 minutes.

This is a work in progress. Playtesters wanted, and feedback is welcome.

## Play

Open it in a browser. No account and no install:

https://the-grumpymonk.github.io/stonefang-arena/

Or open `game/index.html` from this repo. It works offline.

1. Pick a tribe and play against the Rival (Easy, Normal, or Hard), or choose 2 Players.
2. You start with your tribe's signature card and 5 Amber. The player who goes second gets +1 Bonus Amber.
3. Buy one card a turn from the Trading Grounds, or burn a weak card for 1 Amber.
4. Prepare, then Attack. Two cards of the same tribe in play unlock each one's Ally bonus.
5. From round 8 a meteor shower starts hitting whoever begins a turn. First to 0 HP is extinct.

There is a Tutorial button on the start screen if you want a guided first game. The carved stone look is the default; other looks are still available with `?theme=classic`, `?theme=gritty`, or `?theme=sketch`.

## Known issues

- Chrononauts is currently easier to win with; Emberkin is harder to play well.
- On some smaller laptop windows, shop cards can get cramped and the card-sheet buttons may need a scroll.
- The "How to play" text on the start screen can clip at some desktop sizes.

## Develop

- Tests: `node --test tests/`
- Balance sim: `node tools/balance.js 500`

Card art was made for this game. Music and sound effects are synthesized in the browser (no audio files).
