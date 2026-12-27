import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_PATH = path.resolve(__dirname, '../dist');
const TEMPLATE_PATH = path.join(DIST_PATH, 'index.html');

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error('Build template not found at:', TEMPLATE_PATH);
  process.exit(1);
}

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

// Custom parser to extract blog posts fully
function extractBlogPostsFull() {
  const postsFilePath = path.resolve(__dirname, '../data/blogPosts.ts');
  if (!fs.existsSync(postsFilePath)) return [];
  
  const fileContent = fs.readFileSync(postsFilePath, 'utf8');
  const posts = [];
  
  const idRegex = /id:\s*['"`]([^'"`]+)['"`]/g;
  let match;
  const matches = [];
  while ((match = idRegex.exec(fileContent)) !== null) {
    matches.push({ id: match[1], index: match.index });
  }
  
  for (let i = 0; i < matches.length; i++) {
    const current = matches[i];
    const nextIndex = i < matches.length - 1 ? matches[i+1].index : fileContent.length;
    const postSegment = fileContent.substring(current.index, nextIndex);
    
    const titleMatch = postSegment.match(/title:\s*['"`]([^'"`]+)['"`]/);
    const title = titleMatch ? titleMatch[1].replace(/\\'/g, "'").replace(/\\"/g, '"') : '';
    
    const excerptMatch = postSegment.match(/excerpt:\s*['"`]([^'"`]+)['"`]/);
    const excerpt = excerptMatch ? excerptMatch[1].replace(/\\'/g, "'").replace(/\\"/g, '"') : '';
    
    const categoryMatch = postSegment.match(/category:\s*['"`]([^'"`]+)['"`]/);
    const category = categoryMatch ? categoryMatch[1] : 'Growth';
    
    const dateMatch = postSegment.match(/date:\s*['"`]([^'"`]+)['"`]/);
    const date = dateMatch ? dateMatch[1] : '';

    const publishedAtMatch = postSegment.match(/publishedAt:\s*['"`]([^'"`]+)['"`]/);
    const publishedAt = publishedAtMatch ? publishedAtMatch[1].substring(0, 10) : '';

    const canonicalMatch = postSegment.match(/\bcanonical:\s*['"`]([^'"`]+)['"`]/);
    const canonical = canonicalMatch ? canonicalMatch[1] : undefined;

    const seoTitleMatch = postSegment.match(/\bseoTitle:\s*['"`]([^'"`]+)['"`]/);
    const seoTitle = seoTitleMatch ? seoTitleMatch[1].replace(/\\'/g, "'") : undefined;

    const readTimeMatch = postSegment.match(/readTime:\s*['"`]([^'"`]+)['"`]/);
    const readTime = readTimeMatch ? readTimeMatch[1] : '5 min';
    
    let content = '';
    const contentStart = postSegment.indexOf('content: `');
    if (contentStart !== -1) {
      const contentEnd = postSegment.indexOf('`', contentStart + 10);
      if (contentEnd !== -1) {
        content = postSegment.substring(contentStart + 10, contentEnd);
      }
    }
    
    posts.push({
      id: current.id,
      title,
      excerpt,
      category,
      date,
      publishedAt,
      readTime,
      canonical,
      seoTitle,
      author: "Social Ninja's Team",
      content: content.trim()
    });
  }
  return posts;
}

// Pages in the new look: their static HTML is made from the same React files the visitor's browser uses
// (pages/home/HomeView.tsx and so on), so the words can never differ and the page looks finished before React starts.
const newLookViews = {
  '': 'pages/home/HomeView.tsx', 'services': 'pages/services/ServicesView.tsx', 'contact': 'pages/contact/ContactView.tsx',
  'case-studies': 'pages/results/ResultsView.tsx', 'samples': 'pages/samples/SamplesView.tsx', 'about': 'pages/about/AboutView.tsx', 'blog': 'pages/blog/BlogView.tsx'
};
// The words of the service pages (pages/services/detail.ts), filled in below
let serviceWords = [];
async function renderNewLook() {
  const { build } = await import('vite');
  const outDir = path.resolve(__dirname, '../.site-ssr');
  try {
    await build({
      configFile: false, publicDir: false, logLevel: 'error', root: path.resolve(__dirname, '..'),
      esbuild: { jsx: 'automatic' },
      build: {
        ssr: true, outDir, emptyOutDir: true,
        rollupOptions: {
          input: {
            ...Object.fromEntries(Object.entries(newLookViews).map(([route, file]) => [route || 'home', path.resolve(__dirname, '..', file)])),
            'service-page': path.resolve(__dirname, '../pages/services/DetailView.tsx'), 'service-words': path.resolve(__dirname, '../pages/services/detail.ts'),
            'study-page': path.resolve(__dirname, '../pages/results/StudyView.tsx'), 'study-words': path.resolve(__dirname, '../data/caseStudies.ts'),
            'more-page': path.resolve(__dirname, '../pages/more/MoreViews.tsx'), 'more-words': path.resolve(__dirname, '../pages/more/words.ts'), 'promo-page': path.resolve(__dirname, '../pages/more/PromoView.tsx'),
            'legal-page': path.resolve(__dirname, '../pages/legal/LegalView.tsx'), 'legal-words': path.resolve(__dirname, '../pages/legal/words.ts'),
            'post-page': path.resolve(__dirname, '../pages/blog/PostView.tsx'), 'post-words': path.resolve(__dirname, '../data/blogPosts.ts')
          },
          output: { entryFileNames: '[name].mjs', chunkFileNames: 'shared-[hash].mjs' }
        }
      }
    });
    const [React, { renderToStaticMarkup }, { StaticRouter }] = await Promise.all([import('react'), import('react-dom/server'), import('react-router-dom')]);
    for (const route of Object.keys(newLookViews)) {
      const { default: View } = await import(pathToFileURL(path.join(outDir, `${route || 'home'}.mjs`)).href);
      marketingPagesContent[route] = renderToStaticMarkup(React.createElement(StaticRouter, { location: `/${route}` }, React.createElement(View)));
    }
    serviceWords = (await import(pathToFileURL(path.join(outDir, 'service-words.mjs')).href)).DETAILS;
    const { default: ServicePage } = await import(pathToFileURL(path.join(outDir, 'service-page.mjs')).href);
    for (const s of serviceWords) marketingPagesContent[`services/${s.id}`] = renderToStaticMarkup(React.createElement(StaticRouter, { location: `/services/${s.id}` }, React.createElement(ServicePage)));
    const part = async name => import(pathToFileURL(path.join(outDir, `${name}.mjs`)).href);
    const draw = (route, View, props) => { marketingPagesContent[route] = renderToStaticMarkup(React.createElement(StaticRouter, { location: `/${route}` }, React.createElement(View, props))); };
    const { default: Study } = await part('study-page'), { caseStudies } = await part('study-words');
    caseStudies.forEach((study, i) => draw(`case-studies/${study.slug}`, Study, { study, next: caseStudies[(i + 1) % caseStudies.length] }));
    const { default: Post } = await part('post-page'), { POSTS } = await part('post-words');
    for (const post of POSTS) draw(`blog/${post.id}`, Post, { post, related: [...POSTS.filter(x => x.id !== post.id && x.category === post.category), ...POSTS.filter(x => x.id !== post.id && x.category !== post.category)].slice(0, 3) });
    // The smaller pages: their titles come from the same words as the pages
    const V = await part('more-page'), W = await part('more-words'), { default: Promo } = await part('promo-page'), { default: Legal } = await part('legal-page'), L = await part('legal-words');
    const add = (route, View, props, meta) => { draw(route, View, props); routes[route] = { ...meta, ...newLookPage }; };
    const ask = items => [{ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": items.map(({ q, a }) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } })) }];
    add('tools', V.ToolsView, {}, { ...W.TOOLS_META, schemas: ask(W.TOOLS_FAQ) });
    add('ai-products', V.ProductsView, {}, W.PRODUCTS_META);
    for (const p of W.PRODUCTS) add(`ai-products/${p.id}`, V.ProductView, { product: p }, { title: p.metaTitle, description: p.meta });
    add('growth-systems', V.GrowthView, {}, W.GROWTH_META);
    add('careers', V.CareersView, {}, W.JOBS_META);
    add('promo/ai-lead-handling', Promo, {}, W.PROMO_META);
    for (const l of [L.PRIVACY, L.TERMS]) add(l.path.slice(1), Legal, { page: l }, { title: l.metaTitle, description: l.meta });
    draw('404', V.MissingView, {});
    // The home page's file is also served for /admin, /app and other in-app addresses: there it is removed again before it is painted.
    const home = marketingPagesContent[''], open = '<div class="sn home">';
    if (!home.includes(open)) throw new Error(`Home page: outer ${open} not found`);
    marketingPagesContent[''] = home.replace(open, `${open}<script>if(location.pathname!=='/')document.currentScript.parentNode.style.display='none'</script>`)
      + `<script>if(location.pathname!=='/')document.getElementById('root').textContent=''</script>`;
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

// Render static HTML for marketing pages
const marketingPagesContent = {}; // filled by renderNewLook()

// Case studies come straight from data/caseStudies.ts so the static HTML can never drift from the app.
const caseStudiesSrc = fs.readFileSync(path.resolve(__dirname, '../data/caseStudies.ts'), 'utf8');
const { transformSync } = await import('esbuild');
const caseStudiesJs = transformSync(caseStudiesSrc, { loader: 'ts', format: 'esm' }).code;
const { caseStudies: caseStudiesList } = await import('data:text/javascript;base64,' + Buffer.from(caseStudiesJs).toString('base64'));
const caseStudiesPrerenderData = Object.fromEntries(caseStudiesList.map(cs => [cs.slug, cs]));
const caseStudyHeadline = (d) => d.isSample
  ? `Sample Playbook: ${d.mainMetric}-${d.metricLabel}`
  : `How We Scaled ${d.client}: ${d.mainMetric} ${d.metricLabel}`;
// Search title (<= 60 chars); the on-page headline stays as caseStudyHeadline
const caseStudySeoTitle = (d) => {
  const full = `${caseStudyHeadline(d)} | Social Ninja's`;
  if (full.length <= 60) return full;
  const h = caseStudyHeadline(d);
  if (h.length <= 60) return h;
  return d.isSample ? `Sample ${d.mainMetric}-${d.metricLabel}` : `Case Study: ${d.mainMetric} ${d.metricLabel}`;
};
const caseStudyDescription = (d) => d.isSample
  ? `Sample playbook (not a client result): how Social Ninja's would approach ${d.client.toLowerCase()}: the usual problems and the steps we'd take.`
  : `Case study: how Social Ninja's helped ${d.client.toLowerCase()} reach ${d.mainMetric} ${d.metricLabel.toLowerCase()}. Background, problems, what we did and the results.`;


// Generate static HTML for a given route
function prerenderRoute(route, metadata, contentBodyHtml) {
  const targetDir = path.join(DIST_PATH, route);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Trailing slash: Cloudflare Pages serves dir/index.html at /route/ and 308-redirects /route there.
  const url = route ? `https://socialninjas.in/${route}/` : 'https://socialninjas.in/';
  const canonicalHref = metadata.canonical || url;
  // Keep titles <= 60 chars (drop brand suffix if needed) and descriptions <= 160
  if (metadata.title && metadata.title.length > 60) {
    metadata = { ...metadata, title: metadata.title.replace(/\s*\|\s*Social Ninja's( Blog)?$/, '') };
  }
  if (metadata.description && metadata.description.length > 160) {
    metadata = { ...metadata, description: metadata.description.slice(0, 157).replace(/[\s,;:–—-]+\S*$/, '') + '…' };
  }
  
  let html = template;
  
  // Replace Title
  html = html.replace(
    /<title>[^<]*<\/title>/i,
    `<title>${metadata.title}</title>`
  );
  
  // Replace Description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${metadata.description}" />`
  );
  
  // Replace Open Graph metadata
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${metadata.title}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${metadata.description}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${url}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${canonicalHref}" />`
  );

  // Replace Twitter metadata
  html = html.replace(
    /<meta\s+property="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="twitter:title" content="${metadata.title}" />`
  );
  html = html.replace(
    /<meta\s+property="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="twitter:description" content="${metadata.description}" />`
  );

  // Inject JSON-LD structured schemas if provided
  if (metadata.schemas && Array.isArray(metadata.schemas)) {
    const schemasHtml = metadata.schemas
      .map(s => `<script type="application/ld+json">\n${JSON.stringify(s, null, 2)}\n</script>`)
      .join('\n');
    html = html.replace('</head>', `${schemasHtml}\n</head>`);
  }

  if (metadata.editHead) html = metadata.editHead(html);

  // CRITICAL: Replace the empty React root div with rich static HTML body for SEO crawlers and AdSense reviewers
  const wrappedHtml = contentBodyHtml;
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', () => `<div id="root">${wrappedHtml}</div>`);
  } else {
    html = html.replace(
      /<div id="root">[\s\S]*?<\/div>(?=\s*<script)/i,
      `<div id="root">${wrappedHtml}</div>`
    );
  }

  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

// Dynamic routes list helper for index loop
const newLookPage = {
  editHead: html => html.replace('</head>', '  <link rel="preload" href="/home-v2/instrument-sans.woff2" as="font" type="font/woff2" crossorigin />\n</head>')
};
const routes = {
  '': {
    title: "AI Performance Marketing Agency | Social Ninja's",
    description: "Social Ninja's makes your content, runs your ads and answers your leads, for clinics, med spas and growing businesses worldwide. Book a free call.",
      editHead: html => html
      // No Google AdSense on the home page: other companies' ads must not show there
      .replace(/\s*<!-- Google AdSense -->\s*<script async src="https:\/\/pagead2[^>]*><\/script>/, '')
      // Plain, provable wording in the home page's company schema (the other pages keep index.html's version)
      .replace(/"areaServed": \[[^\]]*\]/, '"areaServed": { "@type": "Place", "name": "Worldwide" }')
      .replace(/"knowsAbout": \[[^\]]*\]/, '"knowsAbout": ["Short-form video content", "Instagram, Facebook and Google ads", "AI replies to messages and comments", "Websites"]')
      .replace(/("@id": "https:\/\/socialninjas\.in\/#organization"[\s\S]*?"description": )"[^"]*"/, '$1"Marketing agency that makes videos, runs ads and sets up AI replies for clinics, med spas and growing businesses worldwide."')
      .replace('</head>', '  <link rel="preload" href="/home-v2/instrument-sans.woff2" as="font" type="font/woff2" crossorigin />\n</head>')
  },
  'services': {
    title: "Digital Marketing Services | AI, Ads, Content & SEO",
    description: "Videos and content, Instagram, Facebook and Google ads, AI replies, websites and SEO from Social Ninja's. Pick one, or let one team do it all.",
    ...newLookPage
  },
  'about': {
    title: "About Us | Social Ninja's Marketing Agency",
    description: "Social Ninja's is a marketing agency founded in Bangalore in 2022. We make videos, run ads and set up AI replies for businesses all over the world.",
    ...newLookPage
  },
  'case-studies': {
    title: "Results & Sample Plans | Social Ninja's",
    description: 'A real client result: 12 luxury cars sold in the first 3 months from Instagram, with the numbers before and after. Plus two sample plans.',
    ...newLookPage
  },
  'blog': {
    title: 'Blog | AI Marketing, Ads, Content & SEO',
    description: "Guides from Social Ninja's on Instagram, ads, AI replies, AI search and content for growing businesses.",
    ...newLookPage
  },
  'contact': {
    title: "Book a Free Call | Contact Social Ninja's",
    description: "Book a free 30-minute call with Social Ninja's, or send a message. We make videos, run ads and set up AI replies for businesses worldwide.",
    ...newLookPage,
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        "name": "Social Ninja's",
        "url": "https://socialninjas.in/",
        "hasMap": "https://www.google.com/maps/place/Social+Ninja's/@21.0680074,82.7525294,17z/data=!3m1!4b1!4m6!3m5!1s0x2027c91d5288325f:0xbad4c06d3856e671!8m2!3d21.0680074!4d82.7525294!16s%2Fg%2F11zyznkfn_",
        "email": "info@socialninjas.in",
        "telephone": "+918147757479",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Social Ninja's Agency",
          "addressLocality": "Bangalore",
          "addressRegion": "Karnataka",
          "addressCountry": "IN"
        },
        "priceRange": "₹₹",
        "sameAs": [
          "https://www.linkedin.com/company/social-ninja-s",
          "https://clutch.co/profile/social-ninjas-0"
        ]
      }
    ]
  },
  'samples': {
    title: "4 Reels for $200 from Your Phone Clips | Social Ninja's",
    description: 'Send short clips from your phone and get 4 finished Reels in 10 days, with scripts, words on screen and sound. $200 once, no contract.',
    ...newLookPage
  }
};

// ── Execute Prerendering ──
console.log('Starting static route pre-rendering for SPA...');
await renderNewLook();

const blogPosts = extractBlogPostsFull();
console.log(`Extracted ${blogPosts.length} blog posts to pre-render.`);

// 1. Render standard marketing pages
for (const [route, meta] of Object.entries(routes)) {
  try {
    if (!marketingPagesContent[route]) throw new Error('no page for it');
    prerenderRoute(route, meta, marketingPagesContent[route]);
    console.log(`✓ Pre-rendered: /${route}`);
  } catch (err) {
    console.error(`✗ Failed to pre-render: /${route}`, err.message);
  }
}

// 2. Render individual service pages with rich complete static body and schema markup
console.log('Pre-rendering service pages...');
for (const s of serviceWords) {
  const route = `services/${s.id}`;
  const service = { "@context": "https://schema.org", "@type": "Service", "name": s.name, "description": s.meta, "provider": { "@type": "Organization", "name": "Social Ninja's", "url": "https://socialninjas.in" } };
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": s.faq.map(([q, a]) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } })) };
  prerenderRoute(route, { title: s.metaTitle, description: s.meta, schemas: [service, faq], ...newLookPage }, marketingPagesContent[route]);
  console.log(`✓ Pre-rendered: /${route}`);
}

// 2.5. Render individual case study pages with rich complete static body and Article schema
console.log('Pre-rendering case study pages...');
for (const [slug, data] of Object.entries(caseStudiesPrerenderData)) {
  try {
    const route = `case-studies/${slug}`;

    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": caseStudyHeadline(data),
      "description": caseStudyDescription(data),
      "author": {
        "@type": "Organization",
        "name": "Social Ninja's",
        "url": "https://socialninjas.in"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Social Ninja's",
        "logo": {
          "@type": "ImageObject",
          "url": "https://socialninjas.in/logo.png"
        }
      },
      "datePublished": data.publishedAt || "2026-03-12",
      "dateModified": data.updatedAt || "2026-09-29",
      "mainEntityOfPage": `https://socialninjas.in/case-studies/${slug}`
    };

    prerenderRoute(route, {
      title: caseStudySeoTitle(data),
      description: caseStudyDescription(data),
      schemas: [articleSchema], ...newLookPage
    }, marketingPagesContent[route]);

    console.log(`✓ Pre-rendered: /${route} (Complete body & Article schema written)`);
  } catch (err) {
    console.error(`✗ Failed to pre-render case study page: /case-studies/${slug}`, err.message);
  }
}

// 3. Render static 404 page
try {
  prerenderRoute('404', {
    title: "404: Page Not Found | Social Ninja's",
    description: "The requested page does not exist.", ...newLookPage
  }, marketingPagesContent['404']);

  // Also copy directly to dist/404.html for Cloudflare Pages native 404 handling
  const dist404 = path.join(DIST_PATH, '404.html');
  const dist404Index = path.join(DIST_PATH, '404/index.html');
  if (fs.existsSync(dist404Index)) {
    fs.copyFileSync(dist404Index, dist404);
  }
  console.log(`✓ Pre-rendered: /404 and generated dist/404.html`);
} catch (err) {
  console.error(`✗ Failed to pre-render 404 page`, err.message);
}

// 4. Render individual blog post pages with rich, complete static body content for crawlers

blogPosts.forEach(post => {
  try {
    const route = `blog/${post.id}`;
    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": post.title,
      "author": {
        "@type": "Person",
        "name": post.author || "Social Ninja's Team"
      },
      "datePublished": post.publishedAt ? post.publishedAt.substring(0, 10) : '2026-06-15',
      "dateModified": post.publishedAt ? post.publishedAt.substring(0, 10) : '2026-06-15',
      "publisher": {
        "@type": "Organization",
        "name": "Social Ninja's",
        "logo": {
          "@type": "ImageObject",
          "url": "https://socialninjas.in/logo.png"
        }
      },
      "description": post.excerpt,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `https://socialninjas.in/blog/${post.id}`
      }
    };

    prerenderRoute(route, {
      title: post.seoTitle || `${post.title} | Social Ninja's Blog`,
      description: post.excerpt,
      canonical: post.canonical,
      schemas: [articleSchema], ...newLookPage
    }, marketingPagesContent[route]);
    console.log(`✓ Pre-rendered: /${route} (Complete body & Article schema written)`);
  } catch (err) {
    console.error(`✗ Failed to pre-render blog post: /blog/${post.id}`, err.message);
  }
});

// 5. Generate dynamic, clean sitemap.xml with verified URLs, accurate dates, and proper priorities
function generateSitemap(posts) {
  const publicSitemapPath = path.resolve(__dirname, '../public/sitemap.xml');
  const distSitemapPath = path.resolve(DIST_PATH, 'sitemap.xml');

  // Find latest blog post date for /blog
  let latestPostDate = '2026-06-28';
  posts.forEach(p => {
    if (p.publishedAt && p.publishedAt > latestPostDate) {
      latestPostDate = p.publishedAt;
    }
  });

  const staticEntries = [
    { loc: 'https://socialninjas.in/', lastmod: '2026-12-26', changefreq: 'weekly', priority: '1.0' },
    { loc: 'https://socialninjas.in/services', lastmod: '2026-12-26', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/paid-ads', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/content-production', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/email-whatsapp', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/social-media', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/ai-automation', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/web-seo', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/growth-consulting', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/geo-agency', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/instagram-seo', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/meta-ads-audit', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/services/ai-appointment-setter', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/samples', lastmod: '2026-12-15', changefreq: 'monthly', priority: '0.8' },
    { loc: 'https://socialninjas.in/tools', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    { loc: 'https://socialninjas.in/about', lastmod: '2026-09-26', changefreq: 'monthly', priority: '0.7' },
    { loc: 'https://socialninjas.in/ai-products', lastmod: '2026-09-26', changefreq: 'monthly', priority: '0.7' },
    { loc: 'https://socialninjas.in/ai-products/fit-ninja', lastmod: '2026-09-26', changefreq: 'monthly', priority: '0.8' },
    { loc: 'https://socialninjas.in/ai-products/ai-sales-agent', lastmod: '2026-09-26', changefreq: 'monthly', priority: '0.7' },
    { loc: 'https://socialninjas.in/ai-products/ad-copy-generator', lastmod: '2026-09-26', changefreq: 'monthly', priority: '0.7' },
    { loc: 'https://socialninjas.in/ai-products/reporting-assistant', lastmod: '2026-09-26', changefreq: 'monthly', priority: '0.7' },
    { loc: 'https://socialninjas.in/promo/ai-lead-handling', lastmod: '2026-09-26', changefreq: 'monthly', priority: '0.7' },
    { loc: 'https://socialninjas.in/growth-systems', lastmod: '2026-07-27', changefreq: 'monthly', priority: '0.7' },
    { loc: 'https://socialninjas.in/case-studies', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
    ...caseStudiesList.map(cs => ({ loc: `https://socialninjas.in/case-studies/${cs.slug}`, lastmod: cs.updatedAt || '2026-12-11', changefreq: 'monthly', priority: cs.isSample ? '0.5' : '0.7' })),
    { loc: 'https://socialninjas.in/contact', lastmod: '2026-09-26', changefreq: 'monthly', priority: '0.7' },
    { loc: 'https://socialninjas.in/careers', lastmod: '2026-09-17', changefreq: 'monthly', priority: '0.6' },
    { loc: 'https://socialninjas.in/blog', lastmod: latestPostDate, changefreq: 'weekly', priority: '0.8' },
  ];

  // Blog posts sorted descending by publishedAt
  const sortedPosts = [...posts].filter(p => !p.canonical).sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  const blogEntries = sortedPosts.map(p => ({
    loc: `https://socialninjas.in/blog/${p.id}`,
    lastmod: p.publishedAt || '2026-06-28',
    changefreq: 'monthly',
    priority: '0.6'
  }));

  const legalEntries = [
    { loc: 'https://socialninjas.in/privacy', lastmod: '2026-09-26', changefreq: 'yearly', priority: '0.4' },
    { loc: 'https://socialninjas.in/terms', lastmod: '2026-09-26', changefreq: 'yearly', priority: '0.4' },
  ];

  const allEntries = [...staticEntries, ...blogEntries, ...legalEntries];

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n';
  xml += '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"\n';
  xml += '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9\n';
  xml += '        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n\n';

  allEntries.forEach(entry => {
    const loc = entry.loc.endsWith('/') ? entry.loc : `${entry.loc}/`;
    xml += `  <url><loc>${loc}</loc><lastmod>${entry.lastmod}</lastmod><changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>\n`;
  });

  xml += '\n</urlset>\n';

  fs.writeFileSync(publicSitemapPath, xml, 'utf8');
  fs.writeFileSync(distSitemapPath, xml, 'utf8');
  console.log(`✓ Generated sitemap.xml with ${allEntries.length} verified URLs (${posts.length} blog posts).`);
}

generateSitemap(blogPosts);

console.log('SPA SEO static pre-rendering completed successfully with complete body tags and service pages!');
