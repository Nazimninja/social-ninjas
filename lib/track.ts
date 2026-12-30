/* Counting visitors (Google Analytics and the Meta pixel). The tags themselves are in index.html, which sends nothing by itself:
   every page is counted here, once. Our own HQ (/admin) and the workout app (/app) are never counted.
   What is counted: page_view, real_visitor (once a visit, when somebody scrolls, taps or types: robots do not),
   whatsapp_click, book_call_click, contact_click and generate_lead (the form, only when the message arrived). */
type Tags = { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void };
const tags = () => window as unknown as Tags;
/* also not on a test address of Cloudflare */
const ours = (path: string) => location.hostname.endsWith('.pages.dev') || /^\/(admin|app|standalone-crm)(\/|$)/.test(path);

/* always with the slash at the end, so one page is one line in the report */
const here = () => location.pathname.replace(/\/*$/, '/');

const event = (name: string, more: Record<string, unknown> = {}) => {
  if (!ours(location.pathname)) tags().gtag?.('event', name, { page_path: here(), ...more });
};

export function pageView() {
  if (ours(location.pathname)) return;
  tags().gtag?.('event', 'page_view', { page_path: here() + location.search, page_location: location.origin + here() + location.search, page_title: document.title });
  tags().fbq?.('track', 'PageView');
}

export function lead(label: string) {
  event('generate_lead', { event_category: 'Contact', event_label: label });
  tags().fbq?.('track', 'Lead', { content_name: label });
}

/* Started once, in App.tsx. Links are recognised by where they go, so a new button is counted by itself. */
export function watchVisitor(): () => void {
  const off = new AbortController(), signal = off.signal;
  const real = () => {
    if (ours(location.pathname)) return;
    try { if (sessionStorage.getItem('sn-real')) return; sessionStorage.setItem('sn-real', '1'); } catch { /* storage is blocked: count it anyway */ }
    event('real_visitor');
  };
  for (const e of ['pointerdown', 'touchstart', 'wheel', 'keydown']) addEventListener(e, real, { once: true, passive: true, signal });
  document.addEventListener('click', e => {
    const href = (e.target as Element | null)?.closest?.('a')?.getAttribute('href') || '';
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) { event('whatsapp_click'); tags().fbq?.('track', 'Contact'); }
    else if (href.startsWith('https://calendly.com/')) { event('book_call_click'); tags().fbq?.('track', 'Schedule'); }
    else if (/^(mailto|tel):/.test(href)) event('contact_click', { way: href.startsWith('tel') ? 'phone' : 'email' });
  }, { capture: true, signal });
  return () => off.abort();
}
