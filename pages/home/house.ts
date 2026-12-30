/* The ninja travels through the house with the visitor. He is always in the room that shows most of itself: scroll down and
   he slides down the rope into the next room and does its job, scroll up and he climbs back. This only watches where the
   page is. It never moves or holds the page. Films of a room are fetched when the room is near and dropped when it is far.
   Without films (reduced motion, data saver, not allowed) every room keeps its picture, with him in it.
   The inner pages use it too: every element with data-room is a scene. data-dir: its folder, data-clips: the films it has.
   startHouse() returns a function that undoes everything. */
import { calm, offer, settled } from '../../components/site/films';
import { TALL } from '../../components/site/settings';
import { makeFilm } from './film';
import { guide } from './guide';
import { HOUSE, TIMES } from './rooms';

const wait = (ms: number) => new Promise<void>(ok => setTimeout(ok, ms));

export function startHouse(root: HTMLElement): () => void {
  const gone = new AbortController(), signal = gone.signal, net = (navigator as any).connection as { saveData?: boolean } | undefined;
  const tall = matchMedia(TALL).matches, shape = tall ? 'p' : 'w', scenes = [...root.querySelectorAll<HTMLElement>('[data-room]')], house = root.querySelector<HTMLElement>('#house') ?? root, hero = root.querySelector<HTMLElement>('.hero');
  if (!scenes.length) return () => {};
  const bubbles = [...house.querySelectorAll<HTMLElement>('.late p')], night = house.querySelector<HTMLElement>('.late');

  type State = 'before' | 'here' | 'after';
  const rooms = scenes.map((el, i) => {
    const set = el.querySelector<HTMLElement>('.set')!, reel = el.querySelector<HTMLElement>('.shots')!;
    return { i, id: el.dataset.room!, dir: el.dataset.dir || HOUSE, has: (el.dataset.clips || 'in loop down up back').split(' '), el, set, reel, film: null as ReturnType<typeof makeFilm> | null, state: '' as State | '', ready: false };
  });
  type R = typeof rooms[number];
  /* the picture with him in it, for a scene that starts empty */
  const full = (r: R) => { const i = new Image(); i.alt = ''; i.fetchPriority = 'high'; i.src = `${r.dir}/${r.id}-${tall ? 'p' : 'w-1920'}.webp`; return i.decode().then(() => { if (!r.reel.classList.contains('on')) { r.reel.append(i); r.reel.classList.add('on'); } }).catch(() => {}); };
  scenes.forEach(el => { const r = el.querySelector('.shots'); r?.classList.remove('on'); r?.replaceChildren(); }); // it can start a second time (films.ts)
  if (calm()) return () => {};
  if (net?.saveData) { rooms.forEach(r => { if ('first' in r.el.dataset) full(r); }); return () => {}; }
  let opened: 'in' | 'loop' = 'in', began = !!hero, cur = -1 /* -1: the first screen */, moving = false, off = false, paused = false, turn = 0, raf = 0;

  /* pictures of a room without him: before the job and after it */
  const empty = (r: R, s: State) => {
    if (r.state === s || (s === 'after' && !r.has.includes('down') && !r.has.includes('up'))) return;
    r.state = s; r.el.dataset.now = s;
    if (r.id === 'replies') bubbles.forEach(b => b.classList.toggle('on', s === 'after'));
    if (s === 'here') return;
    const old = [...r.reel.querySelectorAll('img')], img = new Image();
    img.alt = ''; img.src = `${r.dir}/${r.id}-${s}-${shape}.webp`;
    img.decode().then(() => { if (r.state !== s || signal.aborted) return; r.reel.append(img); r.reel.classList.add('on'); old.forEach(o => o.remove()); rest(r); }).catch(() => {});
  };
  /* stop his films in this room, the picture under them takes over */
  const rest = (r: R) => { const v = r.film?.current(); if (v && r !== rooms[cur]) { v.pause(); v.style.visibility = 'hidden'; } };

  const load = (r: R) => {
    if (r.film) return r.film;
    const f = r.film = makeFilm(r.reel, tall, signal, r.dir);
    f.get(`${r.id}-in`).then(() => { r.ready = true; }).catch(() => {}).then(() => f.get(`${r.id}-loop`)).catch(() => {}).then(() => r.has.includes('down') ? f.get(`${r.id}-down`) : null).catch(() => {});
    return f;
  };
  const near = () => rooms.forEach(r => {
    const d = Math.abs(r.i - cur);
    if (r.i === cur || r.i === cur + 1 || (r.i === cur - 1 && r.film)) load(r);
    else if (d > 1 && r.film) { r.film.end(); r.film = null; r.ready = false; }
  });

  /* words that follow the film: the chat at night */
  const follow = () => {
    raf = 0;
    const r = rooms[cur], v = r?.film?.current();
    if (!r || !v || off) return;
    const t = v.currentTime, act = v.dataset.clip === `${r.id}-in`;
    if (r.id === 'replies') { bubbles.forEach((b, i) => b.classList.toggle('on', !act || t >= TIMES.msg[i])); }
    if (act) raf = requestAnimationFrame(follow);
  };

  /* he arrives in room r. how: in (from above), back (from below), loop (he is already there) */
  const arrive = async (r: R, how: 'in' | 'back' | 'loop') => {
    const mine = ++turn, f = load(r);
    r.state = 'here'; r.el.dataset.now = 'here'; night?.classList.remove('out');
    if (how === 'back' && !r.has.includes('back')) how = 'loop';
    try {
      if (how === 'back' && !await Promise.race([f.get(`${r.id}-back`).then(() => true), wait(700)])) how = 'loop';
      if (mine !== turn) return;
      if (how === 'back' && r.id === 'replies') bubbles.forEach(b => b.classList.add('on'));
      if (!await f.show(`${r.id}-${how}`, { loop: how === 'loop' }) || mine !== turn) return;
      r.reel.classList.add('on'); if (paused || document.hidden) f.hold(true);
      if (!raf) raf = requestAnimationFrame(follow);
      const v = f.current()!;
      if (how !== 'loop') v.onended = async () => { if (mine !== turn) return; await f.show(`${r.id}-loop`, { loop: true }).catch(() => {}); follow(); };
      setTimeout(() => { if (mine === turn && r.film === f) { for (const c of ['back', 'up']) if (r.has.includes(c)) f.get(`${r.id}-${c}`).catch(() => {}); } }, 2500);
    } catch (e) { if ((e as Error).name === 'NotAllowedError') stop(); }
  };
  const stop = () => { offer(); off = true; turn++; rooms.forEach(r => { r.film?.end(); r.film = null; r.reel.classList.remove('on'); r.reel.replaceChildren(); r.el.dataset.now = 'here'; if ('first' in r.el.dataset) full(r); }); bubbles.forEach(b => b.classList.add('on')); };

  /* he goes out of the room he is in. Answers when the next room may start */
  const leave = async (r: R, how: 'down' | 'up') => {
    turn++; const f = r.film; if (r.id === 'replies') night?.classList.add('out');
    try {
      if (!f || !r.has.includes(how) || !await Promise.race([f.get(`${r.id}-${how}`).then(() => true), wait(160)])) return;
      if (!await f.show(`${r.id}-${how}`, { fade: 90 })) return;
      await wait(how === 'down' ? 260 : 430);
      const v = f.current()!; v.onended = () => { if (rooms[cur] !== r) empty(r, 'after'); };
      return true;
    } catch { /* then he is simply gone */ }
  };

  /* how much of a scene is on the screen, in pixels */
  const seen = (el: HTMLElement | null) => { if (!el) return 0; const b = el.getBoundingClientRect(); return Math.max(0, Math.min(b.bottom, innerHeight) - Math.max(b.top, 0)); };
  const goal = () => {
    let best = cur, most = (cur < 0 ? seen(hero) : seen(rooms[cur].set)) * 1.08 + 12;
    if (cur >= 0 && seen(hero) > most) { best = -1; most = seen(hero); }
    for (const r of rooms) { const s = seen(r.set); if (s > most) { most = s; best = r.i; } }
    return best;
  };

  let lastY = scrollY, lastT = performance.now(), fast = false;
  const step = async () => {
    if (moving || off || !began || signal.aborted) return;
    const to = goal();
    if (to === cur || fast) return;
    const from = cur, down = to > from; moving = true;
    const a = rooms[from], b = rooms[to];
    if (from >= 0) { const s = seen(a.set); if (s > innerHeight * .12 && Math.abs(to - from) === 1) { if (!await leave(a, down ? 'down' : 'up')) turn++; } else turn++; }
    else if (!hero) { /* an inner page: he comes in at once, or is there already when the film is slow */ }
    else if (guide.hero?.free()) { if (seen(hero) > innerHeight * .12) { await Promise.race([guide.hero.go('leave'), wait(500)]); await wait(620); } else guide.hero.go('leave'); }
    else if (seen(hero) > innerHeight * .25) { moving = false; return; } // he is busy up there: come down when that is almost gone
    if (signal.aborted) return;
    cur = to; moving = false;
    if (a && !(a.film?.current()?.dataset.clip ?? '').match(/-(down|up)$/)) empty(a, 'after');
    if (to < 0) { turn++; await wait(200); guide.hero?.go('return'); }
    else { const near1 = Math.abs(to - from) === 1; arrive(b, from < 0 && !hero ? opened : down ? 'in' : near1 ? 'back' : 'loop'); }
    near(); rooms.forEach(r => { if (Math.abs(r.i - cur) === 1 && r !== a) empty(r, r.i > cur ? 'before' : 'after'); });
    if (a && a.i > cur) setTimeout(() => { if (cur < a.i) empty(a, 'after'); }, 1500);
    setTimeout(step, 60);
  };

  /* a room below him that has left the screen is made ready for his next visit */
  const tidy = () => rooms.forEach(r => { if (cur >= -1 && r.i > cur && r.state === 'after' && !moving && seen(r.set) === 0) empty(r, 'before'); });

  let beat = 0;
  const look = () => {
    const now = performance.now(), y = scrollY, speed = Math.abs(y - lastY) / Math.max(8, now - lastT); lastY = y; lastT = now;
    fast = speed > innerHeight * .0035; step();
    clearTimeout(beat); beat = window.setTimeout(() => { fast = false; step(); tidy(); }, 90);
  };
  addEventListener('scroll', () => requestAnimationFrame(look), { passive: true, signal });
  addEventListener('resize', look, { passive: true, signal });

  /* pause */
  const hold = () => { const h = paused || document.hidden || (cur >= 0 && seen(rooms[cur].el) === 0); rooms[cur]?.film?.hold(h); if (!h && !raf) raf = requestAnimationFrame(follow); };
  const pauses = [...house.querySelectorAll<HTMLButtonElement>('.rest')];
  pauses.forEach(b => { b.hidden = false; b.addEventListener('click', () => { paused = !paused; pauses.forEach(x => x.setAttribute('aria-pressed', String(paused))); hold(); }, { signal }); });
  document.addEventListener('visibilitychange', hold, { signal });
  const io = new IntersectionObserver(() => { if (cur >= 0) hold(); }, { rootMargin: '10px' }); io.observe(house);

  /* begin once the page is loaded and the visitor comes near */
  house.classList.add('live');
  const first = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    first.disconnect();
    if (seen(hero) > 0) empty(rooms[1], 'before');
    load(rooms[0]).get('lobby-in').then(() => { if (cur < 0 && seen(rooms[0].set) < innerHeight * .5) empty(rooms[0], 'before'); }).catch(() => {});
    look();
  }, { rootMargin: '120% 0px' });
  /* an inner page: he comes in as soon as his film is there. When that takes longer than a second, the picture with him in it is shown instead */
  const enter = async () => {
    const r = rooms[0], loaded = settled();
    const film = loaded.then(() => { rooms.slice(1).forEach(x => { if (seen(x.set) === 0) empty(x, 'before'); }); return load(r).get(`${r.id}-in`); }).then(() => 'in' as const).catch(() => 'loop' as const);
    opened = await Promise.race([film, wait(1000).then(() => 'loop' as const)]);
    if (opened === 'loop') { await full(r); await loaded; }
    if (!signal.aborted) { began = true; look(); }
  };
  const go = () => first.observe(house);
  if (!hero) enter(); else settled().then(() => { if (!signal.aborted) go(); });

  return () => { gone.abort(); cancelAnimationFrame(raf); clearTimeout(beat); io.disconnect(); first.disconnect(); rooms.forEach(r => r.film?.end()); };
}
