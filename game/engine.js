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
    startHP: 38,
    maxHP: 38,
    starterChips: 8,
    starterClubs: 4,
    firstTurnDraw: 3,        // the game's very first turn (first-player handicap)
    openingDraw: 4,          // the second player's first turn
    turnDraw: 3,             // every later turn: draw 3...
    handCap: 7,              // ...but the turn draw never takes your hand above 7
    buysPerTurn: 1,          // one buy per turn (Buy phase); the bought card goes to your hand
    singleUse: ['chip', 'club'], // starters burn for good at end of the turn they're played
    marketSlots: 4,
    shardCost: 2,
    allyMin: 2,
    meteorRound: 8,          // meteor damage = round - (meteorRound - 1)
    effectOrder: ['amber', 'fang', 'heal', 'draw', 'gather', 'rewind'],
    supplyCount: function (cost) { return cost <= 2 ? 3 : cost <= 4 ? 2 : 1; },
    ai: { costMul: 2, ownTribe: 4, perOwned: 0.5, fangBonus: 3, fangRivalHP: 10, healBonus: 3, healSelfHP: 12, drawPurgeBonus: 2, amberSourcesForChipPurge: 8 }
  };

  var TRIBES = {
    dino: { name: 'Thunderclaw', tag: 'All-out attack' },
    ember: { name: 'Emberkin', tag: 'A bit of everything' },
    chrono: { name: 'Chrononauts', tag: 'Actions that bend time' },
    neutral: { name: 'Neutral', tag: '' }
  };
  var PLAYABLE_TRIBES = ['dino', 'ember', 'chrono'];
  var SIGNATURE = { dino: 'hatch', ember: 'spark', chrono: 'lost' };

  // ty = card type, played in its phase: res (Buy phase), act (Action phase), atk (Attack phase).
  // sub = Attack label: character or spell. e = base effect, al = Ally bonus (any effect).
  // Only Resources (objects: Amber Chip, Amber Shard) make Amber directly. Other cards Gather: they put Amber Chips
  // into your hand for next turn's Buy phase.
  var CARDS = {
    chip:    { name: 'Amber Chip', tribe: 'neutral', ty: 'res', cost: 0, e: { amber: 1 }, al: null },
    club:    { name: 'Bone Club', tribe: 'neutral', ty: 'atk', cost: 0, e: { fang: 1 }, al: null },
    hatch:   { name: 'Hatchling', tribe: 'dino', ty: 'atk', sub: 'character', cost: 0, e: { fang: 2 }, al: null },
    spark:   { name: 'Fire Starter', tribe: 'ember', ty: 'act', cost: 0, e: { gather: 1 }, al: null },
    lost:    { name: 'Lost Traveler', tribe: 'chrono', ty: 'act', cost: 0, e: { heal: 2, draw: 1 }, al: null },
    compy:   { name: 'Compy Swarm', tribe: 'dino', ty: 'atk', sub: 'character', cost: 1, e: { fang: 1 }, al: { fang: 2 } },
    raptor:  { name: 'Raptor Pack', tribe: 'dino', ty: 'atk', sub: 'character', cost: 1, e: { fang: 2 }, al: { fang: 2 } },
    ptera:   { name: 'Pteranodon', tribe: 'dino', ty: 'atk', sub: 'character', cost: 1, e: { fang: 1, gather: 1 }, al: { fang: 2 } },
    dilo:    { name: 'Dilophosaur', tribe: 'dino', ty: 'atk', sub: 'character', cost: 3, e: { fang: 3 }, al: { draw: 1 } },
    trike:   { name: 'Triceratops', tribe: 'dino', ty: 'atk', sub: 'character', cost: 3, e: { fang: 3 }, al: { heal: 2 } },
    brach:   { name: 'Brachiosaurus', tribe: 'dino', ty: 'act', cost: 4, e: { heal: 3, draw: 1 }, al: { fang: 2 } },
    spino:   { name: 'Spinosaurus', tribe: 'dino', ty: 'atk', sub: 'character', cost: 5, e: { fang: 5 }, al: { draw: 1 } },
    rex:     { name: 'Scarred Tyrant', tribe: 'dino', ty: 'atk', sub: 'character', cost: 7, e: { fang: 8 }, al: { fang: 3 } },
    shaman:  { name: 'Ember Shaman', tribe: 'ember', ty: 'act', cost: 2, e: { heal: 1, gather: 1 }, al: { heal: 2 } },
    painter: { name: 'Cave Painter', tribe: 'ember', ty: 'act', cost: 2, e: { draw: 2 }, al: { fang: 1 } },
    totem:   { name: 'Bone Totem', tribe: 'ember', ty: 'act', cost: 3, e: { gather: 2 }, al: { heal: 2 } },
    hunter:  { name: 'Bow Hunter', tribe: 'ember', ty: 'atk', sub: 'character', cost: 3, e: { fang: 4 }, al: { heal: 1 } },
    saber:   { name: 'Sabertooth Spirit', tribe: 'ember', ty: 'atk', sub: 'spell', cost: 4, e: { fang: 4 }, al: { heal: 2 } },
    mammoth: { name: 'Mammoth Rider', tribe: 'ember', ty: 'atk', sub: 'character', cost: 5, e: { fang: 5 }, al: { fang: 2 } },
    storm:   { name: 'Storm Caller', tribe: 'ember', ty: 'act', cost: 5, e: { heal: 2, draw: 1 }, al: { fang: 3 } },
    elder:   { name: 'Elder of Flame', tribe: 'ember', ty: 'act', cost: 6, e: { heal: 3, gather: 3 }, al: { fang: 4 } },
    drifter: { name: 'Rift Drifter', tribe: 'chrono', ty: 'atk', sub: 'character', cost: 1, e: { fang: 2 }, al: { draw: 1 } },
    seer:    { name: 'Echo Seer', tribe: 'chrono', ty: 'act', cost: 3, e: { draw: 1, rewind: 1 }, al: { fang: 1 } },
    lancer:  { name: 'Psi Lancer', tribe: 'chrono', ty: 'atk', sub: 'spell', cost: 3, e: { fang: 3 }, al: { draw: 1 } },
    anchor:  { name: 'Time Anchor', tribe: 'chrono', ty: 'act', cost: 4, e: { heal: 3, rewind: 1 }, al: { fang: 3 } },
    weaver:  { name: 'Paradox Weaver', tribe: 'chrono', ty: 'act', cost: 4, e: { draw: 2 }, al: { rewind: 1 } },
    rift:    { name: 'Rift Opener', tribe: 'chrono', ty: 'act', cost: 5, e: { draw: 1, gather: 2 }, al: { gather: 1 } },
    oracle:  { name: 'Hourglass Oracle', tribe: 'chrono', ty: 'act', cost: 5, e: { heal: 2, draw: 2 }, al: { fang: 3 } },
    sage:    { name: 'Chrono Sage', tribe: 'chrono', ty: 'act', cost: 6, e: { draw: 3 }, al: { fang: 4 } },
    shard:   { name: 'Amber Shard', tribe: 'neutral', ty: 'res', cost: 2, e: { amber: 2 }, al: null }
  };
  var PHASES = ['buy', 'action', 'attack'];
  var PHASE_TYPE = { buy: 'res', action: 'act', attack: 'atk' };
  var TYPE_NAME = { res: 'Resource', act: 'Action', atk: 'Attack' };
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

  function phaseOf(state) { return state.phase || 'buy'; }
  function cardPlayable(state, c) { return CARDS[c.k].ty === PHASE_TYPE[phaseOf(state)]; }
  function canPlay(state, who, idx) { var c = state.players[who].hand[idx]; return !!c && cardPlayable(state, c); }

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
      amber: 0, fang: 0, allied: {}, burned: [], bought: 0, spent: [] };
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
    p.amber = 0; p.fang = 0; p.allied = {}; p.bought = 0; p.spent = [];
    state.phase = 'buy';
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

  function amberSources(p) {
    return owned(p).filter(function (c) { return CARDS[c.k].e.amber > 0; }).length;
  }

  /** Rewind: a card you played this turn goes back to your hand (cards that can Rewind are excluded, so no loops). */
  function rewindable(c) { return !hasEffect(c.k, 'rewind'); }
  function rewindOptions(state, who) { return state.players[who].play.filter(rewindable); }

  /** AI Rewind: the priciest eligible card it can replay this phase; otherwise the priciest eligible card. */
  function aiRewindChoice(state, who) {
    var best = null, bs = -1;
    rewindOptions(state, who).forEach(function (c) {
      var sc = CARDS[c.k].cost + (cardPlayable(state, c) ? 100 : 0);
      if (sc > bs) { bs = sc; best = c; }
    });
    return best;
  }

  function doRewind(state, who, cardId, ev) {
    var p = state.players[who];
    for (var i = 0; i < p.play.length; i++) if (p.play[i].id === cardId && rewindable(p.play[i])) {
      var c = p.play.splice(i, 1)[0];
      p.hand.push(c);
      ev.push({ t: 'rewind', who: who, card: c });
      return true;
    }
    return false;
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
      else if (s.kind === 'gather') {
        var got = [];
        for (var g = 0; g < s.n; g++) { var gc = mk(state, 'chip'); p.hand.push(gc); got.push(gc); }
        ev.push({ t: 'gather', who: s.who, n: s.n, cards: got });
      }
      else if (s.kind === 'rewind') {
        for (var k = 0; k < s.n; k++) {
          if (!rewindOptions(state, s.who).length) { ev.push({ t: 'rewindNone', who: s.who }); continue; }
          if (p.ai) { doRewind(state, s.who, aiRewindChoice(state, s.who).id, ev); continue; }
          // the human chooses; any remaining rewinds of this step go back to the front of the queue
          if (s.n - k - 1 > 0) state.queue.unshift({ who: s.who, kind: 'rewind', n: s.n - k - 1, src: s.src, ally: s.ally });
          state.pending = { type: 'rewind', who: s.who };
          ev.push({ t: 'pending', who: s.who, type: 'rewind' });
          return;
        }
      }
    }
  }

  /* Take-back: cards played since the last "lock" can return to hand. Buying, drawing or purging locks
   * everything in play (those can't be undone without revealing/unrevealing hidden cards). */
  var UNDO_FIELDS = ['hp', 'deck', 'hand', 'discard', 'play', 'amber', 'fang', 'allied', 'burned', 'spent'];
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
      var mates = p.play.concat(p.spent).filter(function (m) { return CARDS[m.k].tribe === d.tribe; }); // spent Resources still count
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
    var locks = ev.slice(n0).some(function (e) { return e.t === 'draw' || e.t === 'gather' || e.t === 'pending' || e.t === 'rewind' || e.t === 'rewindNone'; });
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
      if (idx >= 0 && cardPlayable(state, hand[idx])) playInternal(state, state.turn, idx, ev);
    }
  }

  /* ---------------- public actions ---------------- */
  function play(state, who, handIndex) {
    var g = guard(state, who); if (g) return fail(g);
    var p = state.players[who];
    if (!(handIndex >= 0 && handIndex < p.hand.length)) return fail('no such card');
    if (!canPlay(state, who, handIndex)) return fail(TYPE_NAME[CARDS[p.hand[handIndex].k].ty] + ' cards are played in the ' + { res: 'Buy', act: 'Action', atk: 'Attack' }[CARDS[p.hand[handIndex].k].ty] + ' phase');
    var ev = [];
    playInternal(state, who, handIndex, ev);
    return ok(ev);
  }

  function playAll(state, who) {
    var g = guard(state, who); if (g) return fail(g);
    var ev = [];
    state.playAllQueue = state.players[who].hand.filter(function (c) { return cardPlayable(state, c); }).map(function (c) { return c.id; });
    continuePlayAll(state, ev);
    return ok(ev);
  }

  function chooseRewind(state, who, cardId) {
    if (!state || state.over) return fail('game over');
    var pd = state.pending;
    if (!pd || pd.type !== 'rewind' || pd.who !== who) return fail('no rewind pending');
    var ev = [];
    if (!doRewind(state, who, cardId, ev)) return fail('not a card you can rewind');
    state.pending = null;
    runQueue(state, ev);
    continuePlayAll(state, ev);
    return ok(ev);
  }

  function canBuy(state, who) { var p = state && state.players[who]; return !!p && phaseOf(state) === 'buy' && p.bought < RULES.buysPerTurn; }

  /** Buying is over: played Resources leave play. Amber Chips burn, the rest go to the discard.
   *  They stay listed in p.spent so they still count toward Ally this turn. */
  function spendResources(state, who, ev) {
    var p = state.players[who], res = p.play.filter(function (c) { return CARDS[c.k].ty === 'res'; });
    if (!res.length) return;
    var burn = res.filter(function (c) { return RULES.singleUse.indexOf(c.k) >= 0; }), disc = res.filter(function (c) { return RULES.singleUse.indexOf(c.k) < 0; });
    p.play = p.play.filter(function (c) { return res.indexOf(c) < 0; });
    p.burned = p.burned.concat(burn);
    p.discard = p.discard.concat(disc);
    p.spent = p.spent.concat(res);
    ev.push({ t: 'spend', who: who, burned: burn, discarded: disc });
  }

  /** Move to the next phase: Buy -> Action -> Attack. An Action phase with no Action cards in hand is skipped. */
  function advance(state, who, ev) {
    var i = PHASES.indexOf(phaseOf(state));
    if (i >= PHASES.length - 1) return false;
    if (PHASES[i] === 'buy') spendResources(state, who, ev);
    state.phase = PHASES[i + 1];
    state.undo = null; state.playAllQueue = [];
    if (state.phase === 'action' && !state.players[who].hand.some(function (c) { return CARDS[c.k].ty === 'act'; })) state.phase = 'attack';
    ev.push({ t: 'phase', who: who, phase: state.phase });
    return true;
  }
  function nextPhase(state, who) {
    var g = guard(state, who); if (g) return fail(g);
    var ev = [];
    if (!advance(state, who, ev)) return fail('already in the Attack phase');
    return ok(ev);
  }

  /** slot: 0..4 for the buyer's own market, 'shard' (or -1) for Amber Shard.
   *  One buy per turn; the bought card goes straight into play and resolves (it can't be taken back). */
  function buy(state, who, slot) {
    var g = guard(state, who); if (g) return fail(g);
    var p = state.players[who], c, ev = [], refill;
    if (phaseOf(state) !== 'buy') return fail('buying is over this turn');
    if (!canBuy(state, who)) return fail('one buy per turn');
    if (slot === 'shard' || slot === -1) {
      if (p.amber < RULES.shardCost) return fail('not enough amber');
      c = mk(state, 'shard'); slot = 'shard';
      p.amber -= RULES.shardCost;
    } else {
      c = p.market[slot];
      if (!c) return fail('empty slot');
      if (p.amber < CARDS[c.k].cost) return fail('not enough amber');
      p.amber -= CARDS[c.k].cost;
      p.market[slot] = refill = p.supply.pop() || null;
    }
    p.bought++;
    state.undo = null;
    ev.push({ t: 'buy', who: who, card: c, slot: slot, refill: refill });
    p.hand.push(c);
    advance(state, who, ev); // one buy, so the Buy phase is over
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
    // played starters burn for good; everything else goes to the discard. Unplayed cards stay in hand.
    var burn = p.play.filter(function (c) { return RULES.singleUse.indexOf(c.k) >= 0; });
    p.burned = p.burned.concat(burn);
    p.discard = p.discard.concat(p.play.filter(function (c) { return RULES.singleUse.indexOf(c.k) < 0; }));
    p.play = [];
    if (burn.length) ev.push({ t: 'burn', who: who, cards: burn });
    // every turn the discard pile is shuffled back into the deck
    if (p.discard.length) {
      p.deck = shuffle(state, p.deck.concat(p.discard));
      ev.push({ t: 'shuffle', who: who, n: p.discard.length });
      p.discard = [];
    }
    p.amber = 0; p.fang = 0; p.allied = {}; p.spent = [];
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
    if ((hasEffect(key, 'draw') || hasEffect(key, 'rewind') || hasEffect(key, 'gather')) && state.round < RULES.meteorRound) s += A.drawPurgeBonus;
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
      var ch = aiRewindChoice(state, state.pending.who);
      return { type: 'rewind', who: state.pending.who, card: ch.id };
    }
    var who = state.turn, p = state.players[who], ph = phaseOf(state);
    for (var i = 0; i < p.hand.length; i++) if (cardPlayable(state, p.hand[i])) return { type: 'play', who: who, index: i };
    if (ph === 'buy') {
      var b = canBuy(state, who) ? aiChooseBuy(state, who) : null;
      if (b !== null) return { type: 'buy', who: who, slot: b };
    }
    if (ph !== 'attack') return { type: 'next', who: who };
    return { type: 'end', who: who };
  }

  function apply(state, a) {
    if (!a) return fail('no action');
    if (a.type === 'play') return play(state, a.who, a.index);
    if (a.type === 'playAll') return playAll(state, a.who);
    if (a.type === 'buy') return buy(state, a.who, a.slot);
    if (a.type === 'end') return endTurn(state, a.who);
    if (a.type === 'next') return nextPhase(state, a.who);
    if (a.type === 'rewind') return chooseRewind(state, a.who, a.card);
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
    newGame: newGame, play: play, nextPhase: nextPhase, canPlay: canPlay, cardPlayable: cardPlayable, PHASES: PHASES, PHASE_TYPE: PHASE_TYPE, TYPE_NAME: TYPE_NAME, playAll: playAll, unplay: unplay, canUnplay: canUnplay, buy: buy, canBuy: canBuy, endTurn: endTurn, chooseRewind: chooseRewind,
    rewindOptions: rewindOptions, checkEnd: checkEnd, owned: owned, amberSources: amberSources,
    aiScore: aiScore, aiChooseBuy: aiChooseBuy, aiRewindChoice: aiRewindChoice, aiChooseAction: aiChooseAction,
    aiStep: aiStep, autoplay: autoplay, apply: apply,
    rand: rand, shuffle: shuffle, mulberry32Step: mulberry32Step, makeCard: mk, card: card
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.StonefangEngine = api;
})(typeof window !== 'undefined' ? window : this);
