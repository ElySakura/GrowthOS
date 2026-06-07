以下の内容で、**前回の修正方針に合わせた現実的なMVP要件定義書**として整理しました。
このまま `requirements.md` や `docs/mvp-requirements.md` に貼って使える粒度です。

---

# YYBC GrowthOS Lite MVP 要件定義書

## 1. プロダクト概要

### 1.1 プロダクト名

**YYBC GrowthOS Lite**

### 1.2 概要

YYBC GrowthOS Liteは、中小〜スタートアップのB2B企業向けに提供する、**CV改善特化型の軽量アナリティクスSaaS**である。

顧客サイトに軽量なJavaScriptタグを1本設置することで、以下のようなCV改善に直結する行動データを収集する。

* ページビュー
* CTAクリック
* フォーム閲覧
* フォーム入力開始
* フォーム項目ごとの入力状況
* 送信試行
* サンクスページ到達
* CVイベント

一般的なアクセス解析ツールのように膨大な指標を見せるのではなく、
**「どこで離脱しているか」**
**「どのCTAが機能していないか」**
**「次に何を改善すべきか」**
を、ダッシュボードとAI週次レポートで提示する。

### 1.3 コア価値

YYBC GrowthOS Liteのコア価値は以下の3つである。

1. **導入が簡単**
   JSタグを1本貼るだけで計測を開始できる。

2. **CV改善に特化**
   PVや流入元だけでなく、CTA・フォーム・CVRに集中する。

3. **AIが改善アクションを提示**
   データを見るだけで終わらず、B2Bマーケター向けの改善提案を自動生成する。

---

## 2. ターゲット

### 2.1 想定顧客

主なターゲットは以下とする。

* 中小企業のB2Bマーケティング担当者
* スタートアップのPM / BizDev / 代表
* コーポレートサイトやLPを運用している企業
* 問い合わせ数を増やしたい企業
* Webサイト改善の専任担当がいない企業
* YYBC JapanのWeb制作・保守顧客

### 2.2 対象サイト

MVPでは以下のようなサイトを対象とする。

* B2B企業サイト
* コーポレートサイト
* サービスLP
* 採用以外の問い合わせ獲得サイト
* 資料請求ページ
* 問い合わせフォームを持つサイト

### 2.3 初期ターゲットから外すもの

MVPでは以下は対象外とする。

* ECサイトの詳細な購買分析
* 大規模メディアサイト
* アプリ内イベント分析
* 広告配信最適化
* ヒートマップ
* セッションリプレイ
* A/Bテスト自動実行
* MA / CRMの完全代替
* GA4の完全代替

---

## 3. 価格仮説

### 3.1 初期プラン

MVP時点では、以下の価格を想定する。

| プラン   |     月額 | 想定対象                    |
| -------- | -------: | --------------------------- |
| Standard | 29,800円 | 中小B2B企業・スタートアップ |

### 3.2 Standardプランの想定制限

| 項目               |                制限 |
| ------------------ | ------------------: |
| 月間イベント数     | 100,000イベントまで |
| 登録サイト数       |         3サイトまで |
| チームメンバー     |             3名まで |
| Raw Event保持期間  |                90日 |
| 集計データ保持期間 |              13ヶ月 |
| AI週次レポート     |               週1回 |
| 手動AI再分析       |           月5回まで |

### 3.3 超過課金案

MVP時点では実装必須ではないが、将来的に以下を想定する。

| 項目                |  追加料金案 |
| ------------------- | ----------: |
| 追加100,000イベント | +5,000円/月 |
| 追加サイト          | +3,000円/月 |
| AI手動再分析追加    |   +500円/回 |
| チームメンバー追加  | +1,000円/月 |

---

## 4. MVPの目的

### 4.1 MVPで検証すること

MVPでは以下を検証する。

1. 顧客がJSタグを設置できるか
2. CTAクリックとフォーム離脱データが正しく取れるか
3. ダッシュボードでCV改善ポイントが分かるか
4. AIレポートが顧客にとって価値ある提案を出せるか
5. 月額29,800円で販売できるだけの価値があるか
6. YYBC JapanのWeb改善案件へのアップセル導線になるか

### 4.2 MVPの成功条件

MVPの成功条件は以下とする。

* 3社以上の実サイトに導入できる
* タグ設置から初回イベント受信まで5分以内で完了できる
* フォーム離脱またはCTA改善ポイントを1つ以上提示できる
* AI週次レポートが具体的な改善提案を出力できる
* ダッシュボードの主要画面がストレスなく表示される
* 顧客が「次に何を直せばよいか」を理解できる

---

## 5. 技術スタック

### 5.1 採用技術

| レイヤー       | 採用技術                                           |
| -------------- | -------------------------------------------------- |
| フロントエンド | SvelteKit                                          |
| UI             | Tailwind CSS + shadcn-svelte                       |
| ホスティング   | Cloudflare Pages                                   |
| API / Edge処理 | Cloudflare Workers                                 |
| Cron処理       | Cloudflare Workers Cron Triggers                   |
| アプリDB       | Turso                                              |
| ORM            | Drizzle ORM                                        |
| 認証           | Better Auth                                        |
| 分析DB         | Tinybird                                           |
| AI             | Vercel AI SDK                                      |
| LLM Provider   | OpenAI / Anthropicなどを環境変数で切替             |
| イベント送信   | sendBeacon / fetch keepalive                       |
| バッチ処理     | Worker-side microbatch / 将来的にCloudflare Queues |

### 5.2 技術選定方針

YYBC GrowthOS Liteでは、以下の方針で技術を選定する。

* 初期コストを抑える
* エッジ環境で高速に動作する
* 少人数でも保守しやすい
* B2B SaaSとして拡張可能にする
* 分析データとアプリデータを分離する
* Raw EventをLLMへ直接渡さない
* トラッカーは可能な限り軽量にする

---

## 6. 全体アーキテクチャ

### 6.1 システム構成

```txt
Customer Website
  ↓
GrowthOS Tracker JS
  ↓ sendBeacon / fetch keepalive
Cloudflare Ingest Worker
  ↓ validate / normalize / mask / rate limit
Tinybird Events API
  ↓
Tinybird Data Source / Pipes / API Endpoints
  ↓
SvelteKit Dashboard
  ↓
AI Report Worker
  ↓
Turso
```

### 6.2 アプリ管理系

```txt
SvelteKit Dashboard
  ↓
Better Auth
  ↓
Drizzle ORM
  ↓
Turso
```

### 6.3 責務分離

| コンポーネント      | 役割                                         |
| ------------------- | -------------------------------------------- |
| Tracker JS          | 顧客サイト上でイベントを収集                 |
| Ingest Worker       | イベント受信・検証・正規化                   |
| Tinybird            | 大量イベントの保存・集計                     |
| SvelteKit Dashboard | 管理画面・レポート表示                       |
| Turso               | ユーザー、プロジェクト、設定、AIレポート保存 |
| AI Worker           | 週次レポート生成                             |
| Better Auth         | 認証・セッション管理                         |

---

# 7. 機能要件

## 7.1 認証・アカウント管理

### 7.1.1 サインアップ

ユーザーはメールアドレスとパスワードでアカウントを作成できる。

必須項目は以下とする。

* メールアドレス
* パスワード
* 会社名
* 担当者名

### 7.1.2 サインイン

ユーザーはメールアドレスとパスワードでサインインできる。

### 7.1.3 パスワードリセット

ユーザーは登録メールアドレスを使ってパスワードを再設定できる。

### 7.1.4 メール認証

本番運用ではメール認証を必須とする。

MVP初期では開発効率を優先し、環境変数によってON/OFFできるようにする。

### 7.1.5 セッション管理

Better Authを用いてセッションを管理する。

ログイン済みユーザーのみ、以下の画面へアクセスできる。

* ダッシュボード
* プロジェクト設定
* タグ発行画面
* AIレポート画面
* チーム設定

---

## 7.2 組織・プロジェクト管理

### 7.2.1 Organization

ユーザーは1つ以上のOrganizationに所属する。

MVPでは、サインアップ時に自動で1つのOrganizationを作成する。

Organizationは以下を持つ。

* organization_id
* organization_name
* owner_user_id
* plan
* created_at
* updated_at

### 7.2.2 Project

Projectは、計測対象サイトを表す。

1つのOrganizationは複数のProjectを持てる。

Projectは以下を持つ。

* project_id
* organization_id
* project_name
* site_url
* allowed_domains
* tracking_key
* tracking_key_hash
* status
* created_at
* updated_at

### 7.2.3 許可ドメイン

各Projectには、イベント送信を許可するドメインを設定する。

例：

```txt
example.com
www.example.com
lp.example.com
```

Ingest Workerは、送信元OriginまたはRefererを確認し、許可されていないドメインからのイベントを拒否または隔離する。

### 7.2.4 Tracking Key

Project作成時に、計測用のTracking Keyを発行する。

Tracking KeyはJSタグ内に含まれる。

ただし、DBには平文保存せず、ハッシュ化して保存する。

### 7.2.5 Tracking Key再発行

ユーザーはProject設定画面からTracking Keyを再発行できる。

再発行後、古いKeyは無効化できる。

---

## 7.3 オンボーディング

### 7.3.1 プロジェクト作成フロー

ユーザーは初回ログイン後、以下の流れでプロジェクトを作成する。

1. サイト名を入力
2. サイトURLを入力
3. 許可ドメインを確認
4. CV条件を設定
5. JSタグを発行
6. サイトへ設置
7. タグ設置確認

### 7.3.2 タグ発行

プロジェクト作成後、以下のようなJSタグを表示する。

```html
<script async src="https://track.yybc-growthos.com/t.js" data-key="PROJECT_TRACKING_KEY"></script>
```

MVPでは上記のようなシンプルな形式とする。

将来的には顧客独自ドメイン配信にも対応する。

### 7.3.3 タグ設置確認

ユーザーがタグを設置したあと、管理画面から「設置確認」を実行できる。

設置確認では以下を確認する。

* 直近10分以内にイベントを受信しているか
* 許可ドメインからイベントが送信されているか
* page_viewイベントが正常に保存されているか

### 7.3.4 テストイベント送信

タグ設置直後、ユーザーは管理画面からテストイベントの受信状態を確認できる。

---

## 7.4 CV条件設定

### 7.4.1 CV定義

MVPでは、以下の方法でCVを定義できる。

| CV種別           | 内容                                        |
| ---------------- | ------------------------------------------- |
| URL到達          | `/thanks` など指定URLへの到達               |
| CTAクリック      | 特定CTAのクリック                           |
| フォーム送信試行 | form submitイベント                         |
| カスタムイベント | `window.growthos.track()`による任意イベント |

### 7.4.2 推奨CV設定

初期MVPでは、最も確実な方法として**サンクスページURL到達**を推奨する。

例：

```txt
/thanks
/contact/complete
/download/complete
```

### 7.4.3 送信成功の扱い

標準のJSタグのみでは、フォーム送信がサーバー側で成功したかを完全には判定できない。

そのため、MVPでは以下のように分けて扱う。

| イベント       | 意味                                             |
| -------------- | ------------------------------------------------ |
| submit_attempt | ユーザーがフォーム送信を試みた                   |
| conversion     | サンクスページ到達または設定済みCV条件に一致した |

---

## 7.5 軽量トラッカー

### 7.5.1 配信方式

トラッカーはCloudflare Workerから配信する。

MVPでは以下を満たす。

* IIFE形式で実行
* `async` scriptとして読み込み
* 顧客サイトの表示をブロックしない
* gzip後10KB以下を目標
* 過度な難読化は行わない
* minifyは行う
* 設定情報はproject単位で埋め込む

### 7.5.2 計測対象イベント

MVPで収集するイベントは以下とする。

| event_type     | 内容                    |
| -------------- | ----------------------- |
| page_view      | ページ表示              |
| cta_click      | CTAまたはリンククリック |
| form_view      | フォーム表示            |
| form_start     | フォーム入力開始        |
| field_focus    | フォーム項目へのfocus   |
| submit_attempt | フォーム送信試行        |
| conversion     | CV条件達成              |
| custom_event   | カスタムイベント        |

### 7.5.3 監視するブラウザイベント

トラッカーは以下を監視する。

* `click`
* `focusin`
* `submit`
* `visibilitychange`
* `pagehide`
* `popstate`
* `history.pushState`
* `history.replaceState`

### 7.5.4 SPA対応

SvelteKit、Next.js、React、VueなどのSPAでも最低限のページ遷移を検知するため、以下を監視する。

* `history.pushState`
* `history.replaceState`
* `popstate`

URLが変わった場合、仮想的な`page_view`を発火する。

### 7.5.5 iframe / Shadow DOMの扱い

MVPでは、iframe内のイベント取得は対象外とする。

Shadow DOM内のイベントは取得できる範囲で対応し、完全保証はしない。

### 7.5.6 カスタムイベントAPI

顧客サイト側から任意イベントを送信できるようにする。

```js
window.growthos.track("conversion", {
  name: "contact_complete"
});
```

MVPでは、送信可能なpayloadを制限し、自由テキストや個人情報を送信しない設計にする。

---

## 7.6 プライバシー保護

### 7.6.1 収集しないデータ

以下は収集しない。

* inputの入力値
* textareaの入力値
* selectの選択値
* 氏名
* メールアドレス
* 電話番号
* 住所
* 自由入力テキスト
* ページ本文テキスト
* Cookie内の値
* localStorage内の値
* sessionStorage内の値

### 7.6.2 URLの扱い

URLは以下の方針で保存する。

保存するもの：

* origin
* pathname
* 許可されたUTMパラメータ

保存しないもの：

* 任意のquery parameter
* emailなどを含む可能性のあるquery
* hash fragment内の値

例：

```txt
https://example.com/contact?utm_source=google&utm_campaign=spring&email=test@example.com
```

保存する値：

```txt
path: /contact
utm_source: google
utm_campaign: spring
```

破棄する値：

```txt
email=test@example.com
```

### 7.6.3 要素情報の扱い

CTAやフォーム項目の識別には以下を使用する。

* element role
* tag name
* hashed id
* hashed name
* hashed selector
* aria-labelの利用は原則避ける
* innerTextは保存しない

管理画面では、ユーザーが後から分かりやすい名称を手動設定できるようにする。

例：

```txt
field_name_hash: a8f92c...
display_name: 会社名
```

### 7.6.4 IPアドレス

IPアドレスはRaw Eventとして保存しない。

必要に応じてCloudflare側で国・地域レベルの情報に変換し、分析用に保存する。

### 7.6.5 データ保持期間

| データ           | 保持期間 |
| ---------------- | -------: |
| Raw Events       |     90日 |
| Daily Aggregates |   13ヶ月 |
| AI Reports       |   12ヶ月 |
| Debug Events     |      7日 |
| Audit Logs       |   12ヶ月 |

---

## 7.7 イベント受信・処理パイプライン

### 7.7.1 Ingest Worker

Cloudflare Workerでイベント受信APIを実装する。

役割は以下とする。

* イベント受信
* JSON schema validation
* tracking_key検証
* allowed domain検証
* rate limit
* Bot判定
* PII混入リスクのある値を除去
* event_id付与
* timestamp補正
* project_id付与
* Tinybirdへ送信

### 7.7.2 送信方式

ブラウザからの送信は以下の優先順位とする。

1. `navigator.sendBeacon`
2. `fetch` with `keepalive`
3. 通常の`fetch`

### 7.7.3 バッチ送信

トラッカーは、可能な範囲でイベントを小さくバッファリングして送信する。

送信タイミングは以下。

* pagehide
* visibilitychange
* 一定イベント数に到達
* 一定時間経過
* submit_attempt発生時

### 7.7.4 Tinybird送信

Ingest WorkerはTinybird Events APIに対して、NDJSON形式でイベントを送信する。

Tinybirdの書き込みトークンは、ブラウザへ公開しない。

### 7.7.5 失敗時の扱い

MVPでは、Tinybird送信に失敗した場合、以下の対応を行う。

* Worker上で短いリトライを実行
* 失敗ログを記録
* 連続失敗時はエラー監視へ通知
* 将来的にCloudflare Queuesへ退避

---

## 7.8 イベントスキーマ

MVPのイベントスキーマは以下とする。

```ts
type GrowthOSEvent = {
  event_id: string;
  project_id: string;
  organization_id: string;

  tracking_key_id: string;

  event_type:
    | "page_view"
    | "cta_click"
    | "form_view"
    | "form_start"
    | "field_focus"
    | "submit_attempt"
    | "conversion"
    | "custom_event";

  timestamp: string;

  visitor_id: string;
  session_id: string;

  page_origin: string;
  page_path: string;

  referrer_domain?: string;

  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;

  device_type?: "desktop" | "mobile" | "tablet" | "unknown";
  browser?: string;
  os?: string;
  country?: string;

  element_tag?: string;
  element_role?: string;
  element_id_hash?: string;
  element_name_hash?: string;
  element_selector_hash?: string;

  form_id_hash?: string;
  form_name_hash?: string;
  field_name_hash?: string;
  field_type?: string;

  custom_event_name?: string;

  user_agent_hash?: string;

  created_at: string;
};
```

---

## 7.9 ダッシュボード

### 7.9.1 UIテーマ

ダッシュボードは、Cloudflareライクなダークモード基調のUIとする。

デザイン方針は以下。

* 黒〜濃紺ベース
* 高コントラスト
* カード型UI
* 余白を広めに取る
* データを見やすくする
* 装飾よりも速度と可読性を優先
* shadcn-svelteベースで統一感を出す

### 7.9.2 共通レイアウト

管理画面は以下の構成とする。

* 左サイドバー
* 上部ヘッダー
* プロジェクト切り替え
* 期間フィルター
* メインコンテンツ

サイドバー項目：

* Summary
* CTA Analysis
* Form Analysis
* AI Reports
* Project Settings
* Team
* Billing

MVPではBilling画面はダミーまたは準備中でもよい。

---

## 7.10 Summary画面

### 7.10.1 表示項目

Summary画面では以下を表示する。

* 今週のPV
* 今週のCTAクリック数
* 今週のCV数
* 今週のCVR
* 前週比
* 主要ページ別CVR
* CVにつながった上位ページ
* 離脱が多いページ
* AIによる今週の一言サマリー

### 7.10.2 期間フィルター

以下の期間を選択できる。

* 今日
* 7日間
* 30日間
* 今月
* 前月

MVPではカスタム期間指定は任意とする。

### 7.10.3 KPI定義

| 指標                | 定義                        |
| ------------------- | --------------------------- |
| PV                  | page_viewイベント数         |
| CTAクリック         | cta_clickイベント数         |
| CV                  | conversionイベント数        |
| CVR                 | conversion / page_view      |
| Form Start Rate     | form_start / form_view      |
| Submit Attempt Rate | submit_attempt / form_start |

---

## 7.11 CTA分析画面

### 7.11.1 表示項目

CTA分析画面では以下を表示する。

* CTA別クリック数
* CTA別クリック率
* 前週比
* クリックが減少したCTA
* CVにつながったCTA
* クリックされていないCTA候補

### 7.11.2 CTA識別

MVPでは以下をCTA候補として扱う。

* `a`
* `button`
* `input[type="submit"]`
* `role="button"`
* `data-growthos-cta` が指定された要素

### 7.11.3 CTA名の設定

自動取得したCTAは、ハッシュ化された識別子で保存する。

管理画面でユーザーが表示名を編集できるようにする。

例：

```txt
自動識別: cta_a8f92c
表示名: 無料相談ボタン
```

---

## 7.12 フォーム分析画面

### 7.12.1 表示項目

フォーム分析画面では以下を表示する。

* フォーム別表示数
* フォーム別入力開始数
* フォーム別送信試行数
* フォーム別CV数
* 入力開始率
* 送信試行率
* CV到達率
* 離脱が多いフォーム項目
* 項目別focus数
* 項目別離脱推定

### 7.12.2 フォームファネル

フォームごとに以下のファネルを表示する。

```txt
form_view
  ↓
form_start
  ↓
field_focus
  ↓
submit_attempt
  ↓
conversion
```

### 7.12.3 ワースト項目の推定

MVPでは、以下の条件でワースト項目を推定する。

* focusされたがsubmit_attemptに至らなかったセッション
* field_focus後にpagehideしたセッション
* 特定fieldで離脱が多いフォーム

厳密な入力値やエラー内容は取得しない。

### 7.12.4 フォーム項目名

フォーム項目の実名は保存しない。

`name`や`id`をハッシュ化し、管理画面でユーザーが表示名を編集できるようにする。

---

## 7.13 AI週次レポート

### 7.13.1 概要

AI週次レポートは、毎週1回、自動生成される改善提案レポートである。

目的は、顧客がダッシュボードを詳しく見なくても、次に取るべき改善行動を理解できるようにすること。

### 7.13.2 生成タイミング

Cloudflare Cronによって、週1回起動する。

初期設定では、毎週月曜日の朝に前週分を生成する。

### 7.13.3 生成対象データ

AIにはRaw Eventを渡さない。

Tinybirdから取得した集計済みデータのみを渡す。

例：

* 週間PV
* 週間CV
* 週間CVR
* 前週比
* 離脱が多いフォーム
* submit_attempt率が低いフォーム
* クリックが減少したCTA
* CVにつながったページ
* 改善優先度候補

### 7.13.4 レポート内容

AIレポートは以下の構成にする。

1. 今週の総評
2. 重要な変化
3. 最も問題のあるフォーム
4. 改善すべきCTA
5. CVR改善の仮説
6. Next Best Action
7. 優先度
8. 実装しやすさ
9. 期待される効果

### 7.13.5 出力例

```md
## 今週の改善ポイント

今週はお問い合わせフォームの入力開始率は高い一方で、送信試行率が低下しています。
特に「会社名」付近で離脱が増えている可能性があります。

## Next Best Action

1. フォーム項目数を減らす
2. 必須項目を最小限にする
3. CTA文言を「お問い合わせ」から「無料で相談する」に変更する
4. フォーム直前に導入メリットを3点追加する
```

### 7.13.6 保存先

生成されたAIレポートはTursoへ保存する。

保存する項目：

* report_id
* organization_id
* project_id
* period_start
* period_end
* summary
* insights
* next_actions
* raw_model_output
* model_name
* created_at

### 7.13.7 ストリーミングUI

通常の週次レポート表示では、保存済みレポートを表示する。

ユーザーが「今すぐ再分析」を押した場合のみ、Vercel AI SDKを使用してストリーミング表示を行う。

---

## 7.14 Project Settings

Project Settingsでは以下を管理できる。

* サイト名
* サイトURL
* 許可ドメイン
* CV条件
* Tracking Key
* タグ設置確認
* CTA表示名
* フォーム項目表示名
* データ保持設定

MVPでは、以下を必須とする。

* サイト名変更
* 許可ドメイン変更
* CV条件変更
* Tracking Key再発行
* タグ再表示

---

## 7.15 Team管理

MVPでは簡易的なTeam管理を実装する。

### 7.15.1 ロール

| ロール | 権限                   |
| ------ | ---------------------- |
| Owner  | 全権限                 |
| Admin  | 設定変更・レポート閲覧 |
| Viewer | 閲覧のみ               |

### 7.15.2 MVP範囲

MVPでは以下を実装する。

* メンバー一覧
* メンバー招待
* ロール変更
* メンバー削除

招待メール送信はMVPでは簡易実装でもよい。

---

# 8. データベース設計

## 8.1 Tursoで管理するデータ

Tursoにはアプリケーション管理データを保存する。

保存対象：

* users
* organizations
* organization_members
* projects
* tracking_keys
* conversion_rules
* ai_reports
* cta_labels
* form_labels
* audit_logs

## 8.2 Tinybirdで管理するデータ

Tinybirdには分析イベントを保存する。

保存対象：

* raw_events
* daily_project_metrics
* daily_page_metrics
* daily_cta_metrics
* daily_form_metrics
* weekly_insight_source

---

## 8.3 主要テーブル案

### users

| カラム         | 型       | 内容           |
| -------------- | -------- | -------------- |
| id             | string   | ユーザーID     |
| email          | string   | メールアドレス |
| name           | string   | 名前           |
| email_verified | boolean  | メール認証済み |
| created_at     | datetime | 作成日時       |
| updated_at     | datetime | 更新日時       |

### organizations

| カラム        | 型       | 内容       |
| ------------- | -------- | ---------- |
| id            | string   | 組織ID     |
| name          | string   | 会社名     |
| plan          | string   | 契約プラン |
| owner_user_id | string   | オーナー   |
| created_at    | datetime | 作成日時   |
| updated_at    | datetime | 更新日時   |

### projects

| カラム          | 型       | 内容            |
| --------------- | -------- | --------------- |
| id              | string   | プロジェクトID  |
| organization_id | string   | 組織ID          |
| name            | string   | サイト名        |
| site_url        | string   | サイトURL       |
| status          | string   | active / paused |
| created_at      | datetime | 作成日時        |
| updated_at      | datetime | 更新日時        |

### tracking_keys

| カラム     | 型       | 内容                         |
| ---------- | -------- | ---------------------------- |
| id         | string   | Key ID                       |
| project_id | string   | プロジェクトID               |
| key_hash   | string   | ハッシュ化されたTracking Key |
| status     | string   | active / revoked             |
| created_at | datetime | 作成日時                     |
| revoked_at | datetime | 無効化日時                   |

### conversion_rules

| カラム     | 型       | 内容                      |
| ---------- | -------- | ------------------------- |
| id         | string   | CVルールID                |
| project_id | string   | プロジェクトID            |
| type       | string   | url / cta / form / custom |
| value      | string   | 条件値                    |
| enabled    | boolean  | 有効状態                  |
| created_at | datetime | 作成日時                  |

### ai_reports

| カラム          | 型       | 内容           |
| --------------- | -------- | -------------- |
| id              | string   | レポートID     |
| organization_id | string   | 組織ID         |
| project_id      | string   | プロジェクトID |
| period_start    | date     | 集計開始日     |
| period_end      | date     | 集計終了日     |
| summary         | text     | 要約           |
| next_actions    | json     | 改善提案       |
| model_name      | string   | 使用モデル     |
| created_at      | datetime | 作成日時       |

---

# 9. API要件

## 9.1 Tracker配信API

```txt
GET /t.js
```

### 役割

* トラッカーJSを配信する
* 必要に応じてproject設定を含める
* Cache-Controlを適切に設定する

---

## 9.2 Event Ingest API

```txt
POST /e
```

### 役割

* トラッカーからイベントを受信する
* Tracking Keyを検証する
* Originを検証する
* イベントを正規化する
* Tinybirdへ送信する

### リクエスト例

```json
{
  "key": "PROJECT_TRACKING_KEY",
  "events": [
    {
      "event_type": "page_view",
      "session_id": "sess_xxx",
      "visitor_id": "vis_xxx",
      "page_path": "/contact",
      "timestamp": "2026-06-06T00:00:00.000Z"
    }
  ]
}
```

---

## 9.3 Dashboard API

### Summary

```txt
GET /api/projects/:projectId/summary?range=7d
```

### CTA分析

```txt
GET /api/projects/:projectId/cta?range=7d
```

### フォーム分析

```txt
GET /api/projects/:projectId/forms?range=7d
```

### AIレポート

```txt
GET /api/projects/:projectId/reports
GET /api/projects/:projectId/reports/:reportId
POST /api/projects/:projectId/reports/generate
```

---

# 10. 非機能要件

## 10.1 パフォーマンス

| 項目                   |           目標 |
| ---------------------- | -------------: |
| Tracker JSサイズ       | gzip後10KB以下 |
| Tracker初期化          |    p75 5ms以内 |
| Ingest Worker応答      |  p95 100ms以内 |
| ダッシュボード初期表示 |    p75 1秒以内 |
| 主要API応答            |  p95 500ms以内 |
| データ反映             |    p95 2分以内 |
| AIレポート生成         | 60秒以内を目標 |

## 10.2 可用性

MVPでは厳密なSLAは設定しない。

ただし、以下を目標とする。

* ダッシュボードが日常利用できる
* イベント受信が継続できる
* Tinybird送信失敗時にログが残る
* AIレポート生成失敗時に再実行できる

## 10.3 セキュリティ

以下を必須とする。

* input値を収集しない
* Tinybird Tokenをブラウザに公開しない
* Tracking Keyはハッシュ保存
* 許可ドメイン制限
* Rate Limit
* Bot除外
* セッション保護
* CSRF対策
* XSS対策
* 管理画面の認可チェック
* Organization単位のデータ分離

## 10.4 監査ログ

以下の操作はAudit Logに記録する。

* ログイン
* プロジェクト作成
* Tracking Key再発行
* CV条件変更
* メンバー招待
* ロール変更
* AIレポート手動生成

---

# 11. コスト設計

## 11.1 基本方針

MVPでは無料枠に依存しすぎず、**低コストでスケールできる設計**を目指す。

無料枠内運用は保証しない。

### 11.2 初期想定

初期想定は以下とする。

| 項目                    |               想定 |
| ----------------------- | -----------------: |
| 初期顧客数              |               10社 |
| 1社あたり月間イベント数 |            100,000 |
| 合計月間イベント数      |          1,000,000 |
| 目標インフラ原価        | 月1万円〜3万円程度 |

### 11.3 コスト対策

以下を実施する。

* イベントを必要最小限に絞る
* input値や不要なDOM情報は送らない
* トラッカー側でバッチ送信する
* TinybirdへはNDJSONで送信する
* Raw Event保持期間を90日に制限する
* 集計データを活用する
* AIには集計済みデータのみ渡す
* AI手動再分析回数を制限する

---

# 12. デザイン要件

## 12.1 デザインコンセプト

YYBC GrowthOS Liteの管理画面は、以下の印象を目指す。

* 高速
* 高級感
* 信頼感
* エンジニアリング感
* Cloudflareライク
* B2B SaaSらしい堅実さ
* AIプロダクトらしい先進性

## 12.2 カラースキーム

| 用途           | 色      |
| -------------- | ------- |
| 背景           | #05070A |
| カード背景     | #0B0F17 |
| 境界線         | #1F2937 |
| メインテキスト | #F9FAFB |
| サブテキスト   | #9CA3AF |
| アクセント     | #F97316 |
| 成功           | #22C55E |
| 警告           | #F59E0B |
| エラー         | #EF4444 |

## 12.3 UI方針

* 数値カードは大きく見せる
* グラフはシンプルにする
* AIレポートは読み物として見やすくする
* フォーム分析はファネル形式で表示する
* CTA分析はランキング形式で表示する
* 初心者でも迷わない導線にする

---

# 13. MVPで作る画面一覧

## 13.1 必須画面

| 画面                 | 優先度 |
| -------------------- | ------ |
| サインアップ         | 必須   |
| サインイン           | 必須   |
| 初回オンボーディング | 必須   |
| プロジェクト作成     | 必須   |
| タグ発行             | 必須   |
| タグ設置確認         | 必須   |
| Summary Dashboard    | 必須   |
| CTA Analysis         | 必須   |
| Form Analysis        | 必須   |
| AI Reports           | 必須   |
| Project Settings     | 必須   |

## 13.2 MVP後でよい画面

| 画面                   | 理由                     |
| ---------------------- | ------------------------ |
| Billing                | Stripe導入時に実装       |
| 高度なTeam管理         | 初期は簡易でよい         |
| 詳細な監査ログUI       | 内部ログから開始でよい   |
| カスタムダッシュボード | 初期は固定でよい         |
| 高度なフィルター       | 初期は期間指定のみでよい |

---

# 14. MVP対象外

MVPでは以下を実装しない。

* セッションリプレイ
* ヒートマップ
* A/Bテスト自動実行
* 広告媒体連携
* CRM双方向連携
* HubSpot連携
* Slack通知
* Google Sheets連携
* Stripe課金
* 請求書発行
* 複雑な権限管理
* 多言語対応
* White Label
* 独自ドメイン配信
* アドブロッカー回避を目的にした偽装配信
* 過度なJavaScript難読化

---

# 15. 将来拡張

MVP後に検討する機能は以下とする。

## 15.1 GrowthOS Standard向け

* Slack通知
* HubSpot連携
* Google Sheets連携
* Stripe Billing
* 月次レポートPDF出力
* CTA改善提案の自動生成
* LP改善チェックリスト
* Webサイト無料診断機能
* 顧客向け共有レポートURL

## 15.2 GrowthOS Pro向け

* A/Bテスト
* AIによるLP改善案生成
* フォーム自動改善提案
* CMS連携
* Payload CMS連携
* 複数ドメイン横断分析
* CV貢献ページ分析
* 広告流入別CVR分析
* CRM連携

## 15.3 YYBC Japanとの連携

YYBC JapanのWeb制作事業と連携し、以下の導線を作る。

```txt
無料診断
  ↓
GrowthOS Lite導入
  ↓
AI週次レポート
  ↓
改善提案
  ↓
Web改修案件
  ↓
保守・運用契約
```

---

# 16. 受け入れ基準

MVP完了の受け入れ基準は以下とする。

## 16.1 認証

* ユーザーがサインアップできる
* ユーザーがサインインできる
* 未ログイン状態で管理画面へアクセスできない
* ログアウトできる

## 16.2 プロジェクト

* プロジェクトを作成できる
* サイトURLを登録できる
* 許可ドメインを設定できる
* Tracking Keyが発行される
* JSタグが表示される

## 16.3 トラッカー

* JSタグをサイトに設置できる
* page_viewが送信される
* cta_clickが送信される
* form_startが送信される
* submit_attemptが送信される
* input値が送信されない

## 16.4 Ingestion

* Ingest Workerがイベントを受信できる
* 無効なTracking Keyを拒否できる
* 許可外ドメインを拒否できる
* Tinybirdへイベントが保存される
* 送信失敗時にログが残る

## 16.5 Dashboard

* Summaryが表示される
* PV、CV、CVRが表示される
* CTA分析が表示される
* フォーム分析が表示される
* 期間フィルターが動作する

## 16.6 AI Report

* 週次レポートを生成できる
* AIには集計済みデータのみ渡される
* レポートがTursoに保存される
* 過去レポートを閲覧できる
* 手動再分析が実行できる

## 16.7 Privacy

* input値が保存されない
* URL queryは許可項目以外保存されない
* Tinybird Tokenがクライアントに露出しない
* Tracking KeyはDBに平文保存されない

---

# 17. 開発フェーズ

## Phase 1：基盤構築

* SvelteKitセットアップ
* Tailwind CSSセットアップ
* shadcn-svelte導入
* Cloudflare Pages対応
* Turso接続
* Drizzle設定
* Better Auth設定
* 基本レイアウト作成

## Phase 2：Project / Tag管理

* Organization作成
* Project作成
* Tracking Key発行
* 許可ドメイン設定
* タグ発行画面
* タグ設置確認

## Phase 3：Tracker / Ingestion

* Tracker JS作成
* page_view計測
* click計測
* form計測
* sendBeacon送信
* Ingest Worker作成
* Tinybird連携
* イベントスキーマ作成

## Phase 4：Dashboard

* Summary画面
* CTA分析画面
* Form分析画面
* 期間フィルター
* Tinybird API連携
* ローディングUI
* エラー表示

## Phase 5：AI Report

* 週次集計取得
* AIプロンプト作成
* Vercel AI SDK連携
* レポート保存
* レポート一覧
* 手動再分析
* ストリーミングUI

## Phase 6：品質改善

* Rate Limit
* Bot除外
* Privacyチェック
* パフォーマンス改善
* エラーログ
* 本番デプロイ
* テスト導入

---

# 18. 開発時の重要方針

開発では以下を厳守する。

1. **Raw Eventに個人情報を入れない**
2. **Tinybird Tokenをブラウザに出さない**
3. **トラッカーを重くしない**
4. **CV改善に関係ない機能を増やしすぎない**
5. **MVPではStripe課金を後回しにする**
6. **ダッシュボードは見た目よりも分かりやすさを優先する**
7. **AIには集計済みデータだけ渡す**
8. **無料枠前提で無理な設計をしない**
9. **アドブロッカー回避目的の偽装実装はしない**
10. **将来のYYBC Japan制作事業への導線を意識する**

---

# 19. 最終MVPスコープまとめ

YYBC GrowthOS LiteのMVPでは、以下を完成範囲とする。

```txt
認証
プロジェクト作成
タグ発行
イベント収集
Tinybird保存
Summary Dashboard
CTA分析
フォーム分析
AI週次レポート
Project Settings
基本的なセキュリティ
基本的なプライバシー保護
```

MVPで目指す状態は、以下である。

```txt
B2B企業がJSタグを1本設置する
↓
PV / CTA / フォーム / CVが計測される
↓
ダッシュボードで問題点が見える
↓
AIが改善アクションを提案する
↓
YYBC Japanが改善支援・制作案件へつなげられる
```

---

# 20. 一言での定義

**YYBC GrowthOS Liteは、B2Bサイトの問い合わせ改善に特化した、軽量タグ導入型のAIアナリティクスSaaSである。**
MVPでは、汎用アクセス解析ではなく、**CTA・フォーム・CVR・AI改善提案**に絞って実装する。