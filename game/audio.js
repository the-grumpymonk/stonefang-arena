/* Stonefang Arena audio: sound effects and one music theme per tribe, all synthesized with Web Audio
 * (no audio files, so it works from file:// and offline). Music and effects can be muted separately;
 * the choice is saved in localStorage. Browsers only allow sound after a tap or click, so the audio
 * context starts on the first pointerdown/keydown. */
(function () {
  'use strict';
  var A = {};
  var ctx = null, master, musBus, sfxBus, verb, noiseBuf;
  function load(k, d) { try { var v = localStorage.getItem('stonefang.' + k); return v == null ? d : v === '1'; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem('stonefang.' + k, v ? '1' : '0'); } catch (e) {} }
  var on = { music: load('music', true), sfx: load('sfx', true) };
  var wantTribe = null, mus = null;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = 0.85;
    master.connect(comp); comp.connect(ctx.destination);
    musBus = ctx.createGain(); musBus.gain.value = on.music ? 0.22 : 0; musBus.connect(master);
    sfxBus = ctx.createGain(); sfxBus.gain.value = on.sfx ? 0.7 : 0; sfxBus.connect(master);
    // white noise, shared by drums and effects
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var nd = noiseBuf.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    // a small cave-like reverb (decaying noise impulse)
    verb = ctx.createConvolver();
    var len = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var j = 0; j < len; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len, 3); }
    verb.buffer = ir;
    var vg = ctx.createGain(); vg.gain.value = 0.35; verb.connect(vg); vg.connect(master);
    return true;
  }
  function unlock() {
    if (!init()) return;
    if (wantTribe && !mus && on.music) startMusic(wantTribe);
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);

  /* ---------- building blocks ---------- */
  // A note with an envelope. o: type, gain, a (attack), r (release), to (glide target Hz), lp (lowpass Hz), vib (Hz depth), wet (reverb send), bus
  function tone(t, f, dur, o) {
    o = o || {};
    var osc = ctx.createOscillator(), g = ctx.createGain(), out = g, bus = o.bus || sfxBus;
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    if (o.detune) osc.detune.value = o.detune;
    if (o.vib) {
      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = o.vibRate || 5.5; lg.gain.value = o.vib;
      lfo.connect(lg); lg.connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + (o.r || 0.1) + 0.05);
    }
    var a = o.a == null ? 0.005 : o.a, r = o.r == null ? 0.08 : o.r, pk = o.gain == null ? 0.3 : o.gain;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t + a);
    g.gain.setValueAtTime(pk, t + Math.max(a, dur));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, dur) + r);
    osc.connect(g);
    if (o.lp) { var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = o.lp; lp.Q.value = o.q || 0.7; g.connect(lp); out = lp; }
    out.connect(bus);
    if (o.wet) { var w = ctx.createGain(); w.gain.value = o.wet; out.connect(w); w.connect(verb); }
    osc.start(t); osc.stop(t + Math.max(a, dur) + r + 0.05);
  }
  // Filtered noise burst. o: ft (filter type), f, q, to (filter sweep target), gain, a, r, bus, wet
  function noise(t, dur, o) {
    o = o || {};
    var src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), bus = o.bus || sfxBus;
    src.buffer = noiseBuf; src.loop = true;
    fl.type = o.ft || 'bandpass'; fl.frequency.setValueAtTime(o.f || 1000, t); fl.Q.value = o.q || 1;
    if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    var a = o.a == null ? 0.003 : o.a, r = o.r == null ? 0.05 : o.r, pk = o.gain == null ? 0.3 : o.gain;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
    src.connect(fl); fl.connect(g); g.connect(bus);
    if (o.wet) { var w = ctx.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(verb); }
    src.start(t, Math.random() * 0.5); src.stop(t + dur + r + 0.05);
  }
  function hz(root, semi) { return root * Math.pow(2, semi / 12); }

  /* ---------- sound effects ---------- */
  var SFX = {
    card: function (t) { noise(t, 0.07, { f: 2600, to: 900, q: 0.8, gain: 0.22 }); tone(t, 170, 0.05, { to: 90, gain: 0.25, r: 0.06 }); },
    draw: function (t) { noise(t, 0.09, { ft: 'highpass', f: 3000, gain: 0.08, a: 0.02 }); },
    take: function (t) { noise(t, 0.08, { f: 900, to: 2600, q: 0.8, gain: 0.18 }); },
    buy: function (t) { tone(t, 1046, 0.06, { type: 'triangle', gain: 0.22, r: 0.15 }); tone(t + 0.07, 1568, 0.08, { type: 'triangle', gain: 0.22, r: 0.35, wet: 0.3 }); noise(t + 0.07, 0.1, { ft: 'highpass', f: 6000, gain: 0.05 }); },
    gem: function (t, i) { var f = 1700 * (1 + (i || 0) * 0.07); tone(t, f, 0.02, { gain: 0.16, r: 0.3, wet: 0.25 }); tone(t, f * 2.76, 0.01, { gain: 0.05, r: 0.12 }); },
    spend: function (t) { tone(t, 900, 0.03, { to: 600, gain: 0.12, r: 0.1 }); },
    hit: function (t, big) {
      noise(t, 0.18, { ft: 'lowpass', f: 900, to: 200, gain: big ? 0.7 : 0.5, r: 0.15 });
      tone(t, 120, 0.12, { to: 42, glide: 0.3, gain: big ? 0.8 : 0.6, r: 0.25 });
      noise(t, 0.02, { ft: 'highpass', f: 2500, gain: 0.25 });
    },
    meteor: function (t) {
      noise(t, 0.9, { f: 3000, to: 200, q: 0.6, gain: 0.25, a: 0.4 });
      noise(t + 0.9, 1.4, { ft: 'lowpass', f: 400, to: 60, gain: 0.8, r: 0.6, wet: 0.5 });
      tone(t + 0.9, 70, 0.6, { to: 28, glide: 1.2, gain: 0.8, r: 0.6 });
    },
    heal: function (t) { [523, 659, 784, 1046].forEach(function (f, i) { tone(t + i * 0.06, f, 0.08, { type: 'triangle', gain: 0.13, r: 0.35, wet: 0.35 }); }); },
    ally: function (t) {
      [392, 494, 587, 784].forEach(function (f) { tone(t, f, 0.18, { type: 'sawtooth', lp: 2200, gain: 0.07, a: 0.01, r: 0.5, wet: 0.4 }); });
      tone(t + 0.05, 1568, 0.05, { gain: 0.08, r: 0.5, wet: 0.5 });
    },
    rally: function (t) { tone(t, 196, 0.25, { type: 'sawtooth', to: 294, glide: 0.12, lp: 1400, gain: 0.16, a: 0.03, r: 0.35, wet: 0.4 }); tone(t, 147, 0.25, { type: 'sawtooth', lp: 900, gain: 0.1, a: 0.03, r: 0.35 }); },
    sharpen: function (t) { noise(t, 0.16, { f: 3500, to: 8000, q: 4, gain: 0.5 }); tone(t + 0.15, 2600, 0.02, { gain: 0.2, r: 0.4, wet: 0.4 }); },
    buff: function (t) { tone(t, 440, 0.06, { type: 'triangle', to: 880, gain: 0.14, r: 0.25, wet: 0.3 }); },
    burn: function (t) {
      noise(t, 0.9, { f: 800, to: 2200, q: 0.7, gain: 0.3, a: 0.15, r: 0.4 });
      for (var i = 0; i < 9; i++) noise(t + 0.05 + Math.random() * 0.8, 0.012, { ft: 'highpass', f: 3000 + Math.random() * 3000, gain: 0.18 + Math.random() * 0.15 });
      tone(t, 90, 0.6, { to: 60, gain: 0.15, a: 0.1, r: 0.3 });
    },
    breed: function (t) { tone(t, 1300, 0.04, { to: 2300, gain: 0.18, r: 0.04 }); tone(t + 0.09, 1500, 0.04, { to: 2600, gain: 0.18, r: 0.06 }); },
    phase: function (t) { noise(t, 0.35, { f: 400, to: 1800, q: 0.7, gain: 0.2, a: 0.15 }); tone(t + 0.1, 220, 0.3, { type: 'triangle', gain: 0.2, r: 0.6, wet: 0.5 }); },
    yourTurn: function (t) { tone(t, 330, 0.12, { type: 'triangle', gain: 0.14, r: 0.3, wet: 0.4 }); tone(t + 0.12, 440, 0.2, { type: 'triangle', gain: 0.16, r: 0.6, wet: 0.5 }); },
    rivalTurn: function (t) { tone(t, 147, 0.5, { gain: 0.25, r: 1.2, wet: 0.6 }); tone(t, 220, 0.5, { gain: 0.1, r: 1.0, wet: 0.6 }); tone(t, 147 * 2.4, 0.1, { gain: 0.04, r: 0.8 }); },
    coin: function (t) {
      // spinning tings over the 2.6s toss, then the clink as it lands
      var at = t + 0.05, gap = 0.12;
      while (at < t + 2.3) { tone(at, 2200 + Math.random() * 400, 0.01, { gain: 0.09, r: 0.07 }); at += gap; gap = Math.min(0.32, gap * 1.08); }
      tone(t + 2.55, 1800, 0.02, { gain: 0.2, r: 0.7, wet: 0.4 }); tone(t + 2.55, 1800 * 2.7, 0.01, { gain: 0.06, r: 0.3 });
      noise(t + 2.55, 0.04, { ft: 'highpass', f: 3000, gain: 0.12 });
    },
    deny: function (t) { tone(t, 140, 0.1, { type: 'square', lp: 600, gain: 0.08, r: 0.05 }); },
    win: function (t) {
      [[523, 0], [659, 0.14], [784, 0.28], [1046, 0.46]].forEach(function (n) { tone(t + n[1], n[0], 0.14, { type: 'triangle', gain: 0.2, r: 0.4, wet: 0.4 }); tone(t + n[1], n[0] / 2, 0.14, { type: 'sawtooth', lp: 1200, gain: 0.07, r: 0.4 }); });
      [523, 659, 784, 1046].forEach(function (f) { tone(t + 0.7, f, 0.8, { type: 'triangle', gain: 0.1, a: 0.02, r: 1.2, wet: 0.6 }); });
    },
    lose: function (t) {
      [[392, 0], [349, 0.3], [311, 0.6], [262, 0.95]].forEach(function (n) { tone(t + n[0] * 0 + n[1], n[0], 0.26, { type: 'triangle', gain: 0.17, r: 0.5, wet: 0.5 }); });
      tone(t + 0.95, 65, 1.2, { gain: 0.3, r: 1.2, wet: 0.5 });
    }
  };
  var lastAt = {};
  function sfx(name, arg, delay) {
    if (!on.sfx || !ctx || ctx.state !== 'running' || !SFX[name]) return;
    var t = ctx.currentTime + (delay || 0) / 1000;
    if (lastAt[name] && t - lastAt[name] < 0.03 && name !== 'gem') return; // don't stack identical sounds
    lastAt[name] = t;
    SFX[name](t + 0.005, arg);
  }

  /** Maps engine events to sounds (called by ui.js at the moment each event is animated). */
  function ev(e) {
    switch (e.t) {
      case 'play': sfx('card'); break;
      case 'unplay': sfx('take'); break;
      case 'draw': sfx('draw'); break;
      case 'buy': sfx('buy'); break;
      case 'amber': case 'gather': case 'gems': for (var i = 0; i < Math.min(e.n || 0, 5); i++) sfx('gem', i, i * 70); break;
      case 'damage': if (e.src === 'meteor') sfx('meteor'); else sfx('hit', e.n >= 8); break;
      case 'heal': if (e.n > 0) sfx('heal'); break;
      case 'ally': sfx('ally'); break;
      case 'fang': if (e.buff === 'rally') sfx('rally'); else if (e.buff === 'sharpen') sfx('sharpen'); break;
      case 'buff': sfx('buff'); break;
      case 'burnCard': sfx('burn'); break;
      case 'breed': sfx('breed', 0, 120); break;
      case 'clearActions': sfx('take'); break;
      case 'shuffle': case 'reshuffle': sfx('draw'); break;
      case 'rewind': sfx('take'); break;
      case 'phase': sfx('phase'); break;
      case 'turn': sfx(e.who === 0 ? 'yourTurn' : 'rivalTurn'); break;
    }
  }

  /* ---------- music: one consistent theme per tribe ---------- */
  // Each theme: tempo, root, scale, a 4-bar chord loop (semitones from the root) and a 16-step pattern per bar.
  // Melodies are written out (not random) so a tribe always sounds like itself. Every other 4-bar phrase drops
  // the melody so the loop breathes.
  var M = { bus: function () { return musBus; } };
  var THEMES = {
    // Thunderclaw: slow, heavy war drums, a low horn call in D minor pentatonic
    dino: {
      bpm: 84, root: 73.42, scale: [0, 3, 5, 7, 10], chords: [0, -4, -2, 0],
      mel: [[0, 7, 6], [6, 9, 2], [8, 10, 6], [16, 9, 4], [20, 7, 4], [24, 5, 8], [32, 7, 6], [38, 9, 2], [40, 12, 6], [48, 10, 4], [52, 9, 4], [56, 7, 8]],
      step: function (s, bar, t, ch, d, melOn, T) {
        var b = musBus;
        if (s === 0 || s === 6 || s === 8 || s === 11) { tone(t, 110, 0.05, { to: 38, glide: 0.25, gain: 0.9, r: 0.3, bus: b }); noise(t, 0.03, { ft: 'lowpass', f: 600, gain: 0.25, bus: b }); }
        if (s === 4 || s === 12) { tone(t, 180, 0.05, { to: 95, glide: 0.18, gain: 0.45, r: 0.25, bus: b, wet: 0.4 }); noise(t, 0.05, { f: 400, gain: 0.2, bus: b }); }
        if (s % 2 === 1) noise(t, 0.03, { ft: 'highpass', f: 5000, gain: s % 4 === 3 ? 0.07 : 0.035, bus: b });
        if (s === 0) tone(t, hz(T.root, ch), d * 14, { type: 'sawtooth', lp: 280, gain: 0.32, a: 0.02, r: 0.3, bus: b });
        if (s === 10) tone(t, hz(T.root, ch + 12), d * 4, { type: 'sawtooth', lp: 320, gain: 0.2, r: 0.2, bus: b });
        if (s === 0) [0, 7].forEach(function (i) { tone(t, hz(T.root * 2, ch + i), d * 15, { type: 'triangle', gain: 0.05, a: 0.4, r: 0.6, bus: b }); });
        if (melOn) playMel(T, bar, s, t, d, { type: 'sawtooth', lp: 1100, gain: 0.11, a: 0.04, vib: 3, vibRate: 5, wet: 0.45, oct: 2 });
      }
    },
    // Emberkin: quicker hand drums, fire crackle, a wooden flute in A Phrygian dominant
    ember: {
      bpm: 104, root: 110, scale: [0, 1, 4, 5, 7, 8, 10], chords: [0, 0, 1, -2],
      mel: [[0, 4, 3], [3, 5, 1], [4, 4, 2], [6, 2, 2], [8, 1, 4], [12, 0, 4], [16, 4, 2], [18, 5, 2], [20, 7, 4], [24, 8, 2], [26, 7, 2], [28, 5, 4],
            [32, 4, 3], [35, 5, 1], [36, 7, 2], [38, 8, 2], [40, 7, 4], [44, 5, 2], [46, 4, 2], [48, 2, 4], [52, 1, 4], [56, 0, 8]],
      step: function (s, bar, t, ch, d, melOn, T) {
        var b = musBus;
        if ([0, 3, 7, 10].indexOf(s) >= 0) tone(t, 150, 0.03, { to: 110, glide: 0.1, gain: 0.55, r: 0.15, bus: b });
        if ([2, 6, 11, 14, 15].indexOf(s) >= 0) tone(t, 330, 0.02, { to: 270, glide: 0.06, gain: s === 15 ? 0.15 : 0.25, r: 0.08, bus: b });
        if (s === 4 || s === 12) noise(t, 0.04, { f: 1800, q: 1.5, gain: 0.2, bus: b, wet: 0.2 });
        if (Math.random() < 0.18) noise(t + Math.random() * d, 0.006, { ft: 'highpass', f: 4000, gain: 0.05 + Math.random() * 0.06, bus: b });
        if (s === 0 || s === 6 || s === 8 || s === 14) tone(t, hz(T.root, ch + (s === 6 ? 7 : 0)), d * 2, { type: 'triangle', gain: 0.35, r: 0.25, bus: b });
        if (s === 0) tone(t, hz(T.root, ch + 7), d * 15, { gain: 0.06, a: 0.3, r: 0.5, bus: b });
        if (melOn) { playMel(T, bar, s, t, d, { type: 'triangle', gain: 0.15, a: 0.03, vib: 5, vibRate: 6, wet: 0.4, oct: 2 }); playMel(T, bar, s, t, d, { breath: true, oct: 2 }); }
      }
    },
    // Chrononauts: slow, ticking clock, glassy bells over a soft pad in E Lydian
    chrono: {
      bpm: 72, root: 82.41, scale: [0, 2, 4, 6, 7, 9, 11], chords: [0, 2, -3, -5],
      mel: [[0, 11, 4], [4, 9, 4], [8, 7, 8], [16, 6, 4], [20, 7, 4], [24, 9, 8], [32, 11, 4], [36, 13, 4], [40, 14, 6], [46, 13, 2], [48, 11, 8], [56, 9, 8]],
      step: function (s, bar, t, ch, d, melOn, T) {
        var b = musBus;
        if (s % 4 === 0) noise(t, 0.008, { ft: 'bandpass', f: s % 8 === 0 ? 3200 : 2400, q: 8, gain: 0.35, bus: b, wet: 0.15 });
        if (s === 0) {
          [0, 4, 7, 11].forEach(function (i, k) { tone(t, hz(T.root * 2, ch + i), d * 15, { type: 'sawtooth', lp: 700, gain: 0.03, a: 0.6, r: 0.8, detune: k % 2 ? 7 : -7, bus: b }); });
          tone(t, hz(T.root, ch), d * 15, { gain: 0.3, a: 0.1, r: 0.6, bus: b });
        }
        var arp = [0, 7, 11, 16, 14, 11, 7, 4];
        if (s % 2 === 0) { var f = hz(T.root * 4, ch + arp[(s / 2) % 8]); tone(t, f, 0.02, { gain: 0.08, r: 0.5, wet: 0.5, bus: b }); tone(t, f * 3.5, 0.01, { gain: 0.012, r: 0.2, bus: b }); }
        if (melOn) playMel(T, bar, s, t, d, { bell: true, oct: 3 });
      }
    }
  };
  // Plays the melody note (if any) that starts on this step of the 4-bar phrase. Degrees index into the scale (wrapping octaves).
  function playMel(T, bar, s, t, d, o) {
    var pos = (bar % 4) * 16 + s;
    T.mel.forEach(function (n) {
      if (n[0] !== pos) return;
      var deg = n[1], L = T.scale.length, semi = T.scale[deg % L] + 12 * Math.floor(deg / L);
      var f = hz(T.root * Math.pow(2, o.oct - 1), semi), dur = d * n[2] * 0.9;
      if (o.breath) { noise(t, Math.min(dur, 0.12), { f: f * 2, q: 2, gain: 0.03, a: 0.03, bus: musBus }); return; }
      if (o.bell) { tone(t, f, 0.03, { gain: 0.12, r: Math.min(2, dur + 0.6), wet: 0.6, bus: musBus }); tone(t, f * 2.01, 0.02, { gain: 0.03, r: 0.8, bus: musBus }); return; }
      tone(t, f, dur, { type: o.type, lp: o.lp, gain: o.gain, a: o.a, r: 0.18, vib: o.vib && f * 0.006 * o.vib, vibRate: o.vibRate, wet: o.wet, bus: musBus });
    });
  }
  function startMusic(tribe) {
    wantTribe = tribe;
    if (!ctx || ctx.state !== 'running' || !on.music || !THEMES[tribe]) return;
    if (mus && mus.tribe === tribe) return;
    stopMusic(true);
    var T = THEMES[tribe], d = 60 / T.bpm / 4;
    mus = { tribe: tribe, step: 0, next: ctx.currentTime + 0.15 };
    musBus.gain.cancelScheduledValues(ctx.currentTime);
    musBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    musBus.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 2);
    var m = mus;
    m.timer = setInterval(function () {
      if (mus !== m) return;
      while (m.next < ctx.currentTime + 0.25) {
        var bar = Math.floor(m.step / 16), s = m.step % 16, ch = T.chords[bar % 4], melOn = Math.floor(bar / 4) % 2 === 0;
        T.step(s, bar, m.next, ch, d, melOn, T);
        m.next += d; m.step++;
      }
    }, 40);
  }
  function stopMusic(keepWant) {
    if (!keepWant) wantTribe = null;
    if (!mus) return;
    clearInterval(mus.timer); mus = null;
    if (ctx && on.music) { var n = ctx.currentTime; musBus.gain.cancelScheduledValues(n); musBus.gain.setValueAtTime(musBus.gain.value, n); musBus.gain.linearRampToValueAtTime(0.0001, n + 0.4); }
  }

  /* ---------- public API ---------- */
  A.sfx = function (name, arg) { sfx(name, arg); };
  A.ev = ev;
  A.music = function (tribe) { if (tribe) startMusic(tribe); else stopMusic(); };
  A.isOn = function (k) { return on[k]; };
  A.toggle = function (k) {
    on[k] = !on[k]; save(k, on[k]);
    init();
    if (k === 'sfx' && sfxBus) sfxBus.gain.value = on.sfx ? 0.7 : 0;
    if (k === 'music') {
      if (on.music) { if (wantTribe) startMusic(wantTribe); }
      else { var keep = wantTribe; stopMusic(true); wantTribe = keep; }
    }
    return on[k];
  };
  A._debug = function () { return { ctx: ctx, master: master }; }; // for automated level checks
  window.StonefangAudio = A;
})();
