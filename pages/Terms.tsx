import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import LegalView from './legal/LegalView';
import { TERMS } from './legal/words';

const Terms: React.FC = () => <SitePage><SEO title={TERMS.metaTitle} description={TERMS.meta} /><LegalView page={TERMS} /></SitePage>;

export default Terms;
