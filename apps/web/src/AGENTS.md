# src/AGENTS.md

## Scope

SvelteKit管理画面の実装範囲。

## Rules

- Server処理は`+page.server.ts`/`+server.ts`へ分離
- UIはshadcn-svelte優先
- ダークモード基調
- 認可チェックを必ず行う
- Pipeline Tokenをclientへ出さない
- MVP外の画面を増やさない

## Reference

- UI: `../docs/ui.md`
- 要件: `../requirements.md`
