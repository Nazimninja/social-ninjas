import React, { useState } from 'react';
import * as L from './lib';
import type { ClientRecord } from './lib';
import { card, Check, ContactLinks, h1, h2, inputCls, lbl, muted, primary, quiet, second, warn } from './ui';

type SetRecord = (clientId: string, key: string, period: string, value: string | null) => Promise<boolean>;

const ClientForm: React.FC<{ initial: any; title: string; money: boolean; onCancel: () => void; onSave: (f: any) => Promise<void> }> = ({ initial, title, money, onCancel, onSave }) => {
  const [form, setForm] = useState<any>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const field = (k: string, label: string, extra: any = {}, clean = (v: string) => v) => <label className={lbl}>{label}<input {...extra} className={inputCls} value={form[k]} onChange={e => setForm({ ...form, [k]: clean(e.target.value) })} /></label>;
  return (
    <form className={`${card} p-[18px] space-y-3.5`} onSubmit={async e => {
      e.preventDefault();
      if (!form.brand_name.trim()) return setErr('Add the client name');
      setBusy(true); setErr('');
      try { await onSave(form); } catch (x: any) { setErr(x.message); setBusy(false); }
    }}>
      <h2 className={h2}>{title}</h2>
      <div className="grid sm:grid-cols-2 gap-3.5">
        {field('brand_name', 'Client or business name')}
        {field('plan_name', 'Service', { placeholder: 'For example, 12 Reels and Meta ads' })}
        {money && field('plan', 'Monthly fee in US dollars', { inputMode: 'decimal' }, v => v.replace(/[^0-9.]/g, ''))}
        {field('target', 'Reels or posts promised each month', { inputMode: 'numeric' }, v => v.replace(/\D/g, '').slice(0, 4))}
        {field('join_date', money ? 'Start date, payment is due on this day each month' : 'Start date', { type: 'date' })}
        {field('email', 'Email')}{field('phone', 'Phone or WhatsApp')}
      </div>
      <label className={lbl}>Notes<textarea rows={2} className={inputCls} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} /></label>
      {err && <p role="alert" className={warn}>{err}</p>}
      <div className="flex gap-2"><button disabled={busy} className={primary}>{busy ? 'Saving…' : 'Save client'}</button><button type="button" onClick={onCancel} className={second}>Cancel</button></div>
    </form>
  );
};

const ClientCard: React.FC<{ c: any; log: ClientRecord[]; logOk: boolean; money: boolean; setRecord: SetRecord; onEdit: () => void; onActive: () => void }> = ({ c, log, logOk, money, setRecord, onEdit, onActive }) => {
  const [busy, setBusy] = useState(false);
  const month = L.dayKey().slice(0, 7), joined = String(c.join_date || '').slice(0, 7);
  const target = Number(L.recordValue(log, c.id, 'target', 'setup')) || 0;
  const delivered = Number(L.recordValue(log, c.id, 'delivered', month)) || 0;
  const steps = L.ONBOARDING.filter(s => L.recordValue(log, c.id, s.id, 'setup')).length;
  const unpaid = L.unpaidMonths(c, log), paidNow = !!L.recordValue(log, c.id, 'paid', month), fee = L.fee(c);
  const write = async (key: string, period: string, value: string | null) => { setBusy(true); await setRecord(c.id, key, period, value); setBusy(false); };
  const row = 'flex flex-wrap items-center justify-between gap-2';
  return (
    <article className={`${card} p-[18px] space-y-4`}>
      <div>
        <h2 className={h2}>{c.brand_name}{!c.active && <span className={`font-normal ${muted}`}>, ended</span>}</h2>
        <p className={`text-sm ${muted}`}>{[c.plan_name || 'No service set', c.join_date && `since ${L.shortDate(String(c.join_date).slice(0, 10))}`, money && (fee ? `$${fee.toLocaleString()} a month` : 'no fee set')].filter(Boolean).join(' · ')}</p>
      </div>
      <div className="flex flex-wrap gap-2"><ContactLinks lead={c} /><button onClick={onEdit} className={second}>Change</button><button onClick={onActive} className={second}>{c.active ? 'Mark ended' : 'Start again'}</button></div>
      {c.active && logOk && (
        <div className="flex flex-wrap gap-x-8 gap-y-5 border-t border-[#22344D] pt-4">
          {money && <div className="flex-[1_1_240px] space-y-2">
            <h3 className={`text-sm ${muted}`}>Payment</h3>
            {!fee && <p>Set a fee to track payments.</p>}
            {unpaid.map(p => <div key={p} className={row}><span className={warn}>{L.monthLabel(p)} due</span><button disabled={busy} onClick={() => write('paid', p, '1')} className={second}>Mark paid</button></div>)}
            {!!fee && paidNow && <div className={row}><span>{L.monthLabel(month)} paid</span><button disabled={busy} onClick={() => write('paid', month, null)} className={quiet}>Undo</button></div>}
            {!!fee && !paidNow && !unpaid.includes(month) && <div className={row}><span>Next due {L.longDay(L.dueDate(c, joined > month ? joined : month))}</span>{joined <= month && <button disabled={busy} onClick={() => write('paid', month, '1')} className={second}>Mark paid</button>}</div>}
          </div>}
          <div className="flex-[1_1_220px] space-y-2">
            <h3 className={`text-sm ${muted}`}>Delivered in {L.monthLabel(month)}</h3>
            <div className={row}><span><b className="text-xl">{delivered}</b>{target ? ` of ${target}` : ', no target set'}</span>
              <span className="flex gap-2"><button aria-label="One less delivered" disabled={busy || !delivered} onClick={() => write('delivered', month, String(delivered - 1))} className={`${second} text-xl`}>−</button><button aria-label="One more delivered" disabled={busy} onClick={() => write('delivered', month, String(delivered + 1))} className={`${second} text-xl`}>+</button></span></div>
            {!!target && <div className="h-2.5 rounded-full bg-[#22344D] overflow-hidden"><div className="h-full bg-[#8DB9DF]" style={{ width: `${Math.min(100, 100 * delivered / target)}%` }} /></div>}
          </div>
          <details className="flex-[1_1_240px]">
            <summary className="min-h-[44px] cursor-pointer"><span className={`text-sm ${muted}`}>Getting started: </span>{steps} of {L.ONBOARDING.length} steps done</summary>
            {L.ONBOARDING.map(s => { const on = !!L.recordValue(log, c.id, s.id, 'setup'); return <Check key={s.id} on={on} disabled={busy} onChange={() => write(s.id, 'setup', on ? null : '1')}><span className={on ? `line-through ${muted}` : ''}>{s.label}</span></Check>; })}
          </details>
        </div>
      )}
      {c.notes && <p className={`whitespace-pre-wrap break-words ${muted}`}>{c.notes}</p>}
    </article>
  );
};

export const Clients: React.FC<{
  clients: any[]; ok: boolean; log: ClientRecord[]; logOk: boolean; money: boolean; income: number; setRecord: SetRecord;
  draft: any; clearDraft: () => void; create: (f: any) => Promise<any>; update: (c: any, f: any) => Promise<void>; onFitNinja?: () => void;
}> = ({ clients, ok, log, logOk, money, income, setRecord, draft, clearDraft, create, update, onFitNinja }) => {
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState('');
  const [err, setErr] = useState('');
  const closeNew = () => { setAdding(false); clearDraft(); };
  const empty = { brand_name: '', plan_name: '', plan: '', target: '', join_date: L.dayKey(), email: '', phone: '', notes: '' };
  const target = (id: string) => L.recordValue(log, id, 'target', 'setup') || '';
  const saveTarget = async (id: string, t: string) => { if (t !== target(id)) await setRecord(id, 'target', 'setup', t || null); };
  const formOf = (c: any) => ({ brand_name: c.brand_name || '', plan_name: c.plan_name || '', plan: c.plan || '', target: target(c.id), join_date: c.join_date || '', email: L.realEmail(c.email) ? c.email : '', phone: c.phone || '', notes: c.notes || '' });
  const active = clients.filter(c => c.active).length;
  if (!ok) return <><h1 className={h1}>Clients</h1><p className={`mt-3 ${warn}`}>The clients did not load. Press refresh at the top.</p></>;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className={h1}>Clients</h1>{!adding && !draft && <button onClick={() => setAdding(true)} className={primary}>Add a client</button>}</div>
      <p className={`mt-1.5 ${muted}`}>{active} active{money ? `. $${income.toLocaleString()} a month, the goal is $${L.TARGET_LOW.toLocaleString()} to $5,000.` : '.'}</p>
      {money && <div className="h-2.5 mt-3 rounded-full bg-[#22344D] overflow-hidden"><div className="h-full bg-[#8DB9DF]" style={{ width: `${Math.min(100, 100 * income / L.TARGET_LOW)}%` }} /></div>}
      {onFitNinja && <button onClick={onFitNinja} className={`${quiet} mt-2`}>Fit Ninja app members</button>}
      {err && <p role="alert" className={`mt-3 ${warn}`}>{err}</p>}
      <div className="space-y-4 mt-5">
        {!logOk && <p className={warn}>Payments and delivery counts did not load. Press refresh before you change anything.</p>}
        {(adding || draft) && <ClientForm key={draft ? 'won' : 'new'} money={money} title={draft ? `Won. Set up ${draft.brand_name} as a client` : 'Add a client'} initial={{ ...empty, ...draft }} onCancel={closeNew}
          onSave={async ({ target: t, ...f }) => { const row = await create(f); closeNew(); await saveTarget(row.id, t); }} />}
        {!clients.length && !adding && !draft && <p className={muted}>No clients yet. When you mark someone Won, their form opens here, already filled in.</p>}
        {[...clients].sort((a, b) => Number(b.active) - Number(a.active)).map(c => editing === c.id
          ? <ClientForm key={c.id} money={money} title={`Change ${c.brand_name}`} initial={formOf(c)} onCancel={() => setEditing('')} onSave={async ({ target: t, ...f }) => { await update(c, f); setEditing(''); await saveTarget(c.id, t); }} />
          : <ClientCard key={c.id} c={c} log={log} logOk={logOk} money={money} setRecord={setRecord} onEdit={() => setEditing(c.id)} onActive={() => { setErr(''); update(c, { active: !c.active }).catch(e => setErr(e.message)); }} />)}
      </div>
    </>
  );
};
