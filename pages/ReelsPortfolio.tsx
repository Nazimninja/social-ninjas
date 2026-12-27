import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import SamplesView, { SAMPLE_FAQ } from './samples/SamplesView';
import { startReels } from './samples/reels';
import { startHouse } from './home/house';

const start = (root: HTMLElement) => { const stops = [startReels(root), startHouse(root)]; return () => stops.forEach(f => f()); };

const ReelsPortfolio: React.FC = () => (
  <SitePage start={start}>
    <SEO
      title="4 Reels for $200 from Your Phone Clips | Social Ninja's"
      description="Send short clips from your phone and get 4 finished Reels in 10 days, with scripts, words on screen and sound. $200 once, no contract."
      faq={SAMPLE_FAQ}
      service={{
        name: "4-Reel Starter Sprint",
        description: "4 vertical Reels made from your phone clips, with scripts, words on screen and sound.",
        price: "$200",
        providerName: "Social Ninja's"
      }}
    />
    <SamplesView />
  </SitePage>
);

export default ReelsPortfolio;
