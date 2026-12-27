import React from 'react';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import BlogView from './blog/BlogView';

const Blog: React.FC = () => (
  <SitePage>
    <SEO
      title="Blog | AI Marketing, Ads, Content & SEO"
      description="Guides from Social Ninja's on Instagram, ads, AI replies, AI search and content for growing businesses."
    />
    <BlogView />
  </SitePage>
);

export default Blog;
