import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Button,
  Heading,
  Inline,
  Lozenge,
  ProgressBar,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  useProductContext
} from '@forge/react';
import { invoke } from '@forge/bridge';

function verdictAppearance(verdict) {
  if (verdict === 'Ready to Approve') return 'success';
  if (verdict === 'Caution') return 'inprogress';
  return 'removed';
}

function sectionAppearance(verdict) {
  if (verdict === 'Ready to Approve') return 'confirmation';
  if (verdict === 'Caution') return 'warning';
  return 'error';
}

function checkAppearance(status) {
  if (status === 'pass') return 'success';
  if (status === 'warn') return 'inprogress';
  return 'removed';
}

function IssuePanelView() {
  const [state, setState] = useState({ loading: true, data: null });
  const [posting, setPosting] = useState(false);
  const [postResult, setPostResult] = useState(null);

  const load = useCallback(() => {
    setState({ loading: true, data: null });
    invoke('getIssueAudit')
      .then((data) => setState({ loading: false, data }))
      .catch((err) => setState({ loading: false, data: { error: err?.message || 'Audit failed.' } }));
  }, []);

  useEffect(load, [load]);

  const handlePost = async () => {
    setPosting(true);
    setPostResult(null);
    try {
      const res = await invoke('postAuditComment');
      setPostResult(res);
    } catch (err) {
      setPostResult({ error: err?.message || 'Failed to post brief.' });
    } finally {
      setPosting(false);
    }
  };

  if (state.loading) {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" />
        <Text>ClauseLedger is auditing Jira fields, Confluence clauses &amp; linked outages...</Text>
      </Inline>
    );
  }

  if (!state.data || state.data.error) {
    return (
      <Stack space="space.100">
        <SectionMessage appearance="error" title="ClauseLedger could not audit this issue">
          <Text>{state.data?.error || 'Unknown error'}</Text>
        </SectionMessage>
        <Button onClick={load}>Retry Audit</Button>
      </Stack>
    );
  }

  const { report, graph } = state.data;

  return (
    <Stack space="space.200">
      <SectionMessage
        appearance={sectionAppearance(report.verdict)}
        title={`${report.verdict} — Readiness Score ${report.score}/100`}
      >
        <Stack space="space.050">
          <Text>
            Annual Spend: {report.terms.annualSpendUsd ? `$${report.terms.annualSpendUsd.toLocaleString('en-US')}/yr` : 'Not cited'}
            {' · '}Recoverable Savings: ${report.totalRecoverableUsd.toLocaleString('en-US')}
            {' · '}ELVaR Exposure: ${(report.elvarUsd || 0).toLocaleString('en-US')}
            {' · '}Notice Cutoff: {report.exposure.noticeCutoffDate ? `${report.exposure.noticeCutoffDate} (${report.exposure.daysUntilNoticeCutoff}d left)` : 'Not cited'}
          </Text>
          {report.activeGates.length > 0 && (
            <Text>Active Hard Gates: {report.activeGates.join(' | ')}</Text>
          )}
        </Stack>
      </SectionMessage>

      <ProgressBar value={report.score / 100} />

      <Stack space="space.100">
        <Heading as="h4">8-Point Cited Procurement &amp; SLA Checks</Heading>
        {report.checks.map((c) => (
          <Inline key={c.id} space="space.100" alignBlock="center">
            <Lozenge appearance={checkAppearance(c.status)}>{`${c.points}/${c.maxPoints}`}</Lozenge>
            <Text>{`${c.label}: ${c.citation}`}</Text>
          </Inline>
        ))}
      </Stack>

      <Stack space="space.050">
        <Heading as="h4">{`Teamwork Graph Evidence (${graph.nodeCount} connected nodes)`}</Heading>
        {graph.nodes.map((n) => (
          <Text key={`${n.type}-${n.id}`}>{`• [${n.type}] ${n.id} — ${n.label} (${n.status})`}</Text>
        ))}
      </Stack>

      <Stack space="space.050">
        <Heading as="h4">Recommended Next Actions</Heading>
        {report.nextActions.map((act, idx) => (
          <Text key={`act-${idx}`}>{`${idx + 1}. ${act}`}</Text>
        ))}
      </Stack>

      {report.counterOfferDraft && (
        <SectionMessage appearance="information" title="Ready-to-Send Vendor Counter-Offer Draft">
          <Text>{report.counterOfferDraft}</Text>
        </SectionMessage>
      )}

      <Inline space="space.100">
        <Button appearance="primary" isDisabled={posting} onClick={handlePost}>
          {posting ? 'Posting Brief...' : 'Post Cited Negotiation Brief to Issue'}
        </Button>
        <Button onClick={load}>Refresh Audit</Button>
      </Inline>

      {postResult && (
        <SectionMessage
          appearance={postResult.error ? 'error' : postResult.duplicateBlocked ? 'information' : 'confirmation'}
          title={postResult.error ? 'Comment Failed' : postResult.duplicateBlocked ? 'Duplicate Blocked (SHA-256 KVS)' : 'Audit Brief Posted'}
        >
          <Text>{postResult.error || postResult.message}</Text>
        </SectionMessage>
      )}
    </Stack>
  );
}

function PortfolioDashboardView() {
  const [state, setState] = useState({ loading: true, data: null });
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState(null);

  const load = useCallback(() => {
    setState({ loading: true, data: null });
    invoke('getPortfolioDashboard')
      .then((data) => setState({ loading: false, data }))
      .catch((err) => setState({ loading: false, data: { error: err?.message || 'Dashboard failed.' } }));
  }, []);

  useEffect(load, [load]);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMsg(null);
    try {
      const res = await invoke('seedDemoIssues');
      setSeedMsg(res.error || res.message);
      if (!res.error) load();
    } catch (err) {
      setSeedMsg(err?.message || 'Demo seeding failed.');
    } finally {
      setSeeding(false);
    }
  };

  if (state.loading) {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" />
        <Text>Loading ClauseLedger Spend &amp; Renewal Portfolio...</Text>
      </Inline>
    );
  }

  if (!state.data || state.data.error) {
    return (
      <Stack space="space.100">
        <SectionMessage appearance="error" title="Could not load Spend Radar">
          <Text>{state.data?.error || 'Unknown error'}</Text>
        </SectionMessage>
        <Button onClick={load}>Retry</Button>
      </Stack>
    );
  }

  const { summary, rows } = state.data;

  return (
    <Stack space="space.200">
      <Heading as="h2">{`ClauseLedger Spend Radar — ${summary.projectKey}`}</Heading>

      <SectionMessage
        appearance={summary.criticalTrapsCount > 0 ? 'warning' : 'confirmation'}
        title={`$${summary.totalRecoverableUsd.toLocaleString('en-US')} Recoverable Savings Identified Across ${summary.totalIssuesAudited} Vendor Issues`}
      >
        <Text>
          {`Total Spend Audited: $${summary.totalAnnualSpendUsd.toLocaleString('en-US')}/yr · Critical Traps: ${summary.criticalTrapsCount} · Caution: ${summary.cautionCount} · Ready: ${summary.readyCount}`}
        </Text>
      </SectionMessage>

      <Inline space="space.100">
        <Button appearance="primary" isDisabled={seeding} onClick={handleSeed}>
          {seeding ? 'Seeding Demo Vendor Scenarios...' : 'Seed 3 Demo Vendor Scenarios (1-Click Judge Setup)'}
        </Button>
        <Button onClick={load}>Refresh Portfolio</Button>
      </Inline>

      {seedMsg && (
        <SectionMessage appearance="information" title="Demo Seeder">
          <Text>{seedMsg}</Text>
        </SectionMessage>
      )}

      <Stack space="space.100">
        <Heading as="h4">Ranked Vendor Renewals (Fix Highest Risk First)</Heading>
        {rows.length === 0 ? (
          <Text>No open vendor renewal issues yet. Click "Seed 3 Demo Vendor Scenarios" above to populate realistic test data in 5 seconds.</Text>
        ) : (
          rows.map((r) => (
            <Inline key={r.issueKey} space="space.100" alignBlock="center">
              <Lozenge appearance={verdictAppearance(r.verdict)}>{`${r.score}/100 · ${r.verdict}`}</Lozenge>
              <Text>
                {`${r.issueKey} — ${r.summary} | Recoverable: $${r.totalRecoverableUsd.toLocaleString('en-US')} | Cutoff: ${r.exposure.noticeCutoffDate || 'N/A'}`}
              </Text>
            </Inline>
          ))
        )}
      </Stack>
    </Stack>
  );
}

function App() {
  const context = useProductContext();
  if (!context) {
    return (
      <Inline space="space.100" alignBlock="center">
        <Spinner size="small" />
        <Text>Initializing ClauseLedger...</Text>
      </Inline>
    );
  }
  const extType = context?.extension?.type || '';
  if (extType === 'jira:projectPage') {
    return <PortfolioDashboardView />;
  }
  return <IssuePanelView />;
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
