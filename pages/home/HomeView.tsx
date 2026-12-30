import React from 'react';
import { BookButton, More, SiteFooter, TopBar } from '../../components/site/Parts';
import { FAQ, FOUNDER, FOUNDER_PHOTO, TALL, WHATSAPP_URL } from '../../components/site/settings';
import House from './HouseView';
import Live from './live/Live';
import { DEMOS, FILMS, JOBS } from './demos';

/* The whole home page, as plain markup. scripts/prerender.js turns this same file into the static
   page that Google and first-time visitors get, so it must not touch window or document.
   The first screen's films are in hero.ts, the businesses in demos.ts, the rooms below in rooms.ts (HouseView.tsx, house.ts), looks are in home.css, house.css and components/site/site.css. */

/* The first picture of the film. It is in the page itself, the film follows after loading. */
const First = () => (
  <picture>
    <source media={TALL} srcSet={`${FILMS}/first-p.webp`} width={1080} height={2160} />
    <img src={`${FILMS}/first-w-1920.webp`} srcSet={`${FILMS}/first-w-1920.webp 1920w, ${FILMS}/first-w-2880.webp 2880w`} sizes="(min-aspect-ratio:16/10) 100vw, 160vh" width={1920} height={1200} alt="A small cloth ninja with a white headband stands in a dark blue room and looks at you." fetchPriority="high" />
  </picture>
);

const ROAD: [string, string][] = [
  ['We talk', '30 minutes, online and free. You tell us what you sell and what is not working.'],
  ['You get a plan and a price', 'After the call. You decide, with no pressure.'],
  ['We build it', 'Videos, ads, AI replies and your website, made for your business and written the way you speak.'],
  ['We keep what works', 'We look at the messages that came in, do more of what brought them and stop the rest.'],
];

const HomeView: React.FC = () => (
  <div className="sn home">
    <TopBar here="/" />
    <main id="main">

      {/* 1. The ninja. Pick a business and he shows what we would do for it. */}
      <section className="hero" id="hero" data-state="intro">
        <div className="stage">
          <First />
          <div className="clips" id="clips" aria-hidden="true" />
          <canvas id="look" aria-hidden="true" />
          <button className="poke" id="poke" aria-label="Say hi to the ninja" />
          <div className="star" id="star" aria-hidden="true"><svg viewBox="-50 -50 100 100"><path fill="#e8edf2" d="M0-50 10-10 0 0zM50 0 10 10 0 0zM0 50-10 10 0 0zM-50 0-10-10 0 0z" /><path fill="#7f93a8" d="M0-50-10-10 0 0zM50 0 10-10 0 0zM0 50 10 10 0 0zM-50 0-10 10 0 0z" /></svg></div>
        </div>
        <div className="shade" aria-hidden="true" />
        <div className="wrap words">
          <div className="say">
            <h1>Wake up to bookings, not missed messages.</h1>
          </div>
          <div className="story" id="story" hidden>
            <p className="line" id="line" aria-hidden="true" />
            <div className="talk1" id="talk1" aria-hidden="true" />
          </div>
          <ul className="jobs4" id="jobs4">{JOBS.map(j => <li key={j}>{j}</li>)}</ul>
          <p className="lead">We do all four, wherever you are.</p>
          <div className="acts"><BookButton /></div>
          <div className="ask" id="ask" role="group" aria-labelledby="asked">
            <p id="asked">See it for your business</p>
            <div>{DEMOS.map(d => <button key={d.id} data-id={d.id} aria-pressed="false">{d.name}</button>)}</div>
            <button className="next" id="next" type="button" aria-hidden="true" tabIndex={-1}><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 5.5l7.5 7.5-7.5 7.5" /></svg></button>
          </div>
          <p className="hide" id="said" aria-live="polite" />
        </div>
        <div className="wrap low"><span className="fine">An example, not a client.</span><button id="pause" aria-pressed="false"><span>Pause</span></button></div>
      </section>

      {/* 2. The visitor's own name on a Reel, an ad, a chat and a website, all of them working */}
      <Live />

      {/* 3. Down through the house: what we do, floor by floor, one real result, and the call */}
      <House />

      {/* 4. How it starts */}
      <section className="pad after" id="start">
        <div className="wrap">
          <div className="who1">
            <h2>What happens after you book.</h2>
            <div className="founder"><img src={FOUNDER_PHOTO} width="400" height="400" alt="Nazim Pasha" loading="lazy" /><div><h3>{FOUNDER.line}</h3><p>{FOUNDER.about}</p></div></div>
          </div>
          <ol className="road">{ROAD.map(([t, x]) => <li key={t}><h3>{t}</h3><p>{x}</p></li>)}</ol>
          <div className="try"><p className="lead">Want to try us first? Four Reels from your phone clips, $200.</p><More to="/samples">See the four-Reel start</More></div>
        </div>
      </section>

      <section className="pad faq tint">
        <div className="wrap">
          <div><h2>Questions people ask</h2><div className="acts lastcall"><BookButton /><a className="btn line" href={WHATSAPP_URL}>Message us on WhatsApp</a></div></div>
          <div>{FAQ.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p className="soft">{f.a}</p></details>)}</div>
        </div>
      </section>
    </main>
    <SiteFooter note="The clinic, the car, the restaurant, the salon, the home for sale, the ads, the coffee clip and the chats on this page are examples." />
  </div>
);

export default HomeView;
