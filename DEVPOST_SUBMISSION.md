# Codegeist 2026 Devpost Submission Copy — ClauseLedger

- **Project Name:** `ClauseLedger`
- **Elevator Pitch (Tagline):** `Deterministic vendor renewal, auto-renew trap & SLA outage rebate radar for Jira + Confluence — 100% Runs on Atlassian.`
- **Primary Category:** `Apps for Business Teams`
- **Bonus Prizes Selected:**
  - `Best Agents (Rovo / Assignable Agents)`
  - `Best App with Atlassian MCP`
  - `Best Apps with Teamwork Graph Integration`
- **Built With:** `atlassian-forge`, `jira-cloud`, `confluence-cloud`, `rovo-agent`, `atlassian-mcp`, `teamwork-graph`, `forge-ui-kit`, `nodejs24`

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
