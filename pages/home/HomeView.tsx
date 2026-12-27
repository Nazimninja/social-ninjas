import React from 'react';
import { Link } from 'react-router-dom';
import { BookButton, CallSteps, Closing, Lane, More, Pic, SiteFooter, TopBar } from '../../components/site/Parts';
import { FAQ, TALL } from '../../components/site/settings';
import { DEMOS, FILMS, JOBS } from './demos';

/* The whole home page, as plain markup. scripts/prerender.js turns this same file into the static
   page that Google and first-time visitors get, so it must not touch window or document.
   The first screen's films are in hero.ts, the businesses in demos.ts, looks are in home.css and components/site/site.css. */

/* The first picture of the film. It is in the page itself, the film follows after loading. */
const First = () => (
  <picture>
    <source media={TALL} srcSet={`${FILMS}/first-p.webp`} width={1080} height={2160} />
    <img src={`${FILMS}/first-w-1920.webp`} srcSet={`${FILMS}/first-w-1920.webp 1920w, ${FILMS}/first-w-2880.webp 2880w`} sizes="(min-aspect-ratio:16/10) 100vw, 160vh" width={1920} height={1200} alt="A small cloth ninja with a white headband stands in a dark blue room and looks at you." fetchPriority="high" />
  </picture>
);

const Chat: React.FC<{ id: number; children: React.ReactNode }> = ({ id, children }) => (
  <div className="chat" role="tabpanel" id={`c${id}`} aria-labelledby={`t${id}`} tabIndex={0}>{children}</div>
);
const Them: React.FC<{ lang?: string; en?: string; children: React.ReactNode }> = ({ lang, en, children }) => <p className="them"><span className="hide">Customer: </span><span lang={lang}>{children}</span>{en && <small>{en}</small>}</p>;
const Us: React.FC<{ lang?: string; en?: string; children: React.ReactNode }> = ({ lang, en, children }) => <p className="us"><span className="hide">Reply: </span><span lang={lang}>{children}</span>{en && <small>{en}</small>}</p>;

const RESULTS: [string, string, string, string, number][] = [
  ['People reached', '8,100', '43,500', '5.4x', 8100 / 43500],
  ['Views', '12,000', '82,400', '6.9x', 12000 / 82400],
  ['Shares', '33', '293', '8.9x', 33 / 293],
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

      {/* 2. The three jobs, each shown in its own way */}
      <section className="pad intro" id="jobs">
        <div className="wrap">
          <h2>You run the business. We bring people in and answer them.</h2>
          <p className="lead soft">Videos, ads, AI replies and websites. Pick one, or all four. One team does them together.</p>
          <Lane id="intro" enter="drop" act="wave" after="#hero" until=".film picture" />
        </div>
      </section>

      <section className="job film">
        <Pic name="film" w={2880} h={1700} widths={[1440, 2160, 2880]} m={{ w: 1290, h: 900, widths: [860, 1290] }} alt="A phone on a small wooden tripod films the ninja in front of light blue paper." />
        <div className="wrap">
          <h3>Videos that make people stop and look</h3>
          <p className="soft">We plan, edit and post short videos for you. Film with your phone. You don't have to be on camera.</p>
          <More to="/services/content-production">Videos and content</More>
        </div>
      </section>

      <section className="job ads pad">
        <div className="wrap">
          <Pic name="prints" w={2160} h={1620} widths={[1080, 2160]} sizes="(max-width:760px) 100vw, 60vw" alt="Five printed example ads on a wooden table. One is marked with a blue pencil." />
          <div>
            <h3>Ads that reach the right people</h3>
            <p className="soft">We run your ads on Instagram, Facebook and Google. We test different ads, keep the ones that bring messages and stop the rest.</p>
            <More to="/services/paid-ads">Paid ads</More>
            <p className="fine">These five ads are examples.</p>
          </div>
        </div>
      </section>

      <section className="job replies tint pad" id="talk">
        <div className="wrap">
          <Lane id="replies" enter="pop" act="point" />
          <div>
            <h3>An answer for every message, day and night</h3>
            <p className="soft">We set up an AI assistant with your services, prices and opening hours. It answers in your customer's language. When a person is needed, it calls your team.</p>
            <More to="/services/ai-automation">AI replies</More>
          </div>
          <div className="talks">
            <div className="tabs" role="tablist" aria-label="Example chats">
              <button role="tab" id="t0" aria-controls="c0" aria-selected="true">Late at night</button>
              <button role="tab" id="t1" aria-controls="c1" aria-selected="false" tabIndex={-1}>In Spanish</button>
              <button role="tab" id="t2" aria-controls="c2" aria-selected="false" tabIndex={-1}>A person is needed</button>
            </div>
            <Chat id={0}>
              <Them>Hi, do you have anything this Saturday for a facial?</Them>
              <Us>Hi! Yes, on Saturday we have 10:30 and 2:15 free. Which one suits you?</Us>
              <Them>10:30 please</Them>
              <Us>Lovely. What name and phone number should I use?</Us>
            </Chat>
            <Chat id={1}>
              <Them lang="es" en="Hi, how much is the first visit?">Hola, ¿cuánto cuesta la primera visita?</Them>
              <Us lang="es" en="Hello! The first visit is free and takes about 20 minutes. Shall I find you a time?">¡Hola! La primera visita es gratis y dura unos 20 minutos. ¿Le busco una hora?</Us>
              <Them lang="es" en="Yes, Thursday afternoon">Sí, el jueves por la tarde</Them>
            </Chat>
            <Chat id={2}>
              <Them>I had a treatment yesterday and my skin is still red. Is that normal?</Them>
              <Us>I'm sorry to hear that. I can't give medical advice, so I'm sending this to our team now.</Us>
              <p className="stop">The AI stops. A person takes over.</p>
              <Us>Hi, this is Maya, the nurse. Can I call you now?</Us>
            </Chat>
            <p className="fine">Example chats for a made-up clinic.</p>
          </div>
        </div>
      </section>

      {/* 3. One real result */}
      <section className="proof dark pad" id="proof">
        <div className="wrap">
          <div className="big"><Lane id="twelve" enter="drop" act="wave" from="replies" /><b>12</b><h2>luxury cars sold in the first 3 months, for one car dealer.</h2></div>
          <div className="nums">
            <p className="soft">We made the videos and set up the AI that answered the messages. This is their Instagram in an average month, before us and with us.</p>
            <dl id="bars">
              {RESULTS.map(([name, before, after, times, w]) => (
                <div key={name}><dt>{name}</dt><dd><span className="was" style={{ '--w': w } as React.CSSProperties}>{before}<i>before us</i></span><span className="now">{after}<i>with us</i><em>{times}</em></span></dd></div>
              ))}
            </dl>
            <p className="fine">One client, in one market. Your results will be different.</p>
            <More to="/case-studies">Read how we did it</More>
          </div>
        </div>
      </section>

      {/* 4. How it starts */}
      <section className="pad" id="start">
        <div className="wrap">
          <div className="onlist"><h2 className="head">It starts with a free call.</h2><Lane id="start" enter="flip" act="wave" until=".closing picture" /></div>
          <CallSteps />
          <div className="try"><p className="lead">Want to try us first? Four Reels from your phone clips, $200.</p><More to="/samples">See the four-Reel start</More></div>
        </div>
      </section>

      <section className="pad faq tint">
        <div className="wrap">
          <h2>Questions people ask</h2>
          <div>{FAQ.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p className="soft">{f.a}</p></details>)}</div>
        </div>
      </section>

      {/* 5. Last call */}
      <Closing title="Close at six. We'll keep answering." text="Tell us about your business. 30 minutes, free, wherever you are." />
    </main>
    <SiteFooter note="The clinic, the car, the restaurant, the salon, the home for sale, the ads and the chats on this page are examples." />
  </div>
);

export default HomeView;
