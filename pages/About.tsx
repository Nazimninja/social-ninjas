import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { startHouse } from './home/house';
import AboutView from './about/AboutView';

const About: React.FC = () => (
  <SitePage start={startHouse}>
    <SEO
      title="About Us | Social Ninja's Marketing Agency"
      description="Social Ninja's is a marketing agency founded in Bangalore in 2022. We make videos, run ads and set up AI replies for businesses all over the world."
    />
    <AboutView />
  </SitePage>
);

export default About;
