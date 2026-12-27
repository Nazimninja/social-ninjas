import React from 'react';
import { BookButton, More, SiteFooter, TopBar } from '../../components/site/Parts';
import { Scene } from '../../components/site/Scene';
import { HOUSE } from '../home/rooms';
import { caseStudies } from '../../data/caseStudies';

/* The results page. Every number is from the dealer's own Instagram and Meta figures (_hq/case-studies). The client is never named. */

const MONTH: [string, string, string, string, number][] = [
  ['People reached', '8,100', '43,500', '5.4x', 8100 / 43500],
  ['Views', '12,000', '82,400', '6.9x', 12000 / 82400],
  ['Shares', '33', '293', '8.9x', 33 / 293],
  ['Posts', '5', '26', '5.2x', 5 / 26],
];
const DID: [string, string][] = [
  ['A new Reel almost every day', 'Delivery days, walkarounds, and two very different cars for the same price. Posts went from about 5 to about 26 a month.'],
  ['One upload, every platform', 'The team drops a video in a shared folder. It goes out on Instagram, Facebook and YouTube by itself.'],
  ['An AI that answers', "It replies to messages and comments day and night, in the customer's language. It takes a name and number, sends details of the right car, and hands serious buyers to the sales team."],
  ['Ads that ask the right questions', 'WhatsApp chats were cheap, but few people were serious. So we changed to a form that checks the phone number and asks for brand, budget and time. It brought 31 checked contacts at about $0.41 each.'],
];
const LEARNED: [string, string][] = [
  ['Many videos with a strong start win.', 'The same kind of cars, told as stories, gave five times the monthly reach.'],
  ['Cheap contacts are not the goal.', 'We paid a little more for each one, to talk to people with a budget and a date.'],
  ['Speed matters.', 'People ask at night and on weekends. A quick answer keeps them.'],
];

const ResultsView: React.FC = () => (
  <div className="sn results">
    <TopBar here="/case-studies" />
    <main id="main">
      <section className="garage">
        <Scene id="results" m={[1290, 1290]} eager alt="The ninja polishes the first of twelve cars in a long, dark garage. The lights above them go on one after the other." />
        <div className="over">
          <h1><b>12</b> luxury cars sold in 3 months.</h1>
          <p className="lead">One client, a dealer of used luxury cars in India. These are the real numbers from our first three months together.</p>
        </div>
      </section>

      <section className="climb">
        <h2 className="wrap">Their Instagram in an average month</h2>
        <dl>
          {MONTH.map(([name, before, after, times, w]) => (
            <div key={name} style={{ '--w': w } as React.CSSProperties}><dt className="wrap"><b>{name}</b><em>{times.replace('x', ' times')}</em></dt><dd className="wrap"><span className="was"><i>before us</i> {before}</span><span className="now"><i>with us</i> {after}</span></dd></div>
          ))}
        </dl>
        <p className="fine wrap">Before: January to July 2026. With us: August to October 2026. From the dealer's own Instagram and Meta ad figures. The dealer asked us not to give its name.</p>
      </section>

      <section className="pad did">
        <div className="wrap">
          <h2>What we did</h2>
          <ol>{DID.map(([t, p]) => <li key={t}><h3>{t}</h3><p className="soft">{p}</p></li>)}</ol>
        </div>
      </section>

      <section className="pad tint learned">
        <div className="wrap">
          <h2>What we learned</h2>
          <div className="three">{LEARNED.map(([t, p]) => <p key={t}><b>{t}</b> {p}</p>)}</div>
          <More to="/case-studies/luxury-car-dealer">Read the full story</More>
          <p className="fine">One client, in one market. Your results will be different.</p>
        </div>
      </section>

      <section className="pad plans">
        <div className="wrap">
          <div><h2>What we would do for you</h2><p className="soft">Two sample plans. They are not clients and not results. They show how we think.</p></div>
          <ul>
            {caseStudies.filter(s => s.isSample).map(s => (
              <li key={s.slug}>
                <p className="fine">Sample plan, {s.mainMetric} days</p>
                <h3>{s.client.replace('A D2C Skincare Brand', 'A skincare brand that sells online').replace('A Local Restaurant', 'A local restaurant')}</h3>
                <p className="soft">{s.solution}</p>
                <More to={`/case-studies/${s.slug}`}>See the plan</More>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="seat">
        <Scene id="call" dir={HOUSE} clips="in loop up" m={[1290, 1421]} alt="The ninja rests his hand on a blue armchair in a warm, sunny corner with two cups of coffee." />
        <div className="over">
          <h2>What could it be for you?</h2>
          <p className="lead">Tell us what you sell. In a free 30-minute call we say what we think is realistic.</p>
          <BookButton />
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>
);

export default ResultsView;
