import React from 'react';
import { Link } from 'react-router-dom';
import { BOOKING_URL, CALL_STEPS, FAQ, FOUNDER, FOUNDER_PHOTO, WHATSAPP_URL } from './settings';

/* The whole home page, as plain markup. scripts/prerender.js turns this same file into the static
   page that Google and first-time visitors get, so it must not touch window or document.
   Movement (film, menu, chat tabs) is in film.ts, looks are in home.css (every rule starts with .snh). */

const Arrow = () => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5" /></svg>
);

const HomeView: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className = '', style }) => (
    <div className={`snh ${className}`.trim()} style={style}>
      <a className="skip" href="#jobs">Skip the story</a>
      <header className="bar" id="bar">
       <a className="name" href="#top" aria-label="Social Ninja's, back to top"><img src="/home-v1/logo.webp" width="150" height="120" alt="" />Social Ninja's</a>
       <nav aria-label="Main"><a href="#jobs">What we do</a><a href="#proof">Results</a><Link to="/samples">Samples</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link></nav>
       <a className="btn" href={BOOKING_URL}>Book a free call</a>
       <button className="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M3 9h20M3 17h20"/></svg></button>
      </header>
      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu">
       <div className="top">Social Ninja's<button className="burger" style={{ display: 'block' } as React.CSSProperties} id="shut" aria-label="Close menu"><svg viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="m5 5 16 16M21 5 5 21"/></svg></button></div>
       <ul><li><a href="#jobs">What we do</a></li><li><a href="#proof">Results</a></li><li><Link to="/services">Services</Link></li><li><Link to="/samples">Samples</Link></li><li><Link to="/about">About</Link></li><li><Link to="/contact">Contact</Link></li></ul>
       <a className="btn" href={BOOKING_URL}>Book a free call</a>
      </div>

      <main id="top">
      {/* 1. The film: one message, from a video to a booked call */}
      <div className="story" id="story"><div className="stage">
       <canvas id="cv" aria-hidden="true"></canvas>
       <div className="scene s0">
        <picture><source media="(orientation:portrait)" srcSet="/home-v1/m/000.webp" /><img src="/home-v1/d/000.webp" alt="A small blue ninja stands on a rooftop at night in front of a full moon, above a sleeping town." fetchPriority="high" /></picture>
        <div className="shade"></div>
        <div className="say on"><h1>Content, ads <br />and replies. <br />One team.</h1><p>We make your videos, run your ads and answer your leads. For clinics, med spas and growing businesses, worldwide.</p>
        <div className="go"><a className="btn" href={BOOKING_URL}>Book a free call <Arrow /></a></div></div>
        <div className="hint" id="hint"><i />Scroll<span> to follow one message home</span></div>
       </div>
       <div className="scene s1"><picture><source media="(orientation:portrait)" srcSet="/home-v1/s1-m.webp" /><img loading="lazy" src="/home-v1/s1.webp" alt="The ninja sits on top of a giant phone in the town. The phone plays a sample clinic video: ask these 3 things before you book a facial." /></picture>
        <div className="say"><p className="when">9:10 pm</p><h2>A video makes someone stop.</h2><p>We plan, write and edit short videos for your business, and post them for you.</p></div></div>
       <div className="scene s2"><picture><source media="(orientation:portrait)" srcSet="/home-v1/s2-m.webp" /><img loading="lazy" src="/home-v1/s2.webp" alt="Seen from above, windows light up all over the town around the giant phone." /></picture>
        <div className="say"><p className="when">10:25 pm</p><h2>Ads show it to more of the right people.</h2><p>We run your ads on Instagram, Facebook and Google, and keep testing new ones.</p></div></div>
       <div className="scene s3"><picture><source media="(orientation:portrait)" srcSet="/home-v1/s3-m.webp" /><img loading="lazy" src="/home-v1/s3.webp" alt="The ninja leaps over the rooftops in front of the moon, carrying a glowing message bubble." /></picture>
        <div className="say"><p className="when">11:48 pm</p><h2>Someone writes. You're asleep.</h2><p>Our AI assistant answers in the customer's own language. Serious buyers go straight to your team.</p></div></div>
       <div className="scene s4"><picture><source media="(orientation:portrait)" srcSet="/home-v1/s4-m.webp" /><img loading="lazy" src="/home-v1/s4.webp" alt="Morning. The message has become a tick on the clinic's bookings board, with the ninja standing beside it." /></picture>
        <div className="say"><p className="when">8:00 am</p><h2>You wake up to a booking.</h2><div className="go"><a className="btn" href={BOOKING_URL}>Book a free call <Arrow /></a></div></div></div>
      </div></div>

      {/* 2. What you hand over */}
      <section className="lit" id="jobs"><div className="wrap">
       <h2 className="t">What you hand over to us.</h2>
       <p className="lead">We're a marketing agency. Take one of these jobs from us, or all three. They work best together, because one team makes the video, runs the ad and sets up the reply.</p>
       <article className="job"><div className="pic"><img src="/home-v1/job-content.webp" width="1200" height="857" loading="lazy" alt="The ninja in front of a phone on a tripod, ready to film." /></div><div><h3>Your content</h3><p>Ideas, scripts, editing and posting. Clips from your phone are enough. Don't want to be on camera? Film your work and we do the rest.</p><Link className="more" to="/services/content-production">See content</Link></div></article>
       <article className="job"><div className="pic"><img src="/home-v1/job-ads.webp" width="1200" height="857" loading="lazy" alt="The ninja holds a big megaphone." /></div><div><h3>Your ads</h3><p>Instagram, Facebook and Google. We test different ads and move the money to the ones that bring enquiries.</p><Link className="more" to="/services/paid-ads">See paid ads</Link></div></article>
       <article className="job"><div className="pic"><img src="/home-v1/job-replies.webp" width="1200" height="857" loading="lazy" alt="The ninja carries a large light blue message bubble." /></div><div><h3>Your replies</h3><p>An AI assistant answers messages and comments day and night, takes the person's details, and calls in your team when a human is needed.</p><Link className="more" to="/services/ai-automation">See AI replies</Link></div></article>
       <div className="also"><span>We also build websites, and tools of our own.</span><span><Link className="more" to="/services">All services</Link> &nbsp;&nbsp; <Link className="more" to="/ai-products">AI products</Link></span></div>
      </div></section>

      {/* 3. Example conversations */}
      <section className="talk lit" id="talk" style={{ background: '#fff' } as React.CSSProperties}><div className="wrap">
       <div><h2 className="t">Read the replies first.</h2><p className="lead">Three examples, written for a made-up clinic. Yours would use your own services, prices and opening hours.</p>
       <div className="tabs" role="tablist" aria-label="Example conversations"><button role="tab" id="t0" aria-controls="c0" aria-selected="true">Late at night</button><button role="tab" id="t1" aria-controls="c1" aria-selected="false" tabIndex={-1}>In another language</button><button role="tab" id="t2" aria-controls="c2" aria-selected="false" tabIndex={-1}>When a person is needed</button></div></div>
       <div className="phone" id="phone"><div className="who"><img src="/home-v1/logo.webp" width="150" height="120" alt="" /><div>Example clinic<span>AI assistant. Example chat, not a real customer</span></div></div>
        <div className="chat" id="c0" role="tabpanel" aria-labelledby="t0"><p className="them" style={{ '--i': '0' } as React.CSSProperties}>Hi, do you have anything this Saturday for a facial?</p><p style={{ '--i': '1' } as React.CSSProperties}>Hi! Yes, on Saturday we have 10:30 and 2:15 free. Which suits you?</p><p className="them" style={{ '--i': '2' } as React.CSSProperties}>10:30 please</p><p style={{ '--i': '3' } as React.CSSProperties}>Lovely. What name and phone number should I put it under?</p><p className="them" style={{ '--i': '4' } as React.CSSProperties}>Ana. I've just sent my number</p><p style={{ '--i': '5' } as React.CSSProperties}>Thank you, Ana. Saturday at 10:30 is held for you. The clinic will confirm in the morning.</p></div>
        <div className="chat" id="c1" role="tabpanel" aria-labelledby="t1" lang="es" hidden><p className="them" style={{ '--i': '0' } as React.CSSProperties}>Hola, ¿cuánto cuesta la primera visita?<small lang="en">Hi, how much is the first visit?</small></p><p style={{ '--i': '1' } as React.CSSProperties}>¡Hola! La primera consulta es gratis y dura unos 20 minutos. ¿Le busco una hora?<small lang="en">Hello! The first consultation is free and takes about 20 minutes. Shall I find you a time?</small></p><p className="them" style={{ '--i': '2' } as React.CSSProperties}>Sí, el jueves por la tarde<small lang="en">Yes, Thursday afternoon</small></p><p style={{ '--i': '3' } as React.CSSProperties}>El jueves hay a las 16:00 y a las 17:30. ¿Cuál prefiere?<small lang="en">On Thursday there is 4:00 and 5:30. Which do you prefer?</small></p></div>
        <div className="chat" id="c2" role="tabpanel" aria-labelledby="t2" hidden><p className="them" style={{ '--i': '0' } as React.CSSProperties}>I had a treatment yesterday and my skin is still red. Is that normal?</p><p style={{ '--i': '1' } as React.CSSProperties}>I'm sorry to hear that. I can't give medical advice, so I'm sending this to the clinic's team now.</p><p style={{ '--i': '2' } as React.CSSProperties}>What is the best number to reach you on?</p><p className="them" style={{ '--i': '3' } as React.CSSProperties}>Same number as this chat</p><p className="note" style={{ '--i': '4' } as React.CSSProperties}>The AI stops here. A person takes over.</p><p style={{ '--i': '5' } as React.CSSProperties}>Hi, this is Maya, the nurse at the clinic. Can I call you now?</p></div>
       </div>
      </div></section>

      {/* 4. One real result */}
      <section className="proof" id="proof"><div className="wrap">
       <div className="hero"><div className="big twelve" aria-hidden="true">12</div><div><h2><span className="sr">12 </span>luxury cars sold in the first 3 months.</h2><p>For one client, a luxury car dealer. We made the videos and set up the AI assistant that answered the enquiries.</p></div></div>
       <div className="bars" id="bars"><h3>Their Instagram, in an average month</h3><div className="key"><span>7 months before us</span><span>First 3 months with us</span></div>
       <dl>
        <div className="row"><dt>Accounts reached</dt><dd className="b"><div><i style={{ '--w': '18.6%' } as React.CSSProperties} />8,100</div><div><i style={{ '--w': '100%' } as React.CSSProperties} />43,500</div></dd><dd className="x">5.4x</dd></div>
        <div className="row"><dt>Video and post views</dt><dd className="b"><div><i style={{ '--w': '14.6%' } as React.CSSProperties} />12,000</div><div><i style={{ '--w': '100%' } as React.CSSProperties} />82,400</div></dd><dd className="x">6.9x</dd></div>
        <div className="row"><dt>Shares</dt><dd className="b"><div><i style={{ '--w': '11.3%' } as React.CSSProperties} />33</div><div><i style={{ '--w': '100%' } as React.CSSProperties} />293</div></dd><dd className="x">8.9x</dd></div>
        <div className="row"><dt>Posts</dt><dd className="b"><div><i style={{ '--w': '19.2%' } as React.CSSProperties} />5</div><div><i style={{ '--w': '100%' } as React.CSSProperties} />26</div></dd><dd className="x">5.2x</dd></div>
       </dl>
       <div className="fine"><p>Later, their ads brought in 31 leads with a phone number checked by SMS, at about $0.41 (₹36) each. This is one client in one market. Your results will be different, and we'll tell you honestly what we expect.</p><Link className="more" to="/case-studies">Read the case study</Link></div></div>
      </div></section>

      {/* 5. How it starts */}
      <section className="start lit" id="start"><div className="wrap">
       <div><h2 className="t">It starts with a call.</h2>
        <div className="nz"><div>{FOUNDER_PHOTO ? <img className="photo" src={FOUNDER_PHOTO} alt="Nazim Pasha" /> : <img src="/home-v1/ninja.webp" width="264" height="264" loading="lazy" alt="" />}</div><div><b>{FOUNDER.line}</b><small>{FOUNDER.about}</small></div></div>
        <p style={{ marginTop: '34px' } as React.CSSProperties}><a className="btn" href={BOOKING_URL}>Book a free call <Arrow /></a></p></div>
       <ol className="steps">{CALL_STEPS.map((s, i) => <li key={s.title}><b>{i + 1}</b><div><b>{s.title}</b><p>{s.text}</p></div></li>)}</ol>
      </div>
      <div className="wrap"><div className="try" style={{ gridColumn: '1/-1' } as React.CSSProperties}><p>Want to try us first? Four Reels from your phone clips, $200.</p><Link className="btn" to="/samples">See samples</Link></div></div>
      </section>

      <section className="faq lit" id="faq"><div className="wrap"><h2>Fair questions.</h2><div>
       {FAQ.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><p>{f.a}</p></details>)}
      </div></div></section>

      {/* 6. Last call */}
      <section className="last" id="book"><picture><source media="(orientation:portrait)" srcSet="/home-v1/end-m.webp" /><img src="/home-v1/end.webp" loading="lazy" alt="The ninja sits on a rooftop with his back to us, watching over the town at night." /></picture>
       <div className="in"><h2>Get some sleep. <br />We'll get the messages.</h2><p>Tell us about your business. 30 minutes, free, wherever you are.</p><div className="go"><a className="btn" href={BOOKING_URL}>Book a free call <Arrow /></a><Link className="more" to="/contact">Or write to us</Link></div></div>
      </section>
      </main>

      <footer><div className="cols">
       <div><strong>Social Ninja's</strong>Content, ads and replies. One team.<br /><a href="mailto:info@socialninjas.in">info@socialninjas.in</a><br />Bangalore, working worldwide</div>
       <nav aria-label="Services"><strong>Services</strong><Link to="/services">All services</Link><br /><Link to="/services/content-production">Content</Link><br /><Link to="/services/paid-ads">Paid ads</Link><br /><Link to="/services/ai-automation">AI replies</Link><br /><Link to="/ai-products">AI products</Link></nav>
       <nav aria-label="Company"><strong>Company</strong><Link to="/about">About</Link><br /><Link to="/case-studies">Case studies</Link><br /><Link to="/samples">Samples</Link><br /><Link to="/blog">Blog</Link><br /><Link to="/contact">Contact</Link></nav>
       <nav aria-label="More"><strong>More</strong><a href="https://www.instagram.com/socialninja.s/">Instagram</a><br /><a href="https://www.linkedin.com/company/99078419/">LinkedIn</a><br /><Link to="/tools">Free tools</Link><br /><Link to="/privacy">Privacy</Link><br /><Link to="/terms">Terms</Link></nav>
      </div><div className="end"><span>© Social Ninja's</span><span>The clinic, its video and the chats are examples.</span></div></footer>
      <a className="wa" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp"><svg viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 24l1.5-5.2A10.4 10.4 0 1 1 9.4 22.600Z" /><path d="M10.600 9.200c-.9.900-.6 3 1.500 5.200s4.500 2.700 5.500 1.700l.5-.9-2.300-1.700-1.200.9c-.9-.4-1.700-1.200-2.100-2.100l.9-1.200-1.700-2.400z" /></svg></a>
    </div>
);

export default HomeView;
