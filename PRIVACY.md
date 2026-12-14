# Privacy & Security Posture — ClauseLedger (`Runs on Atlassian`)

- **Zero External Network Egress:** `manifest.yml` declares zero external `fetch` domains. All Jira, Confluence, Teamwork Graph, and Forge KVS reads/writes execute strictly inside Atlassian's serverless Forge runtime.
- **User-Scoped Permissions (`api.asUser()`):** Every Jira, Confluence, and GraphQL call runs with the active user's permissions—ClauseLedger never exposes issues or Confluence pages the signed-in user cannot already view.
- **Minimal KVS Storage:** Forge `storage:app` stores only a 16-character SHA-256 audit fingerprint per issue key (`audit-fp:<ISSUE-KEY>`) for idempotent duplicate-comment prevention. No contract text or PII is duplicated into external databases.
