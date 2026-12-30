import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getApiUrl } from '../services/api';
import SEO from '../components/SEO';
import SitePage from '../components/site/SitePage';
import { SiteFooter, TopBar } from '../components/site/Parts';
import { POSTS } from '../data/blogPosts';
import PostView, { Post } from './blog/PostView';

const LOCAL = POSTS as unknown as Post[];
const others = (all: Post[], p: Post) => [...all.filter(x => x.id !== p.id && x.category === p.category), ...all.filter(x => x.id !== p.id && x.category !== p.category)].slice(0, 3);

/* The buttons under the article */
const share = (root: HTMLElement) => {
  const off = new AbortController();
  root.querySelectorAll<HTMLButtonElement>('[data-share]').forEach(b => b.addEventListener('click', async () => {
    const url = encodeURIComponent(location.href), title = document.querySelector('.post h1')?.textContent || '';
    if (b.dataset.share === 'x') window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${url}`, '_blank', 'noopener');
    else if (b.dataset.share === 'linkedin') window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'noopener');
    else { try { await navigator.clipboard.writeText(location.href); b.textContent = 'Link copied'; } catch { b.textContent = 'Please copy the address above'; } }
  }, { signal: off.signal }));
  return () => off.abort();
};

const BlogPost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const local = LOCAL.find(p => p.id === id) || null;
  const [post, setPost] = useState<Post | null>(local);
  const [related, setRelated] = useState<Post[]>(() => (local ? others(LOCAL, local) : []));
  const [missing, setMissing] = useState(false);

  // Articles written in the admin area are not in the files: those come from the site's own data
  useEffect(() => {
    if (local) return;
    let here = true;
    Promise.all([
      fetch(getApiUrl(`/api/data?resource=blogs&id=${id}`)).then(r => (r.ok ? r.json() : null)).catch(() => null),
      fetch(getApiUrl('/api/data?resource=blogs')).then(r => r.json()).catch(() => []),
    ]).then(([found, all]) => {
      if (!here) return;
      if (!found) { setMissing(true); return; }
      setRelated(others(Array.isArray(all) && all.length ? all : LOCAL, found)); setPost(found);
    });
    return () => { here = false; };
  }, [id]);

  if (!post) return (
    <SitePage>
      {missing && <SEO title="Article Not Found | Social Ninja's Blog" description="This article could not be found." />}
      <div className="sn post">
        <TopBar here="/blog" />
        <main id="main"><header className="read empty"><h1>{missing ? 'This article is not here any more.' : 'One moment.'}</h1><p className="lead">{missing ? <Link to="/blog">See all articles</Link> : 'The article is loading.'}</p></header></main>
        <SiteFooter />
      </div>
    </SitePage>
  );
  return (
    <SitePage key={post.id} start={share}>
      <SEO title={post.seoTitle || `${post.title} | Social Ninja's Blog`} description={post.excerpt} canonical={post.canonical} type="article"
        article={{ publishedTime: post.publishedAt as string, modifiedTime: (post.updatedAt || post.publishedAt) as string, section: post.category || 'Insights', tags: [post.category as string, "Social Ninja's", 'Marketing'], author: post.author || "Social Ninja's Team" }} />
      <PostView post={post} related={related} />
    </SitePage>
  );
};

export default BlogPost;
