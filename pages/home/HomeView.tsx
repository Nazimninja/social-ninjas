import React from 'react';
import { Link } from 'react-router-dom';
import { BookButton, CallSteps, Closing, More, Pic, SiteFooter, TopBar } from '../../components/site/Parts';
import { FAQ, PICS, TALL } from '../../components/site/settings';

/* The whole home page, as plain markup. scripts/prerender.js turns this same file into the static
   page that Google and first-time visitors get, so it must not touch window or document.
   The first screen's night to morning is in hero.ts, looks are in home.css and components/site/site.css. */

/* The same desk at five times of the night. The first is in the page, hero.ts adds the rest after loading. */
const Night = () => (
  <picture>
    <source media={TALL} srcSet={`${PICS}/night0-m-860.webp 860w, ${PICS}/night0-m-1290.webp 1290w`} sizes="100vw" />
    <img src={`${PICS}/night0-1600.webp`} srcSet={`${PICS}/night0-1600.webp 1600w, ${PICS}/night0-2880.webp 2880w`} sizes="(min-aspect-ratio:16/10) 100vw, 165vh" width={2880} height={1800} alt="A small cloth ninja stands on a clinic's front desk at night, next to a phone. As the night goes on, the phone answers a message. In the morning a booking is waiting." fetchPriority="high" />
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

      {/* 1. The desk, from closing time to morning. Plays by itself, or drag the time. */}
      <section className="hero" id="hero">
        <div className="scene">
          <div className="frames" id="frames"><Night /></div>
          <div className="screen" id="screen" aria-hidden="true">
            <div className="glow" />
            <b className="time" id="clock2">11:40</b>
            <div className="msgs">
              <p className="them" data-at=".08" data-off=".52">Hi, are you open on Saturday?</p>
              <p className="us" data-at=".22" data-off=".84">Yes. 10:30 or 2:15. Which one suits you?</p>
              <p className="them" data-at=".38">10:30 please</p>
              <p className="us" data-at=".52">Done. See you on Saturday at 10:30.</p>
              <p className="note" data-at=".84"><b>New booking</b>Saturday, 10:30</p>
            </div>
          </div>
        </div>
        <div className="wrap words">
          <h1>Wake up to bookings, not missed messages.</h1>
          <p className="lead">We make your videos, run your ads and answer your messages with AI. For clinics, med spas and growing businesses, worldwide.</p>
          <div className="acts"><BookButton /></div>
        </div>
        <div className="wrap dial">
          <output id="clock">11:40 pm</output>
          <input id="time" type="range" min={0} max={1000} defaultValue={0} step={1} aria-label="Time of night" aria-valuetext="11:40 pm" />
          <span className="fine">Drag the time. This is an example.</span>
        </div>
      </section>

      {/* 2. The three jobs, each shown in its own way */}
      <section className="pad intro" id="jobs">
        <div className="wrap">
          <h2>You run the business. We bring people in and answer them.</h2>
          <p className="lead soft">Give us one of these jobs, or all three. One team does them together.</p>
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
          <div className="big"><b>12</b><h2>luxury cars sold in the first 3 months, for one car dealer.</h2></div>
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
          <h2 className="head">It starts with a free call.</h2>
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
    <SiteFooter note="The clinic, the ads and the chats on this page are examples." />
  </div>
);

export default HomeView;
