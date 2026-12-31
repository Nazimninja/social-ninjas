/* The ninja goes down through the house with the visitor's scrolling. Where the page is decides which picture of his slide is
   shown: scroll slowly and he slides slowly, stop and he hangs on the rope, scroll back and he goes up again. When he stands in a
   room he does its job (a film) and waits there. This only watches the page, it never moves or holds it.
   The slide needs no film, so it also works where films may not start by themselves. The pictures of one room are one file,
   made by film-source/v7/ride.py: public/ride-1. When they change, use a new folder name here, in _headers and in _routes.json.
   startRide() returns a function that undoes everything. */
import { calm, offer, settled } from '../../components/site/films';
import { TALL } from '../../components/site/settings';
import { makeFilm } from './film';
import { guide } from './guide';
import { HOUSE, TIMES } from './rooms';

const RIDE = '/ride-1';
const cut = (x: number) => Math.min(1, Math.max(0, x));

/* the pictures of one room. Only the ones around the picture on the screen are kept unpacked */
type Head = { box: [number, number, number, number]; down: number; t: number; at: [number, number][] };
async function open(url: string, signal: AbortSignal) {
  const r = await fetch(url, { signal }); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const all = await r.arrayBuffer(), n = new DataView(all).getUint32(0, true), head: Head = JSON.parse(new TextDecoder().decode(new Uint8Array(all, 4, n))), from = 4 + n;
  const ready = new Map<number, ImageBitmap>(), busy = new Set<number>(); let mid = 0, shut = false;
  const get = (i: number, then: () => void) => {
    if (i < 0 || i >= head.at.length || ready.has(i) || busy.has(i)) return;
    busy.add(i); const [a, len] = head.at[i];
    createImageBitmap(new Blob([new Uint8Array(all, from + a, len)], { type: 'image/webp' })).then(b => { busy.delete(i); if (shut || Math.abs(i - mid) > 14) b.close(); else { ready.set(i, b); then(); } }).catch(() => busy.delete(i));
  };
  return {
    head,
    /* the picture i, or the nearest one that is there */
    near(i: number, then: () => void) {
      mid = i; get(i, then); for (let d = 1; d < 9; d++) { get(i + d, then); get(i - d, then); }
      ready.forEach((b, k) => { if (Math.abs(k - i) > 14) { b.close(); ready.delete(k); } });
      for (let d = 0; d < 14; d++) for (const k of [i - d, i + d]) { const b = ready.get(k); if (b) return { b, k }; }
      return null;
    },
    end() { shut = true; ready.forEach(b => b.close()); ready.clear(); },
  };
}

export function startRide(root: HTMLElement): () => void {
  const gone = new AbortController(), signal = gone.signal, net = (navigator as any).connection as { saveData?: boolean } | undefined;
  const house = root.querySelector<HTMLElement>('#house'), hero = root.querySelector<HTMLElement>('.hero'); if (!house) return () => {};
  const tall = matchMedia(TALL).matches, shape = tall ? 'p' : 'w', W = tall ? 779 : 1536, H = tall ? 859 : 960;
  const bubbles = [...house.querySelectorAll<HTMLElement>('.late p')], night = house.querySelector<HTMLElement>('.late');
  const rooms = [...house.querySelectorAll<HTMLElement>('[data-room]')].map((el, i, all) => ({
    i, el, id: el.dataset.room!, set: el.querySelector<HTMLElement>('.set')!, box: el.querySelector<HTMLElement>('.shots')!, last: i === all.length - 1,
    canvas: null as HTMLCanvasElement | null, pics: null as Awaited<ReturnType<typeof open>> | null, asked: false, film: null as ReturnType<typeof makeFilm> | null, state: '', drawn: -1, done: false,
  }));
  type R = typeof rooms[number];
  rooms.forEach(r => { r.box.classList.remove('on'); r.box.replaceChildren(); delete r.el.dataset.now; }); // it can start a second time (films.ts)
  if (calm() || net?.saveData) return () => {};
  let paused = false, noFilms = false, at = 0, last = 0, raf = 0, talk = 0, began = false, here = -1, turn = 0;

  /* ---- the room behind him: before the job, after it, or with him in it ---- */
  const back = (r: R, s: 'before' | 'after' | 'full') => {
    if (r.state === s) return; r.state = s;
    const img = new Image(), old = [...r.box.querySelectorAll('img')]; img.alt = '';
    img.src = s === 'full' ? `${HOUSE}/${r.id}-${tall ? 'p' : 'w-1920'}.webp` : `${HOUSE}/${r.id}-${s === 'after' && r.last ? 'before' : s}-${shape}.webp`;
    img.decode().catch(() => {}).then(() => { if (r.state !== s || signal.aborted) return; r.box.prepend(img); old.length && img.animate?.([{ opacity: 0 }, { opacity: 1 }], 180); if (old.length) old[old.length - 1].after(img); r.box.classList.add('on'); setTimeout(() => old.forEach(o => o.remove()), 200); });
  };
  const load = (r?: R) => {
    if (!r || r.asked) return; r.asked = true;
    const c = r.canvas ??= document.createElement('canvas'); c.width = W; c.height = H; c.style.zIndex = '900'; r.box.append(c);
    open(`${RIDE}/${r.id}-${shape}.bin`, signal).then(p => { r.pics = p; tick(); }).catch(() => { r.asked = false; });
  };
  const drop = (r: R) => { r.pics?.end(); r.pics = null; r.asked = false; r.drawn = -1; r.canvas?.remove(); r.canvas = null; r.film?.end(); r.film = null; };

  /* ---- one picture of his slide ---- */
  const draw = (r: R, i: number) => {
    if (!r.pics || !r.canvas) return false;
    const got = r.pics.near(i, tick); if (!got) return false;
    if (r.drawn !== got.k) { const g = r.canvas.getContext('2d')!, [x, y, w, h] = r.pics.head.box; g.clearRect(0, 0, W, H); g.drawImage(got.b, x * W, y * H, w * W, h * H); r.drawn = got.k; }
    r.canvas.style.visibility = 'visible'; return true;
  };
  const wipe = (r: R) => { if (r.canvas) r.canvas.style.visibility = 'hidden'; };

  /* ---- he stands in the room: his job once, then he waits ---- */
  const words = () => {
    talk = 0; const r = rooms[here], v = r?.film?.current(); if (!r || r.id !== 'replies') return;
    if (r.done || noFilms) { bubbles.forEach(b => b.classList.add('on')); return; }
    if (v) bubbles.forEach((b, i) => b.classList.toggle('on', v.currentTime >= TIMES.msg[i])); talk = requestAnimationFrame(words);
  };
  const work = async (r: R) => {
    const mine = ++turn; here = r.i; r.el.dataset.now = 'here'; night?.classList.remove('out');
    if (noFilms) { back(r, 'full'); r.done = true; words(); setTimeout(() => { if (here === r.i) wipe(r); }, 260); return; }
    const f = r.film ??= makeFilm(r.box, tall, signal, HOUSE), ok = () => { const yes = mine === turn && !signal.aborted; if (!yes && here !== r.i) hide(r); return yes; };
    try {
      const wait = async () => { if (ok() && await f.show(`${r.id}-loop`, { loop: true }) && ok()) { wipe(r); r.box.classList.add('on'); if (paused || document.hidden) f.hold(true); } };
      if (r.done) { words(); await wait(); return; }
      if (!talk) talk = requestAnimationFrame(words);
      if (!await f.show(`${r.id}-in`, { at: r.pics?.head.t ?? 0 }) || !ok()) return;
      wipe(r); r.box.classList.add('on'); if (paused || document.hidden) f.hold(true);
      f.get(`${r.id}-loop`).catch(() => {});
      f.current()!.onended = () => { if (ok()) { r.done = true; words(); wait().catch(() => {}); } };
    } catch (e) { if ((e as Error).name === 'NotAllowedError') { noFilms = true; offer(); if (ok()) work(r); } }
  };
  const hide = (r: R) => { const v = r.film?.current(); if (v) { v.pause(); v.style.visibility = 'hidden'; } }; // a film that came too late goes too
  const rest = (r: R) => { turn++; here = -1; hide(r); if (r.id === 'replies') night?.classList.add('out'); };

  /* ---- where he is: 0 not here yet, 1 standing in room 0, 2 in the hole of room 0, 3 standing in room 1 ... ---- */
  const goal = () => {
    const h = innerHeight; let g = 0, floor = -1e9;
    for (const r of rooms) {
      const b = r.set.getBoundingClientRect(), stop = Math.max(h * .06, h * .96 - b.height), start = Math.max(Math.min(h * .9, h * .54 + (floor > -1e8 ? b.top - floor : h * .2)), stop + h * .3); // he comes out of the ceiling just after he went into the hole above
      floor = b.bottom;
      const come = cut((start - b.top) / (start - stop)); g = r.i * 2 + come; if (come < 1) return g;
      if (r.last) return g;
      const away = cut((h * .8 - b.bottom) / (h * .3)); g += away; if (away < 1) return g;
    }
    return g;
  };
  /* his slide is even while the page moves evenly */
  const picture = (r: R, u: number) => { const n = r.pics?.head.down ?? 1; const t = u < .72 ? .44 * (1 - Math.sqrt(1 - u / .72)) : .44 + .56 * (u - .72) / .28; return Math.round(t * (n - 1)); };

  const show = () => {
    const n = Math.min(rooms.length - 1, Math.floor(at / 2)), r = rooms[n], u = at - n * 2;
    if (here >= 0 && (here !== n || Math.abs(u - 1) > .004)) rest(rooms[here]);
    for (const o of rooms) {
      if (o.i < n - 1 || o.i > n + 2) { if (o.asked) drop(o); } else if (o.i >= n) load(o); else if (o.asked === false) load(o);
      if (o !== r) { if (o.i > n) { o.el.dataset.now = 'before'; o.done = false; if (o.i <= n + 2) back(o, 'before'); } else { o.el.dataset.now = 'after'; back(o, 'after'); } wipe(o); }
    }
    if (u <= 0) { r.el.dataset.now = 'before'; r.done = false; back(r, 'before'); wipe(r); }
    else if (u < .996) { r.el.dataset.now = 'before'; if (r.id === 'replies') bubbles.forEach(b => b.classList.remove('on')); r.done = false; back(r, 'before'); draw(r, picture(r, u)); }
    else if (u <= 1.004) { if (here !== n) { draw(r, (r.pics?.head.down ?? 1) - 1); work(r); } }
    else { r.el.dataset.now = 'after'; r.done = true; back(r, 'after'); const p = r.pics; if (p) draw(r, p.head.down + Math.round((u - 1) * (p.head.at.length - p.head.down - 1))); }
  };

  /* he follows the page with a very short, soft delay, so the steps of a mouse wheel do not show */
  const step = (now: number) => {
    raf = 0; if (signal.aborted) return;
    const g = goal(), dt = Math.min(.05, Math.max(.004, (now - last) / 1000)); last = now;
    if (!began || Math.abs(g - at) > 3) at = g; else at += (g - at) * (1 - Math.exp(-dt * 16));
    if (Math.abs(g - at) < .003) at = g; began = true; show();
    if (at !== g) raf = requestAnimationFrame(step);
  };
  function tick() { if (!raf && !signal.aborted) { last = performance.now(); raf = requestAnimationFrame(step); } }

  /* ---- the first screen: he leaves when its floor leaves, and comes back with it ---- */
  let left = false;
  const top = () => { const b = hero?.getBoundingClientRect(); if (!b || !guide.hero?.free()) return; const out = b.bottom < innerHeight * .74; if (out !== left && (out || b.bottom > innerHeight * .8)) { left = out; guide.hero.go(out ? 'leave' : 'return'); } };

  const hold = () => rooms[here]?.film?.hold(paused || document.hidden);
  const pauses = [...house.querySelectorAll<HTMLButtonElement>('.rest')];
  pauses.forEach(b => { b.hidden = false; b.addEventListener('click', () => { paused = !paused; pauses.forEach(x => x.setAttribute('aria-pressed', String(paused))); hold(); }, { signal }); });
  document.addEventListener('visibilitychange', hold, { signal });
  settled().then(() => {
    if (signal.aborted) return;
    house.classList.add('live');
    addEventListener('scroll', () => { tick(); top(); }, { passive: true, signal }); addEventListener('resize', tick, { passive: true, signal });
    tick();
  });
  return () => { gone.abort(); cancelAnimationFrame(raf); cancelAnimationFrame(talk); rooms.forEach(drop); };
}
