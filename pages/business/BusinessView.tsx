import React from 'react';
import { Link } from 'react-router-dom';
import { BookButton, Closing, More, SiteFooter, TopBar } from '../../components/site/Parts';
import { TALL, WHATSAPP_URL } from '../../components/site/settings';
import { DEMOS, FILMS, JOBS } from '../home/demos';
import Live from '../home/live/Live';
import { BUSINESSES, type Business } from './words';

/* One page for each kind of business. The first screen is the home page's first screen with one film: it is complete as a still
   picture, then hero.ts plays the film once. Also made into static pages by scripts/prerender.js, so no window or document here.
   Looks are in business.css. */
export const STILLS = '/for';
const LINKS = ['/services/content-production', '/services/paid-ads', '/services/ai-automation', '/services/ai-appointment-setter'];

const BusinessView: React.FC<{ b: Business }> = ({ b }) => {
  const d = DEMOS.find(x => x.id === b.id)!;
  return (
    <div className="sn home business">
      <TopBar here={`/${b.path}`} />
      <main id="main">
        <section className="hero one" id="hero" data-state="intro" data-only={d.id}>
          <div className="stage">
            <picture>
              <source media={TALL} srcSet={`${FILMS}/${d.id}-end-p.webp`} width={1080} height={2160} />
              <img src={`${FILMS}/${d.id}-end-w-1920.webp`} srcSet={`${FILMS}/${d.id}-end-w-1920.webp 1920w, ${FILMS}/${d.id}-end-w-2880.webp 2880w`} sizes="(min-aspect-ratio:16/10) 100vw, 160vh" width={1920} height={1200} alt={d.alt} fetchPriority="high" />
            </picture>
            <div className="clips" id="clips" aria-hidden="true" />
            <canvas id="look" aria-hidden="true" />
            <button className="poke" id="poke" aria-hidden="true" tabIndex={-1} />
            <div className="star" id="star" aria-hidden="true" />
          </div>
          <div className="shade" aria-hidden="true" />
          <div className="wrap words">
            <div className="say"><h1>{b.title}</h1><p className="lead">{b.lead}</p></div>
            <div className="story" id="story" hidden><p className="line" id="line" aria-hidden="true" /><div className="talk1" id="talk1" aria-hidden="true" /></div>
            <ul className="jobs4" id="jobs4">{JOBS.map(j => <li key={j}>{j}</li>)}</ul>
            <div className="acts"><BookButton /></div>
            <div className="ask" id="ask"><div><button data-id={d.id} aria-pressed="false">Watch it again</button></div><button className="next" id="next" type="button" aria-hidden="true" tabIndex={-1} /></div>
            <p className="hide" id="said" aria-live="polite" />
          </div>
          <div className="wrap low"><span className="fine">An example, not a client.</span><button id="pause" aria-pressed="false"><span>Pause</span></button></div>
        </section>

        <Live only={b.id} />

        <section className="pad shows">
          <div className="wrap">
            <h2>What we do for {b.who}.</h2>
            <ol>{b.show.map(([t, x], i) => (
              <li key={t}>
                <img src={`${STILLS}/${b.id}-${i + 1}.webp`} width={1080} height={720} alt="" loading="lazy" decoding="async" />
                <h3><Link to={LINKS[i]}>{t}</Link></h3><p className="soft">{x}</p>
              </li>))}
            </ol>
          </div>
        </section>

        <section className="pad tint ideas">
          <div className="wrap two">
            <h2>Four videos we would start with.</h2>
            <div><ul>{b.ideas.map(x => <li key={x}>{x}</li>)}</ul><p className="soft">You film short clips with your phone. We write, cut and post.</p><More to="/samples">See sample Reels</More></div>
          </div>
        </section>

        <section className="pad dark asks">
          <div className="wrap two">
            <div><h2>They ask at 11 at night. They get an answer.</h2><h3>When it stops</h3><p className="soft">{b.stops}</p></div>
            <div className="chat" role="group" aria-label="Example chat">{b.asks.map(([q, a]) => <React.Fragment key={q}><p className="them">{q}</p><p className="us">{a}</p></React.Fragment>)}<p className="fine">Example messages. The assistant uses your own information.</p></div>
          </div>
        </section>

        <section className="pad proof1">
          <div className="wrap two">
            <h2>12 luxury cars sold in 3 months, for one car dealer.</h2>
            <div>
              <p className="lead">We made the videos and set up the AI that answered the messages. In an average month 5.4 times more people saw them than before.</p>
              <More to="/case-studies">See the numbers</More>
              <p className="fine">One client, in one market. {b.id === 'car' ? 'Your results will be different.' : 'Your business is different, and so are your results.'}</p>
            </div>
          </div>
        </section>

        <section className="pad faq tint">
          <div className="wrap">
            <div><h2>Questions people ask</h2><div className="acts lastcall"><BookButton /><a className="btn line" href={WHATSAPP_URL}>Message us on WhatsApp</a></div></div>
            <div>{b.faq.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p className="soft">{a}</p></details>)}<p className="guide"><More to={b.read[0]}>{b.read[1]}</More></p></div>
          </div>
        </section>

        <nav className="pad trades" aria-label="Other businesses">
          <div className="wrap"><h2>Not {b.id === 'realestate' ? 'in real estate' : `a ${d.name.toLowerCase()}`}?</h2><Kinds not={b.id} /></div>
        </nav>

        <Closing title={b.close} text="30 minutes, free, wherever you are. You hear what we would do first." />
      </main>
      <SiteFooter note="The rooms, the chats and the bookings on this page are examples." />
    </div>
  );
};

/* Pictures that lead to the business pages. Also on the services page. */
export const Kinds: React.FC<{ not?: string }> = ({ not }) => (
  <ul className="kinds5">{BUSINESSES.filter(x => x.id !== not).map(x => <li key={x.id}><Link to={`/${x.path}`}><img src={`${STILLS}/${x.id}-1.webp`} width={1080} height={720} alt="" loading="lazy" decoding="async" /><h3>{x.name}</h3></Link></li>)}</ul>
);

export default BusinessView;
