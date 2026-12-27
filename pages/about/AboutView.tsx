import React from 'react';
import { BookButton, More, SiteFooter, TopBar } from '../../components/site/Parts';
import { Scene } from '../../components/site/Scene';
import { FOUNDER_PHOTO } from '../../components/site/settings';

/* The about page: a wall with pictures, and a letter on it. Only facts we can show. */

const HOW: [string, string][] = [
  ['We look at sales, not likes.', 'Likes are nice. We watch messages, bookings and sales, and we change the work when they do not move.'],
  ['We answer fast.', 'People ask at night and on weekends. Our AI replies then, and calls a person when one is needed.'],
  ['You see the numbers.', 'You get a clear report of what we did, what it cost and what came in.'],
  ['We test, keep and stop.', 'We try different videos and ads, keep the ones that bring people and stop the rest.'],
];

const AboutView: React.FC = () => (
  <div className="sn about">
    <TopBar here="/about" />
    <main id="main">
      <Scene id="about" m={[1290, 1376]} eager alt="The ninja has hung a photo of Nazim Pasha on a sunny wall, between framed example ads, and looks pleased with it." />
      <article className="letter">
        <h1>You run the business. We bring the people in.</h1>
        <p className="lead">Social Ninja's is a marketing agency from Bangalore, India, founded in 2022. We work online with businesses all over the world.</p>
        <p>A good business can still be a quiet one. Too few people know about it, and the ones who write at night get no answer. That is the part we do: videos that stop the thumb, ads that bring messages, an AI that answers, and a website that gets you booked.</p>
        <p>And the ninja? He works fast, he keeps quiet about it, and he never leaves before the job is done. We try to be like him.</p>
        <h2>How we work</h2>
        {HOW.map(([t, p]) => <p key={t}><b>{t}</b> {p}</p>)}
        <h2>Has it worked?</h2>
        <p>For one car dealer: 12 luxury cars sold in the first three months, and 5.4 times more people reached in an average month than before. We made the videos and set up the AI that answered the messages. It is one client in one market, and your results will be different.</p>
        <More to="/case-studies">See the numbers</More>
        <div className="sign">
          <img src={FOUNDER_PHOTO} width="400" height="400" alt="Nazim Pasha" loading="lazy" />
          <div><p><b>Nazim Pasha</b><br />Founder. He takes the calls himself.</p><BookButton /></div>
        </div>
      </article>
    </main>
    <SiteFooter note="The ads on the wall are examples." />
  </div>
);

export default AboutView;
