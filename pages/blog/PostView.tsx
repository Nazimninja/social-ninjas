import React from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import AdSense from '../../components/AdSense';
import { Arrow, Closing, More, SiteFooter, TopBar } from '../../components/site/Parts';
import { DETAILS } from '../services/detail';

/* One article. scripts/prerender.js makes the static pages from this file too. No small ninja here: people come to read. */
export type Post = { id: string; title: string; excerpt: string; content?: string; category?: string; date?: string; publishedAt?: string; updatedAt?: string; readTime?: string; author?: string; seoTitle?: string; canonical?: string };

const PLUGINS: any[] = [[remarkGfm, { singleTilde: false }]];
// Wide tables scroll sideways on phones instead of stretching the page
// and a page has one main heading: its title
const PARTS: any = { h1: ({ node, ...p }: any) => <h2 {...p} />, table: ({ node, ...p }: any) => <div className="table" tabIndex={0} role="region" aria-label="Table"><table {...p} /></div> };
const Text: React.FC<{ children: string }> = ({ children }) => <ReactMarkdown remarkPlugins={PLUGINS} components={PARTS}>{children}</ReactMarkdown>;
const Ad = () => <AdSense client="ca-pub-7295477262076788" slot="1337170960" />;

/* Which service fits the article best */
const serviceFor = (p: Post) => {
  const cat = (p.category || '').toLowerCase(), t = `${p.title} ${p.id}`.toLowerCase(), has = (...w: string[]) => w.some(x => t.includes(x));
  if (has('instagram seo', 'instagram-seo', 'instagram search')) return 'instagram-seo';
  if (has('geo', 'generative engine', 'perplexity', 'chatgpt')) return 'geo-agency';
  if (has('pricing', 'audit')) return 'meta-ads-audit';
  if (has('whatsapp', 'email') || cat.includes('whatsapp')) return 'email-whatsapp';
  if (cat.includes('ads') || cat.includes('paid') || has(' ads', 'ads-', 'meta', 'roas')) return 'paid-ads';
  if (cat.includes('seo') || cat.includes('content') || has('seo', 'content', 'posting-frequency')) return 'web-seo';
  return 'ai-automation';
};

const PostView: React.FC<{ post: Post; related: Post[] }> = ({ post, related }) => {
  const parts = (post.content || '').split('\n## '), long = parts.length > 2;
  const salary = /salary|hour|take-home/i.test(`${post.id} ${post.title}`);
  const s = DETAILS.find(x => x.id === serviceFor(post))!;
  const date = post.date || (post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
  const updated = post.updatedAt && new Date(post.updatedAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return (
    <div className="sn post">
      <TopBar here="/blog" />
      <main id="main">
        <article>
          <header className="read">
            <p className="fine"><Link to="/blog">All articles</Link>{post.category && `, ${post.category}`}</p>
            <h1>{post.title}</h1>
            <p className="lead">{post.excerpt}</p>
            <p className="fine">{post.author || "Social Ninja's Team"}, {updated ? `updated ${updated}` : date}{post.readTime && `, ${post.readTime.replace(/( read)?$/, ' read')}`}</p>
          </header>
          <div className="read words">
            <Ad />
            <Text>{long ? parts.slice(0, 2).join('\n## ') : post.content || ''}</Text>
            {long && <><Ad /><Text>{'## ' + parts.slice(2).join('\n## ')}</Text></>}
          </div>
          <div className="read share">
            <p>Share this article</p>
            <button type="button" data-share="x">X</button><button type="button" data-share="linkedin">LinkedIn</button><button type="button" data-share="copy">Copy the link</button>
          </div>
        </article>

        <section className="pad tint fits">
          <div className="wrap two">
            {salary ? (<>
              <h2>How much is it after tax?</h2>
              <div><p className="lead">Our free calculator turns an hourly wage into a yearly salary and shows what is left after US taxes.</p><More to="/tools/hourly-to-salary-calculator">Open the salary calculator</More></div>
            </>) : (<>
              <h2>{s.title}</h2>
              <div><p className="lead">{s.lead}</p><More to={`/services/${s.id}`}>{s.name}</More></div>
            </>)}
          </div>
        </section>

        {related.length > 0 && (
          <section className="pad list more-posts">
            <div className="wrap"><h2 className="head">Read next</h2>
              <ul>{related.slice(0, 3).map(r => <li key={r.id}><Link to={`/blog/${r.id}`}><p className="fine">{r.category}</p><div><h3>{r.title} <Arrow /></h3><p className="soft">{r.excerpt}</p></div></Link></li>)}</ul></div>
          </section>
        )}

        <Closing title="Rather talk than read?" text="Tell us about your business. 30 minutes, free, wherever you are." />
      </main>
      <SiteFooter />
    </div>
  );
};

export default PostView;
