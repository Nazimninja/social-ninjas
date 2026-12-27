import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { CareersView } from './more/MoreViews';
import { JOBS_META } from './more/words';

const Careers: React.FC = () => <SitePage><SEO {...JOBS_META} /><CareersView /></SitePage>;

export default Careers;
