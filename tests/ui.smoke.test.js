'use strict';
// Loads game/ui.js against a minimal stub DOM to catch runtime errors in render/input paths.
// Not a substitute for the real-browser smoke test (GrokBot), but runs under plain `node --test`.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function el(id) {
  const cls = new Set();
  return {
    id, innerHTML: '', textContent: '', className: '', disabled: false, dataset: {},
    style: { setProperty() {} },
    classList: { add: c => cls.add(c), remove: c => cls.delete(c), toggle: (c, on) => (on ? cls.add(c) : cls.delete(c)), contains: c => cls.has(c) },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }),
    remove() {}, appendChild() {}, closest: () => null, _cls: cls,
  };
}

function load(search) {
  const els = {};
  const listeners = {};
  const document = {
    documentElement: { style: { setProperty() {} }, classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } } },
    body: el('body'),
    querySelector: s => (els[s] ||= el(s)),
    createElement: () => el('x'),
    addEventListener: (t, f) => { (listeners[t] ||= []).push(f); },
  };
  const window = { addEventListener() {}, innerWidth: 400, innerHeight: 800 };
  const ctx = {
    window, document, location: { search: search || '' }, URLSearchParams, console, Math, Date, Promise,
    setTimeout: () => 0, clearTimeout() {}, getComputedStyle: () => ({ getPropertyValue: () => '#fff' }),
  };
  window.window = window;
  vm.createContext(ctx);
  const dir = path.join(__dirname, '..', 'game');
  vm.runInContext(fs.readFileSync(path.join(dir, 'engine.js'), 'utf8'), ctx);
  // classic-script globals: engine assigns to window.StonefangEngine
  assert.ok(window.StonefangEngine, 'engine exported to window');
  vm.runInContext(fs.readFileSync(path.join(dir, 'ui.js'), 'utf8'), ctx);
  const click = (target) => listeners.click.forEach(f => f({ target, preventDefault() {} }));
  return { window, els, click };
}

function target(act, data = {}, id) {
  const t = el(id || 'btn');
  t.dataset = { act, ...data };
  t.closest = sel => (sel === '[data-act]' || sel === `[data-act="${act}"]` ? t : (id && sel === '#' + id ? t : null));
  return t;
}

test('ui.js loads, start screen renders, title is Stonefang Arena', () => {
  const { window, els } = load('');
  assert.ok(window.__stonefang);
  assert.ok(els['#start']._cls.has('show'));
  assert.match(els['#picks'].innerHTML, /Thunderclaw/);
  const html = fs.readFileSync(path.join(__dirname, '..', 'game', 'index.html'), 'utf8');
  assert.match(html, /STONEFANG ARENA/);
  assert.match(html, /Primordial/);
  assert.doesNotMatch(html, /type=["']?module|fetch\(|fonts\.googleapis/);
});

test('?seed=N is honored, autoplay completes and shows the game-over screen', () => {
  const { window, els } = load('?seed=1234');
  const r = window.__stonefang.autoplay({ tribe: 'ember' });
  assert.equal(r.seed, 1234);
  assert.ok(window.__stonefang.state.over);
  assert.ok(r.round <= 20);
  assert.ok(els['#end']._cls.has('show'));
  assert.match(els['#endT'].textContent, /Victory|Extinction|Draw/);
});

test('human buy -> action -> attack -> end through click handlers without errors', () => {
  const { window, els, click } = load('?seed=99');
  const H = window.__stonefang;
  let rewound = 0, bought = 0;
  for (let seed = 1; seed <= 30; seed++) {
    H.start('chrono', seed);
    const S = H.state, E = H.engine;
    if (S.turn === 1) { E.endTurn(S, 1); }
    const me = S.players[0];
    me.hand = [E.makeCard(S, 'seer'), E.makeCard(S, 'lancer'), E.makeCard(S, 'lost')];
    me.amber = 5;
    H.render(); assert.match(els['#bowlW'].innerHTML, /bowl/); assert.match(els['#poolF'].innerHTML, /Buy/); assert.ok(!els['#poolF'].disabled, 'phase button live on your turn');
    // Buy phase: no cards play; buy the cheapest shop card
    click(target('hd', { i: '0' }));
    assert.equal(me.play.length, 0, 'nothing is played in the Buy phase');
    me.amber = 10;
    const slot = me.market.findIndex(Boolean), want = me.market[slot];
    click(target('buy', { i: String(slot) }));
    if (me.bought) bought++;
    assert.equal(me.amber, 10 - E.CARDS[want.k].cost);
    assert.ok(me.hand.includes(want), 'bought card is in hand');
    assert.equal(S.phase, 'action', 'buying ends the Buy phase');
    click(target('buy', { i: String(slot) }));
    assert.equal(me.bought, 1, 'second buy refused');
    // Action phase: play Lost Traveler, then the Seer rewinds it
    click(target('hd', { i: me.hand.findIndex(c => c.k === 'lost') + '' }));
    click(target('hd', { i: me.hand.findIndex(c => c.k === 'seer') + '' }));
    if (S.pending) {
      assert.ok(els['#purge']._cls.has('show'), 'rewind picker shown');
      click(target('x', {}, 'poolF'));
      assert.equal(S.phase, 'action', 'blocked while choosing');
      click(target('rewind', { id: String(E.rewindOptions(S, 0)[0].id) }));
      assert.equal(S.pending, null);
      rewound++;
    }
    click(target('x', {}, 'poolF'));
    assert.equal(S.phase, 'attack');
    assert.ok(!me.play.some(c => E.CARDS[c.k].ty === 'act'), 'Action cards cleared from play');
    click(target('hd', { i: me.hand.findIndex(c => c.k === 'lancer') + '' }));
    assert.ok(me.fang >= 3);
    click(target('x', {}, 'poolF'));
    assert.equal(S.turn, 1, 'turn passed to AI');
    const before = JSON.stringify(me);
    click(target('buy', { i: '0' }));
    click(target('hd', { i: '0' }));
    assert.equal(JSON.stringify(me), before);
  }
  assert.ok(rewound > 20 && bought > 20, 'rewind ' + rewound + ' buys ' + bought);
});
