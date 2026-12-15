# ClauseLedger — Deterministic Vendor Renewal, Auto-Renew Trap & SLA Rebate Radar for Jira + Confluence

> Built for **Atlassian Codegeist 2026** — Category: **Apps for Business Teams**  
> Targeting Bonus Prizes: **Best Agents (`rovo:agent`)** · **Best App with Atlassian MCP (`rovo:mcp`)** · **Best Apps with Teamwork Graph Integration**  
> Architecture: **100% Runs on Atlassian (Zero External Network Egress — Verified via `forge eligibility -e production`)**  
> Forge App ID: `ari:cloud:ecosystem::app/fdcfe707-8da2-4bfd-aab9-9bf5b436bd84` · Live Enterprise Demo Site: `https://one-atlas-nawy.atlassian.net`

### Production 1-Click Installation Link (Jira + Confluence)
- **Install ClauseLedger (Production v2.0.0):** [Install on your Atlassian Cloud Site](https://developer.atlassian.com/console/install/fdcfe707-8da2-4bfd-aab9-9bf5b436bd84?signature=AYABeJv%2BcmmGmEGIcVjaf6S3Bs8AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBwffJqkEAUnwyq4V4Qavw0QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDK3GrNgJXjoegVo0KAIBEIA7Wx6fiO%2BwuBxvoeW9tpGj%2FZ0BrIMMEsQzyr3%2BopS8Db1Ah0asFQ44BoNSTQkmZSn2EploJi25Ay3MowkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFAyKBzHFxsj%2FE%2BQXDey6flAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMr0A7%2BywUAYISribvAgEQgDtaDIZtNU0l%2BGQa6zbZrw2zgv8kcgBz3avono%2BFgpr7NKhDxaZ%2BkMzk99kg%2BIulBnZLMM6fxn1AM%2FmZDwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZXrPCNIJlH7XzE0ny4d9dQAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwoNE3B8Qrs3NNlKWoCARCAO%2FPbx4zdwIDAkbuFLOvj%2FsHUz9glXB7foy98BCxBN1jkNY6QtQepZs3M0YlD2ccg6xTuPcfjJV0L38kfAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPi2gIy8KAKUVIiXCGVquIv%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADILOjh0Pew9n6weQUgP9YUncxN6eTaIeZBGO2B0RuXMpjiwn2TJNP4cUGZOiyP7PL4nnOzPvUj5kWXqT7RWGq1kEdI%3D&product=jira&product=confluence)
- **Privacy Policy:** [PRIVACY.md](https://github.com/yaka612-jpg/clauseledger/blob/main/PRIVACY.md) (`Stores personal data? No`)
- **Public YouTube Demo Video (2m 41s, 1080p Live Jira + Confluence + Rovo):** https://youtu.be/Xe2P7Q_wHY0

---

## The Business Problem

Finance, Procurement, and Legal teams track vendor renewals in **Jira**, store contract terms (auto-renewal notice deadlines, price-escalation caps, SLA penalties, DPAs) in **Confluence**, and log vendor outages in **linked Jira incident tickets**. Because those signals are siloed across products, teams routinely:
1. Miss **30/60/90-day auto-renewal cancellation cutoffs**, getting silently locked into another year.
2. Approve **+15%–20% SaaS price hikes** that violate a **5% price cap** buried in a Confluence MSA.
3. Pay full renewal invoices without claiming **10%–50% SLA service credits** owed from linked production outage tickets.

---

## How ClauseLedger Solves It (Deterministic Math, Cited Evidence)

1. **`jira:issuePanel` — ClauseLedger Renewal & SLA Audit (`render: native`)**:
   - Scores every vendor issue from **0–100** across **8 weighted procurement, legal & SLA checks** with strict deterministic hard gates (`<= 49` Renegotiate/Block, `<= 69` Caution, `>= 75` Ready to Approve).
   - Computes exact **days left before silent auto-renewal lock-in**, **price-cap overcharge (`$`)**, and **recoverable SLA service credit (`$`)** from linked Jira outage tickets.
   - Posts a **SHA-256 deduplicated Negotiation & Audit Brief** directly to the Jira issue comment thread (stored in Forge KVS `storage:app` so unchanged audits never spam duplicates).
2. **`jira:projectPage` — ClauseLedger Spend Radar (`render: native`)**:
   - Executive Business Dashboard ranking all open vendor issues by risk score and recoverable dollar savings, featuring a **1-Click `Seed 3 Demo Vendor Scenarios` button** so judges can test all scenarios in 15 seconds.
3. **`rovo:agent` (`ClauseLedger Advisor`) + `rovo:mcp` (`ClauseLedger MCP`)**:
   - Exposes 4 deterministic `GET` actions (`audit-vendor-renewal`, `calculate-sla-rebate`, `list-renewal-traps`, `trace-vendor-graph`) to both Rovo Chat and external MCP clients.
4. **Teamwork Graph Integration**:
   - Traverses Atlassian Teamwork Graph (`read:graph:issue:jira`, `read:graph:page:confluence`, `read:graph:user:atlassian` + cross-product Jira/Confluence links) to connect each renewal ticket to its Confluence MSA, outage incidents, and accountable budget owner.

---

## 60-Second Judge Quickstart

1. Install **ClauseLedger** on any Jira Cloud site using the Installation Link provided on Devpost.
2. Open any Jira project and click **ClauseLedger Spend Radar** in the left sidebar.
3. Click **`Seed 3 Demo Vendor Scenarios (1-Click Judge Setup)`** — ClauseLedger creates 4 realistic linked Jira issues (`1` 240m Outage Incident, `1` High-Risk Auto-Renew Trap + 18% Uncapped Hike = `\$9,960` recoverable savings, `1` Missing DPA Caution, and `1` Healthy `100/100` Renewal).
4. Open the seeded High-Risk Renewal issue to inspect the live **ClauseLedger Issue Panel** and click **Post Cited Negotiation Brief to Issue** (click a second time to verify SHA-256 KVS duplicate protection).
5. Open **Rovo Chat** and ask **ClauseLedger Advisor**: *"Audit this vendor renewal issue for auto-renewal traps and SLA credits."*

---

## Live Production Screenshots (`one-atlas-nawy.atlassian.net`)

| View | Live Screenshot |
|---|---|
| **1. ClauseLedger Spend Radar (`jira:projectPage`)** | ![Spend Radar](docs/screenshots/01_spend_radar.png) |
| **2. Renewal & SLA Audit Panel (`jira:issuePanel`)** | ![Issue Panel](docs/screenshots/02_issue_panel.png) |
| **3. SHA-256 KVS Duplicate Comment Guard** | ![Audit Comment & KVS Guard](docs/screenshots/03_audit_comment_kvs.png) |
| **4. Live Rovo Agent (`ClauseLedger Advisor`) & MCP** | ![Rovo Agent](docs/screenshots/04_rovo_agent_mcp.png) |
| **5. Forge Production Distribution (`Runs on Atlassian`)** | ![Forge Distribution](docs/screenshots/05_forge_distribution_roa.png) |

---

## Local Development & Verification

```bash
npm install
npm test          # Runs deterministic quantitative, SLA rebate & ADF test suite
forge lint        # Validates manifest.yml & Forge UI Kit / Rovo / MCP schema
forge deploy -e production
```

*Zero external APIs, zero third-party LLMs, zero outbound data egress — 100% Runs on Atlassian.*
