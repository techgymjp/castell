# 人間タワー（仮）

人の肩をつかんで塔を登り、頂上で手を挙げ、崩れる前に降りてくる縦画面の3Dゲーム。いまは**段階4まで（7つの塔、つかむ人をえらぶ、人ごとの個性、頂上の写真、つぼ割りと水、今日の塔）に、「どこまでも」と「仲間集め」を加えたもの**です。

- 遊ぶ: https://techgymjp.github.io/castell/ （GitHub Pages、`main` のルートから配信。ビルド不要）
- 手元で動かす: `npm start` → http://localhost:8080
- 計算の確認: `npm test`

| 場所 | 中身 |
|---|---|
| `js/tuning.js` | **揺れ・おさまり方・疲れ方の数値はすべてここ** |
| `js/sim.js` | 塔の状態の計算。乱数なし |
| `js/towers.js` | 7つの塔の形と、誰がどこにいるか。今日の塔と「どこまでも」の作り方、仲間の順番 |
| `js/view.js` `people.js` `world.js` | 塔とカメラ、人の体と顔、広場 |
| `assets/` | 人の体と、石・壁・瓦・空の絵 |
| `js/audio.js` | 曲（オリジナル）と効果音の合成。開始前にすべて作り終える |
| `js/i18n.js` | 20言語の文 |
| `js/main.js` | 画面、入力、シェア |

URLの後ろに `?lang=es` で言語、`?lite` で軽い表示を試せます。

`vendor/three.js` は three.js 0.188 から使う部品だけをまとめたもの。部品を増やした時は `tools/three-entry.js` に書き足し、次で作り直します。

```bash
npm i --no-save three@0.188.0 esbuild && npx esbuild tools/three-entry.js --bundle --minify --format=esm --outfile=vendor/three.js
```

## 人と背景の素材

人の体の形と表情は、MakeHuman 由来の **CC0** データ（PyPI の `anny` 0.6.2 に入っている `mpfb2`）から作っています。服・髪・ヘルメット・肌の色と、背景の絵はこのリポジトリの `tools/` で自作したものです。作り直し方は `tools/people/make.sh` と `tools/world/build.py` の先頭を見てください。

## 守ること

- 登る人も含め全員が大人。登る人はヘルメット
- 体操服・校庭・学校、けがや痛がる顔、神の名前と姿、実在のチームの名前と服は出さない
- 揺れは自分の動きと時間だけで決める。運で大きくしない
- 疲れを棒や数字で見せない
- 今日の塔は日付だけで決める。全員が同じ塔で、1日1回
- 「どこまでも」の塔の並びはいつも同じ。変わるのは、集めた仲間の数だけ
