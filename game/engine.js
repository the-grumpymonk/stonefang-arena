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
    startGems: 5,            // no starting deck: each player starts with 5 Amber gems in their bowl...
    gemIncome: 1,            // ...gains 1 gem at the start of each later turn...
    bowlCap: 10,             // ...and the bowl never holds more than 10 (extra gems are lost)
    turnDraw: 3,             // each turn: draw 3...
    handCap: 5,              // ...never past a hand of 5 (a full hand draws nothing; nothing is discarded)
    buysPerTurn: 1,          // one buy per turn (Buy phase); the bought card goes to your hand
    actionLimit: 1,          // Action cards you may play per turn...
    attackLimit: 2,          // ...and Attack cards. Each tribe has its own limits:
    tribeLimits: { dino: { act: 1, atk: 2 }, ember: { act: 2, atk: 2 }, chrono: { act: 3, atk: 3 } },
    marketSlots: 4,
    burnCost: 1,             // Buy phase: pay 1 Amber to burn a card from your hand (once per turn, on top of the buy)
    secondBonus: 1,          // whoever goes second starts with this much Bonus Amber (evens out the first player's head start)
    levels: { easy: { gems: 0 }, normal: { gems: 1 }, hard: { gems: 4 } }, // Rival difficulty: easy = simple AI; normal/hard = planning AI + extra starting Amber
    allyMin: 2,
    meteorRound: 8,          // meteor damage = round - (meteorRound - 1)
    effectOrder: ['amber', 'fang', 'hoard', 'heal', 'draw', 'gather', 'sharpen', 'rally', 'extra', 'more', 'rewind'],
    supplyCount: function (cost) { return cost <= 2 ? 3 : cost <= 4 ? 2 : 1; },
    ai: { buyW: { gain: 1, abs: 0.15, cost: 0, save: 1.5, skip: 0 }, saveGap: 4, costMul: 2, ownTribe: 4, perOwned: 0.5, fangBonus: 3, fangRivalHP: 10, healBonus: 3, healSelfHP: 12, drawPurgeBonus: 2, amberSourcesForChipPurge: 8 }
  };

  var TRIBES = {
    dino: { name: 'Thunderclaw', tag: 'All-out attack' },
    ember: { name: 'Emberkin', tag: 'Rich in Amber' },
    chrono: { name: 'Chrononauts', tag: 'Actions that bend time' },
    neutral: { name: 'Neutral', tag: '' }
  };
  var PLAYABLE_TRIBES = ['dino', 'ember', 'chrono'];
  var SIGNATURE = { dino: 'hatch', ember: 'hoard', chrono: 'lost' };

  // ty = card type, played in its phase: act (Action phase), atk (Attack phase). Amber is not a card: it's gems in
  // your bowl. sub = Attack label: character or spell. e = base effect, al = Ally bonus (any effect).
  // Gather N adds N gems to your bowl (up to the cap).
  var CARDS = {
    hatch:   { name: 'Hatchling', tribe: 'dino', ty: 'atk', sub: 'character', cost: 0, e: { fang: 2 }, al: null },
    spark:   { name: 'Fire Starter', tribe: 'ember', ty: 'act', cost: 1, e: { gather: 1 }, al: { gather: 1 } },
    lost:    { name: 'Lost Traveler', tribe: 'chrono', ty: 'act', cost: 0, e: { heal: 2, draw: 1 }, al: null },
    compy:   { name: 'Compy Swarm', tribe: 'dino', ty: 'atk', sub: 'character', cost: 1, e: { fang: 1 }, al: null, swarm: true },
    raptor:  { name: 'Raptor Pack', tribe: 'dino', ty: 'atk', sub: 'character', cost: 1, e: { fang: 2 }, al: { fang: 1 } },
    ptera:   { name: 'Pteranodon', tribe: 'dino', ty: 'act', cost: 1, e: { gather: 1, sharpen: 1 }, al: { sharpen: 2 } },
    dilo:    { name: 'Dilophosaur', tribe: 'dino', ty: 'atk', sub: 'character', cost: 3, e: { fang: 3 }, al: { draw: 1 } },
    trike:   { name: 'Triceratops', tribe: 'dino', ty: 'atk', sub: 'character', cost: 3, e: { fang: 3 }, al: { heal: 2 } },
    brach:   { name: 'Brachiosaurus', tribe: 'dino', ty: 'act', cost: 4, e: { heal: 2, rally: 1 }, al: { sharpen: 2 } },
    spino:   { name: 'Spinosaurus', tribe: 'dino', ty: 'atk', sub: 'character', cost: 5, e: { fang: 5 }, al: { draw: 1 } },
    rex:     { name: 'Scarred Tyrant', tribe: 'dino', ty: 'atk', sub: 'character', cost: 7, e: { fang: 8 }, al: { fang: 3 } },
    shaman:  { name: 'Ember Shaman', tribe: 'ember', ty: 'act', cost: 2, e: { heal: 1, gather: 1 }, al: { heal: 2 } },
    painter: { name: 'Cave Painter', tribe: 'ember', ty: 'act', cost: 2, e: { sharpen: 1, draw: 1 }, al: { gather: 1 } },
    totem:   { name: 'Bone Totem', tribe: 'ember', ty: 'act', cost: 3, e: { gather: 2 }, al: { rally: 1 } },
    hunter:  { name: 'Bow Hunter', tribe: 'ember', ty: 'atk', sub: 'character', cost: 3, e: { fang: 3 }, al: { heal: 1 } },
    saber:   { name: 'Sabertooth Spirit', tribe: 'ember', ty: 'atk', sub: 'spell', cost: 4, e: { fang: 3 }, al: { heal: 2 } },
    hoard:   { name: 'Ember Hoard', tribe: 'ember', ty: 'atk', sub: 'spell', cost: 0, e: { hoard: 1 }, al: null },
    mammoth: { name: 'Mammoth Rider', tribe: 'ember', ty: 'atk', sub: 'character', cost: 5, e: { fang: 5 }, al: { fang: 2 } },
    storm:   { name: 'Storm Caller', tribe: 'ember', ty: 'act', cost: 5, e: { rally: 2 }, al: { heal: 2 } },
    elder:   { name: 'Elder of Flame', tribe: 'ember', ty: 'act', cost: 6, e: { heal: 3, gather: 3 }, al: { heal: 2 } },
    drifter: { name: 'Rift Drifter', tribe: 'chrono', ty: 'atk', sub: 'character', cost: 1, e: { fang: 2 }, al: { draw: 1 } },
    seer:    { name: 'Echo Seer', tribe: 'chrono', ty: 'act', cost: 3, e: { draw: 1, rewind: 1 }, al: { sharpen: 2 } },
    lancer:  { name: 'Psi Lancer', tribe: 'chrono', ty: 'atk', sub: 'spell', cost: 3, e: { fang: 3 }, al: { draw: 1 } },
    anchor:  { name: 'Time Anchor', tribe: 'chrono', ty: 'act', cost: 4, e: { heal: 3, rewind: 1 }, al: { extra: 1 } },
    weaver:  { name: 'Paradox Weaver', tribe: 'chrono', ty: 'atk', sub: 'spell', cost: 3, e: { fang: 3, draw: 1 }, al: { rewind: 1 } },
    rift:    { name: 'Rift Opener', tribe: 'chrono', ty: 'act', cost: 5, e: { draw: 1, gather: 2 }, al: { gather: 1 } },
    oracle:  { name: 'Hourglass Oracle', tribe: 'chrono', ty: 'act', cost: 5, e: { sharpen: 3, draw: 1 }, al: { heal: 2 } },
    thief:   { name: 'Time Thief', tribe: 'chrono', ty: 'act', cost: 2, e: { gather: 1, more: 1 }, al: { sharpen: 2 } },
    sage:    { name: 'Chrono Sage', tribe: 'chrono', ty: 'act', cost: 6, e: { rally: 1, draw: 2 }, al: { extra: 1 } }
  };
  var PHASES = ['buy', 'action', 'attack'];
  var PHASE_TYPE = { buy: null, action: 'act', attack: 'atk' };
  var TYPE_NAME = { act: 'Action', atk: 'Attack' };
  var LIMIT = { act: 'actionLimit', atk: 'attackLimit' };
  var MARKET_KEYS = ['spark', 'compy', 'raptor', 'ptera', 'dilo', 'trike', 'brach', 'spino', 'rex',
    'shaman', 'painter', 'totem', 'hunter', 'saber', 'mammoth', 'storm', 'elder',
    'drifter', 'seer', 'lancer', 'thief', 'anchor', 'weaver', 'rift', 'oracle', 'sage'];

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
  /** Plays of this type left this turn (a card returned by Rewind replays for free). */
  function limitOf(p, ty) { var t = RULES.tribeLimits[p.tribe]; return t && t[ty] != null ? t[ty] : RULES[LIMIT[ty]]; }
  function typeRoom(p, ty) { return limitOf(p, ty) + (ty === 'atk' ? p.buff.extra || 0 : 0) - (p.used[ty] || 0); }
  /** Plays of any type granted by Time Thief ("play N more cards this turn"). */
  function anyLeft(p) { return (p.buff.more || 0) - (p.used.any || 0); }
  function playsLeft(state, p, ty) { return Math.max(0, typeRoom(p, ty)) + anyLeft(p); }
  function cardPlayable(state, c) {
    var ty = CARDS[c.k].ty, p = state.players[state.turn];
    return ty === PHASE_TYPE[phaseOf(state)] && (!!p.free[c.id] || swarmFree(p, c) || playsLeft(state, p, ty) > 0);
  }
  /** Swarm cards (Compy Swarm): after the first one this turn, more of them play free. */
  function swarmFree(p, c) { return !!(CARDS[c.k].swarm && p.used['swarm:' + c.k]); }
  function gainGems(p, n) { var before = p.amber; p.amber = Math.min(RULES.bowlCap, p.amber + n); return { got: p.amber - before, lost: n - (p.amber - before) }; }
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
    // the starting deck is just the tribe's signature card; every other card is bought
    return { name: name, tribe: tribe, ai: ai, hp: RULES.startHP, deck: [mk(state, SIGNATURE[tribe])], hand: [], discard: [], play: [],
      amber: RULES.startGems, fang: 0, allied: {}, burned: [], bought: 0, spent: [], used: {}, free: {}, buff: {}, boost: {}, turns: 0 };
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
    if (opts.twoPlayer) { // pass-and-play: two humans; both may pick the same tribe
      var t2 = PLAYABLE_TRIBES.indexOf(opts.tribe2) >= 0 ? opts.tribe2 : aiTribe;
      state.twoPlayer = true;
      state.players.push(newPlayer(state, 'Player 1', tribe, false));
      state.players.push(newPlayer(state, 'Player 2', t2, false));
    } else {
      state.players.push(newPlayer(state, 'You', tribe, !!opts.bothAI));
      state.players.push(newPlayer(state, 'Rival', aiTribe, true));
    }
    var level = RULES.levels[opts.level] ? opts.level : 'normal';
    state.level = level;
    state.players.forEach(function (p, i) {
      if (!p.ai) return;
      p.level = i === 0 && opts.level0 ? opts.level0 : level;
      p.amber = Math.min(RULES.bowlCap, p.amber + RULES.levels[p.level].gems);
    });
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
    // going second: a little Bonus Amber, shown at the coin flip
    var second = state.players[1 - first];
    second.amber = Math.min(RULES.bowlCap, second.amber + RULES.secondBonus);
    state.first = first;
    state.turn = first;
    var ev = [{ t: 'coin', first: first, bonus: RULES.secondBonus }];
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
    p.fang = 0; p.allied = {}; p.bought = 0; p.burnt = 0; p.spent = []; p.used = {}; p.free = {}; p.buff = {}; p.boost = {};
    state.phase = 'buy';
    state.undo = null;
    ev.push({ t: 'turn', who: who, round: state.round });
    if (state.round >= RULES.meteorRound) {
      var dmg = state.round - (RULES.meteorRound - 1);
      p.hp -= dmg;
      ev.push({ t: 'damage', who: who, n: dmg, src: 'meteor' });
      if (checkEnd(state, ev)) return;
    }
    // gem income from your second turn on (the bowl starts full)
    if (p.turns++ > 0) { var gi = gainGems(p, RULES.gemIncome); ev.push({ t: 'gems', who: who, n: gi.got, lost: gi.lost, src: 'income' }); }
    // unplayed cards stay in hand; draw 3, never past the hand cap of 7 (an empty deck just draws nothing)
    var n = Math.min(RULES.turnDraw, RULES.handCap - p.hand.length);
    if (n > 0 && (p.deck.length || p.discard.length)) draw(state, who, n, ev);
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
    return owned(p).filter(function (c) { return hasEffect(c.k, 'gather'); }).length;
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
      p.free[c.id] = true; // replaying it doesn't use up a play
      ev.push({ t: 'rewind', who: who, card: c });
      return true;
    }
    return false;
  }

  function runQueue(state, ev) {
    while (state.queue.length && !state.over) {
      var s = state.queue.shift(), p = state.players[s.who];
      // Hoard: Strike 1 for every 2 Amber in your bowl (rounded up), counted as it resolves; the Amber stays
      if (s.kind === 'hoard') s = { who: s.who, kind: 'fang', n: Math.ceil(p.amber / 2) * s.n, src: s.src, ally: s.ally, hoard: true };
      if (s.kind === 'allyFire') { ev.push({ t: 'ally', who: s.who, card: s.src }); continue; }
      if (s.kind === 'amber') { p.amber += s.n; ev.push({ t: 'amber', who: s.who, n: s.n, ally: s.ally }); }
      else if (s.kind === 'fang') { p.fang += s.n; if (s.buff && s.src) p.boost[s.src.id] = (p.boost[s.src.id] || 0) + s.n; ev.push({ t: 'fang', who: s.who, n: s.n, ally: s.ally, buff: s.buff, hoard: s.hoard, card: s.buff && s.src ? s.src.id : undefined }); }
      else if (s.kind === 'heal') {
        var before = p.hp; p.hp = Math.min(RULES.maxHP, p.hp + s.n);
        ev.push({ t: 'heal', who: s.who, n: p.hp - before, want: s.n });
      }
      else if (s.kind === 'draw') draw(state, s.who, s.n, ev);
      else if (s.kind === 'rally' || s.kind === 'sharpen' || s.kind === 'extra' || s.kind === 'more') {
        p.buff[s.kind] = (p.buff[s.kind] || 0) + s.n;
        ev.push({ t: 'buff', who: s.who, kind: s.kind, n: s.n, ally: s.ally });
      }
      else if (s.kind === 'gather') {
        var gg = gainGems(p, s.n);
        ev.push({ t: 'gather', who: s.who, n: gg.got, lost: gg.lost, ally: s.ally });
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
  var UNDO_FIELDS = ['hp', 'deck', 'hand', 'discard', 'play', 'amber', 'fang', 'allied', 'burned', 'spent', 'used', 'free', 'buff', 'boost'];
  function snapPlayer(p) { var o = {}; UNDO_FIELDS.forEach(function (f) { o[f] = JSON.parse(JSON.stringify(p[f])); }); return o; }
  function playInternal(state, who, idx, ev) {
    var p = state.players[who];
    if (!state.undo) state.undo = { who: who, snap: snapPlayer(p), ids: [] };
    var n0 = ev.length;
    var c = p.hand.splice(idx, 1)[0];
    p.play.push(c);
    var d = CARDS[c.k];
    if (p.free[c.id]) delete p.free[c.id];
    else if (swarmFree(p, c)) { /* swarm: free */ }
    else if (typeRoom(p, d.ty) > 0) p.used[d.ty] = (p.used[d.ty] || 0) + 1;
    else p.used.any = (p.used.any || 0) + 1; // uses a play from Time Thief
    ev.push({ t: 'play', who: who, card: c });
    if (d.swarm) {
      p.used['swarm:' + c.k] = 1;
      var pup = mk(state, c.k); // Breed: a new copy joins your discard pile
      p.discard.push(pup);
      ev.push({ t: 'breed', who: who, card: pup });
    }
    var steps = effectSteps(who, d.e, c, false);
    // Action buffs power up Attack cards: Rally adds to every Attack this turn, Sharpen to the next one
    if (d.ty === 'atk') {
      if (p.buff.rally) steps.push({ who: who, kind: 'fang', n: p.buff.rally, src: c, ally: false, buff: 'rally' });
      if (p.buff.sharpen) { steps.push({ who: who, kind: 'fang', n: p.buff.sharpen, src: c, ally: false, buff: 'sharpen' }); p.buff.sharpen = 0; }
    }
    if (d.tribe !== 'neutral') {
      var mates = p.play.concat(p.spent).filter(function (m) { return CARDS[m.k].tribe === d.tribe; }); // cleared Actions still count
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
    if (!canPlay(state, who, handIndex)) {
      var ty = CARDS[p.hand[handIndex].k].ty;
      if (ty !== PHASE_TYPE[phaseOf(state)]) return fail(TYPE_NAME[ty] + ' cards are played in the ' + { act: 'Prepare', atk: 'Attack' }[ty] + ' phase');
      return fail('no ' + TYPE_NAME[ty] + ' plays left this turn');
    }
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

  function canBurn(state, who) {
    var p = state && state.players[who];
    return !!p && !state.over && state.turn === who && phaseOf(state) === 'buy' && !p.burnt && p.amber >= RULES.burnCost && p.hand.length > 0;
  }
  /** Buy phase: pay burnCost Amber to burn a card from your hand for good (once per turn). */
  function burnCard(state, who, cardId) {
    var g = guard(state, who); if (g) return fail(g);
    var p = state.players[who];
    if (phaseOf(state) !== 'buy') return fail('you can only burn cards in the Buy phase');
    if (p.burnt) return fail('one burn per turn');
    if (p.amber < RULES.burnCost) return fail('not enough amber');
    var i = -1; for (var j = 0; j < p.hand.length; j++) if (p.hand[j].id === cardId) i = j;
    if (i < 0) return fail('that card is not in your hand');
    var c = p.hand.splice(i, 1)[0];
    p.amber -= RULES.burnCost; p.burnt = 1; p.burned.push(c);
    state.undo = null;
    return ok([{ t: 'burnCard', who: who, card: c }]);
  }
  function canBuy(state, who) { var p = state && state.players[who]; return !!p && phaseOf(state) === 'buy' && p.bought < RULES.buysPerTurn; }

  /** The Action phase is over: played Action cards leave play for the discard.
   *  They stay listed in p.spent so they still count toward Ally this turn. */
  function clearActions(state, who, ev) {
    var p = state.players[who], acts = p.play.filter(function (c) { return CARDS[c.k].ty === 'act'; });
    if (!acts.length) return;
    p.play = p.play.filter(function (c) { return acts.indexOf(c) < 0; });
    p.discard = p.discard.concat(acts);
    p.spent = p.spent.concat(acts);
    ev.push({ t: 'clearActions', who: who, cards: acts });
  }

  /** Move to the next phase: Buy -> Action -> Attack. An Action phase with no Action cards in hand is skipped. */
  function advance(state, who, ev) {
    var i = PHASES.indexOf(phaseOf(state));
    if (i >= PHASES.length - 1) return false;
    if (PHASES[i] === 'action') clearActions(state, who, ev);
    state.phase = PHASES[i + 1];
    state.undo = null; state.playAllQueue = [];
    if (state.phase === 'action' && !state.players[who].hand.some(function (c) { return cardPlayable(state, c); })) state.phase = 'attack';
    ev.push({ t: 'phase', who: who, phase: state.phase });
    return true;
  }
  function nextPhase(state, who) {
    var g = guard(state, who); if (g) return fail(g);
    var ev = [];
    if (!advance(state, who, ev)) return fail('already in the Attack phase');
    return ok(ev);
  }

  /** slot: 0..3 for the buyer's own market. One buy per turn; the bought card goes to your hand. */
  function buy(state, who, slot) {
    var g = guard(state, who); if (g) return fail(g);
    var p = state.players[who], c, ev = [], refill;
    if (phaseOf(state) !== 'buy') return fail('buying is over this turn');
    if (!canBuy(state, who)) return fail('one buy per turn');
    {
      c = p.market[slot];
      if (!c) return fail('empty slot');
      if (p.amber < CARDS[c.k].cost) return fail('not enough amber');
      p.amber -= CARDS[c.k].cost;
      p.market[slot] = refill = p.supply.pop() || null;
    }
    p.bought++;
    state.undo = null;
    var full = p.hand.length >= RULES.handCap;
    ev.push({ t: 'buy', who: who, card: c, slot: slot, refill: refill, to: full ? 'discard' : 'hand' });
    if (full) p.discard.push(c); else p.hand.push(c);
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
    // played cards go to the discard; unplayed cards stay in hand. Gems stay in the bowl.
    p.discard = p.discard.concat(p.play);
    p.play = [];
    // every turn the discard pile is shuffled back into the deck
    if (p.discard.length) {
      p.deck = shuffle(state, p.deck.concat(p.discard));
      ev.push({ t: 'shuffle', who: who, n: p.discard.length });
      p.discard = [];
    }
    p.fang = 0; p.allied = {}; p.spent = []; p.used = {}; p.free = {}; p.buff = {}; p.boost = {};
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

  /** Returns market slot index, or null (buy nothing / save up). Consumes RNG only on ties.
   *  Saves when the best card in the shop is out of reach now but affordable next turn. */
  function aiChooseBuy(state, who) {
    var p = state.players[who], best = -Infinity, cands = [], top = -Infinity, topCost = 0;
    var opts = p.market.map(function (c, i) { return c ? { slot: i, k: c.k, cost: CARDS[c.k].cost } : null; }).filter(Boolean);
    opts.forEach(function (o) {
      var s = aiScore(state, who, o.k);
      if (s > top) { top = s; topCost = o.cost; }
      if (o.cost > p.amber) return;
      if (s > best) { best = s; cands = [o.slot]; } else if (s === best) cands.push(o.slot);
    });
    var deckSize = owned(p).length;
    if (topCost > p.amber && p.amber + RULES.gemIncome >= topCost && deckSize >= 4 && top - best >= RULES.ai.saveGap) return null;
    if (cands.length) return cands.length === 1 ? cands[0] : cands[randInt(state, cands.length)];
    return null;
  }

  /** Best playable card in hand this phase: Strike + Gather + Ally potential, then cost. */
  function aiPlayChoice(state, who) {
    var p = state.players[who], bi = -1, bs = -Infinity;
    p.hand.forEach(function (c, i) {
      if (!cardPlayable(state, c)) return;
      var d = CARDS[c.k], s = d.cost * 2 + (d.e.fang || 0) + (d.e.hoard ? Math.ceil(p.amber / 2) : 0) + (d.e.gather || 0) + (d.e.draw || 0) + (d.e.rewind ? 2 : 0) + 2 * ((d.e.rally || 0) + (d.e.sharpen || 0) + (d.e.extra || 0) + (d.e.more || 0));
      if (d.al && p.play.concat(p.spent).some(function (m) { return CARDS[m.k].tribe === d.tribe; })) s += 3;
      if (s > bs) { bs = s; bi = i; }
    });
    return bi;
  }

  /* ---- Normal / Hard AI: values cards in "Strike-equivalents" and plans with them ---- */
  /** Rough worth of a card in a typical turn (used for buying and burning). */
  function cardValue(state, who, key) {
    var p = state.players[who], o = state.players[other(who)], d = CARDS[key], e = d.e, al = d.al || {}, hard = p.level === 'hard';
    var healW = hard && p.hp <= 14 ? 1.1 : 0.45, fangW = hard && o.hp <= 12 ? 1.4 : 1;
    var v = fangW * ((e.fang || 0) + (e.hoard ? Math.ceil(Math.max(3, p.amber) / 2) : 0)) + 1.6 * (e.rally || 0) + 1.0 * (e.sharpen || 0) + 2.5 * (e.extra || 0) + 2 * (e.more || 0) +
      1.1 * (e.gather || 0) + healW * (e.heal || 0) + 0.9 * (e.draw || 0) + 1.6 * (e.rewind || 0);
    var alv = (al.fang || 0) * fangW + (al.rally || 0) * 1.6 + (al.sharpen || 0) + (al.extra || 0) * 2.5 + (al.gather || 0) * 1.1 + (al.heal || 0) * healW + (al.draw || 0) * 0.9 + (al.rewind || 0) * 1.6;
    var mates = owned(p).filter(function (c) { return CARDS[c.k].tribe === d.tribe; }).length;
    v += alv * Math.min(1, 0.25 + mates * 0.12);
    if (d.swarm) v += 0.8 + 0.25 * owned(p).filter(function (c) { return c.k === key; }).length; // breeds and stacks
    return v;
  }
  function deckAvg(state, who) {
    var cs = owned(state.players[who]); if (!cs.length) return 0;
    return cs.reduce(function (a, c) { return a + cardValue(state, who, c.k); }, 0) / cs.length;
  }
  /** Buy the card that adds the most; save when a much better card is affordable next turn. */
  function aiSmartBuy(state, who) {
    var p = state.players[who], avg = deckAvg(state, who), n = owned(p).length, best = null, bs = -Infinity, top = -Infinity, topCost = 0;
    p.market.forEach(function (c, i) {
      if (!c) return;
      var W = RULES.ai.buyW, v = cardValue(state, who, c.k), gain = n < 6 ? v : v - avg; // early on, any card helps
      if (v > top) { top = v; topCost = CARDS[c.k].cost; }
      if (CARDS[c.k].cost > p.amber) return;
      var s = W.gain * gain + W.abs * v + W.cost * CARDS[c.k].cost;
      if (s > bs) { bs = s; best = i; }
    });
    var W2 = RULES.ai.buyW;
    if (topCost > p.amber && p.amber + RULES.gemIncome >= topCost && n >= 5 && best !== null && top - cardValue(state, who, p.market[best].k) >= W2.save) return null;
    if (best === null || (W2.skip && n >= 6 && cardValue(state, who, p.market[best].k) <= avg * W2.skip)) return null; // nothing improves the deck
    return best;
  }
  /** Burn the weakest card in hand when it's well below the deck's average and Amber allows. */
  function aiSmartBurn(state, who) {
    var p = state.players[who];
    if (!canBurn(state, who) || owned(p).length < 7) return null;
    var avg = deckAvg(state, who), worst = null, wv = Infinity;
    p.hand.forEach(function (c) { var v = cardValue(state, who, c.k); if (v < wv) { wv = v; worst = c; } });
    var cheapest = Math.min.apply(null, p.market.filter(Boolean).map(function (c) { return CARDS[c.k].cost; }).concat([99]));
    if (worst && wv < avg * 0.55 && p.amber - RULES.burnCost >= Math.min(cheapest, 3)) return worst.id;
    return null;
  }
  /** Plan the next play this phase: buffs before Attacks, free Swarm plays first, the best value otherwise. */
  function aiSmartPlay(state, who) {
    var p = state.players[who], ph = phaseOf(state), bi = -1, bs = -Infinity;
    var atkInHand = p.hand.filter(function (c) { return CARDS[c.k].ty === 'atk'; }).length;
    var atkPlays = Math.min(atkInHand, playsLeft(state, p, 'atk') + 0);
    p.hand.forEach(function (c, i) {
      if (!cardPlayable(state, c)) return;
      var d = CARDS[c.k], e = d.e, s;
      if (ph === 'action') {
        s = 1.6 * (e.rally || 0) * Math.max(0, atkPlays) + (e.sharpen || 0) * (atkInHand ? 1 : 0) +
          (e.extra || 0) * (atkInHand > playsLeft(state, p, 'atk') ? 3 : 0.3) + 1.5 * (e.more || 0) + 1.1 * (e.gather || 0) +
          (p.hp <= 20 ? 0.9 : 0.4) * (e.heal || 0) + 0.9 * (e.draw || 0) + 1.6 * (e.rewind || 0);
      } else {
        s = (e.fang || 0) + (e.hoard ? Math.ceil(p.amber / 2) : 0) + (swarmFree(p, c) ? 50 : 0) + (d.swarm ? 0.5 * p.hand.filter(function (x) { return x.k === c.k; }).length : 0);
      }
      if (d.al && p.play.concat(p.spent).some(function (m) { return m.id !== c.id && CARDS[m.k].tribe === d.tribe; })) s += 1.5;
      if (s > bs) { bs = s; bi = i; }
    });
    return bi;
  }

  /** Next AI action for the active player (or a pending rewind). Easy uses the original simple rules. */
  function aiChooseAction(state) {
    if (state.over) return null;
    if (state.pending) {
      var ch = aiRewindChoice(state, state.pending.who);
      return { type: 'rewind', who: state.pending.who, card: ch.id };
    }
    var who = state.turn, p = state.players[who], ph = phaseOf(state), smart = p.level && p.level !== 'easy';
    var F = RULES.ai.parts || {};
    var pi = smart && F.play !== false ? aiSmartPlay(state, who) : aiPlayChoice(state, who);
    if (pi >= 0) return { type: 'play', who: who, index: pi };
    if (ph === 'buy') {
      if (smart && F.burn !== false) { var bc = aiSmartBurn(state, who); if (bc !== null) return { type: 'burn', who: who, card: bc }; }
      var b = canBuy(state, who) ? (smart && F.buy !== false ? aiSmartBuy(state, who) : aiChooseBuy(state, who)) : null;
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
    if (a.type === 'burn') return burnCard(state, a.who, a.card);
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
    newGame: newGame, play: play, nextPhase: nextPhase, canPlay: canPlay, cardPlayable: cardPlayable, PHASES: PHASES, PHASE_TYPE: PHASE_TYPE, TYPE_NAME: TYPE_NAME, playAll: playAll, unplay: unplay, canUnplay: canUnplay, buy: buy, canBuy: canBuy, burnCard: burnCard, canBurn: canBurn, cardValue: cardValue, endTurn: endTurn, chooseRewind: chooseRewind,
    rewindOptions: rewindOptions, playsLeft: playsLeft, limitOf: limitOf, checkEnd: checkEnd, owned: owned, amberSources: amberSources,
    aiScore: aiScore, aiChooseBuy: aiChooseBuy, aiRewindChoice: aiRewindChoice, aiChooseAction: aiChooseAction,
    aiStep: aiStep, autoplay: autoplay, apply: apply,
    rand: rand, shuffle: shuffle, mulberry32Step: mulberry32Step, makeCard: mk, card: card
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.StonefangEngine = api;
})(typeof window !== 'undefined' ? window : this);
