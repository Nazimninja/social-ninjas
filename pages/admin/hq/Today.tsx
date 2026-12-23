import React, { useEffect, useState } from 'react';
import { Check as Tick, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import * as L from './lib';
import type { Todo } from './lib';
import { card, Check, ContactLinks, h1, h2, inputCls, lbl, muted, primary, quiet, second, warn } from './ui';

export type Outcome = { label: string; done: string; stage?: L.StageId; followUp?: string | null; note?: string; ask?: 'date' | 'words'; toOwner?: boolean; dismiss?: boolean; retry?: boolean };
export type Item = { key: string; title: string; why: string; said?: { label: string; text: string } | null; todo: string; lead?: any; links?: { label: string; href: string }[]; outcomes: Outcome[] };

const back = (n: number) => `Saved. They come back in ${n} days if they stay quiet.`;
export const outcomesFor = (kind: L.Kind, member: boolean): Outcome[] => {
  const lost: Outcome = { label: 'Not a fit', done: 'Moved to Lost.', stage: 'lost', followUp: null };
  const call: Outcome = { label: 'Call booked', done: 'Saved. They come back on the day of the call.', stage: 'call', ask: 'date' };
  const list: Outcome[] =
    kind === 'fresh' ? [{ label: 'I replied', done: back(2), stage: 'replied', followUp: L.addDays(2), note: L.SENT }, call, lost]
    : kind === 'replied' ? [{ label: 'I replied', done: back(2), followUp: L.addDays(2), note: L.SENT }, call, lost]
    : kind === 'call' ? [{ label: 'Won', done: 'Great, a new client.', stage: 'won', followUp: null }, { label: 'Still deciding', done: 'Saved. They come back in 3 days.', followUp: L.addDays(3), note: 'Still deciding' }, { ...call, label: 'New call date' }, { ...lost, label: 'Lost' }]
    : [{ label: 'I messaged them', done: 'Saved. They come back in a week if they stay quiet.', followUp: L.addDays(7), note: L.NUDGED }, { label: 'They answered', done: 'Saved. They are now in Replied.', stage: 'replied', followUp: L.dayKey(), ask: 'words' }, lost];
  return member ? [...list, { label: 'I need Nazim', done: "Sent to Nazim's list.", toOwner: true }] : list;
};

const ItemCard: React.FC<{ item: Item; n: number; open: boolean; onOpen: () => void; act: (i: Item, o: Outcome, extra?: string) => Promise<void>; onLead: (l: any) => void }> = ({ item, n, open, onOpen, act, onLead }) => {
  const [ask, setAsk] = useState<Outcome | null>(null);
  const [extra, setExtra] = useState('');
  const [time, setTime] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async (o: Outcome, x?: string) => { setBusy(true); await act(item, o, x); setBusy(false); };
  return (
    <article className={`rounded-2xl border px-4 py-4 sm:px-[18px] ${open ? 'bg-[#152A45] border-[#56789B]' : 'bg-[#111C2D] border-[#22344D]'}`}>
      <button onClick={onOpen} aria-expanded={open} className="flex items-start gap-3.5 w-full text-left">
        <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-extrabold ${open ? 'bg-[#8DB9DF] text-[#0B111D]' : 'bg-[#22344D]'}`}>{n}</span>
        <span className="min-w-0 flex-1"><span className="block text-[17px] font-bold break-words">{item.title}</span><span className={`block text-sm ${muted}`}>{item.why}</span></span>
      </button>
      {open && (
        <div className="mt-3.5 space-y-3.5">
          {item.said && <div className="bg-[#0B111D] rounded-xl px-3.5 py-3"><div className="text-[13px] text-[#9FB0C4]">{item.said.label}</div><p className="text-base whitespace-pre-wrap break-words">{L.firstLine(item.said.text, 420)}</p></div>}
          <p><b className="text-[#8DB9DF]">Do this: </b>{item.todo}</p>
          <div className="flex flex-wrap gap-2">
            {item.lead && <ContactLinks lead={item.lead} first />}
            {item.links?.map((l, i) => <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={i ? second : primary}>{l.label}</a>)}
            {item.lead && <button onClick={() => onLead(item.lead)} className={`${quiet} px-3`}>See everything</button>}
          </div>
          <div className="border-t border-[#2C435F] pt-3">
            <p className={`text-sm mb-2 ${muted}`}>Then tap what happened</p>
            {ask ? (
              <form onSubmit={e => { e.preventDefault(); if (extra.trim()) run(ask, ask.ask === 'date' ? L.callAt(extra.trim(), time) : extra.trim()); }} className="space-y-3">
                {ask.ask === 'date'
                  ? <div className="grid grid-cols-2 gap-3"><label className={lbl}>Day of the call<input type="date" required min={L.dayKey()} value={extra} onChange={e => setExtra(e.target.value)} className={inputCls} /></label><label className={lbl}>Time, India time<input type="time" value={time} onChange={e => setTime(e.target.value)} className={inputCls} /></label></div>
                  : <label className={lbl}>What did they say?<textarea required rows={3} autoFocus value={extra} onChange={e => setExtra(e.target.value)} className={inputCls} /></label>}
                <div className="flex gap-2"><button disabled={busy} className={primary}>Save</button><button type="button" onClick={() => setAsk(null)} className={second}>Back</button></div>
              </form>
            ) : (
              <div className="flex flex-wrap gap-2">{item.outcomes.map(o => <button key={o.label} disabled={busy} onClick={() => o.ask ? (setExtra(''), setTime(''), setAsk(o)) : run(o)} className={second}>{o.label}</button>)}</div>
            )}
          </div>
        </div>
      )}
    </article>
  );
};

const JobForm: React.FC<{ me: L.Me; initial?: Todo; onSave: (t: Todo) => Promise<boolean>; onCancel: () => void }> = ({ me, initial, onSave, onCancel }) => {
  const [f, setF] = useState<Todo>(initial || { id: '', title: '', due: L.dayKey(), time: '', repeat: '', area: "Social Ninja's", note: '', link: '', who: me.owner ? '' : me.id });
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
  const others = me.people.filter(p => p.id !== me.id && (me.owner || p.id === 'owner'));
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className={`${card} p-4 space-y-3`}>
      <label className={lbl}>What needs doing?<input autoFocus maxLength={200} value={f.title} onChange={set('title')} className={inputCls} /></label>
      {!!others.length && (me.owner || !initial) && <label className={lbl}>Who does it?
        <select value={f.who || ''} onChange={set('who')} className={inputCls}><option value={me.owner ? '' : me.id}>Me</option>{others.map(p => <option key={p.id} value={p.id === 'owner' ? '' : p.id}>{p.name}</option>)}</select></label>}
      <div className="grid grid-cols-2 gap-3">
        <label className={lbl}>Date<input type="date" value={f.due} onChange={set('due')} className={inputCls} /></label>
        <label className={lbl}>Time<input type="time" value={f.time || ''} onChange={set('time')} className={inputCls} /></label>
      </div>
      <label className={lbl}>Repeat<select value={f.repeat || ''} onChange={set('repeat')} className={inputCls}>{Object.entries(L.REPEATS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
      <label className={lbl}>Link, if there is one<input maxLength={300} value={f.link || ''} onChange={set('link')} className={inputCls} /></label>
      <label className={lbl}>Notes<textarea maxLength={400} rows={2} value={f.note || ''} onChange={set('note')} className={inputCls} /></label>
      {err && <p className={`text-sm ${warn}`}>{err}</p>}
      <div className="flex gap-2"><button disabled={busy} className={primary}>{busy ? 'Saving…' : 'Save'}</button><button type="button" onClick={onCancel} className={second}>Cancel</button></div>
    </form>
  );
};

export const Today: React.FC<{
  me: L.Me; items: Item[]; act: (i: Item, o: Outcome, extra?: string) => Promise<void>; onLead: (l: any) => void;
  saved: { text: string; undo?: () => void } | null;
  todos: Todo[]; todosOk: boolean; saveTodo: (t: Todo) => Promise<boolean>; toggleTodo: (t: Todo) => Promise<boolean>; removeTodo: (t: Todo) => void;
  routine: L.Job[]; ticks: string[]; toggleTick: (id: string) => void; weekDone: string[]; allLoaded: boolean;
  clientJobs: { id: string; label: string; sub: string; done?: () => void; doneLabel: string }[]; goClients: () => void;
  score: { label: string; n: string }[]; muse?: { quiet: number; fresh: number } | null;
  coming: { key: string; day: string; label: string; open?: () => void }[]; postsToday: any[]; goMarketing: () => void;
}> = p => {
  const { me, items, ticks } = p;
  const today = L.dayKey();
  const [openKey, setOpenKey] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState('');
  const [showLater, setShowLater] = useState(false);
  const [busy, setBusy] = useState(false);

  const forMe = (t: Todo) => me.owner ? !t.who : t.who === me.id;
  const open = (t: Todo) => t.doneOn !== today && (!!t.repeat || !t.doneOn);
  const due = p.todos.filter(t => forMe(t) && open(t) && t.due <= today).sort(L.byDue);
  const doneTodos = p.todos.filter(t => forMe(t) && t.doneOn === today);
  const later = p.todos.filter(t => forMe(t) && open(t) && t.due > today).sort(L.byDue);
  const given = p.todos.filter(t => !forMe(t) && open(t)).sort(L.byDue);
  const nameOf = (id?: string) => me.people.find(x => x.id === (id || 'owner'))?.name || 'Someone';

  const short = ticks.includes('short_day');
  const doneN = ticks.filter(t => /^(lead|post)-/.test(t)).length + p.routine.filter(r => ticks.includes(r.id)).length + doneTodos.length;
  const leftN = items.length + due.length + p.routine.filter(r => !ticks.includes(r.id)).length + p.clientJobs.length;
  const total = short ? Math.min(2, doneN + leftN) : doneN + leftN;
  const finished = Math.min(doneN, total);
  const dayDone = p.allLoaded && finished >= total;
  const shown = short ? items.slice(0, Math.max(0, 2 - doneN)) : items;
  const openItem = shown.some(i => i.key === openKey) ? openKey : openKey === 'none' ? '' : shown[0]?.key;

  // A finished day is remembered, so the week strip shows it later.
  useEffect(() => { if (dayDone && !ticks.includes('day_done')) p.toggleTick('day_done'); }, [dayDone]); // eslint-disable-line react-hooks/exhaustive-deps

  const people = items.filter(i => i.lead).length, posts = items.length - people;
  const say = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const headline = !items.length ? 'Nobody is waiting for you'
    : [people && say(people, 'person', 'people'), posts && say(posts, 'post', 'posts')].filter(Boolean).join(' and ') + (items.length === 1 ? ' needs you today' : ' need you today');

  const jobRow = (t: Todo, sub: string) => editing === t.id
    ? <JobForm key={t.id} me={me} initial={t} onSave={p.saveTodo} onCancel={() => setEditing('')} />
    : (
      <div key={t.id} className="flex items-start gap-1">
        <div className="flex-1 min-w-0"><Check on={t.doneOn === today} disabled={busy} onChange={async () => { setBusy(true); await p.toggleTodo(t); setBusy(false); }}>
          <span className={`break-words ${t.doneOn === today ? `line-through ${muted}` : ''}`}>{t.title}</span>
          <span className={`block text-[13px] ${t.due < today && t.doneOn !== today ? warn : muted}`}>{sub}</span>
          {t.note && t.doneOn !== today && <span className={`block text-[13px] whitespace-pre-wrap break-words ${muted}`}>{t.note}</span>}
        </Check></div>
        {t.doneOn !== today && <>
          {t.link && <a href={t.link} target="_blank" rel="noreferrer" aria-label={`Open the link for ${t.title}`} className="w-9 h-11 grid place-items-center text-[#8DB9DF]"><ExternalLink size={17} /></a>}
          <button onClick={() => setEditing(t.id)} aria-label={`Change ${t.title}`} className={`w-9 h-11 grid place-items-center hover:text-white ${muted}`}><Pencil size={16} /></button>
          {(me.owner || t.by === me.id) && <button onClick={() => { if (window.confirm(`Delete "${t.title}"?`)) p.removeTodo(t); }} aria-label={`Delete ${t.title}`} className={`w-9 h-11 grid place-items-center hover:text-white ${muted}`}><Trash2 size={16} /></button>}
        </>}
      </div>
    );
  const subOf = (t: Todo) => [t.due < today ? `Late, was due ${L.dayLabel(t.due)}` : t.due > today ? L.dayLabel(t.due) : '', t.time, t.repeat && L.REPEATS[t.repeat], t.by && t.by !== me.id ? `From ${nameOf(t.by)}` : !me.owner && !t.by ? 'From Nazim' : ''].filter(Boolean).join(' · ') || 'Today';

  return (
    <>
      <h1 className={h1}>{headline}</h1>
      <p className={`mt-1.5 mb-4 ${muted}`}>{new Date().toLocaleDateString('en-IN', { timeZone: L.TZ, weekday: 'long', day: 'numeric', month: 'long' })}. {items.length ? 'Start at the top and work down.' : ''}</p>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3.5 mb-6 px-[18px] py-3.5 bg-[#111C2D] rounded-2xl">
        <div className="flex-[1_1_220px]">
          <b>{dayDone ? 'Done for today' : `${finished} of ${total} done today`}</b>
          <div className="h-2.5 mt-2 rounded-full bg-[#22344D] overflow-hidden"><div className="h-full bg-[#8DB9DF]" style={{ width: `${total ? Math.round(100 * finished / total) : 100}%` }} /></div>
        </div>
        <ul className="flex gap-1.5" aria-label="Days finished this week">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => {
            const key = L.shiftDay(L.weekStart(), i), ok = p.weekDone.includes(key) || (key === today && dayDone);
            return <li key={d} className={`w-11 text-center text-[13px] ${muted}`}>{d}<span className={`mt-1 mx-auto w-7 h-7 rounded-full border-2 grid place-items-center text-[#0B111D] ${ok ? 'bg-[#8DB9DF] border-[#8DB9DF]' : key === today ? 'border-[#8DB9DF]' : 'border-[#56789B]'}`}>{ok && <Tick size={15} strokeWidth={4} aria-label="finished" />}</span></li>;
          })}
        </ul>
        <button aria-pressed={short} onClick={() => p.toggleTick('short_day')} className={`${second} ${short ? 'bg-[#152A45] border-[#8DB9DF]' : ''}`}>{short ? 'Show the full day' : 'Only 15 minutes today'}</button>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <section className="flex-[999_1_480px] min-w-0 space-y-3" aria-label="Who needs you">
          {p.saved && <div role="status" className="flex items-center justify-between gap-3 bg-[#152A45] rounded-xl pl-4 pr-2 py-1.5"><span>{p.saved.text}</span>{p.saved.undo && <button onClick={p.saved.undo} className={`${quiet} px-3`}>Undo</button>}</div>}
          {shown.map((i, n) => <ItemCard key={i.key} item={i} n={n + 1} open={i.key === openItem} onOpen={() => setOpenKey(i.key === openItem ? 'none' : i.key)} act={p.act} onLead={p.onLead} />)}
          {!shown.length && <div className={`${card} px-[18px] py-7 text-[17px] font-bold`}>{short && items.length ? 'Your 15 minutes are done. The rest can wait until tomorrow.' : 'Your list is clear. New enquiries and replies show up here.'}</div>}
          {!short && !!p.clientJobs.length && (
            <div className="pt-4">
              <div className="flex items-center justify-between"><h2 className={h2}>Clients</h2><button onClick={p.goClients} className={quiet}>All clients</button></div>
              {p.clientJobs.map(c => <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3 border-b border-[#22344D]"><span className="min-w-0"><b className="block">{c.label}</b><span className={`text-sm ${muted}`}>{c.sub}</span></span>{c.done && <button onClick={c.done} className={second}>{c.doneLabel}</button>}</div>)}
            </div>
          )}
        </section>

        <aside className="flex-[1_1_300px] min-w-0 space-y-6">
          {!short && (
            <div>
              <div className="flex items-center justify-between"><h2 className={h2}>Other jobs today</h2>{p.todosOk && !adding && <button onClick={() => setAdding(true)} className={quiet}>Add a job</button>}</div>
              {!p.todosOk && <p className={warn}>Your jobs did not load. Press refresh at the top.</p>}
              {adding && <JobForm me={me} onSave={p.saveTodo} onCancel={() => setAdding(false)} />}
              {due.map(t => jobRow(t, subOf(t)))}
              {p.routine.map(r => <Check key={r.id} on={ticks.includes(r.id)} onChange={() => p.toggleTick(r.id)}><span className={ticks.includes(r.id) ? `line-through ${muted}` : ''}>{r.label}</span>{r.time && <span className={`block text-[13px] ${muted}`}>{r.time}</span>}</Check>)}
              {doneTodos.map(t => jobRow(t, 'Done'))}
              {!due.length && !p.routine.length && !doneTodos.length && p.todosOk && <p className={muted}>No other jobs today.</p>}
              {!!(later.length + given.length) && <button onClick={() => setShowLater(v => !v)} aria-expanded={showLater} className={quiet}>{showLater ? 'Hide' : 'Show'} {[later.length && `${later.length} later`, given.length && `${given.length} given to others`].filter(Boolean).join(', ')}</button>}
              {showLater && <>{later.map(t => jobRow(t, subOf(t)))}{given.map(t => jobRow(t, `${nameOf(t.who)} · ${L.dayLabel(t.due)}`))}</>}
            </div>
          )}
          <div className="border-t border-[#22344D] pt-[18px]">
            <h2 className={`${h2} mb-1.5`}>This week so far</h2>
            {p.score.map(s => <div key={s.label} className="flex justify-between gap-3 py-1"><span className={muted}>{s.label}</span><b>{s.n}</b></div>)}
          </div>
          {p.muse && (
            <div className="border-t border-[#22344D] pt-[18px]">
              <h2 className={`${h2} mb-1.5`}>Muse is handling</h2>
              <p className={muted}><b className="text-white">{p.muse.quiet}</b> people messaged, no answer yet<br /><b className="text-white">{p.muse.fresh}</b> new people to message</p>
              <p className={`mt-2 ${muted}`}>Anyone who answers jumps into your list.</p>
            </div>
          )}
          {!!p.postsToday.length && (
            <div className="border-t border-[#22344D] pt-[18px]">
              <div className="flex items-center justify-between"><h2 className={h2}>Posting today</h2><button onClick={p.goMarketing} className={quiet}>All posts</button></div>
              {p.postsToday.map(x => <div key={x.id} className="flex gap-3 py-1"><b className="w-12 shrink-0">{L.fmtTime(x.scheduled_at)}</b><span className="min-w-0"><span className="block truncate">{L.firstLine(x.title || x.caption, 60)}</span><span className={`block text-[13px] ${L.postFailed(x) ? warn : muted}`}>{L.BRANDS[x.brand_id] || x.brand_id}, {({ done: 'posted', draft: 'paused', failed: 'did not go out', partial: 'partly out' } as any)[x.status] || x.status}</span></span></div>)}
            </div>
          )}
          <div className="border-t border-[#22344D] pt-[18px]">
            <h2 className={`${h2} mb-1.5`}>Coming up</h2>
            {!p.coming.length && <p className={muted}>Nothing planned in the next 7 days.</p>}
            {p.coming.map(c => <button key={c.key} disabled={!c.open} onClick={c.open} className="flex gap-3 w-full text-left py-1"><b className="w-24 shrink-0 text-[#8DB9DF]">{c.day}</b><span className="min-w-0 break-words">{c.label}</span></button>)}
          </div>
        </aside>
      </div>
    </>
  );
};
