import React from 'react';
import { useLocation } from 'react-router-dom';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import NotFound from './NotFound';
import { startHero } from './home/hero';
import BusinessView from './business/BusinessView';
import { BUSINESSES } from './business/words';

const Business: React.FC = () => {
  const path = useLocation().pathname.replace(/\//g, '');
  const b = BUSINESSES.find(x => x.path === path);
  if (!b) return <NotFound />;
  return (
    <SitePage key={b.id} start={startHero}>
      <SEO title={b.metaTitle} description={b.meta} service={{ name: `Marketing for ${b.name.toLowerCase()}`, description: b.meta, providerName: "Social Ninja's" }} faq={b.faq.map(([q, a]) => ({ q, a }))} />
      <BusinessView b={b} />
    </SitePage>
  );
};

export default Business;
