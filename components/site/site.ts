/* Movement shared by every page in the new look: the top bar, the menu and links inside the page.
   Scrolling itself is never touched. startSite() returns a function that undoes everything. */

/* where the visitor was on each page when they left it, for the back button */
export const places: Record<string, number> = {};
/* did the last page change come from the back or forward button? Set in App.tsx, because inside <Routes location> the
   router always answers yes */
export const nav = { back: false };

export function startSite(root: HTMLElement, path: string): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as T;
  const html = document.documentElement, gone = new AbortController(), signal = gone.signal;

  /* the bar turns white after the first bit of scrolling */
  const bar = $('.bar');
  const tone = () => { bar.classList.toggle('solid', scrollY > 24); root.classList.toggle('down', scrollY > innerHeight * .8); };
  tone();
  addEventListener('scroll', tone, { passive: true, signal });

  /* menu (the page for ads has none) */
  const menu = $('.menu'), burger = $('.burger'), shut = $('.shut');
  const others = ([...root.children] as HTMLElement[]).filter(e => e !== menu);
  const isOpen = () => !!menu?.classList.contains('open');
  const open = (o: boolean) => {
    menu.classList.toggle('open', o); menu.inert = !o; burger.setAttribute('aria-expanded', String(o));
    html.style.overflow = o ? 'hidden' : ''; others.forEach(e => { e.inert = o; });
    (o ? shut : burger).focus({ preventScroll: true });
  };
  if (menu) {
    menu.inert = true;
    burger.addEventListener('click', () => open(true), { signal });
    shut.addEventListener('click', () => open(false), { signal });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) open(false); }, { signal });
  matchMedia('(min-width:961px)').addEventListener('change', e => { if (e.matches && isOpen()) open(false); }, { signal });

  root.addEventListener('click', e => {
    const a = (e.target as Element).closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute('href')!;
    if (href === path) { // the page we are already on
      e.preventDefault(); e.stopPropagation();
      if (isOpen()) open(false);
      scrollTo({ top: 0, behavior: 'instant' });
    } else if (href.startsWith('/')) places[path] = scrollY;
    else if (href.startsWith('#')) {
      const to = document.getElementById(href.slice(1));
      if (!to) return;
      e.preventDefault();
      to.scrollIntoView({ behavior: 'instant' });
      to.tabIndex = -1; to.style.outline = 'none'; to.focus({ preventScroll: true });
    }
  }, { signal, capture: true });

  return () => { gone.abort(); html.style.overflow = ''; };
}
