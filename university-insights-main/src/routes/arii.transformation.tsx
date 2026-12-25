import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, CirclePlus, Layers, Route as RouteIcon, ShieldAlert } from 'lucide-react';
import { PageContainer } from '@/components/ari/workspace-shell';
import { PageHeader } from '@/components/ari/page-header';
import { Panel, PanelHeader } from '@/components/ari/panel';
import { StatusBadge } from '@/components/ari/status-badge';
import { Button } from '@/components/ui/button';
import { getApi } from '@/api/client';
import type { AriiContinuityReport, AriiP09Snapshot, AriiSafeguardGateSummary } from '@/api/types';

export const Route = createFileRoute('/arii/transformation')({ component: AriiTransformationPage });
type Cycle = { id: string; cycle_number: number; started_at: string; due_at: string; status: string; baseline_score_run_id?: string };
type Action = { id: string; title: string; rationale?: string; owner_role?: string; due_date?: string; success_measure?: string; consultancy_support?: string; status: string; progress_note?: string };

function getToken() {
  try { return JSON.parse((localStorage.getItem('arii.session') || localStorage.getItem('arui.session')) || '{}').token as string | undefined; } catch { return undefined; }
}

function AriiTransformationPage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId as string | undefined;
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [delta, setDelta] = useState<any>(null);
  const [p09, setP09] = useState<AriiP09Snapshot | null>(null);
  const [continuity, setContinuity] = useState<AriiContinuityReport | null>(null);
  const [safeguards, setSafeguards] = useState<AriiSafeguardGateSummary | null>(null);
  const [horizon, setHorizon] = useState<'90_DAY' | '12_MONTH' | '3_YEAR'>('90_DAY');

  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('');
  const [measure, setMeasure] = useState('');
  const [consultancy, setConsultancy] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function api(path: string, method = 'GET', body?: unknown) {
    const token = getToken();
    const r = await fetch(`${window.location.origin}/api/v1${path}`, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        'x-engine': 'arii',
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || `Request failed (${r.status})`);
    return data;
  }

  async function load() {
    if (!assessmentId) return;
    try {
      const a = getApi();
      const [legacyData, p09Data, contData, gateData] = await Promise.all([
        api(`/assessments/${encodeURIComponent(assessmentId)}/transformation/cycles`),
        a.getP09Snapshot(assessmentId).catch(() => null),
        a.getContinuityReport(assessmentId).catch(() => null),
        a.getSafeguardGates(assessmentId).catch(() => null),
      ]);
      setCycles(legacyData.cycles || []);
      setActions(legacyData.actions || []);
      setP09(p09Data);
      setContinuity(contData);
      setSafeguards(gateData);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not load transformation tracker.');
    }
  }

  useEffect(() => { void load(); }, [assessmentId]);

  async function loadDelta() {
    if (!assessmentId) return;
    try {
      setDelta(await api(`/assessments/${encodeURIComponent(assessmentId)}/transformation/delta`));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not calculate transformation delta.');
    }
  }

  async function regenerateP09() {
    if (!assessmentId) return;
    setBusy(true);
    try {
      const next = await getApi().generateP09Snapshot(assessmentId);
      setP09(next);
      setMessage('P0-9 metric diagnosis & versioned 90-day / 12-month / 3-year roadmap snapshot regenerated.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not regenerate P0-9 roadmap.');
    } finally {
      setBusy(false);
    }
  }

  async function updateP09Item(itemId: string | undefined, actionStatus: string) {
    if (!assessmentId || !itemId) return;
    setBusy(true);
    try {
      await getApi().updateP09RoadmapItem(assessmentId, itemId, { actionStatus });
      await load();
      setMessage(
        actionStatus === 'COMPLETED'
          ? 'Milestone recorded COMPLETED and operational verification probe queued. Score does not increase automatically until outcome proof is verified by an assessor.'
          : `Roadmap item updated to ${actionStatus}.`,
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not update P0-9 roadmap item.');
    } finally {
      setBusy(false);
    }
  }

  async function openRoadmap() {
    if (!assessmentId) return;
    try {
      const token = getToken();
      const r = await fetch(`${window.location.origin}/api/v1/assessments/${encodeURIComponent(assessmentId)}/transformation/roadmap.html`, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), 'x-engine': 'arii' },
      });
      if (!r.ok) throw new Error(`Roadmap request failed (${r.status})`);
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not open roadmap.');
    }
  }

  async function startCycle() {
    setBusy(true);
    setMessage('');
    try {
      await api(`/assessments/${encodeURIComponent(assessmentId!)}/transformation/cycles`, 'POST', {
        notes: 'Quarterly transformation review. Establish actions and evidence targets for the next 90 days.',
      });
      await load();
      setMessage('Quarterly cycle started. The latest available score run is frozen as the baseline reference.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not start cycle.');
    } finally {
      setBusy(false);
    }
  }

  async function addAction(e: import('react').FormEvent) {
    e.preventDefault();
    if (!assessmentId || !title.trim()) return;
    setBusy(true);
    setMessage('');
    try {
      await api(`/assessments/${encodeURIComponent(assessmentId)}/transformation/actions`, 'POST', {
        cycleId: cycles[0]?.id,
        title,
        ownerRole: owner,
        successMeasure: measure,
        consultancySupport: consultancy,
      });
      setTitle('');
      setOwner('');
      setMeasure('');
      setConsultancy('');
      await load();
      setMessage('Transformation action saved.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not save action.');
    } finally {
      setBusy(false);
    }
  }

  async function updateAction(action: Action, status: string) {
    try {
      await api(`/assessments/${encodeURIComponent(assessmentId!)}/transformation/actions/${action.id}`, 'PATCH', { status });
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Could not update action.');
    }
  }

  const horizonItems = p09?.roadmapByHorizon?.[horizon] ?? [];

  return (
    <PageContainer width="wide">
      <PageHeader
        eyebrow="ARII · P0-9 Transformation Roadmap & P0-10 Continuity"
        title="From assessment to verified institutional change"
        lede="Combine metric-level root-cause diagnosis, 90-day / 12-month / 3-year roadmaps, and P0-10 year-on-year metric continuity. Milestone completion never auto-lifts scores without verified outcome proof."
      />
      {message && <p role="status" className="mt-5 rounded-lg border border-teal/40 bg-teal-soft/20 p-3 text-sm">{message}</p>}

      {safeguards?.disclosures && safeguards.disclosures.length > 0 && (
        <Panel className="mt-6 border-rose/40 bg-rose-soft/15 p-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-rose" />
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Non-Compensable Safeguard Disclosures ({safeguards.disclosures.length})
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                High maturity scores elsewhere cannot offset critical safeguard gaps. Remediation actions are prioritised in your 90-day plan.
              </p>
              <ul className="mt-2 space-y-1 text-xs">
                {safeguards.disclosures.slice(0, 4).map((d) => (
                  <li key={d.gateId}>
                    <strong>{d.gateId} · {d.safeguardName} [{d.result}]:</strong> {d.message}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Panel>
      )}

      {/* P0-9 Versioned Roadmap */}
      <Panel className="mt-6">
        <PanelHeader
          eyebrow={`P0-9 Version ${p09?.versionNumber ?? 1} · Metric Root-Cause Roadmap`}
          title="90-Day, 12-Month & 3-Year Prioritised Transformation Plan"
          aside={
            <div className="flex flex-wrap gap-2">
              {(['90_DAY', '12_MONTH', '3_YEAR'] as const).map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHorizon(h)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium ${horizon === h ? 'border-navy bg-navy text-white' : 'border-border bg-background text-foreground hover:bg-ivory-deep'}`}
                >
                  {h.replace('_', ' ')} ({p09?.roadmapByHorizon?.[h]?.length ?? 0})
                </button>
              ))}
              <Button size="sm" variant="outline" onClick={regenerateP09} disabled={!assessmentId || busy}>
                Refresh P0-9 Snapshot
              </Button>
            </div>
          }
        />
        <div className="divide-y divide-border p-4">
          {horizonItems.length === 0 ? (
            <p className="p-2 text-sm text-muted-foreground">No interventions currently assigned to the {horizon.replace('_', ' ')} horizon.</p>
          ) : (
            horizonItems.slice(0, 12).map((item, i) => {
              const code = item.metricCode || item.metric_code || '';
              const status = item.actionStatus || item.action_status || 'PLANNED';
              const ownerRole = item.ownerRole || item.owner_role || 'Domain leadership';
              const evReq = item.requiredEvidenceOfChange || item.required_evidence_of_change || '';
              const band = item.priorityBand || item.priority_band || 'P2';
              return (
                <div key={item.id || `${code}-${i}`} className="flex flex-wrap items-start justify-between gap-3 py-3 text-xs">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-navy">{code}</span>
                      <StatusBadge tone={band === 'P1' ? 'rose' : band === 'P2' ? 'amber' : 'blue'}>{band}</StatusBadge>
                      <span className="font-semibold text-foreground">{item.title}</span>
                    </div>
                    <p className="text-muted-foreground">Owner: {ownerRole} · Proof required: {evReq}</p>
                    {(item.antiPattern || item.anti_pattern) && (
                      <p className="text-[11px] text-amber-800">Avoid misdiagnosis: {item.antiPattern || item.anti_pattern}</p>
                    )}
                  </div>
                  {item.id && (
                    <select
                      aria-label={`Roadmap status for ${code}`}
                      value={status}
                      disabled={busy}
                      onChange={(e) => updateP09Item(item.id, e.target.value)}
                      className="rounded border border-border bg-background px-2 py-1 text-xs"
                    >
                      <option value="PLANNED">PLANNED</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="COMPLETED">COMPLETED (Triggers Proof Probe)</option>
                      <option value="BLOCKED">BLOCKED</option>
                    </select>
                  )}
                </div>
              );
            })
          )}
        </div>
      </Panel>

      {/* P0-10 Year-on-Year Continuity Summary */}
      {continuity && (
        <Panel className="mt-6">
          <PanelHeader
            eyebrow="P0-10 Longitudinal Continuity & Plateau Engine"
            title="Year-on-Year Metric Continuity & Denominator Integrity"
            aside={<Layers className="size-4 text-teal" />}
          />
          <div className="grid gap-4 p-5 sm:grid-cols-4">
            <div className="rounded-lg border border-border p-3 text-xs">
              <span className="text-muted-foreground">Scheduled / Completed Cycles</span>
              <strong className="mt-1 block text-lg">{continuity.cycles.length}</strong>
            </div>
            <div className="rounded-lg border border-border p-3 text-xs">
              <span className="text-muted-foreground">Comparable Metrics</span>
              <strong className="mt-1 block text-lg">{continuity.comparableMetricCount}</strong>
            </div>
            <div className="rounded-lg border border-border p-3 text-xs">
              <span className="text-muted-foreground">Excluded from Denominator</span>
              <strong className="mt-1 block text-lg">{continuity.excludedFromDenominatorCount}</strong>
            </div>
            <div className="rounded-lg border border-border p-3 text-xs">
              <span className="text-muted-foreground">YoY Comparable Delta</span>
              <strong className="mt-1 block text-lg">
                {continuity.yearOverYearAverageDelta !== null
                  ? `${continuity.yearOverYearAverageDelta >= 0 ? '+' : ''}${continuity.yearOverYearAverageDelta}`
                  : '—'}
              </strong>
            </div>
          </div>
          {continuity.plateauAlerts.length > 0 && (
            <div className="border-t border-border px-5 py-4 text-xs">
              <p className="font-semibold text-foreground">Plateau & Ceiling Validation Alerts ({continuity.plateauAlerts.length})</p>
              <ul className="mt-2 space-y-1">
                {continuity.plateauAlerts.map((pa, idx) => (
                  <li key={`${pa.metricCode}-${idx}`}>
                    <strong>{pa.metricCode}</strong> ({pa.cycleType}) — {pa.classification}
                    {pa.ceilingValidated ? ' · Ceiling Evidence Validated' : ''}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>
      )}

      <div className="mt-7 grid gap-4 md:grid-cols-3">
        <Panel className="p-5">
          <CalendarClock className="mb-3 size-5 text-teal" />
          <h2 className="font-semibold">Quarterly review</h2>
          <p className="mt-2 text-sm text-muted-foreground">Next review date is scheduled three months after the cycle starts.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={startCycle} disabled={!assessmentId || busy}>Start 90-day cycle</Button>
            <Button variant="outline" onClick={openRoadmap} disabled={!assessmentId || busy}>Open live roadmap</Button>
            <Button variant="outline" onClick={loadDelta} disabled={!assessmentId || busy}>Compare latest runs</Button>
          </div>
        </Panel>
        <Panel className="p-5">
          <RouteIcon className="mb-3 size-5 text-teal" />
          <h2 className="font-semibold">Transformation roadmap</h2>
          <p className="mt-2 text-sm text-muted-foreground">Prioritise gaps, define actions, owners, due dates and measurable evidence.</p>
          <p className="mt-3 text-xs text-muted-foreground">Roadmap actions are plans, not claims of completed improvement.</p>
        </Panel>
        <Panel className="p-5">
          <CheckCircle2 className="mb-3 size-5 text-teal" />
          <h2 className="font-semibold">Advisory pathway</h2>
          <p className="mt-2 text-sm text-muted-foreground">Where specialist support is useful, record the need and intended deliverable. Engagement remains optional.</p>
        </Panel>
      </div>

      <Panel className="mt-6 p-5">
        <h2 className="text-lg font-semibold">Add a transformation action</h2>
        <form className="mt-4 grid gap-3 md:grid-cols-2" onSubmit={addAction}>
          <label className="text-sm">Action title<input required minLength={4} value={title} onChange={e => setTitle(e.target.value)} className="mt-1 w-full rounded-md border bg-background p-2" placeholder="e.g. Establish a faculty AI capability baseline" /></label>
          <label className="text-sm">Accountable role<input value={owner} onChange={e => setOwner(e.target.value)} className="mt-1 w-full rounded-md border bg-background p-2" placeholder="e.g. Dean / HR / IQAC" /></label>
          <label className="text-sm">Success measure<input value={measure} onChange={e => setMeasure(e.target.value)} className="mt-1 w-full rounded-md border bg-background p-2" placeholder="What measurable result will prove progress?" /></label>
          <label className="text-sm">Optional specialist support<input value={consultancy} onChange={e => setConsultancy(e.target.value)} className="mt-1 w-full rounded-md border bg-background p-2" placeholder="Expertise or deliverable that may be needed" /></label>
          <div className="md:col-span-2"><Button type="submit" disabled={!assessmentId || busy}><CirclePlus className="mr-2 size-4" />Save action</Button></div>
        </form>
      </Panel>

      {delta && (
        <Panel className="mt-6 p-5">
          <h2 className="text-lg font-semibold">Transformation delta</h2>
          {delta.available ? (
            <>
              <p className="mt-2 text-sm">Score run {delta.previousRun.runNumber} → {delta.currentRun.runNumber} · Overall change: {delta.overallDelta === null ? 'not available' : `${delta.overallDelta > 0 ? '+' : ''}${delta.overallDelta}`}</p>
              <div className="mt-3 space-y-2">{(delta.domainDelta || []).map((d: any) => <div key={d.code} className="flex flex-wrap justify-between gap-2 rounded border p-2 text-sm"><span>{d.code} · {d.name}</span><span>{d.before ?? '—'} → {d.after ?? '—'} {d.delta !== null ? `(${d.delta > 0 ? '+' : ''}${d.delta})` : ''}</span></div>)}</div>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{delta.message}</p>
          )}
        </Panel>
      )}

      <Panel className="mt-6 p-5">
        <h2 className="text-lg font-semibold">Action register</h2>
        {actions.length ? (
          <div className="mt-3 space-y-3">
            {actions.map(a => (
              <div key={a.id} className="rounded-lg border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{a.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Owner: {a.owner_role || 'Not assigned'} · Status: {a.status}</p>
                    {a.success_measure && <p className="mt-2 text-sm">Success measure: {a.success_measure}</p>}
                  </div>
                  <select aria-label={`Status for ${a.title}`} value={a.status} onChange={e => updateAction(a, e.target.value)} className="rounded-md border bg-background p-2 text-sm">
                    <option value="NOT_STARTED">Not started</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="BLOCKED">Blocked</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No custom transformation actions added yet.</p>
        )}
      </Panel>
    </PageContainer>
  );
}
