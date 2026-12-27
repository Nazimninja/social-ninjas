import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { GrowthView } from './more/MoreViews';
import { GROWTH_META } from './more/words';

const GrowthSystems: React.FC = () => <SitePage><SEO {...GROWTH_META} /><GrowthView /></SitePage>;

export default GrowthSystems;
