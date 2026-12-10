import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Sun, Users, CalendarDays, Briefcase, ChevronDown, RefreshCw, Lock, Search, X, Mail,
  MessageCircle, Instagram, Clock, CheckCircle2, Circle, Pause, Play, ExternalLink, Plus, Flame, AlertTriangle
} from 'lucide-react';
import SEO from '../../components/SEO';
import { getApiUrl } from '../../services/api';

// ── Config ─────────────────────────────────────────────────────────────
const TZ = 'Asia/Kolkata';
const TARGET_LOW = 3000;
const TARGET_HIGH = 5000;

type StageId = 'new' | 'contacted' | 'replied' | 'interested' | 'call' | 'proposal' | 'won' | 'lost';
const STAGES: { id: StageId; label: string; write: string; color: string; match: string[] }[] = [
  { id: 'new', label: 'New', write: 'New Inbound', color: '#94a3b8', match: ['new inbound', 'new', 'new lead'] },
  { id: 'contacted', label: 'Contacted', write: 'Contacted', color: '#38bdf8', match: ['in dialogue', 'contacted', 'sent dm'] },
  { id: 'replied', label: 'Replied', write: 'Replied', color: '#a78bfa', match: ['replied'] },
  { id: 'interested', label: 'Interested', write: 'Interested', color: '#f59e0b', match: ['interested', 'hot inbound', 'nazim-handling'] },
  { id: 'call', label: 'Call booked', write: 'Call Booked', color: '#f97316', match: ['call booked'] },
  { id: 'proposal', label: 'Proposal sent', write: 'Proposal Sent', color: '#ec4899', match: ['proposal sent'] },
  { id: 'won', label: 'Won', write: 'Won', color: '#22c55e', match: ['won'] },
  { id: 'lost', label: 'Lost', write: 'Lost', color: '#64748b', match: ['lost', 'closed', 'not a fit'] },
];
const stageOf = (status?: string): StageId => {
  const s = (status || '').toLowerCase().trim();
  return (STAGES.find(st => st.match.includes(s))?.id) || 'new';
};
const stageMeta = (id: StageId) => STAGES.find(s => s.id === id)!;

const BRANDS: Record<string, { label: string; color: string }> = {
  'social-ninjas': { label: "Social Ninja's", color: '#f97316' },
  'nazim-ninja': { label: 'Nazim Ninja', color: '#38bdf8' },
  'vice-vault': { label: 'Vice Vault', color: '#f43f5e' },
  '9th-gear': { label: '9th Gear', color: '#fbbf24' },
};

const ROUTINE_DAILY = [
  { id: 'brief', label: 'Read the morning brief on Telegram', time: '08:30' },
  { id: 'leads', label: 'Reply to every waiting lead (same day)', time: '10:00' },
  { id: 'muse_decisions', label: "Answer Muse's decision list (max 5)", time: '11:00' },
  { id: 'dm_taps', label: "Tap Muse's Instagram DM approvals (20)", time: '11:00' },
  { id: 'videos', label: 'Record personal videos for the best leads (max 3)', time: '11:30' },
  { id: 'collab', label: 'Accept the @socialninja.s collab + reply to comments', time: 'Evening' },
];
const ROUTINE_WEEKLY: Record<number, { id: string; label: string }[]> = {
  3: [{ id: 'approve_week', label: "Approve next week's content (Content tab)" }],
  5: [{ id: 'muse_numbers', label: "Review Muse's weekly numbers and decide one change" }],
  6: [{ id: 'review_pack', label: 'Review the shoot pack (20 min)' }],
  0: [{ id: 'shoot', label: 'Shoot day: 6 videos, about 90 minutes' }],
};

// ── Helpers ────────────────────────────────────────────────────────────
const dayKey = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: TZ });
const istWeekday = (d = new Date()) => new Date(d.toLocaleString('en-US', { timeZone: TZ })).getDay();
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-IN', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
const shortDate = () => new Date().toLocaleDateString('en-IN', { timeZone: TZ, day: 'numeric', month: 'short' });
const hoursSince = (iso?: string) => iso ? Math.max(0, (Date.now() - new Date(iso).getTime()) / 3600000) : 0;
const waitedLabel = (h: number) => h < 1 ? `${Math.round(h * 60)} min` : h < 48 ? `${Math.round(h)} h` : `${Math.round(h / 24)} days`;
const addDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
const isWebsiteLead = (l: any) => /main-contact-page|waitlist-|socialninjas\.in|website/i.test(l.source || '');
const isAgencyLead = (l: any) => !/fitninja|membership/i.test(l.source || '') && !['active member', 'paid pro member', 'cancelled'].includes((l.status || '').toLowerCase());
const igHandle = (l: any) => (String(l.notes || '').match(/Instagram:\s*@([A-Za-z0-9._]+)/) || String(l.source || '').match(/@([A-Za-z0-9._]+)/) || [])[1];
const waDigits = (p?: string) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
const firstLine = (t?: string, n = 140) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
const leadSubtitle = (l: any) => {
  const notes = String(l.notes || '');
  const niche = (notes.match(/Niche:\s*([^|\n]+)(?:\|\s*Country:\s*([^\n]+))?/) || []);
  const ig = igHandle(l);
  return [niche[1]?.trim(), niche[2]?.trim(), isWebsiteLead(l) ? 'Website form' : (ig ? `@${ig}` : l.source)].filter(Boolean).join(' · ');
};
const realEmail = (e?: string) => !!e && /@/.test(e) && !/@(instagram|reddit)\.lead$|^lead@socialninjas\.in$/i.test(e);

const card = 'bg-[#0e1424] border border-white/[0.08] rounded-2xl';
const chip = 'text-[11px] font-semibold px-2 py-0.5 rounded-full border';

// ── Component ──────────────────────────────────────────────────────────
type Tab = 'today' | 'pipeline' | 'content' | 'clients';

export const HQWorkspace: React.FC<{
  adminKey: string;
  onLogout: () => void;
  onOpenLegacy: (tab: string) => void;
  legacyTabs: { id: string; label: string }[];
}> = ({ adminKey, onLogout, onOpenLegacy, legacyTabs }) => {
  const [tab, setTab] = useState<Tab>('today');
  const [leads, setLeads] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [openLead, setOpenLead] = useState<any | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const headers = useMemo(() => ({ Authorization: `Bearer ${adminKey}`, 'x-admin-key': adminKey, 'Content-Type': 'application/json' }), [adminKey]);
  const api = useCallback(async (path: string, init: RequestInit = {}) => {
    const r = await fetch(getApiUrl(path), { ...init, headers: { ...headers, ...(init.headers || {}) } });
    if (r.status === 401) { onLogout(); throw new Error('Session expired'); }
    const data = await r.json().catch(() => null);
    if (!r.ok) throw new Error(data?.error || `Request failed (${r.status})`);
    return data;
  }, [headers, onLogout]);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2500); };

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const from = new Date(Date.now() - 2 * 86400000).toISOString();
      const to = new Date(Date.now() + 15 * 86400000).toISOString();
      const [l, q, c, t] = await Promise.all([
        api('/api/data?resource=leads'),
        api(`/api/data?resource=queue&from=${from}&to=${to}`).catch(() => []),
        api('/api/data?resource=clients').catch(() => []),
        api(`/api/data?resource=tasklog&day=${dayKey()}`).catch(() => []),
      ]);
      setLeads((Array.isArray(l) ? l : []).filter(isAgencyLead));
      setQueue(Array.isArray(q) ? q : []);
      setClients(Array.isArray(c) ? c : []);
      setDone((Array.isArray(t) ? t : []).map((x: any) => x.task_id));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [api]);
  useEffect(() => { load(); }, [load]);

  // ── Lead actions ──
  const updateLead = async (lead: any, changes: { stage?: StageId; note?: string; followUp?: string | null }) => {
    const body: any = {};
    const log: string[] = [];
    if (changes.stage) { body.status = stageMeta(changes.stage).write; log.push(`Stage → ${stageMeta(changes.stage).label}`); }
    if (changes.followUp !== undefined) { body.next_follow_up = changes.followUp; if (changes.followUp) log.push(`Follow up ${changes.followUp}`); }
    if (changes.note?.trim()) log.push(changes.note.trim());
    // Append (never prepend): Muse reads fixed first lines of the notes (Niche, Instagram, Verified Gap…).
    if (log.length) body.notes = `${lead.notes || ''}\n[${shortDate()} · Nazim] ${log.join(' · ')}`.trim();
    try {
      await api(`/api/data?resource=leads&id=${encodeURIComponent(lead.id)}`, { method: 'PATCH', body: JSON.stringify(body) });
      const updated = { ...lead, ...body };
      setLeads(ls => ls.map(x => x.id === lead.id ? updated : x));
      if (openLead?.id === lead.id) setOpenLead(updated);
      flash('Saved');
    } catch (e: any) { flash(`Not saved: ${e.message}`); }
  };

  // ── Derived data ──
  const today = dayKey();
  const withStage = useMemo(() => leads.map(l => ({ ...l, _stage: stageOf(l.status) })), [leads]);
  const followDue = (l: any) => !l.next_follow_up || String(l.next_follow_up).slice(0, 10) <= today;
  const waiting = withStage
    .filter(l => (isWebsiteLead(l) && l._stage === 'new') || ((l._stage === 'replied' || l._stage === 'interested') && followDue(l)))
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  const followUps = withStage
    .filter(l => ['contacted', 'call', 'proposal'].includes(l._stage) && l.next_follow_up && String(l.next_follow_up).slice(0, 10) <= today)
    .sort((a, b) => String(a.next_follow_up).localeCompare(String(b.next_follow_up)));
  const counts = STAGES.reduce((acc, s) => ({ ...acc, [s.id]: withStage.filter(l => l._stage === s.id).length }), {} as Record<StageId, number>);
  const weekStart = (() => { const d = new Date(); const wd = istWeekday(d); d.setDate(d.getDate() - ((wd + 6) % 7)); return dayKey(d); })();
  const newThisWeek = withStage.filter(l => dayKey(new Date(l.created_at)) >= weekStart).length;
  const mrr = clients.filter(c => c.active).reduce((s, c) => s + (parseFloat(c.plan) || 0), 0);
  const todaysPosts = queue.filter(p => dayKey(new Date(p.scheduled_at)) === today);

  const toggleTask = async (id: string) => {
    const isDone = done.includes(id);
    setDone(d => isDone ? d.filter(x => x !== id) : [...d, id]);
    try { await api('/api/data?resource=tasklog', { method: 'POST', body: JSON.stringify({ day: today, task_id: id, done: !isDone }) }); }
    catch { setDone(d => isDone ? [...d, id] : d.filter(x => x !== id)); flash('Could not save the tick'); }
  };

  const TABS: { id: Tab; label: string; icon: any; badge?: number }[] = [
    { id: 'today', label: 'Today', icon: Sun, badge: waiting.length + followUps.length },
    { id: 'pipeline', label: 'Pipeline', icon: Users },
    { id: 'content', label: 'Content', icon: CalendarDays },
    { id: 'clients', label: 'Clients', icon: Briefcase },
  ];

  return (
    <div data-lenis-prevent="true" className="min-h-screen bg-[#06080e] text-slate-100 font-sans antialiased pb-24">
      <SEO title="HQ | Social Ninja's" description="Daily workspace" />

      <header className="border-b border-white/[0.08] bg-[#090d18]/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <img src="/ninja-logo.png" alt="" className="w-7 h-7 object-contain" />
          <div className="font-extrabold text-sm whitespace-nowrap">Social<span className="text-brand-primary">Ninja's</span> <span className="text-slate-500 font-semibold">HQ</span></div>
          <nav className="order-last w-full sm:order-none sm:w-auto flex gap-1 sm:ml-2 overflow-x-auto">
            {TABS.map(t => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${active ? 'bg-slate-800 text-white border border-white/[0.12]' : 'text-slate-400 hover:text-white'}`}>
                  <Icon size={14} /> {t.label}
                  {!!t.badge && <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 rounded-full">{t.badge}</span>}
                </button>
              );
            })}
          </nav>
            <div className="relative ml-auto sm:ml-0">
              <button onClick={() => setMoreOpen(o => !o)} className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white">
                More <ChevronDown size={13} />
              </button>
              {moreOpen && (
                <div className="absolute right-0 mt-1 w-48 bg-[#0e1424] border border-white/[0.1] rounded-xl shadow-2xl p-1 z-50">
                  {legacyTabs.map(t => (
                    <button key={t.id} onClick={() => { setMoreOpen(false); onOpenLegacy(t.id); }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.06] rounded-lg">{t.label}</button>
                  ))}
                </div>
              )}
            </div>
          <div className="sm:ml-auto flex gap-2">
            <button onClick={load} title="Refresh" className="p-2 text-slate-400 hover:text-white bg-white/[0.05] rounded-xl"><RefreshCw size={14} className={loading ? 'animate-spin' : ''} /></button>
            <button onClick={onLogout} title="Lock" className="p-2 text-rose-400 bg-rose-500/10 rounded-xl"><Lock size={14} /></button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {error && <div className={`${card} p-4 text-sm text-rose-300 flex gap-2`}><AlertTriangle size={16} /> {error}</div>}
        {loading && !leads.length ? <div className="text-slate-400 text-sm">Loading…</div> : (
          <>
            {tab === 'today' && (
              <TodayView
                waiting={waiting} followUps={followUps} posts={todaysPosts} done={done} toggleTask={toggleTask}
                counts={counts} newThisWeek={newThisWeek} mrr={mrr} onOpen={setOpenLead} onUpdate={updateLead}
                goContent={() => setTab('content')}
              />
            )}
            {tab === 'pipeline' && <PipelineView leads={withStage} counts={counts} onOpen={setOpenLead} />}
            {tab === 'content' && <ContentView queue={queue} api={api} setQueue={setQueue} flash={flash} />}
            {tab === 'clients' && <ClientsView clients={clients} setClients={setClients} api={api} flash={flash} mrr={mrr} />}
          </>
        )}
      </main>

      {openLead && <LeadDrawer lead={openLead} onClose={() => setOpenLead(null)} onUpdate={updateLead} />}
      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 border border-white/10 text-sm px-4 py-2 rounded-xl shadow-2xl z-50">{toast}</div>}
    </div>
  );
};

// ── Today ──────────────────────────────────────────────────────────────
const TodayView: React.FC<any> = ({ waiting, followUps, posts, done, toggleTask, counts, newThisWeek, mrr, onOpen, onUpdate, goContent }) => {
  const wd = istWeekday();
  const weekly = ROUTINE_WEEKLY[wd] || [];
  const hello = (() => { const h = Number(new Date().toLocaleString('en-US', { timeZone: TZ, hour: 'numeric', hour12: false })); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; })();
  const allTasks = [...ROUTINE_DAILY, ...weekly];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">{hello}, Nazim</h1>
        <p className="text-sm text-slate-400">{new Date().toLocaleDateString('en-IN', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' })} · {waiting.length} waiting for you · {followUps.length} follow-ups due · {done.filter((d: string) => allTasks.some(t => t.id === d)).length}/{allTasks.length} routine done</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className={`${card} p-5 space-y-3`}>
            <h2 className="font-bold flex items-center gap-2"><Flame size={16} className="text-rose-400" /> Waiting for you</h2>
            {!waiting.length && <p className="text-sm text-slate-400">Nobody is waiting. New website leads and anyone who replies will show up here.</p>}
            {waiting.map((l: any) => <LeadRow key={l.id} lead={l} onOpen={onOpen} onUpdate={onUpdate} showWait />)}
          </section>

          {!!followUps.length && (
            <section className={`${card} p-5 space-y-3`}>
              <h2 className="font-bold flex items-center gap-2"><Clock size={16} className="text-amber-400" /> Follow-ups due</h2>
              {followUps.map((l: any) => <LeadRow key={l.id} lead={l} onOpen={onOpen} onUpdate={onUpdate} />)}
            </section>
          )}

          <section className={`${card} p-5 space-y-3`}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold flex items-center gap-2"><CalendarDays size={16} className="text-sky-400" /> Posting today</h2>
              <button onClick={goContent} className="text-xs text-sky-400 hover:underline">Full calendar →</button>
            </div>
            {wd === 3 && <div className="text-xs bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-xl p-3">It's Wednesday: check next week's posts in the Content tab and pause anything you don't want to go out.</div>}
            {!posts.length && <p className="text-sm text-slate-400">Nothing scheduled today.</p>}
            {posts.map((p: any) => <PostRow key={p.id} post={p} />)}
          </section>
        </div>

        <div className="space-y-6">
          <section className={`${card} p-5 space-y-2`}>
            <h2 className="font-bold mb-1">Today's routine</h2>
            {allTasks.map(t => {
              const isDone = done.includes(t.id);
              return (
                <button key={t.id} onClick={() => toggleTask(t.id)} className="w-full flex items-start gap-2.5 text-left p-2 rounded-xl hover:bg-white/[0.04]">
                  {isDone ? <CheckCircle2 size={17} className="text-emerald-400 shrink-0 mt-0.5" /> : <Circle size={17} className="text-slate-500 shrink-0 mt-0.5" />}
                  <span className={`text-sm ${isDone ? 'line-through text-slate-500' : 'text-slate-200'}`}>{t.label}{'time' in t && <span className="text-slate-500 text-xs"> · {(t as any).time}</span>}</span>
                </button>
              );
            })}
          </section>

          <section className={`${card} p-5 space-y-3`}>
            <h2 className="font-bold">Scoreboard</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {([['contacted', 'Contacted'], ['replied', 'Replied'], ['interested', 'Interested'], ['call', 'Calls booked'], ['proposal', 'Proposals'], ['won', 'Won']] as [StageId, string][]).map(([id, label]) => (
                <div key={id} className="bg-white/[0.03] rounded-xl p-2.5">
                  <div className="text-xl font-black" style={{ color: stageMeta(id).color }}>{counts[id] || 0}</div>
                  <div className="text-[11px] text-slate-400">{label}</div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">Totals right now. {newThisWeek} new prospects added this week.</p>
            <IncomeBar mrr={mrr} />
          </section>
        </div>
      </div>
    </div>
  );
};

const IncomeBar: React.FC<{ mrr: number }> = ({ mrr }) => (
  <div>
    <div className="flex justify-between text-xs mb-1"><span className="text-slate-400">Monthly income</span><span className="font-bold">${mrr.toLocaleString()} / ${TARGET_LOW.toLocaleString()}–{TARGET_HIGH.toLocaleString()}</span></div>
    <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, (mrr / TARGET_HIGH) * 100)}%` }} /></div>
  </div>
);

// ── Lead row + drawer ──────────────────────────────────────────────────
const ContactButtons: React.FC<{ lead: any }> = ({ lead }) => {
  const ig = igHandle(lead);
  const wa = waDigits(lead.phone);
  const cls = 'flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-200';
  return (
    <div className="flex flex-wrap gap-1.5">
      {realEmail(lead.email) && <a className={cls} href={`mailto:${lead.email}`}><Mail size={13} /> Email</a>}
      {wa.length >= 10 && <a className={cls} href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer"><MessageCircle size={13} /> WhatsApp</a>}
      {ig && <a className={cls} href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer"><Instagram size={13} /> @{ig}</a>}
    </div>
  );
};

const StageButtons: React.FC<{ lead: any; onUpdate: any }> = ({ lead, onUpdate }) => {
  const cur = stageOf(lead.status);
  const opts: { label: string; stage?: StageId; followUp?: string | null }[] =
    cur === 'new' ? [{ label: 'I answered', stage: 'contacted', followUp: addDays(2) }, { label: 'Interested', stage: 'interested' }, { label: 'Not a fit', stage: 'lost', followUp: null }]
    : cur === 'replied' ? [{ label: 'I answered', followUp: addDays(2) }, { label: 'Interested', stage: 'interested' }, { label: 'Not a fit', stage: 'lost', followUp: null }]
    : cur === 'interested' ? [{ label: 'I answered', followUp: addDays(2) }, { label: 'Call booked', stage: 'call' }, { label: 'Lost', stage: 'lost', followUp: null }]
    : cur === 'call' ? [{ label: 'Proposal sent', stage: 'proposal', followUp: addDays(3) }, { label: 'Won', stage: 'won', followUp: null }, { label: 'Lost', stage: 'lost', followUp: null }]
    : cur === 'proposal' ? [{ label: 'Won', stage: 'won', followUp: null }, { label: 'Chased', followUp: addDays(3) }, { label: 'Lost', stage: 'lost', followUp: null }]
    : cur === 'contacted' ? [{ label: 'They replied', stage: 'replied', followUp: null }, { label: 'Followed up', followUp: addDays(7) }, { label: 'Lost', stage: 'lost', followUp: null }]
    : [{ label: 'Reopen', stage: 'replied', followUp: null }];
  return (
    <div className="flex flex-wrap gap-1.5">
      {opts.map(o => (
        <button key={o.label} onClick={() => onUpdate(lead, { stage: o.stage, followUp: o.followUp })}
          className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-white/[0.1] hover:border-white/30 text-slate-200">{o.label}</button>
      ))}
    </div>
  );
};

const StageChip: React.FC<{ status?: string }> = ({ status }) => {
  const m = stageMeta(stageOf(status));
  return <span className={chip} style={{ color: m.color, borderColor: m.color + '55' }}>{m.label}</span>;
};

const LeadRow: React.FC<{ lead: any; onOpen: any; onUpdate: any; showWait?: boolean }> = ({ lead, onOpen, onUpdate, showWait }) => {
  const h = hoursSince(lead.created_at);
  const late = isWebsiteLead(lead) && h > 1;
  return (
    <div className="border border-white/[0.06] rounded-xl p-3.5 space-y-2.5">
      <div className="flex items-start justify-between gap-3">
        <button onClick={() => onOpen(lead)} className="text-left">
          <div className="font-semibold text-white hover:underline">{lead.name || 'No name'}</div>
          <div className="text-xs text-slate-400">{isWebsiteLead(lead) ? 'Website form' : (lead.source || '—')}{lead.next_follow_up ? ` · follow-up ${String(lead.next_follow_up).slice(0, 10)}` : ''}</div>
        </button>
        <div className="flex items-center gap-2 shrink-0">
          {showWait && isWebsiteLead(lead) && <span className={`${chip} ${late ? 'text-rose-300 border-rose-500/50' : 'text-slate-300 border-white/20'}`}>waiting {waitedLabel(h)}</span>}
          <StageChip status={lead.status} />
        </div>
      </div>
      {lead.message && <p className="text-sm text-slate-300">{firstLine(lead.message, 220)}</p>}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ContactButtons lead={lead} />
        <StageButtons lead={lead} onUpdate={onUpdate} />
      </div>
    </div>
  );
};

const LeadDrawer: React.FC<{ lead: any; onClose: () => void; onUpdate: any }> = ({ lead, onClose, onUpdate }) => {
  const [note, setNote] = useState('');
  const [follow, setFollow] = useState<string>(lead.next_follow_up ? String(lead.next_follow_up).slice(0, 10) : '');
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={onClose}>
      <div className="w-full max-w-lg h-full overflow-y-auto bg-[#0b0f19] border-l border-white/[0.1] p-5 space-y-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-black">{lead.name}</h2>
            <div className="text-xs text-slate-400">{lead.company || ''} {lead.source ? `· ${lead.source}` : ''} · added {fmtDay(lead.created_at)}</div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white"><X size={18} /></button>
        </div>
        <div className="flex items-center gap-2"><StageChip status={lead.status} /><span className="text-xs text-slate-500">raw status: {lead.status || '—'}</span></div>
        <div className="text-sm space-y-1 text-slate-300">
          {realEmail(lead.email) && <div>Email: {lead.email}</div>}
          {lead.phone && <div>Phone: {lead.phone}</div>}
          {lead.website && <div>Website: <a className="text-sky-400" href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`} target="_blank" rel="noreferrer">{lead.website}</a></div>}
        </div>
        <ContactButtons lead={lead} />
        <div>
          <div className="text-xs font-bold text-slate-400 mb-1.5">Move to</div>
          <div className="flex flex-wrap gap-1.5">
            {STAGES.map(s => (
              <button key={s.id} onClick={() => onUpdate(lead, { stage: s.id })}
                className="text-xs px-2.5 py-1 rounded-lg border" style={{ borderColor: s.color + '66', color: s.color }}>{s.label}</button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-400">Add a note / set follow-up</div>
          <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="What happened? (e.g. sent the 3 reel ideas)"
            className="w-full bg-[#101728] border border-white/[0.08] rounded-xl p-2.5 text-sm" />
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={follow} onChange={e => setFollow(e.target.value)} className="bg-[#101728] border border-white/[0.08] rounded-lg px-2 py-1.5 text-xs" />
            {[2, 7, 14].map(n => <button key={n} onClick={() => setFollow(addDays(n))} className="text-xs px-2 py-1 rounded-lg bg-white/[0.05]">+{n}d</button>)}
            <button onClick={() => { onUpdate(lead, { note, followUp: follow || null }); setNote(''); }}
              className="ml-auto bg-sky-500 hover:bg-sky-400 text-black text-xs font-bold px-3 py-1.5 rounded-lg">Save</button>
          </div>
        </div>
        {lead.message && <div><div className="text-xs font-bold text-slate-400 mb-1">Their message</div><p className="text-sm text-slate-300 whitespace-pre-wrap">{lead.message}</p></div>}
        {lead.follow_up_notes && <div><div className="text-xs font-bold text-slate-400 mb-1">AI brief</div><p className="text-sm text-slate-400 whitespace-pre-wrap">{lead.follow_up_notes}</p></div>}
        {lead.notes && <div><div className="text-xs font-bold text-slate-400 mb-1">Notes & history</div><p className="text-xs text-slate-400 whitespace-pre-wrap leading-relaxed">{lead.notes}</p></div>}
      </div>
    </div>
  );
};

// ── Pipeline ───────────────────────────────────────────────────────────
const PipelineView: React.FC<{ leads: any[]; counts: Record<StageId, number>; onOpen: any }> = ({ leads, counts, onOpen }) => {
  const [stage, setStage] = useState<StageId | 'all'>('all');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(60);
  const rows = leads
    .filter(l => stage === 'all' || l._stage === stage)
    .filter(l => !q || `${l.name} ${l.email} ${l.company} ${l.source} ${l.notes}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setStage('all')} className={`${chip} ${stage === 'all' ? 'bg-white/10 text-white border-white/30' : 'text-slate-400 border-white/10'}`}>All {leads.length}</button>
        {STAGES.map(s => (
          <button key={s.id} onClick={() => setStage(s.id)} className={chip}
            style={{ color: s.color, borderColor: stage === s.id ? s.color : s.color + '33', background: stage === s.id ? s.color + '22' : 'transparent' }}>
            {s.label} {counts[s.id] || 0}
          </button>
        ))}
      </div>
      <div className="relative max-w-md">
        <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, email, niche, notes…" className="w-full bg-[#101728] border border-white/[0.08] rounded-xl pl-9 pr-3 py-2 text-sm" />
      </div>
      <div className={`${card} divide-y divide-white/[0.05]`}>
        {rows.slice(0, limit).map(l => (
          <button key={l.id} onClick={() => onOpen(l)} className="w-full text-left px-4 py-3 hover:bg-white/[0.03] flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{l.name}</div>
              <div className="text-xs text-slate-500 truncate">{leadSubtitle(l)}</div>
            </div>
            <div className="text-xs text-slate-500 hidden sm:block w-24 text-right">{fmtDay(l.created_at)}</div>
            <StageChip status={l.status} />
          </button>
        ))}
        {!rows.length && <div className="p-4 text-sm text-slate-400">No leads here.</div>}
      </div>
      {rows.length > limit && <button onClick={() => setLimit(n => n + 100)} className="text-sm text-sky-400">Show more ({rows.length - limit} left)</button>}
    </div>
  );
};

// ── Content ────────────────────────────────────────────────────────────
const PostRow: React.FC<{ post: any; onToggle?: (p: any) => void }> = ({ post, onToggle }) => {
  const b = BRANDS[post.brand_id] || { label: post.brand_id, color: '#94a3b8' };
  const deliveries = post.post_deliveries || [];
  const canToggle = onToggle && ['scheduled', 'draft'].includes(post.status) && new Date(post.scheduled_at).getTime() > Date.now();
  return (
    <div className="flex items-start gap-3 border border-white/[0.06] rounded-xl p-3">
      <div className="text-xs font-bold text-slate-300 w-12 shrink-0 pt-0.5">{fmtTime(post.scheduled_at)}</div>
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={chip} style={{ color: b.color, borderColor: b.color + '55' }}>{b.label}</span>
          <span className="text-[11px] text-slate-500">{post.media_type}</span>
          <span className={`${chip} ${post.status === 'done' ? 'text-emerald-300 border-emerald-500/40' : post.status === 'failed' ? 'text-rose-300 border-rose-500/40' : post.status === 'draft' ? 'text-amber-300 border-amber-500/40' : 'text-slate-300 border-white/15'}`}>
            {post.status === 'draft' ? 'paused' : post.status}
          </span>
        </div>
        <p className="text-sm text-slate-300">{firstLine(post.title || post.caption, 150)}</p>
        {!!deliveries.length && (
          <div className="flex flex-wrap gap-1.5">
            {deliveries.map((d: any) => d.post_url
              ? <a key={d.platform} href={d.post_url} target="_blank" rel="noreferrer" className="text-[11px] text-emerald-300 flex items-center gap-0.5">{d.platform} <ExternalLink size={10} /></a>
              : <span key={d.platform} title={d.error || ''} className={`text-[11px] ${d.status === 'failed' ? 'text-rose-300' : 'text-slate-500'}`}>{d.platform}: {d.status}</span>)}
          </div>
        )}
      </div>
      {canToggle && (
        <button onClick={() => onToggle!(post)} className="text-xs flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-white/[0.1] text-slate-300 shrink-0">
          {post.status === 'draft' ? <><Play size={12} /> Resume</> : <><Pause size={12} /> Pause</>}
        </button>
      )}
    </div>
  );
};

const ContentView: React.FC<{ queue: any[]; api: any; setQueue: any; flash: any }> = ({ queue, api, setQueue, flash }) => {
  const [brand, setBrand] = useState<string>('all');
  const toggle = async (p: any) => {
    const next = p.status === 'draft' ? 'scheduled' : 'draft';
    try {
      await api(`/api/data?resource=queue&id=${p.id}`, { method: 'PATCH', body: JSON.stringify({ status: next }) });
      setQueue((q: any[]) => q.map(x => x.id === p.id ? { ...x, status: next } : x));
      flash(next === 'draft' ? 'Paused: it will not post' : 'Resumed');
    } catch (e: any) { flash(e.message); }
  };
  const rows = queue.filter(p => brand === 'all' || p.brand_id === brand);
  const days: Record<string, any[]> = {};
  rows.forEach(p => { const k = dayKey(new Date(p.scheduled_at)); (days[k] = days[k] || []).push(p); });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setBrand('all')} className={`${chip} ${brand === 'all' ? 'bg-white/10 text-white border-white/30' : 'text-slate-400 border-white/10'}`}>All brands</button>
        {Object.entries(BRANDS).map(([id, b]) => (
          <button key={id} onClick={() => setBrand(id)} className={chip} style={{ color: b.color, borderColor: brand === id ? b.color : b.color + '33' }}>{b.label}</button>
        ))}
      </div>
      <p className="text-xs text-slate-500">Last 2 days and the next 2 weeks. Pause stops a post from going out until you resume it.</p>
      {!Object.keys(days).length && <div className={`${card} p-4 text-sm text-slate-400`}>Nothing in the queue for this period.</div>}
      {Object.entries(days).map(([k, ps]) => (
        <section key={k} className={`${card} p-4 space-y-2`}>
          <h3 className={`text-sm font-bold ${k === dayKey() ? 'text-sky-300' : 'text-slate-300'}`}>{fmtDay(ps[0].scheduled_at)}{k === dayKey() ? ' · today' : ''}</h3>
          {ps.map(p => <PostRow key={p.id} post={p} onToggle={toggle} />)}
        </section>
      ))}
    </div>
  );
};

// ── Clients ────────────────────────────────────────────────────────────
const ClientsView: React.FC<{ clients: any[]; setClients: any; api: any; flash: any; mrr: number }> = ({ clients, setClients, api, flash, mrr }) => {
  const empty = { brand_name: '', plan_name: '', plan: '', join_date: dayKey(), email: '', phone: '', notes: '' };
  const [form, setForm] = useState<any>(empty);
  const [adding, setAdding] = useState(false);
  const save = async () => {
    if (!form.brand_name.trim()) return flash('Add the client name');
    try {
      const row = await api('/api/data?resource=clients', { method: 'POST', body: JSON.stringify({ ...form, payment_status: 'active' }) });
      setClients((c: any[]) => [row, ...c]); setForm(empty); setAdding(false); flash('Client added');
    } catch (e: any) { flash(e.message); }
  };
  const setActive = async (c: any, active: boolean) => {
    try {
      await api(`/api/data?resource=clients&id=${c.id}`, { method: 'PATCH', body: JSON.stringify({ active }) });
      setClients((cs: any[]) => cs.map(x => x.id === c.id ? { ...x, active } : x));
    } catch (e: any) { flash(e.message); }
  };
  const input = 'bg-[#101728] border border-white/[0.08] rounded-lg px-2.5 py-2 text-sm w-full';
  return (
    <div className="space-y-4">
      <div className={`${card} p-5 space-y-3`}>
        <IncomeBar mrr={mrr} />
        <p className="text-xs text-slate-500">{clients.filter(c => c.active).length} active clients. Target: 4–6 clients at about $600–1,000 a month.</p>
      </div>
      {!adding
        ? <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-bold px-3.5 py-2 rounded-xl"><Plus size={15} /> Add client</button>
        : (
          <div className={`${card} p-5 grid sm:grid-cols-2 gap-3`}>
            <input className={input} placeholder="Client / business name" value={form.brand_name} onChange={e => setForm({ ...form, brand_name: e.target.value })} />
            <input className={input} placeholder="Service (e.g. 12 Reels + Meta ads)" value={form.plan_name} onChange={e => setForm({ ...form, plan_name: e.target.value })} />
            <input className={input} placeholder="Monthly fee in USD (e.g. 800)" inputMode="decimal" value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value.replace(/[^0-9.]/g, '') })} />
            <input className={input} type="date" value={form.join_date} onChange={e => setForm({ ...form, join_date: e.target.value })} />
            <input className={input} placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <input className={input} placeholder="Phone / WhatsApp" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <textarea className={`${input} sm:col-span-2`} rows={2} placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            <div className="sm:col-span-2 flex gap-2 justify-end">
              <button onClick={() => { setAdding(false); setForm(empty); }} className="text-sm px-3 py-2 text-slate-400">Cancel</button>
              <button onClick={save} className="bg-emerald-500 text-black text-sm font-bold px-3.5 py-2 rounded-xl">Save client</button>
            </div>
          </div>
        )}
      <div className={`${card} divide-y divide-white/[0.05]`}>
        {!clients.length && <div className="p-4 text-sm text-slate-400">No clients yet. When a lead becomes a client, add them here so the income bar is real.</div>}
        {clients.map(c => (
          <div key={c.id} className="px-4 py-3 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className={`font-semibold text-sm ${c.active ? '' : 'text-slate-500 line-through'}`}>{c.brand_name}</div>
              <div className="text-xs text-slate-500">{c.plan_name || '—'} · since {c.join_date || '—'}{c.email && !c.email.startsWith('no-email+') ? ` · ${c.email}` : ''}</div>
            </div>
            <div className="text-sm font-bold">${parseFloat(c.plan) || 0}/mo</div>
            <button onClick={() => setActive(c, !c.active)} className="text-xs px-2.5 py-1.5 rounded-lg border border-white/[0.1] text-slate-300">{c.active ? 'Mark ended' : 'Reactivate'}</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HQWorkspace;
