import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { startHouse } from './home/house';
import ServicesView from './services/ServicesView';

const Services: React.FC = () => (
  <SitePage start={startHouse}>
    <SEO
      title="Digital Marketing Services | AI, Ads, Content & SEO"
      description="Videos and content, Instagram, Facebook and Google ads, AI replies, websites and SEO from Social Ninja's. Pick one, or let one team do it all."
    />
    <ServicesView />
  </SitePage>
);

export default Services;
