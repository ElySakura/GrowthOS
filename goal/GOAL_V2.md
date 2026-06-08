## Critical Migration Rule

This is a migration/refactor task, not a rewrite task.

Do not delete the current dashboard implementation and rebuild it from scratch.
Move existing files carefully, update imports, update package boundaries, and preserve behavior.
Before moving files, inspect the existing structure and write a migration plan to `goal/PLAN.md`.

# GOAL: YYBC GrowthOS Liteを安全にモノレポへ移行する

現在実装済みのダッシュボード、認証、DB、イベント計測、API、設定、UIを壊さずに、YYBC GrowthOS Liteを適切なpnpm workspaceモノレポ構成へ移行してください。

## 最重要方針

既存実装を削除・作り直しせず、現在動いている機能を保ったまま移動・整理・参照修正を行うこと。

以下を厳守してください。

- MVP外の新機能を追加しない
- UIデザインを勝手に大きく変更しない
- 既存のダッシュボード画面を壊さない
- 既存のルーティングを可能な限り維持する
- 認証・DB・環境変数・型定義を分散させず整理する
- Tinybird前提コードがある場合は、Cloudflare Queues / R2 / Turso集計へ移行できる形に整理する
- input値、textarea値、自由テキスト、個人情報を収集しない
- URL queryはUTMのみ保存する
- Tracking KeyはDBに平文保存しない
- ブラウザに秘密鍵、Tinybird Token、Turso Token、R2 Secret、Queue設定を公開しない
- 作業ごとに `goal/LOG.md` を更新する
- 完了項目は `goal/MVP_CHECKLIST.md` を `[x]` にする

---

## 目標ディレクトリ構成

最終的に以下の構成へ移行してください。

```txt
.
├─ apps/
│  ├─ web/
│  │  ├─ src/
│  │  ├─ static/
│  │  ├─ svelte.config.js
│  │  ├─ vite.config.ts
│  │  ├─ wrangler.jsonc
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  │
│  └─ api/
│     ├─ src/
│     │  ├─ index.ts
│     │  ├─ routes/
│     │  │  ├─ auth.ts
│     │  │  ├─ projects.ts
│     │  │  ├─ tracking.ts
│     │  │  ├─ analytics.ts
│     │  │  └─ ingest.ts
│     │  ├─ queue/
│     │  │  ├─ producer.ts
│     │  │  └─ consumer.ts
│     │  ├─ services/
│     │  │  ├─ auth.ts
│     │  │  ├─ tracking-key.ts
│     │  │  ├─ analytics.ts
│     │  │  ├─ r2.ts
│     │  │  └─ turso.ts
│     │  └─ middleware/
│     │     ├─ auth.ts
│     │     ├─ tenant.ts
│     │     └─ security.ts
│     ├─ wrangler.jsonc
│     ├─ package.json
│     └─ tsconfig.json
│
├─ packages/
│  ├─ db/
│  │  ├─ src/
│  │  │  ├─ schema.ts
│  │  │  ├─ client.ts
│  │  │  └─ index.ts
│  │  ├─ drizzle.config.ts
│  │  ├─ migrations/
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  │
│  ├─ shared/
│  │  ├─ src/
│  │  │  ├─ types.ts
│  │  │  ├─ events.ts
│  │  │  ├─ validation.ts
│  │  │  └─ constants.ts
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  │
│  └─ tracker/
│     ├─ src/
│     │  └─ index.ts
│     ├─ package.json
│     ├─ tsconfig.json
│     └─ vite.config.ts
│
├─ docs/
│  ├─ requirements.md
│  └─ architecture.md
│
├─ goal/
│  ├─ PLAN.md
│  ├─ LOG.md
│  ├─ NOTES.md
│  └─ MVP_CHECKLIST.md
│
├─ package.json
├─ pnpm-workspace.yaml
├─ turbo.json
├─ tsconfig.base.json
├─ .env.example
├─ README.md
└─ AGENTS.md
```

---

## 各app/packageの責務

### apps/web

SvelteKit管理画面を配置する。

担当範囲:

- ログイン / サインアップ画面
- Organization管理
- Project管理
- Tracking Key表示
- JSタグ発行画面
- Summary Dashboard
- CTA Analysis
- Form Analysis
- AI Reports
- Project Settings

注意:

- DBへ直接アクセスしすぎない
- 秘密情報をブラウザに出さない
- 基本的に `apps/api` のHono APIを叩く
- SvelteKit Server Routesを使う場合も、秘密情報の扱いに注意する
- 既存UIをなるべく維持する

---

### apps/api

Hono Workerを配置する。

担当範囲:

- Better Auth API
- Organization / Project API
- Tracking Key発行API
- Analytics API
- Ingest API
- Cloudflare Queues producer
- Cloudflare Queues consumer
- Turso aggregate更新
- R2 raw event保存

注意:

- Ingest APIでは必ずイベント検証を行う
- Tracking Keyはhash化して検証する
- input値、textarea値、自由テキストは受け取らない
- URL queryはUTMだけ保存する
- APIレスポンスに秘密情報を含めない
- CORSを適切に制限する
- 管理画面APIとIngest APIの認証方式を分ける

---

### packages/db

Turso + DrizzleのDB定義を配置する。

担当範囲:

- Drizzle schema
- DB client
- migrations
- seedが必要なら最小限

含めるべき主なテーブル:

- users / sessions / accounts / verification
- organizations
- organization_members
- projects
- tracking_keys
- sites
- cta_events_aggregates
- form_events_aggregates
- daily_metrics
- ai_reports

注意:

- 生イベントを大量にTursoへ入れない
- TursoはアプリDB + 集計済み指標用
- 生イベントはR2へ保存する
- tracking keyは平文保存しない

---

### packages/shared

web/api/trackerで共有する型・バリデーションを配置する。

担当範囲:

- Event type
- Analytics response type
- Project type
- Tracking event schema
- UTM extraction helper
- privacy-safe event validation

含めるイベント:

- page_view
- cta_click
- form_start
- form_submit_attempt
- conversion

禁止:

- input value
- textarea value
- arbitrary text
- email
- phone
- name
- address
- free-form user-entered data

---

### packages/tracker

顧客サイトに設置する軽量JSタグを配置する。

担当範囲:

- page_view送信
- CTAクリック計測
- form_start計測
- submit_attempt計測
- conversion送信
- UTMのみ抽出
- 入力値を絶対に収集しない

出力例:

```html
<script async src="https://cdn.example.com/tracker.js" data-yybc-key="PUBLIC_TRACKING_KEY"></script>
```

注意:

- 軽量にする
- 依存を増やしすぎない
- DOM監視は最小限
- 過度な難読化やAdBlock回避偽装はしない
- 個人情報を収集しないことをコード上で明確にする

---

## 移行手順

以下の順番で作業してください。

### Step 1: 現状把握

まず現在のファイル構成、package.json、SvelteKitルート、API、DB、環境変数、ビルド設定を確認する。

`goal/PLAN.md` に移行計画を記録する。

確認項目:

- 現在のダッシュボード画面
- 現在のAPI実装
- 現在のDB schema
- 現在の認証実装
- 現在のtracking実装
- 現在のenv名
- 現在のbuild/checkコマンド

---

### Step 2: pnpm workspace化

ルートに以下を作成・修正する。

- `pnpm-workspace.yaml`
- root `package.json`
- `turbo.json`
- `tsconfig.base.json`

root package scripts例:

```json
{
	"scripts": {
		"dev": "turbo dev",
		"check": "turbo check",
		"build": "turbo build",
		"lint": "turbo lint",
		"db:generate": "pnpm --filter @yybc/db db:generate",
		"db:migrate": "pnpm --filter @yybc/db db:migrate"
	}
}
```

workspace package名は以下に統一する。

```txt
@yybc/web
@yybc/api
@yybc/db
@yybc/shared
@yybc/tracker
```

---

### Step 3: SvelteKitを apps/web へ移動

現在のSvelteKit実装を `apps/web` へ移動する。

移動対象:

- `src/routes`
- `src/lib`
- `static`
- `svelte.config.js`
- `vite.config.ts`
- SvelteKit用tsconfig
- Cloudflare adapter設定
- wrangler設定

修正対象:

- import path
- env参照
- package dependencies
- build/check scripts
- API endpoint参照

注意:

- 既存画面の見た目を壊さない
- 主要ルートを維持する
- ダッシュボード画面が残っていることを確認する

---

### Step 4: Hono API Workerを apps/api へ作成

`apps/api` にHono Workerを作成する。

最低限必要なルート:

```txt
GET  /health
POST /auth/*
GET  /me

GET  /organizations
POST /organizations

GET  /projects
POST /projects
GET  /projects/:projectId
PATCH /projects/:projectId

POST /projects/:projectId/tracking-keys
GET  /projects/:projectId/tracking-snippet

GET  /analytics/summary
GET  /analytics/cta
GET  /analytics/forms
GET  /reports/weekly

POST /ingest
```

必要であれば既存APIをこの構成に移す。

---

### Step 5: DBを packages/db へ移動

Drizzle schema、client、migrationsを `packages/db` に移動する。

`@yybc/db` から以下をexportする。

```ts
export * from './schema';
export * from './client';
```

apps/web と apps/api は `@yybc/db` を参照する。

注意:

- schemaを重複させない
- migrationの場所を統一する
- Turso接続情報はserver/worker側だけで使う

---

### Step 6: shared typesを packages/shared へ移動

イベント型、API型、共通validationを `packages/shared` に移動する。

最低限、以下を定義する。

```ts
type TrackingEventType =
	| 'page_view'
	| 'cta_click'
	| 'form_start'
	| 'form_submit_attempt'
	| 'conversion';
```

イベントschemaでは、個人情報・自由テキストを受け取らない形にする。

---

### Step 7: trackerを packages/tracker へ移動

既存のtracker実装がある場合は `packages/tracker` へ移動する。

なければ最小実装を作る。

必須:

- `data-yybc-key` を読む
- `page_view` を送る
- CTAクリックを送る
- form_startを送る
- form_submit_attemptを送る
- input/textareaの値を読まない
- UTMのみ抽出する

---

### Step 8: Cloudflare Queues / R2 / Turso集計へ整理

Ingestの流れを以下に整理する。

```txt
Tracker JS
  ↓
POST /ingest
  ↓
Hono API Worker
  ↓
Cloudflare Queues
  ↓
Queue Consumer
  ├─ R2 raw NDJSON保存
  └─ Turso aggregate更新
```

R2保存パス例:

```txt
raw/org_id=<orgId>/project_id=<projectId>/site_id=<siteId>/date=YYYY-MM-DD/hour=HH/batch=<timestamp>-<random>.ndjson
```

Tursoには生イベントではなく、集計済み指標を保存する。

例:

- daily_metrics
- cta_events_aggregates
- form_events_aggregates

---

### Step 9: 管理画面をHono API参照へ修正

apps/webの管理画面から、必要に応じてapps/apiを叩くように修正する。

例:

```txt
PUBLIC_API_BASE_URL
```

を使う。

注意:

- ブラウザにsecretを出さない
- server load/actionsでAPIを叩く場合はcookie/sessionを正しく転送する
- CORS / credentialsを適切に処理する
- 認証済みユーザーのtenant権限をAPI側で必ず確認する

---

### Step 10: READMEとドキュメント更新

以下を更新する。

- `README.md`
- `docs/requirements.md`
- `docs/architecture.md`
- `.env.example`
- `goal/MVP_CHECKLIST.md`

READMEには最低限以下を含める。

```txt
pnpm install
pnpm dev
pnpm check
pnpm build
Cloudflare deploy方法
Turso migration方法
.env設定
apps/web と apps/api の役割
trackerの使い方
```

---

## Verification

以下を必ず実行して確認する。

```bash
pnpm install
pnpm check
pnpm build
```

可能であれば以下も確認する。

```bash
pnpm --filter @yybc/web check
pnpm --filter @yybc/web build
pnpm --filter @yybc/api build
pnpm --filter @yybc/tracker build
```

確認すべき機能:

- 管理画面が起動する
- 認証画面が存在する
- Organization / Project管理画面が存在する
- Project作成ができる
- Tracking Key発行画面が存在する
- JSタグ発行画面が存在する
- Summary Dashboardが存在する
- CTA Analysisが存在する
- Form Analysisが存在する
- AI Reportsが存在する
- Project Settingsが存在する
- `/ingest` が存在する
- Trackerが `page_view` を送信できる
- Trackerが `cta_click` を送信できる
- Trackerが `form_start` を送信できる
- Trackerが `form_submit_attempt` を送信できる
- input値、textarea値、自由テキストを送信しないことがコード上確認できる
- Turso token等のsecretがブラウザbundleに含まれない
- `goal/MVP_CHECKLIST.md` が更新されている

---

## Stop Condition

以下に該当したら作業を止め、`goal/LOG.md` に記録する。

- 既存実装の場所が不明で安全に移動できない
- package managerがpnpmではない
- 既存のSvelteKit構成が壊れていて移行不能
- 認証方式が不明
- DB schemaが不明
- 必須envが不足している
- `pnpm check` または `pnpm build` が解消不能
- Cloudflare Queues / R2 / Tursoのbinding名が不明
- 要件同士が矛盾している
- セキュリティ上危険な実装が必要になる

停止時は以下を書く。

```txt
未完了項目:
試したこと:
失敗理由:
次に必要な入力:
```

---

## Expected Final State

最終的に、現在のYYBC GrowthOS Liteは以下の状態になる。

```txt
SvelteKit Worker:
- 管理画面
- 認証UI
- Dashboard UI
- Settings UI

Hono Worker:
- Auth API
- Project API
- Tracking Key API
- Analytics API
- Ingest API
- Queue処理

Turso:
- アプリDB
- 認証DB
- Organization / Project
- 集計済みメトリクス

R2:
- raw events
- 将来DuckDB/Parquet分析用データ

packages/shared:
- 共通型
- イベントschema
- validation

packages/tracker:
- 顧客サイト設置用JSタグ
```

既存の実装を壊さず、pnpm workspaceのモノレポとして保守しやすい状態にしてください。
