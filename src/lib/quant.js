/**
 * ClauseLedger Deterministic Quantitative Procurement, Auto-Renew & SLA Engines.
 * Zero LLM guesswork: same Jira + Confluence + Teamwork Graph inputs => identical score & dollars.
 */
import crypto from 'node:crypto';

export const COMMENT_MARKER = '[ClauseLedger-Audit-v1]';
const MONTHLY_MINUTES = 30 * 24 * 60; // 43,200 minutes/month

function parseMoney(str) {
  if (!str) return null;
  const clean = String(str).replace(/,/g, '').trim();
  const m = clean.match(/(\d+(?:\.\d+)?)\s*([kKmM])?/);
  if (!m) return null;
  let val = Number(m[1]);
  if (!Number.isFinite(val) || val <= 0) return null;
  const unit = (m[2] || '').toLowerCase();
  if (unit === 'k') val *= 1000;
  if (unit === 'm') val *= 1_000_000;
  return Math.round(val * 100) / 100;
}

export function parseDowntimeMinutes(text) {
  const s = String(text || '');
  let total = 0;
  // The same outage is often restated in both the issue title and its body
  // (e.g. "Downtime: 240m" twice). Identical normalized durations are counted once;
  // distinct durations (e.g. 30 min + 1.5 hrs) still accumulate.
  const seen = new Set();
  const explicit = [...s.matchAll(/(?:downtime|outage|sla[- ]?breach)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours|m|min|mins|minutes)\b/gi)];
  for (const m of explicit) {
    const val = Number(m[1]);
    const unit = m[2].toLowerCase();
    if (Number.isFinite(val) && val > 0) {
      const minutes = unit.startsWith('h') ? val * 60 : val;
      if (seen.has(minutes)) continue;
      seen.add(minutes);
      total += minutes;
    }
  }
  return Math.round(total);
}

/**
 * Extracts structured contract & procurement terms from Jira issue + linked Confluence pages.
 */
export function extractContractTerms({
  summary = '',
  descriptionText = '',
  dueDate = null,
  labels = [],
  commentsText = '',
  confluencePages = []
}) {
  const jiraCorpus = `${summary}\n${descriptionText}\n${commentsText}`;
  const confluenceCorpus = confluencePages.map((p) => `[Confluence:${p.id} ${p.title}]\n${p.text || ''}`).join('\n');
  const fullCorpus = `${jiraCorpus}\n${confluenceCorpus}`;

  // 1. Annual Spend ($)
  let annualSpendUsd = null;
  let spendCitation = null;
  const spendPatterns = [
    /(?:annual\s*(?:spend|value|contract\s*value|acv|cost|fee)|contract\s*value)\s*[:=]\s*\$?([\d,]+(?:\.\d+)?\s*[kKmM]?)/i,
    /\$\s*([\d,]+(?:\.\d+)?\s*[kKmM]?)\s*(?:\/\s*(?:yr|year|annual)|per\s*year|annually)/i
  ];
  for (const pat of spendPatterns) {
    const m = fullCorpus.match(pat);
    if (m) {
      annualSpendUsd = parseMoney(m[1]);
      if (annualSpendUsd) {
        spendCitation = confluenceCorpus.includes(m[0]) ? 'Confluence Contract' : 'Jira Issue';
        break;
      }
    }
  }

  // 2. Renewal Date (YYYY-MM-DD)
  let renewalDate = dueDate || null;
  let renewalCitation = dueDate ? 'Jira duedate' : null;
  const rdMatch = fullCorpus.match(/(?:renewal\s*date|contract\s*end|term\s*end)\s*[:=]\s*(\d{4}-\d{2}-\d{2})/i);
  if (rdMatch) {
    renewalDate = rdMatch[1];
    renewalCitation = confluenceCorpus.includes(rdMatch[0]) ? 'Confluence Contract' : 'Jira Issue';
  }

  // 3. Auto-Renewal Notice Period (days)
  let noticeDays = null;
  let noticeCitation = null;
  const noticeMatch =
    fullCorpus.match(/(?:notice\s*(?:period|window)|auto[- ]?renew(?:al)?\s*notice)\s*[:=]?\s*(\d{1,3})\s*(?:-?\s*days?|d\b)/i) ||
    fullCorpus.match(/(\d{1,3})\s*-?\s*day\s*(?:auto[- ]?renew(?:al)?\s*)?(?:notice|cancellation\s*window)/i);
  if (noticeMatch) {
    noticeDays = Number(noticeMatch[1]);
    noticeCitation = confluenceCorpus.includes(noticeMatch[0]) ? 'Confluence Contract' : 'Jira Issue';
  }

  // 4. Price-Escalation Cap (%) vs Proposed Hike (%)
  let contractPriceCapPct = null;
  let capCitation = null;
  const capMatch = fullCorpus.match(/(?:price[- ]?(?:escalation\s*)?cap|cpi\s*cap|max(?:imum)?\s*(?:annual\s*)?(?:increase|hike))\s*[:=]?\s*(\d+(?:\.\d+)?)\s*%/i);
  if (capMatch) {
    contractPriceCapPct = Number(capMatch[1]);
    capCitation = confluenceCorpus.includes(capMatch[0]) ? 'Confluence Contract' : 'Jira Issue';
  }

  let proposedHikePct = null;
  const hikeMatch = fullCorpus.match(/(?:proposed\s*(?:price\s*)?(?:increase|hike)|price\s*hike|uplift|quote\s*increase)\s*[:=]?\s*\+?(\d+(?:\.\d+)?)\s*%/i) ||
    fullCorpus.match(/(\d+(?:\.\d+)?)\s*%\s*(?:price\s*)?(?:hike|increase|uplift)/i);
  if (hikeMatch) {
    proposedHikePct = Number(hikeMatch[1]);
  }

  // 5. SLA Target (%)
  let slaTargetPct = null;
  const slaMatch = fullCorpus.match(/(?:sla\s*(?:target|uptime|guarantee)?|uptime\s*(?:sla|guarantee))\s*[:=]?\s*(9\d(?:\.\d{1,3})?)\s*%/i) ||
    fullCorpus.match(/(99\.\d{1,2})\s*%\s*sla/i);
  if (slaMatch) {
    slaTargetPct = Number(slaMatch[1]);
  }

  // 6. DPA / Security Compliance & Executive Sign-Off
  const dpaVerified = /\b(dpa\s*(?:signed|verified|attached|approved)|soc\s*2\s*(?:type\s*ii|verified|passed)|iso\s*27001\s*verified)\b/i.test(fullCorpus) ||
    labels.some((l) => /^(dpa-verified|soc2-verified|security-approved)$/i.test(l));
  const dpaMissingExplicit = /\b(missing\s*dpa|no\s*dpa|dpa\s*pending|dpa\s*required)\b/i.test(fullCorpus);
  const creditAlreadyClaimed = labels.some((l) => /^(sla-credit-claimed|rebate-applied)$/i.test(l));
  const execSignedOff = /\b(cfo\s*approved|vp\s*finance\s*approved|legal\s*signed\s*off|renewal\s*approved)\b/i.test(fullCorpus) ||
    labels.some((l) => /^(finance-approved|legal-approved)$/i.test(l));

  return {
    annualSpendUsd,
    spendCitation,
    renewalDate,
    renewalCitation,
    noticeDays,
    noticeCitation,
    contractPriceCapPct,
    capCitation,
    proposedHikePct,
    slaTargetPct,
    dpaVerified: dpaVerified && !dpaMissingExplicit,
    dpaMissingExplicit,
    creditAlreadyClaimed,
    execSignedOff
  };
}

/**
 * Logistic silent-lock-in probability P_lock(d) = 1 / (1 + exp((d - 7) / 4))
 * smoothly rises toward 1.0 as daysUntilNoticeCutoff approaches 0 or goes negative.
 */
export function computeLockInProbability(daysUntilNoticeCutoff) {
  if (!Number.isFinite(daysUntilNoticeCutoff)) return 0;
  const clamped = Math.max(-60, Math.min(180, daysUntilNoticeCutoff));
  const p = 1 / (1 + Math.exp((clamped - 7) / 4));
  return Math.round(p * 10000) / 10000;
}

/**
 * Engine 1: Auto-Renewal Notice-Window Cutoff & Price-Cap Breach Dollar Exposure.
 */
export function computeRenewalExposure(terms, referenceDateIso = null) {
  const now = referenceDateIso ? new Date(`${referenceDateIso}T00:00:00Z`) : new Date();
  let noticeCutoffDate = null;
  let daysUntilNoticeCutoff = null;
  let noticeStatus = 'UNKNOWN';

  if (terms.renewalDate && Number.isFinite(terms.noticeDays)) {
    const ren = new Date(`${terms.renewalDate}T00:00:00Z`);
    if (!Number.isNaN(ren.getTime())) {
      const cutoff = new Date(ren.getTime() - terms.noticeDays * 86400 * 1000);
      noticeCutoffDate = cutoff.toISOString().slice(0, 10);
      daysUntilNoticeCutoff = Math.ceil((cutoff.getTime() - now.getTime()) / (86400 * 1000));
      if (daysUntilNoticeCutoff < 0) {
        noticeStatus = 'MISSED_LOCKED_IN';
      } else if (daysUntilNoticeCutoff <= 7) {
        noticeStatus = 'CRITICAL_CUTOFF';
      } else if (daysUntilNoticeCutoff <= 21) {
        noticeStatus = 'WARNING_CUTOFF';
      } else {
        noticeStatus = 'SAFE_WINDOW';
      }
    }
  }

  let excessPriceHikePct = 0;
  let excessPriceHikeUsd = 0;
  if (
    Number.isFinite(terms.proposedHikePct) &&
    Number.isFinite(terms.contractPriceCapPct) &&
    terms.proposedHikePct > terms.contractPriceCapPct
  ) {
    excessPriceHikePct = Math.round((terms.proposedHikePct - terms.contractPriceCapPct) * 100) / 100;
    if (Number.isFinite(terms.annualSpendUsd)) {
      excessPriceHikeUsd = Math.round((excessPriceHikePct / 100) * terms.annualSpendUsd * 100) / 100;
    }
  }

  const lockInProbability = computeLockInProbability(daysUntilNoticeCutoff);
  const lockInExposureUsd =
    ['MISSED_LOCKED_IN', 'CRITICAL_CUTOFF'].includes(noticeStatus) && Number.isFinite(terms.annualSpendUsd)
      ? terms.annualSpendUsd
      : 0;

  return {
    noticeCutoffDate,
    daysUntilNoticeCutoff,
    noticeStatus,
    lockInProbability,
    excessPriceHikePct,
    excessPriceHikeUsd,
    lockInExposureUsd
  };
}

/**
 * Engine 2: SLA Uptime Breach & Dollar Service-Credit Reconciler.
 */
export function computeSlaRebate({ annualSpendUsd, slaTargetPct, linkedIncidents = [] }) {
  const target = Number.isFinite(slaTargetPct) ? slaTargetPct : 99.9;
  const allowedDowntimeMin = Math.round(((100 - target) / 100) * MONTHLY_MINUTES * 10) / 10;

  const citedIncidents = [];
  let totalDowntimeMin = 0;
  for (const inc of linkedIncidents) {
    const mins = Number.isFinite(inc.downtimeMinutes)
      ? inc.downtimeMinutes
      : parseDowntimeMinutes(`${inc.summary || ''}\n${inc.descriptionText || ''}`);
    if (mins > 0) {
      totalDowntimeMin += mins;
      citedIncidents.push({ key: inc.key, summary: inc.summary, downtimeMinutes: mins });
    }
  }

  const realizedUptimePct = Math.max(0, Math.round((1 - totalDowntimeMin / MONTHLY_MINUTES) * 100000) / 1000);
  const breachMinutes = Math.max(0, Math.round((totalDowntimeMin - allowedDowntimeMin) * 10) / 10);

  let creditTierPct = 0;
  if (breachMinutes > 0) {
    if (realizedUptimePct < 95.0) creditTierPct = 50;
    else if (realizedUptimePct < 99.0) creditTierPct = 25;
    else creditTierPct = 10;
  }

  const monthlySpendUsd = Number.isFinite(annualSpendUsd) ? annualSpendUsd / 12 : 0;
  const recoverableCreditUsd = Math.round(monthlySpendUsd * (creditTierPct / 100) * 100) / 100;

  return {
    slaTargetPct: target,
    allowedDowntimeMin,
    totalDowntimeMin,
    breachMinutes,
    realizedUptimePct,
    creditTierPct,
    recoverableCreditUsd,
    citedIncidents
  };
}

/**
 * Engine 3: 8-Check Deterministic Procurement Readiness & Clause Score (0-100) + Hard Gates.
 */
export function evaluateVendorRenewal(input, referenceDateIso = null) {
  const terms = extractContractTerms(input);
  const exposure = computeRenewalExposure(terms, referenceDateIso);
  const sla = computeSlaRebate({
    annualSpendUsd: terms.annualSpendUsd,
    slaTargetPct: terms.slaTargetPct,
    linkedIncidents: input.linkedIncidents || []
  });

  const confluenceCount = (input.confluencePages || []).length;
  const hasOwner = Boolean(input.assigneeName);
  const checks = [
    {
      id: 'annual_spend',
      label: 'Annual Spend Cited',
      maxPoints: 15,
      points: terms.annualSpendUsd ? 15 : 0,
      status: terms.annualSpendUsd ? 'pass' : 'fail',
      citation: terms.annualSpendUsd
        ? `$${terms.annualSpendUsd.toLocaleString('en-US')}/yr (${terms.spendCitation})`
        : 'Missing annual spend in Jira/Confluence'
    },
    {
      id: 'notice_window',
      label: 'Auto-Renew Notice Cutoff',
      maxPoints: 15,
      points:
        exposure.noticeStatus === 'SAFE_WINDOW'
          ? 15
          : exposure.noticeStatus === 'WARNING_CUTOFF'
            ? 8
            : 0,
      status:
        exposure.noticeStatus === 'SAFE_WINDOW'
          ? 'pass'
          : exposure.noticeStatus === 'WARNING_CUTOFF'
            ? 'warn'
            : 'fail',
      citation:
        exposure.noticeCutoffDate
          ? `Cutoff ${exposure.noticeCutoffDate} (${exposure.daysUntilNoticeCutoff}d left · ${terms.noticeDays}d notice)`
          : 'Missing renewal date or notice period'
    },
    {
      id: 'contract_context',
      label: 'Linked Contract / Terms Evidence',
      maxPoints: 15,
      points: confluenceCount > 0 ? 15 : terms.contractPriceCapPct !== null || terms.noticeDays !== null ? 8 : 0,
      status: confluenceCount > 0 ? 'pass' : terms.contractPriceCapPct !== null ? 'warn' : 'fail',
      citation:
        confluenceCount > 0
          ? `${confluenceCount} linked Confluence page(s): ${(input.confluencePages || []).map((p) => p.title).join(', ')}`
          : terms.contractPriceCapPct !== null
            ? 'Inline Jira terms cited (link Confluence MSA for full audit trail)'
            : 'No Confluence MSA or contract clauses linked'
    },
    {
      id: 'price_cap',
      label: 'Price-Escalation Cap Check',
      maxPoints: 15,
      points:
        exposure.excessPriceHikeUsd > 0
          ? 0
          : terms.contractPriceCapPct !== null
            ? 15
            : 6,
      status:
        exposure.excessPriceHikeUsd > 0
          ? 'fail'
          : terms.contractPriceCapPct !== null
            ? 'pass'
            : 'warn',
      citation:
        exposure.excessPriceHikeUsd > 0
          ? `BREACH: +${terms.proposedHikePct}% exceeds ${terms.contractPriceCapPct}% cap (+$${exposure.excessPriceHikeUsd.toLocaleString('en-US')}/yr overcharge)`
          : terms.contractPriceCapPct !== null
            ? `Within ${terms.contractPriceCapPct}% contractual price cap`
            : 'No price-escalation cap verified'
    },
    {
      id: 'sla_reconcile',
      label: 'SLA Uptime & Outage Rebate',
      maxPoints: 15,
      points:
        sla.recoverableCreditUsd > 0 && !terms.creditAlreadyClaimed
          ? 0
          : 15,
      status:
        sla.recoverableCreditUsd > 0 && !terms.creditAlreadyClaimed
          ? 'fail'
          : 'pass',
      citation:
        sla.recoverableCreditUsd > 0
          ? `${sla.totalDowntimeMin}m downtime (${sla.realizedUptimePct}% vs ${sla.slaTargetPct}% SLA) => $${sla.recoverableCreditUsd.toLocaleString('en-US')} credit (${sla.creditTierPct}% tier)`
          : `Zero SLA breaches across ${(input.linkedIncidents || []).length} linked incident(s)`
    },
    {
      id: 'dpa_security',
      label: 'DPA & Security Review',
      maxPoints: 10,
      points: terms.dpaVerified ? 10 : 0,
      status: terms.dpaVerified ? 'pass' : 'fail',
      citation: terms.dpaVerified
        ? 'DPA / SOC2 compliance verified'
        : 'Missing DPA / SOC2 security verification'
    },
    {
      id: 'budget_owner',
      label: 'Accountable Budget Owner',
      maxPoints: 10,
      points: hasOwner ? 10 : 0,
      status: hasOwner ? 'pass' : 'fail',
      citation: hasOwner ? `Assigned to ${input.assigneeName}` : 'Unassigned — assign Finance/Legal owner'
    },
    {
      id: 'exec_signoff',
      label: 'Renewal Sign-Off / Governance',
      maxPoints: 5,
      points: terms.execSignedOff ? 5 : 2,
      status: terms.execSignedOff ? 'pass' : 'warn',
      citation: terms.execSignedOff ? 'Finance/Legal sign-off recorded' : 'Pending final Finance/Legal sign-off'
    }
  ];

  let rawScore = checks.reduce((sum, c) => sum + c.points, 0);
  const activeGates = [];

  if (['MISSED_LOCKED_IN', 'CRITICAL_CUTOFF'].includes(exposure.noticeStatus)) {
    activeGates.push(`Imminent/missed auto-renewal notice cutoff (${exposure.daysUntilNoticeCutoff}d)`);
  }
  if (exposure.excessPriceHikeUsd > 0) {
    activeGates.push(`Uncapped price hike exceeds contract cap by $${exposure.excessPriceHikeUsd.toLocaleString('en-US')}/yr`);
  }
  if (sla.recoverableCreditUsd > 0 && !terms.creditAlreadyClaimed) {
    activeGates.push(`Unclaimed SLA outage credit of $${sla.recoverableCreditUsd.toLocaleString('en-US')}`);
  }

  let score = rawScore;
  if (activeGates.length > 0) {
    score = Math.min(score, 49);
  } else if (!terms.dpaVerified || !exposure.noticeCutoffDate) {
    score = Math.min(score, 69);
  }

  const verdict =
    score >= 75
      ? 'Ready to Approve'
      : score >= 50
        ? 'Caution'
        : 'Renegotiate / Block';

  const totalRecoverableUsd = Math.round((exposure.excessPriceHikeUsd + sla.recoverableCreditUsd) * 100) / 100;
  const elvarUsd = Math.round((totalRecoverableUsd + exposure.lockInProbability * (terms.annualSpendUsd || 0)) * 100) / 100;

  const nextActions = [];
  if (['MISSED_LOCKED_IN', 'CRITICAL_CUTOFF'].includes(exposure.noticeStatus)) {
    nextActions.push(`Send formal non-renewal / renegotiation notice immediately before ${exposure.noticeCutoffDate}.`);
  }
  if (exposure.excessPriceHikeUsd > 0) {
    nextActions.push(`Push back on +${terms.proposedHikePct}% uplift citing the ${terms.contractPriceCapPct}% cap to save $${exposure.excessPriceHikeUsd.toLocaleString('en-US')}/yr.`);
  }
  if (sla.recoverableCreditUsd > 0 && !terms.creditAlreadyClaimed) {
    const keys = sla.citedIncidents.map((i) => i.key).join(', ');
    nextActions.push(`Claim $${sla.recoverableCreditUsd.toLocaleString('en-US')} SLA credit (${sla.creditTierPct}% monthly fee) citing ${keys || 'linked outage incidents'}.`);
  }
  if (!terms.dpaVerified) {
    nextActions.push('Attach signed DPA / SOC2 Type II report before approving spend.');
  }
  if (!hasOwner) {
    nextActions.push('Assign a Finance or Legal owner to this Jira issue.');
  }
  if (nextActions.length === 0) {
    nextActions.push('All contractual, SLA, and governance checks passed — ready for final approval.');
  }

  const fingerprint = crypto
    .createHash('sha256')
    .update(JSON.stringify({ key: input.key, score, verdict, totalRecoverableUsd, activeGates, checks: checks.map((c) => c.points) }))
    .digest('hex')
    .slice(0, 16);

  const report = {
    issueKey: input.key,
    summary: input.summary,
    score,
    rawScore,
    verdict,
    activeGates,
    totalRecoverableUsd,
    elvarUsd,
    terms,
    exposure,
    sla,
    checks,
    nextActions,
    fingerprint,
    graphSummary: {
      confluencePagesCount: confluenceCount,
      linkedIncidentsCount: (input.linkedIncidents || []).length,
      owner: input.assigneeName || 'Unassigned'
    }
  };
  report.counterOfferDraft = generateCounterOfferDraft(report);
  return report;
}

export function generateCounterOfferDraft(report) {
  const { terms, exposure, sla } = report;
  const parts = [`Subject: ${report.issueKey} Renewal Terms, Cap Enforcement & SLA Credit Request`];
  if (exposure.noticeCutoffDate && ['MISSED_LOCKED_IN', 'CRITICAL_CUTOFF', 'WARNING_CUTOFF'].includes(exposure.noticeStatus)) {
    parts.push(`Please treat this message as formal written notice prior to the ${exposure.noticeCutoffDate} cutoff that we do not authorize automatic renewal under the proposed terms.`);
  }
  if (exposure.excessPriceHikeUsd > 0) {
    const cappedTotal = Math.round(terms.annualSpendUsd * (1 + terms.contractPriceCapPct / 100));
    parts.push(`Per our agreement's ${terms.contractPriceCapPct}% price-escalation cap, we reject the proposed +${terms.proposedHikePct}% uplift and request a revised quote capped at $${cappedTotal.toLocaleString('en-US')}/yr (saving $${exposure.excessPriceHikeUsd.toLocaleString('en-US')}/yr).`);
  }
  if (sla.recoverableCreditUsd > 0 && !terms.creditAlreadyClaimed) {
    const keys = sla.citedIncidents.map((i) => `${i.key} (${i.downtimeMinutes}m)`).join(', ');
    parts.push(`Additionally, we request a $${sla.recoverableCreditUsd.toLocaleString('en-US')} SLA service credit (${sla.creditTierPct}% monthly fee) for ${sla.totalDowntimeMin}m verified downtime (${sla.realizedUptimePct}% vs ${sla.slaTargetPct}% target; ref: ${keys || 'linked incidents'}).`);
  }
  if (!terms.dpaVerified) {
    parts.push('Please also provide a countersigned Data Processing Addendum (DPA) and current SOC 2 Type II report prior to final PO issuance.');
  }
  if (parts.length === 1) {
    parts.push('All contractual price-cap, SLA uptime, and DPA/SOC2 terms have been verified; we are ready to proceed with standard renewal approval.');
  }
  return parts.join('\n');
}

export function formatNegotiationBrief(report) {
  const lines = [
    `${COMMENT_MARKER} Fingerprint: ${report.fingerprint}`,
    `ClauseLedger Audit — ${report.issueKey}: ${report.score}/100 (${report.verdict})`,
    `Annual Spend: ${report.terms.annualSpendUsd ? '$' + report.terms.annualSpendUsd.toLocaleString('en-US') + '/yr' : 'Not specified'} | Recoverable Savings: $${report.totalRecoverableUsd.toLocaleString('en-US')} | ELVaR: $${report.elvarUsd.toLocaleString('en-US')}`,
    report.exposure.noticeCutoffDate
      ? `Auto-Renew Notice Cutoff: ${report.exposure.noticeCutoffDate} (${report.exposure.daysUntilNoticeCutoff} days remaining · Lock-In Prob ${(report.exposure.lockInProbability * 100).toFixed(0)}%)`
      : 'Auto-Renew Notice Cutoff: Not specified',
    report.sla.recoverableCreditUsd > 0
      ? `SLA Outage Rebate: $${report.sla.recoverableCreditUsd.toLocaleString('en-US')} (${report.sla.totalDowntimeMin}m downtime => ${report.sla.realizedUptimePct}% vs ${report.sla.slaTargetPct}% target)`
      : `SLA Status: 0 breaches (${report.sla.realizedUptimePct}% realized uptime)`
  ];
  if (report.activeGates.length > 0) {
    lines.push('', 'Active Hard Gates:');
    report.activeGates.forEach((g) => lines.push(`- ${g}`));
  }
  lines.push('', 'Recommended Negotiation & Governance Actions:');
  report.nextActions.forEach((a, i) => lines.push(`${i + 1}. ${a}`));
  lines.push('', 'Ready-to-Send Vendor Counter-Offer Draft:', report.counterOfferDraft);
  return lines.join('\n');
}
