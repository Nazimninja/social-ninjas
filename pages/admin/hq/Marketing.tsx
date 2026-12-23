import React, { useState } from 'react';
import * as L from './lib';
import { h1, muted, pill, second, warn } from './ui';

const stateOf = (p: any) => L.postFailed(p) ? 'Fix' : ({ done: 'Posted', draft: 'Paused', scheduled: 'Ready', publishing: 'Sending' } as any)[p.status] || p.status;

export const Marketing: React.FC<{ queue: any[]; ok: boolean; onToggle: (p: any) => Promise<void>; onRetry: (p: any) => Promise<boolean> }> = ({ queue, ok, onToggle, onRetry }) => {
  const [brand, setBrand] = useState('all');
  const [busy, setBusy] = useState('');
  const today = L.dayKey();
  const keys = Array.from({ length: 16 }, (_, i) => L.shiftDay(today, i - 2));
  const days = keys.map(key => ({
    key,
    posts: queue.filter(p => L.dayKey(new Date(p.scheduled_at)) === key && (brand === 'all' || p.brand_id === brand)),
    empty: L.emptySlots(queue, key).filter(s => brand === 'all' || s.brand === brand),
  })).filter(d => d.posts.length || d.empty.length);
  const failed = queue.filter(p => L.postFailed(p) && keys.includes(L.dayKey(new Date(p.scheduled_at)))).length;
  const gaps = keys.filter(k => k >= today && k <= L.addDays(6)).reduce((n, k) => n + L.emptySlots(queue, k).length, 0);
  const n = (c: number, w: string) => `${c} ${w}${c === 1 ? '' : 's'}`;
  if (!ok) return <><h1 className={h1}>Marketing</h1><p className={`mt-3 ${warn}`}>The posts did not load. Press refresh at the top.</p></>;
  return (
    <>
      <h1 className={h1}>Marketing</h1>
      <p className={`mt-1.5 ${muted}`}>{gaps ? `${n(gaps, 'empty slot')} to fill in the next 7 days.` : 'Every slot is filled for the next 7 days.'} {failed ? `${n(failed, 'post')} to fix.` : 'No posts to fix.'}</p>
      <div className="flex flex-wrap gap-2 my-[18px]">
        {[['all', 'All brands'], ...Object.entries(L.BRANDS)].map(([id, label]) => <button key={id} aria-pressed={brand === id} onClick={() => setBrand(id)} className={pill(brand === id)}>{label}</button>)}
      </div>
      {!days.length && <p className={muted}>Nothing planned for this brand.</p>}
      {days.map(d => (
        <section key={d.key} className="flex flex-wrap gap-x-5 gap-y-2 py-4 border-t border-[#22344D]">
          <h2 className={`w-28 shrink-0 font-bold ${d.key === today ? 'text-[#8DB9DF]' : ''}`}>{L.dayLabel(d.key)}</h2>
          <div className="flex-[1_1_300px] min-w-0 space-y-2">
            {[...d.posts.map(p => ({ t: L.fmtTime(p.scheduled_at), p, s: null as any })), ...d.empty.map(s => ({ t: s.time, p: null as any, s }))].sort((a, b) => a.t.localeCompare(b.t)).map(x => x.p ? (
              <div key={x.p.id} className={`flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 rounded-xl bg-[#111C2D] border ${L.postFailed(x.p) ? 'border-[#F4B183]' : 'border-[#22344D]'}`}>
                <b className="w-12 shrink-0">{x.t}</b>
                <div className="flex-[1_1_180px] min-w-0">
                  <p className="break-words">{L.firstLine(x.p.title || x.p.caption, 110) || 'No caption'}</p>
                  <p className={`text-sm ${muted}`}>{L.BRANDS[x.p.brand_id] || x.p.brand_id}, {x.p.media_type}</p>
                  {!!x.p.post_deliveries?.length && <p className="flex flex-wrap gap-x-3 text-sm">{x.p.post_deliveries.map((v: any) => v.post_url
                    ? <a key={v.platform} href={v.post_url} target="_blank" rel="noreferrer" className="inline-flex items-center min-h-[36px] text-[#8DB9DF] underline">{L.platform(v.platform)}</a>
                    : <span key={v.platform} className={`inline-flex items-center min-h-[36px] ${v.status === 'failed' ? warn : muted}`}>{L.platform(v.platform)}: {v.status}</span>)}</p>}
                  {x.p.post_deliveries?.filter((v: any) => v.error).map((v: any) => <p key={v.platform} className={`text-sm break-words ${warn}`}>{L.platform(v.platform)}: {L.firstLine(v.error, 160)}</p>)}
                </div>
                <b className={L.postFailed(x.p) || x.p.status === 'draft' ? warn : x.p.status === 'scheduled' ? 'text-[#8DB9DF]' : ''}>{stateOf(x.p)}</b>
                {L.canRetry(x.p) && <button disabled={busy === x.p.id} onClick={async () => { setBusy(x.p.id); await onRetry(x.p); setBusy(''); }} className={second}>Try again</button>}
                {['scheduled', 'draft'].includes(x.p.status) && new Date(x.p.scheduled_at).getTime() > Date.now() &&
                  <button disabled={busy === x.p.id} onClick={async () => { setBusy(x.p.id); await onToggle(x.p); setBusy(''); }} className={second}>{x.p.status === 'draft' ? 'Resume' : 'Pause'}</button>}
              </div>
            ) : (
              <div key={`${x.t}${x.s.brand}`} className="flex flex-wrap items-center gap-x-4 px-4 py-3 rounded-xl border border-dashed border-[#F4B183]">
                <b className="w-12 shrink-0">{x.t}</b><div className="flex-[1_1_180px]"><p>Nothing planned</p><p className={`text-sm ${muted}`}>{L.BRANDS[x.s.brand]}, {x.s.label}</p></div><b className={warn}>Fill</b>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
};
