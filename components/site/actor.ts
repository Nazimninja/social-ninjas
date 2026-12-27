/* The small ninja that jumps through the pages. There is only ever one of him.
   A page marks the empty places where he may stand with <Lane> (Parts.tsx). When such a place comes into view he jumps in;
   when the visitor goes on, he hops off and comes in again at the next place. Scrolling is never touched, only watched.
   His films are small: colour on the left half, his shape on the right half, put together here with WebGL so he has no background.
   The films show him from a camera that goes up and down with him. moves.ts says how high he is in each picture (1 = his own
   height) and this file does the travelling, so one film fits every screen.
   Reduced motion, data saver, or a phone that does not let films play: one still picture in every place. */
import { MOVES } from './moves';

const DIR = '/home-v3', FRAME = { w: 1.7045, h: 1.8182, floor: .875 }; // size of a picture and where his feet are, in his own heights
type Move = keyof typeof MOVES;
type Clip = { v: HTMLVideoElement; z: readonly number[] };
type Place = { el: HTMLElement; id: string; enter: Move; act: Move; from?: string; after?: string; until?: string; open: boolean };

/* films stay in memory while the visitor goes from page to page */
const files = new Map<string, Promise<string>>();
const file = (name: Move, small: boolean) => {
  const f = `mv-${String(name)}${small ? '-s' : ''}.mp4`;
  let p = files.get(f);
  if (!p) {
    p = fetch(`${DIR}/${f}`).then(async r => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return URL.createObjectURL(new Blob([await r.arrayBuffer()], { type: 'video/mp4' })); });
    files.set(f, p); p.catch(() => files.delete(f));
  }
  return p;
};

const VERT = 'attribute vec2 a;varying vec2 q;void main(){q=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;varying vec2 q;uniform sampler2D t,o;uniform float m;
vec4 at(sampler2D s){vec2 p=vec2(q.x*.5,1.-q.y);float e=.0016;p.x=clamp(p.x,e,.5-e);vec3 c=texture2D(s,p).rgb;float a=texture2D(s,p+vec2(.5,0.)).g;a=smoothstep(.02,.98,a);return vec4(min(c,vec3(a)),a);}
void main(){vec4 n=at(t);gl_FragColor=m<1.?mix(at(o),n,m):n;}`;

function screen(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;
  const add = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram()!; gl.attachShader(prog, add(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, add(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0);
  const tex = [0, 1].map(() => {
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  });
  gl.uniform1i(gl.getUniformLocation(prog, 't'), 0); gl.uniform1i(gl.getUniformLocation(prog, 'o'), 1);
  const mix = gl.getUniformLocation(prog, 'm');
  return {
    /* a new picture from the film */
    take(v: HTMLVideoElement) {
      const W = v.videoWidth / 2, H = v.videoHeight;
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
    },
    /* keep the last picture, to melt from one film into the next */
    keep() { tex.reverse(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]); },
    draw(m: number) { gl.uniform1f(mix, m); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
    end() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

export function startActor(root: HTMLElement): () => void {
  const places: Place[] = [...root.querySelectorAll<HTMLElement>('.lane')].map(el => ({ el, id: el.dataset.lane!, enter: (getComputedStyle(el).getPropertyValue('--enter').trim() || el.dataset.enter || 'drop') as Move, act: (el.dataset.act || 'wave') as Move, from: el.dataset.from, after: el.dataset.after, until: el.dataset.until, open: getComputedStyle(el).getPropertyValue('--open').trim() === '1' }));
  if (!places.length) return () => {};
  const net = (navigator as any).connection as { saveData?: boolean } | undefined;
  let dead = false;
  const pictures = () => { for (const p of places) if (!p.el.querySelector('img')) { const i = new Image(); i.loading = 'lazy'; i.alt = ''; i.src = `${DIR}/mv-stand.webp`; i.width = 840; i.height = 896; p.el.append(i); } };
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || net?.saveData) { pictures(); return () => {}; }

  const layer = document.createElement('div'), canvas = document.createElement('canvas'), shade = document.createElement('div'), hit = document.createElement('button');
  layer.className = 'actor'; layer.setAttribute('aria-hidden', 'true'); shade.className = 'under'; hit.tabIndex = -1; hit.type = 'button';
  const box = document.createElement('div'); box.className = 'figure'; box.append(canvas); layer.append(shade, box, hit); root.append(layer);
  const film = screen(canvas);
  if (!film) { layer.remove(); pictures(); return () => {}; }

  const gone = new AbortController(), signal = gone.signal, clips = new Map<Move, Promise<Clip>>();
  const small = places[0].el.offsetWidth * Math.min(3, devicePixelRatio) < 380;
  const get = (name: Move) => {
    let p = clips.get(name);
    if (p) return p;
    p = file(name, small).then(async url => {
      const v = document.createElement('video');
      v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.disablePictureInPicture = true; v.preload = 'auto'; v.tabIndex = -1; v.src = url; layer.append(v);
      if (v.readyState < 2) await new Promise<void>((ok, no) => { v.addEventListener('loadeddata', () => ok(), { once: true }); v.addEventListener('error', no, { once: true }); setTimeout(ok, 4000); v.load(); });
      return { v, z: MOVES[name] };
    });
    clips.set(name, p); p.catch(() => clips.delete(name));
    return p;
  };

  /* ---- where he is ---- */
  let at: Place | null = null, now: Clip | null = null, move: Move | '' = '', turn = 0, raf = 0, fresh = false, frame = 0, melt = 1, last = 0, busy = false, rested = 0, timer = 0;
  let go: { x: number; floor: number; body: number; top: number; x0?: number; k: number } | null = null;
  const spot = (p: Place) => {
    const r = p.el.getBoundingClientRect(), R = root.getBoundingClientRect(), s = p.el.closest('section')!.getBoundingClientRect();
    return { x: r.left + r.width / 2 - R.left, floor: r.bottom - R.top, body: r.width, top: s.top - R.top };
  };
  const travel = (p: Place, name: Move, from?: Place) => {
    const s = spot(p), z0 = MOVES[name][0];
    if (from) { const f = spot(from); go = { ...s, top: -1e5, x0: f.x, k: (s.floor - f.floor) / (z0 * s.body) }; }
    else go = { ...s, k: name === 'drop' || name === 'flip' ? Math.max(1, (s.floor - s.top + s.body * .12) / (z0 * s.body)) : 1 };
  };
  const put = () => {
    if (!go || !at || !now) return;
    const i = Math.min(now.z.length - 1, frame), h = now.z[i] * go.k, w = go.body * FRAME.w, H = go.body * FRAME.h;
    let x = go.x;
    if (go.x0 !== undefined) { const u = Math.max(0, Math.min(1, (i - 19) / 18)); x = go.x0 + (go.x - go.x0) * u; }
    const left = x - w / 2, top = go.floor - h * go.body - H * FRAME.floor;
    box.style.width = `${w}px`; box.style.height = `${H}px`; box.style.transform = `translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`;
    const cutTop = Math.max(0, go.top - top), below = (move === 'pop' || move === 'off') && !at.open ? Math.max(0, top + H - go.floor - 1) : 0;
    box.style.clipPath = cutTop || below ? `inset(${cutTop.toFixed(1)}px 0 ${below.toFixed(1)}px 0)` : '';
    box.style.opacity = at.open && h < 0 ? String(Math.max(0, 1 + h * 2.6)) : '1';
    const high = Math.max(0, h);
    shade.style.opacity = at.open ? String(Math.exp(-high * 2.4) * (h < 0 ? 0 : 1)) : '0';
    shade.style.width = `${go.body * 1.05}px`; shade.style.height = `${go.body * .16}px`; shade.style.transform = `translate(${(x - go.body * .525).toFixed(1)}px,${(go.floor - go.body * .085).toFixed(1)}px) scale(${1 + high * .5})`;
    hit.style.width = `${go.body * .7}px`; hit.style.height = `${go.body}px`; hit.style.transform = `translate(${(x - go.body * .35).toFixed(1)}px,${(go.floor - go.body).toFixed(1)}px)`;
  };
  const paint = (t: number) => {
    raf = 0;
    if (!now || dead) return;
    if (!('requestVideoFrameCallback' in now.v)) { frame = Math.floor((now.v as HTMLVideoElement).currentTime * 30 + .01); fresh = true; }
    if (melt < 1) { melt = Math.min(1, melt + (t - last) / 130); fresh = true; }
    last = t;
    if (fresh && now.v.readyState >= 2) { fresh = false; film.take(now.v); film.draw(melt); put(); }
    if (!now.v.paused || melt < 1) raf = requestAnimationFrame(paint);
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(paint); } };
  const listen = (c: Clip) => {
    const v = c.v as any;
    if (!v.requestVideoFrameCallback) return;
    v.requestVideoFrameCallback((_: number, m: { mediaTime: number }) => { if (now !== c || dead) return; frame = Math.round(m.mediaTime * 30); fresh = true; wake(); listen(c); });
  };

  /* play one film. Answers false when something newer came first */
  const play = async (name: Move, o: { loop?: boolean; before?: () => void } = {}) => {
    const mine = ++turn, c = await get(name);
    if (mine !== turn || dead) return false;
    c.v.loop = !!o.loop; if (c.v.currentTime > 0) c.v.currentTime = 0;
    const shown = layer.classList.contains('on') && !o.before;
    await c.v.play();
    if (mine !== turn || dead) { if (now !== c) c.v.pause(); return false; }
    if (now && now !== c) now.v.pause();
    if (shown) { film.keep(); melt = 0; } else melt = 1;
    now = c; move = name; frame = 0; fresh = c.v.readyState >= 2; o.before?.(); listen(c); wake();
    return true;
  };
  /* answers true when this film played to its end and nothing newer came in between */
  const ended = (c: Clip) => { const mine = turn; return new Promise<boolean>(ok => { c.v.addEventListener('ended', () => ok(mine === turn && !dead), { once: true, signal }); }); };
  const hide = () => { turn++; at = null; busy = false; move = ''; clearTimeout(timer); layer.classList.remove('on'); now?.v.pause(); now = null; };
  const rest = async () => {
    clearTimeout(timer);
    if (!at || !await play('idle', { loop: true })) return;
    /* a small sign of life now and then. After a while he stands still, which also saves battery */
    timer = window.setTimeout(async () => {
      if (!at || busy) return;
      if (rested++ >= 2) { now!.v.loop = false; return; }
      const act = at.act; if (await play(act) && await ended(now!) && at && !busy) rest().catch(() => {});
    }, rested ? 9000 : 3200);
  };
  const enter = async (p: Place, from?: Place) => {
    busy = true; clearTimeout(timer); rested = 0;
    const name: Move = from ? 'hop' : p.enter;
    const ok = await play(name, { before: () => { at = p; travel(p, name, from); layer.classList.toggle('dim', !!p.el.closest('.dark, .night')); layer.classList.add('on'); } });
    if (!ok) return;
    get('idle').catch(() => {});
    if (!await ended(now!)) return;
    go!.x0 = undefined; travel(p, 'idle'); busy = false; rest().catch(() => {}); decide();
  };
  const leave = async () => { busy = true; clearTimeout(timer); if (await play('off') && await ended(now!)) { hide(); decide(); } };

  /* ---- what is in view ---- */
  const seen = new Map<Element, number>(), spots = places.map(p => p.el), marks = new Map<string, Element>();
  for (const p of places) for (const s of [p.after, p.until]) if (s && !marks.has(s)) { const e = root.querySelector(s); if (e) marks.set(s, e); }
  const part = (e?: Element | null) => (e && seen.get(e)) || 0;
  const free = (p: Place) => !(p.after && part(marks.get(p.after)) > (p.open ? .3 : .22)) && !(p.until && part(marks.get(p.until)) > .4);
  let soon = 0;
  const decide = () => { clearTimeout(soon); soon = window.setTimeout(choose, 70); };
  const choose = () => {
    if (dead || document.hidden) return;
    if (at && part(at.el) === 0) hide();
    const next = places.filter(p => p !== at && part(p.el) >= .9 && free(p)).sort((a, b) => part(b.el) - part(a.el))[0];
    if (!at) { if (next && !busy) enter(next).catch(fail); return; }
    if (busy) return;
    if (next?.from === at.id) enter(next, at).catch(fail);
    else if (!free(at) || (next && part(at.el) < .5)) leave().catch(fail);
  };
  const fail = (e: unknown) => {
    busy = false;
    if (dead) return;
    if ((e as Error)?.name === 'NotAllowedError') { stop(); pictures(); } else hide();
  };
  const eye = new IntersectionObserver(l => { l.forEach(e => seen.set(e.target, e.intersectionRatio)); decide(); }, { rootMargin: '0px 0px -5% 0px', threshold: [0, .1, .22, .3, .4, .5, .7, .9, 1] });
  let queue = Promise.resolve();
  const near = new IntersectionObserver(l => l.forEach(e => {
    if (!e.isIntersecting) return;
    near.unobserve(e.target); const p = places.find(x => x.el === e.target)!;
    /* one after the other, so the film he needs first is there first */
    const list = [...new Set<Move>([p.from ? 'hop' : p.enter, 'idle', p.act, 'off', ...(p.from ? [p.enter] : [])])];
    queue = queue.then(async () => { for (const n of list) { if (dead) return; await get(n).catch(() => {}); } });
  }), { rootMargin: '90% 0px 90% 0px' });
  const size = new ResizeObserver(() => { if (at && go) { const k = go.k, x0 = go.x0; Object.assign(go, spot(at)); go.k = k; go.x0 = x0; if (x0 !== undefined) go.top = -1e5; put(); } });

  hit.addEventListener('click', async () => {
    if (!at || busy) return;
    clearTimeout(timer); rested = 0;
    try { if (await play(move === 'wave' ? 'point' : 'wave') && await ended(now!) && at && !busy) rest().catch(() => {}); } catch { /* he just stands there */ }
  }, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) now?.v.pause(); else { if (now && !now.v.ended) { now.v.play().catch(() => {}); wake(); } decide(); } }, { signal });

  const stop = () => { dead = true; turn++; gone.abort(); clearTimeout(timer); clearTimeout(soon); cancelAnimationFrame(raf); eye.disconnect(); near.disconnect(); size.disconnect(); clips.forEach(p => p.then(c => { c.v.pause(); c.v.removeAttribute('src'); c.v.load(); }).catch(() => {})); film.end(); layer.remove(); };
  const start = () => { if (dead) return; spots.forEach(e => { eye.observe(e); near.observe(e); }); marks.forEach(e => eye.observe(e)); size.observe(root); };
  if (document.readyState === 'complete') start(); else addEventListener('load', start, { signal, once: true });
  return stop;
}
