import test from 'node:test'; import assert from 'node:assert/strict';
import { play } from './bots.js'; import { Sim } from '../js/sim.js'; import { LANGS, KEYS, table } from '../js/i18n.js';

test('急いで動き続けると、頂上に着く前に崩れる', () => { const r = play({}); assert.equal(r.state, 'fallen'); assert.equal(r.raised, false); });
test('ほどよく待てば降りきれる', () => { for (const cling of [false, true]) assert.equal(play({ moveAt: .37, cling }).state, 'done'); });
test('待ちすぎると、降りる途中で崩れる', () => { const r = play({ moveAt: .15, patience: 5 }); assert.equal(r.state, 'fallen'); assert.equal(r.raised, true); });
test('降りる時のほうが、登る時より大きく揺れる', () => { for (const moveAt of [.25, .3, .35, .4]) { const r = play({ moveAt, patience: 5 }); assert.ok(r.peak.down > r.peak.up + .1); } });
test('しがみつき続けても、いつかは崩れる', () => { const s = new Sim(); s.holding = true; for (let i = 0; i < 60 * 200; i++) s.step(); assert.equal(s.state, 'fallen'); });
test('同じ動きなら必ず同じ結果になる', () => assert.deepEqual(play({ moveAt: .3 }), play({ moveAt: .3 })));
test('揺れている時に動くほど、増え方が大きい', () => { const f = v => { const s = new Sim(); s.sway = v; s.up(); return s.kick; }; assert.ok(f(.6) > f(.1) * 1.5); });
test('手を挙げるまでは降りられない', () => { const s = new Sim(); s.pos = 4; assert.equal(s.down(), false); assert.ok(s.raise()); });
test('20言語すべてに文がそろっている', () => {
  assert.equal(LANGS.length, 20);
  for (const l of LANGS) { const t = table(l); for (const k of KEYS) assert.ok(t[k]?.trim(), `${l}.${k}`); for (const k of ['say1', 'say2', 'say3']) assert.equal(t[k].split('|').length, 2); assert.ok(t.shDone.includes('{n}') && t.shDone.includes('{t}') && t.shFell.includes('{n}'), l); }
});
