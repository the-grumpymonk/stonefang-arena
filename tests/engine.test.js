'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../game/engine.js');

const count = (arr, k) => arr.filter(c => c.k === k).length;
const keys = arr => arr.map(c => c.k);

// Fresh game where it is player `who`'s turn with an empty hand/play, given hand contents.
function setup(opts = {}) {
  const s = E.newGame({ seed: opts.seed ?? 7, tribe: opts.tribe ?? 'dino', bothAI: opts.bothAI });
  const who = s.turn;
  const p = s.players[who];
  if (opts.phase) s.phase = opts.phase;
  if (opts.hand) {
    p.discard.push(...p.hand); p.hand = [];
    for (const k of opts.hand) p.hand.push(E.makeCard(s, k));
  }
  return { s, who, p, o: s.players[who ^ 1] };
}

test('HP starts at 38; healing never exceeds 38; starting deck 8 Chips, 4 Clubs, 1 signature', () => {
  for (const tribe of E.PLAYABLE_TRIBES) {
    const s = E.newGame({ seed: 3, tribe });
    for (const p of s.players) {
      assert.equal(p.hp, 38);
      const all = E.owned(p);
      assert.equal(all.length, 13);
      assert.equal(count(all, 'chip'), 8);
      assert.equal(count(all, 'club'), 4);
      assert.equal(count(all, E.SIGNATURE[p.tribe]), 1);
    }
    assert.equal(s.players[0].tribe, tribe);
    assert.notEqual(s.players[1].tribe, tribe);
  }
  const { s, who, p } = setup({ hand: ['brach', 'storm'] });
  s.phase = 'action';
  p.hp = 36;
  E.play(s, who, 0);
  assert.equal(p.hp, 38);
  E.play(s, who, 0);
  assert.equal(p.hp, 38);
});

test('AI tribe is uniform over the other two (both occur)', () => {
  const seen = new Set();
  for (let seed = 1; seed < 60; seed++) seen.add(E.newGame({ seed, tribe: 'ember' }).players[1].tribe);
  assert.deepEqual([...seen].sort(), ['chrono', 'dino']);
});

test('first player from seeded RNG; first turn draws 3; second player opens with 4; then draw 3', () => {
  const firsts = new Set();
  for (let seed = 1; seed < 40; seed++) {
    const a = E.newGame({ seed, tribe: 'dino' }), b = E.newGame({ seed, tribe: 'dino' });
    assert.equal(a.first, b.first);
    assert.deepEqual(keys(a.players[0].deck), keys(b.players[0].deck));
    firsts.add(a.first);
    assert.equal(a.turn, a.first);
    assert.equal(a.players[a.first].hand.length, 3);
    assert.equal(a.players[a.first ^ 1].hand.length, 0);
    assert.equal(a.events[0].t, 'coin');
    E.endTurn(a, a.turn);
    assert.equal(a.players[a.turn].hand.length, 4);
    E.endTurn(a, a.turn);
    assert.equal(a.players[a.turn].hand.length, 6, 'first player kept 3 and draws 3 on its second turn');
    assert.equal(a.round, 2);
  }
  assert.deepEqual([...firsts].sort(), [0, 1]);
});

test('turn has three phases: Buy (Resource), Action, Attack; cards only play in their phase', () => {
  const { s, who, p } = setup({ hand: ['chip', 'brach', 'raptor'] });
  assert.equal(s.phase, 'buy');
  let r = E.play(s, who, 2); // raptor in Buy phase
  assert.ok(!r.ok); assert.match(r.error, /Attack phase/);
  assert.ok(!E.play(s, who, 1).ok, 'action card not in Buy phase');
  assert.ok(E.play(s, who, 0).ok, 'resource plays in Buy phase');
  assert.equal(p.amber, 1);
  r = E.nextPhase(s, who);
  assert.ok(r.ok); assert.equal(s.phase, 'action');
  assert.ok(!E.buy(s, who, 'shard').ok, 'no buying after the Buy phase');
  assert.ok(!E.play(s, who, 1).ok, 'raptor not in Action phase');
  assert.ok(E.play(s, who, 0).ok, 'brach in Action phase');
  E.nextPhase(s, who); assert.equal(s.phase, 'attack');
  assert.ok(E.play(s, who, 0).ok);
  assert.ok(!E.nextPhase(s, who).ok, 'Attack is the last phase');
  // every card has a type; base effects match it
  for (const [k, c] of Object.entries(E.CARDS)) {
    assert.ok(['res', 'act', 'atk'].includes(c.ty), k);
    const kinds = Object.keys(c.e);
    if (c.ty === 'res') { assert.deepEqual(kinds, ['amber'], k); assert.equal(c.tribe, 'neutral', k + ': Resources are objects (neutral)'); }
    if (c.ty === 'atk') assert.ok(kinds.includes('fang') && kinds.every(x => ['fang', 'gather'].includes(x)), k);
    if (c.ty === 'act') assert.ok(kinds.every(x => ['draw', 'heal', 'rewind', 'gather'].includes(x)), k);
    if (c.ty !== 'res') assert.ok(!kinds.includes('amber') && !(c.al && c.al.amber), k + ': only Resources make Amber directly');
  }
});

test('an Action phase with no Action cards is skipped; Play All plays only this phase\'s cards', () => {
  const { s, who, p } = setup({ hand: ['chip', 'chip', 'club', 'raptor'] });
  E.playAll(s, who);
  assert.deepEqual(keys(p.play), ['chip', 'chip']);
  assert.deepEqual(keys(p.hand), ['club', 'raptor']);
  const r = E.nextPhase(s, who);
  assert.equal(s.phase, 'attack');
  assert.ok(r.events.some(e => e.t === 'phase' && e.phase === 'attack'));
  E.playAll(s, who);
  assert.equal(p.fang, 3);
});

test('one buy per turn; the bought card goes to hand and ends the Buy phase; Strike damages only at End Turn', () => {
  const { s, who, p, o } = setup({ hand: ['chip', 'chip', 'brach', 'club'] });
  E.playAll(s, who);
  assert.equal(p.amber, 2);
  const r = E.buy(s, who, 'shard');
  assert.ok(r.ok, r.error);
  assert.ok(p.hand.some(c => c.k === 'shard'), 'bought card in hand');
  assert.equal(s.phase, 'action', 'Buy phase over');
  assert.ok(!E.canBuy(s, who));
  p.amber = 20;
  assert.ok(!E.buy(s, who, 'shard').ok);
  E.nextPhase(s, who);
  E.playAll(s, who);
  assert.equal(p.fang, 1);
  assert.equal(o.hp, 38, 'no immediate damage');
  E.endTurn(s, who);
  assert.equal(o.hp, 37);
  assert.equal(o.amber, 0); assert.equal(o.fang, 0);
  while (s.turn !== who && !s.over) E.aiStep(s);
  if (!s.over) assert.ok(E.canBuy(s, who), 'new turn, new buy');
});

test('single-use starters burn; every turn the discard pile is shuffled back into the deck', () => {
  const { s, who, p } = setup({ hand: ['chip', 'raptor', 'club'] });
  p.discard.push(E.makeCard(s, 'trike'));
  const own = E.owned(p).length;
  E.playAll(s, who); E.nextPhase(s, who); E.playAll(s, who);
  const r = E.endTurn(s, who);
  assert.deepEqual(keys(p.burned).sort(), ['chip', 'club']);
  assert.equal(p.discard.length, 0, 'discard shuffled away');
  assert.ok(r.events.some(e => e.t === 'shuffle' && e.who === who));
  assert.ok(p.deck.some(c => c.k === 'raptor') && p.deck.some(c => c.k === 'trike'));
  assert.equal(E.owned(p).length, own - 2);
  // a starter taken back before End Turn is not burned
  const g = setup({ hand: ['chip'] });
  E.play(g.s, g.who, 0);
  E.unplay(g.s, g.who, g.p.play[0].id);
  E.endTurn(g.s, g.who);
  assert.equal(g.p.burned.length, 0);
  assert.equal(count(g.p.hand, 'chip'), 1);
});

test('End Turn is legal in any phase with a nonempty hand; unplayed cards stay in hand; resets Amber/Strike/Ally/phase', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'compy', 'club', 'chip'] });
  s.phase = 'attack';
  E.play(s, who, 0); E.play(s, who, 0);
  assert.equal(Object.keys(p.allied).length, 2);
  const r = E.endTurn(s, who);
  assert.ok(r.ok);
  assert.equal(p.play.length, 0);
  assert.deepEqual(keys(p.hand).sort(), ['chip', 'club'], 'kept cards still in hand');
  assert.equal(p.amber, 0); assert.equal(p.fang, 0);
  assert.deepEqual(p.allied, {});
  assert.equal(s.turn, who ^ 1);
  assert.equal(s.phase, 'buy');
  const g = setup({ hand: ['chip'] });
  assert.ok(E.endTurn(g.s, g.who).ok, 'End Turn straight from the Buy phase');
});

test('drawn cards are playable in their phase; empty deck reshuffles discard only; no cards = partial draw', () => {
  const { s, who, p } = setup({ hand: ['lost'], phase: 'action' });
  p.deck = [E.makeCard(s, 'raptor')];
  E.play(s, who, 0);
  assert.deepEqual(keys(p.hand), ['raptor']);
  E.nextPhase(s, who);
  assert.ok(E.play(s, who, 0).ok, 'drawn attack card playable in the Attack phase');

  const g = setup({ hand: ['painter', 'chip'], phase: 'action' });
  g.p.deck = [];
  g.p.discard = [E.makeCard(g.s, 'club'), E.makeCard(g.s, 'club'), E.makeCard(g.s, 'club')];
  const r = E.play(g.s, g.who, 0); // painter: Draw 2
  assert.ok(r.events.some(e => e.t === 'reshuffle'));
  assert.equal(g.p.discard.length, 0);
  assert.equal(g.p.deck.length, 1);
  assert.deepEqual(keys(g.p.hand).sort(), ['chip', 'club', 'club']);
  assert.deepEqual(keys(g.p.play), ['painter']);

  const h = setup({ hand: ['sage'], phase: 'action' });
  h.p.deck = [E.makeCard(h.s, 'chip')]; h.p.discard = [];
  const r2 = E.play(h.s, h.who, 0); // Draw 3
  assert.equal(h.p.hand.length, 1);
  assert.ok(r2.events.some(e => e.t === 'draw' && e.n === 1 && e.want === 3));
});

test('each player has their own tribe-only market of 4; supply count from cost; bought slot refills', () => {
  const s = E.newGame({ seed: 11, tribe: 'chrono' });
  for (const p of s.players) {
    const all = p.supply.concat(p.market.filter(Boolean));
    let expected = 0;
    for (const k of E.MARKET_KEYS) {
      const c = E.CARDS[k].cost;
      const n = E.CARDS[k].tribe === p.tribe ? (c <= 2 ? 3 : c <= 4 ? 2 : 1) : 0;
      expected += n;
      assert.equal(count(all, k), n, p.tribe + ' ' + k);
    }
    assert.equal(all.length, expected);
    assert.equal(count(all, 'shard'), 0, 'shard is a separate unlimited pile');
    assert.equal(p.market.length, 4);
  }
  const who = s.turn, p = s.players[who];
  p.amber = 100;
  const supplyBefore = p.supply.length, top = p.supply[p.supply.length - 1];
  const bought = p.market[2];
  assert.ok(E.buy(s, who, 2).ok);
  assert.equal(p.market[2], top);
  assert.equal(p.supply.length, supplyBefore - 1);
  assert.ok(p.hand.includes(bought));
  s.phase = 'buy'; p.bought = 0; p.supply = [];
  E.buy(s, who, 2);
  assert.equal(p.market[2], null, 'exhausted slot stays empty');
  s.phase = 'buy'; p.bought = 0;
  assert.ok(!E.buy(s, who, 2).ok);
});

test('Ally fires once per played card per turn only after a same-tribe pair; Neutral never participates', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'club', 'compy', 'dilo', 'hatch'], phase: 'attack' });
  p.deck = []; p.discard = [];
  E.play(s, who, 0); // raptor: strike 2
  E.play(s, who, 0); // club — Neutral doesn't pair
  assert.equal(p.fang, 3);
  assert.deepEqual(p.allied, {});
  const r = E.play(s, who, 0); // compy: base 1, ally compy 2 + raptor 2
  assert.equal(p.fang, 3 + 1 + 2 + 2);
  assert.equal(r.events.filter(e => e.t === 'ally').length, 2);
  const r2 = E.play(s, who, 0); // dilo: base 3, ally draw 1 (empty deck)
  assert.equal(r2.events.filter(e => e.t === 'ally').length, 1);
  assert.equal(p.fang, 11);
  const r3 = E.play(s, who, 0); // hatchling: no ally bonus; no re-fires
  assert.equal(r3.events.filter(e => e.t === 'ally').length, 0);
  assert.equal(p.fang, 13);
  // Allies carry across phases: a Buy-phase resource pairs with an Attack-phase card
  // Gather: Pteranodon (Strike 1, Gather 1) puts an Amber Chip into the hand; its Ally pairs with Raptor
  const g = setup({ hand: ['ptera', 'raptor'], phase: 'attack' });
  const r1 = E.play(g.s, g.who, 0);
  assert.ok(r1.events.some(e => e.t === 'gather' && e.n === 1));
  assert.deepEqual(keys(g.p.hand).sort(), ['chip', 'raptor']);
  assert.equal(g.p.amber, 0, 'gathered Amber is for next turn');
  const rr = E.play(g.s, g.who, g.p.hand.findIndex(c => c.k === 'raptor'));
  assert.equal(rr.events.filter(e => e.t === 'ally').length, 2);
  assert.equal(g.p.fang, 1 + 2 + 2 + 2);
});

test('Rewind: the owner picks a card played this turn back into hand; Rewind cards are not eligible; none = no-op', () => {
  const { s, who, p } = setup({ tribe: 'chrono', hand: ['chip', 'oracle', 'seer'] });
  s.players[who].ai = false;
  p.deck = [E.makeCard(s, 'raptor'), E.makeCard(s, 'raptor'), E.makeCard(s, 'raptor')];
  E.play(s, who, 0); E.nextPhase(s, who);
  E.play(s, who, 0); // oracle
  const r = E.play(s, who, 0); // seer: draw 1, rewind
  assert.ok(r.ok);
  assert.ok(s.pending && s.pending.type === 'rewind');
  assert.deepEqual(keys(E.rewindOptions(s, who)), ['oracle'], 'the seer is not eligible; the spent chip left play');
  assert.ok(!E.endTurn(s, who).ok);
  const seer = p.play.find(c => c.k === 'seer');
  assert.ok(!E.chooseRewind(s, who, seer.id).ok);
  const oracle = p.play.find(c => c.k === 'oracle');
  assert.ok(!E.chooseRewind(s, who ^ 1, oracle.id).ok, 'only the owner chooses');
  assert.ok(E.chooseRewind(s, who, oracle.id).ok);
  assert.equal(s.pending, null);
  assert.ok(p.hand.includes(oracle));
  const hp = p.hp = 30;
  assert.ok(E.play(s, who, p.hand.indexOf(oracle)).ok, 'replay it');
  assert.equal(p.hp, hp + 2);

  const g = setup({ tribe: 'chrono', hand: ['anchor'], phase: 'action' });
  g.s.players[g.who].ai = false;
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
  assert.equal(E.aiRewindChoice(s, 0).k, 'oracle', 'oracle (5, playable now) beats lancer (Attack phase)');
  p.hand = [E.makeCard(s, 'anchor')];
  E.play(s, 0, 0);
  assert.equal(s.pending, null);
  assert.ok(p.hand.some(c => c.k === 'oracle'));
});

test('Meteor from round 8 at 1, +1 per round, before drawing; simultaneous 0 HP is a draw', () => {
  const s = E.newGame({ seed: 9, tribe: 'dino', bothAI: true });
  // advance to round 7 with no damage
  while (s.round < 7 || s.turn !== s.first) E.endTurn(s, s.turn);
  assert.equal(s.players[0].hp, 38);
  E.endTurn(s, s.turn);
  E.endTurn(s, s.turn); // round 8 begins for first player
  assert.equal(s.round, 8);
  assert.equal(s.players[s.first].hp, 37);
  assert.equal(s.players[s.first ^ 1].hp, 38);
  E.endTurn(s, s.turn);
  assert.equal(s.players[s.first ^ 1].hp, 37);
  E.endTurn(s, s.turn);
  assert.equal(s.round, 9);
  assert.equal(s.players[s.first].hp, 35);

  // meteor can end the game before the draw
  const m = E.newGame({ seed: 9, tribe: 'dino', bothAI: true });
  while (m.round < 8 || m.turn === m.first) E.endTurn(m, m.turn);
  m.players[m.first].hp = 1;
  const r = E.endTurn(m, m.turn);
  assert.ok(m.over);
  assert.equal(m.result.winner, m.first ^ 1);
  assert.ok(!r.events.some(e => e.t === 'draw'));
  assert.ok(!E.endTurn(m, m.turn).ok, 'no actions after defeat');
  assert.ok(!E.play(m, m.turn, 0).ok);

  // simultaneous
  const d = E.newGame({ seed: 2, tribe: 'dino' });
  d.players[0].hp = 0; d.players[1].hp = -2;
  assert.ok(E.checkEnd(d, []));
  assert.deepEqual(d.result, { draw: true, winner: null });

  // fang victory
  const f = setup({ hand: ['club'], phase: 'attack' });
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
  assert.ok(!E.buy(s, off, 'shard').ok);
  assert.ok(!E.endTurn(s, off).ok);
  assert.ok(!E.playAll(s, off).ok);
});

test('500 seeded AI-vs-AI games all terminate by round 20 without throwing; deterministic', () => {
  const tribes = E.PLAYABLE_TRIBES;
  const tally = { 0: 0, 1: 0, draw: 0 };
  for (let seed = 1; seed <= 500; seed++) {
    const s = E.newGame({ seed, tribe: tribes[seed % 3], bothAI: true });
    const res = E.autoplay(s);
    assert.ok(s.over, 'seed ' + seed);
    assert.ok(s.round <= 20, 'seed ' + seed + ' ended round ' + s.round);
    tally[res.draw ? 'draw' : res.winner]++;
    // every card is accounted for (no duplication/loss)
    for (const p of s.players) for (const c of E.owned(p)) assert.ok(E.CARDS[c.k]);
  }
  const a = E.newGame({ seed: 42, tribe: 'ember', bothAI: true }), b = E.newGame({ seed: 42, tribe: 'ember', bothAI: true });
  E.autoplay(a); E.autoplay(b);
  assert.deepEqual(a.result, b.result);
  assert.equal(a.round, b.round);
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

test('when buying ends, played Resources leave play (Chips burn, others discarded) but still count for Ally', () => {
  const { s, who, p } = setup({ hand: ['chip', 'shard', 'raptor'] });
  p.discard = [];
  E.play(s, who, 0); E.play(s, who, 0);
  assert.equal(p.amber, 3);
  const r = E.buy(s, who, 'shard');
  assert.ok(r.ok);
  assert.equal(p.play.length, 0, 'Resources left play');
  assert.deepEqual(keys(p.burned), ['chip']);
  assert.deepEqual(keys(p.discard), ['shard']);
  const sp = r.events.find(e => e.t === 'spend');
  assert.ok(sp && sp.burned.length === 1 && sp.discarded.length === 1);
  E.endTurn(s, who);
  assert.deepEqual(p.spent, []);
  // Finish Buying without a buy does the same
  const g = setup({ hand: ['chip', 'club'] });
  E.play(g.s, g.who, 0);
  E.nextPhase(g.s, g.who);
  assert.equal(g.p.play.length, 0);
  assert.equal(count(g.p.burned, 'chip'), 1);
});

test('take-back: unplay returns a card to hand and recomputes Strike/Ally', () => {
  const { s, who, p } = setup({ hand: ['compy', 'raptor', 'club'], phase: 'attack' });
  E.playAll(s, who);
  assert.equal(p.fang, 1 + 2 + 2 + 2 + 1, 'both dino allies fired');
  const raptor = p.play.find(c => c.k === 'raptor');
  const r = E.unplay(s, who, raptor.id);
  assert.ok(r.ok, r.error);
  assert.deepEqual(keys(p.play), ['compy', 'club']);
  assert.ok(p.hand.some(c => c.id === raptor.id));
  assert.equal(p.fang, 2, 'compy 1 + club 1, no ally without a mate');
  assert.deepEqual(p.allied, {});
  E.play(s, who, p.hand.findIndex(c => c.id === raptor.id));
  assert.equal(p.fang, 8, 'replayed: allies fire again');
});

test('take-back: buying, changing phase and drawing lock cards in; failed buys do not', () => {
  const { s, who, p } = setup({ hand: ['chip', 'club', 'lost'] });
  E.play(s, who, 0); // chip
  const chip = p.play[0];
  assert.ok(E.canUnplay(s, who, chip.id));
  assert.ok(!E.buy(s, who, 'shard').ok, 'cannot afford');
  assert.ok(E.canUnplay(s, who, chip.id), 'failed buy keeps take-back');
  E.nextPhase(s, who);
  assert.ok(!E.canUnplay(s, who, chip.id), 'phase change locks');
  E.play(s, who, p.hand.findIndex(c => c.k === 'lost')); // draws -> locks
  assert.ok(!E.canUnplay(s, who, p.play[0].id));
  E.nextPhase(s, who);
  E.play(s, who, p.hand.findIndex(c => c.k === 'club'));
  const clubCard = p.play[p.play.length - 1];
  assert.ok(E.canUnplay(s, who, clubCard.id), 'cards after the lock are free again');
  E.endTurn(s, who);
  assert.equal(s.undo, null);
  const g = setup({ hand: ['chip', 'chip'] });
  E.playAll(g.s, g.who);
  assert.ok(E.buy(g.s, g.who, 'shard').ok);
  assert.equal(g.s.undo, null, 'buy locks');
});

test('kept cards stay in hand and you draw 3 more', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'compy', 'chip'] });
  E.play(s, who, 2); // play chip, keep raptor + compy
  E.endTurn(s, who);
  while (s.turn !== who && !s.over) E.aiStep(s);
  if (s.over) return;
  assert.equal(p.hand.length, 5);
  assert.ok(p.hand.some(c => c.k === 'raptor') && p.hand.some(c => c.k === 'compy'));
});

test('turn draw never takes your hand above 7', () => {
  const { s, who, p } = setup({ hand: ['chip', 'chip', 'chip', 'club', 'club', 'club'] });
  E.endTurn(s, who);
  while (s.turn !== who && !s.over) E.aiStep(s);
  if (s.over) return;
  assert.equal(p.hand.length, 7, '6 kept + 1 drawn, capped at 7');
  E.endTurn(s, who);
  while (s.turn !== who && !s.over) E.aiStep(s);
  if (s.over) return;
  assert.equal(p.hand.length, 7, 'full hand draws nothing');
});

