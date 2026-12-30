import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Name, Opener } from '../../components/site/Parts';
import { WHATSAPP_URL } from '../../components/site/settings';
import { sendLead } from '../../lib/sendLead';
import { lead } from '../../lib/track';
import { Gets, Questions, Turns } from './MoreViews';
import { PROMO } from './words';

/* The page for ads about AI replies. It has no site menu on purpose: the only thing to do here is to ask for the demo.
   The form goes to HQ like the one on the contact page (lib/sendLead.ts). */
const PromoView: React.FC = () => {
  const [state, setState] = useState<'form' | 'sending' | 'sent' | 'failed'>('form');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget), v = (n: string) => String(f.get(n) || '');
    setState('sending');
    const arrived = await sendLead({ name: v('name'), email: v('email'), phone: v('phone'), goals: `Wants a demo of the AI replies. Business: ${v('businessName')}`, source: 'promo-ai-lead-handling' });
    if (arrived) lead('Promo demo');
    setState(arrived ? 'sent' : 'failed');
  };
  return (
    <div className="sn detail promo">
      <header className="bar plain"><div className="wrap"><Link className="name" to="/" aria-label="Social Ninja's, home"><Name /></Link><a className="btn small" href="#demo">Book a free demo</a></div></header>
      <main id="main">
        <Opener title="Every enquiry gets an answer." text="An AI assistant replies on WhatsApp, Instagram and your website, day and night. It asks your questions and books the call." enter="drop" act="point">
          <div className="acts"><a className="btn" href="#demo">Book a free demo</a><a className="btn line" href="#how">See how it works</a></div>
        </Opener>
        <Gets title="What it does for you" items={PROMO.get} />
        <Turns title="When somebody writes to you" items={PROMO.how} />
        <section className="pad fits"><div className="wrap two"><h2>For businesses that live on enquiries.</h2>
          <div><ul className="kinds">{PROMO.who.map(w => <li key={w}>{w}</li>)}</ul><p className="fine">Best if you get 5 or more enquiries a day.</p></div></div></section>
        <section className="pad tint demo-part" id="demo">
          <div className="wrap two">
            <div><h2>See it work for your business.</h2><p className="lead">In the demo we show you how it answers, what it asks and what you see. It is free.</p></div>
            <div className="paper">
              {state === 'sent' ? (
                <div className="sent" role="status"><h2>We have your request.</h2><p className="soft">Thank you. We write to you to find a time for the demo.</p></div>
              ) : (
                <form onSubmit={submit}>
                  <h2>Book a free demo</h2>
                  <div className="two">
                    <label>Your name<input type="text" name="name" autoComplete="name" required /></label>
                    <label>Business name<input type="text" name="businessName" autoComplete="organization" required /></label>
                    <label>Phone or WhatsApp<input type="tel" name="phone" autoComplete="tel" placeholder="With country code" required /></label>
                    <label>Email<input type="email" name="email" autoComplete="email" required /></label>
                  </div>
                  {state === 'failed' && <p className="oops" role="alert">Your request did not go through. Please try again, or <a href={WHATSAPP_URL}>message us on WhatsApp</a>.</p>}
                  <button type="submit" className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Book a free demo'}</button>
                </form>
              )}
            </div>
          </div>
        </section>
        <Questions items={PROMO.faq} />
      </main>
      <footer className="short"><div className="wrap"><p className="fine">© Social Ninja's. <Link to="/privacy">Privacy</Link></p></div></footer>
    </div>
  );
};

export default PromoView;
