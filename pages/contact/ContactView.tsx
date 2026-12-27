import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BookButton, Lane, SiteFooter, TopBar } from '../../components/site/Parts';
import { EMAIL, FOUNDER, FOUNDER_PHOTO, WHATSAPP_URL } from '../../components/site/settings';

/* The contact page. Also turned into the static page by scripts/prerender.js, so window is only used inside effects and clicks.
   The form sends exactly what it always sent: one email through FormSubmit and one call to /api/jarvis, which saves the lead. */

const PRODUCT_NAMES: Record<string, string> = {
  'ai-sales-agent': 'AI Sales Agent (Waitlist / Early Access)',
  'ad-copy-generator': 'AI Ad Copy Generator (Waitlist / Early Access)',
  'reporting-assistant': 'AI Reporting Assistant (Waitlist / Early Access)',
  'fit-ninja': 'Fit Ninja Pro',
};
const BUDGETS = ['Under $1,000 / ₹50,000 / mo', '$1,000 - $3,000 / ₹50,000 - ₹2,50,000 / mo', '$3,000 - $10,000 / ₹2,50,000 - ₹8,00,000 / mo', '$10,000+ / ₹8,00,000+ / mo'];
const MAPS = "https://www.google.com/maps/place/Social+Ninja's/@21.0680074,82.7525294,17z/data=!3m1!4b1!4m6!3m5!1s0x2027c91d5288325f:0xbad4c06d3856e671!8m2!3d21.0680074!4d82.7525294!16s%2Fg%2F11zyznkfn_";

const ContactView: React.FC = () => {
  const location = useLocation();
  const [productKey, setProductKey] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [budget, setBudget] = useState(BUDGETS[0]);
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
          Budget: budget,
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
          budget: budget,
          goals: goals || 'Strategy session inquiry',
          source: productKey ? `waitlist-${productKey}` : 'main-contact-page',
        }),
      });
      arrived = arrived || r.ok;
    } catch (jErr) {
      console.warn('J.A.R.V.I.S. trigger note:', jErr);
    }

    // 3. Count it, but only when it really arrived
    if (arrived) {
      const w = window as any;
      if (w.gtag) w.gtag('event', 'generate_lead', { event_category: 'Contact', event_label: productKey || 'Strategy Audit' });
      if (w.fbq) w.fbq('track', 'Lead', { content_name: productKey || 'Strategy Audit' });
    }
    setState(arrived ? 'sent' : 'failed');
    setIsSubmitting(false);
  };

  return (
    <div className="sn contact">
      <TopBar here="/contact" />
      <main id="main">
        <section className="opening reach">
          <div className="wrap">
            <div className="hello">
              <h1>{product ? 'Get early access.' : 'Tell us what you need.'}</h1>
              <p className="lead">{product ? `${product}. Leave your details and we write to you when it is ready.` : 'The quickest way is a free 30-minute call. Pick a time that suits you, or write to us here.'}</p>
              {!product && <div className="acts"><BookButton /></div>}
              <div className="founder">
                <img src={FOUNDER_PHOTO} width="400" height="400" alt="Nazim Pasha" />
                <div><h2>{FOUNDER.line}</h2><p>{FOUNDER.about}</p></div>
              </div>
            </div>

            <div className="paper">
              <Lane id="top" enter="drop" act="point" />
              {state === 'sent' ? (
                <div className="sent" role="status">
                  <h2>{product ? 'You are on the list.' : 'We have your message.'}</h2>
                  <p className="soft">{product ? 'Thank you. We write to you as soon as it is ready.' : 'Thank you. We answer within 2 business hours.'}</p>
                  <button type="button" className="more" onClick={() => setState('form')}>Send another message</button>
                </div>
              ) : (
                <form onSubmit={submit}>
                  <h2>{product ? 'Your details' : 'Write to us'}</h2>
                  {!product && <p className="soft">We answer within 2 business hours.</p>}
                  <div className="two">
                    <label>Your name<input type="text" name="name" autoComplete="name" required value={fullName} onChange={e => setFullName(e.target.value)} /></label>
                    <label>Email<input type="email" name="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
                    <label className="all"><span>Phone <i>if you like</i></span><input type="tel" name="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="With country code" /></label>
                    <label className="all">Ad budget per month<select name="budget" value={budget} onChange={e => setBudget(e.target.value)}>{BUDGETS.map(b => <option key={b}>{b}</option>)}</select></label>
                  </div>
                  <label>Your business, and what you want<textarea rows={4} name="goals" value={goals} onChange={e => setGoals(e.target.value)} placeholder="For example: a dental clinic. We want more first visits." /></label>
                  {state === 'failed' && <p className="oops" role="alert">Your message did not go through. Please try again, or <a href={WHATSAPP_URL}>message us on WhatsApp</a>.</p>}
                  <button type="submit" className="btn" disabled={isSubmitting}>{isSubmitting ? 'Sending' : product ? 'Join the list' : 'Send'}</button>
                </form>
              )}
            </div>
          </div>
        </section>

        <section className="pad ways">
          <div className="wrap">
            <h2>Or reach us directly</h2>
            <dl>
              <div><dt>WhatsApp</dt><dd><a className="text" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">+91 81477 57479</a></dd></div>
              <div><dt>Call</dt><dd><a className="text" href="tel:+918147757479">+91 81477 57479</a></dd></div>
              <div><dt>Email</dt><dd><a className="text" href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
              <div><dt>Hours</dt><dd>Monday to Saturday, 10:00 to 19:00, India time</dd></div>
              <div><dt>Where</dt><dd>Bangalore, Karnataka, India. We work online with businesses all over the world. <a className="text" href={MAPS} target="_blank" rel="noopener noreferrer">Google Maps</a></dd></div>
            </dl>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};

export default ContactView;
