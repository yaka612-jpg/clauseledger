# ClauseLedger — Vendor Renewal, Price-Cap & SLA Credit Guard for Jira + Confluence

- **Codegeist 2026 Track:** `Apps for Business Teams` + `Best app with Atlassian MCP`
- **Architecture:** `100% Runs on Atlassian` (Zero External Network Egress · `Stores personal data? No`)
- **App ID:** `fdcfe707-8da2-4bfd-aab9-9bf5b436bd84`
- **Public Demo Video:** https://youtu.be/Xe2P7Q_wHY0
- **Privacy Policy:** [PRIVACY.md](https://github.com/yaka612-jpg/clauseledger/blob/main/PRIVACY.md)
- **1-Click Production Install Link (Jira + Confluence):** [Install ClauseLedger on Atlassian Cloud](https://developer.atlassian.com/console/install/fdcfe707-8da2-4bfd-aab9-9bf5b436bd84?signature=AYABeJv%2BcmmGmEGIcVjaf6S3Bs8AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBwffJqkEAUnwyq4V4Qavw0QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDK3GrNgJXjoegVo0KAIBEIA7Wx6fiO%2BwuBxvoeW9tpGj%2FZ0BrIMMEsQzyr3%2BopS8Db1Ah0asFQ44BoNSTQkmZSn2EploJi25Ay3MowkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFAyKBzHFxsj%2FE%2BQXDey6flAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMr0A7%2BywUAYISribvAgEQgDtaDIZtNU0l%2BGQa6zbZrw2zgv8kcgBz3avono%2BFgpr7NKhDxaZ%2BkMzk99kg%2BIulBnZLMM6fxn1AM%2FmZDwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZXrPCNIJlH7XzE0ny4d9dQAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwoNE3B8Qrs3NNlKWoCARCAO%2FPbx4zdwIDAkbuFLOvj%2FsHUz9glXB7foy98BCxBN1jkNY6QtQepZs3M0YlD2ccg6xTuPcfjJV0L38kfAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPi2gIy8KAKUVIiXCGVquIv%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADILOjh0Pew9n6weQUgP9YUncxN6eTaIeZBGO2B0RuXMpjiwn2TJNP4cUGZOiyP7PL4nnOzPvUj5kWXqT7RWGq1kEdI%3D&product=jira&product=confluence)

---

## Problem
- Teams miss **30/60/90-day auto-renewal cutoffs** buried in Confluence contracts and get locked into unwanted renewals.
- Vendor renewal hikes (**+15%–20%**) slip past **5% price caps** because contract terms sit in Confluence while approvals happen in Jira.
- Finance pays full renewal invoices without claiming **10%–50% SLA outage credits** from linked Jira incidents.

## What It Does
- **Renewal & SLA Score (`0–100`) (`jira:issuePanel`):** Calculates exact days to auto-renewal lock-in, price-cap overcharge (`$`), and recoverable SLA outage credits (`$9,960` demo recovery).
- **Spend Radar (`jira:projectPage`):** Ranks open vendor renewals by risk and dollar savings, with a **1-Click `Seed 3 Demo Vendor Scenarios`** button.
- **SHA-256 KVS Duplicate Guard:** Posts cited negotiation briefs to Jira comments and prevents duplicate comment spam via `@forge/kvs`.
- **Rovo Agent + Atlassian MCP (`ClauseLedger Advisor`):** Exposes 4 deterministic `GET` actions (`audit-vendor-renewal`, `calculate-sla-rebate`, `list-renewal-traps`, `trace-vendor-graph`).

## 60-Second Judge Quickstart
1. Install **ClauseLedger** using the **1-Click Production Install Link** above.
2. Open any Jira project → click **ClauseLedger Spend Radar** → click **`Seed 3 Demo Vendor Scenarios`**.
3. Open the high-risk renewal issue to inspect the **ClauseLedger Issue Panel** and post a **Cited Negotiation Brief**.
4. Ask **ClauseLedger Advisor** in Rovo Chat: *"Audit this vendor renewal issue for auto-renewal traps and SLA credits."*

## Live Production Screenshots (`one-atlas-nawy.atlassian.net`)
| View | Live Screenshot |
|---|---|
| **1. ClauseLedger Spend Radar (`jira:projectPage`)** | ![Spend Radar](docs/screenshots/01_spend_radar.png) |
| **2. Renewal & SLA Audit Panel (`jira:issuePanel`)** | ![Issue Panel](docs/screenshots/02_issue_panel.png) |
| **3. SHA-256 KVS Duplicate Comment Guard** | ![Audit Comment & KVS Guard](docs/screenshots/03_audit_comment_kvs.png) |
| **4. Live Rovo Agent (`ClauseLedger Advisor`) & MCP** | ![Rovo Agent](docs/screenshots/04_rovo_agent_mcp.png) |
| **5. Forge Production Distribution (`Runs on Atlassian`)** | ![Forge Distribution](docs/screenshots/05_forge_distribution_roa.png) |

## Local Verification
```bash
npm test   # 18/18 unit tests pass
forge lint # 0 issues
```
