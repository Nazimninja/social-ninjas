/* The first screen. The ninja waits and looks at the cursor. When the visitor picks a business, a short film shows what
   we would do for it, and the words here follow the film. Nothing listens to scrolling. If films are not allowed (reduced
   motion, data saver, low power mode) the same story is told with one still picture and all four lines.
   Also the example chats further down. startHero() returns a function that undoes everything. */
import { TALL } from '../../components/site/settings';
import { AT, DEMOS, FILMS, type Demo } from './demos';
import { makeFilm } from './film';
import { startLook } from './look';

export function startHero(root: HTMLElement): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as T;
  const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll(s)] as T[];
  const gone = new AbortController(), signal = gone.signal;
  const net = (navigator as any).connection as { saveData?: boolean; effectiveType?: string; downlink?: number } | undefined;
  const hero = $('.hero'), clips = $('#clips'), stage = $('.stage'), story = $('#story'), line = $('#line'), said = $('#said'), talk = $('#talk1'), poke = $('#poke'), pause = $('#pause');
  const picks = $$<HTMLButtonElement>('#ask [data-id]'), jobs = $$('#jobs4 li');
  const tall = matchMedia(TALL).matches, hover = matchMedia('(hover:hover) and (pointer:fine)').matches;
  let still = matchMedia('(prefers-reduced-motion:reduce)').matches || !!net?.saveData;
  let demo: Demo | null = null, paused = false, raf = 0, step = -1, waiting = false;
  const film = makeFilm(clips, tall, signal);
  const look = hover && !tall && !still ? startLook($<HTMLCanvasElement>('#look'), hero, film.current, signal) : null;
  hero.classList.add('live');

  /* ---- words that follow the film ---- */
  const tell = (text: string) => { if (line.textContent === text) return; line.textContent = text; line.animate?.([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: still ? 0 : 260, easing: 'cubic-bezier(.2,.8,.3,1)' }); };
  const bubbles = (d: Demo) => { talk.replaceChildren(...d.chat.map((t, i) => { const p = document.createElement('p'); p.className = i % 2 ? 'us' : 'them'; p.textContent = t; return p; })); };
  const words = (t: number) => {
    if (!demo) return;
    const k = AT.steps.filter(a => t >= a).length - 1;
    if (k !== step) { step = k; tell(k < 0 ? `Say this is ${demo.your}.` : demo.steps[k]); }
    jobs.forEach((j, i) => j.style.setProperty('--v', String(i < k ? 1 : i > k ? 0 : Math.min(1, (t - AT.steps[i]) / ((AT.steps[i + 1] ?? AT.done) - AT.steps[i])))));
    [...talk.children].forEach((p, i) => p.classList.toggle('on', t >= AT.chat[i]));
    talk.classList.toggle('off', tall && t >= AT.chatEnd);
  };
  const finish = () => {
    if (!demo) return;
    hero.dataset.state = 'done'; words(99); tell(`Want this for ${demo.your}?`);
    said.textContent = `Example for ${demo.your}. ${demo.steps.join(' ')}`;
  };
  const follow = () => {
    raf = 0;
    const v = film.current();
    if (demo && hero.dataset.state === 'play' && v && !waiting) { words(v.currentTime); if (v.currentTime >= AT.done) finish(); }
    if (demo && hero.dataset.state === 'play') raf = requestAnimationFrame(follow);
  };

  /* ---- the star that cuts from one business to the next ---- */
  const wipe = async (v: HTMLElement) => {
    const star = $('#star'), o = { duration: 560, easing: 'cubic-bezier(.55,.05,.35,1)' };
    star.animate([{ transform: 'translate(-50%,-50%) translate(115cqw,-12cqh) rotate(0)', opacity: 1 }, { transform: 'translate(-50%,-50%) translate(-15cqw,112cqh) rotate(-900deg)', opacity: 1 }], o);
    await v.animate([{ clipPath: 'polygon(100% -60%,160% -60%,160% 0%,160% 0%)' }, { clipPath: 'polygon(-60% 100%,160% -60%,160% 160%,-60% 160%)' }], o).finished.catch(() => {});
  };

  /* ---- waiting: he breathes, blinks and looks ---- */
  const idle = async (fade = 0) => { if (await film.show('idle', { loop: true, fade })) look?.on(true); };
  const fail = () => { // films may not play here: tell it with pictures
    if (signal.aborted) return;
    still = true; hero.classList.add('still'); look?.on(false); clips.replaceChildren(); if (demo) picture(demo);
  };
  const begin = async () => {
    if (still) { hero.classList.add('still'); return; }
    try {
      const first = film.get('open'), next = first.then(() => film.get('idle')); next.catch(() => {});
      const v = await first;
      if (demo || signal.aborted) return;
      if (await film.show('open')) { hero.classList.add('moving'); v.onended = async () => { await next.catch(() => {}); if (!demo) idle().catch(fail); }; }
      await next;
      if (hover && !demo && (net?.effectiveType ?? '4g') === '4g' && (net?.downlink ?? 10) >= 5) setTimeout(() => { if (!demo && !signal.aborted) film.get(DEMOS[0].id).catch(() => {}); }, 2500);
    } catch (e) { if ((e as Error).name === 'NotAllowedError') fail(); }
  };

  /* ---- a business is picked ---- */
  const picture = (d: Demo) => {
    const p = document.createElement('picture'), s = tall ? 'p' : 'w';
    p.innerHTML = tall ? `<img alt="" src="${FILMS}/${d.id}-end-p.webp">` : `<img alt="" src="${FILMS}/${d.id}-end-w-1920.webp" srcset="${FILMS}/${d.id}-end-w-1920.webp 1920w, ${FILMS}/${d.id}-end-w-2880.webp 2880w" sizes="(min-aspect-ratio:16/10) 100vw, 160vh">`;
    p.dataset.s = s; clips.replaceChildren(p); finish();
  };
  const choose = async (d: Demo) => {
    const from = demo; demo = d; step = -2; paused = false; hold();
    picks.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === d.id)));
    const on = picks.find(b => b.dataset.id === d.id)!, row = on.parentElement!;
    hero.dataset.state = 'play'; if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 });
    story.hidden = false; bubbles(d); talk.classList.remove('off'); words(0); look?.on(false);
    said.textContent = `Now showing an example for ${d.your}.`;
    if (still) { picture(d); return; }
    waiting = true; if (!raf) raf = requestAnimationFrame(follow);
    try {
      const loop = film.get(d.id).then(() => film.get(`${d.id}-loop`)); loop.catch(() => {});
      if (!await film.show(d.id, from ? { wipe } : { fade: 160 })) return;
      waiting = false; hero.classList.add('moving');
      const v = film.current()!;
      v.onended = async () => { if (demo !== d) return; await loop.catch(() => {}); if (demo === d) film.show(`${d.id}-loop`, { loop: true }).catch(() => {}); };
    } catch (e) {
      if (signal.aborted || demo !== d) return;
      if ((e as Error).name === 'NotAllowedError') fail(); else { waiting = false; picture(d); }
    }
  };
  picks.forEach(b => {
    const d = DEMOS.find(x => x.id === b.dataset.id)!;
    b.addEventListener('click', () => choose(d), { signal });
    for (const n of ['pointerenter', 'pointerdown', 'focus']) b.addEventListener(n, () => { if (!still) film.get(d.id).catch(() => {}); }, { signal, passive: true });
  });

  /* ---- phones: the row of businesses slides sideways, an arrow shows there is more ---- */
  const row = $('#ask > div'), more = () => $('#ask').classList.toggle('spill', row.scrollLeft + row.clientWidth < row.scrollWidth - 8);
  row.addEventListener('scroll', more, { signal, passive: true });
  $('#next').addEventListener('click', () => row.scrollBy({ left: row.clientWidth * .7, behavior: still ? 'auto' : 'smooth' }), { signal });
  const fits = new ResizeObserver(more); fits.observe(row);

  /* ---- he jumps when you tap him ---- */
  poke.addEventListener('click', async () => {
    if (still || demo || !clips.children.length) return;
    try {
      look?.on(false);
      if (await film.show('tap', { fade: 90 })) film.current()!.onended = () => { if (!demo) idle(110).catch(() => {}); };
    } catch { idle().catch(() => {}); }
  }, { signal });

  /* ---- rest when nobody looks, or when asked to ---- */
  let away = false;
  const hold = () => { const h = away || paused || document.hidden; film.hold(h); hero.classList.toggle('held', h); pause.setAttribute('aria-pressed', String(paused)); pause.querySelector('span')!.textContent = paused ? 'Play' : 'Pause'; };
  pause.addEventListener('click', () => { paused = !paused; hold(); }, { signal });
  document.addEventListener('visibilitychange', () => hold(), { signal });
  const seen = new IntersectionObserver(([e]) => { away = e.intersectionRatio < .08; hold(); }, { threshold: [0, .08, .2] });
  seen.observe(hero);

  if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { signal, once: true });

  /* ---- example chats further down ---- */
  const tabs = $$('[role=tab]');
  const pick = (i: number, focus = false) => {
    tabs.forEach((b, k) => { const on = k === i; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; $('#c' + k).hidden = !on; });
    if (focus) tabs[i].focus();
  };
  pick(0);
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => pick(i), { signal });
    b.addEventListener('keydown', e => {
      const d = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
      if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); }
    }, { signal });
  });

  return () => { gone.abort(); cancelAnimationFrame(raf); seen.disconnect(); fits.disconnect(); film.end(); };
}
