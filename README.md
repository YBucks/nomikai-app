# 飲み会アプリ(Capacitor版)

`www/index.html` が本体です(飲みゲーモード + 会話モード)。広告は `www/ads.js` が窓口で、
ブラウザではダミー広告、アプリではAdMobが動きます。

## いまの状態

| 項目 | 状態 |
|---|---|
| アプリ本体(ブラウザ版) | 完成。スマホで確認済み |
| AdMob連携 | 組み込み済み。いまは **Googleのテスト用ID**(収益は出ない) |
| アイコン・スプラッシュ | 仮のルーレット絵を `assets/` に用意 |
| iOS / Androidのビルド設定 | `codemagic.yaml` に用意。**実際のビルドは未実行** |
| ストア公開 | 未。Developer登録後 |

## 手順(Windows PC)

### 1. GitHubに上げる
1. このフォルダ一式を、GitHub Desktopで新しいリポジトリ(例: `nomikai-app`)として追加して push する
2. `node_modules` は入れない(`.gitignore` で除外済み)

### 2. Androidで先に動作確認する(登録不要・無料)
1. [Codemagic](https://codemagic.io) にGitHubでログインし、リポジトリを追加
2. ワークフロー **Android テスト用APK** を実行
3. 完成した `.apk` をAndroidスマホに入れる(「提供元不明のアプリ」を許可)
4. バナーとテスト広告(リワード)が出ること、広告を最後まで見たときだけお題が増えることを確認

### 3. iOSで配信する(Apple Developer Program が必要)
1. Apple Developer Program に登録(年額)。これが無いとiPhoneに入れる・TestFlightに出すことはできません
2. App Store Connect で新規アプリを作成(Bundle ID は `codemagic.yaml` の `com.ybucks.nomikai` か、好きなものに変更)
3. App Store Connect の「ユーザとアクセス」でAPIキーを作り、Codemagic の Teams → Integrations に登録
4. `codemagic.yaml` の `<...>` の3か所を自分の値に置き換える
5. ワークフロー **iOS リリース** を実行 → TestFlight に自動アップロード
6. 実機で確認してから、App Store Connect で審査に提出

### 4. 本番の広告IDに切り替える(公開直前)
1. AdMob でアプリを登録(iOS/Android別)し、バナーとリワードの広告ユニットを作る
2. `www/ads.js` の `USE_TEST_ADS` を `false` にして、`REAL_IDS` を自分のIDに書き換える
3. `codemagic.yaml` の `ADMOB_IOS_APP_ID` / `ADMOB_ANDROID_APP_ID` を、自分の「アプリID」(`~` が付く方)に書き換える
4. テストIDのまま公開すると収益が一切入りません。逆に、開発中に本番IDで自分が広告を押すとアカウント停止の原因になります

## 審査で気をつける点

- **お酒の扱い**: Appleのガイドラインは「過度な飲酒を助長するアプリ」を認めていません。飲みゲーアプリは審査で止まる可能性があります。「20歳未満は不可」「無理な飲酒は禁止」の注意書きを維持し、年齢制限(17+以上)で申告してください
- **プライバシーポリシーのURL**が必須です(広告で端末情報を使うため)。GitHub Pagesなどで簡単なページを作れます
- AdMobのトラッキング許可ダイアログは、iOSでは自動で出る設定にしてあります
- アイコンは仮です。差し替える場合は `assets/icon-only.png`(1024×1024、透過なし)を置き換えてください

## 変更するとき
お題や画面を変えたいときは `www/index.html` を編集して push すれば、次のビルドに反映されます。
