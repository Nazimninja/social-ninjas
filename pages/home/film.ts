/* Everything that moves on the home page. startHome() returns a function that undoes all of it,
   so leaving the page stops the drawing, the downloads and every listener. */

const FILM = '/home-v1/'; // new pictures = new folder name (home-v2), because these are cached for a year
const N = 121, LEN = 5.7;
// scroll position (in screens) -> place in the film (0 to 1)
const MAP = [[0, 0], [.25, .03], [1.0, .23], [1.55, .31], [2.2, .47], [2.8, .56], [3.45, .69], [3.7, .72], [4.55, .85], [5.2, .965], [5.7, 1]];
// when each text comes in and goes out
const WIN = [[-2, -1, .12, .5], [.92, 1.14, 1.6, 1.82], [2.12, 2.34, 2.84, 3.06], [3.5, 3.72, 4.45, 4.68], [5.0, 5.22, 99, 100]];

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const at = (s: number) => {
  for (let i = 1; i < MAP.length; i++) if (s <= MAP[i][0]) { const [a, b] = MAP[i - 1], [c, d] = MAP[i]; return b + (d - b) * (s - a) / (c - a); }
  return 1;
};

/* where the visitor was when they left for another page, so the back button can return them there */
export const place = { y: 0 };

export const wantsFilm = () => !window.matchMedia('(prefers-reduced-motion:reduce)').matches;

export function startHome(root: HTMLElement): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as T;
  const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll(s)] as T[];
  const film = root.classList.contains('film'), html = document.documentElement;
  const gone = new AbortController(), signal = gone.signal;
  const passive = { passive: true, signal };

  /* top bar colour */
  const bar = $('.bar'), story = $('.story'), darks = [$('#proof'), $('#book'), $('footer')];
  let u = 0;
  const tone = () => {
    const y = 36, r = story.getBoundingClientRect();
    let c: string;
    if (r.bottom > y) c = film ? (r.bottom < innerHeight - 30 ? 'day' : u > .885 ? 'day sky' : '') : (scrollY > innerHeight * .8 ? 'dark' : '');
    else c = darks.some(d => { const q = d.getBoundingClientRect(); return q.top <= y && q.bottom > y; }) ? 'dark' : 'day';
    const cls = `bar ${c}${scrollY > innerHeight * .6 ? ' past' : ''}`;
    if (bar.className !== cls) bar.className = cls;
  };

  /* menu */
  const menu = $('.menu'), burger = $('#burger'), shut = $('#shut');
  const others = ([...root.children] as HTMLElement[]).filter(e => e !== menu);
  const isOpen = () => menu.classList.contains('open');
  const open = (o: boolean) => {
    menu.classList.toggle('open', o); menu.inert = !o; burger.setAttribute('aria-expanded', String(o));
    html.style.overflow = o ? 'hidden' : ''; others.forEach(e => { e.inert = o; });
    (o ? shut : burger).focus({ preventScroll: true });
  };
  menu.inert = true;
  burger.addEventListener('click', () => open(true), { signal });
  shut.addEventListener('click', () => open(false), { signal });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) open(false); }, { signal });
  matchMedia('(min-width:1061px)').addEventListener('change', e => { if (e.matches && isOpen()) open(false); }, { signal });

  root.addEventListener('click', e => { if ((e.target as Element).closest('a[href^="/"]')) place.y = scrollY; }, { signal, capture: true });

  /* links inside the page jump straight there (the site scrolls smoothly, which would replay the film) */
  root.addEventListener('click', e => {
    const a = (e.target as Element).closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const to = document.getElementById(a.getAttribute('href')!.slice(1));
    if (!to) return;
    e.preventDefault();
    if (isOpen()) open(false);
    if (to.id === 'top') scrollTo({ top: 0, behavior: 'instant' }); else to.scrollIntoView({ behavior: 'instant' });
    to.tabIndex = -1; to.style.outline = 'none'; to.focus({ preventScroll: true });
  }, { signal });

  /* example chats */
  const tabs = $$('[role=tab]'), phone = $('#phone');
  const pick = (i: number, focus = false) => {
    tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; $('#c' + k).hidden = !on; });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      pick(i);
      if (innerWidth < 761) { const r = phone.getBoundingClientRect(); if (r.top > innerHeight * .45) scrollBy({ top: r.top - 90, behavior: film ? 'smooth' : 'instant' }); }
    }, { signal });
    t.addEventListener('keydown', e => {
      const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
      if (d) { e.preventDefault(); pick((i + d + 3) % 3, true); }
    }, { signal });
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add(e.target === phone ? 'play' : 'in'); io.unobserve(e.target); } }), { threshold: .2 });
  io.observe(phone); io.observe($('#bars'));

  /* WhatsApp button: only after the film, and never on top of words or buttons */
  const wa = $('.wa');
  const words = $$('main section :is(h2,h3,p,a,button,summary,dt,dd,.key,.big,.who,.nz,.steps b,.also span),footer :is(a,strong,span),footer .cols>div');
  let clearSince = 0;
  const bubble = (t: number) => {
    let ok = story.getBoundingClientRect().bottom < innerHeight * .3 && !isOpen();
    if (ok) {
      const x = innerWidth - wa.offsetWidth - parseFloat(getComputedStyle(wa).right) - 6, y = innerHeight - wa.offsetHeight - parseFloat(getComputedStyle(wa).bottom) - 6;
      ok = !words.some(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > y && r.top < innerHeight && r.right > x; });
    }
    if (!ok) { clearSince = 0; wa.classList.remove('on'); return; }
    if (!clearSince) clearSince = t;
    if (t - clearSince > 300) wa.classList.add('on');
  };

  const cleanup: (() => void)[] = [() => io.disconnect()];
  const stop = () => { gone.abort(); cleanup.forEach(f => f()); html.style.overflow = ''; };

  if (!film) {
    const update = () => { tone(); bubble(performance.now()); };
    let timer = 0;
    addEventListener('scroll', () => { update(); clearTimeout(timer); timer = window.setTimeout(update, 350); }, passive);
    cleanup.push(() => clearTimeout(timer));
    update();
    return stop;
  }

  /* the film: 121 pictures drawn on a canvas, one scroll position = one picture */
  const cv = $<HTMLCanvasElement>('canvas'), cx = cv.getContext('2d')!, says = $$('.story .say'), shade = $('.shade'), hint = $('.hint');
  story.style.setProperty('--len', (LEN + 1) * 100 + 'svh');
  /* short phone screens: slide the picture down so it never sits behind the words */
  const drop = () => (innerHeight > innerWidth ? Math.min(.1, Math.max(0, (800 - innerHeight) / 800)) * innerHeight : 0);
  $('.s0 picture').style.transform = `translateY(${drop()}px)`;

  let set = '', src: string[] = [], run = 0, shown = -1, loading: AbortController | null = null;
  const pics = new Map<number, HTMLImageElement>(), busy = new Set<HTMLImageElement>(), asked = new Set<number>();
  const forget = () => { loading?.abort(); src.forEach(s => s && URL.revokeObjectURL(s)); src = []; pics.clear(); asked.clear(); busy.forEach(i => { i.src = ''; }); busy.clear(); };

  let moved = scrollY > 10;
  const wake: (() => void)[] = [];
  const go = () => { if (!moved) { moved = true; wake.splice(0).forEach(f => f()); } };
  addEventListener('scroll', go, { ...passive, once: true });
  let late = 0;
  const idle = () => { late = window.setTimeout(go, 3500); };
  if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true, signal });
  cleanup.push(() => clearTimeout(late));

  const load = () => {
    forget();
    const me = ++run, mine = loading = new AbortController();
    set = innerHeight > innerWidth ? 'm' : 'd'; shown = -1;
    const order: number[] = [];
    for (const step of [10, 5, 2, 1]) for (let i = 0; i < N; i += step) if (!order.includes(i)) order.push(i);
    const lite = (navigator as any).connection?.saveData;
    let k = 0;
    const work = async () => {
      while (k < order.length && me === run) {
        if (lite && k >= 25) return;
        if (k >= 25 && !moved) await new Promise<void>(r => { wake.push(r); });
        if (k >= order.length || me !== run) return;
        const i = order[k++];
        try {
          const r = await fetch(`${FILM}${set}/${String(i).padStart(3, '0')}.webp`, { signal: mine.signal });
          if (!r.ok) continue;
          const b = await r.blob();
          if (me === run) src[i] = URL.createObjectURL(b);
        } catch { /* left the page, or this picture failed: the nearest one is drawn instead */ }
      }
    };
    for (let w = 0; w < 6; w++) work();
  };
  cleanup.push(() => { run++; wake.splice(0).forEach(f => f()); forget(); });

  const want = (i: number) => {
    if (i < 0 || i >= N || !src[i] || pics.has(i) || asked.has(i)) return;
    const im = new Image(), me = run;
    asked.add(i); busy.add(im); im.src = src[i];
    im.decode().then(() => {
      if (me !== run) return;
      pics.set(i, im); shown = -1;
      if (pics.size > 28) pics.delete([...pics.keys()].sort((a, b) => Math.abs(b - u * (N - 1)) - Math.abs(a - u * (N - 1)))[0]);
    }).catch(() => {}).finally(() => { busy.delete(im); if (me === run) asked.delete(i); });
  };
  const near = (i: number) => { for (let d = 0; d < N; d++) { if (src[i - d]) return i - d; if (src[i + d]) return i + d; } return 0; };
  const draw = () => {
    const f = Math.round(u * (N - 1));
    for (let d = 0; d < 7; d++) { want(f + d); want(f - d); }
    want(near(f));
    let b: number | null = null;
    for (let d = 0; d < N; d++) { if (pics.has(f - d)) { b = f - d; break; } if (pics.has(f + d)) { b = f + d; break; } }
    if (b === null) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(cv.clientWidth * dpr), H = Math.round(cv.clientHeight * dpr);
    if (shown === b && cv.width === W && cv.height === H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const im = pics.get(b)!, k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    const fx = set === 'd' ? .72 : .5, fy = set === 'm' ? (W / H > .62 ? .25 : .85) : .5;
    cx.imageSmoothingQuality = 'high';
    const X = Math.min(0, Math.max(W - w, W * fx - w * fx)), Y = (H - h) * fy + drop() * H / innerHeight;
    if (Y > 0) cx.drawImage(im, 0, 0, im.naturalWidth, 2, X, 0, w, Y + 1);
    cx.drawImage(im, X, Y, w, h);
    shown = b; cv.dataset.f = String(b); root.classList.add('ready');
  };

  let s: number | null = null, last = 0, raf = 0;
  const tick = (t: number) => {
    const r = story.getBoundingClientRect(), goal = clamp(-r.top / (r.height - innerHeight)) * LEN;
    if (r.bottom > -200) {
      if (s === null) s = goal;
      const dt = Math.min(60, t - last || 16);
      s += (goal - s) * (1 - Math.exp(-dt / 110));
      if (Math.abs(goal - s) < .0008) s = goal;
      u = at(s); draw();
      let dark = 0;
      says.forEach((e, i) => {
        const [a, b, c, d] = WIN[i], o = clamp((s! - a) / (b - a)) * (1 - clamp((s! - c) / (d - c)));
        e.style.opacity = String(o); e.style.visibility = o < .02 ? 'hidden' : 'visible';
        e.style.transform = `translateY(${((1 - clamp((s! - a) / (b - a))) * 34 - clamp((s! - c) / (d - c)) * 34).toFixed(1)}px)`;
        e.classList.toggle('on', o > .5);
        if (i < 4) dark = Math.max(dark, o * (i === 2 ? 1 : .7));
      });
      shade.style.opacity = String(dark); hint.style.opacity = String(1 - clamp(s / .2));
    }
    last = t; tone(); bubble(t); raf = requestAnimationFrame(tick);
  };
  matchMedia('(orientation:portrait)').addEventListener('change', load, { signal });
  load(); raf = requestAnimationFrame(tick);
  cleanup.push(() => cancelAnimationFrame(raf));
  return stop;
}
