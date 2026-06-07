# PLAN.md

## Current Plan

1. 現在のプロジェクト構成、依存関係、既存Auth/DB雛形を確認する
2. `goal/MVP_CHECKLIST.md`を主完了基準として、Team/BillingなどMVP外を作らない方針を固定する
3. Better Auth用schemaとGrowthOS用schemaをDrizzleで整備する
4. Organization / Project / Tracking Key / CV rule / AI reportのserver処理を実装する
5. 認証画面、未ログイン保護、管理画面共通レイアウトを実装する
6. Project作成、JSタグ表示、Project Settingsを実装する
7. Tracker JSを実装し、input値・textarea値・select値・innerText・任意queryを送らない設計にする
8. Ingest Worker互換の`/t.js`と`/e`を実装し、Tracking Key/Origin/Event/PIIを検証してTinybirdへWorker経由送信する
9. Summary / CTA Analysis / Form Analysis / AI Reports画面とAPIを実装する
10. `.env.example`、`docs/db.md`、`docs/security.md`、READMEをMVP運用向けに更新する
11. `pnpm install` / `pnpm check` / `pnpm build`とコード検索でPrivacy/Securityを検証する
12. 検証済み項目だけ`goal/MVP_CHECKLIST.md`を[x]に更新する

## Rule
作業中に計画が変わった場合は、このファイルを更新する。
