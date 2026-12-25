import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { FileText, Users, GraduationCap, BriefcaseBusiness, Download, Globe } from 'lucide-react';
import { PageContainer } from '@/components/ari/workspace-shell';
import { PageHeader } from '@/components/ari/page-header';
import { Panel } from '@/components/ari/panel';
import { Button } from '@/components/ui/button';

export const Route = createFileRoute('/arii/audience-reports')({ component: IarAudienceReportsPage });
const reports = [
  { key: 'parents', title: 'Parent Perspective', audience: 'Parents and prospective families', icon: Users, purpose: 'Learning experience, responsible AI, student support, capability development and future opportunities.' },
  { key: 'students', title: 'Student Perspective', audience: 'Current and prospective students', icon: GraduationCap, purpose: 'Practical learning, AI literacy, critical thinking, projects, research exposure and career preparation.' },
  { key: 'employers', title: 'Employer Perspective', audience: 'Employers, recruiters and industry partners', icon: BriefcaseBusiness, purpose: 'Applied capability, adaptability, responsible judgement, practical learning and industry collaboration.' },
] as const;
function sessionToken() { try { return JSON.parse((localStorage.getItem('arii.session') || localStorage.getItem('arui.session')) || '{}').token as string | undefined; } catch { return undefined; } }
function IarAudienceReportsPage() {
  const ctx = Route.useRouteContext();
  const assessmentId = (ctx as any)?.assessmentId as string | undefined;
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  async function openReport(audience: string, format: 'html' | 'pdf') {
    if (!assessmentId) { setMessage('No active assessment is selected. Open an institutional assessment first.'); return; }
    setBusy(`${audience}-${format}`); setMessage('');
    try {
      const token = sessionToken();
      const response = await fetch(`${window.location.origin}/api/v1/assessments/${encodeURIComponent(assessmentId)}/audience/${audience}.${format}`, { headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), 'x-engine': 'arii' } });
      if (!response.ok) throw new Error(`Report request failed (${response.status}). Please confirm that you are signed in and that the assessment is accessible.`);
      const blob = await response.blob(); const url = URL.createObjectURL(blob);
      if (format === 'html') {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const a = document.createElement('a'); a.href = url; a.download = `ARII_${audience}_perspective.pdf`; document.body.appendChild(a); a.click(); a.remove();
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not generate report.'); }
    finally { setBusy(null); }
  }
  return <PageContainer width="wide"><PageHeader eyebrow="ARII · Audience Reporting" title="Three perspectives. One institutional assessment." lede="Generate separate, institution-specific reports for parents, students and employers. All are derived from the same canonical assessment result and clearly distinguish current evidence from planned improvements." />
    {!assessmentId && <p className="mt-5 rounded-lg border p-4 text-sm">No active assessment context was found. Open this page from an institution's assessment workspace.</p>}
    {message && <p role="alert" className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">{message}</p>}
    <div className="mt-8 grid gap-5 lg:grid-cols-3">{reports.map(r => { const Icon = r.icon; return <Panel key={r.key} className="p-6"><div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-teal/10 text-teal"><Icon className="size-5" /></div><h2 className="text-lg font-semibold">{r.title}</h2><p className="mt-1 text-xs text-muted-foreground">{r.audience}</p><p className="mt-4 min-h-20 text-sm leading-relaxed">{r.purpose}</p><div className="mt-5 flex flex-wrap gap-2"><Button size="sm" onClick={() => openReport(r.key, 'pdf')} disabled={!assessmentId || !!busy}><Download className="mr-2 size-4" />{busy === `${r.key}-pdf` ? 'Generating…' : 'PDF report'}</Button><Button size="sm" variant="outline" onClick={() => openReport(r.key, 'html')} disabled={!assessmentId || !!busy}><Globe className="mr-2 size-4" />HTML report</Button></div></Panel>; })}</div>
    <Panel className="mt-6 p-5"><div className="flex items-start gap-3"><FileText className="mt-1 size-5 text-muted-foreground"/><div><h3 className="font-semibold">Reporting integrity</h3><p className="mt-1 text-sm leading-relaxed text-muted-foreground">These reports are not peer rankings, accreditation decisions or guarantees of admission, employment or individual student outcomes. Institution-specific claims should be supported by evidence; future improvements must remain labelled as planned until implementation and outcomes are demonstrated.</p></div></div></Panel>
  </PageContainer>;
}
