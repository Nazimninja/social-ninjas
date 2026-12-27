import React from 'react';
import { Link } from 'react-router-dom';
import { Arrow, BookButton, Closing, More, Opener, SiteFooter, TopBar } from '../../components/site/Parts';
import { FIT, GROWTH, JOBS, PRODUCTS, Product, TOOLS, TOOLS_FAQ } from './words';

/* The smaller pages. The words are in words.ts. scripts/prerender.js makes the static pages from this file too. */

export const Questions: React.FC<{ title?: string; items: { q: string; a: string }[] }> = ({ title = 'Questions people ask', items }) => (
  <section className="pad faq" id="faq">
    <div className="wrap"><h2>{title}</h2>
      <div>{items.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p className="soft">{f.a}</p></details>)}</div></div>
  </section>
);
export const Gets: React.FC<{ title: string; items: [string, string][]; children?: React.ReactNode }> = ({ title, items, children }) => (
  <section className="pad gets">
    <div className="wrap two"><div><h2>{title}</h2>{children}</div>
      <dl>{items.map(([t, x]) => <div key={t}><dt>{t}</dt><dd className="soft">{x}</dd></div>)}</dl></div>
  </section>
);
export const Turns: React.FC<{ title: string; items: [string, string][] }> = ({ title, items }) => (
  <section className="pad tint turns" id="how">
    <div className="wrap"><h2 className="head">{title}</h2>
      <ol>{items.map(([t, x]) => <li key={t}><h3>{t}</h3><p className="soft">{x}</p></li>)}</ol></div>
  </section>
);

export const ToolsView: React.FC = () => (
  <div className="sn detail tools">
    <TopBar here="/tools" />
    <main id="main">
      <Opener title="Small tools, free to use." text="No sign-up. Open one and use it." enter="pop" act="point" />
      <section className="pad list">
        <div className="wrap"><h2 className="hide">The tools</h2>
          <ul>{TOOLS.map(t => <li key={t.url}><a className="big" href={t.url} target="_blank" rel="noopener"><h3>{t.title} <Arrow /></h3><p className="soft">{t.text}</p></a></li>)}</ul></div>
      </section>
      <FitBand />
      <Questions items={TOOLS_FAQ} />
      <Closing title="Need more than a tool?" text="Tell us about your business. 30 minutes, free, wherever you are." />
    </main>
    <SiteFooter />
  </div>
);

const FitBand = () => (
  <section className="pad dark once">
    <div className="wrap two">
      <h2>Fit Ninja, our own workout and food app.</h2>
      <div><p className="lead">4,000+ exercises, a big rest timer, and a plan that tells you when to lift more.</p>
        <div className="acts"><a className="btn light" href={FIT.start} target="_blank" rel="noopener noreferrer">Start Fit Ninja</a><Link className="btn line light" to="/ai-products/fit-ninja">See what it does</Link></div>
        <p className="fine">{FIT.price}</p></div>
    </div>
  </section>
);

export const ProductsView: React.FC = () => (
  <div className="sn detail products">
    <TopBar here="/ai-products" />
    <main id="main">
      <Opener title="Things we built ourselves." text="One app you can use today, and three AI helpers you can ask for early." enter="flip" act="wave" />
      <FitBand />
      <section className="pad list">
        <div className="wrap"><h2 className="head">Ask for it early</h2>
          <ul>{PRODUCTS.slice(1).map(p => <li key={p.id}><Link className="big" to={`/ai-products/${p.id}`}><h3>{p.name} <Arrow /></h3><p className="soft">{p.line}</p></Link></li>)}</ul></div>
      </section>
      <Closing title="Need something made for you?" text="Tell us what takes too much of your time. 30 minutes, free." />
    </main>
    <SiteFooter />
  </div>
);

export const ProductView: React.FC<{ product: Product }> = ({ product: p }) => {
  const live = p.id === 'fit-ninja';
  const go = live ? <a className="btn" href={FIT.start} target="_blank" rel="noopener noreferrer">Start Fit Ninja</a> : <Link className="btn" to={`/contact?product=${p.id}`}>Ask for early access</Link>;
  return (
    <div className="sn detail product">
      <TopBar here="/ai-products" />
      <main id="main">
        <Opener title={p.title} text={p.lead} enter={live ? 'flip' : 'drop'} act={p.act}>
          <div className="acts">{go}{live && <a className="btn line" href={FIT.look} target="_blank" rel="noopener noreferrer">See the exercises</a>}</div>
          {live && <p className="fine">{FIT.price}</p>}
        </Opener>
        <Gets title={live ? 'What is inside' : p.name} items={p.get}><p className="soft"><Link to="/ai-products">All products</Link></p></Gets>
        <Turns title="How it works" items={p.how} />
        {p.reviews && (
          <section className="pad said"><div className="wrap"><h2 className="head">What customers say</h2>
            <div>{p.reviews.map(r => <figure key={r.name}><blockquote>{r.text}</blockquote><figcaption><b>{r.name}</b><span className="soft">{r.role}</span></figcaption></figure>)}</div></div></section>
        )}
        {live ? (
          <section className="pad dark once"><div className="wrap two"><h2>₹99 for your first month.</h2>
            <div><p className="lead">Then ₹399 a month. Cancel anytime in your profile.</p><a className="btn light" href={FIT.start} target="_blank" rel="noopener noreferrer">Start Fit Ninja</a></div></div></section>
        ) : (<>
          <section className="pad fits"><div className="wrap two"><h2>Need it now?</h2>
            <div><p className="lead">This is also part of a service: our team sets it up and looks after it for you.</p><More to={`/services/${p.service}`}>See the service</More></div></div></section>
          <Closing title="Would this help you?" text="Tell us about your business. 30 minutes, free, wherever you are." />
        </>)}
      </main>
      <SiteFooter />
    </div>
  );
};

export const CareersView: React.FC = () => (
  <div className="sn detail careers">
    <TopBar here="/careers" />
    <main id="main">
      <Opener title="Come and work with us." text="We work online, so you can live where you like." enter="flip" act="wave" />
      <section className="pad list">
        <div className="wrap"><h2 className="hide">Open jobs</h2>
          <ul>{JOBS.map(j => <li key={j.title}><Link className="big" to={`/contact?subject=${encodeURIComponent(`Job: ${j.title}`)}`}><div><h3>{j.title}</h3><p className="fine">{j.where}</p></div><div><p className="soft">{j.text}</p><p className="more">Apply<Arrow /></p></div></Link></li>)}</ul></div>
      </section>
    </main>
    <SiteFooter />
  </div>
);

export const GrowthView: React.FC = () => (
  <div className="sn detail growth">
    <TopBar here="/growth-systems" />
    <main id="main">
      <Opener title="From the first video to the visit." text="Videos, ads, AI replies and follow-ups work best together. This is how we connect them." enter="drop" act="point"><div className="acts"><BookButton /></div></Opener>
      <section className="pad list">
        <div className="wrap"><h2 className="head">One step leads to the next</h2>
          <ol>{GROWTH.map(([t, x, to]) => <li key={t}><Link className="big" to={`/services/${to}`}><h3>{t} <Arrow /></h3><p className="soft">{x}</p></Link></li>)}</ol></div>
      </section>
      <Closing title="Which step is missing for you?" text="30 minutes, free, wherever you are. You hear what we would do first." />
    </main>
    <SiteFooter />
  </div>
);

export const MissingView: React.FC = () => (
  <div className="sn detail missing">
    <TopBar here="" />
    <main id="main">
      <Opener title="Nobody here but me." text="This page does not exist, or it has moved." enter="flip" act="point"><div className="acts"><Link className="btn" to="/">Go to the home page</Link><Link className="btn line" to="/contact">Contact us</Link></div></Opener>
    </main>
    <SiteFooter />
  </div>
);
