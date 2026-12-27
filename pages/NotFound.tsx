import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { MissingView } from './more/MoreViews';

const NotFound: React.FC = () => <SitePage><SEO title="Page Not Found | Social Ninja's" description="The page you are looking for does not exist." /><MissingView /></SitePage>;

export default NotFound;
