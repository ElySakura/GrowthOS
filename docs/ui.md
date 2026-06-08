# UI Guidelines — YYBC GrowthOS Lite

MVP管理画面のブランド・色・コンポーネント方針。実装は `shadcn-svelte`（style: `lyra`）を正とする。

## ブランド

| 項目            | 値                                      |
| --------------- | --------------------------------------- |
| プロダクト名    | **YYBC GrowthOS Lite**                  |
| 略称（狭い UI） | GrowthOS Lite                           |
| タグライン      | CV改善ダッシュボード / B2B CV Analytics |

**禁止（MVP）**

- Stitch 由来の **Nexus Analytics**
- 未実装プラン訴求の **Premium / Pro / Upgrade**
- 機能未配線の装飾 UI（通知ベル等）

共通ロゴは `BrandMark`（`apps/web/src/lib/components/layout/brand-mark.svelte`）を使用する。

## 言語方針

| 用途                               | 言語                                         |
| ---------------------------------- | -------------------------------------------- |
| ページ見出し・説明・エラー・ガイド | **日本語**                                   |
| ナビゲーションラベル（Sidebar）    | 短い **英語**（Analytics, Settings 等）      |
| ボタン（主要 CTA）                 | 文脈に合わせ日英どちらでも可。認証は英語短句 |
| 数値・期間ラベル                   | 英語略称可（7d, PV, CVR）                    |

英日混在は「説明=日本語 / ナビ=英語」で統一し、同一画面内でランダムに混ぜない。

## カラースキーム

トークンは `apps/web/src/routes/layout.css` の CSS 変数。アプリ全体は `.dark` 固定。

| トークン             | 用途                    | 要件対応     |
| -------------------- | ----------------------- | ------------ |
| `--background`       | ページ背景              | #05070A 相当 |
| `--card`             | カード背景              | #0B0F17 相当 |
| `--border`           | 境界線                  | #1F2937 相当 |
| `--foreground`       | 本文                    | #F9FAFB 相当 |
| `--muted-foreground` | 補助文                  | #9CA3AF 相当 |
| `--primary`          | アクセント（CTA・強調） | #F97316 相当 |
| `--destructive`      | エラー                  | #EF4444 相当 |

グラデーション CTA は `Button` の `variant="premium"` のみ。Tailwind の `orange-500` 直書きは禁止。

## 角丸・レイアウト

| レイヤー                              | 方針                                                   |
| ------------------------------------- | ------------------------------------------------------ |
| shadcn 基本（Input / Button / Table） | `lyra` = **`rounded-none`**                            |
| カード・パネル・ファネル              | `rounded-xl` / `rounded-2xl`                           |
| ガラス表現                            | `bg-card/70` + `backdrop-blur-xl` + `border-border/60` |

意図: フォームコントロールはシャープ、情報ブロックはソフト。

## コンポーネント

| コンポーネント              | 用途                                  |
| --------------------------- | ------------------------------------- |
| `PageHeader`                | ページタイトル領域                    |
| `MetricCard`                | KPI 数値                              |
| `FormFunnel`                | フォーム分析ファネル                  |
| `DashboardDataState`        | データ未反映ガイド                    |
| `AuthShell` + `PageAmbient` | 認証・ランディング背景                |
| `RangeSelect`               | 期間フィルタ（GET `range`）           |
| `AutoRefresh`               | 表示中タブのみ定期 `invalidateAll`    |
| `DashboardBreadcrumb`       | Workspace → プロジェクト → セクション |
| `DashboardSectionNav`       | プロジェクト内横並びセクションナビ    |
| `OnboardingSteps`           | 初回セットアップ 4 ステップガイド     |
| `QuickActions`              | 概要画面から各分析画面への導線        |

## 導線設計

1. **ランディング** → Sign up → **New Project** → **Settings/Diagnostics** → **Analytics（概要）**
2. 概要画面はハブ: セットアップ未完了時は `OnboardingSteps`、完了後は `QuickActions`
3. 全プロジェクト画面で **パンくず + セクションナビ + サイドバー** の3層ナビを表示
4. セクション定義は `apps/web/src/lib/dashboard/navigation.ts` を単一ソースとする

## 画面別 UI 要件（requirements 12.3）

- **Summary**: 大きな数値カード + シンプルな表/Progress
- **CTA**: ランキング + Progress
- **Form**: **ファネル形式**（`FormFunnel`）
- **AI Reports**: 読み物レイアウト（Card セクション）
- **Settings**: タブ（Project / Diagnostics / Account / Notifications）

## 参照

- 要件: `docs/requirements.md` 第12章
- shadcn 設定: `apps/web/components.json`
- エージェント規約: `apps/web/src/AGENTS.md`
