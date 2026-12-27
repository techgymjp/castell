# 人間タワー（仮）

人の肩をつかんで塔を登り、頂上で手を挙げ、崩れる前に降りてくる縦画面の3Dゲーム。いまは**段階4まで（7つの塔、つかむ人をえらぶ、人ごとの個性、頂上の写真、つぼ割りと水、今日の塔）に、「どこまでも」と「仲間集め」を加えたもの**です。Web 版と Android アプリがあります。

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
| `js/main.js` | 画面、入力、一時停止、シェア |
| `js/ads.js` | 広告（Android アプリだけで動く） |
| `android/` `scripts/` `resources/` | Android アプリのプロジェクト、アプリ用のビルド、アイコンの元絵 |
| `docs/store/` | Google Play の画像と掲載文の下書き |

URLの後ろに `?lang=es` で言語、`?lite` で軽い表示を試せます。

`vendor/three.js` は three.js 0.188 から使う部品だけをまとめたもの。部品を増やした時は `tools/three-entry.js` に書き足し、次で作り直します。

```bash
npm i --no-save three@0.188.0 esbuild && npx esbuild tools/three-entry.js --bundle --minify --format=esm --outfile=vendor/three.js
```

## Android アプリ

[Capacitor](https://capacitorjs.com/) でゲームのファイルを同梱しているので、通信がなくても遊べます。パッケージ名は `jp.techgym.castell`（Google Play に一度出すと変えられません）。

- 動作確認用の APK: https://github.com/techgymjp/castell/releases/tag/android-latest
- APK を直接: https://github.com/techgymjp/castell/releases/latest/download/castell.apk

<img src="docs/apk-qr.png" alt="リリース画面の QR コード" width="180">

`main` に push すると、GitHub Actions（`.github/workflows/android.yml`）が APK を作って上のページに載せます。この APK は Google のテスト広告だけを出します。

### 広告

Web 版には出ません。

| 種類 | 出す場面 |
|---|---|
| バナー | タイトル・遊び方・ひと休み・結果の画面の下 |
| 全画面 | 始める時、もう一回・次の塔へ、ひと休みからの再開、タイトルへ戻る時に毎回 |
| 動画（見るかどうかは自分で選ぶ） | 崩れた時の「組み直し」。最後まで見ると、崩れた場所から続けられる。1回の挑戦で3回まで。使った回数は結果とシェア文に出る |

本番の ID は、広告ユニットを `js/ads.js` の `production`、アプリ ID を `android/app/src/main/res/values/strings.xml` の `admob_app_id` に入れてあります。空の種類は本番ビルドでは出ません。

### Google Play 用の .aab

リポジトリの Secrets に `ANDROID_KEYSTORE_BASE64` `ANDROID_KEYSTORE_PASSWORD` `ANDROID_KEY_ALIAS` `ANDROID_KEY_PASSWORD` を登録すると、Actions が署名済みの `castell-release-aab` も作ります。表示用のバージョンは `package.json` の `version`、versionCode は Actions の実行回数です。`android/app/debug.keystore` は動作確認用だけの鍵で、Google Play 用とは別物です。

### 手元での作り直し

```bash
npm ci && npm run android:sync        # ゲームのファイルを android/ に入れる
node scripts/android-names.mjs        # 題名を変えた時：20言語のアプリ名を書き直す
python3 scripts/icons.py && node scripts/icons.cjs   # アイコンを変えた時
node scripts/store/shots.cjs          # ストアの画像（20言語）を撮り直す。1 や b で場面だけ
node scripts/store/listings.mjs        # 掲載文の文字数を確かめて listings.json にまとめる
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

## ライセンス

All rights reserved. 著作権はテックジム株式会社に帰属します。無断での複製・改変・再配布、Web サイトやアプリとしての公開を禁止します。テックジムの受講生が学習目的で複製・改変することは許可します（商用利用は不可）。詳しくは `LICENSE`。同梱の three.js は MIT License です（`vendor/three.LICENSE`）。
