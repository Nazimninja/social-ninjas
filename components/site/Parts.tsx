import React from 'react';
import { Link } from 'react-router-dom';
import { BOOKING_URL, CALL_STEPS, EMAIL, FOUNDER, FOUNDER_PHOTO, PICS, WHATSAPP_URL } from './settings';

/* The shared pieces of every page in the new look: top bar, footer, buttons, pictures and the closing call.
   They are plain markup and must not touch window or document, because scripts/prerender.js also turns
   them into the static pages. Looks are in site.css, the menu and other movement in site.ts. */

export const Arrow = () => (
  <svg className="arr" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 9h12.5M10.5 4.5 15 9l-4.5 4.5" /></svg>
);

export const BookButton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <a className={`btn ${className}`.trim()} href={BOOKING_URL}>Book a free call</a>
);

/* An arrow link, for "see more" */
export const More: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link className="more" to={to}>{children}<Arrow /></Link>
);

/* A picture with a small and a large file for each shape. `m` is the phone crop, if there is one. */
type PicProps = { name: string; w: number; h: number; widths: number[]; sizes?: string; m?: { w: number; h: number; widths: number[] }; alt: string; eager?: boolean; className?: string };
const set = (name: string, widths: number[]) => widths.map(w => `${PICS}/${name}-${w}.webp ${w}w`).join(', ');
export const Pic: React.FC<PicProps> = ({ name, w, h, widths, sizes = '100vw', m, alt, eager, className }) => (
  <picture className={className}>
    {m && <source media="(max-width:760px)" srcSet={set(`${name}-m`, m.widths)} sizes="100vw" width={m.w} height={m.h} />}
    <img src={`${PICS}/${name}-${widths[0]}.webp`} srcSet={set(name, widths)} sizes={sizes} width={w} height={h} alt={alt} loading={eager ? undefined : 'lazy'} decoding="async" />
  </picture>
);

/* An empty place where the small ninja may stand (actor.ts). `enter`: how he comes in. `act`: what he does while he waits.
   `from`: the place he can hop down from. `after`: he waits until this picture has gone. `until`: he leaves when this one comes. */
type Move = 'drop' | 'pop' | 'flip' | 'wave' | 'point';
export const Lane: React.FC<{ id: string; enter?: Move; act?: Move; from?: string; after?: string; until?: string }> = ({ id, enter, act, from, after, until }) => (
  <span className="lane" data-lane={id} data-enter={enter} data-act={act} data-from={from} data-after={after} data-until={until} aria-hidden="true" />
);

/* The first part of an inner page: words on the left, the small ninja on the right */
export const Opener: React.FC<{ title: React.ReactNode; text: React.ReactNode; enter: Move; act?: Move; children?: React.ReactNode }> = ({ title, text, enter, act, children }) => (
  <section className="opening">
    <div className="wrap">
      <h1>{title}</h1>
      <p className="lead">{text}</p>
      {children}
      <Lane id="top" enter={enter} act={act} />
    </div>
  </section>
);

const LINKS: [string, string][] = [['/services', 'Services'], ['/case-studies', 'Results'], ['/samples', 'Samples'], ['/about', 'About'], ['/contact', 'Contact']];

export const Name = () => (<><img src={`${PICS}/logo.webp`} width="150" height="120" alt="" />Social Ninja's</>);

/* `here` marks the page you are on. The bar is clear over a full picture and turns white once you scroll. */
export const TopBar: React.FC<{ here: string }> = ({ here }) => {
  const at = (to: string) => (to === here ? 'page' as const : undefined);
  return (
    <>
      <a className="skip" href="#main">Skip to the page</a>
      <header className="bar">
        <div className="wrap">
          <Link className="name" to="/" aria-label="Social Ninja's, home"><Name /></Link>
          <nav aria-label="Main">{LINKS.map(([to, t]) => <Link key={to} to={to} aria-current={at(to)}>{t}</Link>)}</nav>
          <BookButton className="small" />
          <button className="burger" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 9h20M3 17h20" /></svg></button>
        </div>
      </header>
      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="wrap top"><span className="name"><Name /></span><button className="shut" aria-label="Close menu"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5.5 5.5l15 15M20.5 5.5l-15 15" /></svg></button></div>
        <nav className="wrap" aria-label="Menu"><Link to="/" aria-current={at('/')}>Home</Link>{LINKS.map(([to, t]) => <Link key={to} to={to} aria-current={at(to)}>{t}</Link>)}</nav>
        <div className="wrap end"><BookButton /><a className="btn line" href={WHATSAPP_URL}>Message us on WhatsApp</a></div>
      </div>
    </>
  );
};

/* How a call works, with the founder. Used on the home page and ready for About and Contact. */
export const CallSteps = () => (
  <div className="steps">
    <div className="founder">
      <img src={FOUNDER_PHOTO} width="400" height="400" alt="Nazim Pasha" loading="lazy" />
      <div><h3>{FOUNDER.line}</h3><p>{FOUNDER.about}</p></div>
    </div>
    <ol>{CALL_STEPS.map(s => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
  </div>
);

/* The last thing on every page: one dark picture, one line, one button */
export const Closing: React.FC<{ title: React.ReactNode; text: string }> = ({ title, text }) => (
  <section className="closing" id="book">
    <Pic name="call" w={2880} h={1800} widths={[1440, 2160, 2880]} m={{ w: 1290, h: 1380, widths: [860, 1290] }} alt="The ninja waits on a desk in the evening, next to an open notebook and a cup of coffee." />
    <div className="wrap">
      <h2>{title}</h2>
      <p className="lead">{text}</p>
      <div className="acts"><BookButton className="light" /><a className="btn line light" href={WHATSAPP_URL}>Message us on WhatsApp</a></div>
    </div>
  </section>
);

/* The round WhatsApp button. It comes after the first screen (site.ts), so it never covers the films' own buttons */
const WhatsApp = () => (
  <a className="wa" href={WHATSAPP_URL} aria-label="Message us on WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.91-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34zM12.05 21.8h0a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.45-4.44 9.89-9.9 9.89zm8.41-18.3A11.81 11.81 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.09.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.48-8.4z" /></svg></a>
);

export const SiteFooter: React.FC<{ note?: string }> = ({ note }) => (
  <footer>
    <WhatsApp />
    <div className="wrap">
      <div className="who"><span className="name"><Name /></span><p>Based in Bangalore, India. Working with businesses all over the world.</p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
      <div className="cols">
        <div><h2>Services</h2><Link to="/services">All services</Link><Link to="/services/content-production">Videos and content</Link><Link to="/services/paid-ads">Paid ads</Link><Link to="/services/ai-automation">AI replies</Link><Link to="/ai-products">AI products</Link></div>
        <div><h2>For</h2><Link to="/clinic-marketing">Clinics</Link><Link to="/car-dealer-marketing">Car dealers</Link><Link to="/restaurant-marketing">Restaurants</Link><Link to="/salon-marketing">Salons</Link><Link to="/real-estate-marketing">Real estate</Link></div>
        <div><h2>Company</h2><Link to="/about">About</Link><Link to="/case-studies">Results</Link><Link to="/samples">Samples</Link><Link to="/blog">Blog</Link><Link to="/contact">Contact</Link></div>
        <div><h2>More</h2><a href="https://www.instagram.com/socialninja.s/">Instagram</a><a href="https://www.linkedin.com/company/99078419/">LinkedIn</a><Link to="/tools">Free tools</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div>
      </div>
      <p className="fine">© Social Ninja's.{note && ` ${note}`}</p>
    </div>
  </footer>
);
