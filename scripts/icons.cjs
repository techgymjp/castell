// resources/icon-*.svg から、Android の各サイズのアイコン・起動画面の絵・ストア用アイコンを作る（Playwright が必要）
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), res = path.join(root, 'android/app/src/main/res'), svg = n => fs.readFileSync(path.join(root, 'resources', `icon-${n}.svg`), 'utf8');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ deviceScaleFactor: 1 })).newPage();
  const out = async (name, size, file, radius = 0) => { await p.setViewportSize({ width: size, height: size }); await p.setContent(`<style>*{margin:0}body{width:${size}px;height:${size}px;overflow:hidden;border-radius:${radius}px}svg{display:block;width:100%;height:100%}</style><body>${svg(name)}`); fs.mkdirSync(path.dirname(file), { recursive: true }); await p.screenshot({ path: file, omitBackground: true }); };
  for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
    const f = n => path.join(res, 'mipmap-' + d, n + '.png');
    await out('background', 108 * k, f('ic_launcher_background')); await out('foreground', 108 * k, f('ic_launcher_foreground'));
    await out('only', 48 * k, f('ic_launcher'), 10 * k); await out('only', 48 * k, f('ic_launcher_round'), 24 * k);
  }
  await out('only', 480, path.join(res, 'drawable-nodpi', 'splash_logo.png'), 240);
  await out('only', 512, path.join(root, 'docs/store/play/icon-512.png'));
  await b.close();
})();
