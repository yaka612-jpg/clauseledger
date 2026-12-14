# Codegeist 2026 Devpost Submission Copy — ClauseLedger

- **Project Name:** `ClauseLedger`
- **Elevator Pitch (Tagline):** `Deterministic vendor renewal, auto-renew trap & SLA outage rebate radar for Jira + Confluence — 100% Runs on Atlassian.`
- **Primary Category:** `Apps for Business Teams`
- **Bonus Prizes Selected:**
  - `Best Agents (Rovo / Assignable Agents)`
  - `Best App with Atlassian MCP`
  - `Best Apps with Teamwork Graph Integration`
- **Built With:** `atlassian-forge`, `jira-cloud`, `confluence-cloud`, `rovo-agent`, `atlassian-mcp`, `teamwork-graph`, `forge-ui-kit`, `nodejs24`
- **Forge App ID:** `ari:cloud:ecosystem::app/fdcfe707-8da2-4bfd-aab9-9bf5b436bd84`
- **Runs on Atlassian:** Verified eligible (`forge eligibility -e production` — zero external egress, `Stores personal data? No`)
- **Live Enterprise Rovo Demo Site:** `https://one-atlas-nawy.atlassian.net`
- **Public GitHub Repository:** `https://github.com/yaka612-jpg/clauseledger`
- **Public YouTube Demo Video (2m 41s, 1080p):** `https://youtu.be/uRspWqReGxU`
- **Production Forge Installation Link (Jira + Confluence):**
  `https://developer.atlassian.com/console/install/fdcfe707-8da2-4bfd-aab9-9bf5b436bd84?signature=AYABeJv%2BcmmGmEGIcVjaf6S3Bs8AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBwffJqkEAUnwyq4V4Qavw0QAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDK3GrNgJXjoegVo0KAIBEIA7Wx6fiO%2BwuBxvoeW9tpGj%2FZ0BrIMMEsQzyr3%2BopS8Db1Ah0asFQ44BoNSTQkmZSn2EploJi25Ay3MowkAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgFAyKBzHFxsj%2FE%2BQXDey6flAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMr0A7%2BywUAYISribvAgEQgDtaDIZtNU0l%2BGQa6zbZrw2zgv8kcgBz3avono%2BFgpr7NKhDxaZ%2BkMzk99kg%2BIulBnZLMM6fxn1AM%2FmZDwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAZXrPCNIJlH7XzE0ny4d9dQAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAwoNE3B8Qrs3NNlKWoCARCAO%2FPbx4zdwIDAkbuFLOvj%2FsHUz9glXB7foy98BCxBN1jkNY6QtQepZs3M0YlD2ccg6xTuPcfjJV0L38kfAgAAAAAMAAAQAAAAAAAAAAAAAAAAAPi2gIy8KAKUVIiXCGVquIv%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADILOjh0Pew9n6weQUgP9YUncxN6eTaIeZBGO2B0RuXMpjiwn2TJNP4cUGZOiyP7PL4nnOzPvUj5kWXqT7RWGq1kEdI%3D&product=jira&product=confluence`

---

## Inspiration
Finance, Procurement, and Legal teams manage vendor renewals in Jira, keep Master Services Agreements (MSAs) in Confluence, and log production vendor outages in linked Jira incident tickets. Because those three signals live in separate silos, teams routinely miss 60-day auto-renewal notice cutoffs, approve uncapped +15%–20% SaaS price hikes that violate a 5% Confluence contract cap, and pay renewal invoices without claiming 10%–50% SLA service credits owed from linked outage tickets.

## What It Does
**ClauseLedger** runs 100% natively on Atlassian Forge (`nodejs24.x`, zero external network egress) and turns scattered Jira + Confluence records into deterministic, dollar-quantified renewal governance:
1. **Jira Issue Panel (`ClauseLedger Renewal & SLA Audit`)**: Scores any vendor/procurement issue (`0–100`) across 8 weighted checks with cited evidence, computes exact **days left until silent auto-renewal lock-in**, **price-cap overcharge (`$`)**, **Expected Lock-In Value-at-Risk (`ELVaR`)**, and **recoverable SLA service credit (`$`)** from linked outage tickets. Generates a **Ready-to-Send Vendor Counter-Offer Draft** and posts a **SHA-256 deduplicated Negotiation Brief** to the issue comment thread (guarded by Forge KVS `storage:app`).
2. **Jira Project Page (`ClauseLedger Spend Radar`)**: Executive portfolio dashboard ranking all open vendor renewals by risk score and `ELVaR`, featuring a **1-Click `Seed 3 Demo Vendor Scenarios` button** that creates a real Confluence MSA contract page plus 4 linked Jira vendor & outage tickets so judges can test the complete cross-product flow in 30 seconds.
3. **Rovo Agent (`ClauseLedger Advisor`) & Atlassian MCP (`ClauseLedger MCP`)**: Exposes 4 deterministic `actionVerb: GET` tools (`audit-vendor-renewal`, `calculate-sla-rebate`, `list-renewal-traps`, `trace-vendor-graph`) grounded strictly in cited Jira, Confluence, and Teamwork Graph data.
4. **Proactive Jira Trigger (`ignoreSelf: true`)**: Automatically caches updated risk snapshots in Forge KVS on `avi:jira:created:issue` / `avi:jira:updated:issue` without mutating Jira or causing event loops.

## Bonus Prize Justifications
- **Best Agents (`rovo:agent`)**: `ClauseLedger Advisor` never guesses or hallucinates dollar amounts; every response invokes our 4 deterministic Forge actions and quotes exact Jira issue keys, Confluence MSA page IDs, dollar savings, and notice cutoffs.
- **Best App with Atlassian MCP (`rovo:mcp`)**: `clauseledger-mcp` exposes the same 4 read-only `GET` tools via `rovo:mcp`, allowing external enterprise procurement/finance MCP clients and Rovo agents to query live renewal risk, SLA credits, and graph context cleanly.
- **Best Apps with Teamwork Graph Integration**: Declares `read:graph:issue:jira`, `read:graph:page:confluence`, and `read:graph:user:atlassian` scopes and traverses Jira Renewal Issue ↔ Linked Confluence MSA Page ↔ Linked Jira Outage Incidents ↔ Accountable Budget Owner (`trace-vendor-graph`).

## Judge Installation & 60-Second Testing Instructions
1. Install **ClauseLedger** onto a Forge Demo Site (with Jira, Confluence, and Rovo enabled) using our Production Forge Installation Link.
2. Open any Jira project and click **ClauseLedger Spend Radar** in the project sidebar.
3. Click **`Seed 3 Demo Vendor Scenarios (1-Click Judge Setup)`** — ClauseLedger creates 1 Confluence MSA page and 4 linked Jira issues (`CloudMetrics` 240m outage + `\$9,960` auto-renew/hike trap, `SynthVoice` missing DPA, and `VaultGrid` 100/100 healthy renewal).
4. Open the seeded `CloudMetrics Enterprise Renewal` issue to inspect the live Issue Panel, review the auto-generated Vendor Counter-Offer, and click **Post Cited Negotiation Brief to Issue** (click twice to verify SHA-256 KVS duplicate protection).
5. Open **Rovo Chat**, select **ClauseLedger Advisor**, and ask: *"Audit this vendor renewal issue for auto-renewal traps and SLA credits."*
