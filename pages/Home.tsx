import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import HomeView from './home/HomeView';
import { startHero } from './home/hero';
import { startHouse } from './home/house';

const start = (root: HTMLElement) => { const stops = [startHero(root), startHouse(root)]; return () => stops.forEach(f => f()); };

const Home: React.FC = () => (
  <SitePage start={start}>
    <SEO
      title="AI Performance Marketing Agency | Social Ninja's"
      description="Social Ninja's makes your content, runs your ads and answers your leads, for clinics, med spas and growing businesses worldwide. Book a free call."
    />
    <HomeView />
  </SitePage>
);

export default Home;
