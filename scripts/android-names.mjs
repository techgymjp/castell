// ホーム画面に出るアプリ名（各言語のゲームの題名）を android/ の strings.xml に書き出す
import fs from 'node:fs'; import { LANGS, table } from '../js/i18n.js';
const DIR = { id: 'values-in', 'zh-Hant': 'values-zh-rTW' }, res = new URL('../android/app/src/main/res/', import.meta.url), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, "\\'");
const names = l => { const t = esc(table(l).title); return `    <string name="app_name">${t}</string>\n    <string name="title_activity_main">${t}</string>\n`; };
const ID = /name="admob_app_id"[^>]*>([^<]+)/.exec(fs.readFileSync(new URL('values/strings.xml', res), 'utf8'))[1];
for (const l of LANGS) {
  const dir = new URL((l === 'en' ? 'values' : DIR[l] || 'values-' + l) + '/', res); fs.mkdirSync(dir, { recursive: true });
  const more = l === 'en' ? `    <string name="package_name" translatable="false">jp.techgym.castell</string>\n    <string name="custom_url_scheme" translatable="false">jp.techgym.castell</string>\n    <!-- AdMob のアプリ ID。いまは Google 公式のテスト用。本番の ID が届いたら差し替える -->\n    <string name="admob_app_id" translatable="false">${ID}</string>\n` : '';
  fs.writeFileSync(new URL('strings.xml', dir), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${names(l)}${more}</resources>\n`);
}
