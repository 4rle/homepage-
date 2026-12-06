# 文化祭案内システム

学校・文化祭実行委員向けのアプリ紹介サイトです。ホームから、8本の解説記事、利用申込フォーム、メールでのお問い合わせに進めます。公開連絡先は zbdit94s@gmail.com です。

## 手元で表示する

Node.js 22.13以降を使用します。追加のパッケージは不要です。

```sh
npm run build
npm test
npm run preview
```

表示された http://127.0.0.1:4174/ を開きます。ローカルプレビューはSQLiteのメモリ上に申込を保存し、停止すると消去します。本番の受付担当者には届きません。

## Cloudflare Pagesで公開する

1. Cloudflareの「Workers & Pages」で **Pages** を選び、GitHubの `4rle/homepage-` を接続します。
2. 本番ブランチは `main`、フレームワークは **None**、ビルドコマンドは `npm run build`、ビルド出力は `dist`、ルートディレクトリはリポジトリ直下です。ビルド環境のNode.jsを22.13以降にします。
3. CloudflareでD1データベース（例 `festival-applications`）を作成します。D1のConsoleで、このリポジトリの [schema.sql](./schema.sql) にある2つのSQL文を順に実行します。再実行できます。
4. Pagesプロジェクトの **Settings → Bindings** から本番環境に **D1 database** を追加します。変数名は `APPLICATIONS_DB` にし、作成したDBを選びます。プレビュー公開でも受付を試す場合はプレビュー環境にテスト用DBを割り当て、同じスキーマを適用します。
5. 設定を保存して再デプロイします。Pagesはリポジトリ直下の `functions/api/apply.js` を `/api/apply` として配信します。`dist` だけを静的ホスティングに載せる方法では申込は保存できません。
6. 本番URLの `/apply/` から確認用の申込を1件送信し、画面の受付番号とD1の行が一致することを確認してください。

[Cloudflare Pagesのビルド設定](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [D1バインディング](https://developers.cloudflare.com/pages/functions/bindings/#d1-databases)

## 届いた申込を確認する

CloudflareのD1 Consoleで以下を実行します。作成時刻はUTCです。

```sql
SELECT created_at, id, school, contact_name, email, festival_date, message
FROM applications
ORDER BY created_at DESC;
```

担当者が返信先メールアドレスへ連絡し、学校への利用案内を行います。申込の登録、メール返信、文化祭アプリの運営者登録は別の手続きです。自動送信メールや公開の申込一覧はありません。D1の閲覧権限は受付担当者に限定し、対応後の保管期間は運営側で決めてください。

## 編集する場所

| ファイル | 内容 |
| --- | --- |
| `build.mjs` | ホーム、ブログ、記事、申込フォーム、共通ナビゲーション |
| `articles.mjs` | 各記事の本文・見出し・分類・画面例 |
| `assets/` | CSS、ブラウザー用JavaScript、練習用データを表示した実アプリのスクリーンショット（WebP） |
| `functions/api/apply.js`, `schema.sql` | 申込入力の検証とD1保存 |
| `scripts/preview.mjs`, `test/` | ローカルプレビューと申込処理のテスト |

編集後は再ビルドします。`dist/` は生成物です。ブログの画像には練習画面を使用しています。利用申込データは文化祭アプリのFirebaseと独立しています。

ホームの仮背景は Marcel Strauß 撮影のステージ写真です。[写真の配布ページ](https://unsplash.com/photos/ubwn8GI9-2o) · [Unsplash License](https://unsplash.com/license)。PC用と縦画面用は assets/festival-stage.webp と assets/festival-stage-mobile.webp に収録しています。


## アプリ内ブログとの同期

本文は `articles.mjs`、実画面は `assets` で管理します。記事の更新日も確認します。紹介サイトのルートで次を実行すると、紹介サイトを再構築し、同じ本文と画像を指定したアプリの public/blog に書き出します。アプリ版では利用申込リンクを省き、来場者画面への戻り方を表示します。

```powershell
node scripts/sync-app-blog.mjs "$HOME/programing/festival-service"
```

両サイトの配信は別途行います。
