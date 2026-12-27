import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import ContactView from './contact/ContactView';
import { startHouse } from './home/house';

const Contact: React.FC = () => (
  <SitePage start={startHouse}>
    <SEO
      title="Book a Free Call | Contact Social Ninja's"
      description="Book a free 30-minute call with Social Ninja's, or send a message. We make videos, run ads and set up AI replies for businesses worldwide."
      localBusiness={true}
    />
    <ContactView />
  </SitePage>
);

export default Contact;
