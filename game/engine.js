/* Stonefang Arena — Primordial. Pure rules engine (no DOM).
 * Implements docs/design.md v1 exactly. Classic script: exports via module.exports
 * when present (Node / node --test), else window.StonefangEngine (browser, file://).
 *
 * All actions take (state, who, ...) and return {ok, error?, events}. Events are plain
 * objects the UI animates from. State is plain JSON (seeded RNG lives in state.rng).
 */
(function (root) {
  'use strict';

  var RULES = {
    startHP: 25,
    maxHP: 25,
    starterChips: 6,
    starterClubs: 3,
    firstTurnDraw: 3,        // the game's very first turn (first-player handicap)
    openingDraw: 4,          // the second player's first turn
    turnDraw: 3,             // every later turn: draw 3...
    handCap: 7,              // ...but the turn draw never takes your hand above 7
    tradeIn: true,           // every buy burns one Amber Chip or Bone Club for good (while any remain)
    marketSlots: 5,
    shardCost: 2,
    allyMin: 2,
    meteorRound: 8,          // meteor damage = round - (meteorRound - 1)
    effectOrder: ['amber', 'fang', 'heal', 'draw', 'purge'],
    purgeKinds: ['chip', 'club'],
    purgeZones: ['hand', 'deck', 'discard'],
    supplyCount: function (cost) { return cost <= 2 ? 3 : cost <= 4 ? 2 : 1; },
    ai: { costMul: 2, ownTribe: 4, perOwned: 0.5, fangBonus: 3, fangRivalHP: 10, healBonus: 3, healSelfHP: 12, drawPurgeBonus: 2, amberSourcesForChipPurge: 8 }
  };

  var TRIBES = {
    dino: { name: 'Thunderclaw', tag: 'Overwhelm them with raw Fang' },
    ember: { name: 'Emberkin', tag: 'Kindle Amber, heal, outlast' },
    chrono: { name: 'Chrononauts', tag: 'Draw deep, purge the weak' },
    neutral: { name: 'Wild', tag: '' }
  };
  var PLAYABLE_TRIBES = ['dino', 'ember', 'chrono'];
  var SIGNATURE = { dino: 'hatch', ember: 'spark', chrono: 'lost' };

  // e = base effect, al = Ally bonus (null = none)
  var CARDS = {
    chip:    { name: 'Amber Chip', tribe: 'neutral', cost: 0, e: { amber: 1 }, al: null },
    club:    { name: 'Bone Club', tribe: 'neutral', cost: 0, e: { fang: 1 }, al: null },
    hatch:   { name: 'Hatchling', tribe: 'dino', cost: 0, e: { fang: 2 }, al: null },
    spark:   { name: 'Fire Starter', tribe: 'ember', cost: 0, e: { amber: 2 }, al: null },
    lost:    { name: 'Lost Traveler', tribe: 'chrono', cost: 0, e: { amber: 1, draw: 1 }, al: null },
    compy:   { name: 'Compy Swarm', tribe: 'dino', cost: 1, e: { fang: 1 }, al: { fang: 2, amber: 1 } },
    raptor:  { name: 'Raptor Pack', tribe: 'dino', cost: 2, e: { fang: 2 }, al: { fang: 2 } },
    ptera:   { name: 'Pteranodon', tribe: 'dino', cost: 2, e: { fang: 1, draw: 1 }, al: { amber: 1 } },
    dilo:    { name: 'Dilophosaur', tribe: 'dino', cost: 3, e: { fang: 2, draw: 1 }, al: { fang: 2 } },
    trike:   { name: 'Triceratops', tribe: 'dino', cost: 3, e: { fang: 3 }, al: { heal: 2 } },
    brach:   { name: 'Brachiosaurus', tribe: 'dino', cost: 4, e: { heal: 4, fang: 1 }, al: { draw: 1 } },
    spino:   { name: 'Spinosaurus', tribe: 'dino', cost: 5, e: { fang: 5 }, al: { draw: 1 } },
    rex:     { name: 'Scarred Tyrant', tribe: 'dino', cost: 7, e: { fang: 8 }, al: { fang: 3 } },
    shaman:  { name: 'Ember Shaman', tribe: 'ember', cost: 2, e: { amber: 2 }, al: { heal: 2 } },
    painter: { name: 'Cave Painter', tribe: 'ember', cost: 2, e: { amber: 1, draw: 1 }, al: { amber: 1, fang: 1 } },
    totem:   { name: 'Bone Totem', tribe: 'ember', cost: 3, e: { amber: 2, heal: 2 }, al: { amber: 1 } },
    hunter:  { name: 'Bow Hunter', tribe: 'ember', cost: 3, e: { fang: 4 }, al: { amber: 2 } },
    saber:   { name: 'Sabertooth Spirit', tribe: 'ember', cost: 4, e: { fang: 4 }, al: { heal: 3 } },
    mammoth: { name: 'Mammoth Rider', tribe: 'ember', cost: 5, e: { fang: 4, amber: 2 }, al: { fang: 2 } },
    storm:   { name: 'Storm Caller', tribe: 'ember', cost: 5, e: { amber: 3, draw: 1 }, al: { fang: 3 } },
    elder:   { name: 'Elder of Flame', tribe: 'ember', cost: 6, e: { amber: 4, heal: 4 }, al: { fang: 4 } },
    drifter: { name: 'Rift Drifter', tribe: 'chrono', cost: 1, e: { fang: 2 }, al: { amber: 1 } },
    seer:    { name: 'Echo Seer', tribe: 'chrono', cost: 3, e: { draw: 1, purge: 1 }, al: { fang: 1 } },
    lancer:  { name: 'Psi Lancer', tribe: 'chrono', cost: 3, e: { fang: 3 }, al: { draw: 1 } },
    anchor:  { name: 'Time Anchor', tribe: 'chrono', cost: 4, e: { heal: 3, purge: 1 }, al: { fang: 3 } },
    weaver:  { name: 'Paradox Weaver', tribe: 'chrono', cost: 4, e: { amber: 2, draw: 1 }, al: { purge: 1 } },
    rift:    { name: 'Rift Opener', tribe: 'chrono', cost: 5, e: { amber: 3, draw: 1 }, al: { amber: 2 } },
    oracle:  { name: 'Hourglass Oracle', tribe: 'chrono', cost: 5, e: { fang: 4, draw: 1 }, al: { heal: 3 } },
    sage:    { name: 'Chrono Sage', tribe: 'chrono', cost: 6, e: { draw: 2, fang: 3 }, al: { amber: 3 } },
    shard:   { name: 'Amber Shard', tribe: 'neutral', cost: 2, e: { amber: 2 }, al: null }
  };
  var MARKET_KEYS = ['compy', 'raptor', 'ptera', 'dilo', 'trike', 'brach', 'spino', 'rex',
    'shaman', 'painter', 'totem', 'hunter', 'saber', 'mammoth', 'storm', 'elder',
    'drifter', 'seer', 'lancer', 'anchor', 'weaver', 'rift', 'oracle', 'sage'];

  /* ---------------- RNG (mulberry32, state kept in game state) ---------------- */
  function mulberry32Step(a) {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return { next: a, value: ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
  }
  function rand(state) { var r = mulberry32Step(state.rng); state.rng = r.next; return r.value; }
  function randInt(state, n) { return Math.floor(rand(state) * n); }
  function shuffle(state, arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = randInt(state, i + 1); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }

  /* ---------------- helpers ---------------- */
  function mk(state, key) { return { id: ++state.nextId, k: key }; }
  function card(key) { return CARDS[key]; }
  function other(who) { return who ^ 1; }
  function owned(p) { return p.deck.concat(p.hand, p.discard, p.play); }
  function hasEffect(key, kind) { var c = CARDS[key]; return !!(c.e[kind] || (c.al && c.al[kind])); }
  function ok(events) { return { ok: true, events: events }; }
  function fail(error) { return { ok: false, error: error, events: [] }; }

  function guard(state, who) {
    if (!state) return 'no game';
    if (state.over) return 'game over';
    if (who !== state.turn) return 'not your turn';
    if (state.pending) return 'choice pending';
    return null;
  }

  /* ---------------- setup ---------------- */
  function newPlayer(state, name, tribe, ai) {
    var deck = [], i;
    for (i = 0; i < RULES.starterChips; i++) deck.push(mk(state, 'chip'));
    for (i = 0; i < RULES.starterClubs; i++) deck.push(mk(state, 'club'));
    deck.push(mk(state, SIGNATURE[tribe]));
    shuffle(state, deck);
    return { name: name, tribe: tribe, ai: ai, hp: RULES.startHP, deck: deck, hand: [], discard: [], play: [],
      amber: 0, fang: 0, allied: {}, purged: [] };
  }

  /** opts: {seed, tribe, aiTribe?, bothAI?} */
  function newGame(opts) {
    opts = opts || {};
    var seed = (opts.seed == null ? 1 : Number(opts.seed)) >>> 0;
    var tribe = PLAYABLE_TRIBES.indexOf(opts.tribe) >= 0 ? opts.tribe : 'dino';
    var state = { seed: seed, rng: seed, nextId: 0, round: 1, turn: 0, first: 0, turnCount: 0,
      over: false, result: null, players: [], pending: null, queue: [], playAllQueue: [],
      stats: { turns: 0 } };
    var others = PLAYABLE_TRIBES.filter(function (t) { return t !== tribe; });
    var aiTribe = others.indexOf(opts.aiTribe) >= 0 ? opts.aiTribe : others[randInt(state, 2)];
    var first = randInt(state, 2);
    state.players.push(newPlayer(state, 'You', tribe, !!opts.bothAI));
    state.players.push(newPlayer(state, 'Rival', aiTribe, true));
    // Each player has their own Trading Grounds, stocked only with their own tribe's cards.
    state.players.forEach(function (p) {
      p.supply = []; p.market = [];
      MARKET_KEYS.forEach(function (k) {
        if (CARDS[k].tribe !== p.tribe) return;
        for (var i = 0, n = RULES.supplyCount(CARDS[k].cost); i < n; i++) p.supply.push(mk(state, k));
      });
      shuffle(state, p.supply);
      for (var s = 0; s < RULES.marketSlots; s++) p.market.push(p.supply.pop() || null);
    });
    state.first = first;
    state.turn = first;
    var ev = [{ t: 'coin', first: first }];
    beginTurn(state, ev);
    state.events = ev;
    return state;
  }

  /* ---------------- core resolution ---------------- */
  function draw(state, who, n, ev) {
    var p = state.players[who], got = 0;
    for (var i = 0; i < n; i++) {
      if (!p.deck.length) {
        if (!p.discard.length) break;
        p.deck = shuffle(state, p.discard);
        p.discard = [];
        ev.push({ t: 'reshuffle', who: who, n: p.deck.length });
      }
      p.hand.push(p.deck.pop());
      got++;
    }
    ev.push({ t: 'draw', who: who, n: got, want: n });
    return got;
  }

  function checkEnd(state, ev) {
    if (state.over) return true;
    var d0 = state.players[0].hp <= 0, d1 = state.players[1].hp <= 0;
    if (!d0 && !d1) return false;
    state.over = true;
    state.pending = null; state.queue = []; state.playAllQueue = [];
    state.result = d0 && d1 ? { draw: true, winner: null } : { draw: false, winner: d0 ? 1 : 0 };
    if (ev) ev.push({ t: 'over', result: state.result, round: state.round });
    return true;
  }

  function beginTurn(state, ev) {
    var who = state.turn, p = state.players[who];
    state.turnCount++;
    state.stats.turns = state.turnCount;
    if (state.turnCount > 1 && who === state.first) state.round++;
    p.amber = 0; p.fang = 0; p.allied = {};
    state.undo = null;
    ev.push({ t: 'turn', who: who, round: state.round });
    if (state.round >= RULES.meteorRound) {
      var dmg = state.round - (RULES.meteorRound - 1);
      p.hp -= dmg;
      ev.push({ t: 'damage', who: who, n: dmg, src: 'meteor' });
      if (checkEnd(state, ev)) return;
    }
    // Opening hands: 3 for the game's first turn, 5 for the other player's first turn.
    // After that, unplayed cards stay in hand and you draw 2, never past the hand cap of 7.
    var n = state.turnCount === 1 ? RULES.firstTurnDraw
      : state.turnCount === 2 ? RULES.openingDraw
      : Math.min(RULES.turnDraw, RULES.handCap - p.hand.length);
    draw(state, who, Math.max(0, n), ev);
  }

  function effectSteps(who, eff, src, ally) {
    var steps = [];
    if (!eff) return steps;
    RULES.effectOrder.forEach(function (kind) {
      if (eff[kind]) steps.push({ who: who, kind: kind, n: eff[kind], src: src, ally: ally });
    });
    return steps;
  }

  function purgeOptions(state, who) {
    var p = state.players[who], out = [];
    RULES.purgeZones.forEach(function (zone) {
      RULES.purgeKinds.forEach(function (kind) {
        var n = p[zone].filter(function (c) { return c.k === kind; }).length;
        if (n) out.push({ zone: zone, kind: kind, count: n });
      });
    });
    return out;
  }

  function amberSources(p) {
    return owned(p).filter(function (c) { return CARDS[c.k].e.amber > 0; }).length;
  }

  /** AI Purge heuristic (design.md): chip while >= 8 Amber sources owned, else club; fall back to the other. */
  function aiPurgeChoice(state, who) {
    var p = state.players[who], opts = purgeOptions(state, who);
    if (!opts.length) return null;
    var pref = amberSources(p) >= RULES.ai.amberSourcesForChipPurge ? ['chip', 'club'] : ['club', 'chip'];
    var zonePref = ['discard', 'deck', 'hand'];
    for (var a = 0; a < pref.length; a++) {
      for (var z = 0; z < zonePref.length; z++) {
        for (var i = 0; i < opts.length; i++) if (opts[i].kind === pref[a] && opts[i].zone === zonePref[z]) return { zone: opts[i].zone, kind: opts[i].kind };
      }
    }
    return null;
  }

  /** Trade-ins pick only the kind; take it from discard first, then deck, then hand. */
  function tradeZone(opts, kind) {
    var zones = ['discard', 'deck', 'hand'];
    for (var z = 0; z < zones.length; z++) for (var i = 0; i < opts.length; i++) if (opts[i].kind === kind && opts[i].zone === zones[z]) return { zone: zones[z], kind: kind };
    return null;
  }

  function doPurge(state, who, zone, kind, ev, trade) {
    var p = state.players[who], pile = p[zone];
    var idx = -1;
    for (var i = 0; i < pile.length; i++) if (pile[i].k === kind) { idx = i; break; }
    if (idx < 0) return false;
    var c = pile.splice(idx, 1)[0];
    p.purged.push(c);
    ev.push({ t: 'purge', who: who, zone: zone, card: c, trade: !!trade });
    return true;
  }

  function runQueue(state, ev) {
    while (state.queue.length && !state.over) {
      var s = state.queue.shift(), p = state.players[s.who];
      if (s.kind === 'allyFire') { ev.push({ t: 'ally', who: s.who, card: s.src }); continue; }
      if (s.kind === 'amber') { p.amber += s.n; ev.push({ t: 'amber', who: s.who, n: s.n, ally: s.ally }); }
      else if (s.kind === 'fang') { p.fang += s.n; ev.push({ t: 'fang', who: s.who, n: s.n, ally: s.ally }); }
      else if (s.kind === 'heal') {
        var before = p.hp; p.hp = Math.min(RULES.maxHP, p.hp + s.n);
        ev.push({ t: 'heal', who: s.who, n: p.hp - before, want: s.n });
      }
      else if (s.kind === 'draw') draw(state, s.who, s.n, ev);
      else if (s.kind === 'purge') {
        for (var k = 0; k < s.n; k++) {
          var opts = purgeOptions(state, s.who);
          if (!opts.length) { ev.push({ t: 'purgeNone', who: s.who }); continue; }
          var kinds = opts.map(function (o) { return o.kind; }).filter(function (k, i, a) { return a.indexOf(k) === i; });
          if (p.ai || (s.trade && kinds.length === 1)) {
            // the AI always chooses itself; a trade-in with only one kind left needs no choice
            var ch = p.ai ? aiPurgeChoice(state, s.who) : tradeZone(opts, kinds[0]);
            doPurge(state, s.who, ch.zone, ch.kind, ev, s.trade);
          } else {
            // remaining purges of this step go back to the front of the queue
            if (s.n - k - 1 > 0) state.queue.unshift({ who: s.who, kind: 'purge', n: s.n - k - 1, src: s.src, ally: s.ally });
            state.pending = { type: 'purge', who: s.who, options: opts, trade: !!s.trade };
            ev.push({ t: 'pending', who: s.who, type: 'purge' });
            return;
          }
        }
      }
    }
  }

  /* Take-back: cards played since the last "lock" can return to hand. Buying, drawing or purging locks
   * everything in play (those can't be undone without revealing/unrevealing hidden cards). */
  var UNDO_FIELDS = ['hp', 'deck', 'hand', 'discard', 'play', 'amber', 'fang', 'allied', 'purged'];
  function snapPlayer(p) { var o = {}; UNDO_FIELDS.forEach(function (f) { o[f] = JSON.parse(JSON.stringify(p[f])); }); return o; }
  function playInternal(state, who, idx, ev) {
    var p = state.players[who];
    if (!state.undo) state.undo = { who: who, snap: snapPlayer(p), ids: [] };
    var n0 = ev.length;
    var c = p.hand.splice(idx, 1)[0];
    p.play.push(c);
    var d = CARDS[c.k];
    ev.push({ t: 'play', who: who, card: c });
    var steps = effectSteps(who, d.e, c, false);
    if (d.tribe !== 'neutral') {
      var mates = p.play.filter(function (m) { return CARDS[m.k].tribe === d.tribe; });
      if (mates.length >= RULES.allyMin) {
        mates.forEach(function (m) {
          if (CARDS[m.k].al && !p.allied[m.id]) {
            p.allied[m.id] = true;
            steps.push({ who: who, kind: 'allyFire', src: m });
            steps = steps.concat(effectSteps(who, CARDS[m.k].al, m, true));
          }
        });
      }
    }
    state.queue = state.queue.concat(steps);
    runQueue(state, ev);
    var locks = ev.slice(n0).some(function (e) { return e.t === 'draw' || e.t === 'pending' || e.t === 'purge' || e.t === 'purgeNone'; });
    if (locks) state.undo = null; else state.undo.ids.push(c.id);
  }

  function canUnplay(state, who, cardId) {
    return !!(state && !state.over && !state.pending && state.turn === who && state.undo && state.undo.who === who && state.undo.ids.indexOf(cardId) >= 0);
  }

  /** Return a played card to hand: rewind to the last lock, then replay the other unlocked cards in order. */
  function unplay(state, who, cardId) {
    var g = guard(state, who); if (g) return fail(g);
    if (!canUnplay(state, who, cardId)) return fail('that card is locked in');
    var p = state.players[who], u = state.undo, keep = u.ids.filter(function (id) { return id !== cardId; });
    UNDO_FIELDS.forEach(function (f) { p[f] = JSON.parse(JSON.stringify(u.snap[f])); });
    state.undo = { who: who, snap: u.snap, ids: [] };
    var scratch = [];
    keep.forEach(function (id) {
      for (var i = 0; i < p.hand.length; i++) if (p.hand[i].id === id) { playInternal(state, who, i, scratch); break; }
    });
    var back = null;
    for (var j = 0; j < p.hand.length; j++) if (p.hand[j].id === cardId) back = p.hand[j];
    return ok([{ t: 'unplay', who: who, card: back }]);
  }

  function continuePlayAll(state, ev) {
    while (state.playAllQueue.length && !state.pending && !state.over) {
      var id = state.playAllQueue.shift(), hand = state.players[state.turn].hand, idx = -1;
      for (var i = 0; i < hand.length; i++) if (hand[i].id === id) { idx = i; break; }
      if (idx >= 0) playInternal(state, state.turn, idx, ev);
    }
  }

  /* ---------------- public actions ---------------- */
  function play(state, who, handIndex) {
    var g = guard(state, who); if (g) return fail(g);
    var p = state.players[who];
    if (!(handIndex >= 0 && handIndex < p.hand.length)) return fail('no such card');
    var ev = [];
    playInternal(state, who, handIndex, ev);
    return ok(ev);
  }

  function playAll(state, who) {
    var g = guard(state, who); if (g) return fail(g);
    var ev = [];
    state.playAllQueue = state.players[who].hand.map(function (c) { return c.id; });
    continuePlayAll(state, ev);
    return ok(ev);
  }

  function choosePurge(state, who, zone, kind) {
    if (!state || state.over) return fail('game over');
    var pd = state.pending;
    if (!pd || pd.type !== 'purge' || pd.who !== who) return fail('no purge pending');
    if (RULES.purgeKinds.indexOf(kind) < 0) return fail('ineligible');
    var ev = [];
    if (pd.trade) { var tz = tradeZone(purgeOptions(state, who), kind); if (!tz) return fail('ineligible'); zone = tz.zone; }
    if (RULES.purgeZones.indexOf(zone) < 0) return fail('ineligible');
    if (!doPurge(state, who, zone, kind, ev, pd.trade)) return fail('ineligible');
    state.pending = null;
    runQueue(state, ev);
    continuePlayAll(state, ev);
    return ok(ev);
  }

  /** Trade-in: a buy burns one Amber Chip or Bone Club for good. No starters left: the buy just adds the card. */
  function tradeIn(state, who, card, ev) {
    if (!RULES.tradeIn || !purgeOptions(state, who).length) return;
    state.queue.push({ who: who, kind: 'purge', n: 1, src: card, trade: true });
    runQueue(state, ev);
  }

  /** slot: 0..4 for the buyer's own market, 'shard' (or -1) for Amber Shard. Bought cards go on top of the deck. */
  function buy(state, who, slot) {
    var g = guard(state, who); if (g) return fail(g);
    var p = state.players[who], c, ev = [];
    if (slot === 'shard' || slot === -1) {
      if (p.amber < RULES.shardCost) return fail('not enough amber');
      c = mk(state, 'shard');
      p.amber -= RULES.shardCost;
      state.undo = null;
      p.deck.push(c); // bought cards go on top of your deck: you draw them next turn
      ev.push({ t: 'buy', who: who, card: c, slot: 'shard' });
      tradeIn(state, who, c, ev);
      return ok(ev);
    }
    c = p.market[slot];
    if (!c) return fail('empty slot');
    if (p.amber < CARDS[c.k].cost) return fail('not enough amber');
    p.amber -= CARDS[c.k].cost;
    state.undo = null;
    p.deck.push(c);
    p.market[slot] = p.supply.pop() || null;
    ev.push({ t: 'buy', who: who, card: c, slot: slot, refill: p.market[slot] });
    tradeIn(state, who, c, ev);
    return ok(ev);
  }

  function endTurn(state, who) {
    var g = guard(state, who); if (g) return fail(g);
    var p = state.players[who], o = state.players[other(who)], ev = [];
    if (p.fang > 0) {
      o.hp -= p.fang;
      ev.push({ t: 'damage', who: other(who), n: p.fang, src: 'fang' });
    }
    if (checkEnd(state, ev)) return ok(ev);
    p.discard = p.discard.concat(p.play); // unplayed cards stay in hand
    p.play = [];
    p.amber = 0; p.fang = 0; p.allied = {};
    state.playAllQueue = []; state.queue = [];
    ev.push({ t: 'endTurn', who: who });
    state.turn = other(who);
    beginTurn(state, ev);
    return ok(ev);
  }

  /* ---------------- AI ---------------- */
  function aiScore(state, who, key) {
    var p = state.players[who], o = state.players[other(who)], d = CARDS[key], A = RULES.ai;
    var s = d.cost * A.costMul;
    if (d.tribe === p.tribe) s += A.ownTribe;
    s += A.perOwned * owned(p).filter(function (c) { return CARDS[c.k].tribe === d.tribe; }).length;
    if (hasEffect(key, 'fang') && o.hp <= A.fangRivalHP) s += A.fangBonus;
    if (hasEffect(key, 'heal') && p.hp <= A.healSelfHP) s += A.healBonus;
    if ((hasEffect(key, 'draw') || hasEffect(key, 'purge')) && state.round < RULES.meteorRound) s += A.drawPurgeBonus;
    return s;
  }

  /** Returns market slot index, 'shard', or null (nothing to buy). Consumes RNG only on ties. */
  function aiChooseBuy(state, who) {
    var p = state.players[who], best = -Infinity, cands = [];
    p.market.forEach(function (c, i) {
      if (!c || CARDS[c.k].cost > p.amber) return;
      var s = aiScore(state, who, c.k);
      if (s > best) { best = s; cands = [i]; } else if (s === best) cands.push(i);
    });
    if (cands.length) return cands.length === 1 ? cands[0] : cands[randInt(state, cands.length)];
    if (p.amber >= RULES.shardCost) return 'shard';
    return null;
  }

  /** Next AI action for the active player (or a pending purge). */
  function aiChooseAction(state) {
    if (state.over) return null;
    if (state.pending) {
      var ch = aiPurgeChoice(state, state.pending.who);
      return { type: 'purge', who: state.pending.who, zone: ch.zone, kind: ch.kind };
    }
    var who = state.turn, p = state.players[who];
    if (p.hand.length) return { type: 'play', who: who, index: 0 };
    var b = aiChooseBuy(state, who);
    if (b !== null) return { type: 'buy', who: who, slot: b };
    return { type: 'end', who: who };
  }

  function apply(state, a) {
    if (!a) return fail('no action');
    if (a.type === 'play') return play(state, a.who, a.index);
    if (a.type === 'playAll') return playAll(state, a.who);
    if (a.type === 'buy') return buy(state, a.who, a.slot);
    if (a.type === 'end') return endTurn(state, a.who);
    if (a.type === 'purge') return choosePurge(state, a.who, a.zone, a.kind);
    return fail('unknown action');
  }

  /** Perform one AI step for whoever must act. Returns the action result (with .action). */
  function aiStep(state) {
    var a = aiChooseAction(state);
    var r = apply(state, a);
    r.action = a;
    if (a && !r.ok) throw new Error('AI made illegal action ' + JSON.stringify(a) + ': ' + r.error);
    return r;
  }

  /** AI plays both sides to completion. */
  function autoplay(state, maxSteps) {
    maxSteps = maxSteps || 20000;
    var steps = 0;
    while (!state.over) {
      aiStep(state);
      if (++steps > maxSteps) throw new Error('autoplay did not terminate');
    }
    return state.result;
  }

  var api = {
    RULES: RULES, CARDS: CARDS, TRIBES: TRIBES, PLAYABLE_TRIBES: PLAYABLE_TRIBES, SIGNATURE: SIGNATURE, MARKET_KEYS: MARKET_KEYS,
    newGame: newGame, play: play, playAll: playAll, unplay: unplay, canUnplay: canUnplay, buy: buy, endTurn: endTurn, choosePurge: choosePurge,
    purgeOptions: purgeOptions, checkEnd: checkEnd, owned: owned, amberSources: amberSources,
    aiScore: aiScore, aiChooseBuy: aiChooseBuy, aiPurgeChoice: aiPurgeChoice, aiChooseAction: aiChooseAction,
    aiStep: aiStep, autoplay: autoplay, apply: apply,
    rand: rand, shuffle: shuffle, mulberry32Step: mulberry32Step, makeCard: mk, card: card
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.StonefangEngine = api;
})(typeof window !== 'undefined' ? window : this);
