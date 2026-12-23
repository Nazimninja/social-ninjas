import React, { useCallback, useEffect, useState } from 'react';
import * as L from './lib';
import type { Part, Person } from './lib';
import { card, Check, h1, h2, inputCls, lbl, muted, primary, quiet, second, warn } from './ui';

type Member = Person & { active: boolean; lastSeen: string | null; doneThisWeek: number };
const ALL = Object.keys(L.PART_LABEL) as Part[];

const PartTicks: React.FC<{ value: Part[]; onChange: (p: Part[]) => void }> = ({ value, onChange }) => (
  <fieldset><legend className={`text-sm ${muted}`}>What they can open</legend>
    {ALL.map(p => <Check key={p} on={value.includes(p)} onChange={() => {
      const next = value.includes(p) ? value.filter(x => x !== p) : [...value, p];
      onChange(next);
    }}>{L.PART_LABEL[p]}{p === 'money' && <span className={`block text-[13px] ${muted}`}>Fees, payments and income. Works together with Clients.</span>}</Check>)}
  </fieldset>
);

// The login is shown once. Only a scrambled copy is stored, so it can be replaced but never read back.
const LoginShown: React.FC<{ name: string; login: string; onDone: () => void }> = ({ name, login, onDone }) => {
  const [msg, setMsg] = useState('');
  return (
    <div role="status" className="rounded-2xl border border-[#8DB9DF] bg-[#152A45] p-[18px] space-y-3">
      <h2 className={h2}>{name}'s login</h2>
      <p>Send this to {name} only. It is shown once.</p>
      <p className="bg-[#0B111D] rounded-xl px-3.5 py-3 font-mono text-sm break-all select-all">{login}</p>
      <p className={`text-sm ${muted}`}>They open socialninjas.in/admin and paste it in.</p>
      <div className="flex flex-wrap gap-2"><button className={primary} onClick={() => navigator.clipboard.writeText(login).then(() => setMsg('Copied'), () => setMsg('Could not copy. Select the login and copy it.'))}>Copy login</button><button className={second} onClick={onDone}>I have saved it</button></div>
      {msg && <p className="text-sm">{msg}</p>}
    </div>
  );
};

export const Team: React.FC<{ api: (path: string, init?: RequestInit) => Promise<any>; onSeeAs: (p: Person) => void; onChanged: () => void }> = ({ api, onSeeAs, onChanged }) => {
  const [team, setTeam] = useState<Member[] | null>(null);
  const [err, setErr] = useState('');
  const [shown, setShown] = useState<{ name: string; login: string } | null>(null);
  const [name, setName] = useState('');
  const [parts, setParts] = useState<Part[]>(['sales']);
  const [editing, setEditing] = useState<{ id: string; parts: Part[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api(`/api/data?resource=team&from=${L.weekStart()}`).then(setTeam, e => setErr(e.message)), [api]);
  useEffect(() => { load(); }, [load]);
  const run = async (f: () => Promise<void>) => { setBusy(true); setErr(''); try { await f(); onChanged(); await load(); } catch (e: any) { setErr(e.message); } setBusy(false); };
  const patch = (p: Member, body: any) => run(async () => {
    const r = await api(`/api/data?resource=team&id=${p.id}`, { method: 'PATCH', body: JSON.stringify(body) });
    setEditing(null);
    if (r.login) setShown({ name: p.name, login: r.login });
  });
  const row = 'py-4 border-b border-[#22344D]';
  return (
    <>
      <h1 className={h1}>Team</h1>
      <p className={`mt-1.5 mb-5 ${muted}`}>Everyone has their own login and sees only their part.</p>
      {err && <p role="alert" className={`mb-4 ${warn}`}>{err}</p>}
      {shown && <div className="mb-6"><LoginShown {...shown} onDone={() => setShown(null)} /></div>}
      <div className="flex flex-wrap items-start gap-7">
        <section className="flex-[999_1_440px] min-w-0 border-t border-[#22344D]">
          <div className={row}><b className="text-[17px]">Nazim</b> <span className={muted}>Owner</span><p className={muted}>Sees everything, and is the only one who can change the team.</p></div>
          {team?.map(p => (
            <div key={p.id} className={row}>
              <b className="text-[17px] break-words">{p.name}</b>{!p.active && <span className={warn}> Login is off</span>}
              <p>Sees: {['Today', ...ALL.filter(x => p.parts.includes(x)).map(x => L.PART_LABEL[x])].join(', ')}</p>
              <p className={`text-sm ${muted}`}>{p.doneThisWeek} done this week. {p.lastSeen ? `Last here ${L.dayLabel(p.lastSeen).toLowerCase()}.` : 'Has not signed in yet.'}</p>
              {editing?.id === p.id ? (
                <div className="mt-2 space-y-2"><PartTicks value={editing.parts} onChange={v => setEditing({ id: p.id, parts: v })} />
                  <div className="flex flex-wrap gap-2"><button disabled={busy || !editing.parts.length} onClick={() => patch(p, { parts: editing.parts })} className={primary}>Save</button><button onClick={() => setEditing(null)} className={second}>Cancel</button>
                    <button disabled={busy} onClick={() => { if (window.confirm(`Make a new login for ${p.name}? The old one stops working.`)) patch(p, { new_login: true }); }} className={quiet}>Make a new login</button></div></div>
              ) : (
                <div className="flex flex-wrap gap-2 mt-2">
                  <button onClick={() => onSeeAs(p)} className={second}>See HQ as them</button>
                  <button onClick={() => setEditing({ id: p.id, parts: p.parts })} className={second}>Change</button>
                  <button disabled={busy} onClick={() => patch(p, { active: !p.active })} className={second}>{p.active ? 'Turn off login' : 'Turn login on'}</button>
                </div>
              )}
            </div>
          ))}
          {!team && !err && <p className={`py-4 ${muted}`}>Loading…</p>}
          {team && !team.length && <p className={`py-4 ${muted}`}>Nobody else yet. Add your first person.</p>}
        </section>
        <form className={`flex-[1_1_300px] min-w-0 ${card} p-[18px] space-y-3`} onSubmit={e => {
          e.preventDefault();
          run(async () => {
            const r = await api('/api/data?resource=team', { method: 'POST', body: JSON.stringify({ name, parts }) });
            setShown({ name: r.name, login: r.login }); setName(''); setParts(['sales']);
          });
        }}>
          <h2 className={h2}>Add a person</h2>
          <label className={lbl}>Name<input required maxLength={30} value={name} onChange={e => setName(e.target.value)} className={inputCls} /></label>
          <PartTicks value={parts} onChange={setParts} />
          <button disabled={busy || !parts.length} className={`${primary} w-full`}>Create their login</button>
        </form>
      </div>
    </>
  );
};
