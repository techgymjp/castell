// docs/store/listings/<言語コード>.txt（1行目=アプリ名、2行目=簡単な説明、空行のあと=詳しい説明）を確かめて listings.json にまとめる
import fs from 'node:fs'; const dir = new URL('../../docs/store/listings/', import.meta.url), out = {}; let bad = 0;
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
  const [title, short, , ...rest] = fs.readFileSync(new URL(f, dir), 'utf8').split('\n'), full = rest.join('\n').trim(), n = [title.length, short.length, full.length], ok = n[0] <= 30 && n[1] <= 80 && n[2] >= 3000 && n[2] <= 4000;
  if (!ok) bad++; console.log(ok ? 'ok' : 'NG', f, ...n); out[f.slice(0, -4)] = { title, short, full };
}
fs.writeFileSync(new URL('listings.json', dir), JSON.stringify(out, null, 2) + '\n'); process.exitCode = bad ? 1 : 0;
