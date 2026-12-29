# nomoca（ノモカ）開発の引き継ぎ

最終更新: 2026-12-29

プロジェクトの場所: `~/Documents/Claude/nomoca`（このフォルダ直下がアプリ本体）

## ユーザーについて（最重要）

- IT初心者。**返答は必ず日本語**で、専門用語には簡単な説明を（）で添える
  - 前のセッションでは英語で返してしまい、何度も「日本語にして」と言われた。長いまとめを書くときほど注意
- ブラウザでの設定など**ユーザー自身の操作が必要な手順は、1つずつ確認しながら**案内する（まとめて全部出さない）
- 同じフォルダを別のチャットで同時に編集しないよう注意（前回、別チャットの変更と衝突した）

## コンセプト

飲み会で各自が飲んだお酒の「種類」を記録し、みんなで目標の種類数をめざすWebアプリ。
Walica（walica.jp、割り勘サービス）の飲み会版。会員登録不要・URLを知っている人は誰でも参加できる。

## モード（飲み会を始めるときに選ぶ）

- **種類モード**（`kinds`・初期設定）: 下の「ルール」のとおり。`mode` が無い昔の飲み会もこれとして扱う
- **杯数モード**（`cups`）: 杯数だけを数える。被りによるノーカウントは無い
  - 「1杯追加する」ボタンだけで記録できる。お酒の名前の入力は任意（未入力なら `drinkName` は空文字）。名前は履歴と自分の記録に出るだけで、数え方には影響しない
  - 目標は全員の合計杯数、ランキングは飲んだ杯数順、履歴は新しい順に「◯杯目・誰・お酒の名前・時刻」

## ルール（ユーザーと決めた仕様・種類モード）

- **表記は「銘柄」ではなく「種類」**で統一する
- **みんなの目標**: 開始時に目標の種類数（例: 100）を決める。全員分を合わせたユニークな種類数で進み具合を表示し、「クリアまであと◯種類」をリアルタイム表示。他の人と被った種類は増えない
- **個人ランキング**: 点数は「一番乗りした種類の数」。先に同じ種類を飲んだ人がいれば、後から飲んだ人の点数には入れない（全員の点数の合計＝みんなの種類数）。杯数は別途すべて記録・表示
  - 一番乗りした人の記録が取り消されたら、次に飲んだ人が一番乗り扱いになる
- **同じ種類の判定**: 全角/半角・大文字/小文字・空白の違いは無視（「獺祭」と「獺 祭」は同じ）
- **飲んだかチェック**: 入力欄に名前を入れると、送信前に「まだ誰も飲んでいない（今飲めばNo.◯）」か「No.◯で◯◯さんが一番乗り済み・飲んだ人一覧」かを表示
- **履歴**: 最初に飲まれた順に No.1 から、種類・一番乗りの人・あとから飲んだ人・時刻を表示
- **参加者の名前変更・削除**: 誰でも可能。変更先がすでにいる名前なら記録を統合。変更・削除された本人の端末は自動で新しい名前に切り替わる／ニックネーム入力に戻る
- 参加者の識別はニックネーム（ブラウザの localStorage に飲み会ごとに保存）

## 技術構成

- Next.js 16（App Router、TypeScript、Tailwind CSS v4）※ `AGENTS.md` のとおり、書く前に `node_modules/next/dist/docs/` を確認すること
- Firebase Realtime Database（リアルタイム同期）
- デザイン: **Material Design 3**（https://m3.material.io/）＋ **Lucide アイコン**（`lucide-react`）
  - 色はビールの琥珀色 `#F2A516` から material-color-utilities（Tonal Spot）で生成。ダークモード対応
  - M3 の部品は `components/ui/m3.tsx` に自作（Button / IconButton / Card / TextField / Chip / SegmentedButtons / LinearProgress / Tabs / Dialog / Snackbar / TopAppBar）
  - 文字サイズ・角丸・影などのトークンは `app/globals.css`
- ホスティング予定: Vercel

## ファイル構成

| ファイル | 役割 |
|---|---|
| `app/page.tsx` | トップ画面（飲み会名＋目標種類数を入れて開始） |
| `app/session/[id]/page.tsx` | 飲み会画面の入口（`SessionView` を表示） |
| `app/layout.tsx` | 全体の枠・フォント（Roboto＋Noto Sans JP）・フッター広告枠 |
| `components/SessionView.tsx` | 飲み会画面本体（記録フォーム、飲んだかチェック、タブ、スナックバー、自分の記録） |
| `components/TeamGoal.tsx` | みんなの目標カード・目標変更ダイアログ・目標入力欄（トップと共用） |
| `components/Ranking.tsx` | 個人ランキング・名前変更/削除ダイアログ |
| `components/CupMode.tsx` | 杯数モードの記録ボタンと履歴 |
| `components/RecorderHeader.tsx` | 「◯◯さんとして記録中」の表示（両モード共用） |
| `components/KindHistory.tsx` | 種類の履歴（No.1〜） |
| `components/NicknameForm.tsx` | 参加（ニックネーム入力） |
| `components/ShareButton.tsx` | URL共有（スマホは共有メニュー、PCはコピー） |
| `components/DemoBanner.tsx` | Firebase未設定時の「デモモード」表示 |
| `components/AdSlot.tsx` | Google AdSense の広告枠（環境変数が未設定なら何も表示しない） |
| `lib/store.ts` | データの読み書き。Firebase未設定なら localStorage で動くデモモード |
| `lib/ranking.ts` | ランキング・履歴・種類の判定（`normalizeDrinkName`） |
| `lib/firebase.ts` | Firebase 初期化 |
| `lib/useLocalStorage.ts` | localStorage を読み書きするフック |
| `database.rules.json` | Firebase のセキュリティルール（匿名で読み書き可） |
| `.env.example` | 環境変数の見本（`.env.local` にコピーして使う） |

## データ構造（Firebase Realtime Database）

```
sessions/
  {sessionId}/            ← nanoid(8)
    name: "飲み会名"
    createdAt: タイムスタンプ
    mode: "kinds" | "cups" ← 数えるもの（無ければ kinds）
    goal: 50               ← 目標の種類数（杯数モードでは合計杯数）
    drinks/
      {autoId}/
        nickname: "参加者名"
        drinkName: "飲んだお酒"  ← 杯数モードでは空文字のこともある
        timestamp: タイムスタンプ
    renamed/
      {エンコードした旧名}: "新名"   ← 名前変更された本人の端末を追従させる
    removed/
      {エンコードした名前}: true     ← 削除された本人の端末をリセットする
```

名前をキーにするときは `encodeURIComponent` ＋ `.` → `%2E`（Firebase のキーに使えない文字を避けるため）。

## 動かし方

```bash
npm install
npm run dev
```

http://localhost:3000 で確認。`.env.local` が無いとデモモード（データはそのブラウザ内だけ）で動く。

本番のデータに触らず試すときは `.claude/launch.json` の `nomoca-demo`（ポート3100・デモモード）を使う。

## 進捗

- [x] アプリ本体の実装（上記の機能すべて）・M3デザインへの作り直し
- [x] `npm run build`・型チェック・lint が通ることを確認済み
- [x] プレビューでスマホ幅・ライト/ダーク両方を確認済み
- [x] Firebase ステップ1: プロジェクト作成（ユーザー完了）
- [x] Firebase ステップ2: Realtime Database の有効化（完了。プロジェクト名「Sake-Zukan」、ID `sake-zukan-47a3b`）
  - URL: `https://sake-zukan-47a3b-default-rtdb.asia-southeast1.firebasedatabase.app`
- [x] Firebase ステップ3（完了・公開済みを確認）: セキュリティルールを `database.rules.json` の内容に書き換えて公開
- [x] Firebase ステップ4（`.env.local` 作成済み・Firebase への保存を確認済み。ウェブアプリ名「alcohol」）: ウェブアプリを登録して firebaseConfig（apiKey / authDomain / projectId）を取得 → `.env.local` を作成 → デモモード表示が消え、2つのブラウザでリアルタイム同期することを確認
- [x] 2つのブラウザでのリアルタイム同期をユーザーと確認済み（テスト用の飲み会 `YG_VTLSi`「接続テスト」が Firebase に残っている）
- [x] GitHub リポジトリ作成（ユーザー作成済み: https://github.com/akio1224ys/nomoca 、公開リポジトリ）・`git init`・初回コミット
  - コミットの作者は `akio1224ys <akio1224ys@users.noreply.github.com>`（メールアドレスを公開しないため）
- [x] GitHub への push（GitHub CLI `gh` を Homebrew で導入し、akio1224ys でログイン済み。以後は `git push` だけでOK）
- [x] Vercel と連携してデプロイ（環境変数 `NEXT_PUBLIC_FIREBASE_*` を Vercel にも設定）
  - 公開URL: **https://nomoca.vercel.app** （Vercel チーム「aki」Hobby プラン、プロジェクト名 nomoca）
  - GitHub の main に push すると自動で再公開される。Vercel の GitHub アプリは nomoca リポジトリのみ許可
  - 公開版で Firebase に接続できていることを確認済み
- [x] 杯数モードの追加・公開（2026-12-29。公開サイトで Firebase への記録を確認済み。テスト用の飲み会 `kXiZYFJE`「公開テスト（杯数）」が Firebase に残っている）
- [x] 飲み会を開くとき、まれに「読み込み中…」のまま止まる問題への対策（2026-12-29 公開）
  - Firebase への接続自体がまれに止まる（アプリを通さなくても起きる）。最初のデータが届くまで 4秒 → 8秒 → 16秒 → 30秒 の間隔で自動でつなぎ直す（`lib/store.ts` の `reconnectUntilStopped`）
  - 4秒たっても開かないときは、説明と「再読み込み」ボタンを出す（`SessionView.tsx` の `LoadingScreen`）
  - 通信をわざと止めて確認済み（修正前は20秒待っても開かず、修正後は約5秒で開く）
- [ ] **デザインの修正（ここから再開）**: ユーザーが公開後にやりたいと言っている。内容はまだ聞いていない
- [ ] 広告（Google AdSense）: 公開後に対応
  - `*.vercel.app` では審査に通りにくいため、独自ドメインが必要になる可能性が高い
  - プライバシーポリシーのページが必要
  - 飲酒を促す内容は広告が制限される可能性があることをユーザーに説明済み。「お酒は20歳になってから、ほどほどに」の表示は残す
  - 審査に通ったら `NEXT_PUBLIC_ADSENSE_CLIENT` と `NEXT_PUBLIC_ADSENSE_SLOT_FOOTER` を設定すればフッターに表示される

## 補足

- セキュリティルールは「URLを知っていれば誰でも読み書き可」。飲み会用途なので許容しているが、将来的に荒らし対策（書き込み内容の検証など）を検討してもよい
- 幹事だけが名前変更・削除できるようにする案はユーザーに提示済み（未回答）
