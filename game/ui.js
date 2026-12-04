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
dino:'<svg viewBox="0 0 24 24"><path d="M4.6 2.6c3.4 4.6 3.6 11 .6 18.4 7-6.2 7.6-13-.6-18.4zM10.6 1.8c3.6 5 3.8 12.2.6 20.2 7.4-6.8 8-14.2-.6-20.2zM16.6 2.6c3.4 4.6 3.6 11 .6 18.4 7-6.2 7.6-13-.6-18.4z" fill="currentColor" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/></svg>',
ember:'<svg viewBox="0 0 24 24"><path d="M12 1.6c1.4 4.4 7 6.6 7 12.8a7 7 0 0 1-14 0c0-3.3 2-5.7 3.5-7.5.1 3.1 1.3 4.6 2.4 4.6 0-3.5-1.4-6.8 1.1-9.9z" fill="currentColor" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/></svg>',
chrono:'<svg viewBox="0 0 24 24"><g stroke-linecap="round" fill="none"><path d="M6.4 2.8h11.2M6.4 21.2h11.2M7.8 2.8c0 5.8 8.4 7.4 8.4 9.2s-8.4 3.4-8.4 9.2M16.2 2.8c0 5.8-8.4 7.4-8.4 9.2s8.4 3.4 8.4 9.2" stroke="#000" stroke-width="4"/><path d="M6.4 2.8h11.2M6.4 21.2h11.2M7.8 2.8c0 5.8 8.4 7.4 8.4 9.2s-8.4 3.4-8.4 9.2M16.2 2.8c0 5.8-8.4 7.4-8.4 9.2s8.4 3.4 8.4 9.2" stroke="currentColor" stroke-width="2"/></g></svg>',
neutral:'<svg viewBox="0 0 24 24"><polygon points="12,2.4 20.6,7.2 20.6,16.8 12,21.6 3.4,16.8 3.4,7.2" fill="currentColor" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><polygon points="12,7.4 16,9.7 16,14.3 12,16.6 8,14.3 8,9.7" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
  };

  var IC = {
amber:'<svg viewBox="0 0 24 24"><polygon points="12,2.2 20.6,7.1 20.6,16.9 12,21.8 3.4,16.9 3.4,7.1" fill="#d39a45" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><polygon points="12,7.2 16.2,9.6 16.2,14.4 12,16.8 7.8,14.4 7.8,9.6" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
fang:'<svg viewBox="0 0 24 24"><polygon points="12,2 14,8.2 20,5.6 16.9,11 22.4,13.5 16.2,14.8 18,21 12,17.2 6,21 7.8,14.8 1.6,13.5 7.1,11 4,5.6 10,8.2" fill="#c9603f" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/></svg>',
heal:'<svg viewBox="0 0 24 24"><path d="M12 20.6C6.6 16.9 3 13.4 3 9.3A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 2.3c0 4.1-3.6 7.6-9 11.3z" fill="#7aa864" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><path d="M12 10.4v5M9.5 12.9h5" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
draw:'<svg viewBox="0 0 24 24"><rect x="9.4" y="3" width="10.4" height="14.6" rx="1.6" transform="rotate(14 14.6 10.3)" fill="#7393bd" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><rect x="4" y="6" width="10.6" height="15" rx="1.6" fill="#7393bd" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/></svg>',
sharpen:'<svg viewBox="0 0 24 24"><path d="M12 1.8 18.4 12 12 22.2 5.6 12z" fill="#b8b2a4" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><path d="M12 5.2v13.6M12 9l-2.6 2.6M12 9l2.6 2.6M12 13.4l-2.4 2.4M12 13.4l2.4 2.4" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
rally:'<svg viewBox="0 0 24 24"><path d="M4.6 2.8v18.6" stroke="#000" stroke-width="4.4" stroke-linecap="round"/><path d="M4.6 2.8v18.6" stroke="#8a6440" stroke-width="2" stroke-linecap="round"/><path d="M5.6 3.8h13.6l-3 4.6 3 4.6H5.6z" fill="#c9603f" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><path d="M9.6 6.6l1.4 1.8 1.4-1.8M9.6 9.4l1.4 1.8 1.4-1.8" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
extra:'<svg viewBox="0 0 24 24"><rect x="3.4" y="4" width="11" height="15.4" rx="1.6" fill="#c9603f" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><path d="M17.8 6.6v8.2M13.7 10.7h8.2" stroke="#000" stroke-width="4.6" stroke-linecap="round"/><path d="M17.8 6.6v8.2M13.7 10.7h8.2" stroke="#e8c27a" stroke-width="2.2" stroke-linecap="round"/></svg>',
more:'<svg viewBox="0 0 24 24"><rect x="3.4" y="4" width="11" height="15.4" rx="1.6" fill="#7a9fb8" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><path d="M17.8 6.6v8.2M13.7 10.7h8.2" stroke="#000" stroke-width="4.6" stroke-linecap="round"/><path d="M17.8 6.6v8.2M13.7 10.7h8.2" stroke="#e8c27a" stroke-width="2.2" stroke-linecap="round"/></svg>',
act:'<svg viewBox="0 0 24 24"><path d="M12 12.4a1.6 1.6 0 1 1 1.6-1.6 3.4 3.4 0 0 1-3.4 3.4 5 5 0 0 1-5-5 6.8 6.8 0 0 1 6.8-6.8 8.4 8.4 0 0 1 8.4 8.4" stroke="#000" stroke-width="4.2" stroke-linecap="round" fill="none"/><path d="M12 12.4a1.6 1.6 0 1 1 1.6-1.6 3.4 3.4 0 0 1-3.4 3.4 5 5 0 0 1-5-5 6.8 6.8 0 0 1 6.8-6.8 8.4 8.4 0 0 1 8.4 8.4" stroke="#8fd0c8" stroke-width="2" stroke-linecap="round" fill="none"/></svg>',
flame:'<svg viewBox="0 0 24 24"><path d="M12 1.6c1.4 4.4 7 6.6 7 12.8a7 7 0 0 1-14 0c0-3.3 2-5.7 3.5-7.5.1 3.1 1.3 4.6 2.4 4.6 0-3.5-1.4-6.8 1.1-9.9z" fill="#e8703a" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><path d="M12 21c-2.2 0-3.6-1.5-3.6-3.4 0-2 1.6-3.2 2.4-4.6.6 1.6 1.4 2 2.2 2.2.5-1 .6-1.8.5-2.8 1.2 1.2 2.1 2.8 2.1 5.2 0 1.9-1.4 3.4-3.6 3.4z" fill="#ffd36a"/></svg>',
gather:'<svg viewBox="0 0 24 24"><path d="M8.6 8.2 6.8 3.6h10.4l-1.8 4.6c2.9 1.6 5 4.6 5 8.2 0 3.3-2.6 5-8.4 5s-8.4-1.7-8.4-5c0-3.6 2.1-6.6 5-8.2z" fill="#c99a52" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><path d="M8.6 8.2h6.8M12 12.4l2.4 1.4v2.8L12 18l-2.4-1.4v-2.8z" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
rewind:'<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 1-8.6 11.6l2.7-.8A6.2 6.2 0 1 0 7.4 7.8l2.3 2.3H3.2V3.6l2.1 2.1A9 9 0 0 1 12 3z" fill="#9a84b8" stroke="#000" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/><path d="M12 8.4V12l2.6 1.7" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
  };

  // Finished art: card key -> file in game/art/. Add one line per new painting; others use the SVG scene.
  var ART = {
    rex: 'scarred-tyrant',
    raptor: 'raptor-pack',
    saber: 'sabertooth-spirit',
    oracle: 'hourglass-oracle',
    hatch: 'hatchling',
    spark: 'fire-starter',
    lost: 'lost-traveler',
    shaman: 'ember-shaman',
    brach: 'brachiosaurus',
    trike: 'triceratops',
    ptera: 'pteranodon',
    compy: 'compy-swarm',
    dilo: 'dilophosaur',
    spino: 'spinosaurus',
    painter: 'cave-painter',
    totem: 'bone-totem',
    hunter: 'bow-hunter',
    mammoth: 'mammoth-rider',
    storm: 'storm-caller',
    elder: 'elder-of-flame',
    drifter: 'rift-drifter',
    seer: 'echo-seer',
    lancer: 'psi-lancer',
    anchor: 'time-anchor',
    weaver: 'paradox-weaver',
    rift: 'rift-opener',
    sage: 'chrono-sage'
  };
  var HUE = { hoard:20, thief:-30, compy:-15, raptor:-25, ptera:15, dilo:-35, trike:10, brach:25, spino:-10, rex:-45, painter:-10, totem:10, hunter:-15, saber:15, mammoth:-20, storm:20, elder:-5, drifter:20, seer:-20, lancer:40, anchor:-35, weaver:25, rift:-15, oracle:10, sage:-40 };
  var ORDER = R.effectOrder;
  var WORD = {
    amber: function (n) { return 'gain <b>' + n + ' Amber</b>'; },
    fang: function (n) { return 'add <b>' + n + ' Strike</b> (hits the Rival when you attack)'; },
    hoard: function () { return 'add <b>1 Strike for every 2 Amber</b> in your bowl (rounded up; the Amber stays)'; },
    heal: function (n) { return 'heal <b>' + n + '</b>'; },
    draw: function (n) { return 'draw <b>' + n + '</b> card' + (n > 1 ? 's' : ''); },
    gather: function (n) { return '<b>gather ' + n + ' Amber</b> into your bowl'; },
    sharpen: function (n) { return '<b>sharpen ' + n + '</b>: your next Attack card this turn gets +' + n + ' Strike'; },
    rally: function (n) { return '<b>rally ' + n + '</b>: every Attack card you play after this, this turn, gets +' + n + ' Strike'; },
    extra: function (n) { return '<b>+' + n + ' Attack play</b> this turn'; },
    more: function (n) { return '<b>+' + n + ' play</b> of any card type this turn'; },
    rewind: function (n) { return '<b>rewind ' + n + '</b>'; }
  };

  // Starter cards get their own big icon and colour so they're easy to tell apart at a glance.
  var BONE = '<svg viewBox="0 0 24 24"><path d="M5.2 20.6 15.6 7.4" stroke="#efe3c6" stroke-width="3.4" stroke-linecap="round"/><path d="M14.2 5.6c1.6-2.4 4.6-3 6-1.4 1.4 1.6.6 4.6-1.8 6l-1.2.6-3.6-4z" fill="#efe3c6" stroke="#5a1a10" stroke-width="1"/><circle cx="4.6" cy="21.2" r="1.7" fill="#efe3c6"/><path d="M16.8 5.2l1.4 1.6M18.6 7.2l1 1.2" stroke="#7a2a1a" stroke-width="1"/></svg>';
  var STARTER = { chip: { icon: IC.amber, cls: 'k-chip' }, club: { icon: BONE, cls: 'k-club' }, shard: { icon: IC.amber + IC.amber, cls: 'k-shard' } };
  // plus: extra Strike from Rally/Sharpen, shown as the base number crossed out with the new one beside it
  function chips(e, plus) { return ORDER.filter(function (k) { return e[k]; }).map(function (k) {
    if (k === 'hoard') return '<span class="chip hoardc" title="Strike 1 for every 2 Amber in your bowl">' + IC.fang + '<b>½</b>' + IC.amber + '</span>';
    if (k === 'fang' && plus > 0) return '<span class="chip boosted">' + IC[k] + '<s>' + e[k] + '</s><b>' + (e[k] + plus) + '</b></span>';
    return '<span class="chip">' + IC[k] + '<b>' + e[k] + '</b></span>'; }).join(''); }
  // Swarm cards (Compy Swarm) of the same kind sit in one stack; returns [{c: top card, n: count, cards}] in order
  function stackSwarm(list) {
    var out = [], at = {};
    list.forEach(function (c) {
      if (C[c.k].swarm && at[c.k] != null) { var g = out[at[c.k]]; g.n++; g.cards.push(c); g.c = c; return; }
      if (C[c.k].swarm) at[c.k] = out.length;
      out.push({ c: c, n: 1, cards: [c] });
    });
    return out;
  }
  function boostOf(p, g) { return Math.min.apply(null, g.cards.map(function (x) { return (p.boost && p.boost[x.id]) || 0; })); }
  // Painted frames (art/raw/frame-<tribe>.png -> tools/build_frames.py). Cards of these tribes use the frame overlay.
  var FRAME = { dino: 'frame-thunderclaw', ember: 'frame-emberkin', chrono: 'frame-chrononauts', neutral: 'frame-neutral' };
  // Pictures come in several widths (tools/build_art.py, tools/build_frames.py). We load the one closest to the drawn size:
  // Chrome's GPU drawing shrinks images by skipping pixels, which makes them look grainy.
  var CTX = null; // which screen area cardHTML is drawing for (picks the picture size)
  var ART_W = [120, 160, 200, 240, 320, 400, 540], FRAME_W = [140, 180, 240, 320, 480, 640], artHint = {};
  function artSrc(name, list, need) {
    var w = list[list.length - 1];
    for (var i = 0; i < list.length; i++) if (list[i] >= need) { w = list[i]; break; }
    return 'art/' + name + (w === list[list.length - 1] ? '' : '-' + w) + '.webp';
  }
  // After drawing: swap every picture to the width it is actually shown at, and remember it per area for next time.
  function fitArt() {
    if (!document.querySelectorAll) return;
    var dpr = window.devicePixelRatio || 1;
    [].forEach.call(document.querySelectorAll('img[data-art]'), function (img) {
      var r = img.getBoundingClientRect(); if (!r.width) return;
      var fr = img.dataset.k === 'f', need = r.width * dpr, src = artSrc(img.dataset.art, fr ? FRAME_W : ART_W, need);
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
      var box = img.closest('[data-ctx]'); if (box) artHint[box.dataset.ctx] = fr ? need : need / 0.89;
    });
  }
  function cardHTML(k, o) {
    o = o || {};
    var d = C[k];
    var st = STARTER[k], cx = o.ctx || CTX, need = (cx && artHint[cx]) || (o.big ? 420 : 150);
    var art = '<div class="scene" style="filter:hue-rotate(' + (HUE[k] || 0) + 'deg)"></div><div class="ph' + (st ? ' big' : '') + '">' + (st ? st.icon : SIG[d.tribe]) + '</div>' +
      (ART[k] ? '<img data-art="' + ART[k] + '" data-k="a" src="' + artSrc(ART[k], ART_W, need * 0.89) + '" alt="" decoding="async" onerror="this.remove()">' : '');
    var fx = FRAME[d.tribe] && (!st || ART[k]);
    return '<div class="card f-' + d.tribe + (fx ? ' fx' : '') + (st ? ' ' + st.cls : '') + (d.cost ? '' : ' nocost') + (o.cls ? ' ' + o.cls : '') + '" ' + (o.attr || '') + '><div class="rim"><div class="frame">' +
      (fx ? '<img class="fxo" data-art="' + frameName(d) + '" data-k="f" src="' + artSrc(frameName(d), FRAME_W, need) + '" alt="" decoding="sync">' : '') +
      (d.cost ? '<div class="cost"><span>' + d.cost + '</span></div>' : '') +
      '<div class="nm"><span' + (d.name.length > 12 ? ' style="font-size:' + (0.92 * Math.max(0.68, 12 / d.name.length)).toFixed(2) + 'em"' : '') + '>' + d.name + '</span></div>' +
      '<div class="art">' + art + '</div>' +
      (fx ? '' : '<div class="tl">' + SIG[d.tribe] + '<span>' + T[d.tribe].name + ' · ' + typeName(k) + '</span></div>') +
      '<div class="tx">' + (fx ? '<div class="ty ty-' + d.ty + '">' + (d.ty === 'atk' ? IC.fang : IC.act) + typeName(k) + '</div>' : '') + '<div class="row">' + chips(d.e, o.plus) + '</div>' + (d.al ? '<div class="ally">' + SIG[d.tribe] + chips(d.al) + '</div>' : '') + (fx && ruleText(k) ? '<div class="rt">' + ruleText(k) + '</div>' : '') + '</div>' +
      '</div></div>' + (o.badge ? '<div class="badge">' + o.badge + '</div>' : '') + '</div>';
  }
  // A line of story on each card (rules live in the tap/hover popups).
  var LORE = {
    hatch: 'Small teeth. Big plans.',
    spark: 'Every blaze begins with her.',
    lost: 'Wrong century. Right time.',
    compy: 'One is a nuisance. Ten is dinner.',
    raptor: 'You never see the second one.',
    ptera: 'It spots amber from the clouds.',
    dilo: 'The frill is a warning. Heed it.',
    trike: 'Three horns. No retreat.',
    brach: 'Its shadow is a place to rest.',
    spino: 'King of the river mouths.',
    rex: 'The scars are from winning.',
    shaman: 'She keeps the coals of winter.',
    painter: 'Tomorrow\'s hunt, drawn tonight.',
    totem: 'The ancestors are listening.',
    hunter: 'One arrow. One supper.',
    saber: 'It still hunts in the firelight.',
    mammoth: 'Where the herd walks, the land shakes.',
    storm: 'The sky answers if you shout.',
    elder: 'Her fire has never gone out.',
    drifter: 'Fell through a crack in tomorrow.',
    seer: 'Saw this coming. Twice.',
    lancer: 'A thought, sharpened.',
    anchor: 'Holds the moment still.',
    weaver: 'Pulls threads from tomorrow.',
    rift: 'Every door opens both ways.',
    oracle: 'For her, the sand falls up.',
    thief: 'Every second it steals is one you spend.',
    hoard: 'The fire burns brightest over a full bowl.',
    sage: 'Has already read the last page.'
  };
  // Cost-0 cards use the frame without a cost circle.
  function frameName(d) { return FRAME[d.tribe] + (d.cost ? '' : '-nocost'); }
  function ruleText(k) { return LORE[k] || ''; }
  function typeName(k) { var d = C[k]; return d.sub ? cap(d.sub) : E.TYPE_NAME[d.ty]; }
  var TYPE_PHASE = { act: 'Prepare', atk: 'Attack' };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function descHTML(k) {
    var d = C[k];
    var h = '<div style="color:#a8937a;font-size:12px;margin-bottom:4px"><b>' + typeName(k) + '</b>' + (d.sub ? ' (Attack)' : '') + ' · play it in the <b>' + TYPE_PHASE[d.ty] + '</b> phase</div>' +
      cap(ORDER.filter(function (x) { return d.e[x]; }).map(function (x) { return WORD[x](d.e[x]); }).join(', ')) + '.';
    if (d.al) h += '<div class="al">' + SIG[d.tribe].replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px"') + ' <b>Ally</b> — once 2+ ' + T[d.tribe].name + ' cards are in your play area this turn: ' + ORDER.filter(function (x) { return d.al[x]; }).map(function (x) { return WORD[x](d.al[x]); }).join(', ') + '.</div>';
    if (d.e.rewind || (d.al && d.al.rewind)) h += '<div style="color:#a8937a;font-size:12px;margin-top:4px">Rewind: take a card you played this turn back into your hand, so you can play it again (not cards that Rewind).</div>';
    if (d.e.gather || (d.al && d.al.gather)) h += '<div style="color:#a8937a;font-size:12px;margin-top:4px">Gather: the Amber goes straight into your bowl (it holds ' + R.bowlCap + '). Spend it in a Buy phase.</div>';
    if (d.swarm) h += '<div style="color:#a8937a;font-size:12px;margin-top:4px"><b>Swarm:</b> after your first ' + d.name + ' this turn, more of them play free (they count as one Attack). <b>Breed:</b> each one you play adds a new ' + d.name + ' to your discard pile.</div>';
    if (SIGK[d.tribe] === k) h += '<div style="color:#a8937a;font-size:12px;margin-top:4px">Signature card: every ' + T[d.tribe].name + ' player starts with one. It isn\'t sold in the shop.</div>';
    if (LORE[k]) h += '<div style="color:#c9b48f;font-size:12px;font-style:italic;margin-top:6px">“' + LORE[k] + '”</div>';
    return h;
  }

  /* ================= STATE ================= */
  var S = null, aiTok = 0, transit = false, t0 = 0, seen = {}, rivalBuys = [], buyFrom = null;
  var qs = (function () { try { return new URLSearchParams(location.search); } catch (e) { return { get: function () { return null; } }; } })();
  var urlSeed = qs.get('seed'), urlSeedUsed = false;
  // Pacing: every turn animation and pause is stretched by PACE (CSS reads the same number as --pace).
  // Try ?pace=2 for slower, ?pace=1 for the old speed.
  var PACE = (function () { var p = parseFloat(qs.get('pace')); return p > 0 && p <= 4 ? p : 1.3; })();
  function P(ms) { return Math.round(ms * PACE); }
  if (document.documentElement.style) document.documentElement.style.setProperty('--pace', String(PACE));
  function $(s) { return document.querySelector(s); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // V = the seat shown at the bottom of the screen. Vs the Rival it's always 0; in pass-and-play it follows the player whose turn it is.
  var V = 0, passing = false;
  function me() { return S.players[V]; }
  function canAct() { return !!S && !S.over && !S.pending && !transit && !passing && S.turn === V && !S.players[V].ai; }
  function aiTurn() { return !!S && !S.over && S.players[S.turn].ai; }
  function nameOf(w) { return S && S.twoPlayer ? 'Player ' + (w + 1) : (w === V ? 'You' : 'Rival'); }
  function freshCls(c) { if (seen[c.id]) return ''; seen[c.id] = 1; return 'enter'; }

  function pickSeed(seed) {
    if (seed != null && seed !== '') return Number(seed) >>> 0;
    if (urlSeed != null && !urlSeedUsed && /^\d+$/.test(urlSeed)) { urlSeedUsed = true; return Number(urlSeed) >>> 0; }
    return (Math.random() * 4294967296) >>> 0;
  }

  var level = (function () { try { return localStorage.getItem('stonefang.level') || 'normal'; } catch (e) { return 'normal'; } })();
  var mode = (function () { try { return localStorage.getItem('stonefang.mode') || '1p'; } catch (e) { return '1p'; } })(), p1Pick = null;
  function renderMode() {
    var el = $('#modes'); if (!el) return;
    el.innerHTML = [['1p', 'Vs the Rival'], ['2p', '2 Players · pass and play']].map(function (m) {
      return '<button class="lvl' + (m[0] === mode ? ' on' : '') + '" data-act="mode" data-m="' + m[0] + '">' + m[1] + '</button>';
    }).join('') + '<button class="lvl tutb' + (tutDone() ? '' : ' fresh') + '" data-act="tutorial" title="A guided first game with the Thunderclaw">▶ Tutorial</button>';
    var lv = $('#levels'); if (lv && lv.style) lv.style.display = mode === '2p' ? 'none' : '';
    var ch = $('#chooseT'); if (ch) ch.textContent = mode !== '2p' ? 'Choose your tribe' : p1Pick ? 'Player 2, choose your tribe' : 'Player 1, choose your tribe';
    [].forEach.call(document.querySelectorAll ? document.querySelectorAll('#picks .tribe') : [], function (t) { t.classList.toggle('taken', !!p1Pick && t.dataset.f === p1Pick); });
  }
  function setLevel(l) { level = l; try { localStorage.setItem('stonefang.level', l); } catch (e) {} renderLevels(); }
  function renderLevels() {
    var el = $('#levels'); if (!el) return;
    var info = { easy: 'A relaxed Rival', normal: 'Plans its turns', hard: 'Plans ahead and starts with extra Amber' };
    el.innerHTML = '<small>Rival</small>' + ['easy', 'normal', 'hard'].map(function (l) {
      return '<button class="lvl' + (l === level ? ' on' : '') + '" data-act="lvl" data-l="' + l + '" title="' + info[l] + '">' + cap(l) + '</button>';
    }).join('') + '<span class="lvlinfo">' + info[level] + '</span>';
  }
  // Coin faces: heads = a triceratops skull, tails = an ankylosaurus tail club
  var COIN_HEADS = '<svg viewBox="0 0 64 64"><g fill="#4a2a05" stroke="#2a1602" stroke-width="1.4" stroke-linejoin="round"><path d="M6 30C5 15 17 4 32 4s27 11 26 26c-3-2-6-2-8 0-2-3-6-3-8-1-3-2-7-2-10 0-3-2-7-2-10 0-2-2-6-2-8 1-2-2-5-2-8 0z"/><circle cx="9" cy="12" r="2.2"/><circle cx="18" cy="5.5" r="2.2"/><circle cx="32" cy="3" r="2.2"/><circle cx="46" cy="5.5" r="2.2"/><circle cx="55" cy="12" r="2.2"/></g><g fill="#7a4a10"><ellipse cx="20" cy="18" rx="5" ry="6"/><ellipse cx="44" cy="18" rx="5" ry="6"/></g><path d="M21 27c3-3 7-4 11-4s8 1 11 4l-2 16c-1 7-4 13-9 18-5-5-8-11-9-18z" fill="#5a3408" stroke="#2a1602" stroke-width="1.4" stroke-linejoin="round"/><g fill="#e9c47a" stroke="#2a1602" stroke-width="1.2" stroke-linejoin="round"><path d="M23 30c-3-6-7-12-13-19 7 3 13 8 16 16z"/><path d="M41 30c3-6 7-12 13-19-7 3-13 8-16 16z"/><path d="M29.5 46c1-5 1.5-8 2.5-11 1 3 1.5 6 2.5 11z"/></g><g fill="#1e0f02"><ellipse cx="26.5" cy="34" rx="2.6" ry="3.2"/><ellipse cx="37.5" cy="34" rx="2.6" ry="3.2"/><path d="M30 52h4l-2 6z"/></g></svg>';
  var COIN_TAILS = '<svg viewBox="0 0 64 64"><path d="M4 50C14 44 22 34 32 31s14-3 18-4" fill="none" stroke="#2a1602" stroke-width="9" stroke-linecap="round"/><path d="M4 50C14 44 22 34 32 31s14-3 18-4" fill="none" stroke="#5a3408" stroke-width="6" stroke-linecap="round"/><g fill="#e9c47a" stroke="#2a1602" stroke-width="1.1" stroke-linejoin="round"><path d="M12 44l-3-7 7 3z"/><path d="M21 37l-2-7 7 3z"/><path d="M30 31l0-7 6 4z"/></g><g stroke="#2a1602" stroke-width="1.4" stroke-linejoin="round"><ellipse cx="52" cy="26" rx="9" ry="7.5" fill="#4a2a05"/><ellipse cx="58" cy="22" rx="4.5" ry="4" fill="#5a3408"/><ellipse cx="58" cy="30.5" rx="4.5" ry="4" fill="#5a3408"/><ellipse cx="47" cy="20" rx="3.5" ry="3.2" fill="#5a3408"/><ellipse cx="47" cy="32" rx="3.5" ry="3.2" fill="#5a3408"/></g></svg>';
  function startGame(tribe, seed, tribe2, opts) {
    opts = opts || {};
    if (!opts.tutorial) tutEnd(false);
    aiTok++; transit = false; seen = {}; handOrder = []; dealtTurn = -1; rivalFlash = null; passing = false;
    S = tribe2 ? E.newGame({ seed: pickSeed(seed), tribe: tribe, tribe2: tribe2, twoPlayer: true }) : E.newGame({ seed: pickSeed(seed), tribe: tribe, level: opts.level || level, aiTribe: opts.aiTribe });
    if (opts.market) setMarket(S.players[0], opts.market);
    V = S.twoPlayer ? S.first : 0;
    S.turnCount0 = Date.now(); // new track each game
    flushNums(); enterAt = {};
    SND.music(tribe); endSounded = null; fxNext = 0;
    t0 = Date.now();
    hide('#start'); hide('#end'); hide('#sheet'); hide('#purge');
    render(); animate(S.events.filter(function (e) { return e.t !== 'turn'; })); // the first turn's banner waits for the coin
    var first = S.first;
    $('#coinT').textContent = (first === 0 ? 'Heads! ' : 'Tails! ') + (S.twoPlayer ? 'Player ' + (first + 1) + ' goes first' : first === 0 ? 'You go first' : 'The Rival goes first');
    var second = 1 - first, bonus = R.secondBonus || 0;
    $('#coinS').innerHTML = (bonus ? '<b class="bonus">' + IC.amber + '+' + bonus + ' Bonus Amber</b> for ' + (S.twoPlayer ? 'Player ' + (second + 1) : second === V ? 'you' : 'the Rival') + ', going second<br>' : '') +
      '<small>' + (S.twoPlayer ? 'Heads: Player 1 · Tails: Player 2 · Tap to start' : 'Heads: you · Tails: the Rival · Difficulty: ' + cap(level)) + '</small>';
    var cn = $('#coin3d');
    if (cn) {
      cn.innerHTML = '<div class="cf heads">' + COIN_HEADS + '</div><div class="cf tails">' + COIN_TAILS + '</div>';
      var cb = $('#coin .coinbox'); if (cb && cb.classList) { cb.classList.remove('landed'); void cb.offsetWidth; setTimeout(function () { cb.classList.add('landed'); }, 2700); }
      cn.className = 'coin3d ' + (first === 0 ? 'h' : 't'); void cn.offsetWidth; cn.classList.add('go'); SND.sfx('coin');
    }
    show('#coin');
    var tok = aiTok;
    if (S.twoPlayer) passing = true; // the first player taps through the coin into their turn
    setTimeout(function () {
      if (tok !== aiTok || S.twoPlayer) return;
      hide('#coin');
      beat('banner', function () { SND.ev({ t: 'turn', who: S.turn, round: S.round }); banner(S.turn === V ? 'Your Turn' : 'Rival\'s Turn', S.turn === V ? 'Buy' : ''); });
      if (tut && tut.i < 0) tutGo(0);
      if (aiTurn()) runAI();
    }, 4300);
  }

  /* ================= ACTIONS ================= */
  function act(res) {
    if (S && S.phase !== 'buy') burnMode = false;
    if (!res.ok) { if (res.error && res.error !== 'game over') { toast(res.error); SND.sfx('deny'); } render(); return res; }
    var wasShop = $('#play').classList && $('#play').classList.contains('mk') ? snapshot('#play') : null;
    if (res.events.some(function (e) { return e.t === 'unplay'; })) flushNums(); // taking a card back: show the real numbers now
    else if (res.events.some(function (e) { return e.t === 'phase' || e.t === 'endTurn'; })) catchUp(); // a new phase: no leftover pop-ups
    holdNums(res.events);
    playRects = {}; handRects = {};
    if (document.querySelectorAll) [].forEach.call(document.querySelectorAll('#hand [data-act="hd"]'), function (el) { handRects[el.dataset.id] = el.getBoundingClientRect(); });
    if (document.querySelectorAll) [].forEach.call(document.querySelectorAll('#play [data-act="pl"]'), function (el) { playRects[el.dataset.id] = el.getBoundingClientRect(); });
    render();
    if (wasShop && !$('#play').classList.contains('mk')) ghostOut(wasShop);
    animate(res.events);
    afterAction(res.events);
    return res;
  }
  function afterAction(ev) {
    if (S.over) { closeSheet(); hide('#purge'); setTimeout(showEnd, Math.max(P(900), fxWait() + P(400))); return; }
    if (!ev.some(function (e) { return e.t === 'endTurn'; })) return;
    if (aiTurn()) { closeSheet(); runAI(); }
    else if (S.twoPlayer && S.turn !== V) { closeSheet(); setTimeout(function () { showPass(ev); }, Math.max(P(700), fxWait() + P(300))); }
  }
  function humanEndTurn() {
    if (!canAct()) return;
    if (S.phase !== 'attack') { act(E.nextPhase(S, V)); return; }
    closeSheet();
    transit = true;
    var res = E.endTurn(S, V);
    transit = false;
    act(res);
  }
  // Pass-and-play: cover the board so the next player can take the device without seeing the other hand.
  function showPass(ev) {
    if (!S || S.over) return;
    passing = true;
    var nx = S.turn, hit = 0, met = 0;
    (ev || []).forEach(function (e) { if (e.t === 'damage' && e.who === nx) { if (e.src === 'meteor') met += e.n; else hit += e.n; } });
    $('#passT').textContent = 'Pass to Player ' + (nx + 1);
    $('#pass .btn').textContent = 'I\'m Player ' + (nx + 1) + ', show my hand';
    $('#passS').innerHTML = '<span class="psig f-' + S.players[nx].tribe + '">' + SIG[S.players[nx].tribe] + '</span>' + T[S.players[nx].tribe].name +
      (ev ? '<br><small>Player ' + (2 - nx) + ' hit you for <b>' + hit + '</b>' + (met ? ' · meteor shower −' + met : '') + '. You have ' + Math.max(0, S.players[nx].hp) + ' HP.</small>' : '');
    show('#pass');
  }
  function takeTurn() {
    hide('#pass'); hide('#coin');
    passing = false; V = S.turn; seen = {}; handOrder = []; dealtTurn = -1; flushNums();
    SND.music(S.players[V].tribe);
    render();
    banner('Player ' + (V + 1), 'Your Turn · Buy');
  }
  // The Rival's turn. Any error is reported and the Rival's turn is ended, so the game can never freeze.
  async function runAI() {
    var tok = aiTok + 1;
    try { await rivalTurn(); }
    catch (err) {
      if (window.console) console.error('Rival turn failed:', err);
      window.__stonefangErrors = (window.__stonefangErrors || []).concat(String(err && err.stack || err));
      if (tok !== aiTok) return;
      transit = false;
      if (S && !S.over && S.turn === 1) { S.pending = null; act(E.endTurn(S, 1)); }
      toast('The Rival stumbled (a bug); its turn was ended');
      render();
    }
  }
  async function rivalTurn() {
    var tok = ++aiTok;
    rivalBuys = [];
    transit = true; render();
    await sleep(Math.max(P(900), fxWait() + P(200))); // let "Rival's Turn" land first
    var hit = 0, met = 0;
    while (S && !S.over && S.turn === 1) {
      if (tok !== aiTok) return;
      var res = E.aiStep(S), a = res.action || {};
      rivalFlash = null; rivalFlashLbl = '';
      (res.events || []).forEach(function (e) {
        if (e.t === 'buy' && e.who === 1) { rivalBuys.push(e.card); rivalFlash = e.card; rivalFlashLbl = 'Rival bought'; }
        if (e.t === 'play' && e.who === 1 && !rivalFlash) { rivalFlash = e.card; rivalFlashLbl = 'Rival plays'; }
        if (e.t === 'damage' && e.who === 0) { if (e.src === 'meteor') met += e.n; else hit += e.n; }
        if (e.t === 'turn' && e.who === 0) turnRecap = (hit ? 'Rival hit you for ' + hit : 'Rival did no damage') + (met ? ' · meteor shower −' + met : '');
      });
      if (a.type === 'end') { await sleep(Math.max(0, fxWait())); if (tok !== aiTok) return; } // the hit lands after the last play has finished showing
      holdNums(res.events); render(); animate(res.events);
      if (rivalFlash) {
        var played = rivalFlashLbl === 'Rival plays', id = rivalFlash.id;
        await sleep(P(played ? 950 : 1200)); if (tok !== aiTok) return;
        var fc = $('#play .card.flash'), from = fc && fc.getBoundingClientRect ? fc.getBoundingClientRect() : null;
        rivalFlash = null; render();
        if (played) flipFrom($('#oppPlay [data-id="' + id + '"]'), from);
        await sleep(P(played ? 520 : 200)); if (tok !== aiTok) return;
      }
      if (S.turn !== 1) break;
      await sleep(Math.max(P(a.type === 'play' ? 350 : 850), fxWait() + P(150)));
    }
    if (tok !== aiTok) return;
    transit = false;
    closeSheet();
    render();
    if (S.over) setTimeout(showEnd, Math.max(P(900), fxWait() + P(400)));
  }

  /* ================= RENDER ================= */
  function barHTML(p, label, who) {
    var hp = Math.max(0, num(p, 'hp')), pct = hp / R.maxHP * 100;
    return '<div class="bsig f-' + p.tribe + '">' + SIG[p.tribe] + '</div><div class="who"><b>' + label + '</b><small>' + T[p.tribe].name + '</small></div>' +
      (who !== V ? '<div class="pct"><span data-act="piles" data-who="' + who + '">Deck <b>' + p.deck.length + '</b></span><span data-act="piles" data-who="' + who + '">Discard <b>' + p.discard.length + '</b></span></div>' : '') +
      '<div class="hpw"><div class="hpbar"><i style="width:' + pct + '%;background:' + hpColor(pct) + '"></i></div></div>' +
      '<div class="gemct" title="Amber in the bowl">' + IC.amber + '<b>' + num(p, 'amber') + '</b></div>' +
      '<div class="hp">' + IC.heal + '<b>' + hp + '</b></div>' +
      ''; 
  }
  // Your hand keeps a stable order (card ids), so cards don't jump around as others are played.
  var rivalFlashLbl = '', turnRecap = '', enterAt = {};
  var handOrder = [], dealtTurn = -1, rivalFlash = null, playRects = {}, handRects = {}, gemShown = {}, burnMode = false;
  function orderedHand(cards) {
    var ids = cards.map(function (c) { return c.id; });
    handOrder = handOrder.filter(function (id) { return ids.indexOf(id) >= 0; });
    ids.forEach(function (id) { if (handOrder.indexOf(id) < 0) handOrder.push(id); });
    return handOrder.map(function (id) { return cards[ids.indexOf(id)]; });
  }
  function render() {
    if (!S) return;
    var m0 = S.players[V], ai = S.players[1 - V], c = S.players[S.turn], mine = canAct();
    $('#opp').innerHTML = barHTML(ai, nameOf(1 - V), 1 - V); $('#me').innerHTML = barHTML(m0, nameOf(V), V);
    var dsx = document.documentElement.dataset; if (dsx) { dsx.me = m0.tribe; dsx.opp = ai.tribe; } // themes pick each side's stone
    $('#opp').classList.toggle('active', S.turn !== V && !S.over); $('#me').classList.toggle('active', S.turn === V && !S.over);
    $('#oppSide').classList.toggle('active', S.turn !== V && !S.over); $('#meSide').classList.toggle('active', S.turn === V && !S.over);
    var rivalTurn = S.turn !== V && !S.over, buyView = S.turn === V && !S.over && S.phase === 'buy';
    // on your turn the Rival's side has nothing on it: fold it to its name line
    $('#oppSide').classList.toggle('folded', !rivalTurn && !ai.play.length);
    // The Rival's side of the table: deck, cards in play, discard
    $('#oppDeck').innerHTML = stackHTML(ai.deck, 'deck');
    $('#oppDisc').innerHTML = stackHTML(ai.discard, 'disc');
    CTX = 'opp';
    var oSlots = rivalTurn ? slotsHTML(ai, 1) : '';
    var oList = ai.play.filter(function (x) { return !rivalFlash || x.id !== rivalFlash.id; });
    $('#oppPlay').innerHTML = oList.length || oSlots ? stackSwarm(oList).map(function (g) {
      var x = g.c;
      return cardHTML(x.k, { attr: 'data-act="op" data-i="' + ai.play.indexOf(x) + '" data-id="' + x.id + '"', cls: freshCls(x) + (ai.allied[x.id] ? ' lit' : '') + (g.n > 1 ? ' stacked' : ''), plus: boostOf(ai, g), badge: g.n > 1 ? '×' + g.n : '' });
    }).join('') + oSlots : '<div class="empty">' + (rivalTurn ? 'The Rival is thinking…' : 'Rival\'s side') + '</div>';
    // Center: your Trading Grounds during your Buy phase (dealt in one by one), otherwise your play area
    $('#fieldLbl').textContent = rivalTurn ? nameOf(S.turn) + (S.twoPlayer ? '\'s turn' : '\'s turn · ' + PHASE_VERB[S.phase]) : buyView ? 'Your Trading Grounds · ' + T[m0.tribe].name : PHASE_VERB[S.phase] === 'Prepare' ? 'Your play · Prepare' : 'Your play · Attack';
    $('#play').classList.toggle('mk', buyView);
    CTX = buyView ? 'shop' : 'play';
    $('#play').dataset.ctx = CTX;
    if (buyView) {
      var deal = dealtTurn !== S.turnCount, h = '', di = 0;
      dealtTurn = S.turnCount;
      var dcls = function () { return deal ? ' deal" style="animation-delay:' + (di++ * P(120)) + 'ms' : ''; };
      m0.market.forEach(function (x, i) {
        h += x ? cardHTML(x.k, { attr: 'data-act="mk" data-i="' + i + '"', cls: (mine ? (C[x.k].cost > m0.amber || !E.canBuy(S, V) ? 'cant' : 'can') : '') + dcls() }) : '<div class="slot"></div>';
      });
      $('#play').innerHTML = h;
    } else if (rivalTurn) {
      $('#play').innerHTML = rivalFlash ? '<div class="flashw"><div class="flashlbl">' + rivalFlashLbl + '</div>' + cardHTML(rivalFlash.k, { cls: 'enter flash', ctx: 'sheet' }) + '</div>' : '<div class="empty">' + (S.twoPlayer ? 'Their' : 'The Rival\'s') + ' cards appear here, then move to their side</div>';
    } else $('#play').innerHTML = m0.play.length || slotsHTML(m0, 0) ? stackSwarm(m0.play).map(function (g) {
      var x = g.c, i = m0.play.indexOf(x);
      return cardHTML(x.k, { attr: 'data-act="pl" data-i="' + i + '" data-id="' + x.id + '"', cls: freshCls(x) + (m0.allied[x.id] ? ' lit' : '') + (mine && E.canUnplay(S, V, x.id) ? ' takeable' : '') + (g.n > 1 ? ' stacked' : ''), plus: boostOf(m0, g), badge: g.n > 1 ? '×' + g.n : '' });
    }).join('') + slotsHTML(m0, 0) : '<div class="empty">Tap cards in your hand to play them</div>';
    $('#bowlW').innerHTML = bowlHTML(c, S.turn !== V, mine && E.canBurn(S, V));
    var sn = $('#sndGame'); if (sn && !sn.innerHTML) sn.innerHTML = sndHTML();
    var m = $('#meteor'), MR = R.meteorRound;
    m.className = 'meteor' + (S.round >= MR ? ' live' : MR - S.round <= 2 ? ' near' : '');
    m.textContent = 'Round ' + S.round + (S.round >= MR ? ' · Meteor shower −' + (S.round - MR + 1) + ' a turn' : ' · Meteor shower in ' + (MR - S.round));
    renderMeteor();
    fitRow('#play'); fitRow('#oppPlay');
    CTX = 'hand';
    var cards = orderedHand(m0.hand), n = cards.length; // in hand every card stands alone (Compies stack only on the table)
    var pend = S.turn === V && S.phase !== 'buy' ? (m0.buff.rally || 0) + (m0.buff.sharpen || 0) : 0;
    if (n) {
      var hw = $('#hand').clientWidth, hf = parseFloat(getComputedStyle($('#hand')).fontSize), room = hw && hf ? hw / hf - 1 : 52, ov = n * 10.2 > room ? -((n * 10.2 - room) / (n - 1)) / 2 : 0.1;
      $('#hand').innerHTML = cards.map(function (x) {
        var hi = m0.hand.indexOf(x);
        var wait = (enterAt[x.id] || 0) - Date.now(), fc = freshCls(x) || (wait > 0 ? 'enter' : '');
        return cardHTML(x.k, { attr: 'data-act="hd" data-i="' + hi + '" data-id="' + x.id + '" style="margin:0 ' + ov + 'em' + (wait > 0 ? ';animation-delay:' + wait + 'ms' : '') + '"', cls: fc + (S.turn === V && S.phase !== 'buy' && !E.cardPlayable(S, x) ? ' cant' : '') + (burnMode ? ' burnable' : ''),
          plus: C[x.k].ty === 'atk' ? pend : 0 });
      }).join('');
    } else $('#hand').innerHTML = '<div class="wait">' + (S.turn !== V ? 'Waiting for the Rival…' : 'Hand empty') + '</div>';
    CTX = null;
    renderPhase(mine, playableN());
    CTX = 'pile'; renderPiles(); CTX = 'pick'; renderPurge(); CTX = null;
    syncNums();
    fitArt();
  }
  // Cards in a play row shrink to fit its height (the field's height depends on the window)
  function fitRow(sel) {
    var el = $(sel); if (!el || !el.style || !el.clientHeight || !window.getComputedStyle) return;
    el.style.fontSize = '';
    var base = parseFloat(getComputedStyle(el).fontSize), room = el.clientHeight - 10, need = 15.6 * base;
    if (need > room && room > 40) el.style.fontSize = (room / 15.6) + 'px';
  }
  // Meteor track across the top of the play area: the meteor drifts toward the impact rounds; marks below show
  // how much it hits for at the start of each turn from round meteorRound on.
  var MT_EXTRA = 5;
  function mtPos(r) { var N = R.meteorRound + MT_EXTRA; return 3 + 94 * (Math.min(r, N) - 1) / (N - 1); }
  function renderMeteor() {
    var el = $('#mtrack'); if (!el || !el.querySelector) return;
    var MR = R.meteorRound, r = S.round;
    if (el.dataset.game !== String(S.seed) + ':' + S.turnCount0) {
      el.dataset.game = String(S.seed) + ':' + S.turnCount0;
      var h = '<div class="mline"></div><div class="mfill"></div>';
      for (var i = 1; i <= MR + MT_EXTRA; i++) {
        h += '<div class="mmark' + (i >= MR ? ' hit' : '') + '" data-r="' + i + '" style="left:' + mtPos(i) + '%">' +
          (i >= MR ? '<i>−' + (i - MR + 1) + (i === MR + MT_EXTRA ? '+' : '') + '</i>' : '') + '</div>';
      }
      h += '<div class="mrock" style="left:' + mtPos(r) + '%">' + ['mc', 'mb', 'ma'].map(function (k) { return '<span class="mm ' + k + '"><i class="glow"></i><i class="tail"></i><i class="head"></i></span>'; }).join('') + '</div><div class="mnote"></div>';
      el.innerHTML = h;
    }
    var pos = mtPos(r), rock = el.querySelector('.mrock');
    rock.style.left = pos + '%'; rock.classList.toggle('live', r >= MR); rock.classList.toggle('near', r < MR && MR - r <= 2);
    el.querySelector('.mfill').style.width = pos + '%';
    [].forEach.call(el.querySelectorAll('.mmark'), function (mk) { var mr = +mk.dataset.r; mk.classList.toggle('past', mr < r); mk.classList.toggle('now', mr === r || (r > MR + MT_EXTRA && mr === MR + MT_EXTRA)); });
    el.querySelector('.mnote').textContent = r >= MR ? 'Meteor shower: −' + (r - MR + 1) + ' to whoever starts a turn' : 'Meteor shower in ' + (MR - r) + ' round' + (MR - r === 1 ? '' : 's');
    el.classList.toggle('live', r >= MR);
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
    var p = S.players[V];
    $('#deckPile').innerHTML = stackHTML(p.deck, 'deck');
    $('#discPile').innerHTML = stackHTML(p.discard, 'disc');
  }

  function playableN() { return S && S.turn === V ? me().hand.filter(function (c) { return E.cardPlayable(S, c); }).length : 0; }
  // The Amber bowl: a round dish with gems scattered in it (fixed spots, so they don't jump between renders)
  var GEMPOS = [[24, 46, -20], [47, 36, 15], [70, 47, -8], [35, 64, 30], [58, 63, -25], [80, 61, 12], [13, 60, 5], [44, 50, -35], [63, 30, 22], [88, 44, -12], [30, 32, 40], [52, 75, -5]];
  function bowlHTML(p, rival, flameOn) {
    var n = num(p, 'amber'), key = rival ? 1 : 0, was = gemShown[key] == null ? n : gemShown[key], g = '';
    for (var i = 0; i < Math.min(n, GEMPOS.length); i++) {
      var q = GEMPOS[i];
      g += '<i class="gem' + (i >= was ? ' drop' : '') + '" style="left:' + q[0] + '%;top:' + q[1] + '%;transform:translate(-50%,-50%) rotate(' + q[2] + 'deg);animation-delay:' + ((i - was) * P(70)) + 'ms">' + IC.amber + '</i>';
    }
    gemShown[key] = n;
    return '<div class="bowl' + (rival ? ' rival' : '') + '" id="poolA" title="Amber bowl: unspent Amber stays here (max ' + R.bowlCap + ')"><div class="dish"><div class="well">' + g + '</div></div>' +
      '<div class="bct"><b>' + n + '</b>/' + R.bowlCap + '<small>' + (rival ? 'Rival\'s ' : '') + 'Amber</small></div>' +
      (flameOn ? '<div class="flame' + (burnMode ? ' armed' : '') + '" data-act="flame" title="Burn a card from your hand for ' + R.burnCost + ' Amber (once per turn). Drag the flame onto a card, or tap it then the card.">' + IC.flame + '<small>Burn · ' + R.burnCost + '</small></div>' : '') + '</div>';
  }
  function slotsHTML(p, who) {
    var ty = E.PHASE_TYPE[S.phase]; if (!ty || S.turn !== who || S.over) return '';
    var n = Math.min(6, E.playsLeft(S, p, ty)), h = '';
    for (var i = 0; i < n; i++) h += '<div class="slot pslot"><span>' + (ty === 'atk' ? IC.fang : IC.act) + '</span></div>';
    return h;
  }
  // Active Action buffs waiting for Attack cards (shown on the phase button)
  function buffsHTML(p) {
    var b = num(p, 'buff') || {}, h = '';
    if (b.rally) h += '<span class="bf">' + IC.rally + '+' + b.rally + ' each</span>';
    if (b.sharpen) h += '<span class="bf">' + IC.sharpen + '+' + b.sharpen + ' next</span>';
    if (b.extra) h += '<span class="bf">' + IC.extra + '+' + b.extra + ' attack</span>';
    if (b.more) h += '<span class="bf">' + IC.more + '+' + b.more + ' any</span>';
    return h;
  }
  function cheapest() {
    var c = Infinity;
    me().market.forEach(function (x) { if (x && C[x.k].cost < c) c = C[x.k].cost; });
    return c;
  }
  // The phase button (right of the play area): where you are in the turn, what to expect, what pressing it does.
  // Green Buy -> yellow Prepare -> red Attack; grey while it's not your move.
  var PHASE_VERB = { buy: 'Buy', action: 'Prepare', attack: 'Attack' }, PHASE_ING = { buy: 'Buying…', action: 'Preparing…', attack: 'Attacking…' };
  function renderPhase(mine, n) {
    var b = $('#poolF'); if (!b) return;
    var m0 = me(), ph = S.phase, cur = S.players[S.turn], step = { buy: 1, action: 2, attack: 3 }[ph] || 0;
    var strike = function (p) { return '<span>' + IC.fang + '<b>' + num(p, 'fang') + '</b>Strike</span>'; };
    var verb, eff = '', next = '', tip = '';
    if (S.over) { verb = 'Game over'; step = 0; }
    else if (S.turn !== V) { verb = nameOf(S.turn); eff = '<span>' + PHASE_ING[ph] + '</span>' + (num(cur, 'fang') ? strike(cur) : '') + buffsHTML(cur); }
    else if (ph === 'buy') {
      verb = 'Buy'; next = 'Then Prepare ▸'; tip = 'Done buying: go on to Prepare (play Action cards)';
      eff = '<span>' + IC.amber + '<b>' + num(m0, 'amber') + '</b>' + (E.canBuy(S, V) ? 'to spend' : 'left') + '</span>';
    } else if (ph === 'action') {
      verb = 'Prepare'; next = 'Then Attack ▸'; tip = 'Done preparing: go on to Attack (play your attackers)';
      var pl = E.playsLeft(S, m0, 'act');
      eff = (num(m0, 'fang') ? strike(m0) : '') + buffsHTML(m0) || '<span>' + pl + ' Action' + (pl === 1 ? '' : 's') + ' to play</span>';
    } else {
      verb = 'Attack'; next = 'Hit ' + (S.twoPlayer ? nameOf(1 - V) : 'the Rival') + ' ▸'; tip = 'Hit for ' + num(m0, 'fang') + ' and end your turn';
      eff = strike(m0) + buffsHTML(m0);
    }
    var idle = mine && !n && !burnMode && !(ph === 'buy' && E.canBuy(S, V) && m0.amber >= cheapest());
    b.className = 'phase ' + (mine ? 'ph-' + ph : 'ph-wait') + (idle ? ' pulse' : '');
    b.disabled = !mine;
    if (b.setAttribute) b.setAttribute('title', tip);
    b.innerHTML = '<span class="pips">' + [1, 2, 3].map(function (k) { return '<i class="p' + k + (k === step ? ' on' : step && k < step ? ' done' : '') + '"></i>'; }).join('') + '</span>' +
      '<b class="pv">' + verb + '</b>' + (eff ? '<span class="pe">' + eff + '</span>' : '') + (next && mine ? '<small class="pn">' + next + '</small>' : '');
  }

  function renderPurge() {
    var pd = S.pending;
    if (!pd || pd.who !== V || S.over) { hide('#purge'); return; }
    $('#purgeTitle').textContent = 'Rewind';
    $('#purgeSub').innerHTML = 'Choose a card you played this turn to take back into your hand. You can play it again.';
    var seenK = {};
    $('#purgeOpts').innerHTML = E.rewindOptions(S, V).filter(function (c) { if (seenK[c.k]) return false; seenK[c.k] = 1; return true; }).map(function (c) {
      return '<div class="pick" data-act="rewind" data-id="' + c.id + '">' + cardHTML(c.k) + '<small>' + C[c.k].name + '</small></div>';
    }).join('');
    closeSheet();
    show('#purge');
  }

  /* ================= ANIMATION (from engine events) ================= */
  function barSel(who) { return who === V ? '#me' : '#opp'; }
  // Everything a turn does takes its turn on one timeline: a played card lands, then one pop-up per kind of gain
  // (Strike, Amber, HP, buffs), a moment apart. If the timeline backs up, it runs at double speed.
  var fxNext = 0, GAP = { card: P(280), fx: P(420), float: P(420), dmg: P(450), banner: P(800) };
  function slot(kind, gap) {
    var now = Date.now(), at = Math.max(now, fxNext), g = gap != null ? gap : GAP[kind];
    if (at - now > P(900)) g = Math.round(g / 2);
    fxNext = at + g; return at - now;
  }
  function beat(kind, fn, gap) {
    var g = numGen, wait = slot(kind, gap), run = function () { if (g === numGen) fn(); };
    if (wait > 0) setTimeout(run, wait); else run();
  }
  function fxWait() { return Math.max(0, fxNext - Date.now()); }
  // The numbers on screen (HP, Amber, Strike, buffs) change at their effect's moment, not when the rules apply it:
  // holdNums() freezes them before the redraw, and each effect's beat moves its number on (bump).
  var NUMKEY = { amber: 'amber', gather: 'amber', gems: 'amber', heal: 'hp', damage: 'hp', fang: 'fang', buff: 'buff' };
  var shown = { hp: [0, 0], amber: [0, 0], fang: [0, 0], buff: [{}, {}] }, hold = { hp: [0, 0], amber: [0, 0], fang: [0, 0], buff: [0, 0] }, numGen = 0;
  function num(p, k) { var i = S.players.indexOf(p); return i >= 0 && hold[k][i] > 0 ? shown[k][i] : p[k]; }
  function syncNums() {
    if (!S) return;
    for (var k in hold) for (var i = 0; i < 2; i++) if (!hold[k][i]) shown[k][i] = k === 'buff' ? JSON.parse(JSON.stringify(S.players[i].buff || {})) : S.players[i][k];
  }
  function flushNums() { numGen++; fxNext = Date.now(); pend = []; for (var k in hold) hold[k] = [0, 0]; syncNums(); }
  var pend = []; // held number events whose pop-up hasn't shown yet
  function catchUp() { numGen++; fxNext = Date.now(); pend.forEach(applyNum); pend = []; }
  function holdNums(ev) {
    (ev || []).forEach(function (e) {
      var k = NUMKEY[e.t];
      if (k && e.n) { hold[k][e.who]++; e.held = true; pend.push(e); }
      else if (e.t === 'buy' && hold.amber[e.who]) shown.amber[e.who] -= C[e.card.k].cost;
      else if (e.t === 'burnCard' && hold.amber[e.who]) shown.amber[e.who] -= R.burnCost;
    });
  }
  function applyNum(e) {
    var k = NUMKEY[e.t]; if (!k || !e.held) return false;
    e.held = false;
    if (k === 'buff') shown.buff[e.who][e.kind] = (shown.buff[e.who][e.kind] || 0) + e.n;
    else shown[k][e.who] += e.t === 'damage' ? -e.n : e.n;
    hold[k][e.who] = Math.max(0, hold[k][e.who] - 1);
    return true;
  }
  function bump(e) { if ([].concat(e).map(applyNum).some(Boolean)) refreshNums(); }
  function hpColor(pct) { return pct > 60 ? '#6cc95e' : pct > 30 ? '#f5b72f' : '#d9452b'; }
  // Redraw only what shows those numbers (bars, bowl, phase button), so cards in hand and play keep animating.
  function refreshNums() {
    if (!S) return;
    syncNums();
    [[V, '#me'], [1 - V, '#opp']].forEach(function (x) {
      var p = S.players[x[0]], el = $(x[1]); if (!el || !el.querySelector) return;
      var hp = Math.max(0, num(p, 'hp')), pct = hp / R.maxHP * 100, bar = el.querySelector('.hpbar i'), hb = el.querySelector('.hp b'), gb = el.querySelector('.gemct b');
      if (bar) { bar.style.width = pct + '%'; bar.style.background = hpColor(pct); }
      if (hb) hb.textContent = hp;
      if (gb) gb.textContent = num(p, 'amber');
    });
    $('#bowlW').innerHTML = bowlHTML(S.players[S.turn], S.turn !== V, canAct() && E.canBurn(S, V));
    renderPhase(canAct(), playableN());
  }
  var BUFF_WORD = { sharpen: function (n) { return 'Sharpen +' + n; }, rally: function (n) { return 'Rally +' + n; },
    extra: function (n) { return '+' + n + ' Attack play'; }, more: function (n) { return '+' + n + ' play'; } };
  // A card's gains come out as one pop-up per kind: all its Strike (Sharpen and Ally included) as one "+3 Strike",
  // all its Amber as one "+2 Amber", and so on. Ally bonuses light up the cards themselves instead of a pop-up.
  function flushBatch(b) {
    if (!b.length) return;
    [0, 1].forEach(function (who) {
      var mine = who === V, of = function (f) { return b.filter(function (e) { return e.who === who && f(e); }); };
      var allies = of(function (e) { return e.t === 'ally'; }), str = of(function (e) { return e.t === 'fang'; }),
        amb = of(function (e) { return (e.t === 'amber' || e.t === 'gather' || e.t === 'gems') && e.n > 0; }),
        heal = of(function (e) { return e.t === 'heal' && e.n > 0; }), buf = of(function (e) { return e.t === 'buff'; }),
        lost = of(function (e) { return e.lost; }).reduce(function (t, e) { return t + e.lost; }, 0);
      var sum = function (l) { return l.reduce(function (t, e) { return t + e.n; }, 0); };
      if (allies.length) beat('card', function () { SND.ev(allies[0]); allies.forEach(function (e) { glowCard(e.card); }); });
      if (str.length) beat('fx', function () { SND.ev(str[0]); bump(str); pop('#poolF'); if (str.some(function (e) { return e.hoard; })) pop('#poolA'); floatTxt('#poolF', '+' + sum(str) + ' Strike', 'strike'); });
      if (amb.length) beat('fx', function () { SND.ev(amb[0]); bump(amb); pop('#poolA'); floatTxt('#poolA', '+' + sum(amb) + ' Amber', 'gain'); if (mine && lost) toast('Your bowl is full: ' + lost + ' Amber spilled'); });
      else if (mine && lost) toast('Your bowl is full: ' + lost + ' Amber spilled');
      if (heal.length) beat('fx', function () { SND.ev(heal[0]); bump(heal); floatTxt(barSel(who), '+' + sum(heal), 'heal'); });
      if (buf.length) beat('fx', function () {
        var tot = {}; buf.forEach(function (e) { tot[e.kind] = (tot[e.kind] || 0) + e.n; });
        SND.ev(buf[0]); bump(buf); pop('#poolF');
        floatTxt('#poolF', Object.keys(tot).map(function (k) { return BUFF_WORD[k] ? BUFF_WORD[k](tot[k]) : k + ' +' + tot[k]; }).join(' · '), 'ally');
      });
    });
    b.length = 0;
  }
  function glowCard(c) {
    var el = c && document.querySelector && document.querySelector('#play [data-id="' + c.id + '"], #oppPlay [data-id="' + c.id + '"]');
    if (!el) return; el.classList.remove('alglow'); void el.offsetWidth; el.classList.add('alglow');
  }
  var BATCH = { ally: 1, fang: 1, amber: 1, gather: 1, gems: 1, heal: 1, buff: 1 };
  function animate(ev) {
    if (!ev) return;
    var g0 = numGen, rects = playRects, batch = [];
    ev.forEach(function (e) {
      var mine = e.who === V;
      if (BATCH[e.t]) { batch.push(e); return; }
      flushBatch(batch);
      if (e.t === 'play') beat('card', function () { SND.ev(e); }); // the card lands first; its gains follow
      else if (e.t === 'damage' && e.src === 'meteor') beat('banner', function () { // the shower streaks in, then hits
        meteorFx(e.who, e.n);
        setTimeout(function () { SND.ev(e); bump(e); floatTxt(barSel(e.who), '-' + e.n, 'dmg'); toast('The meteor shower hits ' + (mine ? 'you' : 'the Rival') + ' for ' + e.n); }, P(500));
      });
      else if (e.t === 'damage') beat('dmg', function () { SND.ev(e); bump(e); floatTxt(barSel(e.who), '-' + e.n, 'dmg'); });
      else if (e.t === 'draw') {
        if (mine && e.n > 0 && S.turn === V) { var dl = slot('fx', P(200 + e.n * 90)); drawFx(e.n, dl); later(dl, function () { SND.ev(e); }); }
      }
      else if (e.t === 'buy') { SND.ev(e); if (e.who === V) { flyToDeck(e.card.k); toast(C[e.card.k].name + (e.to === 'discard' ? ' bought: your hand is full, so it went to your discard' : ' bought, it\'s in your hand')); } else toast('Rival bought ' + C[e.card.k].name); }
      else if (e.t === 'rewind') { SND.ev(e); toast((e.who === V ? 'You rewound ' : 'Rival rewound ') + C[e.card.k].name + ' into ' + (e.who === V ? 'your' : 'their') + ' hand'); }
      else if (e.t === 'rewindNone') toast('Rewind: nothing to take back');
      else if (e.t === 'clearActions') { SND.ev(e); if (mine) clearFx(e.cards, rects); }
      else if (e.t === 'phase') { beat(e.who === V ? 'banner' : 'fx', function () { SND.ev(e); if (e.who === V) banner(PHASE_VERB[e.phase], e.phase === 'action' ? 'Set up your attack' : 'Play attackers, then hit'); }); }
      else if (e.t === 'turn') { var rc = turnRecap; turnRecap = ''; beat('banner', function () { SND.ev(e); if (!S.twoPlayer) banner(e.who === V ? 'Your Turn' : 'Rival\'s Turn', e.who === V ? rc || 'Buy' : ''); }); }
      else if (e.t === 'burnCard') { SND.ev(e); if (mine) burnFx(e.card); else toast('Rival burned ' + C[e.card.k].name); }
      else if (e.t === 'breed') beat('fx', function () { SND.ev(e); if (e.who === V) { floatTxt('#discPile', '+1 ' + C[e.card.k].name, 'gain'); pop('#discPile'); } });
      else SND.ev(e); // unplay, shuffle, rewind...
    });
    flushBatch(batch);
    setTimeout(function () { if (g0 === numGen && fxNext <= Date.now() + 30 && (hold.hp.concat(hold.amber, hold.fang, hold.buff).some(Boolean))) { pend = []; for (var k in hold) hold[k] = [0, 0]; refreshNums(); } }, fxWait() + P(400));
  }
  function meteorFx(who, n) {
    var rock = $('#mtrack .mrock'), bar = $(barSel(who));
    if (!rock || !bar || !rock.getBoundingClientRect || !window.requestAnimationFrame) return;
    var a = rock.getBoundingClientRect(), b = bar.getBoundingClientRect(), count = Math.min(6, 2 + (n || 1));
    for (var q = 0; q < count; q++) (function (q) {
      setTimeout(function () {
        var x0 = a.left - 34 + Math.random() * 40, y0 = a.top - 8 + Math.random() * 16;
        var x1 = b.left + b.width * (0.3 + Math.random() * 0.4), y1 = b.top + b.height * (0.3 + Math.random() * 0.4);
        var ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, m = document.createElement('div'), sz = q === 0 ? 18 : 9 + Math.random() * 7;
        m.className = 'mfly'; m.innerHTML = '<i class="glow"></i><i class="tail"></i><i class="head"></i>';
        m.style.setProperty('--mh', sz + 'px'); m.style.setProperty('--mt', (sz * 6.5) + 'px');
        m.style.left = x0 + 'px'; m.style.top = y0 + 'px'; m.style.transform = 'rotate(' + ang + 'deg)';
        document.body.appendChild(m);
        requestAnimationFrame(function () { requestAnimationFrame(function () { m.style.transform = 'translate(' + (x1 - x0) + 'px,' + (y1 - y0) + 'px) rotate(' + ang + 'deg)'; }); });
        setTimeout(function () { m.classList.add('boom'); }, P(450));
        setTimeout(function () { m.remove(); }, P(450) + 450);
      }, q * P(80));
    })(q);
  }
  function flyToDeck(k) {
    var from = buyFrom; buyFrom = null;
    var to = $('#hand'); if (!from || !to || !to.getBoundingClientRect || !window.requestAnimationFrame) return;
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
    setTimeout(function () { w.remove(); }, P(760));
  }
  // Card backs flying between piles: discards -> deck (shuffle), deck -> hand (draw).
  function flyBacks(fromSel, toSel, n, delay0, step) {
    var a = $(fromSel), b = $(toSel), st = $('#deckPile .stk');
    if (!a || !b || !a.getBoundingClientRect || !window.requestAnimationFrame) return;
    var fr = a.getBoundingClientRect(), tr = b.getBoundingClientRect(), sr = st ? st.getBoundingClientRect() : { width: 56, height: 78 };
    var w = sr.width || 56, h = sr.height || 78;
    for (var i = 0; i < Math.min(n, 8); i++) (function (i) {
      setTimeout(function () {
        var f = document.createElement('div'); f.className = 'flyb';
        f.style.width = w + 'px'; f.style.height = h + 'px';
        f.style.left = (fr.left + fr.width / 2 - w / 2) + 'px'; f.style.top = (fr.top + fr.height / 2 - h / 2) + 'px';
        document.body.appendChild(f);
        var dx = tr.left + tr.width / 2 - fr.left - fr.width / 2 + (toSel === '#hand' ? (i - n / 2) * w * 0.5 : 0), dy = tr.top + tr.height / 2 - fr.top - fr.height / 2;
        requestAnimationFrame(function () { requestAnimationFrame(function () { f.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (toSel === '#hand' ? 0 : 360) + 'deg)'; }); });
        setTimeout(function () { f.remove(); }, P(560));
      }, delay0 + i * step);
    })(i);
  }
  // A copy of an element frozen on screen, for animating it away after the real one has been redrawn.
  function snapshot(sel) {
    var el = $(sel); if (!el || !el.getBoundingClientRect || !el.cloneNode) return null;
    var r = el.getBoundingClientRect(), g = el.cloneNode(true);
    g.removeAttribute('id'); g.className += ' ghostout';
    g.style.position = 'fixed'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    g.style.margin = '0'; g.style.zoom = desk ? zNow : 1;
    if (desk) { g.style.left = (r.left / zNow) + 'px'; g.style.top = (r.top / zNow) + 'px'; g.style.width = (r.width / zNow) + 'px'; g.style.height = (r.height / zNow) + 'px'; }
    [].forEach.call(g.querySelectorAll('[data-act]'), function (x) { x.removeAttribute('data-act'); });
    return g;
  }
  function flipFrom(el, from) {
    if (!el || !from || !from.width || !el.getBoundingClientRect || !window.requestAnimationFrame) return;
    var to = el.getBoundingClientRect(); if (!to.width) return;
    var zz = desk ? zNow : 1;
    el.classList.remove('enter');
    el.style.transition = 'none'; el.style.transformOrigin = '0 0'; el.style.zIndex = '30';
    el.style.transform = 'translate(' + ((from.left - to.left) / zz) + 'px,' + ((from.top - to.top) / zz) + 'px) scale(' + (from.width / to.width) + ')';
    void el.offsetWidth;
    requestAnimationFrame(function () {
      el.style.transition = 'transform ' + P(500) + 'ms cubic-bezier(.45,0,.2,1)'; el.style.transform = '';
      setTimeout(function () { el.style.transition = ''; el.style.transformOrigin = ''; el.style.zIndex = ''; }, P(560));
    });
  }
  // The shop's cards leave one by one when the Buy phase ends.
  function ghostOut(g) {
    document.body.appendChild(g);
    [].forEach.call(g.querySelectorAll('.card,.slot'), function (c, i) { c.style.animationDelay = (i * P(80)) + 'ms'; c.classList.add('dealout'); });
    setTimeout(function () { g.remove(); }, P(900));
  }
  // Spent Resources: Amber Chips burn up where they sat in your hand, others fly to your discard pile.
  // Phase / turn announcement in the middle of the screen
  var bt;
  function banner(t, sub) {
    var b = $('#banner'); if (!b || !b.classList) return;
    b.innerHTML = '<b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '');
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    clearTimeout(bt); bt = setTimeout(function () { b.classList.remove('show'); }, P(1100));
  }
  // A burned card chars and curls away where it sat in your hand
  function burnFx(c) {
    var r = handRects[c.id]; toast(C[c.k].name + ' burned for good');
    if (!r || !window.requestAnimationFrame) return;
    var w = document.createElement('div');
    w.className = 'fly burning'; w.innerHTML = cardHTML(c.k);
    w.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px';
    document.body.appendChild(w);
    setTimeout(function () { w.remove(); }, P(1000));
  }
  // Played Action cards leave the play area for your discard when the Attack phase starts.
  function clearFx(cards, rects) {
    cards.forEach(function (c, i) {
      var r = (rects || playRects)[c.id], to = $('#discPile'); if (!r || !to || !window.requestAnimationFrame) return;
      var t = to.getBoundingClientRect(), w = document.createElement('div');
      w.className = 'fly'; w.innerHTML = cardHTML(c.k);
      w.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;transition:transform ' + P(550) + 'ms ease-in,opacity ' + P(550) + 'ms';
      document.body.appendChild(w);
      setTimeout(function () { requestAnimationFrame(function () {
        w.style.transform = 'translate(' + (t.left + t.width / 2 - r.left - r.width / 2) + 'px,' + (t.top + t.height / 2 - r.top - r.height / 2) + 'px) scale(.45)';
        w.style.opacity = '.3';
      }); }, i * P(90));
      setTimeout(function () { w.remove(); pop('#discPile'); }, P(650 + i * 90));
    });
  }
  function drawFx(n, delay0) {
    // the deck gives a small nudge as each card leaves it
    setTimeout(function () { var d = $('#deckPile'); if (!d) return; d.classList.remove('nudge'); void d.offsetWidth; d.classList.add('nudge'); }, delay0);
    flyBacks('#deckPile', '#hand', n, delay0, P(110));
    // the new cards appear in the hand as their card backs land
    var fresh = document.querySelectorAll ? document.querySelectorAll('#hand .card.enter') : [];
    for (var i = 0; i < fresh.length; i++) { var dl = delay0 + P(420 + i * 110); fresh[i].style.animationDelay = dl + 'ms'; if (fresh[i].dataset && fresh[i].dataset.id) enterAt[fresh[i].dataset.id] = Date.now() + dl; }
  }
  function later(ms, fn) { if (ms) setTimeout(fn, ms); else fn(); }
  function pop(sel) { var el = $(sel); if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  var floatsAt = {};
  function floatTxt(sel, txt, cls) {
    var el = $(sel); if (!el) return; var r = el.getBoundingClientRect();
    var f = document.createElement('div'); f.className = 'float ' + cls; f.textContent = txt;
    f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height / 2) + 'px';
    var list = floatsAt[sel] = (floatsAt[sel] || []).filter(function (x) { return x.parentNode; });
    list.forEach(function (x) { x._lift = (x._lift || 0) + (cls === 'ally' ? 30 : 34); x.style.marginTop = -x._lift + 'px'; }); // older ones move up a line
    list.push(f);
    document.body.appendChild(f); setTimeout(function () { f.remove(); }, P(cls === 'ally' ? 1700 : 1150));
    if (cls === 'dmg') { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  }
  var tt; function toast(s) { var t = $('#toast'); t.textContent = s; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('show'); }, P(1700)); }
  function show(s) { $(s).classList.add('show'); }
  function hide(s) { $(s).classList.remove('show'); }

  /* ================= SHEET / END ================= */
  function openSheet(k, buyIdx, playId) {
    var d = C[k]; $('#sheetCard').innerHTML = cardHTML(k, { big: true, ctx: 'sheet' });
    $('#sheetDesc').style.setProperty('--accent', getComputedStyle($('#sheetCard .card')).getPropertyValue('--accent'));
    $('#sheetDesc').innerHTML = descHTML(k);
    var btns = '<button class="btn ghost" data-act="close">Close</button>';
    if (buyIdx !== null && canAct()) {
      var can = me().amber >= d.cost && E.canBuy(S, V);
      btns += '<button class="btn" data-act="buy" data-i="' + buyIdx + '" ' + (can ? '' : 'disabled') + '>' + (can ? 'Buy · ' + IC.amber + d.cost : (E.canBuy(S, V) ? 'Need ' + d.cost + ' Amber' : 'Already bought this turn')) + '</button>';
    }
    if (playId != null && canAct() && E.canUnplay(S, V, playId)) btns += '<button class="btn" data-act="back" data-id="' + playId + '">Take back</button>';
    $('#sheetBtns').innerHTML = btns; show('#sheet'); fitArt();
  }
  function closeSheet() { hide('#sheet'); }
  function tally(cards) {
    var n = {}, order = [];
    cards.forEach(function (c) { if (!n[c.k]) { n[c.k] = 0; order.push(c.k); } n[c.k]++; });
    order.sort(function (a, b) { return C[a].name < C[b].name ? -1 : 1; });
    return order.length ? order.map(function (k) { return n[k] + '× ' + C[k].name; }).join('<br>') : '<span class="note">empty</span>';
  }
  function openPiles(who) {
    var p = S.players[who], mine = who === V;
    $('#sheetCard').innerHTML = '';
    $('#sheetDesc').innerHTML = '<div class="pilelist"><h4>' + (mine ? 'Your' : 'Rival\'s') + ' deck · ' + p.deck.length + '</h4>' + tally(p.deck) +
      '<div class="note">' + (mine ? 'Shuffled. Your signature card plus every card you bought. You draw 3 each turn, but never past a hand of 5.' : 'Shuffled.') + '</div>' +
      '<h4>Discard pile · ' + p.discard.length + '</h4>' + tally(p.discard) +
      '<div class="note">Cards you played go here, and the pile is shuffled back into your deck at the end of each turn.</div></div>';
    $('#sheetBtns').innerHTML = '<button class="btn ghost" data-act="close">Close</button>';
    show('#sheet');
  }
  var endSounded = null;
  function showEnd() {
    if (!S || !S.over) return;
    var r = S.result, cls, title, line;
    if (r.draw) { cls = 'draw'; title = 'Draw'; line = 'Both tribes fall together. The valley stays wild.'; }
    else if (S.twoPlayer) { cls = 'win'; title = 'Player ' + (r.winner + 1) + ' wins'; line = 'Their ' + T[S.players[r.winner].tribe].name + ' rule the valley.'; }
    else if (r.winner === 0) { cls = 'win'; title = 'Victory'; line = 'Your ' + T[S.players[V].tribe].name + ' rule the valley.'; }
    else { cls = 'lose'; title = 'Extinction'; line = 'The Rival\'s ' + T[S.players[1 - V].tribe].name + ' rule the valley.'; }
    var mins = Math.max(1, Math.round((Date.now() - t0) / 60000));
    if (endSounded !== S) { endSounded = S; SND.music(null); SND.sfx((r.winner === 0 || S.twoPlayer) && !r.draw ? 'win' : 'lose'); }
    $('#endT').className = 'endt ' + cls; $('#endT').textContent = title;
    $('#endS').innerHTML = line + '<br>Round ' + S.round + ' · about ' + mins + ' min';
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
  function handHint(i) {
    var c = S && me().hand[i]; if (!c) return '';
    var ty = C[c.k].ty;
    if (S.turn !== V) return 'Waiting for your turn.';
    if (E.PHASE_TYPE[S.phase] !== ty) return 'Play it in the ' + TYPE_PHASE[ty] + ' phase.';
    return E.cardPlayable(S, c) ? 'Click to play it.' : 'Limit reached this turn: keep it for later.';
  }
  function tipFor(el) {
    var a = el.dataset.act, i = +el.dataset.i;
    if (a === 'flame') return null;
    if (a === 'mk') return S && me().market[i] ? me().market[i].k : null;
    if (a === 'hd') return S && me().hand[i] ? me().hand[i].k : null;
    if (a === 'pl') { var p = S && S.players[V].play[i]; return p ? p.k : null; }
    if (a === 'op') { var q = S && S.players[1 - V].play[i]; return q ? q.k : null; }
    if (a === 'rewind') { var rc = S && S.players[V].play.filter(function (c) { return c.id === +el.dataset.id; })[0]; return rc ? rc.k : null; }
    if (a === 'pick') return SIGK[el.dataset.f];
    return null;
  }
  document.addEventListener('mouseover', function (e) {
    var tip = $('#tip'), el = desk && e.target.closest && e.target.closest('[data-act]');
    var k = el && tipFor(el);
    if (!k || !C[k]) { tip.classList.remove('show'); return; }
    var d = C[k];
    tip.innerHTML = '<h4>' + d.name + '</h4><div class="tcost">' + T[d.tribe].name + (d.cost ? ' · costs ' + d.cost + ' Amber' : '') + '</div>' + descHTML(k) +
      (el.dataset.act === 'hd' ? '<div class="tcost" style="margin:6px 0 0">' + handHint(+el.dataset.i) + '</div>' : el.dataset.act === 'mk' ? '<div class="tcost" style="margin:6px 0 0">Click to buy.</div>' : '');
    tip.classList.add('show');
    var r = (el.querySelector('.card') || el).getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    var x = Math.min(Math.max(8, r.left + r.width / 2 - tw / 2), innerWidth - tw - 8);
    var y = r.top - th - 10; if (y < 8) y = Math.min(r.bottom + 10, innerHeight - th - 8);
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });

  /* ================= SOUND ================= */
  var NOOP = function () {};
  var SND = window.StonefangAudio || { sfx: NOOP, ev: NOOP, music: NOOP, isOn: function () { return false; }, toggle: NOOP };
  var SND_ICON = {
    music: '<svg viewBox="0 0 24 24"><path d="M9 17.5V5.5l10-2v12" stroke="#000" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M9 17.5V5.5l10-2v12" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><ellipse cx="6.5" cy="17.8" rx="3" ry="2.4" fill="currentColor" stroke="#000" stroke-width="1.4"/><ellipse cx="16.5" cy="15.8" rx="3" ry="2.4" fill="currentColor" stroke="#000" stroke-width="1.4"/></svg>',
    sfx: '<svg viewBox="0 0 24 24"><path d="M3.5 9.5h4l5-4.5v14l-5-4.5h-4z" fill="currentColor" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.2 6a8.6 8.6 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
  };
  function sndHTML() {
    return ['music', 'sfx'].map(function (k) {
      return '<button class="sndb' + (SND.isOn(k) ? '' : ' off') + '" data-act="snd" data-k="' + k + '" title="' + (k === 'music' ? 'Music' : 'Sound effects') + (SND.isOn(k) ? ' on' : ' off') + '">' + SND_ICON[k] + '</button>';
    }).join('');
  }
  function renderSnd() { [].forEach.call(document.querySelectorAll ? document.querySelectorAll('.snd') : [], function (el) { el.innerHTML = sndHTML(); }); }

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
    var fl = e.target.closest('[data-act="flame"]');
    if (fl && E.canBurn(S, V)) { drag = { el: fl, a: 'flame', x: e.clientX, y: e.clientY, on: false }; return; }
    var el = e.target.closest('[data-act="hd"],[data-act="pl"]'); if (!el) return;
    var a = el.dataset.act, i = +el.dataset.i, c = a === 'hd' ? me().hand[i] : me().play[i];
    if (!c || (a === 'pl' && !E.canUnplay(S, V, c.id))) return;
    drag = { el: el, a: a, id: c.id, x: e.clientX, y: e.clientY, on: false };
  });
  function burnTarget(e) {
    var t = document.elementFromPoint && document.elementFromPoint(e.clientX, e.clientY);
    return t && t.closest ? t.closest('#hand [data-act="hd"]') : null;
  }
  function dropHot(e, d) {
    if (d.a === 'flame') return !!burnTarget(e);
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
      if (drag.a === 'flame') { g.style.fontSize = ''; g.classList.add('flameghost'); }
      document.body.appendChild(g); drag.el.classList.add('dragging');
      $(drag.zone).classList.add('drop'); $('#tip').classList.remove('show');
    }
    drag.g.style.left = (e.clientX - drag.ox) + 'px'; drag.g.style.top = (e.clientY - drag.oy) + 'px';
    $(drag.zone).classList.toggle('hot', dropHot(e, drag));
    if (drag.a === 'flame') {
      var bt2 = burnTarget(e);
      [].forEach.call(document.querySelectorAll('#hand .burnhot'), function (x) { if (x !== bt2) x.classList.remove('burnhot'); });
      if (bt2) bt2.classList.add('burnhot');
    }
  });
  function endDrag(e, cancel) {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.on) return;
    d.g.remove(); d.el.classList.remove('dragging'); $(d.zone).classList.remove('drop', 'hot');
    justDragged = true; setTimeout(function () { justDragged = false; }, 0);
    if (d.a === 'flame') {
      var tgt = !cancel && canAct() ? burnTarget(e) : null;
      [].forEach.call(document.querySelectorAll('#hand .burnhot'), function (x) { x.classList.remove('burnhot'); });
      if (tgt) { burnMode = false; act(E.burnCard(S, V, +tgt.dataset.id)); }
      return;
    }
    if (cancel || !canAct() || !dropHot(e, d)) return;
    if (d.a === 'hd') {
      for (var i = 0; i < me().hand.length; i++) if (me().hand[i].id === d.id) { act(E.play(S, V, i)); return; }
    } else act(E.unplay(S, V, d.id));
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
    if (e.target.closest && e.target.closest('#coin')) { if (S && S.twoPlayer && passing) takeTurn(); else hide('#coin'); return; }
    if (e.target.closest('#poolF')) { humanEndTurn(); return; }
    var el = e.target.closest('[data-act]'); if (!el) return;
    var a = el.dataset.act, i = +el.dataset.i;
    if (a === 'pick') {
      if (mode !== '2p') startGame(el.dataset.f);
      else if (!p1Pick) { p1Pick = el.dataset.f; renderMode(); }
      else { var t1 = p1Pick; p1Pick = null; startGame(t1, undefined, el.dataset.f); }
    }
    else if (a === 'tutorial') startTutorial();
    else if (a === 'tutnext') tutNext();
    else if (a === 'tutskip') tutEnd(true);
    else if (a === 'mode') { mode = el.dataset.m; p1Pick = null; try { localStorage.setItem('stonefang.mode', mode); } catch (e2) {} renderMode(); }
    else if (a === 'pass') { if (S && passing) takeTurn(); }
    else if (a === 'lvl') setLevel(el.dataset.l);
    else if (a === 'snd') { SND.toggle(el.dataset.k); renderSnd(); }
    else if (a === 'again') { hide('#end'); showStart(); }
    else if (a === 'close') closeSheet();
    else if (a === 'rewind') { if (S && S.pending && S.pending.who === V) { var r = E.chooseRewind(S, V, +el.dataset.id); hide('#purge'); act(r); } }
    else if (!S) return;
    else if (a === 'mk') { var mk = me().market[i]; if (mk) openSheet(mk.k, i); }
    else if (a === 'pl') { if (justDragged) return; var pc = me().play[i]; if (pc) openSheet(pc.k, null, S.turn === V ? pc.id : null); }
    else if (a === 'op') { var oc = S.players[1 - V].play[i]; if (oc) openSheet(oc.k, null); }
    else if (a === 'back') { closeSheet(); if (canAct()) act(E.unplay(S, V, +el.dataset.id)); }
    else if (a === 'buy') { if (!canAct()) { closeSheet(); return; } var src = $('#play [data-act="mk"][data-i="' + i + '"]'); buyFrom = src ? src.getBoundingClientRect() : null; var br = E.buy(S, V, i); closeSheet(); act(br); }
    else if (a === 'piles') openPiles(+el.dataset.who);
    else if (a === 'flame') { if (justDragged) return; burnMode = !burnMode && E.canBurn(S, V); if (burnMode) toast('Tap a card in your hand to burn it for ' + R.burnCost + ' Amber. Tap the flame again to cancel.'); render(); }
    else if (a === 'hd') {
      if (lpFired) { lpFired = false; return; } if (justDragged) return;
      if (burnMode) { burnMode = false; var bc = me().hand[i]; if (bc && canAct()) act(E.burnCard(S, V, bc.id)); else render(); return; }
      if (canAct()) act(E.play(S, V, i));
    }
  });

  /* ================= START ================= */
  var TRIBE_INFO = {
    dino: { strong: 'Huge hitters, worth saving up for', weak: 'Few Actions, little Amber' },
    ember: { strong: 'Lots of Amber to spend or hoard', weak: 'Fewer, smaller attacks' },
    chrono: { strong: 'Plays the most cards a turn', weak: 'Mostly small attacks' }
  };

  function showStart() {
    // How to play: the turn is a real sequence (1-2-3), then the few facts worth knowing before the first game
    $('#rules').innerHTML =
      '<div class="turn">' +
        '<div><b>Buy</b><span>Spend Amber on one new card. You can also <b class="i">burn</b> a weak card for ' + R.burnCost + ' Amber.</span></div>' +
        '<div><b>Prepare</b><span>Play Action cards to gather Amber, draw, heal and sharpen.</span></div>' +
        '<div><b>Attack</b><span>Play attackers, then hit the Rival with your total <b class="i">Strike</b>.</span></div>' +
      '</div>' +
      '<div class="facts">' +
        '<span>' + IC.amber + 'Start with your signature card and ' + R.startGems + ' Amber (+' + R.gemIncome + ' a turn, max ' + R.bowlCap + ')</span>' +
        '<span>' + SIG.dino.replace('<svg', '<svg style="color:#c9e56a"') + 'Two cards of one tribe unlock Ally bonuses</span>' +
        '<span><span class="met">☄️</span>Meteor shower from round ' + R.meteorRound + '</span>' +
        '<span>' + IC.fang + 'First to 0 HP is extinct</span>' +
      '</div>';
    $('#picks').innerHTML = E.PLAYABLE_TRIBES.map(function (f) {
      var i = TRIBE_INFO[f];
      return '<div class="tribe t-' + f + '" data-act="pick" data-f="' + f + '" role="button" tabindex="0">' +
        '<img class="timg" data-art="tribe-' + T[f].name.toLowerCase() + '" data-k="a" src="art/tribe-' + T[f].name.toLowerCase() + '-320.webp" alt="">' +
        '<div class="tinfo"><b>' + T[f].name + '</b><small>' + T[f].tag + '</small>' +
        '<div class="sw"><span class="up">▲ ' + i.strong + '</span><span class="dn">▼ ' + i.weak + '</span></div><div class="trules"><small>Tribe rules · each turn</small><span>' + IC.draw + '<i>' + R.tribeLimits[f].act + '</i> Action' + (R.tribeLimits[f].act > 1 ? 's' : '') + '</span><span>' + IC.fang + '<i>' + R.tribeLimits[f].atk + '</i> Attacks</span></div></div></div>';
    }).join('');
    p1Pick = null; renderLevels(); renderSnd(); SND.music(null);
    renderMode();
    show('#start'); fitArt();
  }


  /* ================= TUTORIAL: a guided first game with the Thunderclaw ================= */
  // Two guided turns against an Easy Emberkin Rival: turn 1 buys Raptor Pack and attacks (Ally), turn 2 buys
  // Pteranodon to Prepare (Sharpen), then a few tips at the start of turn 3. Each step points at one thing.
  var tut = null, tutTimer = 0;
  function tutDone() { try { return localStorage.getItem('stonefang.tutDone') === '1'; } catch (e) { return false; } }
  // Put these cards (in order) in a player's first market slots, taken from their own supply.
  function setMarket(p, keys) {
    keys.forEach(function (k, slot) {
      if (p.market[slot] && p.market[slot].k === k) return;
      for (var j = slot + 1; j < p.market.length; j++) if (p.market[j] && p.market[j].k === k) { var t = p.market[slot]; p.market[slot] = p.market[j]; p.market[j] = t; return; }
      for (var i = 0; i < p.supply.length; i++) if (p.supply[i].k === k) { var c = p.supply.splice(i, 1)[0]; if (p.market[slot]) p.supply.unshift(p.market[slot]); p.market[slot] = c; return; }
    });
  }
  function startTutorial() {
    var seed = 7; // a game where you go first
    for (var s0 = 7; s0 < 500; s0++) if (E.newGame({ seed: s0, tribe: 'dino', aiTribe: 'ember', level: 'easy' }).first === 0) { seed = s0; break; }
    mode = '1p';
    tut = { i: -1 }; // starts when the coin is gone
    startGame('dino', seed, null, { tutorial: true, level: 'easy', aiTribe: 'ember', market: ['raptor', 'ptera', 'trike', 'compy'] });
  }
  function mkSel(k) { var p = me(); for (var i = 0; i < p.market.length; i++) if (p.market[i] && p.market[i].k === k) return '#play [data-act="mk"][data-i="' + i + '"]'; return '#play'; }
  function myTurn(n) { return S.turn === V && !transit && (n == null || me().turns === n); }
  function names(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; }
  function playableNames() { var seenN = {}; return names(me().hand.filter(function (c) { if (!E.cardPlayable(S, c) || seenN[c.k]) return false; seenN[c.k] = 1; return true; }).map(function (c) { return '<b>' + C[c.k].name + '</b>'; })); }
  var TUT = [
    { at: '#meSide', h: 'You lead the Thunderclaw', x: 'This is your side. Your hand is in the middle, your deck on the left and your discard pile on the right.', btn: 'Next' },
    { at: '#oppSide', h: 'The Rival', x: 'You both start with ' + R.startHP + ' HP. Bring the Rival to 0 before it does the same to you.', btn: 'Next' },
    { at: '#poolF', h: 'This button runs your turn', x: 'Every turn has three phases: <b>Buy</b>, <b>Prepare</b> and <b>Attack</b>. The button shows the one you\'re in. Press it when you\'re done.', btn: 'Next' },
    { at: '#bowlW', h: 'Your Amber bowl', x: 'Amber buys cards. You start with ' + R.startGems + ' and get ' + R.gemIncome + ' more every turn. Whatever you don\'t spend stays in the bowl.', btn: 'Next' },
    { when: function () { return myTurn(1) && S.phase === 'buy'; }, at: function () { return mkSel('raptor'); }, h: 'Buy a card',
      x: 'Click <b>Raptor Pack</b>, then <b>Buy</b>. You get one buy a turn, and the card goes straight to your hand.', done: function () { return me().bought > 0 || S.phase !== 'buy'; } },
    { when: function () { return myTurn(1) && S.phase === 'action'; }, at: '#hand', h: 'Prepare', x: 'Play your <b>Action</b> cards now to set up your attack, then press <b>Prepare</b>.', done: function () { return S.phase !== 'action'; } },
    { when: function () { return myTurn(1) && S.phase === 'attack' && playableN() > 0; }, at: '#hand', h: 'Attack',
      x: function () { return 'Click your attackers to play them: ' + playableNames() + '. Thunderclaw plays up to ' + R.tribeLimits.dino.atk + ' attackers a turn; the empty frames show what\'s left.'; },
      done: function () { return !myTurn() || S.phase !== 'attack' || !playableN(); } },
    { when: function () { return S.turn === V && Object.keys(me().allied || {}).length > 0; }, at: '#play', h: 'Ally bonus',
      x: 'Two cards of the same tribe in play switch on the <b>Ally</b> line of each (the line with the tribe sigil). Raptor Pack\'s Ally adds 1 Strike.', btn: 'Next' },
    { when: function () { return myTurn(1) && S.phase === 'attack'; }, at: '#poolF', h: 'Attack!', x: function () { return 'Your attackers add up to <b>' + me().fang + ' Strike</b>. Press <b>Attack</b> to hit the Rival with it and end your turn.'; }, done: function () { return S.turn !== V; } },
    { when: function () { return S.turn !== V; }, at: '#field', nodim: true, h: 'The Rival\'s turn', x: 'Each card the Rival buys or plays shows up here first. Then it hits you with its Strike.', btn: 'OK', done: function () { return myTurn(); } },
    { hidden: true, done: function () { return myTurn(2); } },
    { at: '#meSide', h: 'Your turn again', x: 'You got 1 Amber and drew new cards. Each turn you draw ' + R.turnDraw + ' (your hand holds up to ' + R.handCap + '). Played cards go to your discard pile, and when your deck runs out the discard is shuffled into a new deck. That\'s how Raptor Pack came back.', btn: 'Next' },
    { when: function () { return myTurn(2) && S.phase === 'buy'; }, at: function () { return mkSel('ptera'); }, h: 'Buy an Action card',
      x: 'This time buy <b>Pteranodon</b>. It\'s an <b>Action</b>: Actions are played in the Prepare phase to power up your attack.', done: function () { return me().bought > 0 || S.phase !== 'buy'; } },
    { when: function () { return myTurn(2) && S.phase === 'action'; }, at: '#hand', h: 'Prepare',
      x: 'Play <b>Pteranodon</b>. Its <b>Sharpen 1</b> gives your next attacker +1 Strike, and it gathers 1 Amber.', done: function () { return S.phase !== 'action' || !playableN(); } },
    { when: function () { return myTurn(2) && S.phase === 'action'; }, at: '#poolF', h: 'On to the attack', x: 'Press <b>Prepare</b> to finish preparing and go to the Attack phase.', done: function () { return S.phase !== 'action'; } },
    { when: function () { return myTurn(2) && S.phase === 'attack' && playableN() > 0; }, at: '#hand', h: 'Attack',
      x: function () { return 'Play ' + playableNames() + '. The boosted number on a card (the old one crossed out) shows your Sharpen and Ally bonuses landing.'; },
      done: function () { return !myTurn() || S.phase !== 'attack' || !playableN(); } },
    { when: function () { return myTurn(2) && S.phase === 'attack'; }, at: '#poolF', h: 'Attack!', x: function () { return 'That\'s <b>' + me().fang + ' Strike</b>. Press <b>Attack</b>.'; }, done: function () { return S.turn !== V; } },
    { hidden: true, done: function () { return myTurn(3); } },
    { when: function () { return !!$('.bowl .flame'); }, at: '.bowl .flame', h: 'Burn weak cards',
      x: 'In the Buy phase you can drag this flame onto a card in your hand to burn it for good (' + R.burnCost + ' Amber). A smaller deck draws your best cards more often.', btn: 'Next' },
    { at: '#mtrack', h: 'The meteor shower', x: 'From round ' + R.meteorRound + ' a meteor shower hits whoever starts a turn, a little harder every round. Finish the Rival before it arrives.', btn: 'Next' },
    { at: null, h: 'You\'re ready', x: function () { return (desk ? 'Hover over' : 'Press and hold') + ' any card to read what it does. The rest of this game is yours. Good hunting!'; }, btn: 'Play on', last: true }
  ];
  function tutGo(i) {
    if (!tut) return;
    while (i < TUT.length && TUT[i].when && !TUT[i].when()) i++;
    if (i >= TUT.length) { tutEnd(true); return; }
    tut.i = i; tut.showAt = Date.now() + Math.max(P(300), fxWait() + P(150)); tut.html = '';
    if (!tutTimer) tutTimer = setInterval(tutTick, 150);
    tutTick();
  }
  function tutNext() { if (!tut) return; if (TUT[tut.i] && TUT[tut.i].last) { tutEnd(true); return; } tutGo(tut.i + 1); }
  function tutEnd(finished) {
    if (finished) { try { localStorage.setItem('stonefang.tutDone', '1'); } catch (e) {} }
    tut = null; if (tutTimer) clearInterval(tutTimer); tutTimer = 0;
    var t = $('#tut'), r = $('#tutRing'); if (t) t.classList.remove('show'); if (r) r.classList.remove('show');
  }
  function tutTick() {
    if (!tut || !S || tut.i < 0) return;
    if (S.over) { tutEnd(false); return; }
    var st = TUT[tut.i], t = $('#tut'), ring = $('#tutRing');
    if (st.done && st.done()) { tutGo(tut.i + 1); return; }
    var blocked = st.hidden || Date.now() < tut.showAt || !!document.querySelector('.ov-wrap.show') || (drag && drag.on);
    if (blocked) { t.classList.remove('show'); ring.classList.remove('show'); return; }
    var html = '<h4>' + st.h + '</h4><div class="tutx">' + (typeof st.x === 'function' ? st.x() : st.x) + '</div><div class="tutb"><button class="tutskip" data-act="tutskip">' + (st.last ? '' : 'Skip tutorial') + '</button>' +
      (st.btn ? '<button class="btn tutnext" data-act="tutnext">' + st.btn + '</button>' : '<span class="tutwait">Your move</span>') + '</div>';
    if (html !== tut.html) { t.innerHTML = html; tut.html = html; }
    var sel = typeof st.at === 'function' ? st.at() : st.at, el = sel && $(sel);
    t.classList.add('show');
    var tw = t.offsetWidth, th = t.offsetHeight, W = innerWidth, Hh = innerHeight, x, y, side = 'mid';
    if (el && el.getBoundingClientRect) {
      var r = el.getBoundingClientRect(), pad = 6;
      ring.style.left = (r.left - pad) + 'px'; ring.style.top = (r.top - pad) + 'px'; ring.style.width = (r.width + pad * 2) + 'px'; ring.style.height = (r.height + pad * 2) + 'px';
      ring.classList.toggle('nodim', !!st.nodim); ring.classList.add('show');
      x = r.left + r.width / 2 - tw / 2;
      if (r.bottom + th + 22 < Hh) { y = r.bottom + 16; side = 'below'; }
      else if (r.top - th - 22 > 0) { y = r.top - th - 16; side = 'above'; }
      else { y = Math.max(10, r.top + r.height / 2 - th / 2); x = r.left - tw - 18 > 10 ? r.left - tw - 18 : r.right + 18; side = 'mid'; }
      t.style.setProperty('--ax', Math.max(16, Math.min(tw - 16, r.left + r.width / 2 - Math.max(10, Math.min(x, W - tw - 10)))) + 'px');
    } else { ring.classList.remove('show'); x = W / 2 - tw / 2; y = Hh * 0.38 - th / 2; }
    t.className = 'show ' + side;
    t.style.left = Math.max(10, Math.min(x, W - tw - 10)) + 'px'; t.style.top = Math.max(10, Math.min(y, Hh - th - 10)) + 'px';
  }

  /* ================= HEADLESS HOOK ================= */
  window.__stonefang = {
    cardHTML: function (k, o) { return cardHTML(k, o); },
    engine: E,
    get state() { return S; },
    render: function () { render(); },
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
