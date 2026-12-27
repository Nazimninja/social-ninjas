import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import LegalView from './legal/LegalView';
import { PRIVACY } from './legal/words';

const PrivacyPolicy: React.FC = () => <SitePage><SEO title={PRIVACY.metaTitle} description={PRIVACY.meta} /><LegalView page={PRIVACY} /></SitePage>;

export default PrivacyPolicy;
