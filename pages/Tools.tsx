import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { ToolsView } from './more/MoreViews';
import { TOOLS_FAQ, TOOLS_META } from './more/words';

const Tools: React.FC = () => <SitePage><SEO {...TOOLS_META} faq={TOOLS_FAQ} /><ToolsView /></SitePage>;

export default Tools;
