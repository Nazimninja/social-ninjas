/* The first screen: one desk from 11:40 at night to 8:00 in the morning. It plays once by itself when the
   page opens and can be dragged at any time. It has nothing to do with scrolling. Also the example chats
   and the bars. startHero() returns a function that undoes everything. */
import { PICS, TALL } from '../../components/site/settings';

const AT = [0, .45, .68, .84, 1];          // the moment each of the five pictures belongs to
const FROM = 23 * 60 + 40, LONG = 500;     // 11:40 pm, 500 minutes to 8:00 am
const PLAY = 11000, WAIT = 900;            // how long the night takes by itself, in ms

/* corners of the phone's screen in the pictures: top left, top right, bottom right, bottom left */
const QUAD = {
  wide: [[.49992, .28536], [.65992, .28394], [.65718, .85167], [.49311, .84645]],
  tall: [[.10247, .50969], [.37884, .50978], [.36903, .81857], [.08590, .81688]],
};

/* css matrix that lays a w x h box onto the four points. A flat one, because the phone is seen almost straight on
   (it is less than a pixel or two off) and a flat one looks the same in every browser. A touch larger than the
   screen, so no bright edge of the picture's own screen shows. */
function onto(w: number, h: number, q: number[][]) {
  const m = [0, 1].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4);
  const x = [0, 1].map(k => (q[1][k] - q[0][k] + q[2][k] - q[3][k]) / 2 * 1.022), y = [0, 1].map(k => (q[3][k] - q[0][k] + q[2][k] - q[1][k]) / 2 * 1.006);
  return `matrix(${[x[0] / w, x[1] / w, y[0] / h, y[1] / h, m[0] - (x[0] + y[0]) / 2, m[1] - (x[1] + y[1]) / 2].join()})`;
}

export function startHero(root: HTMLElement): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as T;
  const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll(s)] as T[];
  const gone = new AbortController(), signal = gone.signal;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const hero = $('.hero'), scene = $('.scene'), frames = $('#frames'), screen = $('#screen'), slider = $<HTMLInputElement>('#time');
  const clock = $('#clock'), clock2 = $('#clock2'), msgs = $$('.msgs [data-at]');

  /* lay the chat onto the phone. On small screens only the newest messages fit (data-off) */
  let tall = false;
  const fit = () => {
    tall = matchMedia(TALL).matches;
    const W = scene.offsetWidth, H = scene.offsetHeight, w = tall ? 280 : 300, h = w * 2.1277;
    screen.style.width = `${w}px`; screen.style.height = `${h}px`;
    screen.style.transform = onto(w, h, (tall ? QUAD.tall : QUAD.wide).map(([x, y]) => [x * W, y * H]));
    screen.classList.add('fit');
  };
  fit(); hero.classList.add('live');
  const size = new ResizeObserver(fit); size.observe(scene);

  /* the picture for a moment: the last finished one, with the next one fading in on top */
  const layers: HTMLElement[] = [frames.firstElementChild as HTMLElement];
  let t = 0;
  const show = (v: number) => {
    t = v;
    const m = Math.round((FROM + v * LONG) / 5) * 5 % 1440, h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
    const said = `${h % 12 || 12}:${mm} ${h < 12 ? 'am' : 'pm'}`;
    if (clock.textContent !== said) { clock.textContent = said; clock2.textContent = `${h % 12 || 12}:${mm}`; slider.setAttribute('aria-valuetext', said); }
    slider.value = String(Math.round(v * 1000)); slider.style.setProperty('--v', String(v));
    layers.forEach((l, i) => {
      if (!i) return;
      const o = Math.max(0, Math.min(1, (v - AT[i - 1]) / (AT[i] - AT[i - 1])));
      l.style.opacity = String(o); l.style.visibility = o > 0 && (i === layers.length - 1 || v < AT[i + 1]) ? 'visible' : 'hidden';
    });
    msgs.forEach(p => p.classList.toggle('on', v >= Number(p.dataset.at) && !(tall && v >= Number(p.dataset.off || 2))));
    const ready = layers.length > 1, day = ready && v > .765;
    hero.classList.toggle('day', day); root.classList.toggle('day', day); root.classList.toggle('dawn', ready && v > .58);
    screen.style.setProperty('--time', v > .76 ? '#152A45' : '#fff');
    screen.style.setProperty('--day', String(Math.max(0, Math.min(1, (v - .6) / .3))));
  };

  /* play once, until the visitor takes over */
  let raf = 0, began = 0, over = calm;
  const run = (now: number) => {
    if (!began) began = now;
    const p = Math.min(1, Math.max(0, (now - began - WAIT) / PLAY));
    show(p);
    if (p < 1) raf = requestAnimationFrame(run); else over = true;
  };
  const halt = () => { over = true; cancelAnimationFrame(raf); };
  slider.addEventListener('input', () => { halt(); show(Number(slider.value) / 1000); }, { signal });
  slider.addEventListener('pointerdown', halt, { signal });

  /* the other four pictures, only once the page itself has loaded */
  const load = async () => {
    const got = await Promise.all([1, 2, 3, 4].map(async i => {
      const p = frames.firstElementChild!.cloneNode(true) as HTMLElement, img = p.querySelector('img')!;
      p.querySelectorAll('source,img').forEach(e => ['srcset', 'src'].forEach(a => { const v = e.getAttribute(a); if (v) e.setAttribute(a, v.replaceAll('night0', `night${i}`)); }));
      img.alt = ''; img.removeAttribute('fetchpriority'); p.style.visibility = 'hidden';
      await img.decode().catch(() => {});
      return p;
    }));
    if (signal.aborted) return;
    got.forEach(p => { frames.append(p); layers.push(p); });
    if (calm) show(1); else if (!over) raf = requestAnimationFrame(run); else show(t);
  };
  show(0);
  if (document.readyState === 'complete') load(); else addEventListener('load', load, { signal, once: true });
  /* no need to play where nobody is looking */
  const seen = new IntersectionObserver(([e]) => { hero.classList.toggle('away', !e.isIntersecting); if (!e.isIntersecting && !over && began) { halt(); show(1); } });
  seen.observe(hero);

  /* example chats */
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

  return () => { gone.abort(); cancelAnimationFrame(raf); size.disconnect(); seen.disconnect(); };
}
