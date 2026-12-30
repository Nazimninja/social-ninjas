import React, { useEffect, useRef, useState } from 'react';
import { WHATSAPP_URL } from '../../../components/site/settings';
import { answer, ANGLES, DAYS, LIVES, TURN, type Live as Biz } from './words';

/* "Put your name on it." The visitor types a name and picks a business: a Reel, an ad, a chat and a website with that name
   appear on the phone, and all four work. No film is needed, so it also works in Low Power Mode. The name stays in the browser;
   it only leaves it when the visitor presses the WhatsApp button, inside the message they can still change. */
const VIEWS = ['Video', 'Ad', 'AI replies', 'Website'] as const;
type View = 0 | 1 | 2 | 3;
type Msg = { me: boolean; text: string };
const MID = (ANGLES - 1) / 2, src = (b: Biz, k: number) => `${TURN}/${b.id}-${String(k).padStart(2, '0')}.webp`;

/* a picture you can turn with a finger. Sideways turns it, up and down still scrolls the page */
const Turnable: React.FC<{ b: Biz; near: boolean; auto?: boolean; onTurn?: () => void }> = ({ b, near, auto, onTurn }) => {
  const canvas = useRef<HTMLCanvasElement>(null), at = useRef({ k: MID, v: 0, held: false, x: 0, touched: false });
  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d')!, s = at.current;
    if (!near) return;
    let raf = 0, dead = false, last = 0, drawn = -1, began = 0;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, pics: HTMLImageElement[] = [];
    s.k = MID; s.v = 0; s.touched = false;
    const ready = (k: number) => pics[k]?.complete && pics[k].naturalWidth > 0;
    const draw = () => {
      let k = Math.round(Math.max(0, Math.min(ANGLES - 1, s.k)));
      for (let d = 0; d < ANGLES && !ready(k); d++) k = ready(k - d) ? k - d : ready(k + d) ? k + d : k; // the closest one that is there
      if (!ready(k) || k === drawn) return;
      const i = pics[k]; if (c.width !== i.naturalWidth) { c.width = i.naturalWidth; c.height = i.naturalHeight; }
      g.drawImage(i, 0, 0); drawn = k; c.dataset.k = String(k);
    };
    const tick = (t: number) => {
      const dt = Math.min(50, t - (last || t)); last = t;
      if (!s.held) {
        if (Math.abs(s.v) > .0004) { s.k += s.v * dt; s.v *= Math.exp(-dt / 260); if (s.k < 0 || s.k > ANGLES - 1) { s.k = Math.max(0, Math.min(ANGLES - 1, s.k)); s.v = 0; } }
        else if (auto && !s.touched && !calm) { began ||= t; s.k = MID + Math.sin((t - began) / 2600) * (MID - 3); } // it moves a little by itself until somebody takes hold of it
      }
      draw(); raf = requestAnimationFrame(tick);
    };
    /* the middle one first, then outwards */
    const order = [...Array(ANGLES).keys()].sort((x, y) => Math.abs(x - MID) - Math.abs(y - MID));
    (async () => { for (const k of order) { if (dead) return; const i = new Image(); i.src = src(b, k); pics[k] = i; if (k === MID) await i.decode().catch(() => {}); } })();
    const eye = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); last = 0; if (e.isIntersecting) raf = requestAnimationFrame(tick); }); eye.observe(c);
    return () => { dead = true; cancelAnimationFrame(raf); eye.disconnect(); };
  }, [b, near, auto]);
  const s = at.current;
  return <canvas ref={canvas} className="turn" width={585} height={1245} role="img" aria-label={`A small ${b.name.toLowerCase()} scene. Drag sideways to look around.`}
    style={{ backgroundImage: near ? `url(${src(b, MID)})` : undefined }}
    onPointerDown={e => { s.held = true; s.touched = true; s.x = e.clientX; s.v = 0; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* fine without */ } onTurn?.(); }}
    onPointerMove={e => { if (!s.held) return; const d = (e.clientX - s.x) / e.currentTarget.clientWidth * ANGLES * -1.1; s.x = e.clientX; s.k = Math.max(0, Math.min(ANGLES - 1, s.k + d)); s.v = d / 16 * .5; }}
    onPointerUp={() => { s.held = false; }} onPointerCancel={() => { s.held = false; }} />;
};

const Heart = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21S3 15.2 3 8.9A4.9 4.9 0 0 1 12 6a4.9 4.9 0 0 1 9 2.9C21 15.2 12 21 12 21z" /></svg>;

/* only: a business page shows its own kind, without the choice */
const Live: React.FC<{ only?: string }> = ({ only }) => {
  const [b, setB] = useState<Biz>(LIVES.find(x => x.id === only) ?? LIVES[0]), [typed, setTyped] = useState(''), [view, setView] = useState<View>(0), [near, setNear] = useState(false);
  const [line, setLine] = useState(0), [likes, setLikes] = useState<number[]>([]), [turned, setTurned] = useState(false);
  const [chat, setChat] = useState<Msg[]>([]), [writing, setWriting] = useState(false), [offer, setOffer] = useState(false), [text, setText] = useState('');
  const [day, setDay] = useState('Saturday'), [booked, setBooked] = useState('');
  const box = useRef<HTMLElement>(null), log = useRef<HTMLDivElement>(null), timer = useRef(0), greet = useRef(0);
  const name = typed.trim() || b.sample, say = (t: string) => t.replaceAll('{n}', name);

  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); eye.disconnect(); } }, { rootMargin: '60% 0px' });
    eye.observe(box.current!);
    /* the round WhatsApp button would lie on the phone's own buttons */
    const page = box.current!.closest('.sn'), over = new IntersectionObserver(([e]) => page?.classList.toggle('trying', e.isIntersecting), { rootMargin: '-25% 0px -15% 0px' });
    over.observe(box.current!.querySelector('.device')!);
    return () => { over.disconnect(); eye.disconnect(); clearTimeout(timer.current); clearTimeout(greet.current); };
  }, []);
  useEffect(() => { const l = log.current; if (l) l.scrollTop = l.scrollHeight; }, [chat, writing, view]);

  /* the ninja of this part waves or points (components/site/actor.ts listens to his button) */
  const cheer = () => document.querySelector<HTMLButtonElement>('.actor.on button')?.click();
  const pick = (x: Biz) => { clearTimeout(timer.current); setB(x); setLine(0); setChat([]); setWriting(false); setOffer(false); setBooked(''); setDay('Saturday'); setTurned(false); cheer(); };
  const type = (t: string) => { setTyped(t); clearTimeout(greet.current); if (t.trim()) greet.current = window.setTimeout(cheer, 900); };
  const send = (t: string) => {
    const said = t.trim(); if (!said || writing) return;
    setChat(c => [...c, { me: true, text: said }]); setText(''); setWriting(true); setOffer(false);
    timer.current = window.setTimeout(() => {
      const a = answer(b, name, said, day);
      setWriting(false); setChat(c => [...c, { me: false, text: a.text }]); setOffer(!!a.offer); if (a.day) setDay(a.day);
      if (a.time) { setBooked(`${a.day}, ${a.time}`); cheer(); }
    }, 850);
  };
  const book = (d: string, t: string) => { setDay(d); setBooked(`${d}, ${t}`); cheer(); };
  const wa = `${WHATSAPP_URL}?text=${encodeURIComponent(typed.trim() ? `Hi, I tried the example on your website with my business, ${typed.trim()}. I want this for real.` : `Hi, I tried the ${b.name.toLowerCase()} example on your website. I want this for my business.`)}`;

  return (
    <section className="yourname" id="yours" ref={box}>
      <div className="wrap">
        <div className="ask2">
          <h2>Put your name on it.</h2>
          <p className="lead">Type your business name. Then touch everything on the phone. It works.</p>
          <label htmlFor="bizname">Your business name</label>
          <input id="bizname" value={typed} maxLength={26} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="done" placeholder={b.sample} onChange={e => type(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
          {!only && <div className="kindrow" role="group" aria-label="Kind of business">{LIVES.map(x => <button key={x.id} type="button" aria-pressed={x === b} onClick={() => pick(x)}>{x.name}</button>)}</div>}
        </div>

        <div className="device">
          <div className="tabs" role="group" aria-label="What we make">{VIEWS.map((v, i) => <button key={v} type="button" aria-pressed={view === i} onClick={() => setView(i as View)}>{v}</button>)}</div>
          <div className="phone">
            {view === 0 && <div className="scr lv-vid">
              <Turnable b={b} near={near} auto onTurn={() => setTurned(true)} />
              <p className="lv-line" key={`${b.id}${line}`}>{b.lines[line].split(' ').map((w, i) => <span key={i} style={{ animationDelay: `${i * 90}ms` }}>{w} </span>)}</p>
              <span className={`lv-drag${turned ? ' gone' : ''}`} aria-hidden="true">Drag to look around</span>
              <button type="button" className="lv-like" aria-label="Like this video" onClick={() => setLikes(l => [...l.slice(-9), Date.now()])}><Heart />{likes.map(l => <i key={l} style={{ left: `${(l % 7) * 6 - 14}px` }}><Heart /></i>)}</button>
              <div className="lv-by"><b>{name}</b><button type="button" onClick={() => setLine(l => (l + 1) % 3)}>Try another first line</button></div>
            </div>}

            {view === 1 && <div className="scr lv-ad">
              <header><i>{name[0].toUpperCase()}</i><p><b>{name}</b><span>Ad, example</span></p></header>
              <p className="copy">{b.ad}</p>
              <div className="pic"><Turnable b={b} near={near} auto /></div>
              <button type="button" className="cta" onClick={() => { setView(2); if (!chat.length) send(b.asks[0]); }}><span>{b.go}</span><small>Tap it like a customer would</small></button>
            </div>}

            {view === 2 && <div className="scr lv-chat">
              <header><i>{name[0].toUpperCase()}</i><p><b>{name}</b><span>Example chat, answered by AI</span></p></header>
              <div className="log" ref={log} aria-live="polite">
                <p className="us">{say(b.hello)}</p>
                {chat.map((m, i) => <p key={i} className={m.me ? 'me' : 'us'}>{m.text}</p>)}
                {writing && <p className="us dots" aria-label="Writing"><i /><i /><i /></p>}
              </div>
              <div className="quick">{(offer ? b.times : booked ? [] : b.asks.filter(a => !chat.some(m => m.text === a))).map(q => <button type="button" key={q} disabled={writing} onClick={() => send(q)}>{q}</button>)}
                {booked && !writing && <button type="button" onClick={() => setView(3)}>See it in your calendar</button>}</div>
              <form onSubmit={e => { e.preventDefault(); send(text); }}><input value={text} onChange={e => setText(e.target.value)} maxLength={120} aria-label="Write as a customer" placeholder="Write as a customer" autoComplete="off" enterKeyHint="send" /><button aria-label="Send"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21.5 12 3 3.5l0 6.6L15 12 3 13.900z" /></svg></button></form>
            </div>}

            {view === 3 && <div className="scr lv-site">
              <div className="top3"><b>{name}</b><span>Example</span></div>
              <div className="face"><Turnable b={b} near={near} /><h3>{b.site}</h3></div>
              <p>{b.about}</p>
              <div className="cal">{DAYS.map(d => <div key={d}><b>{d.slice(0, 3)}</b>{b.times.map(t => <button type="button" key={t} aria-label={`${d} ${t}`} aria-pressed={booked === `${d}, ${t}`} onClick={() => book(d, t)}>{t}</button>)}</div>)}</div>
              <p className="done" aria-live="polite">{booked ? <><b>{b.what} is booked.</b> {booked}</> : 'Pick a time.'}</p>
            </div>}
          </div>
        </div>

        <div className="want">
          <p>{booked ? <>You just did what your customers would do.</> : <>Four things, one name. Yours.</>}</p>
          <a className="btn" href={wa}>I want this for {typed.trim() || 'my business'}</a>
          <span className="fine">Everything here is an example. We don't save what you type.</span>
          <span className="lane" data-lane="yours" data-enter="pop" data-act="point" data-until="#jobs .set" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};
export default Live;
