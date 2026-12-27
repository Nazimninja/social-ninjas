import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { ProductsView } from './more/MoreViews';
import { PRODUCTS_META } from './more/words';

export const AIProducts: React.FC = () => <SitePage><SEO {...PRODUCTS_META} /><ProductsView /></SitePage>;

export default AIProducts;
