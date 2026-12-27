// Google Play 用のスクリーンショット（1080×1920）とフィーチャーグラフィック（1024×500）を、ゲームを動かして撮る
// 使い方: node scripts/store/shots.cjs [場面 1〜8 か b（フィーチャーグラフィック）…]   場面ごとに1回だけ動かし、言葉だけを全言語に差し替えて撮る
// 言葉は docs/store/shot-text.json。Playwright と、各言語の Noto フォントが必要
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), TEXT = JSON.parse(fs.readFileSync(path.join(root, 'docs/store/shot-text.json'), 'utf8')), LANGS = Object.keys(TEXT), want = process.argv.slice(2), RTL = ['ar', 'ur'];
const TYPE = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml' };
http.createServer((q, s) => { const p = q.url.split('?')[0]; fs.readFile(path.join(root, p === '/' ? 'index.html' : p), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TYPE[p === '/' ? 'html' : p.split('.').pop()] || 'application/octet-stream' }); s.end(e ? '' : d); }); }).listen(0, async function () {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), out = (l, f) => path.join(root, 'docs/store/play', TEXT[l].loc, f); for (const l of LANGS) fs.mkdirSync(out(l, 'screenshots'), { recursive: true });
  const boot = async (viewport, scale, keep = {}) => {
    const p = await (await b.newContext({ viewport, deviceScaleFactor: scale, hasTouch: true, isMobile: true })).newPage(); await p.addInitScript(k => { for (const x in k) if (localStorage.getItem(x) === null) localStorage.setItem(x, k[x]); }, keep); p.on('pageerror', e => console.log('error', e.message));
    await p.goto(`http://localhost:${this.address().port}/?debug`); await p.waitForSelector('body[data-screen=title]', { timeout: 60000 });
    await p.evaluate(scale => {
      window.requestAnimationFrame = () => 0; const { sim, view, choose, begin } = castell, r = view.renderer, R = r.render; window.sim = sim; window.view = view; view.lower = () => {}; view.dpr = scale; view.resize();
      const quiet = () => { r.render = () => {}; }, live = () => { r.render = (...a) => { window.last = a; R.apply(r, a); }; }; live();
      // k 秒すすめる。絵は最後の1枚だけ描く
      window.run = k => { quiet(); for (let i = 0; i < k * 30; i++) { sim.step(); sim.step(); for (const e of sim.events.splice(0)) if (e.type === 'raise') setTimeout(() => {}); if (sim.raised && !view.shot && view.sinceRaise > 1.1) live(); view.update(1 / 30, sim, 'play'); quiet(); } live(); view.frameNo = 1; view.update(1 / 60, sim, 'play'); };
      window.calm = (s = .1, t = .1) => { sim.sway = s; sim.tired = t; sim.cue = false; sim.waterAt = 1e9; sim.splash = null; sim.wet = 0; };
      window.go = (n, tower) => { if (tower === 'e') { document.querySelector('#endless').click(); sim.setTower(sim.tower); view.reset(sim); } else { choose(tower); begin(); } while (sim.pos < n) { calm(); sim.up(); run(1.3); } };
      window.cam = (az, d, y, ly, fov) => { const c = view.camera, a = view.camLane + az; c.up.set(0, 1, 0); c.position.set(Math.sin(a) * d, y, Math.cos(a) * d); c.lookAt(0, ly, 0); c.fov = fov; c.updateProjectionMatrix(); r.render(view.scene, c); };
      // いまの絵を写真にして固定する。あとは言葉だけを差し替える
      window.freeze = () => { if (window.last) R.apply(r, last); const c = view.renderer.domElement, i = new Image(); i.id = 'still'; i.src = c.toDataURL('image/png'); i.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0'; c.after(i); c.style.visibility = 'hidden'; return i.decode(); };
      document.head.insertAdjacentHTML('beforeend', '<style>#head{position:fixed;inset:0 0 auto;z-index:20;padding:26px 14px 34px;text-align:center;text-wrap:balance;font-weight:900;font-size:31px;line-height:1.25;color:var(--cream);background:linear-gradient(#5a2f4ff2 62%,#5a2f4f00)}.shot .round,.shot #hint{display:none!important}.shot #count{top:128px!important}*{animation:none!important;transition:none!important}</style><style id="face"></style>');
      window.speak = async (l, font) => { const s = document.querySelector('#lang'); s.value = l; s.dispatchEvent(new Event('change')); document.querySelector('#face').textContent = `*{font-family:"${font}","Noto Sans",sans-serif!important}`; await document.fonts.ready; };
      window.head = t => { document.body.classList.add('shot'); let e = document.querySelector('#head'); if (!e) { e = document.createElement('div'); e.id = 'head'; document.body.append(e); } e.textContent = t; let z = 31; e.style.fontSize = z + 'px'; while ((e.offsetHeight - 60 > z * 1.25 * 2 + 4 || e.scrollWidth > innerWidth) && z > 18) e.style.fontSize = --z + 'px'; };
      window.say = (who, k, cls) => { const e = document.querySelector('#bubble'), o = {}; e.textContent = k; e.className = cls; e.hidden = false; view.screenOf(who, o); const w = e.offsetWidth; e.style.transform = `translate(${Math.min(innerWidth - w - 8, Math.max(8, o.x * innerWidth - w / 2))}px,${Math.max(118, o.y * innerHeight - e.offsetHeight - 12)}px)`; };
      window.hush = () => { document.querySelector('#bubble').hidden = true; };
    }, scale); return p;
  };
  const jobs = [
    async p => { await p.evaluate(() => { go(2, 3); calm(.25, .16); sim.up(); run(.55); window.who = 3; window.mood = ['say1', '']; }); },
    async p => { await p.evaluate(() => { go(5, 3); calm(); sim.raise(); run(.85); view.world.burst(0, view.TOP + 2, .4); run(.5); cam(3.35, 4.5, view.TOP + 1.9, view.TOP + .5, 50); }); },
    async p => { await p.evaluate(async () => { go(5, 3); sim.raise(); run(4); calm(.5, .3); sim.down(); run(1.4); calm(.62, .36); run(.4); window.who = sim.heldTier() * sim.width + sim.lane; window.mood = ['say3', 'help']; }); },
    async p => { await p.evaluate(() => { go(3, 3); sim.sway = 3; run(3); cam(.75, 4.4, 2.9, 1.3, 44); }); },
    async p => { await p.evaluate(() => { go(6, 6); calm(); sim.raise(); run(.3); cam(.8, 4.3, view.TOP + .5, view.TOP + .35, 50); }); },
    async p => { await p.evaluate(() => { go(23, 'e'); calm(.2, .2); run(.3); document.querySelector('#count').textContent = sim.pos; }); },
  ];
  const shoot = async n => {
    const p = await boot({ width: 360, height: 640 }, 3); await p.evaluate(() => { document.querySelector('#count').textContent = ''; }); await jobs[n](p); await p.evaluate(() => freeze());
    for (const l of LANGS) {
      await p.evaluate(async ([l, f, h]) => { await speak(l, f); head(h); document.body.dataset.screen = 'play'; if (window.mood) { const { table } = await import('./js/i18n.js'); say(who, table(l)[mood[0]].split('|')[0], mood[1]); } }, [l, TEXT[l].font, TEXT[l].head[n]]);
      await p.screenshot({ path: out(l, `screenshots/${n + 1}.jpg`), type: 'jpeg', quality: 80 });
    }
  };
  // 7: 塔を降りきった結果の画面（写真も、その回に頂上で写したもの）
  const result = async () => {
    for (const part of [LANGS.slice(0, 10), LANGS.slice(10)]) {
      const p = await boot({ width: 360, height: 640 }, 3); await p.evaluate(async () => { go(sim.levels, 0); calm(); sim.raise(); run(2.5); while (sim.pos > 0) { calm(); sim.down(); run(1.3); } await freeze(); });
      for (const l of part) { await p.evaluate(async ([l, f]) => { await speak(l, f); castell.finish('done'); }, [l, TEXT[l].font]); await p.screenshot({ path: out(l, 'screenshots/7.jpg'), type: 'jpeg', quality: 80 }); }
    }
  };
  // 8: タイトル画面
  const title = async () => {
    const p = await boot({ width: 360, height: 640 }, 3, { 'castell.open': '6', open: '6' }); await p.evaluate(async () => { view.frameNo = 1; for (let i = 0; i < 20; i++) view.update(1 / 30, sim, 'title'); await freeze(); });
    for (const l of LANGS) { await p.evaluate(async ([l, f]) => { await speak(l, f); window.dispatchEvent(new Event('resize')); }, [l, TEXT[l].font]); await p.screenshot({ path: out(l, 'screenshots/8.jpg'), type: 'jpeg', quality: 80 }); }
  };
  const banner = async side => {
    const p = await boot({ width: 1024, height: 500 }, 1); await p.evaluate(async side => {
      go(5, 3); calm(); sim.raise(); run(.85); view.world.burst(0, view.TOP + 2, .4); run(.5); const c = view.camera, a = view.camLane + 3.3, T = view.TOP, r = view.renderer; view.dpr = 2; view.resize(); c.up.set(0, 1, 0); c.position.set(Math.sin(a) * 4.6, T + 2, Math.cos(a) * 4.6); c.lookAt(Math.sin(a - Math.PI / 2) * 1.35 * side, T + .28, Math.cos(a - Math.PI / 2) * 1.35 * side); c.fov = 36; c.aspect = 1024 / 500; c.updateProjectionMatrix(); r.render(view.scene, c); await freeze();
      document.querySelectorAll('body > *:not(#still)').forEach(e => { e.style.display = 'none'; });
      const [to, at] = side > 0 ? [90, 'left'] : [270, 'right'];
      document.body.insertAdjacentHTML('beforeend', `<div style="position:fixed;inset:0;background:linear-gradient(${to}deg,#5a2f4ff2 30%,#5a2f4f00 66%)"></div><div style="position:fixed;${at}:56px;top:0;bottom:0;width:520px;display:flex;flex-direction:column;justify-content:center;gap:20px;color:#fff6e4"><b id="ft" style="line-height:1.25;font-weight:900;white-space:nowrap;align-self:flex-start"></b><span style="font-size:29px;font-weight:700;line-height:1.45;text-wrap:balance;word-break:keep-all;overflow-wrap:anywhere;max-width:460px"></span></div>`);
    }, side);
    for (const l of LANGS.filter(l => RTL.includes(l) === (side < 0))) {
      await p.evaluate(async ([l, f, s]) => { await speak(l, f); const { table } = await import('./js/i18n.js'), e = document.querySelector('#ft'); e.textContent = table(l).title; e.nextSibling.textContent = s; let z = 84; e.style.fontSize = z + 'px'; while (e.offsetWidth > 500) e.style.fontSize = --z + 'px'; }, [l, TEXT[l].font, TEXT[l].line]); await p.screenshot({ path: out(l, 'feature-graphic.png') });
    }
  };
  const all = { ...Object.fromEntries(jobs.map((_, i) => [i + 1, () => shoot(i)])), 7: result, 8: title, b: async () => { await banner(1); await banner(-1); } };
  for (const k of want.length ? want : Object.keys(all)) { const t = Date.now(); await all[k](); console.log(k, 'ok', ((Date.now() - t) / 1000).toFixed(0) + 's'); } await b.close(); process.exit();
});
