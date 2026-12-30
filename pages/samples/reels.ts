import { offer } from '../../components/site/films';
/* The sample Reels: a film plays without sound while it is in view and rests when it is not. One film at a time may have sound. */
export function startReels(root: HTMLElement): () => void {
  const gone = new AbortController(), signal = gone.signal;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches || !!(navigator as any).connection?.saveData;
  const all = [...root.querySelectorAll<HTMLElement>('.reel')].map(box => ({ box, v: box.querySelector('video')!, sound: box.querySelector<HTMLButtonElement>('.sound')!, halt: box.querySelector<HTMLButtonElement>('.halt')!, stopped: calm }));
  const show = () => all.forEach(r => { r.box.classList.toggle('playing', !r.v.paused); r.sound.setAttribute('aria-pressed', String(!r.v.muted)); r.sound.querySelector('span')!.textContent = r.v.muted ? 'Sound off' : 'Sound on'; });
  const loud = (r: typeof all[number]) => { const on = r.v.muted; all.forEach(x => { x.v.muted = true; }); r.v.muted = !on; if (on) { r.stopped = false; r.v.play().catch(() => {}); } show(); };
  for (const r of all) {
    r.v.muted = true;
    r.v.addEventListener('click', () => loud(r), { signal });
    r.sound.addEventListener('click', () => loud(r), { signal });
    r.halt.addEventListener('click', () => { r.stopped = !r.v.paused; if (r.stopped) r.v.pause(); else r.v.play().catch(() => {}); }, { signal });
    for (const n of ['play', 'pause']) r.v.addEventListener(n, show, { signal });
  }
  const eye = new IntersectionObserver(l => l.forEach(e => { const r = all.find(x => x.box === e.target)!; if (e.isIntersecting) { if (!r.stopped) r.v.play().catch(x => { if ((x as Error).name === 'NotAllowedError') offer(); }); } else r.v.pause(); }), { threshold: .6 });
  all.forEach(r => eye.observe(r.box));
  return () => { gone.abort(); eye.disconnect(); all.forEach(r => r.v.pause()); };
}
