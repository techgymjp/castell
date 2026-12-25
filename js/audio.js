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

const SOUNDS = {
  murmur: [7, (o, d) => {
    hiss(o, d, { len: 7, hz: 500, q: .5, vol: .1, attack: .01 });
    for (let i = 0; i < 70; i++) { const f = 100 + rnd() * 140; voice(o, d, { t: rnd() * 6.4, len: .16 + rnd() * .35, f: [f, f * (.85 + rnd() * .3)], vowel: 'aoeu'[i % 4], vol: .03 + rnd() * .05 }); }
  }],
  cheer: [4.2, (o, d) => {
    hiss(o, d, { len: 4, hz: 1300, to: 900, q: .5, vol: .42, attack: .35 });
    for (let i = 0; i < 26; i++) { const f = 150 + rnd() * 230, t = rnd() * .5; voice(o, d, { t, len: 1.4 + rnd() * 2, f: [f * .8, f * 1.25, f * 1.1, f * .85], vowel: i % 3 ? 'a' : 'e', vol: .1, attack: .2 }); }
    for (let i = 0; i < 110; i++) hiss(o, d, { t: .3 + rnd() * 3.4, len: .035, hz: 1500 + rnd() * 1200, q: 1.5, vol: .22 * (1 - i / 220), attack: .002 });
  }],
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
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, names = Object.keys(SOUNDS); let n = 0;
    for (const k of names) {
      try {
        const [len, make] = SOUNDS[k], o = new Off(1, Math.ceil(len * RATE), RATE); make(o, o.destination);
        const b = this.buf[k] = await o.startRendering(), d = b.getChannelData(0);
        if (k === 'murmur') { const x = RATE * .5 | 0, L = d.length; for (let i = 0; i < x; i++) { const t = i / x; d[i] = d[i] * t + d[L - x + i] * (1 - t); } this.loopEnd = (L - x) / RATE; }
        let peak = 0; for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i])); if (peak) for (let i = 0; i < d.length; i++) d[i] *= .85 / peak;
      } catch (e) { console.warn('sound', k, e); }
      onProgress(++n / names.length);
      await new Promise(r => setTimeout(r));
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
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch { /* 音が出せなくても遊べる */ }
  },
  loop(k, vol) {
    if (!this.buf[k]) return; const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buf[k]; s.loop = true; s.loopEnd = this.loopEnd; g.gain.value = vol; s.connect(g).connect(this.master); s.start(); this.loops[k] = g;
  },
  crowd(v, time = .4) { const g = this.loops.murmur; if (g) g.gain.setTargetAtTime(v, this.ctx.currentTime, time); },
  play(k, vol = 1, rate = 1, delay = 0) {
    if (!this.ctx || !this.buf[k] || this.muted) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buf[k]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(this.master); s.start(this.ctx.currentTime + delay); return g;
  },
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.setTargetAtTime(m ? 0 : .8, this.ctx.currentTime, .02); },
  suspend(s) { if (this.ctx) (s ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); },
};
