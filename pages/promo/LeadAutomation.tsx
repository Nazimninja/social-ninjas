import React from 'react';
import SEO from '../../components/SEO';
import SitePage from '../../components/site/SitePage';
import PromoView from '../more/PromoView';
import { PROMO_META } from '../more/words';

const LeadAutomation: React.FC = () => <SitePage><SEO {...PROMO_META} /><PromoView /></SitePage>;

export default LeadAutomation;
