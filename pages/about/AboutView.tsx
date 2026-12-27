import React from 'react';
import { BookButton, CallSteps, Closing, More, Opener, Pic, SiteFooter, TopBar } from '../../components/site/Parts';

/* The about page. Only facts we can show. */

const HOW: [string, string][] = [
  ['We look at sales, not likes', 'Likes are nice. We watch messages, bookings and sales, and we change the work when they do not move.'],
  ['We answer fast', 'People ask at night and on weekends. Our AI replies then, and calls a person when one is needed.'],
  ['You see the numbers', 'You get a clear report of what we did, what it cost and what came in.'],
  ['We test, keep and stop', 'We try different videos and ads, keep the ones that bring people and stop the rest.'],
];

const AboutView: React.FC = () => (
  <div className="sn about">
    <TopBar here="/about" />
    <main id="main">
      <Opener title="We bring people in, and answer them." text="Social Ninja's is a marketing agency from Bangalore, India, founded in 2022. We make videos, run ads, set up AI replies and build websites for businesses all over the world." enter="flip" act="wave">
        <div className="acts"><BookButton /></div>
      </Opener>

      <section className="pad how">
        <div className="wrap">
          <h2>How we work</h2>
          <ul>{HOW.map(([t, p]) => <li key={t}><h3>{t}</h3><p className="soft">{p}</p></li>)}</ul>
        </div>
      </section>

      <section className="shown dark">
        <Pic name="prints" w={2160} h={1620} widths={[1080, 2160]} sizes="(max-width:960px) 100vw, 50vw" alt="Five printed example ads on a wooden table. One is marked with a blue pencil." />
        <div className="wrap">
          <h2>12 luxury cars sold in 3 months, for one car dealer.</h2>
          <p className="soft">We made the videos and set up the AI that answered the messages. In an average month 5.4 times more people saw them than before.</p>
          <More to="/case-studies">See the numbers</More>
          <p className="fine">One client, in one market. Your results will be different. The ads in the picture are examples.</p>
        </div>
      </section>

      <section className="pad" id="start">
        <div className="wrap">
          <h2 className="head">It starts with a free call.</h2>
          <CallSteps />
        </div>
      </section>

      <Closing title="Say hello." text="Tell us about your business. 30 minutes, free, wherever you are." />
    </main>
    <SiteFooter />
  </div>
);

export default AboutView;
