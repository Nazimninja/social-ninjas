import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BookButton, SiteFooter, TopBar } from '../../components/site/Parts';
import { Scene } from '../../components/site/Scene';
import { lead } from '../../lib/track';
import { BOOKING_URL, EMAIL, FOUNDER_PHOTO, WHATSAPP_URL } from '../../components/site/settings';

/* The contact page. Also turned into the static page by scripts/prerender.js, so window is only used inside effects and clicks.
   The form sends the same fields as always (the budget is now 'Not asked'): one email through FormSubmit and one call to /api/jarvis, which saves the lead. */

const PRODUCT_NAMES: Record<string, string> = {
  'ai-sales-agent': 'AI Sales Agent (Waitlist / Early Access)',
  'ad-copy-generator': 'AI Ad Copy Generator (Waitlist / Early Access)',
  'reporting-assistant': 'AI Reporting Assistant (Waitlist / Early Access)',
  'fit-ninja': 'Fit Ninja Pro',
};
/* no longer asked in the form: it is talked about on the call */
const BUDGET = 'Not asked';
const MAPS = "https://www.google.com/maps/place/Social+Ninja's/@21.0680074,82.7525294,17z/data=!3m1!4b1!4m6!3m5!1s0x2027c91d5288325f:0xbad4c06d3856e671!8m2!3d21.0680074!4d82.7525294!16s%2Fg%2F11zyznkfn_";

const ContactView: React.FC = () => {
  const location = useLocation();
  const [productKey, setProductKey] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [goals, setGoals] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [state, setState] = useState<'form' | 'sent' | 'failed'>('form');
  const product = productKey && PRODUCT_NAMES[productKey];

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const p = params.get('product'), subj = params.get('subject');
    if (p && PRODUCT_NAMES[p]) {
      setProductKey(p);
      setGoals(`I am interested in early access / waitlist for ${PRODUCT_NAMES[p]}.`);
    } else if (subj) {
      setGoals(`Inquiry regarding: ${subj}`);
    }
  }, [location.search]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setState('form');
    let arrived = false;

    // 1. The email to our inbox
    try {
      const r = await fetch('https://formsubmit.co/ajax/info@socialninjas.in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: `🔥 New Lead from socialninjas.in: ${fullName}`,
          _template: 'table',
          Name: fullName,
          Email: email,
          Phone: phone || 'Not provided',
          Budget: BUDGET,
          'Business & Goals': goals || 'Not provided',
          Source: productKey ? `Early Access: ${productKey}` : 'Free Strategy Audit',
          Date: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        }),
      });
      arrived = r.ok;
    } catch (fsErr) {
      console.warn('FormSubmit note:', fsErr);
    }

    // 2. The CRM. The lead is saved on the server by /api/jarvis: the browser may not write to `leads`.
    try {
      const r = await fetch('/api/jarvis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          budget: BUDGET,
          goals: goals || 'Strategy session inquiry',
          source: productKey ? `waitlist-${productKey}` : 'main-contact-page',
        }),
      });
      arrived = arrived || r.ok;
    } catch (jErr) {
      console.warn('J.A.R.V.I.S. trigger note:', jErr);
    }

    // 3. Count it, but only when it really arrived
    if (arrived) lead(productKey || 'Strategy Audit');
    setState(arrived ? 'sent' : 'failed');
    setIsSubmitting(false);
  };

  return (
    <div className="sn contact">
      <TopBar here="/contact" />
      <main id="main">
        <section className="desk">
          <Scene id="contact" m={[1290, 758]} eager alt="The cloth ninja stands at a front desk with the receiver of a blue telephone at his ear. Behind him is a wooden letter cabinet full of envelopes." />
          <div className="card">
              {state === 'sent' ? (
              <div className="sent" role="status">
                <h1>{product ? 'You are on the list.' : 'We have your message.'}</h1>
                <p className="soft">{product ? 'Thank you. We write to you as soon as it is ready.' : 'Thank you. We answer within 2 business hours.'}</p>
                <button type="button" className="more" onClick={() => setState('form')}>Send another message</button>
              </div>
            ) : (
              <form onSubmit={submit}>
                <h1>{product ? 'Get early access.' : 'Tell us what you need.'}</h1>
                {product ? <p className="soft">{product}. Leave your details and we write to you when it is ready.</p> : (<>
                  <div className="fast"><a className="btn" href={WHATSAPP_URL}>WhatsApp us</a><a className="btn line" href={BOOKING_URL}>Book a free call</a></div>
                  <p className="or"><span>or write to us here</span></p>
                </>)}
                <div className="two">
                  <label>Your name<input type="text" name="name" autoComplete="name" required value={fullName} onChange={e => setFullName(e.target.value)} /></label>
                  <label>Email<input type="email" name="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
                </div>
                <label>Your business, and what you want<textarea rows={3} name="goals" value={goals} onChange={e => setGoals(e.target.value)} placeholder="For example: a dental clinic. We want more first visits." /></label>
                <label><span>Phone or WhatsApp <i>if you like</i></span><input type="tel" name="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="With country code" /></label>
                {state === 'failed' && <p className="oops" role="alert">Your message did not go through. Please try again, or <a href={WHATSAPP_URL}>message us on WhatsApp</a>.</p>}
                <button type="submit" className="btn" disabled={isSubmitting}>{isSubmitting ? 'Sending' : product ? 'Join the list' : 'Send'}</button>
                {!product && <p className="fine">We answer within 2 business hours.</p>}
              </form>
            )}
          </div>
        </section>

        <section className="pad rather">
          <div className="wrap">
            <div className="talk">
              <h2>Rather talk?</h2>
              <p className="lead soft">Pick a time for a free 30-minute call. You talk to Nazim himself, wherever you are.</p>
              <div className="acts"><BookButton /><a className="btn line" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Message us on WhatsApp</a></div>
            </div>
            <img className="face" src={FOUNDER_PHOTO} width="400" height="400" alt="Nazim Pasha, founder of Social Ninja's" loading="lazy" />
          </div>
          <dl className="wrap">
            <div><dt>Phone and WhatsApp</dt><dd><a className="text" href="tel:+918147757479">+91 81477 57479</a></dd></div>
            <div><dt>Email</dt><dd><a className="text" href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
            <div><dt>Hours</dt><dd>Monday to Saturday, 10:00 to 19:00, India time</dd></div>
            <div><dt>Where</dt><dd>Bangalore, Karnataka, India. We work online with businesses all over the world. <a className="text" href={MAPS} target="_blank" rel="noopener noreferrer">Google Maps</a></dd></div>
          </dl>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default ContactView;
