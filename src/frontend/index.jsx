import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Button,
  Heading,
  Inline,
  Lozenge,
  ProgressBar,
  SectionMessage,
  Spinner,
  Stack,
  Strong,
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
        <Text>Auditing Jira, Confluence &amp; outages...</Text>
      </Inline>
    );
  }

  if (!state.data || state.data.error) {
    return (
      <Stack space="space.100">
        <SectionMessage appearance="error" title="Audit Error">
          <Text>{state.data?.error || 'Unknown error'}</Text>
        </SectionMessage>
        <Button onClick={load}>Retry</Button>
      </Stack>
    );
  }

  const { report, graph } = state.data;
  const spendTxt = report.terms.annualSpendUsd ? `$${report.terms.annualSpendUsd.toLocaleString('en-US')}/yr` : 'N/A';
  const saveTxt = `$${report.totalRecoverableUsd.toLocaleString('en-US')}`;
  const elvarTxt = `$${Math.round(report.elvarUsd || 0).toLocaleString('en-US')}`;
  const cutoffTxt = report.exposure.noticeCutoffDate
    ? `${report.exposure.noticeCutoffDate} (${report.exposure.daysUntilNoticeCutoff}d)`
    : 'N/A';

  return (
    <Stack space="space.150">
      <SectionMessage
        appearance={sectionAppearance(report.verdict)}
        title={`${report.verdict} · Score ${report.score}/100`}
      >
        <Stack space="space.100">
          <Inline space="space.100">
            <Badge appearance="primary">{`Spend ${spendTxt}`}</Badge>
            <Badge appearance="added">{`Save ${saveTxt}`}</Badge>
            <Badge appearance="important">{`ELVaR ${elvarTxt}`}</Badge>
            <Badge appearance="removed">{`Cutoff ${cutoffTxt}`}</Badge>
          </Inline>
          {report.activeGates.length > 0 && (
            <Stack space="space.050">
              {report.activeGates.map((g, idx) => (
                <Text key={`gate-${idx}`}>{`• ${g}`}</Text>
              ))}
            </Stack>
          )}
        </Stack>
      </SectionMessage>

      <ProgressBar value={report.score / 100} />

      <Stack space="space.050">
        <Heading as="h4">8-Point Audit</Heading>
        {report.checks.map((c) => (
          <Inline key={c.id} space="space.100" alignBlock="center">
            <Lozenge appearance={checkAppearance(c.status)}>{`${c.points}/${c.maxPoints}`}</Lozenge>
            <Strong>{c.label}</Strong>
            <Text>{`• ${c.citation}`}</Text>
          </Inline>
        ))}
      </Stack>

      <Stack space="space.050">
        <Heading as="h4">{`Teamwork Graph (${graph.nodeCount} Nodes)`}</Heading>
        {graph.nodes.map((n) => (
          <Text key={`${n.type}-${n.id}`}>{`• [${n.type}] ${n.id} — ${n.status}`}</Text>
        ))}
      </Stack>

      <Stack space="space.050">
        <Heading as="h4">Action Plan</Heading>
        {report.nextActions.map((act, idx) => (
          <Text key={`act-${idx}`}>{`• ${act}`}</Text>
        ))}
      </Stack>

      {report.counterOfferDraft && (
        <SectionMessage appearance="information" title="Counter-Offer Points">
          <Stack space="space.050">
            <Text>{`• Cap uplift at ${report.terms.priceCapPct ?? 5}% (save $${(report.exposure.overchargeUsd || 0).toLocaleString('en-US')}/yr)`}</Text>
            {report.sla.recoverableCreditUsd > 0 && (
              <Text>{`• Claim $${report.sla.recoverableCreditUsd.toLocaleString('en-US')} SLA credit (${report.sla.totalDowntimeMin}m outage · ${report.sla.creditTierPct}% tier)`}</Text>
            )}
            <Text>{`• Total recoverable: ${saveTxt} before ${cutoffTxt}`}</Text>
          </Stack>
        </SectionMessage>
      )}

      <Inline space="space.100">
        <Button appearance="primary" isDisabled={posting} onClick={handlePost}>
          {posting ? 'Posting...' : 'Post Negotiation Brief'}
        </Button>
        <Button onClick={load}>Refresh</Button>
      </Inline>

      {postResult && (
        <SectionMessage
          appearance={postResult.error ? 'error' : postResult.duplicateBlocked ? 'information' : 'confirmation'}
          title={postResult.error ? 'Comment Failed' : postResult.duplicateBlocked ? 'Duplicate Blocked (SHA-256 KVS)' : 'Audit Brief Posted'}
        >
          <Text>{`• ${postResult.error || postResult.message}`}</Text>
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
        <Text>Loading Spend Radar...</Text>
      </Inline>
    );
  }

  if (!state.data || state.data.error) {
    return (
      <Stack space="space.100">
        <SectionMessage appearance="error" title="Load Error">
          <Text>{state.data?.error || 'Unknown error'}</Text>
        </SectionMessage>
        <Button onClick={load}>Retry</Button>
      </Stack>
    );
  }

  const { summary, rows } = state.data;

  return (
    <Stack space="space.200">
      <Inline spread="space-between" alignBlock="center">
        <Heading as="h2">{`ClauseLedger Spend Radar — ${summary.projectKey}`}</Heading>
        <Inline space="space.100">
          <Button appearance="primary" isDisabled={seeding} onClick={handleSeed}>
            {seeding ? 'Seeding...' : 'Seed 3 Demo Scenarios'}
          </Button>
          <Button onClick={load}>Refresh</Button>
        </Inline>
      </Inline>

      <Inline space="space.100">
        <Badge appearance="primary">{`${summary.totalIssuesAudited} Vendors`}</Badge>
        <Badge appearance="default">{`$${summary.totalAnnualSpendUsd.toLocaleString('en-US')}/yr`}</Badge>
        <Badge appearance="added">{`Save $${summary.totalRecoverableUsd.toLocaleString('en-US')}`}</Badge>
        <Badge appearance="removed">{`${summary.criticalTrapsCount} Block`}</Badge>
        <Badge appearance="important">{`${summary.cautionCount} Caution`}</Badge>
        <Badge appearance="added">{`${summary.readyCount} Ready`}</Badge>
      </Inline>

      {seedMsg && (
        <SectionMessage appearance="information" title="Seeder">
          <Text>{`• ${seedMsg}`}</Text>
        </SectionMessage>
      )}

      <Stack space="space.100">
        <Heading as="h4">Ranked Renewals</Heading>
        {rows.length === 0 ? (
          <Text>• Click "Seed 3 Demo Scenarios" to create sample renewals &amp; outages.</Text>
        ) : (
          rows.map((r) => (
            <Inline key={r.issueKey} space="space.100" alignBlock="center">
              <Lozenge appearance={verdictAppearance(r.verdict)}>{`${r.score}/100`}</Lozenge>
              <Strong>{r.issueKey}</Strong>
              <Text>{`• ${r.summary} • Save $${r.totalRecoverableUsd.toLocaleString('en-US')} • Cutoff ${r.exposure.noticeCutoffDate || 'N/A'}`}</Text>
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
        <Text>Loading...</Text>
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
