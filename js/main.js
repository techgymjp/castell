import { Sim, STEP } from './sim.js';
import { TOWERS, dailyTower, endlessTower, MATES, MATE_MAX } from './towers.js';
import { View } from './view.js';
import { loadPeople } from './people.js';
import { loadWorld } from './world.js';
import { audio } from './audio.js';
import { ads } from './ads.js';
import { TUNING } from './tuning.js';
import { LANGS, nameOf, table, isRTL, detect } from './i18n.js';

const URL_WEB = 'https://techgymjp.github.io/castell/';
const $ = id => document.getElementById(id), q = new URLSearchParams(location.search);
const store = { get(k) { try { return localStorage.getItem('castell.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('castell.' + k, v); } catch { /* 保存できなくても遊べる */ } } };
const touch = matchMedia('(pointer: coarse)').matches || !matchMedia('(hover: hover)').matches; // スマホ・タブレット
const lite = q.has('lite') || touch || (navigator.deviceMemory || 8) <= 2;

// ---- アプリ（Android）の時だけ使える機能。Web 版では null ----
const plugin = name => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.[name] ?? null : null;
const APP = !!plugin('App');

// ---- 言語 ----
let T, lang;
function setLang(l, save) {
  lang = LANGS.includes(l) ? l : 'en'; T = table(lang); if (save) store.set('lang', lang);
  document.documentElement.lang = lang; document.documentElement.dir = isRTL(lang) ? 'rtl' : 'ltr'; document.title = T.title;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; });
  $('sound').setAttribute('aria-label', T.sound); $('stop').setAttribute('aria-label', T.pause); $('privacy').href = `https://techgym.jp/privacy-policy${lang === 'ja' ? '' : '-en'}/`; $('lang').value = lang; drawControls(); fitTitle();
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
  side: `<path d="M30 22 18 31l12 9M70 22l12 9-12 9M20 31h60" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g class="mv"><g transform="translate(10 20) scale(.8)">${finger}</g></g>`,
  tap: `<g stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M52 27V17M37 32l-7-7M67 32l7-7"/></g><g class="mv">${finger}</g>`,
  hold: `<circle cx="52" cy="42" r="19" fill="none" stroke="currentColor" stroke-width="5"/>${finger}`,
};
const KEYICON = { up: key(46, '↑'), down: key(46, '↓'), side: key(84, '← →'), tap: key(84, 'Space'), hold: key(84, 'Space') };
const icon = k => `<svg viewBox="0 0 100 100">${(touch ? ICON : KEYICON)[k]}</svg>`;
function drawControls() { $('controls').innerHTML = [['up', T.cUp], ['down', T.cDown], ['side', T.cSide], ['hold', T.cHold], ['tap', T.cTop]].map(([k, t]) => `<li>${icon(k)}<span></span></li>`).join(''); [T.cUp, T.cDown, T.cSide, T.cHold, T.cTop].forEach((t, i) => { $('controls').children[i].lastChild.textContent = t; }); }

// ---- 画面 ----
let screen = 'loading', mode = 'title';
const show = s => { screen = s; document.body.dataset.screen = s; if (s === 'title') fitTitle(); if (s === 'how') $('adSet').hidden = !ads.privacyNeeded; ads.banner(['title', 'how', 'pause', 'result'].includes(s)); quiet(); };
// 裏に回った時・一時停止・広告の間は、音を止める
const quiet = () => audio.suspend(document.hidden || screen === 'pause' || ads.showing);
// 全画面広告をはさんでから次へ進む（Web 版と、広告が用意できていない時は、すぐ進む）
let waiting = false;
async function via(fn) { if (waiting) return; if (ads.available) { waiting = true; try { await ads.interstitial(); } finally { waiting = false; } } fn(); }
let open = Math.min(TOWERS.length - 1, Math.max(0, +store.get('open') || 0)), cur = open; // open: 遊べる塔の番号の上限
const sim = new Sim(TOWERS[cur]); let view, sided = store.get('sided') === '1';
let daily = null; // 今日の塔に挑んでいる間は、その日付
const today = () => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(), key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }; };
const dailyResult = () => { try { const r = JSON.parse(store.get('daily')); return r?.key === today().key && ['done', 'half', 'fell'].includes(r.kind) && Number.isFinite(r.n) && Number.isFinite(r.time) ? r : null; } catch { return null; } };
function drawDaily() { const r = dailyResult(); $('dailyMark').textContent = r ? { done: '★', half: '☆', fell: '✓' }[r.kind] : ''; }
// 登り始めた時から、そこまでの結果を残す。途中で読み込み直しても、やめても、その日の1回に数える
function saveDaily(kind = sim.raised ? 'half' : 'fell') { if (daily) store.set('daily', JSON.stringify({ kind, n: kind === 'fell' ? sim.best : sim.levels, time: sim.time, redo: redos, key: daily.key })); }
function openDaily() { const t = today(), r = dailyResult(); daily = t; if (r) { audio.unlock(); view.photo = photoOf === t.key ? dailyPhoto : null; showResult(r); return; } via(() => { sim.setTower(dailyTower(t.y, t.m, t.d)); begin(); }); }
// ---- 仲間集め ----
let mates = store.get('mates') === null ? open : Math.min(MATE_MAX, Math.max(0, +store.get('mates') || 0)); // はじめての時は、これまでに完成させた塔の分
const MATE_NAME = { base: 'mBase', fish: 'mFish', baker: 'mBaker', twins: 'mTwins' };
const bust = (x, c, hat, k = 1) => `<g transform="translate(${x} 0) scale(${k})"><path d="M6 44c0-11 7-15 16-15s16 4 16 15z" fill="${c}"/><circle cx="22" cy="19" r="9" fill="#d79a72"/>${hat}<circle cx="19" cy="20" r="1.2" fill="#43222f"/><circle cx="25" cy="20" r="1.2" fill="#43222f"/><path d="M19 24q3 2.4 6 0" stroke="#43222f" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>`;
const hair = c => `<path d="M12.5 18c0-7 4-10 9.5-10s9.5 3 9.5 10c-4-4-15-4-19 0z" fill="${c}"/>`;
const FACE = { base: bust(0, '#a5683a', hair('#2c1e1a') + '<path d="M9 40V27q-4-6-1-12M35 40V27q4-6 1-12" stroke="#d79a72" stroke-width="5" fill="none" stroke-linecap="round"/>'), fish: bust(0, '#2f4a68', '<path d="M12 17c0-7 4-10 10-10s10 3 10 10z" fill="#24384f"/>') + '<path d="M9 36h26M8 40h28" stroke="#f1ece0" stroke-width="1.8"/>', baker: bust(0, '#f8f4ea', '<path d="M13 15c-5-3-2-10 3-8 2-5 10-5 12 0 5-2 8 5 3 8z" fill="#fff" stroke="#c9a37c"/>'), twins: bust(-4, '#c43d38', hair('#6b3420'), .85) + bust(11, '#c43d38', hair('#6b3420'), .85) };
const face = (k, on = true) => `<svg viewBox="0 0 44 44" class="${on ? '' : 'no'}">${FACE[k]}</svg>`;
function drawMates() { $('mateNum').textContent = `${mates}/${MATE_MAX}`; $('mateList').innerHTML = MATES.map((k, i) => `<li><span></span><div>${[0, 1, 2, 3].map(r => face(k, r * 4 + i < mates)).join('')}</div></li>`).join(''); MATES.forEach((k, i) => { $('mateList').children[i].firstChild.textContent = T[MATE_NAME[k]]; }); }
$('openMates').onclick = () => { drawMates(); show('mates'); }; $('closeMates').onclick = () => show('title');

// ---- どこまでも ----
let best = Math.max(0, +store.get('best') || 0), wasBest = 0;
$('endless').onclick = () => via(() => { daily = null; sim.setTower(endlessTower(mates)); begin(); });
function count(n, pop) { const e = $('count'); if (!sim.tower.endless) { e.textContent = ''; return; } e.textContent = n; e.classList.toggle('new', n > wasBest && wasBest > 0); e.classList.remove('pop'); if (pop) { void e.offsetWidth; e.classList.add('pop'); } }
let dailyPhoto = null, photoOf = '';
function choose(n) { daily = null; cur = n; sim.setTower(TOWERS[n]); view?.reset(sim); drawTowers(); }
function drawTowers() { const e = $('towers'); e.replaceChildren(); if (open) for (let i = 0; i <= open; i++) { const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.className = i === cur ? 'on' : ''; b.setAttribute('aria-pressed', i === cur); b.onclick = () => choose(i); e.append(b); } }

let acc = 0, script = [], hintNow = '', idle = 0, talkAt = 0, breathAt = 0, heartAt = 0, bub = null, turn = 0, result = null, peakPos = 0, roar = null;
const later = (sec, fn) => script.push({ at: sec, fn });
function begin() {
  audio.unlock(); sim.reset(); view.reset(sim); acc = 0; frames = slow = 0; script = []; bub = null; idle = 0; talkAt = 1.6; breathAt = heartAt = 0; result = null; press = null; queued = null; peakPos = 0; roar = null;
  redos = 0; wasBest = best; count(0); mode = 'play'; show('play'); audio.crowd(.16); audio.music(1); audio.play('drum', .7);
}
function toTitle() { if (daily || sim.tower.endless) { daily = null; sim.setTower(TOWERS[cur]); } sim.reset(); view.reset(sim); drawDaily(); drawTowers(); audio.music(5, .55); script = []; bub = null; mode = 'title'; show('title'); audio.crowd(.16); }
$('start').onclick = () => via(begin); $('daily').onclick = openDaily; $('again').onclick = () => via(begin); $('next').onclick = () => via(() => { choose(cur + 1); begin(); }); $('home').onclick = $('quit').onclick = () => via(toTitle);
$('openHow').onclick = () => show('how'); $('closeHow').onclick = () => via(() => show('title'));

// ---- ひと休み ----
function pause() { if (mode !== 'play' || screen !== 'play') return; press = queued = null; keyHeld = sim.holding = false; show('pause'); }
function resume() { if (screen !== 'pause') return; last = 0; show('play'); }
$('stop').onclick = pause; $('resume').onclick = () => via(resume);
addEventListener('keydown', e => { if (e.code !== 'Escape' && e.code !== 'KeyP' || e.repeat) return; if (screen === 'pause') via(resume); else pause(); });

// ---- 組み直し（アプリだけ）：広告を最後まで見ると、崩れる直前に戻れる ----
const OFFER = 9; let redos = 0, offer = null; // offer: 案内を出している間の { left: 残り秒, done: 断った時にすること }
function fallen(kind) { const done = () => finish(kind); if (!ads.canReward || redos >= TUNING.redoMax || sim.best < 1) return done(); offer = { left: OFFER, done }; show('offer'); }
function decline() { const o = offer; if (!o) return; offer = null; o.done(); }
$('giveUp').onclick = decline;
$('watch').onclick = async () => {
  const o = offer; if (!o) return; offer = null; if (!await ads.rewarded()) return o.done();
  redos++; sim.redo(); view.redo(sim); script = []; bub = null; roar = null; acc = 0; idle = 0; last = 0; talkAt = sim.time + 1; breathAt = heartAt = sim.time + 1; sim.events.length = 0;
  show('play'); audio.play('drum', .7); audio.play('yay', .5); audio.crowd(.16); audio.music(sim.raised ? 1 : sim.atTop ? 0 : 2, sim.raised ? .35 : 1);
};

// ---- 入力：指1本（はじく・押し続ける・押す） ----
let press = null, queued = null;
const act = { up: () => sim.up(), down: () => sim.down(), raise: () => sim.raise(), left: () => sim.side(-1), right: () => sim.side(1) };
function command(k) { idle = 0; if (sim.busy) queued = { k, ttl: .3 }; else act[k](); }
const live = () => mode === 'play' && screen === 'play' && sim.state === 'play';
$('pad').addEventListener('pointerdown', e => { if (press || !live()) return; press = { id: e.pointerId, y: e.clientY, x: e.clientX, t: 0, used: false }; try { $('pad').setPointerCapture(e.pointerId); } catch { /* 古い端末 */ } });
$('pad').addEventListener('pointermove', e => {
  if (!press || e.pointerId !== press.id || press.used) return; const dy = e.clientY - press.y, dx = e.clientX - press.x;
  if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx) * 1.1) { press.used = true; sim.holding = false; if (live()) command(dy < 0 ? 'up' : 'down'); }
  else if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 1.1) { press.used = true; sim.holding = false; if (live()) command(dx < 0 ? 'left' : 'right'); }
});
const lift = e => { if (!press || e.pointerId !== press.id) return; if (!press.used && press.t < .35 && e.type === 'pointerup' && live() && sim.atTop && !sim.raised) command('raise'); press = null; sim.holding = false; };
$('pad').addEventListener('pointerup', lift); $('pad').addEventListener('pointercancel', lift);
addEventListener('contextmenu', e => { if (e.target.id === 'pad') e.preventDefault(); });
let keyHeld = false;
addEventListener('keydown', e => {
  if (!live()) return; const k = e.code;
  if (['ArrowUp', 'ArrowDown', 'Space', 'KeyW', 'KeyS', 'ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD'].includes(k)) e.preventDefault(); if (e.repeat) return;
  if (k === 'ArrowUp' || k === 'KeyW') command('up'); if (k === 'ArrowDown' || k === 'KeyS') command('down'); if (k === 'ArrowLeft' || k === 'KeyA') command('left'); if (k === 'ArrowRight' || k === 'KeyD') command('right');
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
  turn++; const tier = Math.max(0, Math.min(sim.levels - 1, sim.pos - (turn % 2))), lane = (sim.lane + 1 + (turn >> 1) % 2) % sim.width, who = tier * sim.width + lane, f = sim.weary(tier, lane), lvl = f < .15 ? 1 : f < .3 ? 2 : 3;
  say(who, pickLine('say' + lvl), ['', 'weary', 'help'][lvl - 1], 2); audio.play(['okay', 'strain', 'panic'][lvl - 1], .5, .88 + (turn % 4) * .1);
  talkAt = sim.time + [5.5, 4.4, 3.2][lvl - 1];
}

// ---- 出来事 ----
function on(e) {
  if (['move', 'arrive', 'raise', 'done'].includes(e.type)) saveDaily(e.type === 'done' ? 'done' : undefined);
  if (e.type === 'move') { audio.play('grab', .6, 1, .12); audio.play('grab', .45, .85, .5); audio.play(e.dir > 0 ? 'hup' : 'hupDown', .4, 1.05); if (e.sway > .38) { audio.play('gasp', .55); } if (view.sinceRaise > 0 && bub?.who === 'climber') bub = null; }
  if (e.type === 'move' && e.d && !sided) { sided = true; store.set('sided', 1); }
  if (e.type === 'move' && e.pick > 1.25) later(.35, () => { if (sim.state === 'play') { say(e.tier * sim.width + e.lane, pickLine('say3'), 'help', 1.5); audio.play('strain', .6, 1.1); } });
  if (e.type === 'arrive') { const tall = sim.tower.endless ? 10 : sim.levels; audio.play('grab', .4, .7); if (!sim.raised) audio.music(sim.atTop ? 0 : Math.min(5, 1 + 4 * sim.pos / (tall - 1)), 1, sim.atTop ? .25 : .5); if (sim.pos > peakPos && !sim.raised) { peakPos = sim.pos; audio.crowd(sim.atTop ? .06 : .16 + .1 * Math.min(1, sim.pos / tall)); if (!sim.atTop) { audio.play('yay', .4 + .35 * Math.min(1, sim.pos / tall), .94 + Math.min(6, sim.pos) * .03); view.pop = .7; count(sim.pos, sim.pos % 10 === 0); if (sim.tower.endless && wasBest && sim.pos === wasBest + 1) { toast(T.record); audio.play('cheer', .6); } } } }
  if (e.type === 'mile') { audio.play('cheer', .85); audio.play('drum', .6); view.pop = 1.4; view.world.burst(0, view.climber.M.elements[13] + 1.6, .3); }
  if (e.type === 'waterCue') { view.splash(e.lane, sim.T.waterCue); say('climber', T.splash, 'help', 1.7); audio.play('water', .8, 1, sim.T.waterCue - .74); audio.play('gasp', .35); }
  if (e.type === 'water' && e.hit && !e.cling) { audio.play('strain', .5, 1.35); navigator.vibrate?.(40); }
  if (e.type === 'cue') { say(e.tier * sim.width + e.lane, T.cue, 'weary', 1.4); audio.play('cue', .7); talkAt = Math.max(talkAt, sim.time + 3); }
  if (e.type === 'sneeze') { view.who(e.tier, e.lane).sneeze = 1; say(e.tier * sim.width + e.lane, T.sneeze, 'help', 1.1); audio.play('sneeze', .95); if (e.near) { audio.play('gasp', .5, 1, .15); navigator.vibrate?.(40); } }
  if (e.type === 'needRaise') idle = 9;
  if (e.type === 'raise') {
    bub = null; audio.crowd(.02, .08); talkAt = sim.time + 5.4;
    if (sim.tower.pot) later(.36, () => { view.world.breakPot(); audio.play('crack', .9); });
    later(.4, () => { roar = audio.play('cheer', 1); audio.play('cheer', .5, 1.12, .35); audio.play('yay', .8); audio.crowd(.4, .2); view.world.burst(0, view.TOP + 2, .4); });
    later(3, () => { if (roar) roar.gain.setTargetAtTime(0, audio.ctx.currentTime, .45); audio.crowd(.04); audio.music(1, .35, 1.2); audio.play('breath', .9); breathAt = sim.time + 2.2; say('climber', T.realize, '', 2.4); });
  }
  if (e.type === 'fall') {
    bub = null; audio.music(0, 1, .12); if (roar) roar.gain.setTargetAtTime(0, audio.ctx.currentTime, .1); navigator.vibrate?.(60); audio.play('gasp', .9); audio.play('whoosh', .7); audio.crowd(.1);
    for (let i = 0; i < 5; i++) audio.play('soft', .55, .85 + i * .09, .85 + i * .16);
    later(1.1, () => view.world.burst(0, 1.6, .8, 2)); later(1.25, () => { audio.play('laugh', .8); audio.play('yay', .5, .95, .3); audio.music(3, .5, .8); }); later(sim.tower.endless || ads.canReward ? 2.4 : 1.5, () => fallen(sim.tower.endless ? 'end' : e.raised ? 'half' : 'fell'));
  }
  if (e.type === 'done') { bub = null; audio.crowd(.45, .2); audio.music(5, 1.25, .15); audio.play('cheer', 1); audio.play('cheer', .7, 1.1, 1.6); audio.play('yay', .9); view.world.burst(.4, 2.4, 1.6, 4); later(1.3, () => audio.play('yay', .6)); later(2.5, () => audio.play('yay', .6, 1.05)); later(4.4, () => finish('done')); later(6, () => audio.crowd(.2, 1.5)); }
}
function seconds(s) { try { return new Intl.NumberFormat(lang, { style: 'unit', unit: 'second', unitDisplay: 'short', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(s); } catch { return s.toFixed(1) + ' s'; } }
function finish(kind) {
  const r = { kind, n: kind === 'fell' || kind === 'end' ? sim.best : sim.levels, time: sim.time, redo: redos };
  if (kind === 'end' && r.n > best) { best = r.n; store.set('best', best); }
  if (kind === 'done' && mates < MATE_MAX) { r.joined = MATES[mates % 4]; mates++; store.set('mates', mates); view.mates = mates / MATE_MAX; }
  if (daily) { saveDaily(kind); dailyPhoto = view.photo; photoOf = daily.key; }
  else if (kind === 'done' && cur < TOWERS.length - 1 && open < cur + 1) { open = cur + 1; store.set('open', open); }
  showResult(r);
}
let shown = null; // 結果画面に出ている写真
// シェアを押したその場で作る（あとから届くのを待つと、すぐ押した時に写真が付かない）
const photoData = () => shown.toDataURL('image/jpeg', .88).split(',')[1];
function photoFile() { try { const b = atob(photoData()); return new File([Uint8Array.from(b, c => c.charCodeAt(0))], 'castell.jpg', { type: 'image/jpeg' }); } catch { return null; } }
function showResult(r) {
  const { kind } = r, end = kind === 'end', last = !daily && !end && cur === TOWERS.length - 1, won = kind === 'done', next = !daily && won && !last; result = { kind, n: r.n, t: seconds(r.time), redo: r.redo > 0 ? T.redo.replace('{n}', Math.min(TUNING.redoMax, r.redo | 0)) : '', day: daily && `${T.daily} ${new Intl.DateTimeFormat(lang, { month: 'numeric', day: 'numeric' }).format(new Date(daily.y, daily.m - 1, daily.d))}` };
  $('next').hidden = !next; $('again').hidden = !!daily; $('again').className = next ? '' : 'main';
  $('joined').hidden = !r.joined; if (r.joined) { $('joined').innerHTML = face(r.joined) + '<span></span>'; $('joined').lastChild.textContent = `${T.newMate} · ${T[MATE_NAME[r.joined]]}`; }
  $('redone').hidden = !result.redo; $('redone').textContent = result.redo;
  $('rSub').hidden = !!r.joined && !daily;
  $('rTitle').textContent = end ? (r.n > wasBest ? T.record : T.fell) : T[kind]; $('rSub').textContent = end ? T.fellSub : daily ? T.dailyDone : won && last ? T.all : T[kind + 'Sub']; $('rLevels').textContent = r.n; $('rTimeL').textContent = end ? T.best : T.time; $('rTime').textContent = end ? best : result.t;
  const p = $('photo'), c = kind !== 'fell' && view.photo; shown = c || null; p.replaceChildren(); p.hidden = !c;
  if (c) p.append(c);
  show('result');
}

// ---- シェア ----
const shareText = () => (result.day ? result.day + '\n' : '') + T[{ done: 'shDone', half: 'shHalf', fell: 'shFell', end: 'shEnd' }[result.kind]].replace('{n}', Math.max(1, result.n)).replace('{t}', result.t) + (result.redo ? ` (${result.redo})` : '') + ' #techgym';
let toastT; const toast = s => { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 1800); };
async function copy(s) {
  try { await navigator.clipboard.writeText(s); } catch { const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  toast(T.copied);
}
$('share').onclick = async () => {
  const text = shareText(), native = plugin('Share');
  if (native) { // アプリ：Android の共有メニュー。写真は一時ファイルに書いて渡す
    let files; if (shown) try { files = [(await plugin('Filesystem').writeFile({ path: 'castell.jpg', data: photoData(), directory: 'CACHE' })).uri]; } catch { /* 写真なしで続ける */ }
    try { await native.share({ title: T.title, text: `${text}\n${URL_WEB}`, dialogTitle: T.share, ...(files && { files }) }); } catch { /* やめた時 */ } return;
  }
  if (navigator.share) { try { const f = shown && navigator.canShare && photoFile(), files = f ? [f] : null; await navigator.share(files && navigator.canShare?.({ files }) ? { text: `${text}\n${URL_WEB}`, files } : { text, url: URL_WEB }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  copy(`${text}\n${URL_WEB}`);
};

// ---- 音の入り切り ----
function setMuted(m) { audio.setMuted(m); store.set('muted', m ? 1 : 0); $('sound').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/>${m ? '<path d="m16 9 5 6m0-6-5 6"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'}</svg>`; }
$('sound').onclick = () => { audio.unlock(); setMuted(!audio.muted); };
document.addEventListener('visibilitychange', () => { if (document.hidden && !ads.showing) pause(); quiet(); last = 0; still(); });

// ---- アプリ：戻るボタンと、遊び方の下に出す案内 ----
if (APP) {
  const app = plugin('App'); app.addListener('backButton', () => {
    if (waiting || ads.showing) return;
    if (screen === 'play') pause(); else if (screen === 'pause') via(resume); else if (screen === 'offer') decline(); else if (screen === 'how') $('closeHow').click(); else if (screen === 'mates') show('title'); else app.exitApp();
  });
  $('about').hidden = false; $('ver').textContent = window.APP_VERSION || ''; $('adSet').onclick = () => ads.privacyOptions();
}

// ---- 手引きの絵：文字なしで、次にすることだけを見せる ----
const next = d => { const t = sim.heldTier(sim.pos + 1), l = (sim.lane + d) % sim.width; return sim.weary(t, l) + (sim.tower.who[t][l] === 'r' ? .15 : 0); };
function hint() {
  let h = '';
  if (live() && !sim.busy) {
    if (sim.pos === 0 && !sim.raised) h = sim.time > .9 ? 'up' : '';
    else if (sim.atTop && !sim.raised) h = idle > .7 ? 'tap' : '';
    else if (sim.atTop) h = view.sinceRaise > 3.4 ? 'down' : '';
    else if (!sim.raised && !sided && idle > .8 && sim.pos > 0 && next(0) > Math.min(next(1), next(2)) + .1) h = 'side';
    else if (idle > 7) h = sim.raised ? 'down' : 'up';
  }
  if (h !== hintNow) { hintNow = h; const e = $('hint'); if (h) { e.innerHTML = icon(h); e.className = 'on ' + h; } else e.classList.remove('on'); }
}

// ---- 毎フレーム ----
let last = 0, slow = 0, frames = 0, skip = false;
function frame(now) {
  requestAnimationFrame(frame);
  if (screen === 'loading' || screen === 'pause' || ads.showing) return;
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
  if (offer) { offer.left -= dt; $('offerBar').style.transform = `scaleX(${Math.max(0, offer.left / OFFER)})`; if (offer.left <= 0) decline(); }
  view.update(dt, sim, mode); hint(); drawBubble(dt);
}
function still() { if (screen === 'pause') view.update(0, sim, mode); } // 止まっている間に画面の大きさが変わった時などに、描き直す

// ---- はじまり：音と絵の準備がすべて終わってから開始ボタンを出す ----
(async () => {
  setLang(q.get('lang') || store.get('lang') || detect(navigator.languages || [navigator.language])); setMuted(store.get('muted') === '1');
  const t0 = performance.now(); let resizeT;
  let pa = 0, pb = 0; const bar = () => { $('bar').style.transform = `scaleX(${pa * .35 + pb * .65})`; };
  const sound = audio.loadAll(p => { pb = p; bar(); });
  let kit, tex; try { [kit, tex] = await Promise.all([loadPeople(), loadWorld()]); } catch (e) { console.error(e); $('loading').lastElementChild.textContent = '↻'; $('loading').onclick = () => location.reload(); return; }
  pa = 1; bar();
  try { view = new View($('view'), kit, tex, lite); view.resize(); view.mates = mates / MATE_MAX; view.reset(sim); drawTowers(); drawDaily(); } catch (e) { console.error(e); $('loading').lastElementChild.textContent = 'WebGL2 is not available.'; return; }
  addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { view.resize(); fitTitle(); still(); }, 80); });
  view.update(STEP, sim, 'title'); // 最初の1枚を先に描き、開始直後の引っかかりを防ぐ
  await sound;
  await new Promise(r => setTimeout(r, Math.max(0, 1400 - (performance.now() - t0)))); // 「まねをしないで」を読む時間
  show('title'); requestAnimationFrame(frame); ads.init(quiet);
  if (q.has('debug')) window.castell = { sim, view, audio, begin, shareText, choose, openDaily, finish }; // @web-only
})();
