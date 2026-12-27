# Google Play ストア掲載情報

登録は techgymjp/play-publisher の Actions（「Upload store listing」→「Release to Google Play」）から行います。手で貼り付ける必要はありません。

| もの | 場所 |
| --- | --- |
| 掲載文（20 言語。1 行目＝アプリ名、2 行目＝簡単な説明、その下＝詳しい説明 3,000〜4,000 字） | `listings/<言語コード>.txt` → `node scripts/store/listings.mjs` で `listings/listings.json` |
| スクリーンショット（1080×1920・各 8 枚）とフィーチャーグラフィック（1024×500） | `play/<言語コード>/` ← `node scripts/store/shots.cjs`（言葉は `shot-text.json`） |
| アイコン（512×512） | `play/icon-512.png` |
| リリースノート | `release-notes.json` |

## Play Console の画面で、最初に一度だけ入れるもの

- アプリの作成：名前「人間タワー：肩に登って頂上をめざす3Dゲーム」／ 既定の言語 日本語 ／ ゲーム ／ 無料 ／ パッケージ名 `jp.techgym.castell`
- カテゴリ：アーケード ／ 広告を含む：はい ／ ターゲット：13 歳以上 ／ アプリのアクセス権：制限なし
- 広告 ID：使用する（広告・アナリティクス）
- データセーフティ：アプリ自体は個人情報を集めない。AdMob が広告 ID とアプリの操作を、広告・アナリティクス目的で収集・共有。通信は暗号化
- プライバシーポリシー：https://techgym.jp/privacy-policy/

題名の商標は未確認です。同じ名前・似た名前のアプリと商標は、公開の前に確かめてください。
