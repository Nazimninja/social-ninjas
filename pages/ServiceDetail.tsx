import React from 'react';
import { useParams } from 'react-router-dom';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import NotFound from './NotFound';
import DetailView from './services/DetailView';
import { DETAILS } from './services/detail';

const ServiceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const s = DETAILS.find(x => x.id === id);
  if (!s) return <NotFound />;
  return (
    <SitePage>
      <SEO title={s.metaTitle} description={s.meta} service={{ name: s.name, description: s.meta, providerName: "Social Ninja's" }} faq={s.faq.map(([q, a]) => ({ q, a }))} />
      <DetailView />
    </SitePage>
  );
};

export default ServiceDetail;
