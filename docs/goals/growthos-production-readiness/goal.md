# YYBC GrowthOS Lite Production Readiness

## Original Request

YYBC GrowthOS LiteをMVPから本番向けに引き上げる。ユーザー提供のPhase 1-9を保持し、実データ集計、計測検証、AI Reports本番化、認証運用、abuse対策、オンボーディング、通知、ラベル管理、本番運用まで進める。

## Interpreted Outcome

YYBC GrowthOS Liteが、本番ユーザーに出せる最小運用品質を持つ状態になる。DashboardはTinybird実集計を表示し、Project Settingsで計測導入状態を診断でき、AI ReportsはWorkers AIへ集計済みschemaだけを渡し、認証・通知・ingest security・運用docsが本番向けに整う。

## Input Shape

existing_plan

## Authority

requested

## Goal Oracle

このgoalのPMは、各Phaseの実装receiptと検証結果をもとに、以下を満たすまで完了にしない。

- `pnpm check` と `pnpm build` が通る。
- `tinybird build` が通る、またはcredential/remote依存のみ未検証として明確にblocked receiptがある。
- Tinybird datasource / pipe schemaが本番event schemaに合っている。
- `/e` がvalid eventを受理し、invalid key / invalid origin / PII疑いpayloadを拒否する。
- Dashboard Summary / CTA / Form / CVRがTinybird実集計を使う。mockはfallbackまたはdev-only。
- Project Settingsでタグ設置、最後のevent、allowed domain mismatch、invalid key、rejected payload、Tinybird送信状態を確認できる。
- AI Reportsは固定集計schemaのみをWorkers AIに渡し、raw eventを渡さない。
- Email verification / password reset / verification resendが動く。
- Client bundle / tracker / HTMLに `TINYBIRD_TOKEN`、`RESEND_API_KEY`、`DATABASE_AUTH_TOKEN` が出ない。
- README/docsにpreview/production、Turso migration、Tinybird deploy、Workers AI binding、監視確認の手順がある。

## Non-Negotiable Constraints

- AGENTS.md、requirements.md、docs/security.md、docs/db.md、goal/MVP_CHECKLIST.mdを正として扱う。
- pnpm / SvelteKit / Tailwind / shadcn-svelte / Cloudflare Workers / Turso / Drizzle / Better Auth / Resend / Tinybird / Workers AI 前提。
- MVP外機能を無制限に増やさない。
- 個人情報、input値、textarea値、select値、innerText、cookie、localStorage、sessionStorageを収集しない。
- Raw EventをLLMへ渡さない。
- Tinybird Token、Resend API Key、Turso Tokenをclient bundle / tracker / HTMLへ出さない。
- Billing / Stripe、Team管理、Slack / HubSpot / Google Sheets / CRM連携、A/Bテスト、ヒートマップ、セッションリプレイ、独自ドメイントラッカー、過度な難読化は実装しない。

## Existing Plan Facts To Preserve

1. Phase 1: Tinybird実データ集計
2. Phase 2: 計測検証画面
3. Phase 3: AI Reports本番化
4. Phase 4: 認証・アカウント運用
5. Phase 5: Security / abuse対策
6. Phase 6: オンボーディング
7. Phase 7: 通知
8. Phase 8: ラベル管理
9. Phase 9: 本番デプロイ/運用

## Likely Misfire To Avoid

画面やdocsだけを増やして「本番向け」と見なすこと。実際にはTinybird実集計、ingest rejection evidence、secret非露出、auth/email verification、Workers AI payload安全性、運用手順の検証が必要。

## Current Tranche

このGoalBuddy runは、まずPhase 1-2を実装可能な安全sliceに分解し、Tinybird実集計接続とProject Settings導入診断の最初の本番化sliceを完了する。その後、Phase 3-9へ順次進める。

## Starter Command

`/goal Follow docs/goals/growthos-production-readiness/goal.md.`
