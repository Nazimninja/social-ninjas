// Shared rules for HQ: stages, dates, and how a lead's notes are read.
export const TZ = 'Asia/Kolkata';
export const TARGET_LOW = 3000;

export type Part = 'sales' | 'marketing' | 'clients' | 'money';
export type Person = { id: string; name: string; parts: Part[] };
export type Me = Person & { owner: boolean; people: Person[] };
export const PART_LABEL: Record<Part, string> = { sales: 'Sales', marketing: 'Marketing', clients: 'Clients', money: 'Money figures' };

// ── Stages ──
// `write` is the word stored in the lead table. Older words stay understood, so no stored lead has to change.
export type StageId = 'new' | 'contacted' | 'replied' | 'call' | 'won' | 'lost';
export const STAGES: { id: StageId; label: string; write: string; match: string[] }[] = [
  { id: 'new', label: 'New', write: 'New Inbound', match: ['new inbound', 'new', 'new lead'] },
  { id: 'contacted', label: 'Contacted', write: 'Contacted', match: ['contacted', 'in dialogue', 'sent dm', 'nurture later'] },
  { id: 'replied', label: 'Replied', write: 'Replied', match: ['replied', 'interested', 'hot inbound', 'nazim-handling'] },
  { id: 'call', label: 'Call booked', write: 'Call Booked', match: ['call booked', 'call scheduled', 'demo scheduled', 'proposal sent'] },
  { id: 'won', label: 'Won', write: 'Won', match: ['won', 'closed deal'] },
  { id: 'lost', label: 'Lost', write: 'Lost', match: ['lost', 'closed', 'not a fit'] },
];
export const stageOf = (status?: string): StageId => {
  const s = (status || '').toLowerCase().trim();
  return STAGES.find(st => st.match.includes(s))?.id || 'new';
};
export const stageMeta = (id: StageId) => STAGES.find(s => s.id === id)!;

// ── Dates (India time) ──
export const dayKey = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: TZ });
export const shiftDay = (key: string, n: number) => { const d = new Date(`${key}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const addDays = (n: number) => shiftDay(dayKey(), n);
export const weekdayOf = (key: string) => new Date(`${key}T00:00:00Z`).getUTCDay();
export const weekStart = () => shiftDay(dayKey(), -((weekdayOf(dayKey()) + 6) % 7));
export const shortDate = (key = dayKey()) => new Date(`${key}T12:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', day: 'numeric', month: 'short' });
export const longDay = (key: string) => new Date(`${key}T12:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
export const dayLabel = (key: string) => key === dayKey() ? 'Today' : key === addDays(1) ? 'Tomorrow' : key === addDays(-1) ? 'Yesterday' : longDay(key);
export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
export const monthLabel = (p: string) => new Date(`${p}-15T00:00:00Z`).toLocaleDateString('en-IN', { timeZone: 'UTC', month: 'long', year: 'numeric' });
export const waited = (iso: string) => {
  const h = Math.max(0, (Date.now() - new Date(iso).getTime()) / 3600000);
  const say = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  return h < 1 ? say(Math.max(1, Math.round(h * 60)), 'minute') : h < 48 ? say(Math.round(h), 'hour') : say(Math.round(h / 24), 'day');
};
// next_follow_up holds a day (stored as midnight UTC) or, for a call, a day and time. Times are stored
// with 1 second, so a real time can always be told apart from a plain day.
const hasTime = (v: string) => v.length > 10 && !/T00:00:00/.test(v);
export const followDay = (l: any): string => { const v = String(l.next_follow_up || ''); return !v ? '' : hasTime(v) ? dayKey(new Date(v)) : v.slice(0, 10); };
export const followTime = (l: any): string => { const v = String(l.next_follow_up || ''); return v && hasTime(v) ? fmtTime(v) : ''; };
export const callAt = (day: string, time?: string) => day && time ? `${day}T${time}:01+05:30` : day;
export const sayWhen = (v: string) => { const l = { next_follow_up: v }, t = followTime(l); return `${dayLabel(followDay(l))}${t ? ` at ${t}` : ''}`; };

// ── Lead details ──
export const isWebsiteLead = (l: any) => /main-contact-page|waitlist-|socialninjas\.in|website/i.test(l.source || '');
export const isAgencyLead = (l: any) => !/fitninja|membership/i.test(l.source || '') && !['active member', 'paid pro member', 'cancelled'].includes((l.status || '').toLowerCase());
const text = (l: any) => `${l.notes || ''}\n${l.message || ''}`;
export const igHandle = (l: any): string => ((text(l).match(/Instagram:\s*@([A-Za-z0-9._]+)/) || String(l.source || '').match(/@([A-Za-z0-9._]+)/) || String(l.website || '').match(/instagram\.com\/([A-Za-z0-9._]+)/) || [])[1] || '').replace(/\.+$/, '');
export const waDigits = (p?: string) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 10 ? '91' + d : d; };
export const realEmail = (e?: string) => !!e && /@/.test(e) && !/@(instagram|reddit)\.lead$|^lead@socialninjas\.in$|^no-email\+/i.test(e);
export const firstLine = (t?: string, n = 140) => { const s = String(t || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n).trimEnd() + '…' : s; };
export const leadAbout = (l: any) => {
  const field = (name: string) => (text(l).match(new RegExp(`${name}:\\s*([^|\\n]+)`)) || [])[1]?.trim();
  const ig = igHandle(l);
  return [field('Niche'), field('Country'), isWebsiteLead(l) ? 'Website form' : ig ? `@${ig}` : l.source].filter(Boolean).join(' · ');
};

// ── Notes ──
// Notes hold two things: research (free text) and dated entries added by HQ or Muse:
//   [23 Dec · Nazim] something happened
//   [Outreach · Instagram DM · 23 Dec, 12:06 pm]: "message"
export type Entry = { when: string; by: string; text: string };
export const readNotes = (notes?: string): { research: string; entries: Entry[] } => {
  const research: string[] = [], entries: Entry[] = [];
  let cur: Entry | null = null;
  for (const line of String(notes || '').split('\n')) {
    const a = line.match(/^\[(\d{1,2} [A-Za-z]{3,4}) · ([^\]]+)\]\s*(.*)$/);
    const b = line.match(/^\[(?:Outreach|Message|Activity) · ([^\]·]+) · ([^\]]+)\]:?\s*(.*)$/);
    if (a) entries.push(cur = { when: a[1], by: a[2], text: a[3] });
    else if (b) entries.push(cur = { when: b[2].split(',')[0], by: b[1].trim(), text: b[3] });
    else if (cur) cur.text += `\n${line}`;
    else research.push(line);
  }
  entries.forEach(e => { e.text = e.text.trim(); });
  return { research: research.join('\n').trim(), entries };
};
export const SENT = 'Replied to them';
export const NUDGED = 'Nudged them';
// Drops the parts HQ writes by itself, leaving only what a person typed.
const typed = (t: string) => t.replace(/^(?:(?:Stage → [^·\n]*|Follow up \d{4}-\d{2}-\d{2}(?: \d{2}:\d{2})?|Replied to them|Nudged them|Undone[^·\n]*)(?: · |$))+/, '').trim();
const QUOTE = /(?:reply received|replied|answered|they said|they wrote)[^"“'\n]{0,60}(?:"([^"\n]+)"|“([^”\n]+)”|'(.+?)'(?=[\s.,)]|$))/gi;

// The last thing this person told us, or failing that our latest note about them.
export const lastWords = (l: any): { label: string; text: string } | null => {
  if (isWebsiteLead(l) && l.message) return { label: 'They wrote', text: l.message };
  const { entries } = readNotes(l.notes);
  for (const e of [...entries].reverse()) {
    const said = e.text.match(/They said:\s*([\s\S]+)$/);
    if (said) return { label: `They said, ${e.when}`, text: said[1].trim() };
    const q = [...e.text.matchAll(QUOTE)].pop();
    if (q) return { label: `They said, ${e.when}`, text: q[1] || q[2] || q[3] };
  }
  const note = [...entries].reverse().find(e => typed(e.text));
  return note ? { label: `Latest note, ${note.when}`, text: typed(note.text).replace(/^"|"$/g, '') } : null;
};

export type Kind = 'fresh' | 'replied' | 'call' | 'nudge';
export const actionKind = (l: any, today: string): Kind | null => {
  const stage = stageOf(l.status), due = followDay(l);
  if (isWebsiteLead(l) && (stage === 'new' || /hot inbound/i.test(l.status || ''))) return !due || due <= today ? 'fresh' : null;
  if (stage === 'replied') return !due || due <= today ? 'replied' : null;
  if (stage === 'call') return !due || due <= today ? 'call' : null;
  if (stage === 'contacted' && due && due <= today) return 'nudge';
  return null;
};
const waitingOnThem = (l: any) => {
  const last = readNotes(l.notes).entries.filter(e => new RegExp(`${SENT}|${NUDGED}|We sent:|They said:|reply received`, 'i').test(e.text)).pop();
  return last && new RegExp(`${SENT}|${NUDGED}|We sent:`).test(last.text) && !/They said:/.test(last.text) ? last.when : '';
};
export const whyNow = (l: any, kind: Kind): string => {
  const due = followDay(l), late = due && due < dayKey() ? `, due since ${shortDate(due)}` : '';
  const quiet = waitingOnThem(l);
  if (kind === 'fresh') return `New website enquiry, waiting ${waited(l.created_at)}`;
  if (kind === 'call') return due === dayKey() ? (followTime(l) ? `Call today at ${followTime(l)} India time` : 'Call or next step is today') : `Call stage${late || ', no date set'}`;
  if (quiet) return `We wrote on ${quiet}, no answer since${late}`;
  return kind === 'nudge' ? `Follow-up${late || ' is due today'}` : `They answered us${late}`;
};
export const TODO_TEXT: Record<Kind, string> = {
  fresh: 'answer them and offer two call times.',
  replied: 'read what they said, answer it, then offer a call.',
  call: 'have the call, or ask if they are ready to start.',
  nudge: 'send one short, friendly message.',
};
export const nextStep = (l: any): string => {
  const s = stageOf(l.status), due = followDay(l);
  if (s === 'won' || s === 'lost') return '';
  const k = actionKind({ ...l, next_follow_up: null }, dayKey());
  if (k === 'fresh') return 'Answer and offer a call';
  if (s === 'replied') return waitingOnThem(l) ? 'Check in again' : 'Answer them, offer a call';
  if (s === 'call') return 'Call, or ask if they are ready';
  if (s === 'contacted') return due ? 'Send a short follow-up' : 'Waiting for an answer';
  return 'Send the first message';
};

// ── Tasks ──
export type Todo = { id: string; title: string; due: string; time?: string; repeat?: string; day?: number; area?: string; note?: string; link?: string; doneOn?: string; prevDue?: string; who?: string; by?: string };
export const REPEATS: Record<string, string> = { '': 'Does not repeat', daily: 'Every day', weekdays: 'Monday to Friday', weekly: 'Every week', monthly: 'Every month' };
// The first repeat after today, so a missed task is done once and does not pile up.
export const nextDue = (t: Todo): string => {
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
  do { d = shiftDay(d, t.repeat === 'weekly' ? 7 : 1); } while (d <= today || (t.repeat === 'weekdays' && [0, 6].includes(weekdayOf(d))));
  return d;
};
export const byDue = (a: Todo, b: Todo) => `${a.due} ${a.time || '99'}`.localeCompare(`${b.due} ${b.time || '99'}`);

export type Job = { id: string; label: string; time?: string };
export const routineFor = (key: string): Job[] => {
  const wd = weekdayOf(key);
  return [
    { id: 'brief', label: 'Read the morning brief', time: '09:15' },
    { id: 'muse_decisions', label: "Answer Muse's decision list", time: '11:00' },
    { id: 'dm_taps', label: "Tap Muse's Instagram approvals", time: '11:00' },
    { id: 'videos', label: 'Personal message to your best leads, up to 3', time: '11:30' },
    { id: 'collab', label: 'Accept the collab and reply to comments', time: 'Evening' },
    ...(wd === 3 ? [{ id: 'approve_week', label: "Look at next week's posts and say yes", time: '10 minutes' }] : []),
    ...(wd === 5 ? [{ id: 'muse_numbers', label: "Look at Muse's weekly numbers, change one thing", time: '10 minutes' }] : []),
    ...(wd === 6 ? [{ id: 'one_line', label: 'Optional: film one line from the script', time: '5 minutes' }] : []),
    ...(wd === 1 && Number(key.slice(8)) <= 7 ? [{ id: 'money', label: 'Monthly check: income, ad spend, best post, best lead source' }] : []),
  ];
};

// ── Posts ──
export const BRANDS: Record<string, string> = { 'social-ninjas': "Social Ninja's", 'nazim-ninja': 'Nazim Ninja', 'vice-vault': 'Vice Vault', '9th-gear': '9th Gear' };
// The weekly plan. Keep in step with SLOTS in _hq/content/calendar.cjs. days: 0 = Sunday.
export const SLOTS: { time: string; brand: string; label: string; days: number[]; byHand?: boolean }[] = [
  { time: '09:30', brand: 'nazim-ninja', label: 'LinkedIn post', days: [1, 2, 3, 4, 5] },
  { time: '10:00', brand: 'nazim-ninja', label: 'LinkedIn video', days: [6, 0] },
  { time: '11:00', brand: 'social-ninjas', label: 'LinkedIn Page post', days: [2, 4, 6], byHand: true },
  { time: '13:00', brand: 'social-ninjas', label: 'Facebook and YouTube video', days: [1, 2, 3, 4, 5, 6] },
  { time: '17:00', brand: 'nazim-ninja', label: 'Business reel', days: [1, 2, 3, 4, 5, 6] },
  { time: '19:00', brand: 'vice-vault', label: 'Video', days: [1, 3, 5, 0] },
  { time: '19:00', brand: 'vice-vault', label: 'Graphic', days: [2, 6] },
  { time: '22:00', brand: 'nazim-ninja', label: 'Lifestyle reel', days: [1, 2, 3, 4, 5, 6] },
];
export const emptySlots = (queue: any[], key: string) => SLOTS
  .filter(s => !s.byHand && s.days.includes(weekdayOf(key)) && new Date(`${key}T${s.time}:00+05:30`).getTime() > Date.now())
  .filter(s => !queue.some(p => p.brand_id === s.brand && dayKey(new Date(p.scheduled_at)) === key && fmtTime(p.scheduled_at) === s.time));
const PLATFORMS: Record<string, string> = { youtube: 'YouTube', linkedin: 'LinkedIn', tiktok: 'TikTok' };
export const platform = (p: string) => PLATFORMS[p] || p.charAt(0).toUpperCase() + p.slice(1).replace(/_/g, ' ');
// Failures where the platform may have taken the post although we never got its answer.
export const mayBeOut = (error?: string) => /run stopped|time[d ]*out|ETIMEDOUT|ECONNRESET|socket hang up|HTTP 5\d\d|status code 5\d\d/i.test(error || '');
export const canRetry = (p: any) => postFailed(p) && Date.now() - new Date(p.scheduled_at).getTime() < 3 * 86400000 && (p.post_deliveries || []).some((d: any) => d.status === 'failed');
export const postFailed = (p: any) => ['failed', 'partial'].includes(p.status);

// ── Clients ──
export type ClientRecord = { client_id: string; key: string; value: string; period: string; at?: string };
export const ONBOARDING = [
  { id: 'onboard_scope', label: 'Scope and price agreed in writing' },
  { id: 'onboard_payment', label: 'First payment received' },
  { id: 'onboard_access', label: 'Got access (Instagram, Meta ads)' },
  { id: 'onboard_assets', label: 'Got logo, photos and brand details' },
  { id: 'onboard_kickoff', label: 'Kickoff call done' },
  { id: 'onboard_plan', label: "First month's plan approved" },
];
export const fee = (c: any) => parseFloat(c.plan) || 0;
export const recordValue = (log: ClientRecord[], clientId: string, key: string, period: string) =>
  log.find(r => r.client_id === clientId && r.key === key && r.period === period)?.value;

// Due on the start date's day each month (a 31st start is due on the 30th in short months).
export const dueDate = (c: any, period: string) => {
  const [y, m] = period.split('-').map(Number);
  const day = Math.min(Number(String(c.join_date || '').slice(8, 10)) || 1, new Date(Date.UTC(y, m, 0)).getUTCDate());
  return `${period}-${String(day).padStart(2, '0')}`;
};
// Months due and unpaid. Months before the client was added to HQ are not counted.
export const unpaidMonths = (c: any, log: ClientRecord[]): string[] => {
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
export const clientWork = (c: any, log: ClientRecord[]): { id: string; label: string }[] => {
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
