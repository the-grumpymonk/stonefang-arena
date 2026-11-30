/* Stonefang Arena — Primordial. DOM rendering, input and animation.
 * All rules live in engine.js (window.StonefangEngine); this file only renders state and
 * animates from the engine's event lists. Classic script so it works from file://.
 */
(function () {
  'use strict';
  var E = window.StonefangEngine;
  var C = E.CARDS, T = E.TRIBES, R = E.RULES, SIGK = E.SIGNATURE;

  /* ================= ART ================= */
  var SC = {
dino:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#3b1f3f'/><stop offset='.45' stop-color='#d0582a'/><stop offset='.78' stop-color='#f6b84a'/></linearGradient><radialGradient id='g' cx='.72' cy='.55' r='.45'><stop offset='0' stop-color='#fff3b0' stop-opacity='.9'/><stop offset='1' stop-color='#fff3b0' stop-opacity='0'/></radialGradient></defs><rect width='100' height='60' fill='url(#s)'/><rect width='100' height='60' fill='url(#g)'/><circle cx='72' cy='33' r='7' fill='#ffeaa8'/><path d='M4 46 L24 19 L28 21 L32 18 L54 46Z' fill='#4a2318'/><path d='M24 19 L28 21 L32 18 L30 24 L26 25Z' fill='#ff7a2a' opacity='.8'/><path d='M28 18 q-5 -8 1 -12 q6 -4 2 -9' stroke='#5b2f28' stroke-width='4' fill='none' opacity='.55'/><path d='M0 46 Q25 38 50 44 T100 41 V60 H0Z' fill='#2d3a12'/><path d='M0 60 V47 Q5 38 9 47 Q13 36 17 49 Q22 40 25 60Z M76 60 Q79 43 88 38 Q85 47 92 43 Q89 51 100 47 V60Z' fill='#141d08'/><path d='M60 60 Q63 50 66 60Z' fill='#141d08'/></svg>",
ember:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60' preserveAspectRatio='xMidYMid slice'><defs><radialGradient id='f' cx='.5' cy='1.05' r='.85'><stop offset='0' stop-color='#ffcf6a'/><stop offset='.35' stop-color='#e0742a'/><stop offset='.75' stop-color='#8a3412'/><stop offset='1' stop-color='#3a1408'/></radialGradient></defs><rect width='100' height='60' fill='url(#f)'/><ellipse cx='30' cy='22' rx='18' ry='9' fill='#f0a060' opacity='.12'/><ellipse cx='72' cy='16' rx='15' ry='7' fill='#000' opacity='.12'/><g stroke='#7a1a0a' stroke-width='1.3' fill='none' stroke-linecap='round' opacity='.75'><path d='M14 18 q6 -5 12 0 q-2 4 -6 3 l-1 5 M18 21 l-1 5 M24 19 l1 5'/><path d='M76 26 q5 -4 10 0 q-1 3 -5 3 l0 4 M79 28 l-1 4 M85 27 l1 4'/><path d='M44 12 l2 -3 l2 3 l2 -3 l2 3'/></g><g fill='#9c2a12' opacity='.55'><circle cx='60' cy='12' r='1'/><circle cx='63' cy='11' r='1'/><circle cx='66' cy='12' r='1'/><path d='M8 34 c0 -3 3 -3 3 0 l1 -4 l1 4 l1 -3 l0 4 c1 2 -1 4 -3 4 c-2 0 -3 -2 -3 -5Z'/></g><path d='M0 0H100V60H93 Q95 18 72 7 Q50 -1 28 7 Q5 18 7 60H0Z' fill='#1a0803' opacity='.82'/></svg>",
chrono:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60' preserveAspectRatio='xMidYMid slice'><defs><radialGradient id='b' cx='.5' cy='.5' r='.7'><stop offset='0' stop-color='#6a3fd8'/><stop offset='.35' stop-color='#2a1f6e'/><stop offset='1' stop-color='#05061a'/></radialGradient><radialGradient id='r' cx='.5' cy='.5' r='.5'><stop offset='0' stop-color='#fff'/><stop offset='.25' stop-color='#ff7ae6' stop-opacity='.8'/><stop offset='1' stop-color='#ff7ae6' stop-opacity='0'/></radialGradient></defs><rect width='100' height='60' fill='url(#b)'/><g fill='none' stroke='#7ef0ff' stroke-width='.5'><circle cx='50' cy='30' r='10' opacity='.5' stroke-dasharray='2 1.5'/><circle cx='50' cy='30' r='18' opacity='.35'/><circle cx='50' cy='30' r='26' opacity='.25' stroke-dasharray='6 3'/><circle cx='50' cy='30' r='36' opacity='.18'/><ellipse cx='50' cy='30' rx='46' ry='12' opacity='.2' transform='rotate(-14 50 30)'/></g><ellipse cx='50' cy='30' rx='9' ry='14' fill='url(#r)' opacity='.6'/><g fill='#fff'><circle cx='10' cy='8' r='.6'/><circle cx='88' cy='12' r='.8'/><circle cx='22' cy='48' r='.5'/><circle cx='80' cy='50' r='.6'/><circle cx='65' cy='6' r='.4'/><circle cx='35' cy='10' r='.4'/><circle cx='94' cy='34' r='.5'/><circle cx='5' cy='30' r='.5'/></g><g fill='#7ef0ff' opacity='.7'><path d='M14 20 l1 -2 l1 2 l-1 2Z'/><path d='M84 26 l1 -2 l1 2 l-1 2Z'/></g></svg>",
neutral:"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 60' preserveAspectRatio='xMidYMid slice'><defs><radialGradient id='a' cx='.5' cy='.55' r='.7'><stop offset='0' stop-color='#d6a24a'/><stop offset='.45' stop-color='#6b5536'/><stop offset='1' stop-color='#26221c'/></radialGradient></defs><rect width='100' height='60' fill='url(#a)'/><g fill='#000' opacity='.18'><ellipse cx='20' cy='15' rx='14' ry='6'/><ellipse cx='80' cy='48' rx='16' ry='7'/><ellipse cx='70' cy='10' rx='8' ry='4'/></g><g stroke='#2a2016' stroke-width='.6' opacity='.5' fill='none'><path d='M0 40 q20 -6 40 2 t60 -4'/><path d='M0 22 q30 4 55 -2 t45 4'/></g></svg>"
  };
  for (var sk in SC) document.documentElement.style.setProperty('--sc-' + sk, 'url("data:image/svg+xml,' + encodeURIComponent(SC[sk]) + '")');

  var SIG = {
dino:'<svg viewBox="0 0 24 24"><path d="M4.6 2.6c3.4 4.6 3.6 11 .6 18.4 7-6.2 7.6-13-.6-18.4zM10.6 1.8c3.6 5 3.8 12.2.6 20.2 7.4-6.8 8-14.2-.6-20.2zM16.6 2.6c3.4 4.6 3.6 11 .6 18.4 7-6.2 7.6-13-.6-18.4z" fill="currentColor"/></svg>',
ember:'<svg viewBox="0 0 24 24"><path d="M12 1.2c1.4 4.4 7.2 6.6 7.2 13a7.2 7.2 0 0 1-14.4 0c0-3.4 2.1-5.8 3.6-7.7.1 3.2 1.3 4.7 2.5 4.7 0-3.6-1.4-6.9 1.1-10z" fill="currentColor"/><path d="M12 12.2c.6 2 3.2 3 3.2 5.6a3.2 3.2 0 0 1-6.4 0c0-1.6 1-2.6 1.7-3.4.1 1.3.6 1.9 1.1 1.9 0-1.5-.5-2.8.4-4.1z" fill="#1a0b05" opacity=".55"/></svg>',
chrono:'<svg viewBox="0 0 24 24"><path d="M6.4 2.6h11.2M6.4 21.4h11.2M7.8 2.6c0 5.8 8.4 7.4 8.4 9.4s-8.4 3.6-8.4 9.4M16.2 2.6c0 5.8-8.4 7.4-8.4 9.4s8.4 3.6 8.4 9.4" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round"/><ellipse cx="12" cy="12" rx="10.6" ry="3.6" transform="rotate(-24 12 12)" stroke="currentColor" fill="none" stroke-width="1.3" opacity=".8"/><path d="M10 18.6h4l-2-2.4z" fill="currentColor"/></svg>',
neutral:'<svg viewBox="0 0 24 24"><polygon points="12,1.8 21,7 21,17 12,22.2 3,17 3,7" fill="none" stroke="currentColor" stroke-width="2.2"/><polygon points="12,7 16.4,9.5 16.4,14.5 12,17 7.6,14.5 7.6,9.5" fill="currentColor" opacity=".35"/></svg>'
  };
  var IC = {
amber:'<svg viewBox="0 0 24 24"><polygon points="12.00,0.66 22.18,6.59 22.18,17.41 12.00,23.34 1.82,17.41 1.82,6.59" fill="#4a2600"/><polygon points="12.00,1.30 21.60,6.90 16.80,9.45 12.00,6.65" fill="#ffe9a3"/><polygon points="21.60,6.90 21.60,17.10 16.80,14.55 16.80,9.45" fill="#f9c445"/><polygon points="21.60,17.10 12.00,22.70 12.00,17.35 16.80,14.55" fill="#d9860f"/><polygon points="12.00,22.70 2.40,17.10 7.20,14.55 12.00,17.35" fill="#a65a00"/><polygon points="2.40,17.10 2.40,6.90 7.20,9.45 7.20,14.55" fill="#c46f05"/><polygon points="2.40,6.90 12.00,1.30 12.00,6.65 7.20,9.45" fill="#f2a92a"/><polygon points="12.00,6.65 16.80,9.45 16.80,14.55 12.00,17.35 7.20,14.55 7.20,9.45" fill="#ffd257"/><polygon points="7.20,9.45 12.00,6.65 12.00,9.20 9.60,10.60" fill="#fff4c9" opacity=".9"/><path d="M17.6 3.2l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z" fill="#fff"/></svg>',
fang:'<svg viewBox="0 0 24 24"><polygon points="12.00,0.20 13.92,6.10 17.96,3.79 17.02,8.36 24.12,8.06 18.20,12.00 22.10,15.28 17.02,15.64 19.21,21.93 13.92,17.90 12.00,23.09 10.08,17.90 4.37,22.50 6.98,15.64 2.12,15.21 5.80,12.00 0.78,8.35 6.98,8.36 5.41,2.93 10.08,6.10" fill="#3d0603"/><polygon points="12.00,1.60 13.61,7.05 17.26,4.76 16.21,8.94 22.68,8.53 17.20,12.00 20.90,14.89 16.21,15.06 18.36,20.75 13.61,16.95 12.00,21.78 10.39,16.95 5.28,21.26 7.79,15.06 3.30,14.83 6.80,12.00 2.11,8.79 7.79,8.94 6.19,4.01 10.39,7.05" fill="#e5322a"/><polygon points="14.22,5.15 14.29,8.84 17.01,8.36 15.71,10.79 19.78,12.00 15.71,13.21 17.24,15.81 14.29,15.16 14.31,19.12 12.00,15.90 9.91,18.44 9.71,15.16 5.59,16.66 8.29,13.21 5.66,12.00 8.29,10.79 6.18,7.77 9.71,8.84 9.89,5.49 12.00,8.10" fill="#ff8a2a"/><polygon points="12.00,7.60 12.92,9.78 15.11,8.89 14.22,11.08 16.40,12.00 14.22,12.92 15.11,15.11 12.92,14.22 12.00,16.40 11.08,14.22 8.89,15.11 9.78,12.92 7.60,12.00 9.78,11.08 8.89,8.89 11.08,9.78" fill="#ffe27a"/><circle cx="12" cy="12" r="1.5" fill="#fff8e0"/></svg>',
heal:'<svg viewBox="0 0 24 24"><path d="M12 21.6C6.2 17.6 2.2 13.9 2.2 9.3A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 9.8 2.7c0 4.6-4 8.3-9.8 12.3z" fill="#0d3a16" transform="translate(12 12) scale(1.09) translate(-12 -12.3)"/><path d="M12 21.6C6.2 17.6 2.2 13.9 2.2 9.3A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 9.8 2.7c0 4.6-4 8.3-9.8 12.3z" fill="#33b552"/><path d="M12 21.6C6.2 17.6 2.2 13.9 2.2 9.3c0-1 .3-1.9.7-2.7C4.6 13 9 17 12 19.2z" fill="#1f8a3a"/><path d="M5.2 6.4a3.3 3.3 0 0 1 4.3-.3" stroke="#c9f7d2" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M12 8.6v8.2M12 12.4l-2.6-2M12 14.6l2.7-2.1" stroke="#c9f7d2" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>',
draw:'<svg viewBox="0 0 24 24"><g transform="rotate(14 15 12)"><rect x="8.2" y="2.4" width="11.2" height="15.6" rx="1.8" fill="#0b1a3d"/><rect x="9" y="3.2" width="9.6" height="14" rx="1.3" fill="#24479a"/></g><rect x="3.4" y="5.2" width="11.6" height="16.4" rx="1.9" fill="#0b1a3d"/><rect x="4.3" y="6.1" width="9.8" height="14.6" rx="1.3" fill="#4b8cf5"/><rect x="4.3" y="6.1" width="9.8" height="3.4" rx="1.3" fill="#7fb0ff"/><path d="M9.2 10.6v6.8M5.8 14h6.8" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/></svg>',
rewind:'<svg viewBox="0 0 24 24"><g transform="translate(24 0) scale(-1 1)"><circle cx="12" cy="12" r="10.6" fill="#24103f"/><circle cx="12" cy="12" r="9.2" fill="#5b2fa6"/><path d="M17.3 8.4A6.4 6.4 0 1 0 18.1 13" stroke="#f2e6ff" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M19.6 5.4l-.4 4.6-4.5-.9z" fill="#f2e6ff"/><path d="M12 8.6V12l2.4 1.6" stroke="#c9a8ff" stroke-width="1.6" fill="none" stroke-linecap="round"/></g></svg>'
  };
  // Finished art: card key -> file in game/art/. Add one line per new painting; others use the SVG scene.
  var ART = {
    rex: 'scarred-tyrant.webp',
    raptor: 'raptor-pack.webp',
    saber: 'sabertooth-spirit.webp',
    oracle: 'hourglass-oracle.webp',
    hatch: 'hatchling.webp',
    spark: 'fire-starter.webp',
    lost: 'lost-traveler.webp'
  };
  var HUE = { compy:-15, raptor:-25, ptera:15, dilo:-35, trike:10, brach:25, spino:-10, rex:-45, painter:-10, totem:10, hunter:-15, saber:15, mammoth:-20, storm:20, elder:-5, drifter:20, seer:-20, lancer:40, anchor:-35, weaver:25, rift:-15, oracle:10, sage:-40 };
  var ORDER = R.effectOrder;
  var WORD = {
    amber: function (n) { return 'gain <b>' + n + ' Amber</b>'; },
    fang: function (n) { return 'add <b>' + n + ' Strike</b> (hits the Rival at End Turn)'; },
    heal: function (n) { return 'heal <b>' + n + '</b>'; },
    draw: function (n) { return 'draw <b>' + n + '</b> card' + (n > 1 ? 's' : ''); },
    rewind: function (n) { return '<b>rewind ' + n + '</b>'; }
  };

  // Starter cards get their own big icon and colour so they're easy to tell apart at a glance.
  var BONE = '<svg viewBox="0 0 24 24"><path d="M5.2 20.6 15.6 7.4" stroke="#efe3c6" stroke-width="3.4" stroke-linecap="round"/><path d="M14.2 5.6c1.6-2.4 4.6-3 6-1.4 1.4 1.6.6 4.6-1.8 6l-1.2.6-3.6-4z" fill="#efe3c6" stroke="#5a1a10" stroke-width="1"/><circle cx="4.6" cy="21.2" r="1.7" fill="#efe3c6"/><path d="M16.8 5.2l1.4 1.6M18.6 7.2l1 1.2" stroke="#7a2a1a" stroke-width="1"/></svg>';
  var STARTER = { chip: { icon: IC.amber, cls: 'k-chip' }, club: { icon: BONE, cls: 'k-club' }, shard: { icon: IC.amber + IC.amber, cls: 'k-shard' } };
  function chips(e) { return ORDER.filter(function (k) { return e[k]; }).map(function (k) { return '<span class="chip">' + IC[k] + '<b>' + e[k] + '</b></span>'; }).join(''); }
  // Painted frames (art/raw/frame-<tribe>.png -> tools/build_frames.py). Cards of these tribes use the frame overlay.
  var FRAME = { dino: 'frame-thunderclaw.webp', ember: 'frame-emberkin.webp', chrono: 'frame-chrononauts.webp' };
  function cardHTML(k, o) {
    o = o || {};
    var d = C[k];
    var st = STARTER[k];
    var art = '<div class="scene" style="filter:hue-rotate(' + (HUE[k] || 0) + 'deg)"></div><div class="ph' + (st ? ' big' : '') + '">' + (st ? st.icon : SIG[d.tribe]) + '</div>' +
      (ART[k] ? '<img src="art/' + ART[k].replace('.webp', '-sm.webp') + '" srcset="art/' + ART[k].replace('.webp', '-sm.webp') + ' 240w, art/' + ART[k] + ' 540w" sizes="' + (o.big ? '320px' : '120px') + '" alt="" decoding="async" onerror="this.remove()">' : '');
    var fx = FRAME[d.tribe] && !st;
    return '<div class="card f-' + d.tribe + (fx ? ' fx' : '') + (st ? ' ' + st.cls : '') + (d.cost ? '' : ' nocost') + (o.cls ? ' ' + o.cls : '') + '" ' + (o.attr || '') + '><div class="rim"><div class="frame">' +
      (fx ? '<img class="fxo" src="art/' + FRAME[d.tribe] + '" alt="" decoding="async">' : '') +
      (d.cost ? '<div class="cost"><span>' + d.cost + '</span></div>' : '') +
      '<div class="nm"><span>' + d.name + '</span></div>' +
      '<div class="art">' + art + '</div>' +
      '<div class="tl">' + SIG[d.tribe] + '<span>' + T[d.tribe].name + '</span></div>' +
      '<div class="tx"><div class="row">' + chips(d.e) + '</div>' + (d.al ? '<div class="ally">' + SIG[d.tribe] + chips(d.al) + '</div>' : '') + '</div>' +
      '</div></div>' + (o.badge ? '<div class="badge">' + o.badge + '</div>' : '') + '</div>';
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function descHTML(k) {
    var d = C[k];
    var h = cap(ORDER.filter(function (x) { return d.e[x]; }).map(function (x) { return WORD[x](d.e[x]); }).join(', ')) + '.';
    if (d.al) h += '<div class="al">' + SIG[d.tribe].replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px"') + ' <b>Ally</b> — once 2+ ' + T[d.tribe].name + ' cards are in your play area this turn: ' + ORDER.filter(function (x) { return d.al[x]; }).map(function (x) { return WORD[x](d.al[x]); }).join(', ') + '.</div>';
    if (d.e.rewind || (d.al && d.al.rewind)) h += '<div style="color:#a8937a;font-size:12px;margin-top:4px">Rewind: choose a card from your discard pile and take it back into your hand.</div>';
    if (R.singleUse.indexOf(k) >= 0) h += '<div style="color:#a8937a;font-size:12px;margin-top:4px">Single use: burns up for good at the end of the turn you play it.</div>';
    return h;
  }

  /* ================= STATE ================= */
  var S = null, aiTok = 0, transit = false, t0 = 0, seen = {}, recap = '', rivalBuys = [], buyFrom = null;
  var qs = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var urlSeed = qs.get('seed'), urlSeedUsed = false;
  function $(s) { return document.querySelector(s); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function me() { return S.players[0]; }
  function canAct() { return !!S && !S.over && !S.pending && !transit && S.turn === 0 && !S.players[0].ai; }
  function freshCls(c) { if (seen[c.id]) return ''; seen[c.id] = 1; return 'enter'; }

  function pickSeed(seed) {
    if (seed != null && seed !== '') return Number(seed) >>> 0;
    if (urlSeed != null && !urlSeedUsed && /^\d+$/.test(urlSeed)) { urlSeedUsed = true; return Number(urlSeed) >>> 0; }
    return (Math.random() * 4294967296) >>> 0;
  }

  function startGame(tribe, seed) {
    aiTok++; transit = false; seen = {};
    S = E.newGame({ seed: pickSeed(seed), tribe: tribe });
    t0 = Date.now();
    hide('#start'); hide('#end'); hide('#sheet'); hide('#purge');
    render(); animate(S.events);
    var first = S.first;
    $('#coinT').textContent = first === 0 ? 'You go first' : 'Rival goes first';
    $('#coinS').textContent = 'Seeded coin flip · the first player draws 3 on the opening turn · seed ' + S.seed;
    show('#coin');
    var tok = aiTok;
    setTimeout(function () { if (tok !== aiTok) return; hide('#coin'); if (S.turn === 1) runAI(); }, 1600);
  }

  /* ================= ACTIONS ================= */
  function act(res) {
    if (!res.ok) { if (res.error && res.error !== 'game over') toast(res.error); render(); return res; }
    render(); animate(res.events);
    afterAction(res.events);
    return res;
  }
  function afterAction(ev) {
    if (S.over) { closeSheet(); hide('#purge'); setTimeout(showEnd, 900); return; }
    if (S.turn === 1 && ev.some(function (e) { return e.t === 'endTurn'; })) { closeSheet(); runAI(); }
  }
  function humanEndTurn() {
    if (!canAct()) return;
    closeSheet();
    recap = '';
    transit = true;
    var res = E.endTurn(S, 0);
    transit = false;
    act(res);
  }
  async function runAI() {
    var tok = ++aiTok;
    rivalBuys = [];
    transit = true; render();
    await sleep(700);
    var bought = [], hit = 0, met = 0;
    while (S && !S.over && S.turn === 1) {
      if (tok !== aiTok) return;
      var res = E.aiStep(S);
      (res.events || []).forEach(function (e) {
        if (e.t === 'buy' && e.who === 1) { bought.push(C[e.card.k].name); rivalBuys.push(e.card); }
        if (e.t === 'damage' && e.who === 0) { if (e.src === 'meteor') met += e.n; else hit += e.n; }
      });
      render(); animate(res.events);
      if (S.turn !== 1) break;
      var a = res.action;
      await sleep(a.type === 'play' ? 550 : 900);
    }
    if (tok !== aiTok) return;
    recap = 'Rival ' + (bought.length ? 'bought <b>' + bought.join(', ') + '</b> and ' : '') + (hit ? 'hit you for <b>' + hit + '</b>' : 'did no damage') + (met ? ' (meteor −' + met + ')' : '') + '. ';
    transit = false;
    closeSheet();
    render();
    if (S.over) setTimeout(showEnd, 900);
  }

  /* ================= RENDER ================= */
  function barHTML(p, label) {
    var hp = Math.max(0, p.hp), pct = hp / R.maxHP * 100;
    return '<div class="bsig f-' + p.tribe + '">' + SIG[p.tribe] + '</div><div class="who"><b>' + label + '</b><small>' + T[p.tribe].name + '</small></div>' +
      '<div class="hpw"><div class="hpbar"><i style="width:' + pct + '%;background:' + (pct > 60 ? '#6cc95e' : pct > 30 ? '#f5b72f' : '#d9452b') + '"></i></div></div>' +
      '<div class="hp">' + IC.heal + '<b>' + hp + '</b></div>' +
      (p === S.players[0] ? '' : '<div class="piles"><span data-act="piles" data-who="1">Deck ' + p.deck.length + '</span><span data-act="piles" data-who="1">Discard ' + p.discard.length + '</span></div>');
  }
  function render() {
    if (!S) return;
    var m0 = S.players[0], ai = S.players[1], c = S.players[S.turn], mine = canAct();
    $('#opp').innerHTML = barHTML(ai, 'Rival'); $('#me').innerHTML = barHTML(m0, 'You');
    $('#opp').classList.toggle('active', S.turn === 1 && !S.over); $('#me').classList.toggle('active', S.turn === 0 && !S.over);
    var h = '', rivalTurn = S.turn === 1 && !S.over;
    $('#market').classList.toggle('rival', rivalTurn);
    if (rivalTurn) {
      $('#mkLbl').textContent = 'Rival\'s turn · cards they buy';
      h = rivalBuys.length ? rivalBuys.map(function (x) { return cardHTML(x.k, { cls: freshCls(x) }); }).join('') : '<div class="none">Watching what the Rival buys…</div>';
    } else {
      $('#mkLbl').textContent = 'Your Trading Grounds · ' + T[m0.tribe].name;
      m0.market.forEach(function (x, i) {
        h += x ? cardHTML(x.k, { attr: 'data-act="mk" data-i="' + i + '"', cls: freshCls(x) + (mine ? (C[x.k].cost > m0.amber || !E.canBuy(S, 0) ? ' cant' : (m0.hand.length ? '' : ' can')) : '') }) : '<div class="slot"></div>';
      });
      h += cardHTML('shard', { attr: 'data-act="mk" data-i="-1"', badge: '∞', cls: mine ? (R.shardCost > m0.amber || !E.canBuy(S, 0) ? 'cant' : (m0.hand.length ? '' : 'can')) : '' });
    }
    $('#row').innerHTML = h;
    $('#fieldLbl').textContent = S.turn === 1 ? 'Rival plays' : 'Your play';
    $('#play').innerHTML = c.play.length ? c.play.map(function (x, i) {
      return cardHTML(x.k, { attr: 'data-act="pl" data-i="' + i + '"', cls: freshCls(x) + (c.allied[x.id] ? ' lit' : '') + (mine && E.canUnplay(S, 0, x.id) ? ' takeable' : '') });
    }).join('') : '<div class="empty">' + (S.turn === 1 ? 'The Rival is thinking…' : 'Tap cards in your hand to play them') + '</div>';
    $('#pools').innerHTML = '<div class="pool" id="poolA">' + IC.amber + '<b>' + c.amber + '</b><small>Amber</small></div><div class="pool" id="poolF">' + IC.fang + '<b>' + c.fang + '</b><small>Strike</small></div>';
    var m = $('#meteor'), MR = R.meteorRound;
    if (S.round >= MR) { m.className = 'meteor live'; m.textContent = '☄️ Round ' + S.round + ' · Meteor −' + (S.round - MR + 1) + ' at turn start'; }
    else { m.className = 'meteor'; m.textContent = 'Round ' + S.round + ' · ☄️ in ' + (MR - S.round); }
    var n = m0.hand.length;
    if (n) {
      var hw = $('#hand').clientWidth, hf = parseFloat(getComputedStyle($('#hand')).fontSize), room = hw && hf ? hw / hf - 1 : 52, ov = n * 10.2 > room ? -((n * 10.2 - room) / (n - 1)) / 2 : 0.1;
      $('#hand').innerHTML = m0.hand.map(function (x, i) { return cardHTML(x.k, { attr: 'data-act="hd" data-i="' + i + '" style="margin:0 ' + ov + 'em"', cls: freshCls(x) }); }).join('');
    } else $('#hand').innerHTML = '<div class="wait">' + (S.turn === 1 ? 'Waiting for the Rival…' : 'Hand empty — buy cards, then end your turn') + '</div>';
    var pa = $('#playAll'), et = $('#endTurn');
    pa.disabled = !mine || !n; et.disabled = !mine;
    pa.innerHTML = S.over ? '—' : S.turn === 1 ? 'Rival\'s turn…' : 'Play All' + (n ? ' (' + n + ')' : '');
    et.innerHTML = 'End Turn' + (m0.fang && S.turn === 0 ? ' · ' + IC.fang + m0.fang : '');
    et.className = 'btn ' + (mine && !n ? 'red' : 'ghost') + ' endt-btn';
    pa.className = 'btn' + (mine && !n ? ' ghost' : '') + (mine && n ? ' pulse' : '');
    renderCoach(mine, n);
    renderPiles();
    renderPurge();
  }
  // Deck and discard drawn as physical stacks: one sliver per card (max 14), offset upward.
  function stackHTML(cards, kind) {
    var n = cards.length, layers = Math.min(n, 14), h = '', lift = 0.22, top = (layers - 1) * lift;
    for (var i = 0; i < layers; i++) {
      var last = i === layers - 1, off = 'transform:translate(' + (-i * 0.06) + 'em,' + (-i * lift) + 'em)';
      if (last && kind === 'disc') h += '<div class="face" style="' + off + '">' + cardHTML(cards[n - 1].k) + '</div>';
      else h += '<div class="cb' + (last ? ' top' : '') + '" style="' + off + '">' + (last ? SIG.neutral.replace('<svg', '<svg style="color:#d6a548"') : '') + '</div>';
    }
    if (!n) h = '<div class="none"></div>';
    return '<div class="stk" style="margin-top:' + top + 'em">' + h + '</div><div class="ct">' + n + '<small>' + (kind === 'deck' ? 'Deck' : 'Discard') + '</small></div>';
  }
  function renderPiles() {
    var p = S.players[0];
    $('#deckPile').innerHTML = stackHTML(p.deck, 'deck');
    $('#discPile').innerHTML = stackHTML(p.discard, 'disc');
  }

  function cheapest() {
    var c = R.shardCost;
    me().market.forEach(function (x) { if (x && C[x.k].cost < c) c = C[x.k].cost; });
    return c;
  }
  function renderCoach(mine, n) {
    var m0 = me(), step = 0, t;
    if (S.over) t = '';
    else if (!mine) t = S.turn === 1 ? 'The <b>Rival</b> is taking their turn. Their cards appear in the middle.' : '';
    else if (n) { step = 1; t = recap + 'Drag cards up to play them (or tap, or <b>Play All</b>). <b>Amber</b> buys a card, <b>Strike</b> hits the Rival. Drag a card back down to undo.'; }
    else if (E.canBuy(S, 0) && m0.amber >= cheapest()) { step = 2; t = 'Spend your <b>' + m0.amber + ' Amber</b> on <b>one</b> card: tap a glowing card to buy it. It jumps straight into play.'; }
    else { step = 3; t = (m0.fang ? 'Press <b>End Turn</b> to hit the Rival for <b>' + m0.fang + '</b>.' : 'Nothing left to do. Press <b>End Turn</b>.') + (m0.amber ? ' Leftover Amber is lost.' : '') + (n ? ' Unplayed cards stay in your hand.' : ''); }
    $('#coachT').innerHTML = t;
    $('#coach').classList.toggle('rival', !mine);
    for (var k = 1; k <= 3; k++) $('#st' + k).className = k === step ? 'on' : (step && k < step ? 'done' : '');
    $('#endTurn').classList.toggle('pulse', step === 3);
    $('#mkHint').textContent = step === 2 ? 'tap a glowing card to buy it' : 'tap any card to see what it does';
  }

  function renderPurge() {
    var pd = S.pending;
    if (!pd || pd.who !== 0 || S.over) { hide('#purge'); return; }
    $('#purgeTitle').textContent = 'Rewind';
    $('#purgeSub').innerHTML = 'Choose a card from your discard pile to take back into your hand.';
    var seenK = {};
    $('#purgeOpts').innerHTML = E.rewindOptions(S, 0).filter(function (c) { if (seenK[c.k]) return false; seenK[c.k] = 1; return true; }).map(function (c) {
      return '<div class="pick" data-act="rewind" data-id="' + c.id + '">' + cardHTML(c.k) + '<small>' + C[c.k].name + '</small></div>';
    }).join('');
    closeSheet();
    show('#purge');
  }

  /* ================= ANIMATION (from engine events) ================= */
  function barSel(who) { return who === 0 ? '#me' : '#opp'; }
  function animate(ev) {
    if (!ev) return;
    var delay = 0;
    ev.forEach(function (e) {
      var d = delay;
      if (e.t === 'damage') { later(d, function () { floatTxt(barSel(e.who), (e.src === 'meteor' ? '☄-' : '-') + e.n, 'dmg'); }); delay += 120;
        if (e.src === 'meteor') toast('☄️ A meteor strikes ' + (e.who === 0 ? 'you' : 'the Rival') + ' for ' + e.n); }
      else if (e.t === 'heal' && e.n > 0) { later(d, function () { floatTxt(barSel(e.who), '+' + e.n, 'heal'); }); delay += 80; }
      else if (e.t === 'ally') { later(d, function () { floatTxt('#play', 'ALLY!', 'ally'); }); delay += 120; }
      else if (e.t === 'amber') later(d, function () { pop('#poolA'); });
      else if (e.t === 'fang') later(d, function () { pop('#poolF'); });
      else if (e.t === 'buy') { if (e.who === 0) { flyToDeck(e.card.k); toast(C[e.card.k].name + ' joins the fight!'); } else toast('Rival bought ' + C[e.card.k].name); }
      else if (e.t === 'rewind') toast((e.who === 0 ? 'You rewound ' : 'Rival rewound ') + C[e.card.k].name + ' into ' + (e.who === 0 ? 'your' : 'their') + ' hand');
      else if (e.t === 'rewindNone') toast('Rewind: the discard pile is empty');
      else if (e.t === 'burn' && e.who === 0) toast(e.cards.length + ' starter card' + (e.cards.length > 1 ? 's' : '') + ' burned up');
      else if (e.t === 'reshuffle' && e.who === 0) toast('Discard shuffled into a new deck');
    });
  }
  function flyToDeck(k) {
    var from = buyFrom; buyFrom = null;
    var to = $('#play'); if (!from || !to || !to.getBoundingClientRect || !window.requestAnimationFrame) return;
    var t = to.getBoundingClientRect();
    var w = document.createElement('div'); w.className = 'fly';
    w.innerHTML = cardHTML(k, { big: true }); var cd = w.firstChild; if (!cd) return;
    cd.style.fontSize = (from.width / 10) + 'px';
    w.style.left = from.left + 'px'; w.style.top = from.top + 'px';
    document.body.appendChild(w);
    var sc = 1;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      w.style.transform = 'translate(' + (t.left + t.width / 2 - from.left - from.width / 2) + 'px,' + (t.top + t.height / 2 - from.top - from.height / 2) + 'px) scale(' + sc + ')';
      w.style.opacity = '0.3';
    }); });
    setTimeout(function () { w.remove(); }, 760);
  }
  function later(ms, fn) { if (ms) setTimeout(fn, ms); else fn(); }
  function pop(sel) { var el = $(sel); if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  function floatTxt(sel, txt, cls) {
    var el = $(sel); if (!el) return; var r = el.getBoundingClientRect();
    var f = document.createElement('div'); f.className = 'float ' + cls; f.textContent = txt;
    f.style.left = (r.left + r.width / 2 + (cls === 'ally' ? (Math.random() * 60 - 30) : 0)) + 'px'; f.style.top = (r.top + r.height / 2) + 'px';
    document.body.appendChild(f); setTimeout(function () { f.remove(); }, 1150);
    if (cls === 'dmg') { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  }
  var tt; function toast(s) { var t = $('#toast'); t.textContent = s; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('show'); }, 1700); }
  function show(s) { $(s).classList.add('show'); }
  function hide(s) { $(s).classList.remove('show'); }

  /* ================= SHEET / END ================= */
  function openSheet(k, buyIdx, playId) {
    var d = C[k]; $('#sheetCard').innerHTML = cardHTML(k, { big: true });
    $('#sheetDesc').style.setProperty('--accent', getComputedStyle($('#sheetCard .card')).getPropertyValue('--accent'));
    $('#sheetDesc').innerHTML = descHTML(k);
    var btns = '<button class="btn ghost" data-act="close">Close</button>';
    if (buyIdx !== null && canAct()) {
      var can = me().amber >= d.cost && E.canBuy(S, 0);
      btns += '<button class="btn" data-act="buy" data-i="' + buyIdx + '" ' + (can ? '' : 'disabled') + '>' + (can ? 'Buy · ' + IC.amber + d.cost : (E.canBuy(S, 0) ? 'Need ' + d.cost + ' Amber' : 'Already bought this turn')) + '</button>';
    }
    if (playId != null && canAct() && E.canUnplay(S, 0, playId)) btns += '<button class="btn" data-act="back" data-id="' + playId + '">Take back</button>';
    $('#sheetBtns').innerHTML = btns; show('#sheet');
  }
  function closeSheet() { hide('#sheet'); }
  function tally(cards) {
    var n = {}, order = [];
    cards.forEach(function (c) { if (!n[c.k]) { n[c.k] = 0; order.push(c.k); } n[c.k]++; });
    order.sort(function (a, b) { return C[a].name < C[b].name ? -1 : 1; });
    return order.length ? order.map(function (k) { return n[k] + '× ' + C[k].name; }).join('<br>') : '<span class="note">empty</span>';
  }
  function openPiles(who) {
    var p = S.players[who], mine = who === 0;
    $('#sheetCard').innerHTML = '';
    $('#sheetDesc').innerHTML = '<div class="pilelist"><h4>' + (mine ? 'Your' : 'Rival\'s') + ' deck · ' + p.deck.length + '</h4>' + tally(p.deck) +
      '<div class="note">' + (mine ? 'Shuffled. Amber Chips and Bone Clubs burn up when used, so your deck turns into the cards you buy. You draw 3 each turn (hand max 7).' : 'Shuffled.') + '</div>' +
      '<h4>Discard pile · ' + p.discard.length + '</h4>' + tally(p.discard) +
      '<div class="note">Cards you played (except burned starters) go here at the end of your turn. When your deck runs out, the discard pile is shuffled into a new deck.</div></div>';
    $('#sheetBtns').innerHTML = '<button class="btn ghost" data-act="close">Close</button>';
    show('#sheet');
  }
  function showEnd() {
    if (!S || !S.over) return;
    var r = S.result, cls, title, line;
    if (r.draw) { cls = 'draw'; title = 'Draw'; line = 'Both tribes fall together. The valley stays wild.'; }
    else if (r.winner === 0) { cls = 'win'; title = 'Victory'; line = 'Your ' + T[S.players[0].tribe].name + ' rule the valley.'; }
    else { cls = 'lose'; title = 'Extinction'; line = 'The Rival\'s ' + T[S.players[1].tribe].name + ' rule the valley.'; }
    var mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
    $('#endT').className = 'endt ' + cls; $('#endT').textContent = title;
    $('#endS').innerHTML = line + '<br>Round ' + S.round + ' · about ' + mins + ' min · seed ' + S.seed;
    closeSheet(); hide('#purge'); hide('#coin');
    show('#end');
  }

  /* ================= DESKTOP SCALE + HOVER TIPS ================= */
  var desk = false, zNow = 1;
  function fit() {
    var de = document.documentElement;
    desk = qs.get('desk') === '1' || (!!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) && innerWidth >= 700);
    de.classList.toggle('desk', desk);
    var z = desk ? Math.max(1, Math.min(innerHeight / 800, innerWidth / 560, 3)) : 1;
    de.style.setProperty('--aw', Math.min(900, (window.innerWidth || 900) / z).toFixed(0) + 'px');
    zNow = z;
    de.style.setProperty('--z', z.toFixed(3));
    if (S) render();
  }
  if (window.addEventListener) window.addEventListener('resize', fit);
  fit();
  function tipFor(el) {
    var a = el.dataset.act, i = +el.dataset.i;
    if (a === 'mk') return i < 0 ? 'shard' : (S && me().market[i] ? me().market[i].k : null);
    if (a === 'hd') return S && me().hand[i] ? me().hand[i].k : null;
    if (a === 'pl') { var p = S && S.players[S.turn].play[i]; return p ? p.k : null; }
    if (a === 'rewind') { var rc = S && S.players[0].discard.filter(function (c) { return c.id === +el.dataset.id; })[0]; return rc ? rc.k : null; }
    if (a === 'pick') return SIGK[el.dataset.f];
    return null;
  }
  document.addEventListener('mouseover', function (e) {
    var tip = $('#tip'), el = desk && e.target.closest && e.target.closest('[data-act]');
    var k = el && tipFor(el);
    if (!k || !C[k]) { tip.classList.remove('show'); return; }
    var d = C[k];
    tip.innerHTML = '<h4>' + d.name + '</h4><div class="tcost">' + T[d.tribe].name + (d.cost ? ' · costs ' + d.cost + ' Amber' : '') + '</div>' + descHTML(k) +
      (el.dataset.act === 'hd' ? '<div class="tcost" style="margin:6px 0 0">Click to play it.</div>' : el.dataset.act === 'mk' ? '<div class="tcost" style="margin:6px 0 0">Click to buy.</div>' : '');
    tip.classList.add('show');
    var r = (el.querySelector('.card') || el).getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), innerWidth - tw - 8);
    var y = r.top - th - 10; if (y < 8) y = Math.min(r.bottom + 10, innerHeight - th - 8);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });

  /* ================= INPUT ================= */
  var lp = null, lpFired = false;
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('[data-act="hd"]'); if (!el || !S) return;
    lpFired = false; clearTimeout(lp);
    lp = setTimeout(function () { if (drag && drag.on) return; var c = me().hand[+el.dataset.i]; if (c) { lpFired = true; openSheet(c.k, null); } }, 450);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { document.addEventListener(ev, function () { clearTimeout(lp); }); });

  /* drag: hand -> play area plays the card; play area -> hand takes it back */
  var drag = null, justDragged = false;
  document.addEventListener('pointerdown', function (e) {
    drag = null;
    if (!S || !canAct() || e.button > 0) return;
    var el = e.target.closest('[data-act="hd"],[data-act="pl"]'); if (!el) return;
    var a = el.dataset.act, i = +el.dataset.i, c = a === 'hd' ? me().hand[i] : me().play[i];
    if (!c || (a === 'pl' && !E.canUnplay(S, 0, c.id))) return;
    drag = { el: el, a: a, id: c.id, x: e.clientX, y: e.clientY, on: false };
  });
  function dropHot(e, d) {
    if (d.a === 'hd') return e.clientY < $('#hand').getBoundingClientRect().top;
    return e.clientY > $('#field').getBoundingClientRect().bottom;
  }
  document.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (dx * dx + dy * dy < 64) return;
      if (!canAct()) { drag = null; return; }
      drag.on = true; clearTimeout(lp);
      var r = drag.el.getBoundingClientRect(), g = drag.el.cloneNode(true);
      g.classList.remove('enter', 'cant', 'lit'); g.classList.add('ghost'); g.removeAttribute('data-act');
      g.style.fontSize = (parseFloat(getComputedStyle(drag.el).fontSize) * (desk ? zNow : 1)) + 'px';
      drag.ox = drag.x - r.left; drag.oy = drag.y - r.top; drag.g = g; drag.zone = drag.a === 'hd' ? '#field' : '#hand';
      document.body.appendChild(g); drag.el.classList.add('dragging');
      $(drag.zone).classList.add('drop'); $('#tip').classList.remove('show');
    }
    drag.g.style.left = (e.clientX - drag.ox) + 'px'; drag.g.style.top = (e.clientY - drag.oy) + 'px';
    $(drag.zone).classList.toggle('hot', dropHot(e, drag));
  });
  function endDrag(e, cancel) {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.on) return;
    d.g.remove(); d.el.classList.remove('dragging'); $(d.zone).classList.remove('drop', 'hot');
    justDragged = true; setTimeout(function () { justDragged = false; }, 0);
    if (cancel || !canAct() || !dropHot(e, d)) return;
    if (d.a === 'hd') {
      for (var i = 0; i < me().hand.length; i++) if (me().hand[i].id === d.id) { act(E.play(S, 0, i)); return; }
    } else act(E.unplay(S, 0, d.id));
  }
  document.addEventListener('pointerup', function (e) { endDrag(e, false); });
  document.addEventListener('pointercancel', function (e) { endDrag(e, true); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  // zoom lock (iOS ignores user-scalable=no)
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('dblclick', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });

  document.addEventListener('click', function (e) {
    if (e.target.id === 'sheet') { closeSheet(); return; }
    if (e.target.id === 'coin') { hide('#coin'); return; }
    if (e.target.closest('#playAll')) { if (canAct()) act(E.playAll(S, 0)); return; }
    if (e.target.closest('#endTurn')) { humanEndTurn(); return; }
    var el = e.target.closest('[data-act]'); if (!el) return;
    var a = el.dataset.act, i = +el.dataset.i;
    if (a === 'pick') startGame(el.dataset.f);
    else if (a === 'again') { hide('#end'); showStart(); }
    else if (a === 'close') closeSheet();
    else if (a === 'rewind') { if (S && S.pending && S.pending.who === 0) { var r = E.chooseRewind(S, 0, +el.dataset.id); hide('#purge'); act(r); } }
    else if (!S) return;
    else if (a === 'mk') { var mk = i < 0 ? { k: 'shard' } : me().market[i]; if (mk) openSheet(mk.k, i); }
    else if (a === 'pl') { if (justDragged) return; var pc = S.players[S.turn].play[i]; if (pc) openSheet(pc.k, null, S.turn === 0 ? pc.id : null); }
    else if (a === 'back') { closeSheet(); if (canAct()) act(E.unplay(S, 0, +el.dataset.id)); }
    else if (a === 'buy') { if (!canAct()) { closeSheet(); return; } var src = $('#row [data-act="mk"][data-i="' + i + '"]'); buyFrom = src ? src.getBoundingClientRect() : null; var br = E.buy(S, 0, i < 0 ? 'shard' : i); closeSheet(); act(br); }
    else if (a === 'piles') openPiles(+el.dataset.who);
    else if (a === 'hd') { if (lpFired) { lpFired = false; return; } if (justDragged) return; if (canAct()) act(E.play(S, 0, i)); }
  });

  /* ================= START ================= */
  /* Tribe scenes for the start screen: original SVG landscapes (not card art). */
  var SCENE = {
    dino: '<svg viewBox="0 0 120 150" preserveAspectRatio="xMidYMax slice"><defs>' +
      '<linearGradient id="sdS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0d06"/><stop offset=".55" stop-color="#b8431a"/><stop offset="1" stop-color="#f0a040"/></linearGradient>' +
      '<radialGradient id="sdG" cx=".5" cy=".42" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="120" height="150" fill="url(#sdS)"/>' +
      '<path d="M0 34 Q30 26 52 36 T120 30" stroke="#4a1a0c" stroke-width="9" fill="none" opacity=".55"/>' +
      '<ellipse cx="62" cy="62" rx="34" ry="22" fill="url(#sdG)"/>' +
      '<path d="M18 112 L50 62 Q62 54 74 62 L106 112 Z" fill="#2b120a"/><path d="M53 62 Q62 66 71 62 L66 76 Q62 70 58 76 Z" fill="#ff8a2a"/><path d="M60 64 L57 92 M64 64 L69 86" stroke="#ff7a1a" stroke-width="1.6" opacity=".8"/>' +
      '<path d="M90 32 L82 48 L89 48 L80 64" stroke="#fff3b0" stroke-width="2" fill="none" stroke-linejoin="round"/>' +
      '<path d="M0 150 V108 Q10 98 18 104 Q26 94 36 102 Q48 92 58 104 Q72 96 82 106 Q96 96 106 104 Q114 100 120 106 V150 Z" fill="#14200c"/>' +
      '<path d="M12 150 Q14 118 4 100 M12 120 Q2 112 -2 114 M13 128 Q24 116 30 118 M108 150 Q106 120 118 104 M108 122 Q118 114 124 116 M107 130 Q96 120 90 122" stroke="#0a1206" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      // theropod silhouette, roaring
      '<path d="M30 140 L36 120 Q34 110 40 104 Q50 96 62 98 L74 94 Q80 84 90 82 L100 80 Q106 82 104 86 L96 88 L102 90 Q100 96 92 96 Q86 100 80 104 Q78 112 72 118 L76 140 L70 140 L66 122 Q58 124 50 122 L52 140 L46 140 L44 120 Q36 124 22 126 Q8 128 2 132 Q14 122 30 118 Z" fill="#0a0603"/>' +
      '<path d="M82 104 L84 110 M78 108 L79 113" stroke="#0a0603" stroke-width="2.2" stroke-linecap="round"/><circle cx="92" cy="85" r="1" fill="#ffb347"/></svg>',
    ember: '<svg viewBox="0 0 120 150" preserveAspectRatio="xMidYMax slice"><defs>' +
      '<radialGradient id="seG" cx=".5" cy=".82" r=".75"><stop offset="0" stop-color="#ffb347"/><stop offset=".3" stop-color="#c0561c"/><stop offset=".7" stop-color="#4a1d0c"/><stop offset="1" stop-color="#1a0b05"/></radialGradient>' +
      '<radialGradient id="seF" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".5" stop-color="#ffa030"/><stop offset="1" stop-color="#e04a10"/></radialGradient></defs>' +
      '<rect width="120" height="150" fill="url(#seG)"/>' +
      '<path d="M0 0 H120 V150 H108 Q112 92 98 60 Q84 30 60 28 Q36 30 22 60 Q8 92 12 150 H0 Z" fill="#140904"/>' +
      '<path d="M0 0 H120 V20 Q90 10 60 14 Q30 10 0 22 Z" fill="#0c0603"/>' +
      // cave paintings: mammoth, handprints, hunters
      '<g fill="none" stroke="#e8a35a" stroke-width="1.6" stroke-linecap="round" opacity=".8"><path d="M38 58 Q42 46 56 48 Q66 48 68 58 L68 70 M44 70 L44 60 M62 70 L62 62 M38 58 Q32 62 34 72 M68 58 Q74 60 72 66"/><path d="M78 64 L82 52 M80 58 L86 56 M82 52 L86 66 M88 62 L94 50 M90 56 L96 58"/></g>' +
      '<g fill="#c9622a" opacity=".75"><path d="M26 80 q-1-7 1-8 q2 1 1 6 q1-8 3-8 q2 1 0 8 q2-6 4-5 q1 2-2 8 q3-3 4-2 q0 3-4 7 q-3 3-7 1 q-2-3 0-7z"/><path d="M92 82 q-1-6 1-7 q2 1 1 5 q1-7 3-7 q2 1 0 7 q2-5 4-4 q1 2-2 7 q3-3 4-2 q0 3-4 6 q-3 3-6 1 q-2-3-1-6z"/></g>' +
      '<path d="M18 150 Q30 128 60 126 Q90 128 102 150 Z" fill="#2a1408"/>' +
      '<path d="M48 134 L72 128 M50 128 L70 134" stroke="#3a1e0c" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M60 96 Q50 112 52 124 Q56 132 60 132 Q66 132 68 124 Q70 112 60 96 Z" fill="url(#seF)"/><path d="M60 110 Q56 120 58 126 Q60 129 62 126 Q64 120 60 110 Z" fill="#fff6c8"/>' +
      // figure with spear by the fire
      '<path d="M86 132 L88 114 Q86 108 90 104 Q94 102 96 106 Q98 112 96 116 L98 132 L94 132 L92 120 L90 132 Z M90 100 a3.5 3.5 0 1 1 0.1 0" fill="#0c0603"/><path d="M84 92 L100 136" stroke="#0c0603" stroke-width="1.6"/></svg>',
    chrono: '<svg viewBox="0 0 120 150" preserveAspectRatio="xMidYMax slice"><defs>' +
      '<linearGradient id="scS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05061a"/><stop offset=".6" stop-color="#1b1450"/><stop offset="1" stop-color="#3a1f6e"/></linearGradient>' +
      '<radialGradient id="scP" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".25" stop-color="#9ff6ff"/><stop offset=".6" stop-color="#6a5cff" stop-opacity=".6"/><stop offset="1" stop-color="#6a5cff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="scR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ef0ff"/><stop offset=".5" stop-color="#e59cff"/><stop offset="1" stop-color="#ffd27a"/></linearGradient></defs>' +
      '<rect width="120" height="150" fill="url(#scS)"/>' +
      '<g fill="#fff">' + [[8,10,.7],[22,30,.5],[40,8,.9],[96,14,.6],[110,40,.8],[70,20,.5],[14,58,.6],[104,70,.5],[30,84,.4],[88,96,.5],[54,4,.4],[116,8,.4]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '"/>'; }).join('') + '</g>' +
      '<circle cx="60" cy="62" r="30" fill="url(#scP)"/>' +
      '<g fill="none" stroke="url(#scR)" stroke-width="1.6"><ellipse cx="60" cy="62" rx="40" ry="11" transform="rotate(-18 60 62)"/><ellipse cx="60" cy="62" rx="34" ry="9" transform="rotate(28 60 62)" opacity=".75"/><ellipse cx="60" cy="62" rx="22" ry="22" opacity=".5" stroke-dasharray="3 4"/></g>' +
      '<g stroke="#9ff6ff" stroke-width="1" opacity=".6"><path d="M60 40 V46 M60 78 V84 M38 62 H44 M76 62 H82"/></g>' +
      '<path d="M0 150 V124 Q20 114 40 120 Q52 108 70 112 Q90 104 120 118 V150 Z" fill="#0b0920"/>' +
      '<path d="M46 116 L72 108 L80 116 L44 122 Z" fill="#161236"/>' +
      // lone traveler looking at the rift
      '<path d="M60 112 L61 100 Q59 94 62 90 Q66 88 67 92 Q69 98 67 102 L68 112 L65 112 L64 104 L63 112 Z M64 86 a3 3 0 1 1 0.1 0" fill="#05040f"/><path d="M58 96 Q54 104 56 112" stroke="#05040f" stroke-width="2" fill="none"/></svg>'
  };
  var TRIBE_INFO = {
    dino: { strong: 'Hits hard and early', weak: 'Little Amber' },
    ember: { strong: 'Amber and healing', weak: 'Slow to hit' },
    chrono: { strong: 'Draws deep, thins its deck', weak: 'Slow payoff' }
  };

  function showStart() {
    $('#rules').innerHTML =
      '<div>' + IC.amber + '<span>Play cards from your hand. Spend <b>Amber</b> on <b>one</b> card a turn; it jumps straight into play. Amber Chips and Bone Clubs burn up when used.</span></div>' +
      '<div>' + IC.fang + '<span><b>Strike</b> hits the Rival when you <b>End Turn</b>. First tribe to 0 HP is extinct.</span></div>' +
      '<div>' + SIG.dino.replace('<svg', '<svg style="color:#c9e56a"') + '<span><b>Ally:</b> two cards of one tribe in play unlock their bonuses.</span></div>' +
      '<div><span class="met">☄️</span><span>From round ' + R.meteorRound + ', a <b>meteor</b> hits whoever starts a turn, harder each round.</span></div>';
    $('#picks').innerHTML = E.PLAYABLE_TRIBES.map(function (f) {
      var i = TRIBE_INFO[f];
      return '<div class="tribe t-' + f + '" data-act="pick" data-f="' + f + '" role="button" tabindex="0">' +
        '<div class="tscene">' + SCENE[f] + '</div>' +
        '<div class="tinfo"><b>' + T[f].name + '</b><small>' + T[f].tag + '</small>' +
        '<div class="sw"><span class="up">▲ ' + i.strong + '</span><span class="dn">▼ ' + i.weak + '</span></div></div></div>';
    }).join('');
    show('#start');
  }

  /* ================= HEADLESS HOOK ================= */
  window.__stonefang = {
    cardHTML: function (k, o) { return cardHTML(k, o); },
    engine: E,
    get state() { return S; },
    start: function (tribe, seed) { startGame(tribe || 'dino', seed); return S; },
    /** AI plays both sides to completion (synchronously); returns {result, round, hp, seed}. */
    autoplay: function (opts) {
      opts = opts || {};
      if (!S || S.over || opts.seed != null || opts.tribe) startGame(opts.tribe || 'dino', opts.seed);
      aiTok++; transit = false; hide('#coin'); hide('#purge'); closeSheet();
      E.autoplay(S);
      render(); showEnd();
      return { result: S.result, round: S.round, hp: S.players.map(function (p) { return p.hp; }), seed: S.seed };
    }
  };

  showStart();
  // ?autoplay=1 (optionally &tribe=ember&seed=N): run a full AI-vs-AI game on load (smoke tests).
  if (qs.get('autoplay')) window.__stonefang.autoplay({ tribe: qs.get('tribe') || 'dino' });
})();
