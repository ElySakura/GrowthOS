# GOAL.md

## Goal
YYBC GrowthOS LiteのMVPを、`docs/requirements.md`に基づいて実装する。

最終状態は、B2B企業がJSタグを1本設置し、PV/CTAクリック/フォーム行動/CVを計測でき、管理画面でSummary・CTA分析・フォーム分析・AI週次レポートを確認できる状態とする。

## Must Build
- SvelteKit管理画面
- Better Auth認証
- Turso + DrizzleのDB設計
- Organization / Project管理
- Tracking Key発行
- JSタグ発行画面
- 軽量Tracker JS
- Cloudflare Ingest Worker
- Tinybird連携
- Summary Dashboard
- CTA Analysis
- Form Analysis
- AI Reports
- Project Settings
- README更新

## Constraints
- pnpmを使う
- input値、textarea値、自由テキスト、個人情報を収集しない
- URL queryはUTMのみ保存する
- Tinybird Tokenをブラウザへ公開しない
- Tracking KeyはDBに平文保存しない
- MVP外機能を追加しない
- 過度な難読化や偽装配信を実装しない
- 既存の要件から大きく外れた独自仕様を追加しない

## Verification
以下が通れば完了とする。

- `pnpm install` が成功する
- `pnpm check` が成功する
- `pnpm build` が成功する
- 主要ルートが存在する
- 認証画面が存在する
- Project作成ができる
- Tracking KeyとJSタグを発行できる
- Trackerがpage_view/click/form/submit_attemptを送信できる
- Ingest Workerがイベントを検証できる
- Tinybird連携コードが存在する
- Summary/CTA/Form/AI Reports画面が存在する
- input値を送信しないことがコード上確認できる
- `goal/MVP_CHECKLIST.md`の全項目が[x]になっている

## Iteration Policy
作業前に`goal/PLAN.md`を更新する。
各実装ステップ後に`goal/LOG.md`へ、実施内容・結果・次の方針を追記する。
作業中の疑問や後回し事項は`goal/NOTES.md`へ追記する。
チェック完了ごとに`goal/MVP_CHECKLIST.md`を[x]に更新する。

## Stop Condition
以下のどれかに該当したら停止し、状況を報告する。

- 必須の環境変数や外部サービス情報がなく進められない
- `pnpm check`または`pnpm build`が解消不能
- 要件同士が矛盾している
- 外部APIの仕様確認が必要
- セキュリティ上危険な実装が必要になった

停止時は、未完了項目、試したこと、失敗理由、次に必要な入力を`goal/LOG.md`に記録する。