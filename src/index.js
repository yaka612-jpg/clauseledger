import ResolverModule from '@forge/resolver';
import {
  getPortfolioDashboard,
  getVendorIssueAudit,
  postAuditBriefToIssue,
  seedDemoVendorScenarios
} from './services/clauseledger.js';

const Resolver = ResolverModule.default || ResolverModule;
const resolver = new Resolver();

function issueKeyFromContext(context) {
  return context?.extension?.issue?.key || context?.issue?.key || null;
}

function projectKeyFromContext(context) {
  return context?.extension?.project?.key || context?.project?.key || null;
}

resolver.define('getIssueAudit', async ({ payload, context }) => {
  const issueKey = payload?.issueKey || issueKeyFromContext(context);
  if (!issueKey) return { error: 'Open ClauseLedger on a Jira issue to run a renewal audit.' };
  try {
    return await getVendorIssueAudit(issueKey);
  } catch (err) {
    return { error: err?.message || 'ClauseLedger audit failed.' };
  }
});

resolver.define('getPortfolioDashboard', async ({ payload, context }) => {
  const projectKey = payload?.projectKey || projectKeyFromContext(context);
  if (!projectKey) return { error: 'Open ClauseLedger Spend Radar from a Jira project page.' };
  try {
    return await getPortfolioDashboard(projectKey);
  } catch (err) {
    return { error: err?.message || 'ClauseLedger portfolio scan failed.' };
  }
});

resolver.define('postAuditComment', async ({ payload, context }) => {
  const issueKey = payload?.issueKey || issueKeyFromContext(context);
  if (!issueKey) return { error: 'Missing Jira issue key.' };
  try {
    return await postAuditBriefToIssue(issueKey);
  } catch (err) {
    return { error: err?.message || 'Failed to post negotiation brief.' };
  }
});

resolver.define('seedDemoIssues', async ({ payload, context }) => {
  const projectKey = payload?.projectKey || projectKeyFromContext(context);
  if (!projectKey) return { error: 'Missing Jira project key.' };
  try {
    return await seedDemoVendorScenarios(projectKey);
  } catch (err) {
    return { error: err?.message || 'Failed to seed demo vendor issues.' };
  }
});

export const handler = resolver.getDefinitions();

// Rovo Agent & Atlassian MCP (`rovo:mcp`) Deterministic Actions
async function safeAction(fn) {
  try {
    return await fn();
  } catch (err) {
    return `ClauseLedger could not complete this request: ${err?.message || 'Unknown error'}`;
  }
}

export async function auditVendorRenewal(payload) {
  return safeAction(async () => {
    const { briefText } = await getVendorIssueAudit(payload?.issueKey);
    return briefText;
  });
}

export async function calculateSlaRebate(payload) {
  return safeAction(async () => {
    const { report } = await getVendorIssueAudit(payload?.issueKey);
    const { sla, terms } = report;
    const incList = sla.citedIncidents.length
      ? sla.citedIncidents.map((i) => `${i.key} (${i.downtimeMinutes}m)`).join(', ')
      : 'None';
    return [
      `ClauseLedger SLA Rebate Calculation — ${report.issueKey}`,
      `Annual Spend: ${terms.annualSpendUsd ? '$' + terms.annualSpendUsd.toLocaleString('en-US') : 'Unspecified'}`,
      `SLA Target: ${sla.slaTargetPct}% (Allowed downtime: ${sla.allowedDowntimeMin}m/mo)`,
      `Verified Linked Downtime: ${sla.totalDowntimeMin}m => Realized Uptime: ${sla.realizedUptimePct}%`,
      `Breach Over Allowance: ${sla.breachMinutes}m | Credit Tier: ${sla.creditTierPct}% monthly fee`,
      `Recoverable Service Credit: $${sla.recoverableCreditUsd.toLocaleString('en-US')}`,
      `Cited Jira Incidents: ${incList}`
    ].join('\n');
  });
}

export async function listRenewalTraps(payload) {
  return safeAction(async () => {
    const { summary, rows } = await getPortfolioDashboard(payload?.projectKey);
    const header = `ClauseLedger Portfolio (${summary.projectKey}): ${summary.totalIssuesAudited} vendor issues | $${summary.totalAnnualSpendUsd.toLocaleString('en-US')} audited spend | $${summary.totalRecoverableUsd.toLocaleString('en-US')} recoverable savings | ${summary.criticalTrapsCount} critical traps.`;
    const lines = rows.slice(0, 8).map(
      (r) => `- ${r.issueKey}: ${r.score}/100 (${r.verdict}) | Recoverable: $${r.totalRecoverableUsd.toLocaleString('en-US')} | Notice: ${r.exposure.noticeCutoffDate || 'N/A'}`
    );
    return [header, ...lines].join('\n');
  });
}

export async function traceVendorGraph(payload) {
  return safeAction(async () => {
    const { report, graph } = await getVendorIssueAudit(payload?.issueKey);
    const lines = [
      `ClauseLedger Teamwork Graph — ${report.issueKey} (${graph.nodeCount} connected nodes, GraphQL active: ${graph.teamworkGraphApiAvailable})`,
      ...graph.nodes.map((n) => `- [${n.type}] ${n.id}: ${n.label} (${n.status})`)
    ];
    return lines.join('\n');
  });
}

// Proactive Jira event trigger (ignoreSelf: true in manifest.yml prevents loops; never mutates Jira)
export async function onIssueEvent(event) {
  const issueKey = event?.issue?.key;
  if (!issueKey) return;
  try {
    const { report } = await getVendorIssueAudit(issueKey);
    const { kvs } = await import('@forge/kvs');
    await kvs.set(`latest-audit:${issueKey}`, {
      score: report.score,
      verdict: report.verdict,
      recoverableUsd: report.totalRecoverableUsd,
      fingerprint: report.fingerprint,
      updatedAt: new Date().toISOString()
    });
  } catch {
    // Background trigger must never fail loudly on non-vendor issues
  }
}
