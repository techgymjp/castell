// Google Play 用のスクリーンショット（1080×1920）とフィーチャーグラフィック（1024×500）を、ゲームを動かして撮る
// 使い方: node scripts/store/shots.cjs ja   （Playwright が必要。言語は HEAD にあるもの）
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), lang = process.argv[2] || 'ja', LOC = { ja: 'ja-JP', en: 'en-US' };
const HEAD = {
  ja: ['肩をつかんで、上へ', '頂上で、手を挙げろ', '怖いのは、帰り道', '崩れても、みんな笑顔', 'つぼを割れば、大歓声', '「どこまでも」登れ'],
  en: ['Climb, shoulder by shoulder', 'Raise your hand at the top', 'Now get back down', 'If it falls, they catch you', 'Break the pot, hear the roar', 'How high can you go?'],
}[lang];
const TITLE = { ja: ['人間タワー', '登って、手を挙げて、崩れる前に降りてこい'], en: ['Human Tower', 'Climb up. Raise your hand. Get back down.'] }[lang];
const TYPE = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml' };
http.createServer((q, s) => { const p = q.url.split('?')[0]; fs.readFile(path.join(root, p === '/' ? 'index.html' : p), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TYPE[p === '/' ? 'html' : p.split('.').pop()] || 'application/octet-stream' }); s.end(e ? '' : d); }); }).listen(0, async function () {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), out = path.join(root, 'docs/store/play', LOC[lang]); fs.mkdirSync(path.join(out, 'screenshots'), { recursive: true });
  const boot = async (viewport, scale) => {
    const p = await (await b.newContext({ viewport, deviceScaleFactor: scale, hasTouch: true, isMobile: true })).newPage(); p.on('pageerror', e => console.log('error', e.message));
    await p.goto(`http://localhost:${this.address().port}/?debug&lang=${lang}`); await p.waitForSelector('body[data-screen=title]', { timeout: 60000 });
    await p.evaluate(scale => {
      window.requestAnimationFrame = () => 0; const { sim, view, choose, begin } = castell, r = view.renderer, R = r.render; window.sim = sim; window.view = view; view.lower = () => {}; view.dpr = scale; view.resize();
      const quiet = () => { r.render = () => {}; }, live = () => { r.render = R; };
      // k 秒すすめる。絵は最後の1枚だけ描く
      window.run = k => { quiet(); for (let i = 0; i < k * 30; i++) { sim.step(); sim.step(); for (const e of sim.events.splice(0)) if (e.type === 'raise') setTimeout(() => {}); if (sim.raised && !view.shot && view.sinceRaise > 1.1) live(); view.update(1 / 30, sim, 'play'); quiet(); } live(); view.frameNo = 1; view.update(1 / 60, sim, 'play'); };
      window.calm = (s = .1, t = .1) => { sim.sway = s; sim.tired = t; sim.cue = false; sim.waterAt = 1e9; sim.splash = null; sim.wet = 0; };
      window.go = (n, tower) => { if (tower === 'e') { document.querySelector('#endless').click(); sim.setTower(sim.tower); view.reset(sim); } else { choose(tower); begin(); } while (sim.pos < n) { calm(); sim.up(); run(1.3); } };
      window.cam = (az, d, y, ly, fov) => { const c = view.camera, a = view.camLane + az; c.up.set(0, 1, 0); c.position.set(Math.sin(a) * d, y, Math.cos(a) * d); c.lookAt(0, ly, 0); c.fov = fov; c.updateProjectionMatrix(); r.render(view.scene, c); };
      window.head = t => { let e = document.querySelector('#head'); if (!e) { e = document.createElement('div'); e.id = 'head'; document.body.append(e); document.head.insertAdjacentHTML('beforeend', '<style>#head{position:fixed;inset:0 0 auto;z-index:20;padding:26px 14px 34px;text-align:center;text-wrap:balance;font-weight:900;font-size:31px;line-height:1.2;color:var(--cream);background:linear-gradient(#5a2f4ff2 62%,#5a2f4f00)}.round,#hint{display:none!important}#count{top:128px!important}*{animation:none!important}</style>'); } e.textContent = t; };
      window.say = (who, k, cls) => { const e = document.querySelector('#bubble'), o = {}; e.textContent = k; e.className = cls; e.hidden = false; view.screenOf(who, o); const w = e.offsetWidth; e.style.transform = `translate(${Math.min(innerWidth - w - 8, Math.max(8, o.x * innerWidth - w / 2))}px,${Math.max(118, o.y * innerHeight - e.offsetHeight - 12)}px)`; };
      window.hush = () => { document.querySelector('#bubble').hidden = true; };
    }, scale); return p;
  };
  const jobs = [
    async p => { await p.evaluate(() => { go(2, 3); calm(.25, .16); sim.up(); run(.55); }); },
    async p => { await p.evaluate(() => { go(5, 3); calm(); sim.raise(); run(.85); view.world.burst(0, view.TOP + 2, .4); run(.5); cam(3.35, 4.2, view.TOP + 1.7, view.TOP + .1, 48); }); },
    async p => { await p.evaluate(async () => { const { table } = await import('./js/i18n.js'), T = table(document.documentElement.lang); go(5, 3); sim.raise(); run(4); calm(.5, .3); sim.down(); run(1.4); calm(.62, .36); run(.4); const t = sim.heldTier(); say(t * sim.width + sim.lane, T.say3.split('|')[0], 'help'); }); },
    async p => { await p.evaluate(() => { go(3, 3); sim.sway = 3; run(3); cam(.75, 4.4, 2.9, 1.3, 44); }); },
    async p => { await p.evaluate(() => { go(6, 6); calm(); sim.raise(); run(.3); cam(.8, 4.3, view.TOP + .5, view.TOP + .35, 50); }); },
    async p => { await p.evaluate(() => { go(23, 'e'); calm(.2, .2); run(.3); document.querySelector('#count').textContent = sim.pos; }); },
  ];
  const shoot = async list => { const p = await boot({ width: 360, height: 640 }, 3); for (const i of list) { await p.evaluate(() => { document.querySelector('#count').textContent = ''; }); await jobs[i](p); await p.evaluate(h => { head(h); document.body.dataset.screen = 'play'; }, HEAD[i]); await p.screenshot({ path: path.join(out, 'screenshots', `${i + 1}.jpg`), type: 'jpeg', quality: 90 }); await p.evaluate(() => hush()); } };
  const banner = async () => {
    const p = await boot({ width: 1024, height: 500 }, 1); await p.evaluate(([t, s]) => {
      go(5, 3); calm(); sim.raise(); run(.85); view.world.burst(0, view.TOP + 2, .4); run(.5); const c = view.camera, a = view.camLane + 3.3, T = view.TOP, r = view.renderer; view.dpr = 2; view.resize(); c.up.set(0, 1, 0); c.position.set(Math.sin(a) * 4.6, T + 2, Math.cos(a) * 4.6); c.lookAt(Math.sin(a - Math.PI / 2) * 1.35, T + .28, Math.cos(a - Math.PI / 2) * 1.35); c.fov = 36; c.aspect = 1024 / 500; c.updateProjectionMatrix(); r.render(view.scene, c);
      document.querySelectorAll('body > *:not(#view)').forEach(e => { e.style.display = 'none'; });
      document.body.insertAdjacentHTML('beforeend', `<div dir="ltr" style="position:fixed;inset:0;background:linear-gradient(90deg,#5a2f4ff2 30%,#5a2f4f00 66%)"></div><div style="position:fixed;left:56px;top:0;bottom:0;width:520px;display:flex;flex-direction:column;justify-content:center;gap:20px;color:#fff6e4"><b id="ft" style="font-size:84px;line-height:1.05;font-weight:900;white-space:nowrap;align-self:flex-start"></b><span style="font-size:29px;font-weight:700;line-height:1.45;text-wrap:balance;max-width:460px"></span></div>`);
      const e = document.querySelector('#ft'); e.textContent = t; e.nextSibling.textContent = s;
    }, TITLE); await p.screenshot({ path: path.join(out, 'feature-graphic.png') });
  };
  await Promise.all([shoot([0, 1, 2]), shoot([3, 4]), shoot([5]).then(banner)]); await b.close(); console.log(lang, 'ok'); process.exit();
});
