import React from 'react';
import { Link } from 'react-router-dom';
import { Arrow, BookButton, More, SiteFooter, TopBar } from '../../components/site/Parts';
import { Scene } from '../../components/site/Scene';
import { HOUSE } from '../home/rooms';
import { Kinds } from '../business/BusinessView';

/* The services page, as plain markup. Like the home page it is also turned into the static page by
   scripts/prerender.js, so it must not touch window or document. Looks are in services.css. */

type Service = { id: string; title: string; text: string; get: string };

const SEEN: Service[] = [
  { id: 'content-production', title: 'Videos and content', text: 'Short videos, ad pictures and carousels for your business. You send clips from your phone, we do the rest.', get: 'Ideas and scripts, editing, carousels and stories, ad pictures and videos.' },
  { id: 'social-media', title: 'Social media management', text: 'We plan your month, write the captions, post, and answer the comments.', get: 'A monthly plan, captions, posting and comments, a report every month.' },
  { id: 'instagram-seo', title: 'Instagram SEO', text: 'We write your profile, captions and Reels so the right people can find you in Instagram search.', get: 'Your name and bio, captions people can search, topics for your business.' },
];
const COME: Service[] = [
  { id: 'paid-ads', title: 'Paid ads', text: 'Ads on Instagram, Facebook and Google. We test new ads, keep the good ones and stop the rest.', get: 'Instagram and Facebook ads, Google ads, new ads to test, a report every week.' },
  { id: 'meta-ads-audit', title: 'Free Meta ads audit', text: 'Already running ads on Instagram or Facebook? We check your account and tell you the three things to fix first. It is free.', get: 'Your tracking, your ads, three things to fix.' },
];
const ANSWER: Service[] = [
  { id: 'ai-automation', title: 'AI replies', text: 'An AI assistant that answers on WhatsApp, Instagram and your website. It takes the details and passes them to your team.', get: 'Answers from your own information, asks the right questions, saves every contact, calls a person when needed.' },
  { id: 'ai-appointment-setter', title: 'AI appointment setter', text: 'The same assistant, connected to your calendar. It offers free times, books the visit and sends a reminder.', get: 'Books into your calendar, sends reminders.' },
  { id: 'email-whatsapp', title: 'Email and WhatsApp messages', text: 'Messages that go out by themselves: to someone who asked and went quiet, or to a customer who may want to come again.', get: 'WhatsApp messages, email messages, follow-ups.' },
];
const FOUND: Service[] = [
  { id: 'web-seo', title: 'Websites and SEO', text: 'A fast, clear website, set up so Google can read it and easy to use on a phone.', get: 'Design and build, pages for each service, Google search basics.' },
  { id: 'geo-agency', title: 'AI search (GEO)', text: 'More people now ask ChatGPT, Gemini or Perplexity. We make your business easy for them to read and understand.', get: 'A check of what they say about you, clear facts on your site, content that answers questions.' },
  { id: 'growth-consulting', title: 'Marketing advice', text: 'Have your own team? We look at your marketing and write a clear 90-day plan with you.', get: 'A full check, a 90-day plan, a review every month.' },
];

/* the four rooms of the house. at: where the room is in the picture of the model house (left, top on a wide screen, then on a phone), in % */
type Floor = { id: string; room: string; title: string; text: string; list: Service[]; lit?: boolean; alt: string; at: [number, number, number, number] };
const FLOORS: Floor[] = [
  { id: 'seen', room: 'video', title: 'Get seen', text: 'People have to know you before they can choose you.', list: SEEN, alt: 'The ninja in a small studio with a film clapper, a camera phone and a blue coffee cup.', at: [22.5, 31.5, 2.5, 22] },
  { id: 'enquiries', room: 'ads', title: 'Get messages', text: 'Your best videos, in front of more of the right people.', list: COME, lit: true, alt: 'The ninja in front of a wooden wall with ten phones, each with a different example ad.', at: [48.1, 31.5, 39, 22] },
  { id: 'answers', room: 'replies', title: 'Answer and book', text: 'A quick, clear answer, even when you are closed.', list: ANSWER, lit: true, alt: 'The ninja answers messages on a glowing phone in a closed shop at night.', at: [22.7, 57.5, 2.5, 53] },
  { id: 'found', room: 'web', title: 'Be easy to find', text: 'On Google, in AI search and on your own website.', list: FOUND, alt: 'The ninja with crossed arms next to a website built from blocks on a workbench.', at: [48.2, 57.5, 39, 53] },
];

const ServicesView: React.FC = () => (
  <div className="sn services">
    <TopBar here="/services" />
    <main id="main">
      <section className="lintel">
        <div className="say4">
          <h1>Four rooms. One team for all of it.</h1>
          <p className="lead">Videos, ads, replies and websites. Take one, or let us do the whole house. Tap a room to walk in.</p>
          <BookButton />
        </div>
      <Scene id="services" clips="in loop down back" m={[1290, 968]} eager alt="The cloth ninja stands next to a model house as tall as two of him. Its four lit rooms are a video studio, a wall of ads, a shop at night and a workshop.">
        <nav className="map" aria-label="The four rooms">
          {FLOORS.map(f => <a key={f.id} href={`#${f.id}`} style={{ '--x': `${f.at[0]}%`, '--y': `${f.at[1]}%`, '--mx': `${f.at[2]}%`, '--my': `${f.at[3]}%` } as React.CSSProperties}><span>{f.title}</span></a>)}
        </nav>
      </Scene>
      </section>

      {FLOORS.map(f => (
        <section key={f.id} id={f.id} className={`floor f-${f.room}${f.lit ? ' lit' : ''}`}>
          <Scene id={f.room} dir={HOUSE} clips="in loop down up back" m={[1290, 1421]} sizes="(max-width:1100px) 100vw, 60vw" alt={f.alt} />
          <div className="offer">
            <h2>{f.title}</h2>
            <p className="lead">{f.text}</p>
            <ul>
              {f.list.map(s => (
                <li key={s.id}><Link to={`/services/${s.id}`}><h3>{s.title} <Arrow /></h3><p>{s.text}</p><p className="get">{s.get}</p></Link></li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section className="pad trades"><div className="wrap"><h2>See it for your business.</h2><Kinds /></div></section>

      <section className="endline">
        <div className="wrap">
          <h2>Not sure which room is yours? Ask us.</h2>
          <div><p className="lead soft">30 minutes, free. We tell you what we would do first, and what you can leave out.</p><BookButton /></div>
          <div className="try"><p className="lead">Want to try us first? Four Reels from your phone clips, $200.</p><More to="/samples">See the four-Reel start</More></div>
        </div>
      </section>
    </main>
    <SiteFooter note="The ads, the shop and the chats in the pictures are examples." />
  </div>
);

export default ServicesView;
