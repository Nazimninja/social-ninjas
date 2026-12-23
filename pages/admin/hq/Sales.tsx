import React, { useState } from 'react';
import * as L from './lib';
import type { StageId } from './lib';
import { card, ContactLinks, h1, h2, inputCls, lbl, muted, pill, primary, quiet, second, warn } from './ui';

export type LeadChange = { stage?: StageId; note?: string; followUp?: string | null; handledBy?: string | null; status?: string; fields?: Record<string, string> };
type Update = (lead: any, c: LeadChange) => Promise<any | null>;
const nameOf = (me: L.Me, id?: string | null) => id ? me.people.find(p => p.id === id)?.name || '' : '';

export const SalesList: React.FC<{ me: L.Me; leads: any[]; onOpen: (l: any) => void; onAdd: () => void }> = ({ me, leads, onOpen, onAdd }) => {
  const [stage, setStage] = useState<StageId>('replied');
  const [q, setQ] = useState('');
  const [limit, setLimit] = useState(50);
  const find = q.trim().toLowerCase();
  const rows = (find
    ? leads.filter(l => `${l.name} ${l.email} ${l.company} ${l.phone} ${l.source} ${l.website} ${l.notes} ${l.message}`.toLowerCase().includes(find))
    : leads.filter(l => L.stageOf(l.status) === stage))
    .sort((a, b) => (L.followDay(a) || '9').localeCompare(L.followDay(b) || '9') || String(b.created_at).localeCompare(String(a.created_at)));
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className={h1}>Sales</h1><button onClick={onAdd} className={primary}>Add a lead</button></div>
      <div className="flex flex-wrap gap-2 my-[18px]">
        {L.STAGES.map(s => <button key={s.id} aria-pressed={!find && stage === s.id} onClick={() => { setStage(s.id); setQ(''); setLimit(50); }} className={pill(!find && stage === s.id)}>{s.label} <span className={muted}>{leads.filter(l => L.stageOf(l.status) === s.id).length}</span></button>)}
      </div>
      <label className={lbl}>Find someone in any stage<input type="search" value={q} onChange={e => { setQ(e.target.value); setLimit(50); }} placeholder="Name, email, Instagram or a word from the notes" className={inputCls} /></label>
      <div className="mt-4 border-t border-[#22344D]">
        {rows.slice(0, limit).map(l => {
          const due = L.followDay(l), late = due && due < L.dayKey();
          return (
            <button key={l.id} onClick={() => onOpen(l)} className="flex flex-wrap items-center gap-x-4 gap-y-0.5 w-full px-1 py-3.5 border-b border-[#22344D] text-left hover:bg-[#111C2D]">
              <span className="flex-[2_1_220px] min-w-0"><b className="block break-words">{l.name || 'No name'}</b><span className={`block text-sm break-words ${muted}`}>{L.leadAbout(l)}</span></span>
              <span className="flex-[2_1_200px]">{find ? L.stageMeta(L.stageOf(l.status)).label : L.nextStep(l)}{nameOf(me, l.handled_by) && <span className={`block text-sm ${muted}`}>{nameOf(me, l.handled_by)}</span>}</span>
              <span className={`flex-[0_1_120px] font-bold ${late ? warn : 'text-[#8DB9DF]'}`}>{due ? L.dayLabel(due) : ''}{L.followTime(l) && <span className="block text-sm">{L.followTime(l)}</span>}</span>
            </button>
          );
        })}
        {!rows.length && <p className={`py-6 ${muted}`}>{find ? 'Nobody matches that.' : `Nobody is in ${L.stageMeta(stage).label} right now.`}</p>}
      </div>
      {rows.length > limit && <button onClick={() => setLimit(n => n + 100)} className={`${quiet} mt-2`}>Show more, {rows.length - limit} left</button>}
    </>
  );
};

export const LeadPage: React.FC<{ me: L.Me; lead: any; onBack: () => void; onUpdate: Update }> = ({ me, lead, onBack, onUpdate }) => {
  const [kind, setKind] = useState<'said' | 'sent' | 'note'>('note');
  const [note, setNote] = useState('');
  const [when, setWhen] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [all, setAll] = useState(false);
  const [edit, setEdit] = useState<Record<string, string> | null>(null);
  const stage = L.stageOf(lead.status), due = L.followDay(lead);
  const { research, entries } = L.readNotes(lead.notes);
  const theirs = L.isWebsiteLead(lead) && lead.message;
  const history = [...entries].reverse();
  const go = async (c: LeadChange) => { setBusy(true); const r = await onUpdate(lead, c); setBusy(false); return r; };

  // "They said" moves the person to Replied and into Today. "We sent" moves a new person to Contacted.
  const t = note.trim();
  const auto: LeadChange = !t ? {}
    : kind === 'said' ? { ...(['new', 'contacted', 'lost'].includes(stage) ? { stage: 'replied' as StageId } : {}), followUp: L.dayKey() }
    : kind === 'sent' ? (stage === 'new' ? { stage: 'contacted' as StageId } : stage === 'replied' ? { followUp: L.addDays(2) } : {}) : {};
  // A call can have a time. Changing only the time keeps the day.
  const isCall = (auto.stage || stage) === 'call', oldTime = L.followTime(lead);
  const chosen = when === null && time === null ? null : L.callAt(when ?? due, isCall ? time ?? oldTime : '');
  const plan = [auto.stage && `Moves to ${L.stageMeta(auto.stage).label}.`, (chosen ?? auto.followUp) && `Comes back: ${L.sayWhen((chosen ?? auto.followUp)!)}.`].filter(Boolean).join(' ');
  const save = async () => {
    if (!t && chosen === null) return;
    const ok = await go({ ...auto, ...(chosen !== null ? { followUp: chosen || null } : {}), note: t ? (kind === 'said' ? `They said: ${t}` : kind === 'sent' ? `We sent: ${t}` : t) : undefined });
    if (ok) { setNote(''); setWhen(null); setTime(null); setKind('note'); }
  };
  const FIELDS: [string, string][] = [['name', 'Name'], ['company', 'Business'], ['email', 'Email'], ['phone', 'Phone or WhatsApp'], ['website', 'Website'], ['source', 'Came from']];
  return (
    <>
      <button onClick={onBack} className={quiet}>Back</button>
      <h1 className={`${h1} break-words`}>{lead.name || 'No name'}</h1>
      <p className={`mt-1.5 mb-4 break-words ${muted}`}>{[lead.company !== lead.name && lead.company, L.leadAbout(lead), `added ${L.shortDate(L.dayKey(new Date(lead.created_at)))}`].filter(Boolean).join(' · ')}</p>
      <div className="flex flex-wrap gap-2"><ContactLinks lead={lead} first />
        <button onClick={() => setEdit(edit ? null : Object.fromEntries(FIELDS.map(([k]) => [k, k === 'email' && !L.realEmail(lead.email) ? '' : lead[k] || ''])))} className={`${quiet} px-3`}>{edit ? 'Close details' : 'Details'}</button></div>
      {edit && (
        <form className={`${card} mt-4 p-4 grid sm:grid-cols-2 gap-3`} onSubmit={async e => {
          e.preventDefault();
          const fields = Object.fromEntries(FIELDS.map(([k]) => [k, edit[k].trim()]).filter(([k, v]) => v !== (lead[k] || '') && !((k === 'email' || k === 'name') && !v)));
          if (!Object.keys(fields).length || await go({ fields })) setEdit(null);
        }}>
          {FIELDS.map(([k, label]) => <label key={k} className={lbl}>{label}<input value={edit[k]} onChange={e => setEdit({ ...edit, [k]: e.target.value })} className={inputCls} /></label>)}
          <div className="sm:col-span-2"><button disabled={busy} className={primary}>Save details</button></div>
        </form>
      )}
      <div className="flex flex-wrap items-start gap-7 mt-6">
        <section className="flex-[999_1_420px] min-w-0">
          <h2 className={`text-sm mb-2 font-normal ${muted}`}>Stage</h2>
          <div className="flex flex-wrap gap-1.5">
            {L.STAGES.map(s => <button key={s.id} disabled={busy} aria-pressed={s.id === stage} onClick={() => s.id !== stage && go({ stage: s.id, ...(s.id === 'won' || s.id === 'lost' ? { followUp: null } : {}) })}
              className={`min-h-[44px] px-3.5 rounded-[10px] border font-bold ${s.id === stage ? 'bg-[#8DB9DF] border-[#8DB9DF] text-[#0B111D]' : 'border-[#30465F] hover:border-[#8DB9DF]'}`}>{s.label}</button>)}
          </div>
          {theirs && <><h2 className={`${h2} mt-6 mb-1.5`}>What they wrote</h2><p className="text-base whitespace-pre-wrap break-words">{lead.message}</p></>}
          <h2 className={`${h2} mt-6 mb-1.5`}>What has happened</h2>
          {!history.length && <p className={muted}>Nothing yet.</p>}
          <div className="space-y-3.5">{(all ? history : history.slice(0, 6)).map((e, i) => <div key={i}><div className={`text-sm ${muted}`}>{e.when}, {e.by}</div><p className="whitespace-pre-wrap break-words">{e.text}</p></div>)}</div>
          {history.length > 6 && <button onClick={() => setAll(v => !v)} className={`${quiet} mt-2`}>{all ? 'Show less' : `Show all ${history.length}`}</button>}
          {(research || (!theirs && lead.message) || lead.follow_up_notes) && (
            <details className="mt-5"><summary className="min-h-[44px] flex items-center font-bold text-[#8DB9DF] cursor-pointer">Research on them</summary>
              {[!theirs && lead.message, research, lead.follow_up_notes].filter(Boolean).map((x: any, i) => <p key={i} className={`mb-4 whitespace-pre-wrap break-words ${muted}`}>{x}</p>)}</details>
          )}
        </section>
        <section className="flex-[1_1_300px] min-w-0 bg-[#111C2D] rounded-2xl p-[18px] space-y-3.5">
          <h2 className={h2}>Next step</h2>
          {me.people.length > 1 && <label className={lbl}>Handled by<select value={lead.handled_by || ''} disabled={busy} onChange={e => go({ handledBy: e.target.value || null })} className={inputCls}><option value="">Nobody yet</option>{me.people.filter(p => p.parts.includes('sales')).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="What are you adding">{([['said', 'They said'], ['sent', 'We sent'], ['note', 'Note']] as const).map(([k, label]) => <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={pill(kind === k)}>{label}</button>)}</div>
          <label className={lbl}>{kind === 'said' ? 'Paste their exact words' : kind === 'sent' ? 'What did you send?' : 'What happened?'}<textarea rows={3} value={note} onChange={e => setNote(e.target.value)} className={inputCls} /></label>
          <div><p className={`text-sm mb-1.5 ${muted}`}>Bring them back{due ? `, now ${L.sayWhen(lead.next_follow_up)}` : ''}</p>
            <div className="flex flex-wrap gap-1.5">{([['Tomorrow', 1], ['In 2 days', 2], ['In a week', 7]] as [string, number][]).map(([label, n]) => <button key={n} aria-pressed={when === L.addDays(n)} onClick={() => setWhen(when === L.addDays(n) ? null : L.addDays(n))} className={pill(when === L.addDays(n))}>{label}</button>)}</div>
            <label className={`${lbl} mt-2.5`}>Or pick a date<input type="date" value={when ?? due} onChange={e => setWhen(e.target.value)} className={inputCls} /></label>
            {isCall && <label className={`${lbl} mt-2.5`}>Call time, India time<input type="time" value={time ?? oldTime} disabled={!(when ?? due)} onChange={e => setTime(e.target.value)} className={inputCls} /></label>}</div>
          {plan && <p className={`text-sm ${muted}`}>{plan}</p>}
          <button disabled={busy || (!t && chosen === null)} onClick={save} className={`${primary} w-full`}>{busy ? 'Saving…' : 'Save'}</button>
        </section>
      </div>
    </>
  );
};

export const AddLead: React.FC<{ leads: any[]; onClose: () => void; onSave: (f: any) => Promise<void>; onOpen: (l: any) => void }> = ({ leads, onClose, onSave, onOpen }) => {
  const [f, setF] = useState<any>({ name: '', company: '', instagram: '', phone: '', email: '', website: '', source: 'Instagram DM', stage: 'replied', followUp: '', time: '', said: '', research: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const same = (a?: string, b?: string) => !!a?.trim() && !!b?.trim() && a.trim().toLowerCase() === b.trim().toLowerCase();
  const ig = f.instagram.trim().replace(/^@/, '');
  const match = leads.find(l => same(l.email, f.email) || (L.waDigits(f.phone).length >= 10 && L.waDigits(l.phone) === L.waDigits(f.phone)) || same(L.igHandle(l), ig)) || leads.find(l => same(l.name, f.name));
  const field = (k: string, label: string, type = 'text') => <label className={lbl}>{label}<input type={type} value={f[k]} onChange={set(k)} className={inputCls} /></label>;
  return (
    <>
      <button onClick={onClose} className={quiet}>Back</button>
      <h1 className={`${h1} mb-4`}>Add a lead</h1>
      <form className="max-w-2xl space-y-3.5" onSubmit={async e => {
        e.preventDefault();
        if (!f.name.trim()) return setErr('Add a name');
        setBusy(true); setErr('');
        try { await onSave(f); } catch (x: any) { setErr(x.message); setBusy(false); }
      }}>
        <div className="grid sm:grid-cols-2 gap-3.5">
          {field('name', 'Name')}{field('company', 'Business')}{field('instagram', 'Instagram')}{field('phone', 'Phone or WhatsApp, with country code')}{field('email', 'Email')}{field('website', 'Website')}
          <label className={lbl}>Came from<select value={f.source} onChange={set('source')} className={inputCls}>{['Instagram DM', 'WhatsApp', 'LinkedIn', 'Referral', 'Email', 'Phone call', 'Other'].map(s => <option key={s}>{s}</option>)}</select></label>
          <label className={lbl}>Stage<select value={f.stage} onChange={set('stage')} className={inputCls}>{L.STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
          {field('followUp', f.stage === 'call' ? 'Day of the call' : 'Bring them back on', 'date')}{f.stage === 'call' && field('time', 'Call time, India time', 'time')}
        </div>
        <label className={lbl}>What did they say or need?<textarea rows={3} value={f.said} onChange={set('said')} className={inputCls} /></label>
        <label className={lbl}>Research on them<textarea rows={3} value={f.research} onChange={set('research')} className={inputCls} /></label>
        {match && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F4B183] px-4 py-2"><span>{match.name} is already saved. Same person?</span><button type="button" onClick={() => onOpen(match)} className={quiet}>Open them</button></div>}
        {err && <p role="alert" className={warn}>{err}</p>}
        <div className="flex gap-2"><button disabled={busy} className={primary}>{busy ? 'Saving…' : 'Save lead'}</button><button type="button" onClick={onClose} className={second}>Cancel</button></div>
      </form>
    </>
  );
};
