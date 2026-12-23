import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LogOut, RefreshCw } from 'lucide-react';
import SEO from '../../components/SEO';
import { getApiUrl } from '../../services/api';
import * as L from './hq/lib';
import type { ClientRecord, Me, Person, Todo } from './hq/lib';
import { muted, quiet, second, warn } from './hq/ui';
import { Today, outcomesFor, type Item, type Outcome } from './hq/Today';
import { AddLead, LeadPage, SalesList, type LeadChange } from './hq/Sales';
import { Marketing } from './hq/Marketing';
import { Clients } from './hq/Clients';
import { Team } from './hq/Team';
import { FitNinja } from './FitNinja';

export type { Me } from './hq/lib';

// HQ: one place for the day's work. Everyone sees Today plus the parts ticked for them in Team.
// The server enforces that; this file only decides what to draw.
type Tab = 'today' | 'sales' | 'marketing' | 'clients' | 'team' | 'fit';
type Saved = { text: string; undo?: () => void } | null;
type Tick = { task_id: string; day_key: string };

export const HQWorkspace: React.FC<{ adminKey: string; me: Me; onLogout: () => void }> = ({ adminKey, me: real, onLogout }) => {
  const [seeAs, setSeeAs] = useState<Person | null>(null);
  const [people, setPeople] = useState(real.people);
  const me: Me = seeAs ? { ...seeAs, owner: false, people } : { ...real, people };
  const can = (p: L.Part) => me.owner || me.parts.includes(p);

  const [tab, setTab] = useState<Tab>('today');
  const [leadId, setLeadId] = useState('');
  const [addingLead, setAddingLead] = useState(false);
  const [allLeads, setLeads] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [allClients, setClients] = useState<any[]>([]);
  const [clientLog, setClientLog] = useState<ClientRecord[]>([]);
  const [draft, setDraft] = useState<any>(null);
  const [allTodos, setTodos] = useState<Todo[]>([]);
  const [allTicks, setTicks] = useState<Tick[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<Saved>(null);
  const [toast, setToast] = useState('');
  const loadedAt = useRef(0);
  const toastTimer = useRef(0);

  const flash = useCallback((m: string) => { setToast(m); window.clearTimeout(toastTimer.current); toastTimer.current = window.setTimeout(() => setToast(''), 4000); }, []);
  const api = useCallback(async (path: string, init: RequestInit = {}) => {
    const r = await fetch(getApiUrl(path), { ...init, headers: { Authorization: `Bearer ${adminKey}`, 'x-admin-key': adminKey, 'Content-Type': 'application/json' } });
    if (r.status === 401) { onLogout(); throw new Error('Please sign in again'); }
    const data = await r.json().catch(() => null);
    if (!r.ok) throw new Error(data?.error || 'Something went wrong. Try again.');
    return data;
  }, [adminKey, onLogout]);
  const data = (resource: string, more = '') => `/api/data?resource=${resource}${more}`;
  const peeking = !!seeAs;
  const write = async (path: string, method: string, body?: any) => {
    if (peeking) throw new Error('This is only a look at their view');
    return api(path, { method, body: body === undefined ? undefined : JSON.stringify(body) });
  };

  const load = useCallback(async () => {
    setLoading(true);
    const today = L.dayKey(), monday = L.weekStart();
    const from = [monday, L.addDays(-2)].sort()[0];
    const has = (p: L.Part) => real.owner || real.parts.includes(p);
    const bad: string[] = [];
    const get = async (name: string, path: string, set: (rows: any[]) => void) => {
      try { const rows = await api(path); if (!Array.isArray(rows)) throw new Error(); set(rows); } catch { bad.push(name); }
    };
    await Promise.all([
      has('sales') && get('leads', data('leads'), rows => setLeads(rows.filter(L.isAgencyLead))),
      has('marketing') && get('queue', data('queue', `&from=${new Date(`${from}T00:00:00+05:30`).toISOString()}&to=${new Date(`${L.addDays(14)}T00:00:00+05:30`).toISOString()}`), setQueue),
      has('clients') && get('clients', data('clients'), setClients),
      has('clients') && get('clientlog', data('clientlog'), setClientLog),
      get('todos', data('todos'), setTodos),
      get('ticks', data('tasklog', `&from=${monday}&day=${today}`), setTicks),
    ]);
    setFailed(bad); setLoading(false); setReady(true);
    loadedAt.current = Date.now();
  }, [api, real]);
  useEffect(() => { load(); }, [load]);
  // Coming back to an open tab shows the current day, not this morning's copy.
  useEffect(() => {
    const onShow = () => { if (document.visibilityState === 'visible' && loadedAt.current && Date.now() - loadedAt.current > 5 * 60000) load(); };
    document.addEventListener('visibilitychange', onShow);
    return () => document.removeEventListener('visibilitychange', onShow);
  }, [load]);
  useEffect(() => { window.scrollTo(0, 0); }, [tab, leadId, addingLead, seeAs]);

  // ── What this person may see (also used for "See HQ as them") ──
  const today = L.dayKey();
  const money = can('money');
  const leads = can('sales') ? allLeads : [];
  const posts = can('marketing') ? queue : [];
  const clients = useMemo(() => !can('clients') ? [] : money ? allClients : allClients.map(c => ({ ...c, plan: '' })), [allClients, money, seeAs]); // eslint-disable-line react-hooks/exhaustive-deps
  const todos = me.owner ? allTodos : allTodos.filter(t => t.who === me.id || t.by === me.id);
  const ticks = peeking ? [] : allTicks.filter(t => t.day_key === today).map(t => t.task_id);
  const ok = (name: string) => !failed.includes(name);
  const income = clients.filter(c => c.active).reduce((s, c) => s + L.fee(c), 0);

  // ── Saving ──
  const setTick = async (id: string, on: boolean) => {
    if (peeking) return flash('This is only a look at their view');
    const before = allTicks;
    setTicks(ts => [...ts.filter(t => !(t.task_id === id && t.day_key === today)), ...(on ? [{ task_id: id, day_key: today }] : [])]);
    try { await write(data('tasklog'), 'POST', { day: today, task_id: id, done: on }); }
    catch (e: any) { setTicks(before); flash(`Not saved: ${e.message}`); }
  };
  const toggleTick = (id: string) => setTick(id, !ticks.includes(id));

  const startClientFrom = (lead: any) => {
    if (!can('clients')) return flash('Saved as won. Nazim sets them up as a client.');
    const name = String(lead.company || lead.name || '').trim(), email = L.realEmail(lead.email) ? lead.email : '';
    const existing = allClients.find(c => (email && c.email?.toLowerCase() === email.toLowerCase()) || c.brand_name?.toLowerCase() === name.toLowerCase());
    setLeadId(''); setAddingLead(false); setTab('clients');
    if (existing) return flash(`${existing.brand_name} is already in Clients`);
    setDraft({ brand_name: name, email, phone: lead.phone || '', notes: [lead.company && lead.name !== lead.company ? `Contact: ${lead.name}` : '', lead.source ? `Came from: ${lead.source}` : ''].filter(Boolean).join('\n') });
  };

  const updateLead = async (lead: any, c: LeadChange): Promise<any | null> => {
    const body: any = { ...c.fields };
    const log: string[] = [];
    if (c.stage) { body.status = L.stageMeta(c.stage).write; log.push(`Stage → ${L.stageMeta(c.stage).label}`); }
    if (c.status !== undefined) body.status = c.status;
    if (c.followUp !== undefined) { body.next_follow_up = c.followUp; if (c.followUp) log.push(`Follow up ${[L.followDay({ next_follow_up: c.followUp }), L.followTime({ next_follow_up: c.followUp })].filter(Boolean).join(' ')}`); }
    if (c.note?.trim()) log.push(c.note.trim());
    if (c.handledBy !== undefined) body.handled_by = c.handledBy;
    if (log.length) body.append_note = log.join(' · '); // the server adds the date and name, at the end of the notes
    try {
      const r = await write(data('leads', `&id=${encodeURIComponent(lead.id)}`), 'PATCH', body);
      const { append_note, ...changed } = body;
      const next = { ...lead, ...changed, ...(r.updated && typeof r.updated === 'object' ? r.updated : {}), handled_by: c.handledBy !== undefined ? c.handledBy : lead.handled_by };
      setLeads(ls => ls.map(x => x.id === lead.id ? next : x));
      if (c.stage === 'won') startClientFrom(next); else if (tab !== 'today' || leadId) flash('Saved');
      return next;
    } catch (e: any) { flash(`Not saved: ${e.message}`); return null; }
  };

  const addLead = async (f: any) => {
    const ig = f.instagram.trim().replace(/^@/, '').replace(/^.*instagram\.com\//i, '').replace(/[/?].*$/, '');
    const first = me.name;
    const row = {
      id: `lead_${Date.now()}`, name: f.name.trim(), company: f.company.trim() || null, email: f.email.trim() || undefined, phone: f.phone.trim() || null, website: f.website.trim() || null,
      source: f.source, status: L.stageMeta(f.stage).write, message: f.research.trim() || null,
      next_follow_up: L.callAt(f.followUp, f.stage === 'call' ? f.time : '') || (['contacted', 'call'].includes(f.stage) ? L.addDays(2) : null),
      notes: [ig && `Instagram: @${ig}`, f.said.trim() && `[${L.shortDate()} · ${first}] They said: ${f.said.trim()}`].filter(Boolean).join('\n') || null,
    };
    const r = await write(data('leads'), 'POST', { ...row, _action: 'manual' });
    const lead = { created_at: new Date().toISOString(), handled_by: null, ...r.lead };
    setLeads(ls => [lead, ...ls]);
    setAddingLead(false);
    if (f.stage === 'won') startClientFrom(lead); else { setLeadId(lead.id); flash('Lead added'); }
  };

  const saveTodo = async (t: Todo) => {
    try {
      const s = await write(data('todos'), 'POST', t);
      setTodos(ts => [s, ...ts.filter(x => x.id !== s.id)]);
      return true;
    } catch (e: any) { flash(`Not saved: ${e.message}`); return false; }
  };
  const removeTodo = async (t: Todo) => {
    try { await write(data('todos', `&id=${t.id}`), 'DELETE'); setTodos(ts => ts.filter(x => x.id !== t.id)); }
    catch (e: any) { flash(`Not deleted: ${e.message}`); }
  };
  // Finishing a repeating job moves it to its next date. Undo puts it back.
  const toggleTodo = (t: Todo) => t.doneOn === today
    ? saveTodo({ ...t, doneOn: '', due: t.prevDue || t.due, prevDue: '' })
    : saveTodo({ ...t, doneOn: today, prevDue: t.due, due: t.repeat ? L.nextDue(t) : t.due });

  const setRecord = async (clientId: string, key: string, period: string, value: string | null) => {
    try {
      await write(data('clientlog'), 'POST', { client_id: clientId, key, period, value });
      setClientLog(log => {
        const rest = log.filter(r => !(r.client_id === clientId && r.key === key && r.period === period));
        return value === null ? rest : [{ client_id: clientId, key, period, value, at: new Date().toISOString() }, ...rest];
      });
      return true;
    } catch (e: any) { flash(`Not saved: ${e.message}`); return false; }
  };

  const togglePost = async (p: any) => {
    const next = p.status === 'draft' ? 'scheduled' : 'draft';
    try {
      await write(data('queue', `&id=${p.id}`), 'PATCH', { status: next });
      setQueue(q => q.map(x => x.id === p.id ? { ...x, status: next } : x));
      flash(next === 'draft' ? 'Paused. It will not post.' : 'Resumed. It will post on time.');
    } catch (e: any) { flash(`Not saved: ${e.message}`); }
  };

  // Sends a failed post again, only where it failed. It goes out in public, so it always asks first.
  const retryPost = async (p: any): Promise<boolean> => {
    if (peeking) { flash('This is only a look at their view'); return false; }
    const bad = (p.post_deliveries || []).filter((d: any) => d.status === 'failed');
    const where = bad.map((d: any) => L.platform(d.platform)).join(' and ');
    const unsure = bad.some((d: any) => L.mayBeOut(d.error)) ? `\n\nThe connection dropped last time, so check ${where} first. If the post is already there, do not send it again.` : '';
    if (!window.confirm(`Send this post again to ${where}? It goes out within about 10 minutes.${unsure}`)) return false;
    try {
      const r = await write(data('queue', `&id=${p.id}`), 'PATCH', { action: 'retry' });
      setQueue(q => q.map(x => x.id !== p.id ? x : { ...x, status: 'publishing', post_deliveries: x.post_deliveries.map((d: any) => r.platforms.includes(d.platform) ? { ...d, status: 'pending', error: null } : d) }));
      flash(`Sending again to ${where}, within about 10 minutes.`);
      return true;
    } catch (e: any) { flash(`Not sent: ${e.message}`); return false; }
  };

  // ── The one list on Today ──
  const mine = leads.filter(l => me.owner || !l.handled_by || l.handled_by === me.id);
  const rank: Record<L.Kind, number> = { fresh: 0, replied: 1, call: 2, nudge: 3 };
  const leadItems: (Item & { sort: string })[] = mine.flatMap(l => {
    const kind = L.actionKind(l, today);
    if (!kind || ticks.includes(`hide-${l.id}`)) return [];
    return [{ key: l.id, title: l.name || 'No name', why: L.whyNow(l, kind), said: L.lastWords(l), todo: L.TODO_TEXT[kind], lead: l, outcomes: outcomesFor(kind, !me.owner), sort: `${rank[kind]} ${kind === 'fresh' ? l.created_at : L.followDay(l) || today} ${L.followTime(l) || '99'} ${l.created_at}` }];
  }).sort((a, b) => a.sort.localeCompare(b.sort));
  const helpOut: Outcome[] = me.owner ? [] : [{ label: 'I need Nazim', done: "Sent to Nazim's list.", toOwner: true }];
  const postItems: Item[] = [
    ...posts.filter(p => L.postFailed(p) && !ticks.includes(`hide-${p.id}`)).map(p => {
      const bad = (p.post_deliveries || []).filter((d: any) => d.status === 'failed');
      const live = (p.post_deliveries || []).filter((d: any) => d.post_url);
      return {
        key: p.id, title: `${L.BRANDS[p.brand_id] || p.brand_id} post did not go out${bad.length ? ` on ${bad.map((d: any) => L.platform(d.platform)).join(', ')}` : ''}`,
        why: `${L.dayLabel(L.dayKey(new Date(p.scheduled_at)))} at ${L.fmtTime(p.scheduled_at)}${live.length ? `. It is live on ${live.map((d: any) => L.platform(d.platform)).join(', ')}` : ''}`,
        said: { label: 'What went wrong', text: bad.map((d: any) => d.error).filter(Boolean).join('\n') || 'No reason was saved.' },
        todo: `fix what went wrong, then send it again. ${me.owner ? 'If it fails twice, ask Claude.' : 'If a sign-in ran out, ask Nazim.'}`,
        links: live.map((d: any) => ({ label: `See it on ${L.platform(d.platform)}`, href: d.post_url })),
        outcomes: [...(L.canRetry(p) ? [{ label: 'Try again', done: 'Sending it again within about 10 minutes.', retry: true }] : []), { label: 'Fixed', done: 'Saved.', dismiss: true }, ...helpOut],
      };
    }),
    // Empty slots are a marketing person's work. Nazim sees them in Marketing.
    ...(!me.owner && can('marketing') && ok('queue') ? [today, L.addDays(1), L.addDays(2)].flatMap(k => L.emptySlots(posts, k).map(s => ({ k, s }))) : []).map(({ k, s }) => ({
      key: `${k}-${s.time.replace(':', '')}-${s.brand}`, title: `${L.dayLabel(k)} ${s.time} is empty`, why: `${L.BRANDS[s.brand]}, ${s.label}`, said: null, todo: 'get a post ready for this slot.',
      outcomes: [{ label: 'Filled', done: 'Saved.', dismiss: true }, { label: 'Leave it empty', done: 'Saved.', dismiss: true }, ...helpOut],
    })).filter(i => !ticks.includes(`hide-${i.key}`)),
  ];
  const items: Item[] = [...leadItems, ...postItems];

  const act = async (item: Item, o: Outcome, extra?: string) => {
    if (peeking) return flash('This is only a look at their view');
    const tick = `${item.lead ? 'lead' : 'post'}-${item.key}`, hide = `hide-${item.key}`;
    if (o.toOwner) {
      const id = `t${Date.now()}`;
      const sent = await saveTodo({ id, title: `Help ${me.name}: ${item.title}`.slice(0, 200), due: today, note: L.firstLine(item.said?.text || item.why, 300), who: '', by: me.id });
      if (!sent) return;
      await Promise.all([setTick(tick, true), setTick(hide, true)]);
      setSaved({ text: o.done, undo: async () => { await removeTodo({ id } as Todo); await Promise.all([setTick(tick, false), setTick(hide, false)]); setSaved(null); } });
      return;
    }
    if (o.retry) {
      const post = posts.find(p => p.id === item.key);
      if (!post || !(await retryPost(post))) return;
      await setTick(tick, true); // not hidden: if it fails again, it comes back here
      setSaved({ text: o.done });
      return;
    }
    if (o.dismiss) {
      await Promise.all([setTick(tick, true), setTick(hide, true)]);
      setSaved({ text: o.done, undo: async () => { await Promise.all([setTick(tick, false), setTick(hide, false)]); setSaved(null); } });
      return;
    }
    const lead = item.lead, before = { status: lead.status, followUp: lead.next_follow_up || null };
    const next = await updateLead(lead, { stage: o.stage, followUp: o.ask === 'date' ? extra : o.followUp, note: o.ask === 'words' ? `They said: ${extra}` : o.note });
    if (!next) return;
    await setTick(tick, true);
    setSaved({ text: o.done, undo: async () => { if (await updateLead(next, { status: before.status, followUp: before.followUp, note: `Undone: ${o.label}` })) { await setTick(tick, false); setSaved(null); } } });
  };

  // ── Side columns ──
  const isHidden = (id: string) => ticks.includes(`hide-${id}`);
  const clientJobs = !ok('clientlog') ? [] : [
    ...(money ? clients.flatMap(c => L.unpaidMonths(c, clientLog).map(p => ({ id: `${c.id}-${p}`, label: c.brand_name, sub: `${L.monthLabel(p)} payment is due, $${L.fee(c).toLocaleString()}`, done: () => { setRecord(c.id, 'paid', p, '1'); }, doneLabel: 'Mark paid' }))) : []),
    ...clients.flatMap(c => L.clientWork(c, clientLog).filter(w => !isHidden(`${c.id}-${w.id}`)).map(w => ({ id: `${c.id}-${w.id}`, label: c.brand_name, sub: w.label, done: () => { setTick(`hide-${c.id}-${w.id}`, true); }, doneLabel: 'Not today' }))),
  ];
  const monday = L.weekStart();
  const thisWeek = (iso: string) => L.dayKey(new Date(iso)) >= monday;
  const weekDays = Array.from({ length: 7 }, (_, i) => L.shiftDay(monday, i)).filter(k => k <= today).map(k => L.shortDate(k));
  const noted = (l: any, what: RegExp) => L.readNotes(l.notes).entries.some((e, i, all) => weekDays.includes(e.when) && what.test(e.text) && !all[i + 1]?.text.startsWith('Undone:'));
  const handled = peeking ? 0 : allTicks.filter(t => t.task_id.startsWith('lead-')).length;
  const score = [
    ...(can('sales') ? [
      { label: 'New website enquiries', n: String(leads.filter(l => L.isWebsiteLead(l) && thisWeek(l.created_at)).length) },
      { label: me.owner ? 'People you handled' : 'People handled', n: String(handled) },
      { label: 'People who answered', n: String(leads.filter(l => noted(l, /They said:|reply received|Stage → Replied(?!.*Replied to them)/i)).length) },
      { label: 'Calls booked', n: String(leads.filter(l => noted(l, /Stage → Call booked/)).length) },
    ] : []),
    ...(can('marketing') ? [{ label: 'Posts out', n: String(posts.filter(p => p.status === 'done' && thisWeek(p.scheduled_at)).length) }] : []),
    ...(can('clients') && money ? [{ label: 'Monthly income', n: `$${income.toLocaleString()} of $${L.TARGET_LOW.toLocaleString()}` }] : []),
  ];
  const openLead = (l: any) => { setSaved(null); setLeadId(l.id); };
  const coming = [
    ...mine.filter(l => ['replied', 'call', 'contacted', 'new'].includes(L.stageOf(l.status)) && L.followDay(l) > today && L.followDay(l) <= L.addDays(7))
      .map(l => ({ key: l.id, date: L.followDay(l), first: L.stageOf(l.status) === 'call' ? 0 : 1, label: L.stageOf(l.status) === 'call' ? `Call with ${l.name}${L.followTime(l) ? `, ${L.followTime(l)}` : ''}` : `Check in with ${l.name}`, open: () => openLead(l) })),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.first - b.first || a.label.localeCompare(b.label)).slice(0, 6).map(c => ({ key: c.key, day: L.dayLabel(c.date), label: c.label, open: c.open }));
  const muse = can('sales') ? {
    quiet: leads.filter(l => L.stageOf(l.status) === 'contacted').length,
    fresh: leads.filter(l => L.stageOf(l.status) === 'new' && !L.isWebsiteLead(l)).length,
  } : null;

  // ── Page ──
  const go = (t: Tab) => { setTab(t); setLeadId(''); setAddingLead(false); setSaved(null); };
  const NAV: { id: Tab; label: string; show: boolean }[] = [
    { id: 'today', label: items.length ? `Today ${items.length}` : 'Today', show: true },
    { id: 'sales', label: 'Sales', show: can('sales') },
    { id: 'marketing', label: 'Marketing', show: can('marketing') },
    { id: 'clients', label: 'Clients', show: can('clients') },
    { id: 'team', label: 'Team', show: me.owner },
  ];
  const current: Tab = tab === 'fit' ? (me.owner ? 'fit' : 'today') : NAV.find(n => n.id === tab)?.show ? tab : 'today';
  const lead = leadId ? leads.find(l => l.id === leadId) : null;
  const names: Record<string, string> = { leads: 'leads', queue: 'posts', clients: 'clients', clientlog: 'client records', todos: 'jobs', ticks: "today's ticks" };
  const icon = 'min-w-[44px] min-h-[44px] grid place-items-center rounded-xl text-[#B4C2D3] hover:text-white';

  return (
    <div data-lenis-prevent="true" style={{ fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' }} className="[color-scheme:dark] [&_button]:[font-family:inherit] [&_input]:[font-family:inherit] [&_textarea]:[font-family:inherit] [&_select]:[font-family:inherit] [&_a]:[font-family:inherit] min-h-screen bg-[#0B111D] text-white text-[15px] leading-normal antialiased pb-24">
      <SEO title="HQ | Social Ninja's" description="Daily workspace" />
      <header className="border-b border-[#22344D] bg-[#0E1726] sticky top-0 z-40">
        <div className="max-w-[1080px] mx-auto px-4 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-1">
          <div className="font-extrabold text-base whitespace-nowrap">Social Ninja's <span className="text-[#8DB9DF]">HQ</span></div>
          <div className={`text-sm mr-auto ${muted}`}>{me.name}</div>
          {peeking && <button onClick={() => { setSeeAs(null); go('team'); }} className={second}>Back to my view</button>}
          <nav className="order-last w-full sm:order-none sm:w-auto flex gap-0.5" aria-label="Sections">
            {NAV.filter(n => n.show).map(n => { const on = current === n.id || (current === 'fit' && n.id === 'clients'); return <button key={n.id} aria-current={on ? 'page' : undefined} onClick={() => go(n.id)} className={`flex-auto min-h-[44px] px-1.5 sm:px-3.5 rounded-[10px] font-bold whitespace-nowrap ${on ? 'bg-[#152A45] text-white' : 'text-[#B4C2D3] hover:text-white'}`}>{n.label}</button>; })}
          </nav>
          <div className="flex">
            <button onClick={load} disabled={loading} aria-label="Refresh" title="Refresh" className={icon}><RefreshCw size={18} className={loading ? 'animate-spin' : ''} /></button>
            <button onClick={onLogout} aria-label="Sign out" title="Sign out" className={icon}><LogOut size={18} /></button>
          </div>
        </div>
      </header>
      <main className="max-w-[1080px] mx-auto px-4 pt-7">
        {!!failed.length && <div role="alert" className="flex flex-wrap items-center justify-between gap-2 mb-5 px-4 py-2 rounded-xl border border-[#F4B183]"><span className={warn}>These did not load: {failed.map(f => names[f]).join(', ')}.</span><button onClick={load} className={quiet}>Try again</button></div>}
        {!ready ? <p className={muted}>Loading your day…</p>
          : lead ? <LeadPage key={lead.id} me={me} lead={lead} onBack={() => setLeadId('')} onUpdate={updateLead} />
          : addingLead ? <AddLead leads={leads} onClose={() => setAddingLead(false)} onSave={addLead} onOpen={l => { setAddingLead(false); openLead(l); }} />
          : current === 'today' ? <Today key={me.id} me={me} items={items} act={act} onLead={openLead} saved={saved} todos={todos} todosOk={ok('todos')} saveTodo={saveTodo} toggleTodo={toggleTodo} removeTodo={removeTodo}
              routine={me.owner ? L.routineFor(today) : []} ticks={ticks} toggleTick={toggleTick} weekDone={peeking ? [] : allTicks.filter(t => t.task_id === 'day_done').map(t => t.day_key)} allLoaded={!failed.length && !loading && !peeking}
              clientJobs={clientJobs} goClients={() => go('clients')} score={score} muse={muse} coming={coming} postsToday={posts.filter(p => L.dayKey(new Date(p.scheduled_at)) === today)} goMarketing={() => go('marketing')} />
          : current === 'sales' ? <SalesList me={me} leads={leads} onOpen={openLead} onAdd={() => setAddingLead(true)} />
          : current === 'marketing' ? <Marketing queue={posts} ok={ok('queue')} onToggle={togglePost} onRetry={retryPost} />
          : current === 'clients' ? <Clients clients={clients} ok={ok('clients')} log={clientLog} logOk={ok('clientlog')} money={money} income={income} setRecord={setRecord} draft={draft} clearDraft={() => setDraft(null)}
              create={async f => { const row = await write(data('clients'), 'POST', { ...f, payment_status: 'active' }); setClients(cs => [row, ...cs]); flash('Client added'); return row; }}
              update={async (c, f) => { const row = await write(data('clients', `&id=${c.id}`), 'PATCH', f); setClients(cs => cs.map(x => x.id === c.id ? { ...x, ...row } : x)); flash('Saved'); }}
              onFitNinja={me.owner ? () => go('fit') : undefined} />
          : current === 'team' ? <Team api={api} onSeeAs={p => { setSeeAs(p); go('today'); }} onChanged={() => { api(data('me')).then(r => setPeople(r.people), () => {}); }} />
          : <><button onClick={() => go('clients')} className={quiet}>Back to Clients</button><FitNinja adminKey={adminKey} /></>}
      </main>
      {toast && <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[90vw] bg-white text-[#0B111D] font-bold px-4 py-3 rounded-xl">{toast}</div>}
    </div>
  );
};

export default HQWorkspace;
