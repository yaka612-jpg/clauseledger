import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLockInProbability,
  computeRenewalExposure,
  computeSlaRebate,
  evaluateVendorRenewal,
  extractContractTerms,
  formatNegotiationBrief,
  generateCounterOfferDraft,
  parseDowntimeMinutes
} from '../src/lib/quant.js';
import {
  adfToText,
  confluencePageIdFromUrl,
  extractConfluenceUrls,
  stripHtml,
  textToAdf,
  validateIssueKey,
  validateProjectKey
} from '../src/lib/normalize.js';

test('parseDowntimeMinutes parses minutes, hours, and multiple clauses accurately', () => {
  assert.equal(parseDowntimeMinutes('Production outage Downtime: 240m'), 240);
  assert.equal(parseDowntimeMinutes('SLA-breach: 2.5 hours'), 150);
  assert.equal(parseDowntimeMinutes('Outage: 30 min and Downtime: 1.5 hrs'), 120);
  assert.equal(parseDowntimeMinutes('No downtime here'), 0);
});

test('parseDowntimeMinutes does not double count an outage restated in title and body', () => {
  // Seeded demo ticket: title "Downtime: 240m" + body "Downtime: 240m" must be 240, not 480.
  assert.equal(
    parseDowntimeMinutes('CloudMetrics Production API Outage — Downtime: 240m\nConfirmed by SRE.\nDowntime: 240m\nAffected SLA: 99.9%'),
    240
  );
  assert.equal(parseDowntimeMinutes('Downtime: 4 hours\nOutage: 240 min'), 240);
});

test('extractContractTerms parses k/M shorthand and merges Jira + Confluence clauses', () => {
  const t1 = extractContractTerms({ summary: 'Vendor A ($120k/yr)', descriptionText: 'Price Cap: 4%' });
  assert.equal(t1.annualSpendUsd, 120000);
  const t2 = extractContractTerms({ descriptionText: 'Annual Value: $1.2M\nAuto-Renewal Notice: 90-day notice' });
  assert.equal(t2.annualSpendUsd, 1200000);
  assert.equal(t2.noticeDays, 90);

  const terms = extractContractTerms({
    summary: 'CloudMetrics Renewal ($72,000/yr)',
    descriptionText: 'Proposed Increase: 18%\nSLA Target: 99.9%',
    dueDate: '2027-02-15',
    confluencePages: [
      {
        id: '99123',
        title: 'CloudMetrics MSA 2026',
        text: 'Auto-Renewal Notice: 60-day notice. Price Cap: 5%. DPA verified and SOC2 Type II passed.'
      }
    ]
  });
  assert.equal(terms.annualSpendUsd, 72000);
  assert.equal(terms.noticeDays, 60);
  assert.equal(terms.contractPriceCapPct, 5);
  assert.equal(terms.proposedHikePct, 18);
  assert.equal(terms.slaTargetPct, 99.9);
  assert.equal(terms.dpaVerified, true);
  assert.equal(terms.capCitation, 'Confluence Contract');
});

test('computeLockInProbability is monotonically decreasing with days remaining', () => {
  const pMissed = computeLockInProbability(-5);
  const pCritical = computeLockInProbability(2);
  const pEdge = computeLockInProbability(7);
  const pSafe = computeLockInProbability(45);
  assert.ok(pMissed > pCritical);
  assert.ok(pCritical > pEdge);
  assert.equal(pEdge, 0.5);
  assert.ok(pSafe < 0.01);
  assert.equal(computeLockInProbability(null), 0);
});

test('computeRenewalExposure classifies MISSED_LOCKED_IN, CRITICAL_CUTOFF, WARNING_CUTOFF, and SAFE_WINDOW', () => {
  const missed = computeRenewalExposure({ annualSpendUsd: 50000, renewalDate: '2027-01-10', noticeDays: 60 }, '2026-12-14');
  assert.equal(missed.noticeStatus, 'MISSED_LOCKED_IN');
  assert.equal(missed.lockInExposureUsd, 50000);

  const critical = computeRenewalExposure({ annualSpendUsd: 72000, renewalDate: '2027-02-14', noticeDays: 60, contractPriceCapPct: 5, proposedHikePct: 18 }, '2026-12-14');
  assert.equal(critical.noticeCutoffDate, '2026-12-16');
  assert.equal(critical.daysUntilNoticeCutoff, 2);
  assert.equal(critical.noticeStatus, 'CRITICAL_CUTOFF');
  assert.equal(critical.excessPriceHikePct, 13);
  assert.equal(critical.excessPriceHikeUsd, 9360);

  const warn = computeRenewalExposure({ annualSpendUsd: 40000, renewalDate: '2027-02-25', noticeDays: 60 }, '2026-12-14');
  assert.equal(warn.noticeStatus, 'WARNING_CUTOFF');

  const safe = computeRenewalExposure({ annualSpendUsd: 40000, renewalDate: '2027-06-01', noticeDays: 30 }, '2026-12-14');
  assert.equal(safe.noticeStatus, 'SAFE_WINDOW');
  assert.equal(safe.lockInExposureUsd, 0);
});

test('computeSlaRebate calculates exact 0%, 10%, 25%, and 50% monthly credit tiers', () => {
  const clean = computeSlaRebate({ annualSpendUsd: 72000, slaTargetPct: 99.9, linkedIncidents: [{ key: 'V-1', summary: 'Minor Downtime: 20m' }] });
  assert.equal(clean.creditTierPct, 0);
  assert.equal(clean.recoverableCreditUsd, 0);

  const tier10 = computeSlaRebate({ annualSpendUsd: 72000, slaTargetPct: 99.9, linkedIncidents: [{ key: 'V-1', summary: 'Outage Downtime: 240m' }] });
  assert.equal(tier10.creditTierPct, 10);
  assert.equal(tier10.recoverableCreditUsd, 600);

  const tier25 = computeSlaRebate({ annualSpendUsd: 72000, slaTargetPct: 99.9, linkedIncidents: [{ key: 'V-1', summary: 'Major Outage Downtime: 500m' }] });
  assert.equal(tier25.creditTierPct, 25);
  assert.equal(tier25.recoverableCreditUsd, 1500);

  const tier50 = computeSlaRebate({ annualSpendUsd: 72000, slaTargetPct: 99.9, linkedIncidents: [{ key: 'V-1', summary: 'Catastrophic Outage Downtime: 2400m' }] });
  assert.equal(tier50.creditTierPct, 50);
  assert.equal(tier50.recoverableCreditUsd, 3000);
});

test('evaluateVendorRenewal enforces hard gates, clears SLA gate when claimed, and computes ELVaR + counter-offer', () => {
  const trap = evaluateVendorRenewal(
    {
      key: 'VEND-2',
      summary: 'CloudMetrics Renewal ($72,000/yr)',
      descriptionText: 'Renewal Date: 2027-02-14\nAuto-Renewal Notice: 60-day notice\nContract Price Cap: 5%\nProposed Increase: 18%\nSLA Target: 99.9%\nDPA verified.',
      assigneeName: 'Alice CFO',
      confluencePages: [{ id: '1', title: 'MSA', text: 'Price Cap: 5%' }],
      linkedIncidents: [{ key: 'VEND-1', summary: 'API Outage Downtime: 240m' }]
    },
    '2026-12-14'
  );
  assert.equal(trap.verdict, 'Renegotiate / Block');
  assert.ok(trap.score <= 49);
  assert.equal(trap.totalRecoverableUsd, 9960);
  assert.ok(trap.elvarUsd > 50000);
  assert.match(trap.counterOfferDraft, /\$75,600\/yr/);
  assert.match(trap.counterOfferDraft, /\$600 SLA service credit/);
  assert.match(trap.counterOfferDraft, /VEND-1/);

  const brief = formatNegotiationBrief(trap);
  assert.match(brief, /\[ClauseLedger-Audit-v1\]/);
  assert.match(brief, /ELVaR:/);
  assert.match(brief, /Ready-to-Send Vendor Counter-Offer Draft/);

  // Same inputs produce identical SHA-256 fingerprint
  const trapRepeat = evaluateVendorRenewal(
    {
      key: 'VEND-2',
      summary: 'CloudMetrics Renewal ($72,000/yr)',
      descriptionText: 'Renewal Date: 2027-02-14\nAuto-Renewal Notice: 60-day notice\nContract Price Cap: 5%\nProposed Increase: 18%\nSLA Target: 99.9%\nDPA verified.',
      assigneeName: 'Alice CFO',
      confluencePages: [{ id: '1', title: 'MSA', text: 'Price Cap: 5%' }],
      linkedIncidents: [{ key: 'VEND-1', summary: 'API Outage Downtime: 240m' }]
    },
    '2026-12-14'
  );
  assert.equal(trap.fingerprint, trapRepeat.fingerprint);

  // Healthy renewal with sla-credit-claimed passes cleanly
  const healthy = evaluateVendorRenewal(
    {
      key: 'VEND-4',
      summary: 'VaultGrid Renewal ($24,000/yr)',
      descriptionText: 'Renewal Date: 2027-06-01\nAuto-Renewal Notice: 30-day notice\nContract Price Cap: 5%\nProposed Increase: 3%\nSLA Target: 99.95%\nDPA verified, CFO approved.',
      labels: ['sla-credit-claimed'],
      assigneeName: 'Bob Legal',
      confluencePages: [{ id: '2', title: 'VaultGrid MSA', text: 'Price Cap: 5%' }],
      linkedIncidents: []
    },
    '2026-12-14'
  );
  assert.equal(healthy.verdict, 'Ready to Approve');
  assert.equal(healthy.score, 100);
  assert.match(generateCounterOfferDraft(healthy), /ready to proceed with standard renewal approval/i);
});

test('caution gate caps score at 69 when DPA is missing', () => {
  const missingDpa = evaluateVendorRenewal(
    {
      key: 'VEND-3',
      summary: 'SynthVoice ($36,000/yr)',
      descriptionText: 'Renewal Date: 2027-06-01\nAuto-Renewal Notice: 30-day notice\nContract Price Cap: 5%\nProposed Increase: 3%\nMissing DPA.',
      assigneeName: 'Legal Ops',
      confluencePages: [{ id: '3', title: 'Order Form', text: 'Price Cap: 5%' }],
      linkedIncidents: []
    },
    '2026-12-14'
  );
  assert.equal(missingDpa.verdict, 'Caution');
  assert.ok(missingDpa.score <= 69);
  assert.match(missingDpa.counterOfferDraft, /Data Processing Addendum/i);
});

test('normalize helpers validate keys, extract Confluence URLs, and round-trip ADF', () => {
  assert.equal(validateIssueKey('vend-12'), 'VEND-12');
  assert.equal(validateProjectKey('vend'), 'VEND');
  assert.throws(() => validateIssueKey('bad key'));
  assert.equal(confluencePageIdFromUrl('https://demo.atlassian.net/wiki/spaces/LEGAL/pages/987654321/MSA'), '987654321');
  assert.equal(confluencePageIdFromUrl('https://demo.atlassian.net/wiki/viewpage.action?pageId=555111'), '555111');
  assert.deepEqual(
    extractConfluenceUrls('See https://x.atlassian.net/wiki/spaces/FIN/pages/123/MSA and https://x.atlassian.net/wiki/spaces/FIN/pages/123/MSA'),
    ['https://x.atlassian.net/wiki/spaces/FIN/pages/123/MSA']
  );
  assert.equal(stripHtml('<p>Price Cap: <b>5%</b></p>'), 'Price Cap: 5%');
  const adf = textToAdf('Line 1\nLine 2\n\nPara 2');
  assert.match(adfToText(adf), /Line 1/);
  assert.match(adfToText(adf), /Para 2/);
});
