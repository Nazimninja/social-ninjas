import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Sun, Users, CalendarDays, Briefcase, ChevronDown, RefreshCw, Lock, Search, X, Mail,
  MessageCircle, Instagram, Clock, CheckCircle2, Circle, Pause, Play, ExternalLink, Plus, Minus, Flame, AlertTriangle, Wallet, Pencil, ListTodo, Send, Copy, Trash2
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
  { id: 'brief', label: 'Read the morning brief (2 min)', time: '09:15' },
  { id: 'leads', label: 'Reply to every waiting lead', time: '10:00' },
  { id: 'muse_decisions', label: "Answer Muse's decision list (max 5)", time: '11:00' },
  { id: 'dm_taps', label: "Tap Muse's Instagram DM approvals (20)", time: '11:00' },
  { id: 'videos', label: 'Personal message to the best leads (max 3, video optional)', time: '11:30' },
  { id: 'collab', label: 'Accept the @socialninja.s collab + reply to comments', time: 'Evening' },
];
const ROUTINE_WEEKLY: Record<number, { id: string; label: string }[]> = {
  3: [{ id: 'approve_week', label: "Look at next week's preview and reply yes (10 min)" }],
  5: [{ id: 'muse_numbers', label: "Review Muse's weekly numbers and decide one change" }],
  6: [{ id: 'one_line', label: 'Optional: film one line from the script (5 min)' }],
};

const AREAS = ["Social Ninja's", 'Nazim Ninja', 'Vice Vault', '9th Gear', 'Client work', 'Personal'];
const REPEATS: Record<string, string> = { '': 'Does not repeat', daily: 'Every day', weekdays: 'Monday to Friday', weekly: 'Every week', monthly: 'Every month' };
const OUTREACH_PER_DAY = 5;
const OUTREACH_FOLLOW_UP_DAYS = 5;

const ONBOARDING = [
  { id: 'onboard_scope', label: 'Scope and price agreed in writing' },
  { id: 'onboard_payment', label: 'First payment received' },
  { id: 'onboard_access', label: 'Got access (Instagram, Meta ads)' },
  { id: 'onboard_assets', label: 'Got logo, photos and brand details' },
  { id: 'onboard_kickoff', label: 'Kickoff call done' },
  { id: 'onboard_plan', label: 'First month\'s plan approved' },
];
const LEAD_SOURCES = ['WhatsApp', 'Instagram DM', 'LinkedIn', 'Referral', 'Email', 'Phone call', 'Other'];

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
const igHandle = (l: any) => (`${l.notes || ''}\n${l.message || ''}`.match(/Instagram:\s*@([A-Za-z0-9._]+)/) || String(l.source || '').match(/@([A-Za-z0-9._]+)/) || String(l.website || '').match(/instagram\.com\/([A-Za-z0-9._]+)/) || [])[1];
const waDigits = (p?: string) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
const firstLine = (t?: string, n = 140) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };
const leadSubtitle = (l: any) => {
  const notes = `${l.notes || ''}\n${l.message || ''}`;
  const niche = (notes.match(/Niche:\s*([^|\n]+)(?:\|\s*Country:\s*([^\n]+))?/) || []);
  const ig = igHandle(l);
  return [niche[1]?.trim(), niche[2]?.trim(), isWebsiteLead(l) ? 'Website form' : (ig ? `@${ig}` : l.source)].filter(Boolean).join(' · ');
};
const realEmail = (e?: string) => !!e && /@/.test(e) && !/@(instagram|reddit)\.lead$|^lead@socialninjas\.in$|^no-email\+/i.test(e);

const monthLabel = (p: string) => new Date(`${p}-15T00:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', month: 'long', year: 'numeric' });
const shiftDay = (key: string, n: number) => { const d = new Date(`${key}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dayLabel = (key: string) => key === dayKey() ? 'today' : key === shiftDay(dayKey(), 1) ? 'tomorrow' : fmtDay(`${key}T12:00:00+05:30`);

// ── Tasks and reminders ──
type Todo = { id: string; title: string; due: string; time?: string; repeat?: string; day?: number; area?: string; note?: string; link?: string; doneOn?: string; prevDue?: string };
// The first repeat after today, so a missed task is done once and does not pile up.
const nextDue = (t: Todo): string => {
  const today = dayKey();
  let d = t.due;
  if (t.repeat === 'monthly') {
    const want = t.day || Number(t.due.slice(8, 10));
    let [y, m] = t.due.split('-').map(Number);
    do {
      if (++m > 12) { m = 1; y++; }
      d = `${y}-${String(m).padStart(2, '0')}-${String(Math.min(want, new Date(Date.UTC(y, m, 0)).getUTCDate())).padStart(2, '0')}`;
    } while (d <= today);
    return d;
  }
  const weekend = (k: string) => [0, 6].includes(new Date(`${k}T00:00:00Z`).getUTCDay());
  do { d = shiftDay(d, t.repeat === 'weekly' ? 7 : 1); } while (d <= today || (t.repeat === 'weekdays' && weekend(d)));
  return d;
};
const byDue = (a: Todo, b: Todo) => `${a.due} ${a.time || '99'}`.localeCompare(`${b.due} ${b.time || '99'}`);

// ── Outreach ──
const leadText = (l: any) => `${l.message || ''}\n${l.notes || ''}`;
const leadField = (l: any, name: string) => (leadText(l).match(new RegExp(`${name}:\\s*([^\\n]+)`)) || [])[1]?.trim() || '';
const isClinic = (l: any) => /aesthetic|med ?spa|clinic|skin/i.test(leadField(l, 'Niche') || `${l.name} ${l.company}`);
const outreachRank = (l: any) => (isClinic(l) ? 0 : 10) + ({ high: 0, medium: 1, low: 3 } as any)[leadField(l, 'Priority').toLowerCase().match(/^\w+/)?.[0] || 'low'];
const ownerName = (l: any) => {
  const w = leadField(l, 'Owner').split(/\s+/)[0] || '';
  return /^[A-Z][a-z]+$/.test(w) && !/^(Dr|Nurse|Not|No|Name|Unknown|Unconfirmed|The|Owner)$/.test(w) ? w : '';
};
// The two openers being tested. Square brackets must be filled in before copying.
const OPENERS: Record<'A' | 'B', (l: any) => string> = {
  A: l => `Hi${ownerName(l) ? ` ${ownerName(l)}` : ''}, [one specific thing you liked on their page]. Are most of your new clients coming from Instagram or referrals right now?`,
  B: l => `Hi${ownerName(l) ? ` ${ownerName(l)}` : ''}, I put together 3 Reel ideas for ${l.name} based on your [treatment or project]. Want me to send them over?`,
};

const fee = (c: any) => parseFloat(c.plan) || 0;

// One record per client + key + period, e.g. paid / 2026-12 or target / setup.
type ClientRecord = { client_id: string; key: string; value: string; period: string; at?: string };
const recordValue = (log: ClientRecord[], clientId: string, key: string, period: string) =>
  log.find(r => r.client_id === clientId && r.key === key && r.period === period)?.value;

// Due on the start date's day each month (a 31st start is due on the 30th in short months).
const dueDate = (c: any, period: string) => {
  const [y, m] = period.split('-').map(Number);
  const day = Math.min(Number(String(c.join_date || '').slice(8, 10)) || 1, new Date(Date.UTC(y, m, 0)).getUTCDate());
  return `${period}-${String(day).padStart(2, '0')}`;
};
// Months due and unpaid. Months before the client was added to HQ are not counted.
const unpaidMonths = (c: any, log: ClientRecord[]): string[] => {
  if (!c.active || !fee(c)) return [];
  const today = dayKey();
  const added = c.created_at ? dayKey(new Date(c.created_at)).slice(0, 7) : today.slice(0, 7);
  const joined = String(c.join_date || '').slice(0, 7);
  let [y, m] = (joined > added ? joined : added).split('-').map(Number);
  const out: string[] = [];
  for (;;) {
    const p = `${y}-${String(m).padStart(2, '0')}`;
    if (dueDate(c, p) > today) break;
    if (!recordValue(log, c.id, 'paid', p)) out.push(p);
    if (++m > 12) { m = 1; y++; }
  }
  return out;
};

// What an active client needs next: an unfinished onboarding step, or work that is behind for this point in the month.
const clientWork = (c: any, log: ClientRecord[]): { id: string; label: string }[] => {
  if (!c.active) return [];
  const out: { id: string; label: string }[] = [];
  const step = ONBOARDING.find(s => !recordValue(log, c.id, s.id, 'setup'));
  if (step) out.push({ id: 'onboard', label: `Onboarding, next step: ${step.label}` });
  const today = dayKey();
  const [y, m, d] = today.split('-').map(Number);
  const target = Number(recordValue(log, c.id, 'target', 'setup')) || 0;
  const delivered = Number(recordValue(log, c.id, 'delivered', today.slice(0, 7))) || 0;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const start = String(c.join_date || '').slice(0, 7) === today.slice(0, 7) ? Number(c.join_date.slice(8, 10)) : 1;
  const promised = Math.round(target * (days - start + 1) / days); // a client who joined mid-month is owed part of the month
  const expected = Math.floor(promised * Math.max(0, d - start) / Math.max(1, days - start));
  if (delivered < expected) out.push({ id: 'behind', label: `${delivered} of ${target} delivered this month, ${expected - delivered} behind` });
  return out;
};

const inputCls = 'bg-[#101728] border border-white/[0.08] rounded-lg px-2.5 py-2 text-sm w-full';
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
  const [clientLog, setClientLog] = useState<ClientRecord[]>([]);
  const [clientLogOk, setClientLogOk] = useState(false);
  const [clientDraft, setClientDraft] = useState<any | null>(null);
  const [addingLead, setAddingLead] = useState(false);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [todosOk, setTodosOk] = useState(false);
  const loadedAt = useRef(0);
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
      const [l, q, c, t, cl, td] = await Promise.all([
        api('/api/data?resource=leads'),
        api(`/api/data?resource=queue&from=${from}&to=${to}`).catch(() => []),
        api('/api/data?resource=clients').catch(() => []),
        api(`/api/data?resource=tasklog&day=${dayKey()}`).catch(() => []),
        api('/api/data?resource=clientlog').catch(() => null),
        api('/api/data?resource=todos').catch(() => null),
      ]);
      setLeads((Array.isArray(l) ? l : []).filter(isAgencyLead));
      setQueue(Array.isArray(q) ? q : []);
      setClients(Array.isArray(c) ? c : []);
      setTodos(Array.isArray(td) ? td : []);
      setTodosOk(Array.isArray(td));
      loadedAt.current = Date.now();
      setClientLog(Array.isArray(cl) ? cl : []);
      setClientLogOk(Array.isArray(cl));
      setDone((Array.isArray(t) ? t : []).map((x: any) => x.task_id));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [api]);
  useEffect(() => { load(); }, [load]);
  // Coming back to an open tab shows the current day, not this morning's copy.
  useEffect(() => {
    const onShow = () => { if (document.visibilityState === 'visible' && loadedAt.current && Date.now() - loadedAt.current > 5 * 60000) load(); };
    document.addEventListener('visibilitychange', onShow);
    return () => document.removeEventListener('visibilitychange', onShow);
  }, [load]);

  // A won lead opens the client form already filled in.
  const startClientFrom = (lead: any) => {
    const name = String(lead.company || lead.name || '').trim();
    const email = realEmail(lead.email) ? lead.email : '';
    const existing = clients.find(c => (email && c.email?.toLowerCase() === email.toLowerCase()) || c.brand_name?.toLowerCase() === name.toLowerCase());
    setOpenLead(null);
    setTab('clients');
    if (existing) return flash(`${existing.brand_name} is already in Clients`);
    setClientDraft({
      brand_name: name, email, phone: lead.phone || '',
      notes: [lead.company && lead.name !== lead.company ? `Contact: ${lead.name}` : '', lead.source ? `Came from: ${lead.source}` : ''].filter(Boolean).join('\n'),
    });
  };

  const addLead = async (form: any) => {
    const ig = form.instagram.trim().replace(/^@/, '');
    const row = {
      id: `lead_${Date.now()}`, name: form.name.trim(), company: form.company.trim() || null, email: form.email.trim() || undefined,
      phone: form.phone.trim() || null, source: form.source, status: stageMeta(form.stage).write,
      next_follow_up: form.followUp || (['contacted', 'call', 'proposal'].includes(form.stage) ? addDays(2) : null),
      notes: [ig && `Instagram: @${ig}`, form.note.trim() && `[${shortDate()} · Nazim] ${form.note.trim()}`].filter(Boolean).join('\n') || null,
    };
    const data = await api('/api/data?resource=leads', { method: 'POST', body: JSON.stringify({ ...row, _action: 'manual' }) });
    const saved = { created_at: new Date().toISOString(), ...data.lead };
    setLeads(ls => [saved, ...ls]);
    setAddingLead(false);
    flash('Lead added');
    if (form.stage === 'won') startClientFrom(saved);
  };

  // Save one client record (payment, delivery count, onboarding tick). null removes it.
  const setRecord = async (clientId: string, key: string, period: string, value: string | null) => {
    try {
      await api('/api/data?resource=clientlog', { method: 'POST', body: JSON.stringify({ client_id: clientId, key, period, value }) });
      setClientLog(log => {
        const rest = log.filter(r => !(r.client_id === clientId && r.key === key && r.period === period));
        return value === null ? rest : [{ client_id: clientId, key, period, value, at: new Date().toISOString() }, ...rest];
      });
      return true;
    } catch (e: any) { flash(`Not saved: ${e.message}`); return false; }
  };

  // ── Lead actions ──
  const updateLead = async (lead: any, changes: { stage?: StageId; note?: string; followUp?: string | null; tag?: string }) => {
    const body: any = {};
    const log: string[] = changes.tag ? [changes.tag] : [];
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
      if (changes.stage === 'won') startClientFrom(updated);
      return true;
    } catch (e: any) { flash(`Not saved: ${e.message}`); return false; }
  };

  // ── Tasks ──
  const saveTodo = async (t: Todo) => {
    try {
      const saved = await api('/api/data?resource=todos', { method: 'POST', body: JSON.stringify(t) });
      setTodos(ts => [saved, ...ts.filter(x => x.id !== saved.id)]);
      return true;
    } catch (e: any) { flash(`Not saved: ${e.message}`); return false; }
  };
  const removeTodo = async (t: Todo) => {
    try {
      await api(`/api/data?resource=todos&id=${t.id}`, { method: 'DELETE' });
      setTodos(ts => ts.filter(x => x.id !== t.id));
      flash('Task deleted');
    } catch (e: any) { flash(`Not deleted: ${e.message}`); }
  };
  // Finishing a repeating task moves it to its next date. Undo puts it back.
  const toggleTodo = (t: Todo) => t.doneOn === dayKey()
    ? saveTodo({ ...t, doneOn: '', due: t.prevDue || t.due, prevDue: '' })
    : saveTodo({ ...t, doneOn: dayKey(), prevDue: t.due, due: t.repeat ? nextDue(t) : t.due });

  // ── Derived data ──
  const today = dayKey();
  const doneToday = todos.filter(t => t.doneOn === today);
  const dueTodos = todos.filter(t => t.doneOn !== today && (t.repeat || !t.doneOn) && t.due <= today).sort(byDue);
  const laterTodos = todos.filter(t => (t.repeat || !t.doneOn) && t.due > today && t.doneOn !== today).sort(byDue);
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
  // If the records failed to load, show no payment as due rather than every payment.
  const unpaid = clientLogOk ? clients.flatMap(c => unpaidMonths(c, clientLog).map(period => ({ client: c, period }))) : [];
  const work = clientLogOk ? clients.flatMap(c => clientWork(c, clientLog).map(w => ({ client: c, ...w }))).filter(w => !done.includes(`hide-${w.client.id}-${w.id}`)) : [];
  const failedPosts = queue.filter(p => ['failed', 'partial'].includes(p.status) && !done.includes(`hide-${p.id}`));
  const sentTag = `[${shortDate()} · Nazim] Sent from HQ`;
  const outreachSent = withStage.filter(l => String(l.notes || '').includes(sentTag)).length;
  const prospects = withStage
    .filter(l => l._stage === 'new' && !isWebsiteLead(l) && (realEmail(l.email) || igHandle(l)))
    .sort((a, b) => outreachRank(a) - outreachRank(b) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const todaysPosts = queue.filter(p => dayKey(new Date(p.scheduled_at)) === today);

  const toggleTask = async (id: string) => {
    const isDone = done.includes(id);
    setDone(d => isDone ? d.filter(x => x !== id) : [...d, id]);
    try { await api('/api/data?resource=tasklog', { method: 'POST', body: JSON.stringify({ day: today, task_id: id, done: !isDone }) }); }
    catch { setDone(d => isDone ? [...d, id] : d.filter(x => x !== id)); flash('Could not save the tick'); }
  };

  const TABS: { id: Tab; label: string; icon: any; badge?: number }[] = [
    { id: 'today', label: 'Today', icon: Sun, badge: waiting.length + followUps.length + dueTodos.length },
    { id: 'pipeline', label: 'Pipeline', icon: Users },
    { id: 'content', label: 'Content', icon: CalendarDays },
    { id: 'clients', label: 'Clients', icon: Briefcase, badge: unpaid.length },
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
                goContent={() => setTab('content')} unpaid={unpaid} setRecord={setRecord} goClients={() => setTab('clients')}
                dueTodos={dueTodos} laterTodos={laterTodos} doneToday={doneToday} todosOk={todosOk} saveTodo={saveTodo} toggleTodo={toggleTodo} removeTodo={removeTodo}
                work={work} failedPosts={failedPosts} prospects={prospects} outreachSent={outreachSent} flash={flash}
                laterFollowUps={withStage.filter(l => !['won', 'lost'].includes(l._stage) && l.next_follow_up && String(l.next_follow_up).slice(0, 10) > today)}
              />
            )}
            {tab === 'pipeline' && <PipelineView leads={withStage} counts={counts} onOpen={setOpenLead} onAdd={() => setAddingLead(true)} />}
            {tab === 'content' && <ContentView queue={queue} api={api} setQueue={setQueue} flash={flash} />}
            {tab === 'clients' && <ClientsView clients={clients} setClients={setClients} api={api} flash={flash} mrr={mrr} log={clientLog} logOk={clientLogOk} setRecord={setRecord} draft={clientDraft} clearDraft={() => setClientDraft(null)} />}
          </>
        )}
      </main>

      {openLead && <LeadDrawer lead={openLead} onClose={() => setOpenLead(null)} onUpdate={updateLead} />}
      {addingLead && <AddLeadForm leads={leads} onClose={() => setAddingLead(false)} onSave={addLead} onOpen={(l: any) => { setAddingLead(false); setOpenLead(l); }} />}
      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 border border-white/10 text-sm px-4 py-2 rounded-xl shadow-2xl z-50">{toast}</div>}
    </div>
  );
};

// ── Today ──────────────────────────────────────────────────────────────
const TodayView: React.FC<any> = ({ waiting, followUps, posts, done, toggleTask, counts, newThisWeek, mrr, onOpen, onUpdate, goContent, unpaid, setRecord, goClients, dueTodos, laterTodos, doneToday, todosOk, saveTodo, toggleTodo, removeTodo, work, failedPosts, prospects, outreachSent, laterFollowUps, flash }) => {
  const wd = istWeekday();
  const firstMonday = wd === 1 && Number(dayKey().slice(8, 10)) <= 7;
  const weekly = [...(ROUTINE_WEEKLY[wd] || []), ...(firstMonday ? [{ id: 'money', label: 'Monthly check: income, ad spend, best post, best lead source' }] : [])];
  const hello = (() => { const h = Number(new Date().toLocaleString('en-US', { timeZone: TZ, hour: 'numeric', hour12: false })); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; })();
  const allTasks = [...ROUTINE_DAILY, ...weekly];
  const routineLeft = allTasks.filter(t => !done.includes(t.id)).length;
  const outreachLeft = Math.min(prospects.length, Math.max(0, OUTREACH_PER_DAY - outreachSent));
  const jobs = [
    { id: 'waiting', label: 'Replies', n: waiting.length },
    { id: 'followups', label: 'Follow-ups', n: followUps.length },
    { id: 'tasks', label: 'Tasks', n: dueTodos.length },
    { id: 'outreach', label: 'Outreach', n: outreachLeft },
    { id: 'clientwork', label: 'Client work', n: unpaid.length + work.length },
    { id: 'posts', label: 'Posts to fix', n: failedPosts.length },
    { id: 'routine', label: 'Routine', n: routineLeft },
  ];
  const left = jobs.reduce((s, j) => s + j.n, 0);
  const week = shiftDay(dayKey(), 7);
  const coming = [
    ...laterTodos.map((t: Todo) => ({ key: t.id, due: t.due, label: t.title, onClick: undefined })),
    ...laterFollowUps.map((l: any) => ({ key: l.id, due: String(l.next_follow_up).slice(0, 10), label: `Follow up: ${l.name}`, onClick: () => onOpen(l) })),
  ].filter(x => x.due <= week).sort((a, b) => a.due.localeCompare(b.due));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">{hello}, Nazim</h1>
        <p className="text-sm text-slate-400">{new Date().toLocaleDateString('en-IN', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' })} · {left ? `${left} things to do today` : 'all done for today'}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {jobs.map(j => (
            <button key={j.id} onClick={() => document.getElementById(`job-${j.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} disabled={!j.n}
              className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border ${j.n ? 'border-white/20 text-white hover:border-white/40' : 'border-white/[0.06] text-slate-500'}`}>
              {j.label} {j.n || '✓'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section id="job-waiting" className={`${card} p-5 space-y-3 scroll-mt-28`}>
            <h2 className="font-bold flex items-center gap-2"><Flame size={16} className="text-rose-400" /> Waiting for you</h2>
            {!waiting.length && <p className="text-sm text-slate-400">Nobody is waiting. New website leads and anyone who replies will show up here.</p>}
            {waiting.map((l: any) => <LeadRow key={l.id} lead={l} onOpen={onOpen} onUpdate={onUpdate} showWait />)}
          </section>

          {!!followUps.length && (
            <section id="job-followups" className={`${card} p-5 space-y-3 scroll-mt-28`}>
              <h2 className="font-bold flex items-center gap-2"><Clock size={16} className="text-amber-400" /> Follow-ups due</h2>
              {followUps.map((l: any) => <LeadRow key={l.id} lead={l} onOpen={onOpen} onUpdate={onUpdate} />)}
            </section>
          )}

          <TasksCard due={dueTodos} later={laterTodos} doneToday={doneToday} ok={todosOk} save={saveTodo} toggle={toggleTodo} remove={removeTodo} />

          <OutreachCard prospects={prospects} sent={outreachSent} onUpdate={onUpdate} onOpen={onOpen} flash={flash} />

          {!!(unpaid.length + work.length) && (
            <section id="job-clientwork" className={`${card} p-5 space-y-3 scroll-mt-28`}>
              <div className="flex items-center justify-between">
                <h2 className="font-bold flex items-center gap-2"><Wallet size={16} className="text-emerald-400" /> Client work and payments</h2>
                <button onClick={goClients} className="text-xs text-sky-400 hover:underline">All clients →</button>
              </div>
              {unpaid.map(({ client: c, period }: any) => (
                <div key={c.id + period} className="border border-white/[0.06] rounded-xl p-3.5 flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[10rem]">
                    <div className="font-semibold text-white">{c.brand_name} · ${fee(c).toLocaleString()}</div>
                    <div className="text-xs text-slate-400">{monthLabel(period)} · due {fmtDay(`${dueDate(c, period)}T12:00:00+05:30`)}</div>
                  </div>
                  <ContactButtons lead={c} />
                  <PaidButton clientId={c.id} period={period} setRecord={setRecord} />
                </div>
              ))}
              {work.map((w: any) => (
                <div key={w.client.id + w.id} className="border border-white/[0.06] rounded-xl p-3.5 flex items-center gap-3">
                  <button onClick={goClients} className="flex-1 text-left">
                    <div className="font-semibold text-white">{w.client.brand_name}</div>
                    <div className="text-xs text-slate-400">{w.label}</div>
                  </button>
                  <button onClick={() => toggleTask(`hide-${w.client.id}-${w.id}`)} className="text-xs text-slate-400 hover:text-white">Hide today</button>
                </div>
              ))}
            </section>
          )}

          {!!failedPosts.length && (
            <section id="job-posts" className={`${card} p-5 space-y-3 scroll-mt-28`}>
              <h2 className="font-bold flex items-center gap-2"><AlertTriangle size={16} className="text-rose-400" /> Posts that did not fully go out</h2>
              {failedPosts.map((p: any) => (
                <div key={p.id} className="space-y-1">
                  <PostRow post={p} />
                  <button onClick={() => toggleTask(`hide-${p.id}`)} className="text-xs text-slate-400 hover:text-white">Hide today</button>
                </div>
              ))}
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
          <section id="job-routine" className={`${card} p-5 space-y-2 scroll-mt-28`}>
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

          <section className={`${card} p-5 space-y-2`}>
            <h2 className="font-bold">Next 7 days</h2>
            {!coming.length && <p className="text-sm text-slate-400">Nothing planned yet.</p>}
            {coming.map(x => (
              <button key={x.key} onClick={x.onClick} disabled={!x.onClick} className="w-full text-left flex gap-3 text-sm py-1">
                <span className="text-slate-500 text-xs w-20 shrink-0 pt-0.5">{dayLabel(x.due)}</span><span className="text-slate-200">{x.label}</span>
              </button>
            ))}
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

// ── Tasks and reminders ────────────────────────────────────────────────
const TodoForm: React.FC<{ initial?: Todo; onSave: (t: Todo) => Promise<boolean>; onCancel: () => void }> = ({ initial, onSave, onCancel }) => {
  const [f, setF] = useState<Todo>(initial || { id: '', title: '', due: dayKey(), time: '', repeat: '', area: AREAS[0], note: '', link: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: keyof Todo) => (e: any) => setF({ ...f, [k]: e.target.value });
  const save = async () => {
    if (!f.title.trim()) return setErr('Write what needs doing');
    if (!f.due) return setErr('Pick a date');
    const raw = (f.link || '').trim();
    setBusy(true); setErr('');
    const ok = await onSave({
      ...f, id: f.id || `t${Date.now()}`, link: raw && !/^https?:\/\//i.test(raw) ? `https://${raw}` : raw,
      day: f.repeat === 'monthly' ? (initial?.due === f.due && initial?.day ? initial.day : Number(f.due.slice(8, 10))) : undefined,
      doneOn: '', prevDue: '',
    });
    if (ok) onCancel(); else setBusy(false);
  };
  const lbl = 'text-xs text-slate-400 space-y-1';
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="border border-white/[0.1] rounded-xl p-3.5 space-y-3">
      <input autoFocus className={inputCls} maxLength={200} placeholder="What needs doing?" value={f.title} onChange={set('title')} />
      <div className="grid grid-cols-2 gap-3">
        <label className={lbl}>Date<input type="date" className={inputCls} value={f.due} onChange={set('due')} /></label>
        <label className={lbl}>Time (optional)<input type="time" className={inputCls} value={f.time || ''} onChange={set('time')} /></label>
        <label className={lbl}>Repeat<select className={inputCls} value={f.repeat || ''} onChange={set('repeat')}>{Object.entries(REPEATS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        <label className={lbl}>For<select className={inputCls} value={f.area || ''} onChange={set('area')}>{AREAS.map(a => <option key={a}>{a}</option>)}</select></label>
        <input className={`${inputCls} col-span-2`} maxLength={300} placeholder="Link to open (optional)" value={f.link || ''} onChange={set('link')} />
        <textarea className={`${inputCls} col-span-2`} maxLength={400} rows={2} placeholder="Notes (optional)" value={f.note || ''} onChange={set('note')} />
      </div>
      {err && <div className="text-xs text-rose-300">{err}</div>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="text-sm px-3 py-2 text-slate-400">Cancel</button>
        <button disabled={busy} className="bg-emerald-500 disabled:opacity-50 text-black text-sm font-bold px-3.5 py-2 rounded-xl">{busy ? 'Saving…' : 'Save task'}</button>
      </div>
    </form>
  );
};

const TasksCard: React.FC<{ due: Todo[]; later: Todo[]; doneToday: Todo[]; ok: boolean; save: any; toggle: (t: Todo) => Promise<boolean>; remove: any }> = ({ due, later, doneToday, ok, save, toggle, remove }) => {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [showLater, setShowLater] = useState(false);
  const [busy, setBusy] = useState(false);
  const tick = async (t: Todo) => { setBusy(true); await toggle(t); setBusy(false); };
  const row = (t: Todo, isDone = false) => editing === t.id && !isDone
    ? <TodoForm key={t.id} initial={t} onSave={save} onCancel={() => setEditing(null)} />
    : (
      <div key={t.id} className="flex items-start gap-2.5 border border-white/[0.06] rounded-xl p-3">
        <button disabled={busy} onClick={() => tick(t)} aria-label={`${isDone ? 'Undo' : 'Done'}: ${t.title}`} className="shrink-0 mt-0.5">
          {isDone ? <CheckCircle2 size={18} className="text-emerald-400" /> : <Circle size={18} className="text-slate-500 hover:text-emerald-400" />}
        </button>
        <div className="flex-1 min-w-0">
          <div className={`text-sm font-semibold break-words ${isDone ? 'line-through text-slate-500' : 'text-white'}`}>{t.title}</div>
          {!isDone && <div className="text-xs text-slate-400">
            <span className={t.due < dayKey() ? 'text-rose-300' : ''}>{t.due < dayKey() ? `Late, was due ${dayLabel(t.due)}` : dayLabel(t.due)}{t.time ? ` · ${t.time}` : ''}</span>
            {t.area ? ` · ${t.area}` : ''}{t.repeat ? ` · ${REPEATS[t.repeat]}` : ''}
          </div>}
          {!isDone && t.note && <p className="text-xs text-slate-400 mt-1 whitespace-pre-wrap break-words">{t.note}</p>}
        </div>
        {!isDone && <div className="flex gap-1 shrink-0">
          {t.link && <a href={t.link} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1]"><ExternalLink size={12} /> Open</a>}
          <button onClick={() => setEditing(t.id)} aria-label={`Edit: ${t.title}`} className="p-1.5 text-slate-400 hover:text-white"><Pencil size={13} /></button>
          <button onClick={() => remove(t)} aria-label={`Delete: ${t.title}`} className="p-1.5 text-slate-400 hover:text-rose-300"><Trash2 size={13} /></button>
        </div>}
      </div>
    );
  return (
    <section id="job-tasks" className={`${card} p-5 space-y-3 scroll-mt-28`}>
      <div className="flex items-center justify-between">
        <h2 className="font-bold flex items-center gap-2"><ListTodo size={16} className="text-violet-400" /> Tasks and reminders</h2>
        {!adding && ok && <button onClick={() => setAdding(true)} className="flex items-center gap-1 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black px-3 py-1.5 rounded-lg"><Plus size={13} /> Add task</button>}
      </div>
      {!ok && <p className="text-sm text-amber-200">Your tasks did not load. Press refresh at the top.</p>}
      {adding && <TodoForm onSave={save} onCancel={() => setAdding(false)} />}
      {ok && !due.length && !adding && <p className="text-sm text-slate-400">No tasks due. Add anything you need to remember, with a date, and it shows up here that day.</p>}
      {due.map(t => row(t))}
      {doneToday.map(t => row(t, true))}
      {!!later.length && <button onClick={() => setShowLater(v => !v)} className="text-xs text-sky-400">{showLater ? 'Hide' : 'Show'} {later.length} later</button>}
      {showLater && later.map(t => row(t))}
    </section>
  );
};

// ── Outreach ───────────────────────────────────────────────────────────
const OutreachCard: React.FC<{ prospects: any[]; sent: number; onUpdate: any; onOpen: any; flash: any }> = ({ prospects, sent, onUpdate, onOpen, flash }) => {
  const [skipped, setSkipped] = useState<string[]>([]);
  const [extra, setExtra] = useState(0);
  const left = Math.max(0, OUTREACH_PER_DAY + extra - sent);
  const lead = left ? prospects.find(l => !skipped.includes(l.id)) : null;
  return (
    <section id="job-outreach" className={`${card} p-5 space-y-3 scroll-mt-28`}>
      <div className="flex items-center justify-between">
        <h2 className="font-bold flex items-center gap-2"><Send size={16} className="text-orange-400" /> Outreach</h2>
        <span className="text-xs text-slate-400">{sent} of {OUTREACH_PER_DAY + extra} sent today</span>
      </div>
      {lead ? <OutreachItem key={lead.id} lead={lead} version={(sent + skipped.length) % 2 ? 'B' : 'A'} onUpdate={onUpdate} onOpen={onOpen} flash={flash} onSkip={() => setSkipped(s => [...s, lead.id])} />
        : left ? <p className="text-sm text-slate-400">No more new prospects to message.</p>
        : <div className="flex items-center justify-between gap-2"><p className="text-sm text-emerald-400">Today's outreach is done.</p><button onClick={() => setExtra(n => n + 5)} className="text-xs text-sky-400">Do 5 more</button></div>}
    </section>
  );
};

const OutreachItem: React.FC<{ lead: any; version: 'A' | 'B'; onUpdate: any; onOpen: any; flash: any; onSkip: () => void }> = ({ lead, version, onUpdate, onOpen, flash, onSkip }) => {
  const [v, setV] = useState<'A' | 'B'>(version);
  const [text, setText] = useState(() => OPENERS[version](lead));
  const [busy, setBusy] = useState(false);
  const ig = igHandle(lead);
  const unfinished = /\[[^\]]*\]/.test(text) || !text.trim();
  const pick = (x: 'A' | 'B') => { setV(x); setText(OPENERS[x](lead)); };
  const copy = async () => { try { await navigator.clipboard.writeText(text); flash('Message copied'); } catch { flash('Could not copy. Select the text and copy it.'); } };
  const markSent = async (channel: string) => {
    setBusy(true);
    const ok = await onUpdate(lead, { stage: 'contacted', followUp: addDays(OUTREACH_FOLLOW_UP_DAYS), note: `First ${channel} sent. Opener Version: ${v}.`, tag: 'Sent from HQ' });
    if (!ok) setBusy(false);
  };
  const btn = 'flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 disabled:opacity-40';
  const gap = leadField(lead, 'Verified Gap');
  return (
    <div className="border border-white/[0.06] rounded-xl p-3.5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <button onClick={() => onOpen(lead)} className="text-left"><div className="font-semibold text-white hover:underline">{lead.name}</div><div className="text-xs text-slate-400">{leadSubtitle(lead)}</div></button>
        <button onClick={onSkip} className="text-xs text-slate-400 hover:text-white">Skip for now</button>
      </div>
      {gap && <p className="text-xs text-slate-400"><b className="text-slate-300">For your eyes only:</b> {firstLine(gap, 260)}</p>}
      <div className="flex gap-1.5">
        {(['A', 'B'] as const).map(x => <button key={x} onClick={() => pick(x)} className={`text-xs px-2.5 py-1 rounded-lg border ${v === x ? 'border-orange-400 text-orange-300' : 'border-white/[0.1] text-slate-400'}`}>{x === 'A' ? 'A: compliment + question' : 'B: 3 Reel ideas'}</button>)}
      </div>
      <textarea aria-label="Message" className={inputCls} rows={4} value={text} onChange={e => setText(e.target.value)} />
      {unfinished && <p className="text-xs text-amber-300">Replace the part in [brackets] with something real from their page, then copy.</p>}
      <div className="flex flex-wrap gap-1.5">
        {ig && <a className={btn} href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer"><Instagram size={13} /> Open @{ig}</a>}
        <button className={btn} disabled={unfinished} onClick={copy}><Copy size={13} /> Copy message</button>
        {realEmail(lead.email) && !unfinished && <a className={btn} href={`mailto:${lead.email}?subject=${encodeURIComponent(`Quick question for ${lead.name}`)}&body=${encodeURIComponent(text)}`}><Mail size={13} /> Write email</a>}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {ig && <button disabled={busy || unfinished} onClick={() => markSent('DM (Instagram)')} className="bg-emerald-500 disabled:opacity-40 text-black text-xs font-bold px-3 py-1.5 rounded-lg">I sent the DM</button>}
        {realEmail(lead.email) && <button disabled={busy || unfinished} onClick={() => markSent('email')} className="bg-emerald-500 disabled:opacity-40 text-black text-xs font-bold px-3 py-1.5 rounded-lg">I sent the email</button>}
        <button disabled={busy} onClick={() => onUpdate(lead, { stage: 'lost', followUp: null })} className="text-xs px-2.5 py-1.5 text-slate-400 hover:text-white">Not a fit</button>
      </div>
    </div>
  );
};

const PaidButton: React.FC<{ clientId: string; period: string; setRecord: any }> = ({ clientId, period, setRecord }) => {
  const [busy, setBusy] = useState(false);
  return (
    <button disabled={busy} onClick={async () => { setBusy(true); await setRecord(clientId, 'paid', period, '1'); setBusy(false); }}
      className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap">Mark paid</button>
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

const AddLeadForm: React.FC<{ leads: any[]; onClose: () => void; onSave: (f: any) => Promise<void>; onOpen: any }> = ({ leads, onClose, onSave, onOpen }) => {
  const [form, setForm] = useState<any>({ name: '', company: '', email: '', phone: '', instagram: '', source: 'WhatsApp', stage: 'replied', followUp: '', note: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });
  const same = (a?: string, b?: string) => !!a?.trim() && !!b?.trim() && a.trim().toLowerCase() === b.trim().toLowerCase();
  const ig = form.instagram.trim().replace(/^@/, '');
  const match = leads.find(l => same(l.email, form.email) || (waDigits(form.phone).length >= 10 && waDigits(l.phone) === waDigits(form.phone)) || same(igHandle(l), ig))
    || leads.find(l => same(l.name, form.name));
  const save = async () => {
    if (!form.name.trim()) return setErr('Add a name');
    setBusy(true); setErr('');
    try { await onSave(form); } catch (e: any) { setErr(e.message); setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/60 p-4 overflow-y-auto" onClick={onClose}>
      <div className="w-full max-w-lg bg-[#0b0f19] border border-white/[0.1] rounded-2xl p-5 space-y-3" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="text-lg font-black">Add a lead</h2><button onClick={onClose} aria-label="Close" className="p-1.5 text-slate-400 hover:text-white"><X size={18} /></button></div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input autoFocus className={inputCls} placeholder="Name" value={form.name} onChange={set('name')} />
          <input className={inputCls} placeholder="Business (optional)" value={form.company} onChange={set('company')} />
          <input className={inputCls} placeholder="Phone / WhatsApp with country code" value={form.phone} onChange={set('phone')} />
          <input className={inputCls} placeholder="Instagram handle" value={form.instagram} onChange={set('instagram')} />
          <input className={inputCls} placeholder="Email" value={form.email} onChange={set('email')} />
          <label className="text-xs text-slate-400 space-y-1">Came from
            <select className={inputCls} value={form.source} onChange={set('source')}>{LEAD_SOURCES.map(s => <option key={s}>{s}</option>)}</select></label>
          <label className="text-xs text-slate-400 space-y-1">Stage
            <select className={inputCls} value={form.stage} onChange={set('stage')}>{STAGES.filter(s => s.id !== 'new' && s.id !== 'lost').map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
          <label className="text-xs text-slate-400 space-y-1">Follow up on (optional)
            <input type="date" className={inputCls} value={form.followUp} onChange={set('followUp')} /></label>
          <textarea className={`${inputCls} sm:col-span-2`} rows={2} placeholder="What do they need?" value={form.note} onChange={set('note')} />
        </div>
        {match && <div className="text-xs bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-xl p-3 flex items-center justify-between gap-2">
          <span>{match.name} is already in the pipeline. Is this the same person?</span><button onClick={() => onOpen(match)} className="font-bold underline shrink-0">Open them</button></div>}
        {err && <div className="text-xs text-rose-300">{err}</div>}
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="text-sm px-3 py-2 text-slate-400">Cancel</button>
          <button disabled={busy} onClick={save} className="bg-emerald-500 disabled:opacity-50 text-black text-sm font-bold px-3.5 py-2 rounded-xl">{busy ? 'Saving…' : 'Save lead'}</button>
        </div>
      </div>
    </div>
  );
};

// ── Pipeline ───────────────────────────────────────────────────────────
const PipelineView: React.FC<{ leads: any[]; counts: Record<StageId, number>; onOpen: any; onAdd: () => void }> = ({ leads, counts, onOpen, onAdd }) => {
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
      <div className="flex flex-wrap gap-2">
      <div className="relative flex-1 max-w-md">
        <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, email, niche, notes…" className="w-full bg-[#101728] border border-white/[0.08] rounded-xl pl-9 pr-3 py-2 text-sm" />
      </div>
      <button onClick={onAdd} className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-bold px-3.5 py-2 rounded-xl"><Plus size={15} /> Add lead</button>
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
const ClientForm: React.FC<{ initial: any; title: string; onCancel: () => void; onSave: (f: any) => Promise<void> }> = ({ initial, title, onCancel, onSave }) => {
  const [form, setForm] = useState<any>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: string, clean = (v: string) => v) => (e: any) => setForm({ ...form, [k]: clean(e.target.value) });
  const save = async () => {
    if (!form.brand_name.trim()) return setErr('Add the client name');
    setBusy(true); setErr('');
    try { await onSave(form); } catch (e: any) { setErr(e.message); setBusy(false); }
  };
  const lbl = 'text-xs text-slate-400 space-y-1';
  return (
    <div className={`${card} p-5 space-y-3`}>
      <h2 className="font-bold">{title}</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className={lbl}>Client / business name<input className={inputCls} value={form.brand_name} onChange={set('brand_name')} /></label>
        <label className={lbl}>Service<input className={inputCls} placeholder="e.g. 12 Reels + Meta ads" value={form.plan_name} onChange={set('plan_name')} /></label>
        <label className={lbl}>Monthly fee in USD<input className={inputCls} placeholder="e.g. 800" inputMode="decimal" value={form.plan} onChange={set('plan', v => v.replace(/[^0-9.]/g, ''))} /></label>
        <label className={lbl}>Reels / posts promised per month<input className={inputCls} placeholder="e.g. 12" inputMode="numeric" value={form.target} onChange={set('target', v => v.replace(/\D/g, '').slice(0, 4))} /></label>
        <label className={lbl}>Start date (payment is due on this day each month)<input className={inputCls} type="date" value={form.join_date} onChange={set('join_date')} /></label>
        <label className={lbl}>Email<input className={inputCls} value={form.email} onChange={set('email')} /></label>
        <label className={lbl}>Phone / WhatsApp<input className={inputCls} value={form.phone} onChange={set('phone')} /></label>
        <label className={`${lbl} sm:col-span-2`}>Notes<textarea className={inputCls} rows={2} value={form.notes} onChange={set('notes')} /></label>
      </div>
      {err && <div className="text-xs text-rose-300">{err}</div>}
      <div className="flex gap-2 justify-end">
        <button onClick={onCancel} className="text-sm px-3 py-2 text-slate-400">Cancel</button>
        <button disabled={busy} onClick={save} className="bg-emerald-500 disabled:opacity-50 text-black text-sm font-bold px-3.5 py-2 rounded-xl">{busy ? 'Saving…' : 'Save client'}</button>
      </div>
    </div>
  );
};

const ClientCard: React.FC<{ c: any; log: ClientRecord[]; logOk: boolean; setRecord: any; onEdit: () => void; onActive: () => void }> = ({ c, log, logOk, setRecord, onEdit, onActive }) => {
  const [busy, setBusy] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const month = dayKey().slice(0, 7);
  const target = Number(recordValue(log, c.id, 'target', 'setup')) || 0;
  const delivered = Number(recordValue(log, c.id, 'delivered', month)) || 0;
  const steps = ONBOARDING.filter(s => recordValue(log, c.id, s.id, 'setup')).length;
  const unpaid = unpaidMonths(c, log);
  const paidNow = !!recordValue(log, c.id, 'paid', month);
  const write = async (key: string, period: string, value: string | null) => { setBusy(true); await setRecord(c.id, key, period, value); setBusy(false); };
  const small = 'text-xs px-2.5 py-1.5 rounded-lg border border-white/[0.1] text-slate-300 hover:border-white/30';
  const box = 'bg-white/[0.03] rounded-xl p-3 space-y-2';
  return (
    <div className={`${card} p-5 space-y-3 ${c.active ? '' : 'opacity-60'}`}>
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex-1 min-w-[12rem]">
          <div className="font-bold">{c.brand_name}{!c.active && <span className="text-xs font-normal text-slate-400"> · ended</span>}</div>
          <div className="text-xs text-slate-400">{c.plan_name || 'No service set'} · since {c.join_date || '—'} · {fee(c) ? `$${fee(c).toLocaleString()}/mo` : 'no fee set'}</div>
        </div>
        <ContactButtons lead={c} />
        <button onClick={onEdit} className={`${small} flex items-center gap-1`}><Pencil size={12} /> Edit</button>
        <button onClick={onActive} className={small}>{c.active ? 'Mark ended' : 'Reactivate'}</button>
      </div>
      {c.active && logOk && (
        <div className="grid sm:grid-cols-3 gap-3 items-start">
          <div className={box}>
            <div className="text-xs font-bold text-slate-400">Payment</div>
            {!fee(c) && <div className="text-sm text-slate-400">Set a fee to track payments.</div>}
            {unpaid.map(p => (
              <div key={p} className="flex items-center justify-between gap-2 text-sm"><span className="text-amber-300">{monthLabel(p)} due</span><PaidButton clientId={c.id} period={p} setRecord={setRecord} /></div>
            ))}
            {!!fee(c) && paidNow && <div className="flex items-center justify-between gap-2 text-sm"><span className="text-emerald-400">{monthLabel(month)} paid</span><button disabled={busy} onClick={() => write('paid', month, null)} className="text-xs text-slate-400 hover:underline">Undo</button></div>}
            {!!fee(c) && !paidNow && !unpaid.includes(month) && <div className="flex items-center justify-between gap-2 text-sm"><span className="text-slate-300">Next due {fmtDay(`${dueDate(c, String(c.join_date || '').slice(0, 7) > month ? String(c.join_date).slice(0, 7) : month)}T12:00:00+05:30`)}</span>{String(c.join_date || '').slice(0, 7) <= month && <PaidButton clientId={c.id} period={month} setRecord={setRecord} />}</div>}
          </div>
          <div className={box}>
            <div className="text-xs font-bold text-slate-400">Delivered in {monthLabel(month)}</div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm"><b className="text-lg">{delivered}</b>{target ? ` of ${target} done` : ' done (no target set)'}</span>
              <span className="flex gap-1.5">
                <button aria-label="One less delivered" disabled={busy || !delivered} onClick={() => write('delivered', month, String(delivered - 1))} className={`${small} disabled:opacity-40`}><Minus size={13} /></button>
                <button aria-label="One more delivered" disabled={busy} onClick={() => write('delivered', month, String(delivered + 1))} className={`${small} disabled:opacity-40`}><Plus size={13} /></button>
              </span>
            </div>
            {!!target && <div className="h-2 bg-slate-900 rounded-full overflow-hidden"><div className="h-full bg-sky-400" style={{ width: `${Math.min(100, (delivered / target) * 100)}%` }} /></div>}
          </div>
          <div className={box}>
            <button onClick={() => setShowSteps(v => !v)} aria-expanded={showSteps} className="w-full flex items-center justify-between text-xs font-bold text-slate-400">Onboarding <ChevronDown size={13} className={showSteps ? 'rotate-180' : ''} /></button>
            <div className={`text-sm ${steps === ONBOARDING.length ? 'text-emerald-400' : ''}`}>{steps} of {ONBOARDING.length} steps done</div>
            {showSteps && ONBOARDING.map(s => {
              const on = !!recordValue(log, c.id, s.id, 'setup');
              return (
                <button key={s.id} disabled={busy} onClick={() => write(s.id, 'setup', on ? null : '1')} className="w-full flex items-start gap-2 text-left text-xs py-1">
                  {on ? <CheckCircle2 size={15} className="text-emerald-400 shrink-0" /> : <Circle size={15} className="text-slate-500 shrink-0" />}
                  <span className={on ? 'text-slate-500 line-through' : 'text-slate-200'}>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      {c.notes && <p className="text-xs text-slate-400 whitespace-pre-wrap">{c.notes}</p>}
    </div>
  );
};

const ClientsView: React.FC<{ clients: any[]; setClients: any; api: any; flash: any; mrr: number; log: ClientRecord[]; logOk: boolean; setRecord: any; draft: any; clearDraft: () => void }> = ({ clients, setClients, api, flash, mrr, log, logOk, setRecord, draft, clearDraft }) => {
  const empty = { brand_name: '', plan_name: '', plan: '', target: '', join_date: dayKey(), email: '', phone: '', notes: '' };
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const closeNew = () => { setAdding(false); clearDraft(); };
  const saveTarget = async (id: string, target: string) => {
    const before = recordValue(log, id, 'target', 'setup') || '';
    return target === before || setRecord(id, 'target', 'setup', target || null);
  };
  const create = async ({ target, ...form }: any) => {
    const row = await api('/api/data?resource=clients', { method: 'POST', body: JSON.stringify({ ...form, payment_status: 'active' }) });
    setClients((c: any[]) => [row, ...c]);
    closeNew();
    if (await saveTarget(row.id, target)) flash('Client added');
  };
  const update = async (c: any, { target, ...form }: any) => {
    const row = await api(`/api/data?resource=clients&id=${c.id}`, { method: 'PATCH', body: JSON.stringify(form) });
    setClients((cs: any[]) => cs.map(x => x.id === c.id ? { ...x, ...row } : x));
    setEditing(null);
    if (await saveTarget(c.id, target)) flash('Client saved');
  };
  const setActive = async (c: any, active: boolean) => {
    try {
      await api(`/api/data?resource=clients&id=${c.id}`, { method: 'PATCH', body: JSON.stringify({ active }) });
      setClients((cs: any[]) => cs.map(x => x.id === c.id ? { ...x, active } : x));
    } catch (e: any) { flash(e.message); }
  };
  const formOf = (c: any) => ({
    brand_name: c.brand_name || '', plan_name: c.plan_name || '', plan: c.plan || '', target: recordValue(log, c.id, 'target', 'setup') || '',
    join_date: c.join_date || '', email: realEmail(c.email) ? c.email : '', phone: c.phone || '', notes: c.notes || '',
  });
  return (
    <div className="space-y-4">
      <div className={`${card} p-5 space-y-3`}>
        <IncomeBar mrr={mrr} />
        <p className="text-xs text-slate-500">{clients.filter(c => c.active).length} active clients. Target: 4–6 clients at about $600–1,000 a month.</p>
      </div>
      {!logOk && <div className={`${card} p-4 text-sm text-amber-200`}>Payments and delivery counts did not load. Press refresh before changing anything.</div>}
      {adding || draft
        ? <ClientForm key={draft ? 'won' : 'new'} title={draft ? `Won! Set up ${draft.brand_name} as a client` : 'Add a client'} initial={{ ...empty, ...draft }} onCancel={closeNew} onSave={create} />
        : <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-black text-sm font-bold px-3.5 py-2 rounded-xl"><Plus size={15} /> Add client</button>}
      {!clients.length && <div className={`${card} p-4 text-sm text-slate-400`}>No clients yet. When you mark a lead Won, the client form opens here already filled in.</div>}
      {[...clients].sort((a, b) => Number(b.active) - Number(a.active)).map(c => editing === c.id
        ? <ClientForm key={c.id} title={`Edit ${c.brand_name}`} initial={formOf(c)} onCancel={() => setEditing(null)} onSave={f => update(c, f)} />
        : <ClientCard key={c.id} c={c} log={log} logOk={logOk} setRecord={setRecord} onEdit={() => setEditing(c.id)} onActive={() => setActive(c, !c.active)} />)}
    </div>
  );
};

export default HQWorkspace;
