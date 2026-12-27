import React from 'react';
import { SiteFooter, TopBar } from '../../components/site/Parts';
import { EMAIL } from '../../components/site/settings';
import { Legal } from './words';

/* Privacy and terms: only words, no small ninja. */
const mail = (t: string) => t.split(EMAIL).flatMap((x, i) => (i ? [<a key={i} href={`mailto:${EMAIL}`}>{EMAIL}</a>, x] : [x]));

const LegalView: React.FC<{ page: Legal }> = ({ page }) => (
  <div className="sn post legal">
    <TopBar here={page.path} />
    <main id="main">
      <header className="read"><h1>{page.title}</h1><p className="fine">{page.updated}</p></header>
      <div className="read words">
        <p>{page.intro}</p>
        {page.parts.map(p => <section key={p.title}><h2>{p.title}</h2><p>{mail(p.content)}</p></section>)}
        <hr />
        <p>Questions? Email us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
      </div>
    </main>
    <SiteFooter />
  </div>
);

export default LegalView;
