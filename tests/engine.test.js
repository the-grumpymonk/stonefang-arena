'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../game/engine.js');

const count = (arr, k) => arr.filter(c => c.k === k).length;
const keys = arr => arr.map(c => c.k);
const R = E.RULES;

// Fresh game where it is player `who`'s turn, with the given hand / phase / gems.
function setup(opts = {}) {
  const s = E.newGame({ seed: opts.seed ?? 7, tribe: opts.tribe ?? 'dino', bothAI: opts.bothAI });
  const who = s.turn;
  const p = s.players[who];
  if (opts.phase) s.phase = opts.phase;
  if (opts.hand) { p.hand = []; for (const k of opts.hand) p.hand.push(E.makeCard(s, k)); }
  if (opts.amber != null) p.amber = opts.amber;
  return { s, who, p, o: s.players[who ^ 1] };
}
const toTurnOf = (s, who) => { while (s.turn !== who && !s.over) E.aiStep(s); };

test('start: 38 HP, only the signature card, 5 Amber in the bowl, tribe-only market of 4 (no signature for sale)', () => {
  for (const tribe of E.PLAYABLE_TRIBES) {
    const s = E.newGame({ seed: 3, tribe });
    for (const p of s.players) {
      assert.equal(p.hp, 38);
      assert.deepEqual(keys(E.owned(p)), [E.SIGNATURE[p.tribe]]);
      assert.ok(!p.market.concat(p.supply).some(c => c.k === E.SIGNATURE[p.tribe]), 'signature not sold');
      assert.equal(p.amber, R.startGems + (p.ai ? R.levels[s.level].gems : 0) + (p === s.players[s.first] ? 0 : R.secondBonus), 'the Rival gets its difficulty head start; whoever goes second gets Bonus Amber');
      assert.equal(p.market.length, 4);
      for (const c of p.market) assert.equal(E.CARDS[c.k].tribe, p.tribe);
    }
    assert.equal(s.players[0].tribe, tribe);
    assert.notEqual(s.players[1].tribe, tribe);
  }
  for (const k in E.CARDS) assert.ok(['act', 'atk'].includes(E.CARDS[k].ty), k + ': only Action and Attack cards exist');
});

test('going second: Bonus Amber for whoever moves second, never past the bowl cap; the coin event says how much', () => {
  assert.equal(R.secondBonus, 1);
  const seen = new Set();
  for (let seed = 1; seed <= 20; seed++) {
    const s = E.newGame({ seed, tribe: 'ember', twoPlayer: true });
    seen.add(s.first);
    assert.equal(s.players[s.first].amber, R.startGems);
    assert.equal(s.players[s.first ^ 1].amber, R.startGems + R.secondBonus);
    assert.deepEqual(s.events[0], { t: 'coin', first: s.first, bonus: R.secondBonus });
  }
  assert.equal(seen.size, 2, 'both seats go first sometimes');
  const h = E.newGame({ seed: 5, tribe: 'dino', level: 'hard' });
  for (const p of h.players) assert.ok(p.amber <= R.bowlCap);
});

test('AI tribe is uniform over the other two (both occur)', () => {
  const seen = new Set();
  for (let seed = 1; seed < 60; seed++) seen.add(E.newGame({ seed, tribe: 'ember' }).players[1].tribe);
  assert.deepEqual([...seen].sort(), ['chrono', 'dino']);
});

test('the bowl: +1 Amber from your second turn, carries over, capped at 10 (extra spills)', () => {
  const { s, who, p } = setup();
  assert.equal(p.amber, 5);
  E.endTurn(s, who); toTurnOf(s, who);
  assert.equal(p.amber, 6, 'income on your second turn; unspent Amber carried over');
  p.amber = 10;
  E.endTurn(s, who); toTurnOf(s, who);
  assert.equal(p.amber, 10, 'capped');
});

test('Gather adds Amber to the bowl right away, capped', () => {
  const { s, who, p } = setup({ tribe: 'ember', hand: ['totem'], phase: 'action', amber: 3 });
  const r = E.play(s, who, 0);
  assert.equal(p.amber, 5);
  assert.ok(r.events.some(e => e.t === 'gather' && e.n === 2 && e.lost === 0));
  const g = setup({ tribe: 'ember', hand: ['totem'], phase: 'action', amber: 9 });
  const r2 = E.play(g.s, g.who, 0);
  assert.equal(g.p.amber, 10);
  assert.ok(r2.events.some(e => e.t === 'gather' && e.n === 1 && e.lost === 1));
});

test('phases: nothing is played in Buy; Actions in Action, Attacks in Attack; empty Action phase is skipped', () => {
  const { s, who, p } = setup({ hand: ['brach', 'raptor'] });
  assert.equal(s.phase, 'buy');
  assert.ok(!E.play(s, who, 0).ok);
  assert.ok(!E.play(s, who, 1).ok);
  E.nextPhase(s, who);
  assert.equal(s.phase, 'action');
  assert.ok(!E.play(s, who, 1).ok, 'raptor is an Attack');
  assert.ok(E.play(s, who, 0).ok);
  E.nextPhase(s, who);
  assert.equal(s.phase, 'attack');
  assert.ok(E.play(s, who, 0).ok);
  const g = setup({ hand: ['raptor'] });
  E.nextPhase(g.s, g.who);
  assert.equal(g.s.phase, 'attack', 'no Action cards: straight to Attack');
});

test('one buy per turn; bought card goes to hand (playable this turn); first turn draws the signature', () => {
  const { s, who, p } = setup({ amber: 10 });
  const bought = p.market[1], top = p.supply[p.supply.length - 1], n0 = p.supply.length;
  assert.ok(E.buy(s, who, 1).ok);
  assert.ok(p.hand.includes(bought));
  assert.equal(p.market[1], top);
  assert.equal(p.supply.length, n0 - 1);
  assert.equal(p.amber, 10 - E.CARDS[bought.k].cost);
  assert.notEqual(s.phase, 'buy', 'one buy ends the Buy phase');
  assert.ok(!E.buy(s, who, 0).ok);
  const g = E.newGame({ seed: 12, tribe: 'ember' });
  assert.deepEqual(keys(g.players[g.turn].hand), ['hoard'], 'turn 1 hand is the signature card');
  const h = setup({ amber: 0 });
  assert.ok(!E.buy(h.s, h.who, 0).ok, 'cannot afford');
});

test('play limits per tribe; a Rewind replay is free; take-back gives the play back', () => {
  assert.deepEqual(R.tribeLimits, { dino: { act: 1, atk: 2 }, ember: { act: 2, atk: 2 }, chrono: { act: 3, atk: 3 } });
  const { s, who, p } = setup({ hand: ['raptor', 'compy', 'hatch'], phase: 'attack' });
  assert.ok(E.play(s, who, 0).ok);
  assert.ok(E.play(s, who, 0).ok);
  const r = E.play(s, who, 0);
  assert.ok(!r.ok && /no Attack plays left/.test(r.error));
  assert.ok(!E.cardPlayable(s, p.hand[0]));
  assert.ok(E.unplay(s, who, p.play[1].id).ok);
  assert.equal(E.playsLeft(s, p, 'atk'), 1);
  assert.ok(E.play(s, who, p.hand.findIndex(c => c.k === 'hatch')).ok);

  const c = setup({ tribe: 'chrono', hand: ['lost', 'seer', 'sage', 'oracle'], phase: 'action' });
  c.p.ai = true; c.p.deck = [];
  E.play(c.s, c.who, 0); // lost
  E.play(c.s, c.who, 0); // seer: rewinds lost (AI choice) back to hand
  assert.ok(c.p.hand.some(x => x.k === 'lost'));
  E.play(c.s, c.who, c.p.hand.findIndex(x => x.k === 'sage'));
  assert.equal(E.playsLeft(c.s, c.p, 'act'), 0);
  assert.ok(E.play(c.s, c.who, c.p.hand.findIndex(x => x.k === 'lost')).ok, 'rewound card replays free');
  assert.ok(!E.play(c.s, c.who, c.p.hand.findIndex(x => x.k === 'oracle')).ok);
});

test('leaving the Action phase clears Action cards to the discard; they still count for Ally', () => {
  const { s, who, p } = setup({ tribe: 'ember', hand: ['shaman', 'hunter'], phase: 'action' });
  p.hp = 20;
  E.play(s, who, 0); // shaman
  const r = E.nextPhase(s, who);
  assert.ok(r.events.some(e => e.t === 'clearActions'));
  assert.deepEqual(keys(p.play), []);
  assert.deepEqual(keys(p.discard), ['shaman']);
  const r2 = E.play(s, who, 0); // hunter pairs with the cleared shaman
  assert.equal(r2.events.filter(e => e.t === 'ally').length, 2);
  assert.equal(p.fang, 3);
});

test('End Turn: Strike hits, played cards go to the discard and are shuffled into the deck; gems stay', () => {
  const { s, who, p, o } = setup({ hand: ['raptor', 'compy'], phase: 'attack', amber: 4 });
  E.play(s, who, 0);
  const r = E.endTurn(s, who);
  assert.equal(o.hp, 36);
  assert.ok(r.events.some(e => e.t === 'shuffle'));
  assert.deepEqual(keys(p.deck), ['raptor']);
  assert.deepEqual(keys(p.hand), ['compy'], 'unplayed cards stay in hand');
  assert.equal(p.amber, 4);
  toTurnOf(s, who);
  if (s.over) return;
  assert.deepEqual(keys(p.hand).sort(), ['compy', 'raptor'], 'drew the only card in the deck');
});

test('turn draw is 3, never past a hand of 5; a full hand keeps its cards and draws nothing', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'raptor', 'raptor'] });
  p.deck = ['compy', 'compy', 'compy'].map(k => E.makeCard(s, k));
  E.endTurn(s, who); toTurnOf(s, who);
  if (s.over) return;
  assert.equal(p.hand.length, 5, '3 kept + 2 drawn');
  const f = setup({ hand: ['raptor', 'raptor', 'raptor', 'raptor', 'raptor', 'raptor'] });
  f.p.deck = ['compy', 'compy'].map(k => E.makeCard(f.s, k));
  E.endTurn(f.s, f.who); toTurnOf(f.s, f.who);
  if (f.s.over) return;
  assert.equal(f.p.hand.length, 6, 'nothing discarded, nothing drawn');
  const g = setup({ hand: [] });
  g.s.players[g.who ^ 1].deck = []; g.s.players[g.who ^ 1].hand = [];
  const r = E.endTurn(g.s, g.who);
  assert.ok(!r.events.some(e => e.t === 'draw' && e.who === g.s.turn && e.n > 0));
});

test('Actions buff Attacks: Rally adds to each later Attack, Sharpen to the next one, Extra adds an Attack play', () => {
  for (const k in E.CARDS) if (E.CARDS[k].ty === 'act') {
    const c = E.CARDS[k];
    assert.ok(!c.e.fang && !(c.al && c.al.fang), k + ': Actions never deal Strike');
  }
  const { s, who, p } = setup({ tribe: 'ember', hand: ['storm', 'hunter', 'saber'], phase: 'action' });
  E.play(s, who, 0); // storm: rally 2
  assert.equal(p.buff.rally, 2);
  E.nextPhase(s, who);
  E.play(s, who, 0); // hunter 3 + rally 2 + ally heal
  assert.equal(p.fang, 5);
  E.play(s, who, 0); // saber 3 + rally 2
  assert.equal(p.fang, 10);
  const g = setup({ tribe: 'ember', hand: ['painter', 'hunter', 'saber'], phase: 'action' });
  g.p.deck = [];
  E.play(g.s, g.who, 0); // painter: sharpen 1
  E.nextPhase(g.s, g.who);
  E.play(g.s, g.who, 0); E.play(g.s, g.who, 0);
  assert.equal(g.p.fang, 3 + 1 + 3, 'sharpen only hits the first Attack');
  const x = setup({ tribe: 'dino', hand: ['brach', 'raptor', 'compy', 'hatch'], phase: 'attack' });
  x.p.buff.extra = 1;
  assert.equal(E.playsLeft(x.s, x.p, 'atk'), 3);
});

test('Rewind: the owner picks a card played this turn; Rewind cards are not eligible; none = no-op', () => {
  const { s, who, p } = setup({ tribe: 'chrono', hand: ['lost', 'seer'], phase: 'action' });
  p.ai = false;
  p.deck = ['drifter', 'drifter'].map(k => E.makeCard(s, k));
  E.play(s, who, 0); // lost
  const r = E.play(s, who, 0); // seer: draw 1, rewind
  assert.ok(r.ok && s.pending && s.pending.type === 'rewind');
  assert.deepEqual(keys(E.rewindOptions(s, who)), ['lost']);
  assert.ok(!E.endTurn(s, who).ok);
  const seer = p.play.find(c => c.k === 'seer'), oracle = p.play.find(c => c.k === 'lost');
  assert.ok(!E.chooseRewind(s, who, seer.id).ok);
  assert.ok(!E.chooseRewind(s, who ^ 1, oracle.id).ok, 'only the owner chooses');
  assert.ok(E.chooseRewind(s, who, oracle.id).ok);
  p.hp = 30;
  assert.ok(E.play(s, who, p.hand.indexOf(oracle)).ok, 'replay it');
  assert.equal(p.hp, 32);
  const g = setup({ tribe: 'chrono', hand: ['anchor'], phase: 'action' });
  g.p.ai = false;
  const r2 = E.play(g.s, g.who, 0);
  assert.equal(g.s.pending, null);
  assert.ok(r2.events.some(e => e.t === 'rewindNone'));
});

test('AI Rewind takes back the priciest card it can replay now, immediately', () => {
  const s = E.newGame({ seed: 5, tribe: 'chrono', bothAI: true });
  const p = s.players[0];
  s.turn = 0; s.pending = null; s.phase = 'action';
  p.deck = []; p.hand = []; p.discard = [];
  p.play = ['lancer', 'oracle', 'lost'].map(k => E.makeCard(s, k));
  assert.equal(E.aiRewindChoice(s, 0).k, 'oracle');
  p.hand = [E.makeCard(s, 'anchor')];
  E.play(s, 0, 0);
  assert.equal(s.pending, null);
  assert.ok(p.hand.some(c => c.k === 'oracle'));
});

test('Meteor from round 8 at 1, +1 per round; simultaneous 0 HP is a draw; Strike can win', () => {
  const s = E.newGame({ seed: 9, tribe: 'dino', bothAI: true });
  while (s.round < 7 || s.turn !== s.first) E.endTurn(s, s.turn);
  assert.equal(s.players[0].hp, 38);
  E.endTurn(s, s.turn);
  E.endTurn(s, s.turn);
  assert.equal(s.round, 8);
  assert.equal(s.players[s.first].hp, 37);
  E.endTurn(s, s.turn);
  E.endTurn(s, s.turn);
  assert.equal(s.players[s.first].hp, 35);
  const m = E.newGame({ seed: 9, tribe: 'dino', bothAI: true });
  while (m.round < 8 || m.turn === m.first) E.endTurn(m, m.turn);
  m.players[m.first].hp = 1;
  E.endTurn(m, m.turn);
  assert.ok(m.over);
  assert.equal(m.result.winner, m.first ^ 1);
  assert.ok(!E.endTurn(m, m.turn).ok, 'no actions after defeat');
  const d = E.newGame({ seed: 2, tribe: 'dino' });
  d.players[0].hp = 0; d.players[1].hp = -2;
  assert.ok(E.checkEnd(d, []));
  assert.deepEqual(d.result, { draw: true, winner: null });
  const f = setup({ hand: ['hatch'], phase: 'attack' });
  f.o.hp = 1;
  E.play(f.s, f.who, 0);
  E.endTurn(f.s, f.who);
  assert.ok(f.s.over);
  assert.equal(f.s.result.winner, f.who);
});

test('guards: no actions out of turn', () => {
  const s = E.newGame({ seed: 4, tribe: 'dino' });
  const off = s.turn ^ 1;
  assert.ok(!E.play(s, off, 0).ok);
  assert.ok(!E.buy(s, off, 0).ok);
  assert.ok(!E.endTurn(s, off).ok);
});

test('take-back: unplay recomputes Strike/Ally; buying, phase changes and drawing lock cards in', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'trike'], phase: 'attack' });
  E.play(s, who, 0); E.play(s, who, 0);
  assert.equal(p.fang, 2 + 3 + 1, 'raptor ally fires once trike joins');
  const trike = p.play.find(c => c.k === 'trike');
  assert.ok(E.unplay(s, who, trike.id).ok);
  assert.equal(p.fang, 2);
  assert.deepEqual(p.allied, {});
  const g = setup({ hand: ['lost', 'brach'], tribe: 'chrono', phase: 'action' });
  g.p.deck = [E.makeCard(g.s, 'drifter')];
  E.play(g.s, g.who, 0); // lost draws -> locks
  assert.equal(g.s.undo, null);
});

test('Compy Swarm: after the first, more Compies play free; each Compy breeds a new one into the discard', () => {
  const { s, who, p } = setup({ hand: ['compy', 'compy', 'compy', 'raptor', 'trike'], phase: 'attack' });
  p.discard = [];
  E.play(s, who, 0); // first compy uses a play
  assert.equal(E.playsLeft(s, p, 'atk'), 1);
  E.play(s, who, 0); E.play(s, who, 0); // free
  assert.equal(E.playsLeft(s, p, 'atk'), 1, 'extra Compies are free');
  assert.equal(p.fang, 3);
  assert.equal(count(p.discard, 'compy'), 3, 'each Compy bred one');
  assert.ok(E.play(s, who, p.hand.findIndex(c => c.k === 'raptor')).ok);
  assert.ok(!E.play(s, who, p.hand.findIndex(c => c.k === 'trike')).ok, 'limit still applies to other Attacks');
  const r = setup({ hand: ['storm', 'compy', 'compy'], tribe: 'dino', phase: 'action' });
  r.p.buff.rally = 2; r.s.phase = 'attack';
  E.play(r.s, r.who, r.p.hand.findIndex(c => c.k === 'compy')); E.play(r.s, r.who, r.p.hand.findIndex(c => c.k === 'compy'));
  assert.equal(r.p.fang, (1 + 2) * 2, 'Rally adds to every Compy');
});

test('burning: Buy phase only, 1 Amber, once per turn, from your hand, on top of the buy', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'compy'], amber: 5 });
  const target = p.hand[1];
  assert.ok(!E.burnCard(s, who, 9999).ok, 'not in hand');
  const r = E.burnCard(s, who, target.id);
  assert.ok(r.ok && r.events[0].t === 'burnCard');
  assert.equal(p.amber, 4);
  assert.ok(!p.hand.includes(target) && p.burned.includes(target));
  assert.ok(!E.owned(p).includes(target), 'gone from the deck for good');
  assert.ok(!E.burnCard(s, who, p.hand[0].id).ok, 'once per turn');
  assert.ok(E.buy(s, who, p.market.findIndex(c => c && E.CARDS[c.k].cost <= 4)).ok, 'burning does not use the buy');
  const g = setup({ hand: ['raptor'], amber: 0 });
  assert.ok(!E.burnCard(g.s, g.who, g.p.hand[0].id).ok, 'needs Amber');
  const h = setup({ hand: ['raptor'], amber: 5, phase: 'attack' });
  assert.ok(!E.burnCard(h.s, h.who, h.p.hand[0].id).ok, 'Buy phase only');
});

test('buying with a full hand (5) sends the card to your discard', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'raptor', 'raptor', 'raptor', 'raptor'], amber: 10 });
  p.discard = [];
  const c = p.market[0];
  const r = E.buy(s, who, 0);
  assert.ok(r.events.some(e => e.t === 'buy' && e.to === 'discard'));
  assert.ok(p.discard.includes(c) && !p.hand.includes(c));
});

test('Time Thief: Gather 1 and one more play of any type this turn', () => {
  const { s, who, p } = setup({ tribe: 'chrono', hand: ['thief', 'seer', 'sage', 'anchor', 'oracle'], phase: 'action', amber: 2 });
  p.deck = [];
  E.play(s, who, 0);
  assert.equal(p.amber, 3);
  E.play(s, who, p.hand.findIndex(c => c.k === 'sage'));
  E.play(s, who, p.hand.findIndex(c => c.k === 'oracle'));
  assert.equal(E.playsLeft(s, p, 'act'), 1, '3 Actions used, 1 extra from Time Thief');
  assert.ok(E.play(s, who, p.hand.findIndex(c => c.k === 'anchor')).ok);
  assert.equal(E.playsLeft(s, p, 'act'), 0);
});

test('difficulty: Easy keeps the simple AI; Normal/Hard get extra Amber; Hard beats Easy', () => {
  for (const level of ['easy', 'normal', 'hard']) {
    const s = E.newGame({ seed: 3, tribe: 'dino', level });
    assert.equal(s.players[1].level, level);
    const b2 = i => (s.first === i ? 0 : R.secondBonus);
    assert.equal(s.players[1].amber, R.startGems + R.levels[level].gems + b2(1));
    assert.equal(s.players[0].amber, R.startGems + b2(0));
  }
  assert.equal(E.newGame({ seed: 3, level: 'bogus' }).level, 'normal');
  let hard = 0, n = 0;
  for (let seed = 1; seed <= 60; seed++) for (const sw of [0, 1]) {
    const s = E.newGame({ seed, tribe: E.PLAYABLE_TRIBES[seed % 3], bothAI: true, level: sw ? 'hard' : 'easy', level0: sw ? 'easy' : 'hard' });
    const r = E.autoplay(s); n++;
    if (!r.draw && r.winner === (sw ? 1 : 0)) hard++;
  }
  assert.ok(hard / n > 0.6, 'hard won ' + hard + '/' + n);
});

test('Ember Hoard: Strike 1 for every 2 Amber in the bowl, rounded up; Amber stays; buffs still apply', () => {
  for (const [amber, want] of [[0, 0], [1, 1], [4, 2], [7, 4], [10, 5]]) {
    const { s, who, p } = setup({ tribe: 'ember', hand: ['hoard'], phase: 'attack', amber });
    assert.ok(E.play(s, who, 0).ok);
    assert.equal(p.fang, want, amber + ' Amber');
    assert.equal(p.amber, amber, 'Amber is not spent');
  }
  const { s, who, p } = setup({ tribe: 'ember', hand: ['hoard'], phase: 'attack', amber: 6 });
  p.buff.rally = 2;
  E.play(s, who, 0);
  assert.equal(p.fang, 3 + 2);
});

test('AI saves up when the best card is affordable next turn', () => {
  const s = E.newGame({ seed: 8, tribe: 'dino', bothAI: true });
  const p = s.players[s.turn];
  p.market = ['rex', 'compy', 'compy', 'compy'].map(k => E.makeCard(s, k));
  p.deck = ['raptor', 'raptor', 'raptor', 'raptor'].map(k => E.makeCard(s, k));
  p.amber = 6;
  assert.equal(E.aiChooseBuy(s, s.turn), null, 'rex costs 7: wait a turn');
  p.amber = 7;
  assert.equal(E.aiChooseBuy(s, s.turn), 0);
});

test('500 seeded AI-vs-AI games all terminate by round 20 without throwing; deterministic', () => {
  const tally = { 0: 0, 1: 0, draw: 0 };
  for (let seed = 1; seed <= 500; seed++) {
    const s = E.newGame({ seed, tribe: E.PLAYABLE_TRIBES[seed % 3], bothAI: true });
    const res = E.autoplay(s);
    assert.ok(s.over && s.round <= 20, 'seed ' + seed + ' ended round ' + s.round);
    tally[res.draw ? 'draw' : res.winner]++;
    for (const p of s.players) assert.ok(p.amber >= 0 && p.amber <= R.bowlCap);
  }
  const a = E.newGame({ seed: 42, tribe: 'ember', bothAI: true }), b = E.newGame({ seed: 42, tribe: 'ember', bothAI: true });
  E.autoplay(a); E.autoplay(b);
  assert.deepEqual(a.result, b.result);
  assert.deepEqual(a.players.map(p => p.hp), b.players.map(p => p.hp));
  assert.ok(tally[0] > 0 && tally[1] > 0);
});

test('autoplay works when player 0 is human (pending rewinds resolved by the AI rule)', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const s = E.newGame({ seed, tribe: 'chrono' });
    E.autoplay(s);
    assert.ok(s.over && s.round <= 20);
  }
});
