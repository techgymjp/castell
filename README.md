# 人間タワー（仮）

人の肩をつかんで塔を登り、頂上で手を挙げ、崩れる前に降りてくる縦画面の3Dゲーム。いまは**段階1（3人組4段）の試作**です。

- 遊ぶ: https://techgymjp.github.io/castell/ （GitHub Pages、`main` のルートから配信。ビルド不要）
- 手元で動かす: `npm start` → http://localhost:8080
- 計算の確認: `npm test`

| 場所 | 中身 |
|---|---|
| `js/tuning.js` | **揺れ・おさまり方・疲れ方の数値はすべてここ** |
| `js/sim.js` | 塔の状態の計算。乱数なし |
| `js/view.js` `people.js` `world.js` | 塔とカメラ、人の体と顔、広場 |
| `js/audio.js` | 音の合成。開始前にすべて作り終える |
| `js/i18n.js` | 20言語の文 |
| `js/main.js` | 画面、入力、シェア |

URLの後ろに `?lang=es` で言語、`?lite` で軽い表示を試せます。

`vendor/three.js` は three.js 0.188 から使う部品だけをまとめたもの。部品を増やした時は `tools/three-entry.js` に書き足し、次で作り直します。

```bash
npm i --no-save three@0.188.0 esbuild && npx esbuild tools/three-entry.js --bundle --minify --format=esm --outfile=vendor/three.js
```

## 守ること

- 登る人も含め全員が大人。登る人はヘルメット
- 体操服・校庭・学校、けがや痛がる顔、神の名前と姿、実在のチームの名前と服は出さない
- 揺れは自分の動きと時間だけで決める。運で大きくしない
- 疲れを棒や数字で見せない
