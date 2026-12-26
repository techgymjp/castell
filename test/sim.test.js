import test from 'node:test'; import assert from 'node:assert/strict';
import { play } from './bots.js'; import { Sim } from '../js/sim.js'; import { TOWERS, dailyTower, endlessTower, mateCount } from '../js/towers.js'; import { LANGS, KEYS, table } from '../js/i18n.js';

const all = f => TOWERS.forEach((_, tower) => f(tower));
const GRID = [2.5, 4, 6, 99].flatMap(patience => [.2, .25, .3, .35, .4, .45].flatMap(moveAt => [.2, .45].flatMap(react => [false, true].map(cling => ({ patience, moveAt, react, cling })))));
const wins = (tower, o) => GRID.filter(g => play({ tower, ...g, ...o }).state === 'done').length / GRID.length;
test('急いで動き続けると、どの塔でも頂上に着く前に崩れる', () => all(tower => { const r = play({ tower }); assert.equal(r.state, 'fallen'); assert.equal(r.raised, false); }));
test('どの塔も、肩をえらべば降りきれる', () => all(tower => assert.ok(wins(tower, { pick: true, dodge: true }) > .2, `塔${tower + 1}`)));
test('元気な人の肩をえらぶほうが、うまくいく', () => all(tower => TOWERS[tower].width === 1 || TOWERS[tower].water || assert.ok(wins(tower, { pick: true, dodge: true }) > wins(tower, {}) + .1, `塔${tower + 1}`)));
test('疲れた人をつかむほうが、大きく揺れる', () => { const f = l => { const s = new Sim(TOWERS[0]); s.pos = 1; s.tired = .3; s.lane = l; s.up(); return s.kick; }; assert.ok(f(0) > f(1) * 1.2); });
test('くしゃみの前には必ず前ぶれがあり、しがみつけば小さくすむ', () => { const f = hold => { const s = new Sim(TOWERS[1]); s.pos = 1; s.lane = 1; s.holding = hold; while (!s.sneezed) s.step(); const n = s.events.map(e => e.type); assert.ok(n.indexOf('cue') >= 0 && n.indexOf('cue') < n.indexOf('sneeze')); return s.kick; }; assert.ok(f(true) < f(false) * .7); });
test('双子は同じだけ疲れる', () => { const s = new Sim(TOWERS[3]); s.load[1][0] = .4; assert.equal(s.weary(1, 0), s.weary(2, 2)); });
test('登る時より降りる時のほうが大きく揺れる', () => { for (const moveAt of [.25, .3, .35]) { const r = play({ moveAt, patience: 6, pick: true }); assert.ok(r.peak.down > r.peak.up, `${moveAt} ${r.peak.up} ${r.peak.down}`); } });
test('しがみつき続けても、いつかは崩れる', () => { const s = new Sim(); s.holding = true; for (let i = 0; i < 60 * 200; i++) s.step(); assert.equal(s.state, 'fallen'); });
test('同じ動きなら必ず同じ結果になる', () => assert.deepEqual(play({ moveAt: .3 }), play({ moveAt: .3 })));
test('揺れている時に動くほど、増え方が大きい', () => { const f = v => { const s = new Sim(); s.sway = v; s.up(); return s.kick; }; assert.ok(f(.6) > f(.1) * 1.5); });
test('手を挙げるまでは降りられない', () => { const s = new Sim(); s.pos = 4; assert.equal(s.down(), false); assert.ok(s.raise()); });
test('20言語すべてに文がそろっている', () => {
  assert.equal(LANGS.length, 20);
  for (const l of LANGS) { const t = table(l); for (const k of KEYS) assert.ok(t[k]?.trim(), `${l}.${k}`); for (const k of ['say1', 'say2', 'say3']) assert.equal(t[k].split('|').length, 2); assert.ok(t.shDone.includes('{n}') && t.shDone.includes('{t}') && t.shFell.includes('{n}'), l); }
});
test('水には前ぶれがあり、横へ移ればよけられ、しがみつけば小さくすむ', () => {
  const f = how => { const s = new Sim(TOWERS[6]); s.pos = 1; let cue = false; for (let i = 0; i < 1200; i++) { s.step(); if (s.splash && !cue) { cue = true; if (how === 'side') assert.ok(s.side(1)); s.holding = how === 'cling'; } const e = s.events.find(e => e.type === 'water'); if (e) { assert.ok(cue); return { hit: e.hit, wet: s.wet > 0 }; } } };
  assert.deepEqual(f('none'), { hit: true, wet: true }); assert.deepEqual(f('side'), { hit: false, wet: false }); assert.deepEqual(f('cling'), { hit: true, wet: false });
});
test('柱では横へ移れない', () => { const s = new Sim(TOWERS[5]); s.pos = 2; assert.equal(s.side(1), false); });
test('今日の塔は、同じ日なら同じ形で、必ず降りきれる', () => {
  const seen = new Set(); for (let i = 0; i < 366; i++) { const d = new Date(Date.UTC(2026, 11, 26) + i * 864e5), a = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()], w = dailyTower(...a); assert.deepEqual(w, dailyTower(...a)); seen.add(JSON.stringify(w)); assert.ok(w.who.every(r => r.length === w.width) && w.who.length === w.levels);
    assert.ok([.25, .3, .35, .4].some(moveAt => [4, 6, 99].some(patience => [false, true].some(cling => play({ shape: w, moveAt, patience, cling, pick: true, dodge: true }).state === 'done'))), a.join('-')); }
  assert.ok(seen.size > 340, `${seen.size}通り`);
});
test('どこまでも：必ず終わりが来て、仲間が多いほど高く登れる', () => {
  const med = m => { const r = [.25, .3, .35, .4].flatMap(moveAt => [3, 5].flatMap(patience => [false, true].map(cling => play({ shape: endlessTower(m), moveAt, patience, cling, pick: true, dodge: true })))); assert.ok(r.every(x => x.state === 'fallen' && x.time < 400)); return r.map(x => x.best).sort((a, b) => a - b)[8]; };
  const a = med(0), b = med(16); assert.ok(a >= 10, `${a}段`); assert.ok(b >= a + 5, `${a}→${b}段`);
});
test('どこまでも：もう一度始めても、塔の並びは同じ', () => { const s = new Sim(endlessTower(3)), up = () => { for (let i = 1; i < 30; i++) { s.pos = i; s.grow(); } return JSON.stringify(s.tower.who); }; const a = up(); s.reset(); assert.equal(s.tower.who.length, 8); assert.equal(up(), a); });
test('どこまでも：10段ごとに、疲れが軽くなる', () => { const s = new Sim(endlessTower()); s.pos = s.best = 9; s.tired = .3; s.grow(); s.up(); while (s.move) s.step(); assert.ok(s.events.some(e => e.type === 'mile')); assert.ok(s.tired < .25); });
test('仲間は、決まった順に1人ずつ増える', () => { assert.deepEqual(mateCount(0), { base: 0, fish: 0, baker: 0, twins: 0 }); assert.deepEqual(mateCount(5), { base: 2, fish: 1, baker: 1, twins: 1 }); assert.deepEqual(mateCount(16), { base: 4, fish: 4, baker: 4, twins: 4 }); });
test('組み直し：崩れた場所から続けられ、落ち着いて動けば降りきれる', () => {
  for (const tower of [...TOWERS, endlessTower(4)]) for (const raised of [false, true]) {
    if (raised && tower.endless) continue; const s = new Sim(tower); s.pos = s.best = Math.min(3, tower.levels - 1); s.grow(); s.raised = raised; s.cue = [1, 0]; s.sneezed = 2; s.tired = .9; s.sway = 2; s.step(); assert.equal(s.state, 'fallen'); const at = [s.pos, s.lane, s.raised];
    assert.ok(s.redo()); assert.deepEqual([s.pos, s.lane, s.raised], at); assert.equal(s.redo(), false); for (let i = 0; i < 60; i++) s.step(); assert.equal(s.state, 'play'); assert.ok(raised ? s.down() : s.up()); while (s.move) s.step(); assert.equal(s.state, 'play');
  }
});
