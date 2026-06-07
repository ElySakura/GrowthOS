# NOTES.md

## Notes

作業中の気づき、仮説、未解決事項、後回しにした判断を書く。

## Open Questions

- Tinybird、Turso、LLM providerの実credentialは未提供。実送信できない環境でも、env placeholderとmock/contract pathで実装・検証を進める。
- 2026-06-07時点のローカル検証では、Tinybird env未設定時はWorker側で受理後に`delivered: false`相当のfallbackになる。実Tinybirdへの送信確認はproduction/preview credential投入後に行う。
- `docs/db.md`と`docs/security.md`はAGENTS.md参照だが未作成のため、MVP実装に合わせて作成する。
- Team/Billingはrequirements.md内に記述があるが、goal/MVP_CHECKLIST.mdにないためこのMVPでは実装しない。
