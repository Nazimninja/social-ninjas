/* Plays the ninja's film clips, on the first screen and in the rooms below it. A clip is fetched whole, so it never stops halfway. The next clip lies
   ready underneath and is only shown when its first picture is there, so nothing flashes. */
import { FILMS } from './demos';

export type Film = ReturnType<typeof makeFilm>;

export function makeFilm(box: HTMLElement, tall: boolean, signal: AbortSignal, dir = FILMS) {
  const shape = tall ? 'p' : 'w', clips = new Map<string, Promise<HTMLVideoElement>>(), urls: string[] = [];
  let now: HTMLVideoElement | null = null, z = 1, turn = 0, held = false;

  /* fetch a clip and lay it ready, unseen */
  const get = (name: string) => {
    let p = clips.get(name);
    if (p) return p;
    p = (async () => {
      const r = await fetch(`${dir}/${name}-${shape}.h264.mp4`, { signal });
      if (!r.ok) throw new Error(`${name}: ${r.status}`);
      const url = URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' })); urls.push(url);
      const v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.disablePictureInPicture = true; v.preload = 'auto'; v.tabIndex = -1; v.dataset.clip = name;
      v.style.visibility = 'hidden'; v.src = url; box.append(v);
      if (v.readyState < 2) await new Promise((ok, no) => { v.addEventListener('loadeddata', ok, { once: true }); v.addEventListener('error', no, { once: true }); setTimeout(ok, 4000); v.load(); });
      return v;
    })();
    clips.set(name, p);
    p.catch(() => clips.delete(name));
    return p;
  };

  /* wait until a video really shows a picture */
  const drawn = (v: HTMLVideoElement) => new Promise<void>(ok => {
    const t = setTimeout(ok, 400), go = () => { clearTimeout(t); ok(); };
    if ('requestVideoFrameCallback' in v) v.requestVideoFrameCallback(go); else (v as HTMLVideoElement).addEventListener('timeupdate', go, { once: true });
  });

  /* put a clip on top. Rejects when the device does not allow films to play by themselves. Answers false if something newer came first */
  const show = async (name: string, o: { loop?: boolean; fade?: number; wipe?: (v: HTMLVideoElement) => Promise<unknown> } = {}) => {
    const mine = ++turn, v = await get(name);
    if (mine !== turn || signal.aborted) return false;
    v.loop = !!o.loop; if (v.currentTime > 0) v.currentTime = 0;
    await v.play();
    await drawn(v);
    if (mine !== turn || signal.aborted) { if (v !== now) v.pause(); return false; }
    const old = now; now = v;
    v.style.zIndex = String(++z); v.style.visibility = 'visible';
    if (held) v.pause();
    if (old && old !== v) {
      if (o.wipe) await o.wipe(v); else if (o.fade) await v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: o.fade }).finished.catch(() => {});
      if (now !== old) { old.pause(); old.style.visibility = 'hidden'; }
    }
    return true;
  };

  return {
    get, show,
    current: () => now,
    hold: (h: boolean) => { held = h; if (now) { if (h) now.pause(); else if (!now.ended) now.play().catch(() => {}); } },
    drop: (name: string) => { clips.get(name)?.then(v => { if (v !== now) { v.removeAttribute('src'); v.load(); v.remove(); clips.delete(name); } }).catch(() => {}); },
    end: () => { turn++; clips.forEach(p => p.then(v => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }).catch(() => {})); clips.clear(); now = null; urls.forEach(u => URL.revokeObjectURL(u)); },
  };
}
