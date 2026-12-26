import React from 'react';
import { Link } from 'react-router-dom';
import { Arrow, BookButton, CallSteps, Closing, More, Pic, SiteFooter, TopBar } from '../../components/site/Parts';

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
  { id: 'web-seo', title: 'Websites and SEO', text: 'A fast, clear website that is easy to find on Google and easy to use on a phone.', get: 'Design and build, pages for each service, Google search basics.' },
  { id: 'geo-agency', title: 'AI search (GEO)', text: 'More people now ask ChatGPT, Gemini or Perplexity. We make your business easy for them to read and understand.', get: 'A check of what they say about you, clear facts on your site, content that answers questions.' },
  { id: 'growth-consulting', title: 'Marketing advice', text: 'Have your own team? We look at your marketing and write a clear 90-day plan with you.', get: 'A full check, a 90-day plan, a review every month.' },
];

const Group: React.FC<{ id: string; title: string; text: string; list: Service[]; className?: string; children?: React.ReactNode }> = ({ id, title, text, list, className = '', children }) => (
  <section className={`group ${className}`.trim()} id={id}>
    <div className="wrap">
      <div className="says"><h2>{title}</h2><p className="soft">{text}</p>{children}</div>
      <ul>
        {list.map(s => (
          <li key={s.id}>
            <Link to={`/services/${s.id}`}>
              <h3>{s.title} <Arrow /></h3>
              <p className="soft">{s.text}</p>
              <p className="get">{s.get}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

const ServicesView: React.FC = () => (
  <div className="sn services">
    <TopBar here="/services" />
    <main id="main">
      <section className="opener">
        <Pic name="close" w={2880} h={1800} widths={[1440, 2160, 2880]} m={{ w: 1290, h: 1290, widths: [860, 1290] }} alt="Close view of the cloth ninja, with a stitched linen headband." eager />
        <div className="wrap">
          <h1>Your marketing, done for you.</h1>
          <p className="lead">Videos, ads, replies and websites. Pick one, or let one team do it all.</p>
          <div className="acts"><BookButton /></div>
        </div>
      </section>

      <Group id="seen" title="Get seen" text="People have to know you before they can choose you." list={SEEN} className="first" />
      <div className="wide"><Pic name="film" w={2880} h={1700} widths={[1440, 2160, 2880]} m={{ w: 1290, h: 900, widths: [860, 1290] }} alt="A phone on a small wooden tripod films the ninja in front of light blue paper." /></div>
      <Group id="enquiries" title="Get enquiries" text="Ads show your business to more of the right people." list={COME}>
        <Pic name="prints" w={2160} h={1620} widths={[1080, 2160]} sizes="(max-width:960px) 90vw, 32vw" alt="Five printed example ads on a wooden table." />
        <p className="fine">These ads are examples.</p>
      </Group>
      <Group id="answers" title="Answer and book" text="A quick, clear answer, even when you are closed." list={ANSWER} className="night" />
      <Group id="found" title="Be easy to find" text="On Google, in AI search and on your own website." list={FOUND} />

      <section className="pad tint" id="start">
        <div className="wrap">
          <h2 className="head">Not sure what you need? Ask us.</h2>
          <CallSteps />
          <div className="try"><p className="lead">Want to try us first? Four Reels from your phone clips, $200.</p><More to="/samples">See the four-Reel start</More></div>
        </div>
      </section>

      <Closing title="Tell us what takes your time." text="30 minutes, free, wherever you are. You hear what we would do first." />
    </main>
    <SiteFooter />
  </div>
);

export default ServicesView;
