# ClauseLedger — Deterministic Vendor Renewal, Auto-Renew Trap & SLA Rebate Radar for Jira + Confluence

> Built for **Atlassian Codegeist 2026** — Category: **Apps for Business Teams**  
> Targeting Bonus Prizes: **Best Agents (`rovo:agent`)** · **Best App with Atlassian MCP (`rovo:mcp`)** · **Best Apps with Teamwork Graph Integration**  
> Architecture: **100% Runs on Atlassian (Zero External Network Egress)**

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

## Local Development & Verification

```bash
npm install
npm test          # Runs deterministic quantitative, SLA rebate & ADF test suite
forge lint        # Validates manifest.yml & Forge UI Kit / Rovo / MCP schema
forge deploy -e production
```

*Zero external APIs, zero third-party LLMs, zero outbound data egress — 100% Runs on Atlassian.*
