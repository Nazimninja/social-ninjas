import React from 'react';
import { Link } from 'react-router-dom';
import { Arrow, BookButton, Closing, More, Opener, SiteFooter, TopBar } from '../../components/site/Parts';
import { CaseStudy } from '../../types';

/* One result or sample plan, drawn from data/caseStudies.ts. scripts/prerender.js makes the static pages from this file too. */
const StudyView: React.FC<{ study: CaseStudy; next: CaseStudy }> = ({ study: s, next }) => (
  <div className="sn study">
    <TopBar here="/case-studies" />
    <main id="main">
      <Opener enter="drop" act="point"
        title={s.isSample ? `A ${s.mainMetric}-day plan for ${s.client.replace(/^A /, 'a ').replace('D2C Skincare Brand', 'skincare brand').replace('Local Restaurant', 'local restaurant')}.` : `${s.mainMetric} luxury cars sold in 90 days.`}
        text={s.isSample ? 'A sample plan, not a client and not a result. It shows how we think.' : 'What we changed for a luxury car dealer in India, step by step, and what came out of it.'}>
        <div className="acts"><BookButton /></div>
      </Opener>

      <section className="pad story">
        <div className="wrap two">
          <h2>{s.isSample ? 'Who this is for' : 'Where they started'}</h2>
          <div><p className="lead">{s.clientBackground}</p><p className="soft">{s.challenge}</p><p className="soft">{s.solution}</p></div>
        </div>
      </section>

      {s.detailedResults && (
        <section className="pad dark table-part">
          <div className="wrap two">
            <h2>What changed</h2>
            <dl>{s.detailedResults.map(r => <div key={r.metric}><dt>{r.metric}</dt><dd><b>{r.after}</b><span>{/\d/.test(r.before) ? `${r.before} before us, ${r.impact}` : r.impact}</span></dd></div>)}</dl>
          </div>
        </section>
      )}

      <section className="pad did">
        <div className="wrap">
          <h2>{s.isSample ? 'What we would do' : 'What we did'}</h2>
          <ol>{(s.whatWeDid || []).map(w => <li key={w.step}><h3>{w.title}</h3><p className="soft">{w.description}</p></li>)}</ol>
        </div>
      </section>

      {!!s.keyTakeaways?.length && (
        <section className="pad tint learned">
          <div className="wrap"><h2>{s.isSample ? 'What matters most' : 'What we learned'}</h2>
            <div className="three">{s.keyTakeaways.map(k => { const [a, ...b] = k.split(': '); return <p key={k}><b>{a}.</b> {b.length > 0 && b.join(': ').replace(/^./, c => c.toUpperCase())}</p>; })}</div>
            {s.relatedService && <More to={s.relatedService.path}>The service behind it</More>}
            {!s.isSample && <p className="fine">One client, in one market. Your results will be different.</p>}</div>
        </section>
      )}

      <nav className="pad next" aria-label="Next">
        <div className="wrap"><p className="fine">{next.isSample ? 'Next, a sample plan' : 'Next, a real result'}</p>
          <Link to={`/case-studies/${next.slug}`}><h2>{next.isSample ? next.client.replace('D2C ', '') : '12 luxury cars sold in 90 days'} <Arrow /></h2></Link></div>
      </nav>

      <Closing title="What would yours look like?" text="30 minutes, free, wherever you are. We tell you what we think is realistic." />
    </main>
    <SiteFooter />
  </div>
);

export default StudyView;
