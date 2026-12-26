// アプリに同梱するファイルを www/ にまとめる。アプリ用は --app を付ける。
// （Web 版はリポジトリのファイルをそのまま GitHub Pages で配信しているので、このビルドは使わない）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'www'), app = process.argv.includes('--app');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
fs.rmSync(out, { recursive: true, force: true });
for (const item of ['index.html', 'css', 'js', 'vendor', 'assets', 'icon.svg', 'LICENSE', ...(app ? [] : ['og.jpg'])]) fs.cpSync(path.join(root, item), path.join(out, item), { recursive: true });

const mode = process.env.ADMOB_MODE === 'production' ? 'production' : 'test';
const version = process.env.VERSION_CODE ? `v${process.env.VERSION_NAME || pkg.version} (build ${process.env.VERSION_CODE})` : `v${pkg.version} (dev)`;
if (app) {
  // Google Play 用のビルド（ADMOB_MODE=production）だけ、本番の広告を使う
  fs.writeFileSync(path.join(out, 'js', 'ads-config.js'), `// ビルド時に生成\nwindow.AD_MODE = '${mode}';\n`);
  fs.writeFileSync(path.join(out, 'js', 'build-info.js'), `// ビルド時に生成\nwindow.APP_VERSION = '${version}';\n`);
  const edit = (file, fn) => { const f = path.join(out, file), a = fs.readFileSync(f, 'utf8'), b = fn(a); if (a === b) throw new Error(`${file}: 置き換える所が見つからない`); fs.writeFileSync(f, b); };
  edit('index.html', s => s.replace('<script type="module" src="js/main.js">', '<script src="js/ads-config.js"></script>\n<script src="js/build-info.js"></script>\n$&'));
  // Web 版だけの要素は、隠すのではなくファイルから取り除く
  edit('index.html', s => s.split('\n').filter(l => !/rel="canonical"|property="og:|name="twitter:/.test(l)).join('\n'));
  edit('js/main.js', s => s.split('\n').filter(l => !l.includes('@web-only')).join('\n'));
}
console.log(`www/ (${app ? `app, ads: ${mode}, ${version}` : 'web'})`);
