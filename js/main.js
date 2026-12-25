import { Sim, STEP } from './sim.js';
import { View } from './view.js';
import { audio } from './audio.js';
import { LANGS, nameOf, table, isRTL, detect } from './i18n.js';

const URL_WEB = 'https://techgymjp.github.io/castell/';
const $ = id => document.getElementById(id), q = new URLSearchParams(location.search);
const store = { get(k) { try { return localStorage.getItem('castell.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('castell.' + k, v); } catch { /* 保存できなくても遊べる */ } } };
const touch = matchMedia('(pointer: coarse)').matches || !matchMedia('(hover: hover)').matches; // スマホ・タブレット
const lite = q.has('lite') || touch || (navigator.deviceMemory || 8) <= 2;

// ---- 言語 ----
let T, lang;
function setLang(l, save) {
  lang = LANGS.includes(l) ? l : 'en'; T = table(lang); if (save) store.set('lang', lang);
  document.documentElement.lang = lang; document.documentElement.dir = isRTL(lang) ? 'rtl' : 'ltr'; document.title = T.title;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; });
  $('sound').setAttribute('aria-label', T.sound); $('lang').value = lang; drawControls(); fitTitle();
}
// 長い1語の題名（ドイツ語など）は、画面に収まる大きさまで縮める
function fitTitle() { const h = document.querySelector('h1'); h.style.fontSize = ''; if (h.scrollWidth > innerWidth - 40) h.style.fontSize = parseFloat(getComputedStyle(h).fontSize) * (innerWidth - 56) / h.scrollWidth + 'px'; }
for (const l of LANGS) $('lang').add(new Option(nameOf(l), l));
$('lang').onchange = e => setLang(e.target.value, true);

// ---- 操作の絵（スマホには指、PCにはキーだけを出す） ----
const finger = '<path transform="translate(8 -5) scale(.86)" d="M46 74V44a6 6 0 0 1 12 0v18l13 4c5 2 7 5 6 10l-4 16H50L36 78c-3-5 3-9 6-6z" fill="currentColor"/>';
const key = (x, s) => `<rect x="${50 - x / 2}" y="30" width="${x}" height="42" rx="10" fill="currentColor"/><text x="50" y="60" text-anchor="middle" font-size="24" font-weight="800" fill="#ffb91f">${s}</text>`;
const ICON = {
  up: `<path d="M22 66V30m-9 10 9-11 9 11" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g class="mv">${finger}</g>`,
  down: `<path d="M22 32v36m-9-10 9 11 9-11" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g class="mv">${finger}</g>`,
  tap: `<g stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M52 27V17M37 32l-7-7M67 32l7-7"/></g><g class="mv">${finger}</g>`,
  hold: `<circle cx="52" cy="42" r="19" fill="none" stroke="currentColor" stroke-width="5"/>${finger}`,
};
const KEYICON = { up: key(46, '↑'), down: key(46, '↓'), tap: key(84, 'Space'), hold: key(84, 'Space') };
const icon = k => `<svg viewBox="0 0 100 100">${(touch ? ICON : KEYICON)[k]}</svg>`;
function drawControls() { $('controls').innerHTML = [['up', T.cUp], ['down', T.cDown], ['hold', T.cHold], ['tap', T.cTop]].map(([k, t]) => `<li>${icon(k)}<span></span></li>`).join(''); [T.cUp, T.cDown, T.cHold, T.cTop].forEach((t, i) => { $('controls').children[i].lastChild.textContent = t; }); }

// ---- 画面 ----
let screen = 'loading', mode = 'title';
const show = s => { screen = s; document.body.dataset.screen = s; if (s === 'title') fitTitle(); };
const sim = new Sim(); let view;

let acc = 0, script = [], hintNow = '', idle = 0, talkAt = 0, breathAt = 0, heartAt = 0, bub = null, turn = 0, result = null;
const later = (sec, fn) => script.push({ at: sec, fn });
function begin() {
  audio.unlock(); sim.reset(); view.reset(); acc = 0; script = []; bub = null; idle = 0; talkAt = 1.6; breathAt = heartAt = 0; result = null; press = null; queued = null;
  mode = 'play'; show('play'); audio.crowd(.16); audio.play('drum', .7);
}
function toTitle() { sim.reset(); view.reset(); script = []; bub = null; mode = 'title'; show('title'); audio.crowd(.16); }
$('start').onclick = begin; $('again').onclick = begin; $('home').onclick = toTitle;
$('openHow').onclick = () => show('how'); $('closeHow').onclick = () => show('title');

// ---- 入力：指1本（はじく・押し続ける・押す） ----
let press = null, queued = null;
const act = { up: () => sim.up(), down: () => sim.down(), raise: () => sim.raise() };
function command(k) { idle = 0; if (sim.busy) queued = { k, ttl: .3 }; else act[k](); }
const live = () => mode === 'play' && screen === 'play' && sim.state === 'play';
$('pad').addEventListener('pointerdown', e => { if (press || !live()) return; press = { id: e.pointerId, y: e.clientY, x: e.clientX, t: 0, used: false }; try { $('pad').setPointerCapture(e.pointerId); } catch { /* 古い端末 */ } });
$('pad').addEventListener('pointermove', e => {
  if (!press || e.pointerId !== press.id || press.used) return; const dy = e.clientY - press.y, dx = e.clientX - press.x;
  if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx) * 1.1) { press.used = true; sim.holding = false; if (live()) command(dy < 0 ? 'up' : 'down'); }
});
const lift = e => { if (!press || e.pointerId !== press.id) return; if (!press.used && press.t < .35 && e.type === 'pointerup' && live() && sim.atTop && !sim.raised) command('raise'); press = null; sim.holding = false; };
$('pad').addEventListener('pointerup', lift); $('pad').addEventListener('pointercancel', lift);
addEventListener('contextmenu', e => { if (e.target.id === 'pad') e.preventDefault(); });
let keyHeld = false;
addEventListener('keydown', e => {
  if (!live()) return; const k = e.code;
  if (['ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyS'].includes(k)) e.preventDefault(); if (e.repeat) return;
  if (k === 'ArrowUp' || k === 'KeyW') command('up'); if (k === 'ArrowDown' || k === 'KeyS') command('down');
  if (k === 'Space') { if (sim.atTop && !sim.raised) command('raise'); else keyHeld = true; }
});
addEventListener('keyup', e => { if (e.code === 'Space') { keyHeld = false; sim.holding = false; } });
addEventListener('blur', () => { keyHeld = false; press = null; sim.holding = false; });

// ---- 吹き出し ----
const pickLine = k => { const a = T[k].split('|'); return a[turn % a.length]; };
function say(who, text, cls, dur) { bub = { who, left: dur, x: null }; const b = $('bubble'); b.textContent = text; b.className = cls; }
const _s = {};
function drawBubble(dt) {
  const b = $('bubble'); if (bub) bub.left -= dt; if (!bub || bub.left <= 0 || screen !== 'play') { bub = null; b.hidden = true; return; }
  if (b.hidden) { b.hidden = false; bub.w = 0; } if (!bub.w) { bub.w = b.offsetWidth; bub.h = b.offsetHeight; }
  view.screenOf(bub.who, _s); const m = 8, x = Math.min(innerWidth - bub.w - m, Math.max(m, _s.x * innerWidth - bub.w / 2)), y = Math.min(innerHeight * .8, Math.max(70, _s.y * innerHeight - bub.h - 12));
  bub.x = bub.x === null ? x : bub.x + (x - bub.x) * .3; bub.y = bub.y === undefined ? y : bub.y + (y - bub.y) * .3;
  b.style.transform = `translate(${bub.x.toFixed(1)}px,${bub.y.toFixed(1)}px)`;
}
function talk() {
  const f = sim.tired, lvl = f < .15 ? 1 : f < .27 ? 2 : 3; turn++;
  const tier = Math.max(0, Math.min(3, sim.pos - 1 - (turn % 2))), who = tier * 3 + 1 + (turn >> 1) % 2;
  say(who, pickLine('say' + lvl), ['', 'weary', 'help'][lvl - 1], 2); audio.play(['okay', 'strain', 'panic'][lvl - 1], .5, .88 + (turn % 4) * .1);
  talkAt = sim.time + [5.5, 4.4, 3.2][lvl - 1];
}

// ---- 出来事 ----
function on(e) {
  if (e.type === 'move') { audio.play('grab', .6, 1, .12); audio.play('grab', .45, .85, .5); audio.play(e.dir > 0 ? 'hup' : 'hupDown', .4, 1.05); if (e.sway > .38) { audio.play('gasp', .55); } if (view.sinceRaise > 0 && bub?.who === 'climber') bub = null; }
  if (e.type === 'arrive') audio.play('grab', .4, .7);
  if (e.type === 'needRaise') idle = 9;
  if (e.type === 'raise') {
    bub = null; audio.crowd(.02, .08); talkAt = sim.time + 5.4;
    later(.45, () => { audio.play('cheer', .95); view.world.burst(0, 6.4, .6); });
    later(2.7, () => { audio.crowd(.05); audio.play('breath', .9); breathAt = sim.time + 2.2; say('climber', T.realize, '', 2.4); });
  }
  if (e.type === 'fall') {
    bub = null; navigator.vibrate?.(60); audio.play('gasp', .9); audio.play('whoosh', .7); audio.crowd(.1);
    for (let i = 0; i < 5; i++) audio.play('soft', .55, .85 + i * .09, .85 + i * .16);
    later(1.1, () => view.world.burst(0, 1.6, .8, 2)); later(1.25, () => audio.play('laugh', .8)); later(1.5, () => finish(e.raised ? 'half' : 'fell'));
  }
  if (e.type === 'done') { bub = null; audio.crowd(.16); audio.play('cheer', 1); audio.play('drum', .8, 1, .5); audio.play('drum', .8, 1.06, 2); view.world.burst(.4, 2.4, 1.6, 4); later(1.9, () => finish('done')); }
}
function seconds(s) { try { return new Intl.NumberFormat(lang, { style: 'unit', unit: 'second', unitDisplay: 'short', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(s); } catch { return s.toFixed(1) + ' s'; } }
function finish(kind) {
  result = { kind, n: kind === 'fell' ? Math.max(1, sim.best) : sim.T.levels, t: seconds(sim.time) };
  $('rTitle').textContent = T[kind]; $('rSub').textContent = T[kind + 'Sub']; $('rLevels').textContent = kind === 'fell' ? sim.best : result.n; $('rTime').textContent = result.t; show('result');
}

// ---- シェア ----
const shareText = () => T[{ done: 'shDone', half: 'shHalf', fell: 'shFell' }[result.kind]].replace('{n}', result.n).replace('{t}', result.t) + ' #techgym';
let toastT; const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 1800); };
async function copy(s) {
  try { await navigator.clipboard.writeText(s); } catch { const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  toast(T.copied);
}
$('share').onclick = async () => {
  const text = shareText();
  if (navigator.share) { try { await navigator.share({ text, url: URL_WEB }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  copy(`${text}\n${URL_WEB}`);
};

// ---- 音の入り切り ----
function setMuted(m) { audio.setMuted(m); store.set('muted', m ? 1 : 0); $('sound').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>${m ? '<path d="m16 9 5 6m0-6-5 6"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'}</svg>`; }
$('sound').onclick = () => { audio.unlock(); setMuted(!audio.muted); };
document.addEventListener('visibilitychange', () => { audio.suspend(document.hidden); last = 0; });

// ---- 手引きの絵：文字なしで、次にすることだけを見せる ----
function hint() {
  let h = '';
  if (live() && !sim.busy) {
    if (sim.pos === 0 && !sim.raised) h = sim.time > .9 ? 'up' : '';
    else if (sim.atTop && !sim.raised) h = idle > .7 ? 'tap' : '';
    else if (sim.atTop) h = view.sinceRaise > 3.4 ? 'down' : '';
    else if (idle > 7) h = sim.raised ? 'down' : 'up';
  }
  if (h !== hintNow) { hintNow = h; const e = $('hint'); if (h) { e.innerHTML = icon(h); e.className = 'on ' + h; } else e.classList.remove('on'); }
}

// ---- 毎フレーム ----
let last = 0, slow = 0, frames = 0, skip = false;
function frame(now) {
  requestAnimationFrame(frame);
  if (screen === 'loading') return;
  if (lite && mode === 'title' && (skip = !skip)) return; // 題名画面は半分のコマ数で十分
  const raw = last ? (now - last) / 1000 : STEP, dt = Math.min(.1, raw); last = now;
  if (mode === 'play') {
    // 重い端末では自動で画素数を下げる
    if (raw < .5) { frames++; slow += raw; if (frames >= 45) { if (slow / frames > .023) view.lower(); frames = slow = 0; } }
    if (press && !press.used) { press.t += dt; if (press.t > .16 && live() && !(sim.atTop && !sim.raised)) sim.holding = true; }
    if (keyHeld && live()) sim.holding = true;
    if (queued) { queued.ttl -= dt; if (!sim.busy) { const k = queued.k; queued = null; act[k](); } else if (queued.ttl <= 0) queued = null; }
    acc += dt; while (acc >= STEP) { sim.step(); acc -= STEP; }
    for (const e of sim.events.splice(0)) on(e);
    for (const s of script) s.at -= dt; const due = script.filter(s => s.at <= 0); script = script.filter(s => s.at > 0); due.forEach(s => s.fn());
    if (sim.state === 'play') {
      idle += dt; if (sim.time > talkAt) talk();
      if (sim.time > breathAt && (sim.raised ? view.sinceRaise > 3 : sim.pos > 0)) { audio.play('breath', sim.raised ? .55 + sim.sway * .5 : .25, 1 + sim.sway * .35); breathAt = sim.time + 2.8 - sim.sway * 1.3; }
      if (sim.sway > .5 && sim.time > heartAt) { audio.play('heart', .9); heartAt = sim.time + .95 - sim.sway * .4; }
    }
  } else { sim.time += dt; sim.phase += dt * 2.2; sim.sway = .1; }
  view.update(dt, sim, mode); hint(); drawBubble(dt);
}

// ---- はじまり：音と絵の準備がすべて終わってから開始ボタンを出す ----
(async () => {
  setLang(q.get('lang') || store.get('lang') || detect(navigator.languages || [navigator.language])); setMuted(store.get('muted') === '1');
  const t0 = performance.now(); let resizeT;
  try { view = new View($('view'), lite); } catch (e) { console.error(e); $('loading').lastElementChild.textContent = 'WebGL2 is not available.'; return; }
  addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { view.resize(); fitTitle(); }, 80); });
  view.update(STEP, sim, 'title'); // 最初の1枚を先に描き、開始直後の引っかかりを防ぐ
  await audio.loadAll(p => { $('bar').style.transform = `scaleX(${p})`; });
  await new Promise(r => setTimeout(r, Math.max(0, 1400 - (performance.now() - t0)))); // 「まねをしないで」を読む時間
  show('title'); requestAnimationFrame(frame);
  if (q.has('debug')) window.castell = { sim, view, audio, begin, shareText };
})();
