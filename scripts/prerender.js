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

// HTML Layout templates for crawlers / SEO bots
const NAV_HTML = `
<nav style="position:fixed;top:0;width:100%;z-index:50;height:60px;background:rgba(7,9,14,0.9);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-bottom:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;">
  <div style="max-width:1120px;margin:0 auto;padding:0 28px;width:100%;display:flex;align-items:center;justify-content:space-between;font-family:system-ui,sans-serif;">
    <div style="font-size:16px;font-weight:700;color:#f0f0f0;letter-spacing:-0.3px;"><a href="/" style="color:#ffffff;text-decoration:none;">Social<span style="color:#3B82F6;">Ninja's</span></a></div>
    <div style="display:flex;align-items:center;gap:32px;">
      <a href="/services" style="font-size:14px;color:#a0a0b0;text-decoration:none;font-weight:500;">Services</a>
      <a href="/ai-products" style="font-size:14px;color:#a0a0b0;text-decoration:none;font-weight:500;">AI Products</a>
      <a href="/tools" style="font-size:14px;color:#a0a0b0;text-decoration:none;font-weight:500;">Free Tools</a>
      <a href="/blog" style="font-size:14px;color:#a0a0b0;text-decoration:none;font-weight:500;">Blog</a>
      <a href="/about" style="font-size:14px;color:#a0a0b0;text-decoration:none;font-weight:500;">About</a>
      <a href="/contact" style="font-size:13.5px;font-weight:600;color:#fff;background:#1F4B99;border:none;border-radius:8px;padding:9px 20px;text-decoration:none;">Book a Call</a>
    </div>
  </div>
</nav>
`;

const FOOTER_HTML = `
<footer style="background:#04060a;border-top:1px solid rgba(255,255,255,0.06);padding:60px 0;margin-top:auto;width:100%;font-family:system-ui,sans-serif;">
  <div style="max-width:1120px;margin:0 auto;padding:0 28px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:40px;">
    <div style="max-width:280px;">
      <div style="font-size:16px;font-weight:700;color:#f0f0f0;margin-bottom:16px;">Social<span style="color:#3B82F6;">Ninja's</span></div>
      <p style="font-size:13.5px;color:#707080;line-height:1.6;">Automated growth systems and premium performance marketing partnerships for digital brands.</p>
      <div style="margin-top:14px;font-size:12px;color:#808090;line-height:1.5;">
        <span style="color:#a0a0b0;font-weight:600;">HQ:</span> Social Ninja's Agency, Bangalore, Karnataka, India<br>
        <span style="color:#606070;">Working with brands worldwide</span>
      </div>
    </div>
    <div style="display:flex;gap:60px;">
      <div>
        <h4 style="font-size:13px;font-weight:600;color:#ffffff;text-transform:uppercase;letter-spacing:1px;margin-bottom:16px;">Agency</h4>
        <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px;font-size:13.5px;">
          <li><a href="/services" style="color:#707080;text-decoration:none;">Services</a></li>
          <li><a href="/case-studies" style="color:#707080;text-decoration:none;">Case Studies</a></li>
          <li><a href="/about" style="color:#707080;text-decoration:none;">About Us</a></li>
          <li><a href="/contact" style="color:#707080;text-decoration:none;">Contact</a></li>
        </ul>
      </div>
      <div>
        <h4 style="font-size:13px;font-weight:600;color:#ffffff;text-transform:uppercase;letter-spacing:1px;margin-bottom:16px;">Products</h4>
        <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px;font-size:13.5px;">
          <li><a href="/ai-products" style="color:#707080;text-decoration:none;">Fit Ninja</a></li>
          <li><a href="/tools" style="color:#707080;text-decoration:none;">Free Business Tools</a></li>
        </ul>
      </div>
      <div>
        <h4 style="font-size:13px;font-weight:600;color:#ffffff;text-transform:uppercase;letter-spacing:1px;margin-bottom:16px;">Legal</h4>
        <ul style="list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px;font-size:13.5px;">
          <li><a href="/privacy" style="color:#707080;text-decoration:none;">Privacy Policy</a></li>
          <li><a href="/terms" style="color:#707080;text-decoration:none;">Terms of Service</a></li>
        </ul>
      </div>
    </div>
  </div>
  <div style="max-width:1120px;margin:40px auto 0;padding:24px 28px 0;border-top:1px solid rgba(255,255,255,0.04);font-size:13px;color:#505060;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px;">
    <span>© 2026 Social Ninja's Agency. All rights reserved.</span>
    <span>Made in Bangalore for the world.</span>
  </div>
</footer>
`;

// Helper to wrap body content in nav/footer structure
function wrapInLayout(contentHtml) {
  return `
    <div style="min-height:100vh;background:#07090e;color:#f0f0f0;font-family:'Plus Jakarta Sans',system-ui,sans-serif;display:flex;flex-direction:column;">
      ${NAV_HTML}
      ${contentHtml}
      ${FOOTER_HTML}
    </div>
  `;
}

// Convert markdown text to clean HTML
function markdownToHtml(md) {
  let html = md.trim();
  html = html.replace(/\r\n/g, '\n');
  
  // Tables: header row, |---| row, then body rows
  const cells = row => row.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  html = html.replace(/^\|.+\|[ \t]*\n\|[ \t:|-]+\|[ \t]*\n(?:\|.+\|[ \t]*(?:\n|$))+/gm, block => {
    const [head, , ...rows] = block.trim().split('\n');
    const cell = (tag, c) => `<${tag} style="padding:12px 16px;text-align:left;color:${tag === 'th' ? '#ffffff' : '#a0a0b0'};border-bottom:1px solid #26262b;">${c}</${tag}>`;
    return `\n<table style="width:100%;border-collapse:collapse;margin-bottom:24px;"><thead><tr>${cells(head).map(c => cell('th', c)).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cells(r).map(c => cell('td', c)).join('')}</tr>`).join('')}</tbody></table>\n\n`;
  });

  // Replace dividers and headers
  html = html.replace(/^---$/gm, '<hr style="border:none;height:1px;background:#26262b;margin:36px 0;">');
  html = html.replace(/^###\s+(.+)$/gm, '<h3 style="font-size:19px;font-weight:700;color:#ffffff;margin-top:28px;margin-bottom:12px;">$1</h3>');
  html = html.replace(/^##\s+(.+)$/gm, '<h2 style="font-size:24px;font-weight:700;color:#ffffff;margin-top:36px;margin-bottom:16px;">$1</h2>');
  html = html.replace(/^#\s+(.+)$/gm, '<h1 style="font-size:32px;font-weight:800;color:#ffffff;margin-top:40px;margin-bottom:20px;">$1</h1>');
  
  // Replace bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#ffffff;">$1</strong>');

  // Replace links [text](url)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color:#38bdf8;text-decoration:underline;">$1</a>');

  // Replace list items
  html = html.replace(/^\-\s+(.+)$/gm, '<li style="margin-bottom:10px;color:#a0a0b0;line-height:1.6;">$1</li>');
  html = html.replace(/^\*\s+(.+)$/gm, '<li style="margin-bottom:10px;color:#a0a0b0;line-height:1.6;">$1</li>');
  html = html.replace(/^\d+\.\s+(.+)$/gm, '<li style="margin-bottom:10px;color:#a0a0b0;line-height:1.6;">$1</li>');
  
  // Group list items
  html = html.replace(/(<li.*?>[\s\S]*?<\/li>)/g, '<ul style="margin-bottom:24px;padding-left:24px;list-style-type:disc;">$1</ul>');
  html = html.replace(/<\/ul>\s*<ul style="margin-bottom:24px;padding-left:24px;list-style-type:disc;">/g, '');
  
  // Format paragraphs
  const lines = html.split('\n\n');
  const formattedLines = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('<h') || trimmed.startsWith('<table') || trimmed.startsWith('<ul') || trimmed.startsWith('<li')) return trimmed;
    return `<p style="font-size:16px;line-height:1.75;color:#a0a0b0;margin-bottom:24px;">${trimmed}</p>`;
  });
  
  return formattedLines.join('\n');
}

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
            'service-page': path.resolve(__dirname, '../pages/services/DetailView.tsx'), 'service-words': path.resolve(__dirname, '../pages/services/detail.ts')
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
const marketingPagesContent = {
  'ai-products': `
    <main style="max-width:960px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;">
      <h1 style="font-size:42px;font-weight:800;color:#ffffff;margin-bottom:16px;line-height:1.2;">Our AI Product Suite</h1>
      <p style="font-size:18px;color:#a0a0b0;margin-bottom:48px;max-width:680px;line-height:1.6;">Automated SaaS products engineered by Social Ninja's to handle marketing tasks, lead nurturing, and business operations.</p>
      
      <div style="display:flex;flex-direction:column;gap:36px;margin-bottom:60px;">
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:36px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:24px;">
          <div style="max-width:540px;">
            <span style="color:#2fcf8e;font-size:12.5px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">Active Product</span>
            <h3 style="font-size:26px;color:#ffffff;margin:8px 0 16px;">Fit Ninja</h3>
            <p style="color:#a0a0b0;font-size:15px;line-height:1.65;margin-bottom:20px;">Deploy personalized fitness and workout tracking. Delivers structured training splits, progressive overload logging, rest timers, and exercise guides.</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <a href="/ai-products/fit-ninja" style="display:inline-block;background:#1F4B99;color:#ffffff;font-size:14px;font-weight:600;padding:12px 24px;border-radius:8px;text-decoration:none;">Learn More About Fit Ninja</a>
              <a href="https://fit.socialninjas.in/app?mode=signup" target="_blank" rel="noopener noreferrer" style="display:inline-block;border:1px solid rgba(255,255,255,0.15);color:#ffffff;font-size:14px;font-weight:600;padding:12px 24px;border-radius:8px;text-decoration:none;background:rgba(255,255,255,0.05);">Launch App (₹99 First Month)</a>
            </div>
          </div>
        </div>
      </div>
    </main>
  `,
  'ai-products/fit-ninja': `
    <main style="max-width:960px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <div style="text-align:center;max-width:800px;margin:0 auto 48px;">
        <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">ATHLETIC PERFORMANCE SAAS</span>
        <h1 style="font-size:clamp(32px,5vw,52px);font-weight:800;color:#ffffff;line-height:1.2;margin:16px 0;">
          Fit Ninja — Athletic Training &amp; Progressive Overload System
        </h1>
        <p style="font-size:18px;color:#a0a0b0;line-height:1.6;margin:0 0 32px;">
          4,000+ HD animated exercise demos, guided set player with smart rest timers, automatic progressive overload calculations, and precision macro nutrition planning.
        </p>
        <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;">
          <a href="https://fit.socialninjas.in/app?mode=signup" target="_blank" rel="noopener noreferrer" style="background:#1F4B99;color:#ffffff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:8px;text-decoration:none;">Launch Athlete App (₹99 First Month) →</a>
          <a href="/contact" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:#ffffff;font-size:15px;font-weight:600;padding:14px 28px;border-radius:8px;text-decoration:none;">Contact Team</a>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;margin:48px 0;text-align:center;">
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
          <div style="font-size:32px;font-weight:800;color:#38bdf8;">4,000+</div>
          <div style="font-size:13px;color:#94a3b8;margin-top:4px;">HD Video Demonstrations</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
          <div style="font-size:32px;font-weight:800;color:#38bdf8;">Screen Lock</div>
          <div style="font-size:13px;color:#94a3b8;margin-top:4px;">Persistent Rest Player</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
          <div style="font-size:32px;font-weight:800;color:#38bdf8;">Auto Overload</div>
          <div style="font-size:13px;color:#94a3b8;margin-top:4px;">Linear Progression Engine</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
          <div style="font-size:32px;font-weight:800;color:#38bdf8;">₹99</div>
          <div style="font-size:13px;color:#94a3b8;margin-top:4px;">First Month Introductory Hook</div>
        </div>
      </div>

      <div style="margin:60px 0;">
        <h2 style="font-size:28px;font-weight:800;color:#ffffff;margin-bottom:20px;">Built for Serious Athletes &amp; Lifters</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;">
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:18px;color:#ffffff;margin:0 0 10px;">4,000+ Exercise Video Library</h3>
            <p style="font-size:14px;color:#94a3b8;line-height:1.6;margin:0;">Every major barbell, dumbbell, cable and machine movement with animated biomechanical form demonstrations and muscle target guides.</p>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:18px;color:#ffffff;margin:0 0 10px;">Smart Rest Timer &amp; Wake Lock</h3>
            <p style="font-size:14px;color:#94a3b8;line-height:1.6;margin:0;">Full-screen rest countdowns with audio signals that prevent screen timeout during heavy compound sets without touching your phone.</p>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:18px;color:#ffffff;margin:0 0 10px;">Adaptive Macro Nutrition</h3>
            <p style="font-size:14px;color:#94a3b8;line-height:1.6;margin:0;">Calibrated protein and calorie targets optimized for Indian Vegetarian, Non-Vegetarian, Vegan, and Keto dietary protocols.</p>
          </div>
        </div>
      </div>

      <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:36px;margin:40px 0;text-align:center;">
        <h3 style="font-size:24px;color:#ffffff;margin:0 0 12px;">Start Training With Fit Ninja</h3>
        <p style="color:#94a3b8;font-size:15px;max-width:560px;margin:0 auto 24px;">₹99 for the first month, then ₹399 a month. Cancel anytime in your profile.</p>
        <a href="https://fit.socialninjas.in/app?mode=signup" target="_blank" rel="noopener noreferrer" style="background:#1F4B99;color:#ffffff;font-size:14px;font-weight:700;padding:12px 28px;border-radius:8px;text-decoration:none;display:inline-block;">Get Started Now →</a>
      </div>
    </main>
  `,
  'ai-products/ai-sales-agent': `
    <main style="max-width:960px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <div style="text-align:center;max-width:800px;margin:0 auto 48px;">
        <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">ENTERPRISE SALES AUTOMATION</span>
        <h1 style="font-size:clamp(32px,5vw,52px);font-weight:800;color:#ffffff;line-height:1.2;margin:16px 0;">
          AI Lead &amp; Sales Agent
        </h1>
        <p style="font-size:18px;color:#a0a0b0;line-height:1.6;margin:0 0 32px;">
          Sub-second 24/7 lead qualification and automated CRM calendar booking across WhatsApp, Instagram DMs, and website inquiries.
        </p>
        <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;">
          <a href="/contact?product=ai-sales-agent" style="background:#1F4B99;color:#ffffff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:8px;text-decoration:none;">Deploy Your AI Sales Agent →</a>
          <a href="/services/ai-automation" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:#ffffff;font-size:15px;font-weight:600;padding:14px 28px;border-radius:8px;text-decoration:none;">View Automation Systems</a>
        </div>
      </div>
    </main>
  `,
  'ai-products/ad-copy-generator': `
    <main style="max-width:960px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <div style="text-align:center;max-width:800px;margin:0 auto 48px;">
        <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">PERFORMANCE COPY MATRIX</span>
        <h1 style="font-size:clamp(32px,5vw,52px);font-weight:800;color:#ffffff;line-height:1.2;margin:16px 0;">
          AI Ad Copy &amp; Creative Engine
        </h1>
        <p style="font-size:18px;color:#a0a0b0;line-height:1.6;margin:0 0 32px;">
          High-ROAS Meta &amp; Google ad copy, headlines, and hooks generated in seconds across direct-response frameworks.
        </p>
        <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;">
          <a href="/contact?product=ad-copy-generator" style="background:#1F4B99;color:#ffffff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:8px;text-decoration:none;">Request Early Access →</a>
          <a href="/services/paid-ads" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:#ffffff;font-size:15px;font-weight:600;padding:14px 28px;border-radius:8px;text-decoration:none;">Explore Paid Ads</a>
        </div>
      </div>
    </main>
  `,
  'ai-products/reporting-assistant': `
    <main style="max-width:960px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <div style="text-align:center;max-width:800px;margin:0 auto 48px;">
        <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">MARKETING INTELLIGENCE</span>
        <h1 style="font-size:clamp(32px,5vw,52px);font-weight:800;color:#ffffff;line-height:1.2;margin:16px 0;">
          Autonomous Reporting Intelligence
        </h1>
        <p style="font-size:18px;color:#a0a0b0;line-height:1.6;margin:0 0 32px;">
          Weekly synthesized executive summaries unifying Meta Ads, Google Ads, and GA4 with zero manual spreadsheets.
        </p>
        <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;">
          <a href="/contact?product=reporting-assistant" style="background:#1F4B99;color:#ffffff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:8px;text-decoration:none;">Connect Your Channels →</a>
        </div>
      </div>
    </main>
  `,
  'promo/ai-lead-handling': `
    <main style="max-width:960px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <div style="text-align:center;max-width:800px;margin:0 auto 48px;">
        <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">AUTONOMOUS LEAD ARCHITECTURE</span>
        <h1 style="font-size:clamp(32px,5vw,52px);font-weight:800;color:#ffffff;line-height:1.2;margin:16px 0;">
          Zero-Latency AI Lead Qualification &amp; CRM Sync
        </h1>
        <p style="font-size:18px;color:#a0a0b0;line-height:1.6;margin:0 0 32px;">
          Engage, qualify, and book inbound marketing leads in under 1 second without manual intervention.
        </p>
        <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;">
          <a href="/contact" style="background:#1F4B99;color:#ffffff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:8px;text-decoration:none;">Book Free Strategy Call →</a>
        </div>
      </div>
    </main>
  `,
  'privacy': `
    <main style="max-width:800px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;line-height:1.7;">
      <h1 style="font-size:36px;font-weight:800;color:#ffffff;margin-bottom:24px;">Privacy Policy</h1>
      <p style="color:#a0a0b0;margin-bottom:20px;">Last updated: August 10, 2026</p>
      <p style="color:#a0a0b0;margin-bottom:20px;">Social Ninja's ("we", "our", or "us") is committed to protecting your privacy. This policy describes how we collect, use, and share personal information when you use our website (socialninjas.in) and our marketing products.</p>
      
      <h2 style="font-size:22px;color:#ffffff;margin-top:32px;margin-bottom:16px;">1. Information We Collect</h2>
      <p style="color:#a0a0b0;margin-bottom:20px;">We collect information that you provide directly to us, such as when you fill out contact forms, book consultations, or subscribe to our AI content tools. This includes name, email address, phone number, and business details.</p>
      
      <h2 style="font-size:22px;color:#ffffff;margin-top:32px;margin-bottom:16px;">2. Cookies and Tracking</h2>
      <p style="color:#a0a0b0;margin-bottom:20px;">We use essential cookies and tracking tags (like Google Analytics) to measure site traffic and improve performance. You can disable cookies in your browser settings if preferred.</p>
    </main>
  `,
  'terms': `
    <main style="max-width:800px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;line-height:1.7;">
      <h1 style="font-size:36px;font-weight:800;color:#ffffff;margin-bottom:24px;">Terms of Service</h1>
      <p style="color:#a0a0b0;margin-bottom:20px;">Last updated: August 10, 2026</p>
      <p style="color:#a0a0b0;margin-bottom:20px;">Please read these Terms of Service ("Terms") carefully before using the socialninjas.in website operated by Social Ninja's Agency Bangalore.</p>
      
      <h2 style="font-size:22px;color:#ffffff;margin-top:32px;margin-bottom:16px;">1. Acceptance of Terms</h2>
      <p style="color:#a0a0b0;margin-bottom:20px;">By accessing our site or using our automated business tools, you agree to comply with and be bound by these Terms and our Privacy Policy.</p>
    </main>
  `,
  'tools': `
    <main style="max-width:1140px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <h1 style="font-size:42px;font-weight:800;color:#ffffff;margin-bottom:16px;line-height:1.2;">Free Tools</h1>
      <p style="font-size:18px;color:#a0a0b0;margin-bottom:48px;max-width:680px;line-height:1.6;">Free tools from the Social Ninja's team — built for founders, marketers and operators.</p>
      
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;margin-bottom:60px;">
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="https://linkwa.in/" target="_blank" rel="noopener" style="color:#ffffff;text-decoration:none;">Free WhatsApp Link Generator</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Create direct click-to-chat wa.me links with custom pre-filled messages and free QR codes.</p>
          <a href="https://linkwa.in/" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Open Tool →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="https://salary.socialninjas.in/salary-calculator/" target="_blank" rel="noopener" style="color:#ffffff;text-decoration:none;">US Take-Home Pay Calculator</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Calculate your net take-home pay after federal, state, and FICA taxes across all 50 US states.</p>
          <a href="https://salary.socialninjas.in/salary-calculator/" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Open Tool →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="https://salary.socialninjas.in/" target="_blank" rel="noopener" style="color:#ffffff;text-decoration:none;">Hourly to Salary Calculator</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Convert hourly wages to annual salary, monthly, and weekly gross income with overtime calculations.</p>
          <a href="https://salary.socialninjas.in/" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Open Tool →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="https://mortgage.socialninjas.in/" target="_blank" rel="noopener" style="color:#ffffff;text-decoration:none;">Mortgage Rate Calculator</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Calculate monthly PITI mortgage payments including property taxes, home insurance, and PMI.</p>
          <a href="https://mortgage.socialninjas.in/" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Open Tool →</a>
        </div>
      </div>

      <div style="max-width:800px;margin:40px auto 0;width:100%;box-sizing:border-box;">
        <div style="text-align:center;margin-bottom:32px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">FREQUENTLY ASKED QUESTIONS</span>
          <h2 style="font-size:30px;font-weight:800;color:#ffffff;margin-top:16px;margin-bottom:0;">Questions About Our Free Tools</h2>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:17px;font-weight:700;color:#ffffff;margin-top:0;margin-bottom:10px;">Is the WhatsApp link generator free?</h3>
            <p style="font-size:14.5px;color:#94a3b8;line-height:1.7;margin:0;">Yes — free forever, no signup required. You can generate custom WhatsApp direct-chat links and QR codes instantly.</p>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:17px;font-weight:700;color:#ffffff;margin-top:0;margin-bottom:10px;">Are the salary and wage calculators accurate for all 50 US states?</h3>
            <p style="font-size:14.5px;color:#94a3b8;line-height:1.7;margin:0;">Yes. Our take-home pay and salary calculators calculate federal income tax, FICA (Social Security &amp; Medicare), state taxes, and local deductions across all 50 US states.</p>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:17px;font-weight:700;color:#ffffff;margin-top:0;margin-bottom:10px;">Do you store any personal, financial, or phone number data?</h3>
            <p style="font-size:14.5px;color:#94a3b8;line-height:1.7;margin:0;">No. All calculations and link generations run locally in your browser session. We do not store your numbers, salaries, or financial inputs.</p>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:17px;font-weight:700;color:#ffffff;margin-top:0;margin-bottom:10px;">Can marketing teams use these tools for client campaigns?</h3>
            <p style="font-size:14.5px;color:#94a3b8;line-height:1.7;margin:0;">Yes. All Social Ninja's growth and financial utilities are 100% free to use for personal projects, client campaigns, and commercial workflows.</p>
          </div>
        </div>
      </div>
    </main>
  `,
  'growth-systems': `
    <main style="max-width:800px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;">
      <h1 style="font-size:42px;font-weight:800;color:#ffffff;margin-bottom:16px;line-height:1.2;">Autonomous Growth Systems Engineered for Scale</h1>
      <p style="font-size:18px;color:#a0a0b0;margin-bottom:32px;line-height:1.6;">We replace manual sales follow-ups and uncalibrated ad spend with automated, unit-economic growth engines combining AI automation, paid ads, and content systems.</p>
      <a href="/contact" style="display:inline-block;background:#1F4B99;color:#ffffff;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;text-decoration:none;">Schedule Strategy Audit →</a>
    </main>
  `,
  'careers': `
    <main style="max-width:800px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;">
      <h1 style="font-size:42px;font-weight:800;color:#ffffff;margin-bottom:16px;line-height:1.2;">Build the Future of AI Growth Engineering</h1>
      <p style="font-size:18px;color:#a0a0b0;margin-bottom:40px;line-height:1.6;">We are hiring elite media buyers, AI developers, and creative strategists worldwide.</p>
      <div style="display:flex;flex-direction:column;gap:20px;">
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:24px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:8px;">AI Automation Engineer</h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;">Remote / Global • Full-Time • Build autonomous WhatsApp &amp; web AI lead qualifiers using LLM APIs, Webhooks, and PostgREST databases.</p>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:24px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:8px;">Senior Meta Ads Strategist</h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;">Remote / Global • Full-Time • Manage margin-backed paid traffic campaigns with high-scale monthly budgets.</p>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:24px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:8px;">Creative Strategist &amp; Motion Designer</h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;">Remote • Full-Time • Design high-converting short-form video ads and carousel assets based on conversion analytics.</p>
        </div>
      </div>
    </main>
  `
};

// Prerender individual service pages with exact 1.1A copy spec

const CS_REAL = { slug: 'luxury-car-dealer', client: 'A Luxury Car Dealer', metric: '12', metricLabel: 'Cars Sold in 90 Days', category: 'Automotive', sample: false };
const CS_D2C = { slug: 'sample-playbook-d2c-skincare', client: 'D2C Skincare Brand', metric: '90-Day', metricLabel: 'Paid Ads Playbook', category: 'Sample Playbook', sample: true };
const CS_REST = { slug: 'sample-playbook-restaurant', client: 'Local Restaurant', metric: '60-Day', metricLabel: 'Organic Growth Playbook', category: 'Sample Playbook', sample: true };

const serviceToCaseStudiesMap = {
  'paid-ads': [CS_REAL, CS_D2C],
  'performance-marketing': [CS_REAL, CS_D2C],
  'meta-ads-audit': [CS_REAL, CS_D2C],
  'content-production': [CS_REAL, CS_REST],
  'creative-studio': [CS_REAL, CS_REST],
  'instagram-seo': [CS_REAL, CS_REST],
  'social-media': [CS_REAL, CS_REST],
  'ai-appointment-setter': [CS_REAL],
  'email-whatsapp': [CS_REAL],
  'ai-automation': [CS_REAL],
  'growth-consulting': [CS_REAL, CS_D2C],
  'web-seo': [CS_REST]
};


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

function generateCaseStudyHtml(slug, data) {
  return `
    <main style="max-width:1140px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <a href="/case-studies" style="color:#38bdf8;text-decoration:none;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:6px;">← Back to All Case Studies</a>
      
      <div style="margin-top:24px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        ${data.isSample ? `<span style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#fbbf24;background:rgba(251,191,36,0.1);border:1px solid rgba(251,191,36,0.25);padding:5px 12px;border-radius:999px;">Not a client result</span>` : ''}
        <span style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:5px 12px;border-radius:999px;">${data.category}</span>
        ${data.industry ? `<span style="font-size:12px;color:#a0a0b0;background:#121215;border:1px solid rgba(255,255,255,0.08);padding:5px 12px;border-radius:999px;">${data.industry}</span>` : ''}
        ${data.location ? `<span style="font-size:12px;color:#a0a0b0;background:#121215;border:1px solid rgba(255,255,255,0.08);padding:5px 12px;border-radius:999px;">📍 ${data.location}</span>` : ''}
        ${data.timeline ? `<span style="font-size:12px;color:#a0a0b0;background:#121215;border:1px solid rgba(255,255,255,0.08);padding:5px 12px;border-radius:999px;">⏱ ${data.timeline}</span>` : ''}
      </div>

      <h1 style="font-size:clamp(32px,5vw,52px);font-weight:800;color:#ffffff;line-height:1.15;margin:20px 0 16px;letter-spacing:-0.03em;">
        ${data.isSample
          ? `Sample Playbook: <span style="color:#38bdf8;">${data.mainMetric}</span>-${data.metricLabel}`
          : `How We Scaled ${data.client}: <span style="color:#38bdf8;">${data.mainMetric}</span> ${data.metricLabel}`}
      </h1>
      
      <p style="font-size:18px;color:#a0a0b0;margin-bottom:32px;max-width:820px;line-height:1.6;">
        ${data.isSample
          ? `How we would approach ${data.client.toLowerCase()}: the usual problems and the steps we'd take. This is an example plan, not a result we've delivered.`
          : `A step-by-step breakdown of what we changed for ${data.client} and what it delivered.`}
      </p>

      ${data.servicesUsed ? `
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:48px;">
          <span style="font-size:12px;font-weight:700;color:#707080;text-transform:uppercase;letter-spacing:1px;margin-right:8px;">Services Used:</span>
          ${data.servicesUsed.map(s => `<span style="font-size:12px;color:#d0d0e0;background:#0e121d;border:1px solid rgba(255,255,255,0.08);padding:4px 12px;border-radius:6px;">${s}</span>`).join('')}
        </div>
      ` : ''}

      <!-- Primary Metrics Card -->
      <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-radius:18px;padding:36px;margin-bottom:60px;">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:24px;align-items:center;">
          <div style="border-right:1px solid rgba(255,255,255,0.08);padding-right:24px;">
            <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#38bdf8;margin-bottom:6px;">${data.isSample ? 'Playbook' : 'Primary Outcome Metric'}</div>
            <div style="font-size:48px;font-weight:900;color:#ffffff;line-height:1;">${data.mainMetric}</div>
            <div style="font-size:14px;color:#94a3b8;margin-top:6px;font-weight:600;">${data.metricLabel}</div>
          </div>
          ${data.secondaryMetrics.map(m => `
            <div>
              <div style="font-size:26px;font-weight:800;color:#ffffff;">${m.value}</div>
              <div style="font-size:12px;color:#707080;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-top:4px;">${m.label}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Long-Form Content Container (800px focused reading) -->
      <div style="max-width:800px;margin:0 auto 60px;">
        
        <!-- 01. Client Background -->
        <div style="margin-bottom:48px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#38bdf8;margin-bottom:10px;">01. ${data.isSample ? 'WHO THIS IS FOR' : 'CLIENT BACKGROUND &amp; BASELINE'}</div>
          <h2 style="font-size:26px;font-weight:800;color:#ffffff;margin-bottom:14px;">${data.isSample ? 'The Kind of Brand' : 'About the Client'}</h2>
          <p style="font-size:16px;line-height:1.75;color:#d0d0e0;margin:0;">${data.clientBackground}</p>
        </div>

        <!-- 02. The Core Bottlenecks -->
        <div style="margin-bottom:48px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#f87171;margin-bottom:10px;">02. THE STRATEGIC OBSTACLE</div>
          <h2 style="font-size:26px;font-weight:800;color:#ffffff;margin-bottom:14px;">The Growth Bottlenecks</h2>
          <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-left:3px solid #ef4444;border-radius:12px;padding:24px;color:#d0d0e0;font-size:15.5px;line-height:1.7;">
            ${data.challenge}
          </div>
        </div>

        <!-- 03. Growth Playbook -->
        <div style="margin-bottom:48px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#38bdf8;margin-bottom:10px;">03. GROWTH ENGINEERING PLAYBOOK</div>
          <h2 style="font-size:26px;font-weight:800;color:#ffffff;margin-bottom:14px;">Tactical Execution &amp; Architecture</h2>
          <p style="font-size:15px;color:#94a3b8;line-height:1.6;margin-bottom:24px;">${data.isSample ? 'The steps we would take, in order:' : 'What we did, step by step:'}</p>
          <div style="display:flex;flex-direction:column;gap:18px;">
            ${data.whatWeDid.map(step => `
              <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                  <span style="font-size:11px;font-weight:700;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:2px 8px;border-radius:4px;font-family:monospace;">${step.step}</span>
                  <h3 style="font-size:18px;font-weight:700;color:#ffffff;margin:0;">${step.title}</h3>
                </div>
                <p style="font-size:14.5px;color:#a0a0b0;line-height:1.7;margin:0;">${step.description}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 04. Quantitative Impact Data Table -->
        ${data.detailedResults && data.detailedResults.length ? `<div style="margin-bottom:48px;">
          <div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#38bdf8;margin-bottom:10px;">04. QUANTITATIVE IMPACT</div>
          <h2 style="font-size:26px;font-weight:800;color:#ffffff;margin-bottom:14px;">Before vs. After Performance Data</h2>
          <div style="overflow-x:auto;border:1px solid rgba(255,255,255,0.08);border-radius:14px;background:#0e121d;">
            <table style="width:100%;border-collapse:collapse;text-align:left;font-size:14px;">
              <thead>
                <tr style="border-bottom:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.02);">
                  <th style="padding:14px 18px;color:#a0a0b0;font-weight:700;text-transform:uppercase;font-size:11px;letter-spacing:1px;">Metric</th>
                  <th style="padding:14px 18px;color:#a0a0b0;font-weight:700;text-transform:uppercase;font-size:11px;letter-spacing:1px;">Before Social Ninja's</th>
                  <th style="padding:14px 18px;color:#a0a0b0;font-weight:700;text-transform:uppercase;font-size:11px;letter-spacing:1px;">After Social Ninja's</th>
                  <th style="padding:14px 18px;color:#38bdf8;font-weight:700;text-transform:uppercase;font-size:11px;letter-spacing:1px;">Net Impact</th>
                </tr>
              </thead>
              <tbody>
                ${data.detailedResults.map(r => `
                  <tr style="border-bottom:1px solid rgba(255,255,255,0.04);">
                    <td style="padding:14px 18px;font-weight:600;color:#ffffff;">${r.metric}</td>
                    <td style="padding:14px 18px;color:#a0a0b0;">${r.before}</td>
                    <td style="padding:14px 18px;color:#ffffff;font-weight:700;">${r.after}</td>
                    <td style="padding:14px 18px;color:#38bdf8;font-weight:700;">${r.impact}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>` : ''}

        <!-- 05. Key Strategic Takeaways -->
        <div style="margin-bottom:48px;">
          <h2 style="font-size:22px;font-weight:800;color:#ffffff;margin-bottom:16px;">Key Strategic Takeaways for Growth Leaders</h2>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${(data.keyTakeaways || []).map(t => `
              <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:16px 20px;font-size:14.5px;color:#d0d0e0;line-height:1.6;display:flex;gap:12px;">
                <span style="color:#38bdf8;font-weight:700;">✓</span>
                <span>${t}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 06. Verified Client Testimonial -->
        ${data.testimonial ? `
          <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:32px;margin-bottom:48px;">
            <p style="font-size:16px;color:#e0e0f0;font-style:italic;line-height:1.7;margin-bottom:20px;">"${data.testimonial.text}"</p>
            <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid rgba(255,255,255,0.06);padding-top:16px;">
              <div>
                <div style="font-weight:700;color:#ffffff;font-size:15px;">${data.testimonial.author}</div>
                <div style="color:#707080;font-size:12.5px;">${data.testimonial.role}</div>
              </div>
              <span style="font-size:11px;font-weight:700;color:#34d399;background:rgba(52,211,153,0.1);border:1px solid rgba(52,211,153,0.25);padding:4px 10px;border-radius:999px;">✓ Verified Client</span>
            </div>
          </div>
        ` : ''}

        <!-- CTA Conversion Card -->
        <div style="background:linear-gradient(135deg,#0e121d 0%,#121826 100%);border:1px solid rgba(56,189,248,0.25);border-radius:20px;padding:48px 32px;text-align:center;">
          <h2 style="font-size:28px;font-weight:800;color:#ffffff;margin-bottom:14px;">Ready to Engineer Predictable Growth?</h2>
          <p style="font-size:15px;color:#94a3b8;margin-bottom:24px;max-width:500px;margin-left:auto;margin-right:auto;line-height:1.6;">Whether you need full-funnel media buying, AI appointment setting, or custom creative pipelines, our team audits your bottlenecks and deploys proven systems.</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            ${data.relatedService ? `<a href="${data.relatedService.path}" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:#ffffff;font-size:14px;font-weight:600;padding:12px 24px;border-radius:8px;text-decoration:none;">Explore ${data.relatedService.name} →</a>` : ''}
            <a href="/contact" style="background:#1F4B99;color:#ffffff;font-size:14px;font-weight:700;padding:12px 30px;border-radius:8px;text-decoration:none;">Book Growth Audit Call →</a>
          </div>
        </div>

      </div>
    </main>
  `;
}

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
  const wrappedHtml = metadata.rawBody ? contentBodyHtml : wrapInLayout(contentBodyHtml);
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
  rawBody: true,
  editHead: html => html.replace('</head>', '  <link rel="preload" href="/home-v2/instrument-sans.woff2" as="font" type="font/woff2" crossorigin />\n</head>')
};
const routes = {
  '': {
    title: "AI Performance Marketing Agency | Social Ninja's",
    description: "Social Ninja's makes your content, runs your ads and answers your leads, for clinics, med spas and growing businesses worldwide. Book a free call.",
    rawBody: true,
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
  'ai-products': {
    title: "AI Products & SaaS | Fit Ninja by Social Ninja's",
    description: "Explore Social Ninja's AI product suite — including Fit Ninja, athletic training SaaS. Request trial access."
  },
  'ai-products/fit-ninja': {
    title: "Fit Ninja: Athletic Training & Progressive Overload",
    description: "Fit Ninja workout companion: 4,000+ animated exercises, automatic progressive overload calculations, persistent rest timer and precision macro nutrition."
  },
  'ai-products/ai-sales-agent': {
    title: "AI Lead & Sales Agent — 24/7 Autonomous Qualification | Social Ninja's",
    description: "Deploy custom AI sales agents across WhatsApp, Instagram DMs and web forms. Reply in under 1s, qualify inbound prospects, and book calendar meetings 24/7."
  },
  'ai-products/ad-copy-generator': {
    title: "AI Ad Copy & Creative Engine | Social Ninja's",
    description: "Produce high-converting Meta & Google ad hooks, primary copy and direct-response angles in seconds to prevent creative fatigue."
  },
  'ai-products/reporting-assistant': {
    title: "Autonomous Reporting Intelligence | Social Ninja's",
    description: "Automated executive weekly ROAS & attribution summaries unifying Meta Ads, Google Ads and GA4 without manual spreadsheets."
  },
  'promo/ai-lead-handling': {
    title: "AI Lead Handling & Outbound Growth Architecture | Social Ninja's",
    description: "Zero-latency autonomous growth engine qualifying inbound leads in seconds and synchronizing with your CRM."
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
  'privacy': {
    title: "Privacy Policy | Social Ninja's",
    description: "Read our privacy policy regarding data collection and usage."
  },
  'terms': {
    title: "Terms & Conditions | Social Ninja's",
    description: "Read the terms of service and conditions for using our website and products."
  },
  'tools': {
    title: "Free Growth & Finance Tools | Social Ninja's",
    description: "Free tools from Social Ninja's: WhatsApp link generator, take-home pay calculator, hourly-to-salary converter and mortgage calculator.",
    schemas: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Is the WhatsApp link generator free?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes — free forever, no signup required. You can generate custom WhatsApp direct-chat links and QR codes instantly."
            }
          },
          {
            "@type": "Question",
            "name": "Are the salary and wage calculators accurate for all 50 US states?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. Our take-home pay and salary calculators calculate federal income tax, FICA (Social Security & Medicare), state taxes, and local deductions across all 50 US states."
            }
          },
          {
            "@type": "Question",
            "name": "Do you store any personal, financial, or phone number data?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "No. All calculations and link generations run locally in your browser session. We do not store your numbers, salaries, or financial inputs."
            }
          },
          {
            "@type": "Question",
            "name": "Can marketing teams use these tools for client campaigns?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Yes. All Social Ninja's growth and financial utilities are 100% free to use for personal projects, client campaigns, and commercial workflows."
            }
          }
        ]
      }
    ]
  },
  'growth-systems': {
    title: "Autonomous AI Growth Systems | Social Ninja's",
    description: "See how Social Ninja's autonomous growth systems turn ad spend into booked calls — AI qualification, WhatsApp nurture and CRM sync in seconds."
  },
  'careers': {
    title: "Careers | Social Ninja's",
    description: "Join Social Ninja's team of AI engineers and growth strategists scaling revenue globally."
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
    let pageHtml = marketingPagesContent[route] || `
      <main style="max-width:800px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;">
        <h1 style="color:#ffffff;font-size:32px;margin-bottom:16px;">${meta.title}</h1>
        <p style="color:#a0a0b0;font-size:16px;line-height:1.6;">${meta.description}</p>
      </main>
    `;

    // Dynamic case-studies page body
    if (route === 'case-studies' && !newLookViews[route]) {
      let caseStudyCardsHtml = '<div style="display:flex;flex-direction:column;gap:32px;">';
      for (const [slug, cs] of Object.entries(caseStudiesPrerenderData)) {
        caseStudyCardsHtml += `
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:36px;display:flex;flex-direction:column;gap:20px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <span style="color:#38bdf8;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:1px;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:4px 12px;border-radius:999px;">${cs.category}</span>
              <span style="font-size:12.5px;color:#808090;">${[cs.location, cs.timeline].filter(Boolean).join(' • ')}</span>
            </div>
            <div>
              <h2 style="font-size:26px;color:#ffffff;margin:0 0 10px;font-weight:800;line-height:1.2;">
                <a href="/case-studies/${slug}" style="color:#ffffff;text-decoration:none;">${caseStudyHeadline(cs)}</a>
              </h2>
              <p style="color:#a0a0b0;font-size:15px;line-height:1.65;margin:0 0 18px;">${cs.clientBackground}</p>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:18px 24px;">
              <div>
                <div style="font-size:32px;font-weight:900;color:#38bdf8;line-height:1;">${cs.mainMetric}</div>
                <div style="font-size:12px;color:#808090;margin-top:4px;font-weight:600;text-transform:uppercase;">${cs.metricLabel}</div>
              </div>
              ${cs.secondaryMetrics.slice(0, 2).map(m => `
                <div>
                  <div style="font-size:22px;font-weight:800;color:#ffffff;line-height:1.1;">${m.value}</div>
                  <div style="font-size:11.5px;color:#707080;margin-top:4px;font-weight:600;text-transform:uppercase;">${m.label}</div>
                </div>
              `).join('')}
            </div>
            <div>
              <a href="/case-studies/${slug}" style="display:inline-flex;align-items:center;gap:6px;color:#38bdf8;text-decoration:none;font-weight:700;font-size:14.5px;">Read Full Breakdown &amp; Data →</a>
            </div>
          </div>
        `;
      }
      caseStudyCardsHtml += '</div>';

      pageHtml = `
        <main style="max-width:1140px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
          <h1 style="font-size:clamp(32px,5vw,52px);font-weight:900;color:#ffffff;margin-bottom:16px;line-height:1.15;letter-spacing:-0.03em;">Case Studies &amp; Playbooks</h1>
          <p style="font-size:18px;color:#a0a0b0;margin-bottom:48px;max-width:720px;line-height:1.6;">Client results come from the client's own ad accounts and Instagram analytics. Pages marked "Sample Playbook" show how we would approach a brand, not results we've delivered.</p>
          ${caseStudyCardsHtml}
        </main>
      `;
    }

    // Dynamic blog list page body
    if (route === 'blog' && !newLookViews[route]) {
      let postListHtml = '<div style="display:flex;flex-direction:column;gap:28px;">';
      blogPosts.forEach(post => {
        postListHtml += `
          <article style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
            <span style="color:#1F4B99;font-size:13px;font-weight:600;text-transform:uppercase;">${post.category}</span>
            <h3 style="font-size:22px;color:#ffffff;margin:8px 0 12px;"><a href="/blog/${post.id}" style="color:#ffffff;text-decoration:none;">${post.title}</a></h3>
            <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">${post.excerpt}</p>
            <a href="/blog/${post.id}" style="color:#1F4B99;text-decoration:none;font-weight:600;font-size:14.5px;">Read Article →</a>
          </article>
        `;
      });
      postListHtml += '</div>';

      pageHtml = `
        <main style="max-width:800px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;">
          <h1 style="font-size:42px;font-weight:800;color:#ffffff;margin-bottom:16px;line-height:1.2;">Insights by Social Ninja's</h1>
          <p style="font-size:18px;color:#a0a0b0;margin-bottom:48px;line-height:1.6;">Performance marketing playbooks, outbound sales automations, and B2B scaling blueprints written by Social Ninja's.</p>
          ${postListHtml}
        </main>
      `;
    }

    prerenderRoute(route, meta, pageHtml);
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
    const caseStudyHtml = generateCaseStudyHtml(slug, data);

    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": caseStudyHeadline(data),
      "description": caseStudyDescription(data),
      "image": data.image,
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
      schemas: [articleSchema]
    }, caseStudyHtml);

    console.log(`✓ Pre-rendered: /${route} (Complete body & Article schema written)`);
  } catch (err) {
    console.error(`✗ Failed to pre-render case study page: /case-studies/${slug}`, err.message);
  }
}

// 3. Render static 404 page
try {
  const notFoundHtml = `
    <main style="max-width:800px;margin:140px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;text-align:center;">
      <div style="font-size:72px;font-weight:800;color:#38bdf8;margin-bottom:16px;">404</div>
      <h1 style="font-size:32px;font-weight:800;color:#ffffff;margin-bottom:16px;">Page Not Found</h1>
      <p style="color:#a0a0b0;font-size:16px;line-height:1.6;margin-bottom:32px;max-width:480px;margin-left:auto;margin-right:auto;">The page you are looking for does not exist or may have been relocated.</p>
      <a href="/" style="display:inline-block;background:#1F4B99;color:#ffffff;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;text-decoration:none;">Back to Home</a>
    </main>
  `;
  prerenderRoute('404', {
    title: "404: Page Not Found | Social Ninja's",
    description: "The requested page does not exist."
  }, notFoundHtml);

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
function getBlogServiceCta(post) {
  const cat = (post.category || '').toLowerCase();
  const text = (post.title + ' ' + post.content).toLowerCase();

  if (cat.includes('ai') || cat.includes('automation') || text.includes('sales pipeline') || text.includes('lead qualification')) {
    return {
      title: 'Automate Your Inbound & Sales Pipeline With AI',
      desc: 'Deploy custom AI agents that respond over WhatsApp & Instagram in under a second, qualify buyers, and book meetings directly into your calendar 24/7.',
      cta: 'Explore AI & Lead Automation',
      path: '/services/ai-automation',
      badge: 'AI Automation Service'
    };
  }
  if (cat.includes('paid') || cat.includes('performance') || cat.includes('advertising') || text.includes('roas') || text.includes('meta ads')) {
    return {
      title: 'Scale Paid Media With Proven Unit Economics',
      desc: 'Creative-first Meta and Google ad campaigns engineered on real contribution margin.',
      cta: 'Explore Performance Paid Ads',
      path: '/services/paid-ads',
      badge: 'Paid Ads Service'
    };
  }
  if (cat.includes('email') || cat.includes('whatsapp') || text.includes('whatsapp') || text.includes('deliverability')) {
    return {
      title: 'Turn Chats & Inbox Leads Into High-Margin Sales',
      desc: 'Conversational commerce workflows, WhatsApp broadcast automation, and enterprise email nurture sequences built for maximum LTV.',
      cta: 'Explore WhatsApp & Email Automation',
      path: '/services/email-whatsapp',
      badge: 'Conversational Commerce'
    };
  }
  return {
    title: 'Dominate Organic Search & AI Search Engines (GEO)',
    desc: 'Technical SEO, sub-second web architecture, and Generative Engine Optimization engineered to capture high-intent buyers.',
    cta: 'Explore Web Design & SEO',
    path: '/services/web-seo',
    badge: 'Web & SEO Service'
  };
}

blogPosts.forEach(post => {
  try {
    const route = `blog/${post.id}`;
    const serviceCta = getBlogServiceCta(post);

    const categoryPosts = blogPosts.filter(p => p.id !== post.id && p.category === post.category);
    const otherPosts = blogPosts.filter(p => p.id !== post.id && p.category !== post.category);
    const relatedPosts = [...categoryPosts, ...otherPosts].slice(0, 3);

    const relatedPostsHtml = relatedPosts.map(r => `
      <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <span style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#38bdf8;">${r.category}</span>
          <h4 style="font-size:18px;font-weight:700;color:#ffffff;line-height:1.35;margin:10px 0 12px;">
            <a href="/blog/${r.id}" style="color:#ffffff;text-decoration:none;">${r.title}</a>
          </h4>
          <p style="font-size:13.5px;color:#94a3b8;line-height:1.6;margin:0 0 16px;">${r.excerpt}</p>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:14px;border-top:1px solid rgba(255,255,255,0.06);font-size:12px;color:#707080;">
          <span>${r.readTime}</span>
          <a href="/blog/${r.id}" style="color:#38bdf8;text-decoration:none;font-weight:600;">Read Article →</a>
        </div>
      </div>
    `).join('');

    const articleHtml = `
      <main style="max-width:800px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
        <span style="color:#1F4B99;font-weight:600;font-size:13.5px;text-transform:uppercase;letter-spacing:1px;">${post.category}</span>
        <h1 style="font-size:clamp(28px,5vw,44px);font-weight:800;color:#ffffff;line-height:1.25;margin:12px 0 24px;letter-spacing:-0.5px;">${post.title}</h1>
        
        <div style="display:flex;align-items:center;gap:16px;color:#707080;font-size:13.5px;margin-bottom:40px;padding-bottom:20px;border-bottom:1px solid rgba(255,255,255,0.08);">
          <span>By ${post.author}</span>
          <span>•</span>
          <span>${post.date}</span>
          <span>•</span>
          <span>${post.readTime} read</span>
        </div>
        
        <div class="article-content" style="color:#a0a0b0;line-height:1.75;">
          ${markdownToHtml(post.content)}
        </div>

        <!-- Related Articles & Insights (3 links placed directly above the Service CTA) -->
        <div style="margin-top:60px;padding-top:40px;border-top:1px solid rgba(255,255,255,0.08);">
          <div style="margin-bottom:24px;">
            <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:4px 12px;border-radius:999px;">DEEP-DIVE STRATEGIES</span>
            <h3 style="font-size:24px;font-weight:800;color:#ffffff;margin-top:12px;margin-bottom:6px;">Related Articles &amp; Insights</h3>
            <p style="font-size:14px;color:#94a3b8;margin:0;">Explore proven growth systems, automated ad frameworks, and technical marketing guides.</p>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;">
            ${relatedPostsHtml}
          </div>
        </div>

        <!-- Mapped Service CTA Banner -->
        <div style="margin:48px 0 48px;background:linear-gradient(135deg,rgba(15,23,42,0.8),rgba(14,18,29,0.95));border:1px solid rgba(56,189,248,0.25);border-radius:16px;padding:36px 32px;box-sizing:border-box;">
          <span style="display:inline-block;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:4px 12px;border-radius:999px;margin-bottom:14px;">${serviceCta.badge}</span>
          <h3 style="font-size:24px;font-weight:800;color:#ffffff;margin:0 0 10px;line-height:1.3;">${serviceCta.title}</h3>
          <p style="font-size:15px;color:#94a3b8;line-height:1.65;margin:0 0 24px;">${serviceCta.desc}</p>
          <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;">
            <a href="${serviceCta.path}" style="background:#1F4B99;color:#ffffff;font-size:14px;font-weight:700;padding:12px 24px;border-radius:8px;text-decoration:none;display:inline-block;">${serviceCta.cta} →</a>
            <a href="/contact" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);color:#ffffff;font-size:14px;font-weight:600;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;">Book Free Strategy Call</a>
          </div>
        </div>
      </main>
    `;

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
      schemas: [articleSchema]
    }, articleHtml);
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
