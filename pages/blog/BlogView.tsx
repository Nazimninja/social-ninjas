import React from 'react';
import { Link } from 'react-router-dom';
import { Arrow, Closing, Opener, SiteFooter, TopBar } from '../../components/site/Parts';
import { POSTS } from '../../data/blogPosts';

/* The list of articles. The articles themselves are in data/blogPosts.tsx and pages/BlogPost.tsx. */
type Post = { id: string; title: string; excerpt: string; category?: string; date?: string; publishedAt?: string; readTime?: string };
const posts = [...(POSTS as unknown as Post[])].sort((a, b) => ((b.publishedAt || b.date || '') > (a.publishedAt || a.date || '') ? 1 : -1));
const about = (p: Post) => [p.category, p.date, p.readTime && p.readTime.replace(/( read)?$/, ' read')].filter(Boolean).join(', ');

const BlogView: React.FC = () => {
  const [first, ...rest] = posts;
  return (
    <div className="sn blog">
      <TopBar here="/blog" />
      <main id="main">
        <Opener title="Things we write down." text="Guides on Instagram, ads, AI replies and getting found." enter="drop" act="wave" />
        <section className="pad list">
          <div className="wrap">
            <h2 className="hide">All articles</h2>
            <Link className="newest" to={`/blog/${first.id}`}>
              <p className="fine">Newest. {about(first)}</p>
              <h3>{first.title} <Arrow /></h3>
              <p className="soft">{first.excerpt}</p>
            </Link>
            <ul>
              {rest.map(p => (
                <li key={p.id}><Link to={`/blog/${p.id}`}><p className="fine">{about(p)}</p><div><h3>{p.title} <Arrow /></h3><p className="soft">{p.excerpt}</p></div></Link></li>
              ))}
            </ul>
          </div>
        </section>
        <Closing title="Rather talk than read?" text="Tell us about your business. 30 minutes, free, wherever you are." />
      </main>
      <SiteFooter />
    </div>
  );
};

export default BlogView;
