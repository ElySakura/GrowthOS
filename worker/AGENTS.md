# worker/AGENTS.md

## Scope
Tracker JS/Ingest Worker/Cron Workerの実装範囲。

## Rules
- input値・textarea値・自由テキストは収集禁止
- URL queryはUTMのみ許可
- sendBeacon優先、fetch keepalive fallback
- Tracking Key/Originを検証
- TinybirdへはWorker経由で送信
- 過度な難読化や偽装配信は禁止

## Reference
- Tracker: `../docs/tracker.md`
- Security: `../docs/security.md`