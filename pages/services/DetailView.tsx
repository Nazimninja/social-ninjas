import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Arrow, BookButton, CallSteps, Closing, More, Opener, Pic, SiteFooter, TopBar } from '../../components/site/Parts';
import { DETAILS } from './detail';

/* One page for each service, drawn from the words in detail.ts. Like the other new pages it is also turned into the static
   pages by scripts/prerender.js, so it must not touch window or document. Looks are in detail.css. */

const PICTURES = {
  film: <Pic name="film" w={2880} h={1700} widths={[1440, 2160, 2880]} m={{ w: 1290, h: 900, widths: [860, 1290] }} alt="A phone on a small wooden tripod films the ninja in front of light blue paper." />,
  prints: <Pic name="prints" w={2160} h={1620} widths={[1080, 2160]} alt="Five printed example ads on a wooden table." />,
  close: null,
};

const DetailView: React.FC = () => {
  const s = DETAILS.find(x => x.id === useLocation().pathname.split('/')[2]);
  if (!s) return null;
  return (
    <div className="sn detail">
      <TopBar here="/services" />
      <main id="main">
        <Opener title={s.title} text={s.lead} enter="drop" act={s.act || 'wave'}>
          <div className="acts"><BookButton /></div>
        </Opener>

        <section className="pad gets">
          <div className="wrap two">
            <div><h2>What you get</h2><p className="soft"><Link to="/services">All services</Link></p></div>
            <dl>{s.get.map(([t, x]) => <div key={t}><dt>{t}</dt><dd className="soft">{x}</dd></div>)}</dl>
          </div>
        </section>

        {PICTURES[s.pic] && <div className="wide">{PICTURES[s.pic]}{s.pic === 'prints' && <p className="fine">These ads are examples.</p>}</div>}

        <section className="pad tint turns">
          <div className="wrap">
            <h2 className="head">How it works</h2>
            <ol>{s.how.map(([t, x]) => <li key={t}><h3>{t}</h3><p className="soft">{x}</p></li>)}</ol>
          </div>
        </section>

        <section className="pad dark once">
          <div className="wrap two">
            <h2>12 luxury cars sold in 3 months, for one car dealer.</h2>
            <div>
              <p className="lead">We made the videos and set up the AI that answered the messages. In an average month 5.4 times more people saw them than before.</p>
              <More to="/case-studies">See the numbers</More>
              <p className="fine">One client, in one market. Your results will be different.</p>
            </div>
          </div>
        </section>

        <section className="pad faq" id="faq">
          <div className="wrap">
            <h2>Questions people ask</h2>
            <div>{s.faq.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p className="soft">{a}</p></details>)}
              {s.id === 'paid-ads' && <p className="guide"><More to="/blog/meta-ads-agency-pricing-india-2026">What do agencies in India charge? Our guide</More></p>}</div>
          </div>
        </section>

        <section className="pad tint" id="start">
          <div className="wrap"><h2 className="head">It starts with a free call.</h2><CallSteps /></div>
        </section>

        <nav className="pad others" aria-label="Other services">
          <div className="wrap"><h2 className="head">Goes well with it</h2>
            <ul>{s.also.map(id => <li key={id}><Link to={`/services/${id}`}>{DETAILS.find(x => x.id === id)!.name} <Arrow /></Link></li>)}</ul></div>
        </nav>

        <Closing title={s.close} text="30 minutes, free, wherever you are. You hear what we would do first." />
      </main>
      <SiteFooter />
    </div>
  );
};

export default DetailView;
