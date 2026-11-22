// Tribe balance sim: node tools/balance.js [gamesPerMatchup]
// AI plays both sides (bothAI) for every ordered tribe matchup; prints win rates per tribe and per matchup.
const E = require('../game/engine.js');
const N = +process.argv[2] || 500, T = E.PLAYABLE_TRIBES;
const tw = {}, tg = {}, mu = {}, rounds = [];
for (const a of T) for (const b of T) { if (a === b) continue;
  let aw = 0;
  for (let seed = 1; seed <= N; seed++) {
    const s = E.newGame({ seed, tribe: a, aiTribe: b, bothAI: true }); E.autoplay(s); rounds.push(s.round);
    const w = s.result.winner; if (w === 0) aw++;
    for (const t of [a, b]) tg[t] = (tg[t] || 0) + 1;
    if (w === 0 || w === 1) { const wt = s.players[w].tribe; tw[wt] = (tw[wt] || 0) + 1; }
  }
  mu[a + ' vs ' + b] = (100 * aw / N).toFixed(0) + '%';
}
for (const t of T) console.log(t.padEnd(7), (100 * tw[t] / tg[t]).toFixed(1) + '% wins');
console.log(mu);
rounds.sort((x, y) => x - y); console.log('rounds median', rounds[rounds.length >> 1], 'min', rounds[0], 'max', rounds[rounds.length - 1]);
