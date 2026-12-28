import React from 'react';
import { BookButton, SiteFooter, TopBar } from '../../components/site/Parts';
import { Scene } from '../../components/site/Scene';
import { PICS } from '../../components/site/settings';

/* The samples page: three Reels, how it works, the $200 start, questions. The films play when they are in view (reels.ts). */

const wa = (text: string) => `https://wa.me/918147757479?text=${encodeURIComponent(text)}`;
const START = wa('Hey Nazim, I want to claim the 4-Reel Starter Sprint ($200) for my business. Can we talk?');

const REELS = [
  { id: 'hook-strategy', kind: 'A strong first second', by: '@hellowjai', title: 'Saurabh Joshi Immediate Payoff Breakdown', seen: '587K+ views', url: 'https://www.instagram.com/reel/Dey4nf4B3Wg/', ask: 'Hey Nazim, I want high-retention hook strategy Reels like the one on your samples page. How do we start?' },
  { id: 'kinetic-explainer', kind: 'Explained with moving words', by: '@rohitiyerexplains', title: 'Mercedes Naming Decoded & Explained', seen: '640K+ plays', url: 'https://www.instagram.com/reel/DanU-jWK_bP/', ask: 'Hey Nazim, I want kinetic educational explainers like the Rohit Iyer sample. Can we talk?' },
  { id: 'brand-authority', kind: 'A calm list that teaches', by: '@kccinstitutes', title: 'Marcus Aurelius: 5 Rules for Leadership', seen: '309K+ views', url: 'https://www.instagram.com/reel/Dcs_ND2vUsc/', ask: 'Hey Nazim, I love the Brand Leadership Reel style on your samples page. Can we create this for my business?' },
];

const STEPS: [string, string][] = [
  ['Film with your phone', 'We send you 4 ideas for how to start. You film short clips of your work.'],
  ['Drop them in one folder', 'You get your own Google Drive folder. No cutting needed.'],
  ['Get 4 finished Reels', 'In 10 days, with words on screen and sound, ready to post.'],
];

const GET = ['4 Reels, made from your phone clips', 'Ideas and scripts for your kind of business', 'Words on screen, music and sound', 'Ready in 10 days, with 2 rounds of changes'];

export const SAMPLE_FAQ = [
  { q: "I'm awkward on camera. How does this work?", a: "You don't have to guess what to say. We give you 4 short scripts for your business. Record 15-second clips, or send us film of your work and we make Reels without your face." },
  { q: 'Do I need a professional camera?', a: 'No. Your phone and daylight from a window are enough. We do the rest in the edit.' },
  { q: 'How do I send my clips?', a: 'You get a private Google Drive link. Drop your clips in straight from your phone. No cutting needed.' },
  { q: 'What if I want something changed?', a: 'You get 2 rounds of changes. A different word, font or cut: tell us and we change it.' },
];

const SamplesView: React.FC = () => (
  <div className="sn samples">
    <TopBar here="/samples" />
    <main id="main">
      <section className="cinema">
        <div className="marquee">
          <h1>Your phone clips. Four finished Reels.</h1>
          <p className="lead">$200 once. No contract. <a className="text" href="#claim-sprint">See what you get</a></p>
        </div>
        <div className="stage4">
        <Scene id="samples" m={[1290, 1290]} eager alt="The ninja runs a film projector in a small blue cinema with three tall screens." />
        <ul className="reels">
          {REELS.map(r => (
            <li key={r.id}>
              <div className="reel" data-reel={r.id}>
                <video src={`/videos/reel-${r.id}.mp4`} poster={`${PICS}/reel-${r.id}.webp`} width={720} height={1280} loop muted playsInline preload="none" aria-label={r.title} />
                <button type="button" className="sound" aria-pressed="false" aria-label={`Sound for ${r.title}`}><span>Sound off</span></button>
                <button type="button" className="halt" aria-label={`Play or pause ${r.title}`}><svg viewBox="0 0 20 20" aria-hidden="true"><path className="ii" d="M5 3h3.4v14H5zM11.6 3H15v14h-3.4z" /><path className="go" d="M5 2.6 17 10 5 17.4z" /></svg></button>
              </div>
              <h3>{r.kind}</h3>
              <p className="soft">{r.title}</p>
              <p className="fine">{r.seen}, <a className="text" href={r.url} target="_blank" rel="noopener noreferrer">{r.by}</a></p>
              <a className="more" href={wa(r.ask)} target="_blank" rel="noopener noreferrer">Ask for this style</a>
            </li>
          ))}
        </ul>
        </div>
        <ul className="under wrap">
          {REELS.map(r => <li key={r.id}><b>{r.kind}</b><span>{r.title}, {r.seen}, <a className="text" href={r.url} target="_blank" rel="noopener noreferrer">{r.by}</a></span><a className="more" href={wa(r.ask)} target="_blank" rel="noopener noreferrer">Ask for this style</a></li>)}
        </ul>
      </section>

      <section className="pad tint easy">
        <div className="wrap">
          <h2>About 15 minutes of your week</h2>
          <ol>{STEPS.map(([t, p]) => <li key={t}><h3>{t}</h3><p className="soft">{p}</p></li>)}</ol>
        </div>
      </section>

      <section className="pad dark deal" id="claim-sprint">
        <div className="wrap">
          <div>
            <h2>Four Reels. One price.</h2>
            <p className="price"><b>$200</b><span>once, about ₹16,500</span></p>
          </div>
          <div>
            <ul>{GET.map(g => <li key={g}>{g}</li>)}</ul>
            <div className="acts"><a className="btn light" href={START} target="_blank" rel="noopener noreferrer">Start on WhatsApp</a></div>
            <a className="more" href="https://ig.me/m/nazim_ninja" target="_blank" rel="noopener noreferrer">Or write on Instagram, @nazim_ninja</a>
          </div>
        </div>
      </section>

      <section className="pad faq">
        <div className="wrap">
          <h2>Questions people ask</h2>
          <div>{SAMPLE_FAQ.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p className="soft">{f.a}</p></details>)}</div>
        </div>
      </section>

      <section className="endline tint">
        <div className="wrap">
          <h2>Got clips on your phone? Show us.</h2>
          <div><p className="lead soft">Not sure if they are good enough? Ask us in a free 30-minute call, wherever you are.</p><BookButton /></div>
        </div>
      </section>
    </main>
    <SiteFooter note="The Reels on this page belong to the accounts named under them." />
  </div>
);

export default SamplesView;
