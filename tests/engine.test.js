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
  const { s, who, p } = setup({ hand: ['brach', 'totem'] });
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

test('Amber/Strike start at 0; a bought card goes straight into play; Strike damages only at End Turn', () => {
  const { s, who, p, o } = setup({ hand: ['club', 'club', 'chip', 'chip'] });
  assert.equal(p.amber, 0); assert.equal(p.fang, 0);
  E.play(s, who, 0); E.play(s, who, 0);
  assert.equal(p.fang, 2);
  assert.equal(o.hp, 38, 'no immediate damage');
  E.playAll(s, who);
  assert.equal(p.amber, 2);
  const slotCard = p.market.find(c => c && E.CARDS[c.k].cost <= 2);
  const r = slotCard ? E.buy(s, who, p.market.indexOf(slotCard)) : E.buy(s, who, 'shard');
  assert.ok(r.ok, r.error);
  const bought = p.play[p.play.length - 1];
  assert.ok(slotCard ? bought === slotCard : bought.k === 'shard', 'bought card is in play');
  assert.ok(r.events.some(e => e.t === 'play' && e.card === bought), 'and it resolved');
  assert.ok(!E.canUnplay(s, who, bought.id), 'bought cards are locked in');
  const fang = p.fang;
  E.endTurn(s, who);
  assert.equal(o.hp, 38 - fang);
  assert.equal(o.amber, 0); assert.equal(o.fang, 0);
});

test('one buy per turn; the limit resets next turn', () => {
  const { s, who, p } = setup({ hand: [] });
  p.amber = 20;
  assert.ok(E.canBuy(s, who));
  assert.ok(E.buy(s, who, 'shard').ok);
  assert.ok(!E.canBuy(s, who));
  const r = E.buy(s, who, 'shard');
  assert.ok(!r.ok); assert.equal(r.error, 'one buy per turn');
  assert.ok(!E.buy(s, who, 0).ok);
  E.endTurn(s, who);
  while (s.turn !== who && !s.over) E.aiStep(s);
  if (s.over) return;
  assert.ok(E.canBuy(s, who), 'new turn, new buy');
});

test('Amber Chips and Bone Clubs are single use: they burn at end of turn; other cards are kept', () => {
  const { s, who, p } = setup({ hand: ['chip', 'club', 'raptor'] });
  E.playAll(s, who);
  const before = p.discard.length;
  const r = E.endTurn(s, who);
  assert.deepEqual(keys(p.burned).sort(), ['chip', 'club']);
  assert.equal(p.discard.length, before + 1, 'only the raptor is discarded');
  assert.equal(count(p.discard, 'raptor'), 1);
  assert.ok(r.events.some(e => e.t === 'burn' && e.cards.length === 2));
  assert.equal(count(E.owned(p), 'chip') + count(p.burned, 'chip'), count(E.owned(p), 'chip') + 1);
  // a starter taken back before End Turn is not burned
  const g = setup({ hand: ['chip'] });
  E.play(g.s, g.who, 0);
  E.unplay(g.s, g.who, g.p.play[0].id);
  E.endTurn(g.s, g.who);
  assert.equal(g.p.burned.length, 0);
  assert.equal(count(g.p.hand, 'chip'), 1);
});

test('End Turn is legal with a nonempty hand; unplayed cards stay in hand; play area cleared; resets Amber/Strike/Ally', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'compy', 'chip', 'club'] });
  E.play(s, who, 0); E.play(s, who, 0); E.play(s, who, 0);
  assert.ok(Object.keys(p.allied).length === 2);
  assert.equal(p.hand.length, 1);
  const before = p.discard.length;
  const r = E.endTurn(s, who);
  assert.ok(r.ok);
  assert.equal(p.play.length, 0);
  assert.equal(p.discard.length, before + 2, 'raptor + compy discarded; the chip burned');
  assert.deepEqual(keys(p.hand), ['club'], 'kept card still in hand');
  assert.equal(p.amber, 0); assert.equal(p.fang, 0);
  assert.deepEqual(p.allied, {});
  assert.equal(s.turn, who ^ 1);
});

test('drawn card playable this turn; empty deck reshuffles discard only; no cards = partial draw', () => {
  const { s, who, p } = setup({ hand: ['lost'] });
  p.deck = [E.makeCard(s, 'raptor')];
  E.play(s, who, 0);
  assert.deepEqual(keys(p.hand), ['raptor']);
  assert.ok(E.play(s, who, 0).ok, 'drawn card playable');

  // reshuffle: deck empty, discard has 3, hand/play must not be reshuffled
  const g = setup({ hand: ['ptera', 'chip'] });
  g.p.deck = [];
  g.p.discard = [E.makeCard(g.s, 'club'), E.makeCard(g.s, 'club'), E.makeCard(g.s, 'club')];
  const r = E.play(g.s, g.who, 0); // ptera: Fang 1, Draw 1
  assert.ok(r.events.some(e => e.t === 'reshuffle'));
  assert.equal(g.p.discard.length, 0);
  assert.equal(g.p.deck.length, 2);
  assert.deepEqual(keys(g.p.hand).sort(), ['chip', 'club']);
  assert.deepEqual(keys(g.p.play), ['ptera']);

  // partial draw: deck and discard empty
  const h = setup({ hand: ['sage'] });
  h.p.deck = [E.makeCard(h.s, 'chip')]; h.p.discard = [];
  const r2 = E.play(h.s, h.who, 0); // Draw 2
  assert.equal(h.p.hand.length, 1);
  assert.ok(r2.events.some(e => e.t === 'draw' && e.n === 1 && e.want === 2));
  assert.equal(h.p.play.length, 1, 'play area not reshuffled');
});

test('each player has their own tribe-only market; supply count from cost; bought slot refills', () => {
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
    assert.equal(p.market.length, 5);
  }
  const who = s.turn, p = s.players[who];
  p.amber = 100;
  const supplyBefore = p.supply.length, top = p.supply[p.supply.length - 1];
  const bought = p.market[2];
  assert.ok(E.buy(s, who, 2).ok);
  assert.equal(p.market[2], top);
  assert.equal(p.supply.length, supplyBefore - 1);
  assert.ok(p.play.includes(bought) || p.hand.length >= 0);
  p.bought = 0; p.supply = [];
  E.buy(s, who, 2);
  assert.equal(p.market[2], null, 'exhausted slot stays empty');
  p.bought = 0;
  assert.ok(!E.buy(s, who, 2).ok);
});

test('Ally fires once per played card per turn only after a same-tribe pair; Neutral never participates', () => {
  const { s, who, p } = setup({ hand: ['raptor', 'chip', 'club', 'compy', 'dilo', 'hatch'] });
  p.deck = [];
  p.discard = [];
  E.play(s, who, 0); // raptor: strike 2
  assert.equal(p.fang, 2);
  E.play(s, who, 0); E.play(s, who, 0); // chip, club — Neutral doesn't pair
  assert.equal(p.fang, 3); assert.equal(p.amber, 1);
  assert.deepEqual(p.allied, {});
  const r = E.play(s, who, 0); // compy: base 1, ally compy 2 (+1 amber) + raptor 2
  assert.equal(p.fang, 3 + 1 + 2 + 2);
  assert.equal(r.events.filter(e => e.t === 'ally').length, 2);
  const r2 = E.play(s, who, 0); // dilo: base 2 (draw 1 from empty → none), only dilo ally fires
  assert.equal(r2.events.filter(e => e.t === 'ally').length, 1);
  assert.equal(p.fang, 8 + 2 + 2);
  const r3 = E.play(s, who, 0); // hatchling (strike 1): no ally bonus; no re-fires
  assert.equal(r3.events.filter(e => e.t === 'ally').length, 0);
  assert.equal(p.fang, 13);

  const g = setup({ hand: ['hatch', 'ptera'] });
  E.play(g.s, g.who, 0);
  const rr = E.play(g.s, g.who, 0);
  const order = rr.events.filter(e => ['amber', 'fang', 'draw', 'ally'].includes(e.t)).map(e => e.t);
  assert.deepEqual(order, ['fang', 'draw', 'ally', 'amber']);
  E.endTurn(g.s, g.who); E.endTurn(g.s, g.s.turn);
  assert.deepEqual(g.p.allied, {});
});

test('Rewind: the owner picks a card from their discard into their hand; empty discard is a no-op', () => {
  const { s, who, p } = setup({ tribe: 'chrono', hand: ['seer', 'club'] });
  s.players[who].ai = false;
  p.deck = [E.makeCard(s, 'raptor')];
  const target = E.makeCard(s, 'lancer');
  p.discard = [E.makeCard(s, 'drifter'), target];
  const r = E.play(s, who, 0); // seer: draw 1, then rewind
  assert.ok(r.ok);
  assert.ok(s.pending && s.pending.type === 'rewind');
  assert.deepEqual(keys(E.rewindOptions(s, who)).sort(), ['drifter', 'lancer']);
  assert.ok(!E.play(s, who, 0).ok);
  assert.ok(!E.buy(s, who, 'shard').ok);
  assert.ok(!E.endTurn(s, who).ok);
  assert.ok(!E.chooseRewind(s, who, 99999).ok, 'must be in your discard');
  assert.ok(!E.chooseRewind(s, who ^ 1, target.id).ok, 'only the owner chooses');
  assert.ok(E.chooseRewind(s, who, target.id).ok);
  assert.equal(s.pending, null);
  assert.ok(p.hand.includes(target));
  assert.ok(!p.discard.includes(target));

  const g = setup({ tribe: 'chrono', hand: ['anchor'] });
  g.s.players[g.who].ai = false;
  g.p.deck = []; g.p.discard = [];
  const r2 = E.play(g.s, g.who, 0);
  assert.equal(g.s.pending, null);
  assert.ok(r2.events.some(e => e.t === 'rewindNone'));

  // Play All pauses at the picker, then resumes
  const h = setup({ tribe: 'chrono', hand: ['seer', 'club', 'club'] });
  h.s.players[h.who].ai = false;
  h.p.deck = [E.makeCard(h.s, 'raptor')]; h.p.discard = [E.makeCard(h.s, 'sage')];
  E.playAll(h.s, h.who);
  assert.ok(h.s.pending);
  E.chooseRewind(h.s, h.who, h.p.discard[0].id);
  assert.equal(h.s.pending, null);
  assert.deepEqual(keys(h.p.play), ['seer', 'club', 'club']);
  assert.deepEqual(keys(h.p.hand).sort(), ['raptor', 'sage']);
});

test('AI Rewind takes back its priciest discarded card, immediately', () => {
  const s = E.newGame({ seed: 5, tribe: 'chrono', bothAI: true });
  const p = s.players[0];
  p.deck = []; p.hand = []; p.play = [];
  p.discard = ['drifter', 'sage', 'lancer'].map(k => E.makeCard(s, k));
  assert.equal(E.aiRewindChoice(s, 0).k, 'sage');
  s.turn = 0; s.pending = null;
  p.hand = [E.makeCard(s, 'anchor')];
  E.play(s, 0, 0);
  assert.equal(s.pending, null);
  assert.ok(p.hand.some(c => c.k === 'sage'));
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
  const f = setup({ hand: ['club'] });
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

test('take-back: unplay returns a card to hand and recomputes Amber/Fang/Ally', () => {
  const { s, who, p } = setup({ hand: ['compy', 'raptor', 'chip', 'club'] });
  E.playAll(s, who);
  assert.equal(p.amber, 1 + 1, 'chip + Compy Ally Amber');
  assert.equal(p.fang, 1 + 2 + 2 + 2 + 1, 'both dino allies fired');
  const raptor = p.play.find(c => c.k === 'raptor');
  const r = E.unplay(s, who, raptor.id);
  assert.ok(r.ok, r.error);
  assert.deepEqual(keys(p.play), ['compy', 'chip', 'club']);
  assert.ok(p.hand.some(c => c.id === raptor.id));
  assert.equal(p.fang, 2, 'compy 1 + club 1, no ally without a mate');
  assert.equal(p.amber, 1);
  assert.deepEqual(p.allied, {});
  // replay it: allies fire again
  E.play(s, who, p.hand.findIndex(c => c.id === raptor.id));
  assert.equal(p.fang, 8);
});

test('take-back: buying and drawing lock cards in; failed buys do not', () => {
  const { s, who, p } = setup({ hand: ['chip', 'club', 'lost'] });
  E.play(s, who, 0); // chip
  const chip = p.play[0];
  assert.ok(E.canUnplay(s, who, chip.id));
  assert.ok(!E.buy(s, who, 'shard').ok, 'cannot afford');
  assert.ok(E.canUnplay(s, who, chip.id), 'failed buy keeps take-back');
  E.play(s, who, p.hand.findIndex(c => c.k === 'lost')); // draws -> locks
  assert.ok(!E.canUnplay(s, who, chip.id));
  assert.ok(!E.unplay(s, who, chip.id).ok);
  const club = p.hand.findIndex(c => c.k === 'club');
  E.play(s, who, club);
  const clubCard = p.play[p.play.length - 1];
  assert.ok(E.canUnplay(s, who, clubCard.id), 'cards after the lock are free again');
  p.amber = 5;
  assert.ok(E.buy(s, who, 'shard').ok);
  assert.ok(!E.canUnplay(s, who, clubCard.id), 'buy locks');
  E.endTurn(s, who);
  assert.equal(s.undo, null);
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

