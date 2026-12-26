// 音はすべてその場で合成する（音声ファイルなし）。loadAll() が終わるまで開始ボタンは出さない。
const RATE = 32000;
const VOWEL = { a: [800, 1250, 2600], o: [470, 850, 2500], e: [500, 1750, 2500], u: [340, 760, 2300] };
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(777);

let noiseBuf;
function noise(o) {
  if (!noiseBuf) { noiseBuf = o.createBuffer(1, RATE * 3, RATE); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const n = o.createBufferSource(); n.buffer = noiseBuf; n.loop = true; n.start(0, rnd() * 2); return n;
}
const env = (p, pts) => pts.forEach(([t, v], i) => i ? p.linearRampToValueAtTime(v, t) : p.setValueAtTime(v, t));

// 人の声：のこぎり波を母音の響きに通す
function voice(o, out, { t = 0, len = .4, f = [150, 130], vowel = 'a', vol = .5, breath = .08, attack = .04 }) {
  const g = o.createGain(), end = t + len; g.connect(out);
  env(g.gain, [[t, 0], [t + attack, vol], [t + len * .55, vol * .8], [end, 0]]);
  const s = o.createOscillator(); s.type = 'sawtooth'; f.forEach((v, i) => i ? s.frequency.linearRampToValueAtTime(v, t + len * i / (f.length - 1)) : s.frequency.setValueAtTime(v, t));
  const n = noise(o), ng = o.createGain(); ng.gain.value = breath; n.connect(ng);
  VOWEL[vowel].forEach((hz, i) => { const b = o.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = hz * (1 + (rnd() - .5) * .08); b.Q.value = [6, 8, 9][i]; const a = o.createGain(); a.gain.value = [1.5, 1, .35][i]; s.connect(b); ng.connect(b); b.connect(a).connect(g); });
  s.start(t); s.stop(end + .02);
}
function hiss(o, out, { t = 0, len = .3, hz = 1000, to = hz, q = .8, vol = .3, attack = .02, type = 'bandpass' }) {
  const n = noise(o), b = o.createBiquadFilter(), g = o.createGain(); b.type = type; b.Q.value = q;
  b.frequency.setValueAtTime(hz, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
  env(g.gain, [[t, 0], [t + attack, vol], [t + len, 0]]); n.connect(b).connect(g).connect(out);
}
function thump(o, out, { t = 0, hz = 120, to = 45, len = .3, vol = .8 }) {
  const s = o.createOscillator(), g = o.createGain(); s.frequency.setValueAtTime(hz, t); s.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(g).connect(out); s.start(t); s.stop(t + len);
}

function whistle(o, out, t, hz) { const s = o.createOscillator(), g = o.createGain(); env(s.frequency, [[t, hz], [t + .18, hz * 1.45], [t + .5, hz * 1.1]]); env(g.gain, [[t, 0], [t + .05, .055], [t + .4, .05], [t + .52, 0]]); s.connect(g).connect(out); s.start(t); s.stop(t + .55); }

// ---- 祭りの曲：この遊びのために書いた8分の6拍子、16小節。楽器ごとに分けて作り、登るほど重ねる ----
const BEAT = .158, BAR = BEAT * 6, SONG = BAR * 16; // 8分音符1つの長さ
const TUNE = 'd4 2 g4 1 b4 2 a4 1 g4 2 b4 1 d5 3 e5 1 d5 1 b4 1 c5 2 a4 1 b4 2 g4 1 a4 3 ' + 'd4 2 g4 1 b4 2 a4 1 g4 2 b4 1 d5 3 e5 1 d5 1 c5 1 b4 1 a4 1 f4 1 g4 5 - 1 '
  + 'd5 2 d5 1 e5 2 d5 1 c5 2 a4 1 c5 3 b4 2 b4 1 d5 2 b4 1 a4 2 b4 1 a4 3 ' + 'd5 2 e5 1 g5 2 e5 1 d5 1 c5 1 b4 1 c5 2 e5 1 d5 1 c5 1 b4 1 a4 1 b4 1 f4 1 g4 5 - 1';
const CHORDS = [...'GGCDGGDGGAGDGCDG'], STEPS = 'cdefgab', SEMI = [0, 2, 4, 6, 7, 9, 11]; // ファはいつも半音上げる
const hzOf = n => 261.63 * 2 ** ((SEMI[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7)) / 12); // n: ド4からの音階の段数
const NOTES = (() => { const w = TUNE.trim().split(/\s+/), r = []; let t = 0; for (let i = 0; i < w.length; i += 2) { const len = +w[i + 1]; if (w[i] !== '-') r.push({ t, len, n: STEPS.indexOf(w[i][0]) + 7 * (w[i][1] - 4) }); t += len; } return r; })();
// 木管（シャルマイのような、明るく鼻にかかった音）
function pipe(o, out, t, len, hz, vol) {
  const g = o.createGain(), v = o.createOscillator(), vg = o.createGain(); env(g.gain, [[t, 0], [t + .022, vol], [t + len * .7, vol * .78], [t + len, 0]]); v.frequency.value = 5.6; vg.gain.value = hz * .006; v.connect(vg);
  for (const [f, q, a] of [[1150, 2.2, 1], [2600, 3, .5], [600, 1, .35]]) { const b = o.createBiquadFilter(), x = o.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; x.gain.value = a; g.connect(b).connect(x).connect(out); }
  for (const c of [-5, 5]) { const s = o.createOscillator(); s.type = 'sawtooth'; s.detune.value = c; s.frequency.setValueAtTime(hz * .955, t); s.frequency.exponentialRampToValueAtTime(hz, t + .04); vg.connect(s.frequency); s.connect(g); s.start(t); s.stop(t + len + .02); } v.start(t); v.stop(t + len);
}
function flute(o, out, t, len, hz, vol) {
  const g = o.createGain(); env(g.gain, [[t, 0], [t + .03, vol], [t + len * .7, vol * .8], [t + len, 0]]); g.connect(out);
  for (const [m, a] of [[1, 1], [2, .22], [3, .08]]) { const s = o.createOscillator(), x = o.createGain(); s.frequency.value = hz * m; x.gain.value = a; s.connect(x).connect(g); s.start(t); s.stop(t + len + .02); } hiss(o, out, { t, len: Math.min(.09, len), hz: hz * 2, q: 2, vol: vol * .25, attack: .008 });
}
const root = c => ({ G: -3, C: 0, D: 1, A: -2 }[c]);
const MUSIC = {
  mDrum: (o, d) => { for (let b = 0; b < 16; b++) for (const [k, v] of b % 4 === 3 ? [[0, 1], [2, .4], [3, .8], [4, .5], [4.5, .4], [5, .65], [5.5, .5]] : [[0, 1], [2, .4], [3, .75], [5, .42]]) { const t = b * BAR + k * BEAT; thump(o, d, { t, hz: 165, to: 78, len: .26, vol: v * .75 }); hiss(o, d, { t, len: .06, hz: 1700, q: .8, vol: v * .2, attack: .002 }); } },
  mBass: (o, d) => CHORDS.forEach((c, b) => { for (const [k, n, l] of [[0, 0, 2.6], [3, 4, 1.8], [5, 0, .9]]) { const s = o.createOscillator(), f = o.createBiquadFilter(), g = o.createGain(), t = b * BAR + k * BEAT, len = l * BEAT; s.type = 'triangle'; s.frequency.value = hzOf(root(c) + n - 7); f.type = 'lowpass'; f.frequency.value = 700; env(g.gain, [[t, 0], [t + .012, .6], [t + len, 0]]); s.connect(f).connect(g).connect(d); s.start(t); s.stop(t + len); } }),
  mLead: (o, d) => NOTES.forEach(x => pipe(o, d, x.t * BEAT, x.len * BEAT * .94, hzOf(x.n), .5)),
  mHarm: (o, d) => NOTES.forEach(x => pipe(o, d, x.t * BEAT + .008, x.len * BEAT * .92, hzOf(x.n - 2), .4)),
  mFlute: (o, d) => CHORDS.forEach((c, b) => { const r = root(c) + 14; (b % 2 ? [4, 2, 0, 2, 4, 7] : [0, 2, 4, 7, 4, 2]).forEach((n, i) => flute(o, d, (b * 6 + i) * BEAT, BEAT * .85, hzOf(r + n), i % 3 ? .3 : .42)); }),
};

const SOUNDS = {
  murmur: [7, (o, d) => {
    hiss(o, d, { len: 7, hz: 500, q: .5, vol: .1, attack: .01 });
    for (let i = 0; i < 70; i++) { const f = 100 + rnd() * 140; voice(o, d, { t: rnd() * 6.4, len: .16 + rnd() * .35, f: [f, f * (.85 + rnd() * .3)], vowel: 'aoeu'[i % 4], vol: .03 + rnd() * .05 }); }
  }],
  // 頂上と完成の大歓声：声の波が2回来て、指笛と拍手がまじる
  cheer: [7, (o, d) => {
    hiss(o, d, { len: 6.8, hz: 1250, to: 800, q: .45, vol: .5, attack: .3 }); hiss(o, d, { t: 1.4, len: 4.6, hz: 2300, to: 1300, q: .6, vol: .2, attack: .8 });
    for (let i = 0; i < 46; i++) { const f = 135 + rnd() * 270, t = i < 28 ? rnd() * .5 : 1.3 + rnd() * 1.8; voice(o, d, { t, len: 1.5 + rnd() * 2.2, f: [f * .8, f * 1.28, f * 1.12, f * .82], vowel: 'aaeo'[i % 4], vol: .1, attack: .16 }); }
    for (let i = 0; i < 5; i++) whistle(o, d, .5 + i * .85 + rnd() * .4, 1500 + rnd() * 700);
    for (let i = 0; i < 230; i++) hiss(o, d, { t: .3 + rnd() * 6, len: .035, hz: 1300 + rnd() * 1500, q: 1.4, vol: .24 * (1 - i / 460), attack: .002 });
  }],
  // 1段ごとの短い歓声
  yay: [1.7, (o, d) => {
    hiss(o, d, { len: 1.5, hz: 1300, to: 800, q: .5, vol: .3, attack: .15 });
    for (let i = 0; i < 20; i++) { const f = 150 + rnd() * 220; voice(o, d, { t: rnd() * .16, len: .6 + rnd() * .7, f: [f * .85, f * 1.25, f * .95], vowel: i % 3 ? 'e' : 'a', vol: .12, attack: .06 }); }
    for (let i = 0; i < 26; i++) hiss(o, d, { t: .2 + rnd() * 1.2, len: .035, hz: 1500 + rnd() * 1200, q: 1.4, vol: .2, attack: .002 });
  }],
  cue: [1.2, (o, d) => { for (const t of [0, .5]) { voice(o, d, { t, len: .3, f: [190, 250 + t * 80], vowel: 'a', vol: .4, breath: .7, attack: .12 }); hiss(o, d, { t, len: .3, hz: 900, to: 1900, vol: .2, attack: .15 }); } }],
  sneeze: [.8, (o, d) => { voice(o, d, { len: .16, f: [280, 330], vowel: 'a', vol: .6, attack: .02 }); hiss(o, d, { t: .13, len: .3, hz: 3800, to: 1500, q: .5, vol: .9, attack: .006 }); voice(o, d, { t: .22, len: .32, f: [300, 170], vowel: 'o', vol: .6, attack: .02 }); }],
  crack: [1, (o, d) => { thump(o, d, { hz: 320, to: 120, len: .12, vol: .8 }); hiss(o, d, { len: .1, hz: 3200, to: 1500, q: .6, vol: .9, attack: .002 }); for (let i = 0; i < 16; i++) { const t = .04 + rnd() * .5; hiss(o, d, { t, len: .05, hz: 1900 + rnd() * 2600, q: 9, vol: .7 * (1 - t), attack: .002 }); } }],
  water: [1.5, (o, d) => { hiss(o, d, { len: .75, hz: 700, to: 2300, q: .6, vol: .25, attack: .45 }); hiss(o, d, { t: .72, len: .6, hz: 2600, to: 600, q: .4, vol: .85, attack: .015 }); for (let i = 0; i < 14; i++) { const t = .85 + rnd() * .5, s = o.createOscillator(), g = o.createGain(), f = 500 + rnd() * 900; s.frequency.setValueAtTime(f, t); s.frequency.linearRampToValueAtTime(f * 1.7, t + .06); env(g.gain, [[t, 0], [t + .01, .12], [t + .07, 0]]); s.connect(g).connect(d); s.start(t); s.stop(t + .08); } }],
  gasp: [1.1, (o, d) => { for (let i = 0; i < 12; i++) { const f = 170 + rnd() * 130; voice(o, d, { t: rnd() * .12, len: .55 + rnd() * .3, f: [f, f * 1.3, f * 1.05], vowel: 'o', vol: .12, breath: .3, attack: .1 }); } }],
  hup: [.35, (o, d) => { voice(o, d, { len: .24, f: [150, 205, 170], vowel: 'a', vol: .55, breath: .2, attack: .02 }); }],
  hupDown: [.4, (o, d) => { voice(o, d, { len: .3, f: [180, 140, 118], vowel: 'o', vol: .55, breath: .25, attack: .03 }); }],
  okay: [.75, (o, d) => { voice(o, d, { len: .2, f: [135, 160], vowel: 'e', vol: .5 }); voice(o, d, { t: .22, len: .4, f: [175, 190, 140], vowel: 'a', vol: .55 }); }],
  strain: [1, (o, d) => { voice(o, d, { len: .9, f: [118, 128, 124, 108], vowel: 'u', vol: .6, breath: .35, attack: .1 }); voice(o, d, { t: .03, len: .85, f: [121, 126, 129, 106], vowel: 'e', vol: .3, breath: .3, attack: .1 }); }],
  panic: [.95, (o, d) => { for (const [t, f] of [[0, 230], [.24, 255], [.48, 285]]) voice(o, d, { t, len: t > .4 ? .4 : .2, f: [f, f * 1.18, f * .9], vowel: t ? 'a' : 'e', vol: .5, breath: .3 }); }],
  breath: [1.5, (o, d) => { hiss(o, d, { len: .55, hz: 900, to: 1900, q: 1.2, vol: .3, attack: .25 }); hiss(o, d, { t: .7, len: .7, hz: 1300, to: 500, q: 1, vol: .34, attack: .12 }); }],
  grab: [.2, (o, d) => { hiss(o, d, { len: .11, hz: 1400, to: 400, q: .7, vol: .5, attack: .004 }); thump(o, d, { hz: 170, to: 80, len: .12, vol: .5 }); }],
  heart: [.5, (o, d) => { thump(o, d, { hz: 72, to: 40, len: .16, vol: .95 }); thump(o, d, { t: .2, hz: 64, to: 38, len: .2, vol: .7 }); }],
  whoosh: [1.1, (o, d) => hiss(o, d, { len: 1, hz: 350, to: 1400, q: .7, vol: .4, attack: .4 })],
  soft: [.6, (o, d) => { thump(o, d, { hz: 130, to: 42, len: .32, vol: .8 }); hiss(o, d, { len: .5, hz: 700, to: 180, q: .5, vol: .4, attack: .01 }); }],
  laugh: [2, (o, d) => { for (let p = 0; p < 6; p++) { const f = 130 + rnd() * 160, t0 = rnd() * .5; for (let k = 0; k < 6; k++) voice(o, d, { t: t0 + k * .18, len: .13, f: [f * (1.25 - k * .06), f * (1.05 - k * .05)], vowel: p % 2 ? 'a' : 'e', vol: .22, breath: .2, attack: .015 }); } }],
  drum: [1.5, (o, d) => { for (const [t, v] of [[0, 1], [.3, .5], [.45, .6], [.6, 1], [.9, .6]]) { thump(o, d, { t, hz: 210, to: 95, len: .24, vol: v * .7 }); hiss(o, d, { t, len: .07, hz: 1900, q: .8, vol: v * .3, attack: .002 }); } }],
};

export const audio = {
  ctx: null, buf: {}, muted: false, loops: {},
  async loadAll(onProgress) {
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, names = Object.keys(SOUNDS), parts = Object.keys(MUSIC), total = names.length + parts.length; let n = 0;
    for (const k of names) {
      try {
        const [len, make] = SOUNDS[k], o = new Off(1, Math.ceil(len * RATE), RATE); make(o, o.destination);
        const b = this.buf[k] = await o.startRendering(), d = b.getChannelData(0);
        if (k === 'murmur') { const x = RATE * .5 | 0, L = d.length; for (let i = 0; i < x; i++) { const t = i / x; d[i] = d[i] * t + d[L - x + i] * (1 - t); } this.loopEnd = (L - x) / RATE; }
        let peak = 0; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i])); if (peak) for (let i = 0; i < d.length; i++) d[i] *= .85 / peak;
      } catch (e) { console.warn('sound', k, e); }
      onProgress(++n / total);
      await new Promise(r => setTimeout(r));
    }
    for (const k of parts) {
      try { // 最後の余韻を頭に重ねて、つなぎ目をなくす
        const L = Math.round(SONG * RATE), o = new Off(1, L + RATE * .4, RATE); MUSIC[k](o, o.destination); const r = (await o.startRendering()).getChannelData(0), b = o.createBuffer(1, L, RATE), d = b.getChannelData(0); let peak = .001;
        for (let i = 0; i < L; i++) { d[i] = r[i] + (i < r.length - L ? r[L + i] : 0); peak = Math.max(peak, Math.abs(d[i])); } for (let i = 0; i < L; i++) d[i] *= .8 / peak; this.buf[k] = b;
      } catch (e) { console.warn('music', k, e); }
      onProgress(++n / total); await new Promise(r => setTimeout(r));
    }
    noiseBuf = null;
  },
  // 最初のタップの中で呼ぶ（スマホは操作がないと音を出せない）
  unlock() {
    try {
      if (!this.ctx) {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : .8; this.master.connect(this.ctx.destination);
        this.loop('murmur', .16);
        const at = this.ctx.currentTime + .08; for (const k of Object.keys(MUSIC)) this.loop(k, 0, at);
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch { /* 音が出せなくても遊べる */ }
  },
  loop(k, vol, at = 0) {
    if (!this.buf[k]) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buf[k]; s.loop = true; if (k === 'murmur') s.loopEnd = this.loopEnd; g.gain.value = vol; s.connect(g).connect(this.master); s.start(at); this.loops[k] = g;
  },
  crowd(v, time = .4) { const g = this.loops.murmur; if (g) g.gain.setTargetAtTime(v, this.ctx.currentTime, time); },
  // 曲：level 0〜5で楽器が増える。0なら無音。loud は全体の大きさ
  music(level, loud = 1, time = .5) {
    const mix = [['mDrum', .30], ['mBass', .30], ['mLead', .17], ['mHarm', .11], ['mFlute', .10]];
    mix.forEach(([k, v], i) => { const g = this.loops[k]; if (g) g.gain.setTargetAtTime(v * loud * Math.min(1, Math.max(0, level - i)), this.ctx.currentTime, time); });
  },
  play(k, vol = 1, rate = 1, delay = 0) {
    if (!this.ctx || !this.buf[k] || this.muted) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buf[k]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(this.master); s.start(this.ctx.currentTime + delay); return g;
  },
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.setTargetAtTime(m ? 0 : .8, this.ctx.currentTime, .02); },
  suspend(s) { if (this.ctx) (s ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); },
};
