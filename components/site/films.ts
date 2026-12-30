/* May films play here? An iPhone in Low Power Mode does not let a film start by itself, and some people have switched on
   "Reduce Motion". Both see still pictures first, with a button: "Tap to start the films". After one tap everything moves, on
   every page of the visit. Browsers unlock each <video> only during a tap, so many empty ones are unlocked at once and used again and again. */
const pool: HTMLVideoElement[] = [], MANY = 48;
let wanted = false, button: HTMLButtonElement | null = null, again: (() => void) | null = null;

const fresh = () => {
  const v = document.createElement('video');
  v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.disablePictureInPicture = true; v.preload = 'auto'; v.tabIndex = -1;
  return v;
};
export const newVideo = () => pool.pop() ?? fresh();
/* a film is no longer needed: its element can play the next one */
export const giveBack = (v: HTMLVideoElement) => {
  v.pause(); v.onended = null; v.loop = false; v.remove(); v.removeAttribute('src'); v.removeAttribute('style'); delete v.dataset.clip; v.load();
  if (wanted && pool.length < MANY) pool.push(v);
};

/* somebody who asked for less movement, and has not tapped the button */
export const calm = () => {
  const yes = !wanted && matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (yes) offer();
  return yes;
};

/* films were not allowed to start: show the button */
export function offer() {
  if (button || wanted) return;
  button = document.createElement('button');
  button.type = 'button'; button.className = 'taptoplay';
  button.innerHTML = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2.8v14.4L17 10z"/></svg>Tap to start the films';
  button.addEventListener('click', () => {
    wanted = true;
    while (pool.length < MANY) { const v = fresh(); v.load(); pool.push(v); }
    document.querySelectorAll<HTMLVideoElement>('.sn .reel video').forEach(v => v.load()); // the sample Reels are in the page already
    button?.remove(); button = null; again?.();
  });
  (document.querySelector('.sn') ?? document.body).append(button);
}

/* SitePage.tsx says how to start the page's movement once more. The button belongs to one page */
export const onTap = (f: (() => void) | null) => { again = f; if (!f) { button?.remove(); button = null; } };

/* The page is there. Other companies' scripts can hold up the browser's own "load" for many seconds: do not wait for them */
let quiet: Promise<void> | null = null;
export const settled = () => (quiet ??= document.readyState === 'complete' ? Promise.resolve() : new Promise<void>(ok => { addEventListener('load', () => ok(), { once: true }); setTimeout(ok, 1200); }));
