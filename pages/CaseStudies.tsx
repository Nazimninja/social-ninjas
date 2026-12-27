import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { startHouse } from './home/house';
import ResultsView from './results/ResultsView';

const CaseStudies: React.FC = () => (
  <SitePage start={startHouse}>
    <SEO
      title="Results & Sample Plans | Social Ninja's"
      description="A real client result: 12 luxury cars sold in the first 3 months from Instagram, with the numbers before and after. Plus two sample plans."
    />
    <ResultsView />
  </SitePage>
);

export default CaseStudies;
