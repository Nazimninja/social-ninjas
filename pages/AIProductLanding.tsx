import React from 'react';
import { useParams } from 'react-router-dom';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { ProductView } from './more/MoreViews';
import { PRODUCTS } from './more/words';
import NotFound from './NotFound';

const AIProductLanding: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const p = PRODUCTS.find(x => x.id === id);
  return p ? <SitePage key={p.id}><SEO title={p.metaTitle} description={p.meta} /><ProductView product={p} /></SitePage> : <NotFound />;
};

export default AIProductLanding;
