# MVP_CHECKLIST.md

## Foundation
- [x] pnpm前提でプロジェクトが動く
- [x] SvelteKitが起動する
- [x] Tailwind CSSが使える
- [x] shadcn-svelteが使える
- [x] Cloudflare adapter設定がある
- [x] `.env.example`が整備されている

## Auth
- [x] Better Authが設定されている
- [x] サインアップ画面がある
- [x] サインイン画面がある
- [x] ログアウトできる
- [x] 未ログイン時に管理画面へ入れない
- [x] セッション取得処理がある

## Database
- [x] Drizzle設定がある
- [x] Turso接続設定がある
- [x] users/organizations/projects/tracking_keys/conversion_rules/ai_reportsのschemaがある
- [x] migrationコマンドがREADMEに記載されている

## Project
- [x] Organizationを作成できる
- [x] Projectを作成できる
- [x] site_urlを登録できる
- [x] allowed_domainsを登録できる
- [x] Tracking Keyを発行できる
- [x] Tracking Keyをハッシュ保存している
- [x] JSタグを表示できる
- [x] Project Settings画面がある

## Tracker
- [x] Tracker JSが存在する
- [x] page_viewを計測する
- [x] cta_clickを計測する
- [x] form_viewを計測する
- [x] form_startを計測する
- [x] field_focusを計測する
- [x] submit_attemptを計測する
- [x] sendBeaconを優先している
- [x] fetch keepalive fallbackがある
- [x] input値を収集していない
- [x] textarea値を収集していない
- [x] URL queryはUTMのみ許可している

## Worker
- [x] Ingest Workerが存在する
- [x] Tracking Keyを検証している
- [x] Origin/Refererを検証している
- [x] 不正イベントを拒否している
- [x] PII混入リスクを除去している
- [x] TinybirdへWorker経由で送信している
- [x] Tinybird Tokenをブラウザへ出していない

## Dashboard
- [x] Summary画面がある
- [x] PV/CV/CVRを表示する
- [x] CTA Analysis画面がある
- [x] CTA別クリック数を表示する
- [x] Form Analysis画面がある
- [x] フォームファネルを表示する
- [x] 期間フィルターがある
- [x] ローディングUIがある
- [x] エラーUIがある

## AI Reports
- [x] AI Reports画面がある
- [x] レポート一覧を表示する
- [x] レポート詳細を表示する
- [x] 手動生成APIがある
- [x] AIには集計済みデータのみ渡す設計になっている
- [x] 生成レポートをTursoに保存する

## Quality
- [x] `pnpm check`が通る
- [x] `pnpm build`が通る
- [x] READMEに起動手順がある
- [x] READMEに環境変数説明がある
- [x] READMEにデプロイ方針がある
- [x] MVP外機能を実装していない
