import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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
        <span style="color:#606070;">Global Partner Hub: Business Bay, Dubai, UAE</span>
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

// Render static HTML for marketing pages
const marketingPagesContent = {
  '': `
    <main style="max-width:1140px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <!-- Hero -->
      <div style="text-align:center;max-width:840px;margin:0 auto 48px;">
        <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:999px;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);color:#38bdf8;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:20px;">
          <span style="width:8px;height:8px;border-radius:50%;background:#34d399;display:inline-block;"></span>
          AI-Powered Growth Agency · Bengaluru
        </div>
        <h1 style="font-size:clamp(32px,5vw,56px);font-weight:900;color:#ffffff;line-height:1.1;margin:0 0 20px;letter-spacing:-0.03em;">
          AI-Powered Growth Systems <span style="color:#38bdf8;">That Scale Revenue.</span>
        </h1>
        <p style="font-size:18px;color:#a0a0b0;line-height:1.6;margin:0 0 32px;max-width:680px;margin-left:auto;margin-right:auto;">
          We build autonomous <a href="/services/ai-automation" style="color:#38bdf8;text-decoration:underline;">AI lead pipelines</a>, run high-margin <a href="/services/paid-ads" style="color:#38bdf8;text-decoration:underline;">Meta &amp; Google ad campaigns</a>, and deploy automated content systems engineered for repeatable profit. Explore our <a href="/tools" style="color:#38bdf8;text-decoration:underline;">free growth tools</a> to forecast returns and streamline outreach.
        </p>
        <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;">
          <a href="/contact" style="background:#1F4B99;color:#ffffff;font-size:15px;font-weight:700;padding:14px 32px;border-radius:8px;text-decoration:none;">Book Free Audit →</a>
          <a href="/services" style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.15);color:#ffffff;font-size:15px;font-weight:600;padding:14px 28px;border-radius:8px;text-decoration:none;">Explore Core Systems</a>
        </div>
      </div>

      <!-- Proof Metrics (The Real Stat Numbers) -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;margin:60px 0;text-align:center;">
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:32px 20px;">
          <div style="font-size:38px;font-weight:900;color:#38bdf8;line-height:1;margin-bottom:8px;">12</div>
          <div style="font-size:14px;font-weight:700;color:#ffffff;margin-bottom:4px;">Luxury Cars Sold</div>
          <div style="font-size:12px;color:#707080;">In 90 days, for a car dealer client</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:32px 20px;">
          <div style="font-size:38px;font-weight:900;color:#38bdf8;line-height:1;margin-bottom:8px;">5.4×</div>
          <div style="font-size:14px;font-weight:700;color:#ffffff;margin-bottom:4px;">Instagram Reach Growth</div>
          <div style="font-size:12px;color:#707080;">Same client, month-on-month average</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:32px 20px;">
          <div style="font-size:38px;font-weight:900;color:#38bdf8;line-height:1;margin-bottom:8px;">6.9×</div>
          <div style="font-size:14px;font-weight:700;color:#ffffff;margin-bottom:4px;">Video Views Growth</div>
          <div style="font-size:12px;color:#707080;">Daily reels + AI posting system</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:32px 20px;">
          <div style="font-size:38px;font-weight:900;color:#38bdf8;line-height:1;margin-bottom:8px;">8.9×</div>
          <div style="font-size:14px;font-weight:700;color:#ffffff;margin-bottom:4px;">Shares Growth</div>
          <div style="font-size:12px;color:#707080;">Content people pass on</div>
        </div>
      </div>

      <!-- Core Growth Systems -->
      <div style="margin-top:80px;">
        <div style="text-align:center;margin-bottom:40px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">CORE GROWTH SYSTEMS</span>
          <h2 style="font-size:36px;font-weight:800;color:#ffffff;margin-top:16px;margin-bottom:0;">Engineered for Predictable Scale</h2>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px;">
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:28px;">
            <div style="font-size:24px;font-weight:800;color:#f97316;margin-bottom:12px;">01</div>
            <h3 style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:12px;"><a href="/services/ai-automation" style="color:#ffffff;text-decoration:none;">AI Lead &amp; Sales Automation</a></h3>
            <p style="font-size:14.5px;color:#94a3b8;line-height:1.65;margin:0 0 16px;">Custom AI agents reply to Instagram DMs, WhatsApp, and web forms in under 1 second — qualifying, nurturing, and booking leads into your calendar 24/7 without manual work.</p>
            <a href="/services/ai-automation" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore AI &amp; Lead Automation →</a>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:28px;">
            <div style="font-size:24px;font-weight:800;color:#38bdf8;margin-bottom:12px;">02</div>
            <h3 style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:12px;"><a href="/services/paid-ads" style="color:#ffffff;text-decoration:none;">Performance Paid Ads Engine</a></h3>
            <p style="font-size:14.5px;color:#94a3b8;line-height:1.65;margin:0 0 16px;">Creative-first Meta and Google campaigns engineered on unit economics, not vanity metrics. We test new creatives every week and move budget to what sells.</p>
            <a href="/services/paid-ads" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore Performance Paid Ads →</a>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:28px;">
            <div style="font-size:24px;font-weight:800;color:#ec4899;margin-bottom:12px;">03</div>
            <h3 style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:12px;"><a href="/services/content-production" style="color:#ffffff;text-decoration:none;">Content Creation &amp; Branding</a></h3>
            <p style="font-size:14.5px;color:#94a3b8;line-height:1.65;margin:0 0 16px;">High-converting video scripts, carousel graphics, and social posts generated and scheduled automatically for your target niche.</p>
            <a href="/services/content-production" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore Content Production →</a>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:28px;">
            <div style="font-size:24px;font-weight:800;color:#10b981;margin-bottom:12px;">04</div>
            <h3 style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:12px;"><a href="/services/web-seo" style="color:#ffffff;text-decoration:none;">Full-Funnel CRO &amp; Web Systems</a></h3>
            <p style="font-size:14.5px;color:#94a3b8;line-height:1.65;margin:0 0 16px;">High-speed landing pages and checkout systems optimized for maximum conversion rate, instant speed scores, and zero lead dropoff.</p>
            <a href="/services/web-seo" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore CRO &amp; Web Systems →</a>
          </div>
        </div>
      </div>

      <!-- Free Growth & Finance Tools -->
      <div style="margin-top:80px;padding-top:60px;border-top:1px solid rgba(255,255,255,0.08);">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:16px;margin-bottom:36px;">
          <div>
            <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">FREE GROWTH TOOLS</span>
            <h2 style="font-size:32px;font-weight:800;color:#ffffff;margin-top:14px;margin-bottom:8px;">Calculators &amp; Conversion Utilities</h2>
            <p style="font-size:14.5px;color:#94a3b8;margin:0;">100% free client-side tools built by Social Ninja's for founders, marketers, and operators — zero signup required.</p>
          </div>
          <a href="/tools" style="color:#38bdf8;font-weight:700;font-size:14px;text-decoration:none;">Browse All Free Tools →</a>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;">
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:18px;font-weight:700;color:#ffffff;margin-bottom:8px;"><a href="https://linkwa.in/" target="_blank" rel="noopener" style="color:#ffffff;text-decoration:none;">WhatsApp Link Generator</a></h3>
            <p style="font-size:13.5px;color:#94a3b8;line-height:1.6;margin-bottom:16px;">Create direct wa.me chat links with custom pre-filled messages and free QR codes.</p>
            <a href="https://linkwa.in/" target="_blank" rel="noopener" style="color:#34d399;text-decoration:none;font-weight:700;font-size:13px;">Use Tool →</a>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:18px;font-weight:700;color:#ffffff;margin-bottom:8px;"><a href="https://salary.socialninjas.in/salary-calculator/" target="_blank" rel="noopener" style="color:#ffffff;text-decoration:none;">US Take-Home Pay Calculator</a></h3>
            <p style="font-size:13.5px;color:#94a3b8;line-height:1.6;margin-bottom:16px;">Estimate net pay after federal, state, and FICA taxes across all 50 US states.</p>
            <a href="https://salary.socialninjas.in/salary-calculator/" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:none;font-weight:700;font-size:13px;">Use Tool →</a>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:18px;font-weight:700;color:#ffffff;margin-bottom:8px;"><a href="https://salary.socialninjas.in/" target="_blank" rel="noopener" style="color:#ffffff;text-decoration:none;">Hourly to Salary Calculator</a></h3>
            <p style="font-size:13.5px;color:#94a3b8;line-height:1.6;margin-bottom:16px;">Convert hourly wages to annual salary, monthly, and weekly gross income with overtime.</p>
            <a href="https://salary.socialninjas.in/" target="_blank" rel="noopener" style="color:#c084fc;text-decoration:none;font-weight:700;font-size:13px;">Use Tool →</a>
          </div>
          <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
            <h3 style="font-size:18px;font-weight:700;color:#ffffff;margin-bottom:8px;"><a href="https://mortgage.socialninjas.in/" target="_blank" rel="noopener" style="color:#ffffff;text-decoration:none;">Mortgage Payment Calculator</a></h3>
            <p style="font-size:13.5px;color:#94a3b8;line-height:1.6;margin-bottom:16px;">Calculate monthly PITI mortgage payments including property taxes, home insurance, and PMI.</p>
            <a href="https://mortgage.socialninjas.in/" target="_blank" rel="noopener" style="color:#fbbf24;text-decoration:none;font-weight:700;font-size:13px;">Use Tool →</a>
          </div>
        </div>
      </div>
    </main>
  `,
  'services': `
    <main style="max-width:1140px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <h1 style="font-size:42px;font-weight:800;color:#ffffff;margin-bottom:16px;line-height:1.2;">Digital Growth &amp; Marketing Services</h1>
      <p style="font-size:18px;color:#a0a0b0;margin-bottom:48px;max-width:680px;line-height:1.6;">We build automated lead generation engines and scale brands through profit-focused media buying, high-converting creatives, and AI integrations.</p>
      
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;margin-bottom:60px;">
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/ai-automation" style="color:#ffffff;text-decoration:none;">AI &amp; Lead Automation</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Deploy custom conversational AI agents 24/7. Instantly respond, qualify, and schedule meetings from incoming leads over WhatsApp, SMS, and email.</p>
          <a href="/services/ai-automation" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore AI &amp; Lead Automation →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/paid-ads" style="color:#ffffff;text-decoration:none;">Meta &amp; Google Ads Agency</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Performance marketing built on unit economics and weekly creative testing.</p>
          <a href="/services/paid-ads" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore Meta &amp; Google Ads →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/content-production" style="color:#ffffff;text-decoration:none;">Content Production That Converts</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Scroll-stopping video scripts, carousels and branded content systems produced for your niche — engineered to convert, not just get views.</p>
          <a href="/services/content-production" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore Content Production That Converts →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/email-whatsapp" style="color:#ffffff;text-decoration:none;">WhatsApp &amp; Email Automation That Sells</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Turn chats into revenue with WhatsApp broadcast automation, AI follow-ups and email nurture sequences. Conversational commerce, done for you.</p>
          <a href="/services/email-whatsapp" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore WhatsApp &amp; Email Automation →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/social-media" style="color:#ffffff;text-decoration:none;">Social Media Management</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">End-to-end organic social growth covering copywriting, monthly content calendars, community replies, and viral trend monitoring.</p>
          <a href="/services/social-media" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore Social Media Management →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/growth-consulting" style="color:#ffffff;text-decoration:none;">Revenue Growth Consulting</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Deep-dive marketing audits and 90-day growth roadmaps designed to fix revenue funnel leaks and accelerate monthly recurring profit.</p>
          <a href="/services/growth-consulting" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore Growth Consulting →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/web-seo" style="color:#ffffff;text-decoration:none;">Web Design &amp; Technical SEO</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Fast-loading, sub-second landing pages and technical search engine optimization to capture high-intent buyers organically.</p>
          <a href="/services/web-seo" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore Web Design &amp; Technical SEO →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/geo-agency" style="color:#ffffff;text-decoration:none;">Generative Engine Optimization (GEO)</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Get your brand cited and recommended by ChatGPT Search, Perplexity AI, Google Gemini, and Claude. Entity building and LLM citation frameworks.</p>
          <a href="/services/geo-agency" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore GEO Agency →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/instagram-seo" style="color:#ffffff;text-decoration:none;">Instagram SEO Services</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">Turn Instagram into a high-intent search acquisition channel with keyword-optimized bios, captions, reels, and hashtag clusters that non-followers discover.</p>
          <a href="/services/instagram-seo" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore Instagram SEO →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/meta-ads-audit" style="color:#ffffff;text-decoration:none;">Free Meta Ads Audit</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">A forensic, no-fluff audit of your Meta ad account: tracking check, creative fatigue diagnosis, and the 3 high-leverage fixes with the biggest immediate ROAS upside.</p>
          <a href="/services/meta-ads-audit" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Claim Free Meta Ads Audit →</a>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:28px;">
          <h3 style="font-size:20px;color:#ffffff;margin-bottom:12px;"><a href="/services/ai-appointment-setter" style="color:#ffffff;text-decoration:none;">AI Appointment Setter</a></h3>
          <p style="color:#a0a0b0;font-size:14.5px;line-height:1.6;margin-bottom:16px;">An autonomous AI setter that answers every DM, web form, and WhatsApp message in under 1 second, qualifies prospects, and books them into your calendar 24/7.</p>
          <a href="/services/ai-appointment-setter" style="color:#38bdf8;text-decoration:none;font-weight:600;font-size:14px;">Explore AI Appointment Setter →</a>
        </div>
      </div>
    </main>
  `,
  'about': `
    <main style="max-width:800px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;">
      <h1 style="font-size:40px;font-weight:800;color:#ffffff;margin-bottom:24px;line-height:1.2;">About Social Ninja's</h1>
      <p style="font-size:17.5px;line-height:1.7;color:#a0a0b0;margin-bottom:24px;">Social Ninja's is a premium digital growth partner. Founded in Bangalore in 2022, we engineer automated revenue funnels and manage paid media for high-growth brands worldwide.</p>

      <!-- Proof Numbers -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px;margin:36px 0;text-align:center;">
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;">
          <div style="font-size:32px;font-weight:800;color:#38bdf8;">12</div>
          <div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-top:6px;">Cars Sold in 90 Days (Client)</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;">
          <div style="font-size:32px;font-weight:800;color:#38bdf8;">5.4×</div>
          <div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-top:6px;">Instagram Reach Growth</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;">
          <div style="font-size:32px;font-weight:800;color:#38bdf8;">6.9×</div>
          <div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-top:6px;">Video Views Growth</div>
        </div>
        <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:20px;">
          <div style="font-size:32px;font-weight:800;color:#38bdf8;">8.9×</div>
          <div style="font-size:12px;font-weight:700;color:#e2e8f0;margin-top:6px;">Shares Growth</div>
        </div>
      </div>
      
      <h2 style="font-size:24px;font-weight:700;color:#ffffff;margin-top:40px;margin-bottom:16px;">Our Core Philosophy</h2>
      <p style="font-size:16px;line-height:1.75;color:#a0a0b0;margin-bottom:20px;">We reject vanity metrics like clicks and impressions. Our media buyers focus on unit economics and Contribution Margin (net profit after ad spend, COGS, and shipping). By combining AI automation with conversion-focused design, we help D2C and B2B brands achieve predictable scale.</p>
      
      <h2 style="font-size:24px;font-weight:700;color:#ffffff;margin-top:40px;margin-bottom:16px;">Our Experience</h2>
      <p style="font-size:16px;line-height:1.75;color:#a0a0b0;margin-bottom:20px;">We have been building growth systems since 2022. Our engineers deploy custom LLM pipelines, HubSpot integrations, and outbound sales tools. We run advertising operations out of Bangalore and support clients across India, North America, and the GCC region.</p>
    </main>
  `,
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
        <p style="color:#94a3b8;font-size:15px;max-width:560px;margin:0 auto 24px;">First month introductory access at ₹99. Ongoing renewal at ₹399/mo or use our ₹0 Starter Pass anytime.</p>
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
  'contact': `
    <main style="max-width:680px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;text-align:center;">
      <h1 style="font-size:40px;font-weight:800;color:#ffffff;margin-bottom:16px;line-height:1.2;">Book a Strategy Session</h1>
      <p style="font-size:17.5px;color:#a0a0b0;margin-bottom:36px;line-height:1.6;">Let's audit your sales funnel. Schedule a 30-minute growth roadmap consultation with our global strategy team.</p>
      
      <div style="background:#0c0f17;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:36px;text-align:left;margin-bottom:40px;">
        <h3 style="font-size:20px;color:#ffffff;margin-bottom:20px;">Contact Details</h3>
        <p style="color:#a0a0b0;font-size:15px;margin-bottom:8px;line-height:1.6;"><strong>Office Headquarters:</strong> Social Ninja's Agency, Bangalore, Karnataka, India</p>
        <p style="color:#707080;font-size:13.5px;margin-bottom:8px;line-height:1.6;"><strong>Global Partner Hub:</strong> Business Bay, Dubai, UAE</p>
        <p style="margin-bottom:12px;"><a href="https://www.google.com/maps/place/Social+Ninja's/@21.0680074,82.7525294,17z/data=!3m1!4b1!4m6!3m5!1s0x2027c91d5288325f:0xbad4c06d3856e671!8m2!3d21.0680074!4d82.7525294!16s%2Fg%2F11zyznkfn_" target="_blank" rel="noopener noreferrer" style="color:#38bdf8;font-size:13.5px;font-weight:600;text-decoration:none;">View on Google Maps →</a></p>
        <p style="color:#a0a0b0;font-size:15px;margin-bottom:12px;line-height:1.6;"><strong>Email:</strong> info@socialninjas.in</p>
        <p style="color:#a0a0b0;font-size:15px;margin-bottom:24px;line-height:1.6;"><strong>Hours:</strong> Mon - Sat | 10:00 AM - 7:00 PM IST</p>
        <a href="mailto:info@socialninjas.in" style="display:inline-block;background:#1F4B99;color:#ffffff;font-size:14px;font-weight:600;padding:12px 24px;border-radius:8px;text-decoration:none;">Email Our Team</a>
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
const servicesPrerenderData = {
  'paid-ads': {
    title: "Meta & Google Ads Agency | Creative-First Performance",
    h1: "Meta & Google Ads Engineered for Profit",
    tagline: "Creative-first campaigns run on unit economics, not vanity metrics.",
    description: "Performance marketing built on unit economics and weekly creative testing. Get a free Meta & Google ads audit.",
    hero: "Performance marketing built on unit economics and weekly creative testing. We engineer full-funnel media buying campaigns across Meta, Google, and LinkedIn that target high-intent buyers, optimize unit economics, and eliminate wasted spend.",
    problem: "You have likely tried boosting posts, running ads yourself, or working with agencies that deliver vanity metrics like clicks and impressions while sales stay flat. Rising customer acquisition costs (CAC), uncalibrated attribution, and ad fatigue destroy campaign margins when media buying lacks direct-response discipline.",
    solution: "We rebuild your entire customer acquisition architecture. Starting with full conversion tracking verification (Meta CAPI & GA4), we design high-converting direct-response creatives, launch disciplined A/B testing matrices, and optimize bids mathematically based on net contribution margin — scaling what generates profit and cutting what does not.",
    stats: [
      ['12', 'Cars sold in 90 days (client)'],
      ['~$0.41', 'Cost per verified lead'],
      ['5.4x', 'Instagram reach growth'],
      ['Weekly', 'Performance reports'],
    ],
    process: [
      { step: '01', title: 'Audit', desc: 'Deep forensic audit of past ad accounts, tracking architecture (Meta CAPI & GA4), and baseline unit economics.' },
      { step: '02', title: 'Creative Testing', desc: 'Deploying direct-response hook matrices across static ads, value carousels, and high-retention video variations.' },
      { step: '03', title: 'Scale', desc: 'Mathematical bid and budget scaling focused on winning ad sets that produce profitable Contribution Margin.' },
      { step: '04', title: 'CRO Loop', desc: 'Continuous landing page optimization and post-click offer testing to steadily reduce acquisition costs.' },
    ],
    benefits: [
      'Meta ads management across Facebook, Instagram & Audience Network',
      'Google ads management across Search, YouTube & Performance Max',
      'Creative matrix testing with weekly direct-response variations',
      'Landing page CRO & offer architecture to maximize conversion rate',
      'Weekly transparent executive reporting focused on CAC & ROAS',
      'Full-funnel dynamic retargeting & custom audience segmentation',
    ],
    faqs: [
      {
        q: 'How fast until results?',
        a: 'Initial creative testing and pixel calibration take 14 to 21 days. Most clients achieve stabilized customer acquisition costs and profitable scaling within 45 to 60 days.'
      },
      {
        q: 'What budget do I need?',
        a: 'We typically recommend a minimum monthly ad spend of ₹1,00,000 ($1,500 USD) to ensure sufficient conversion data for rapid creative and audience testing.'
      },
      {
        q: 'Do you require creative from us?',
        a: 'We offer flexible workflows: you can share raw product footage/assets, or our creative studio can script, design, and produce high-converting direct-response static and video creatives from scratch.'
      },
      {
        q: 'What makes you different from other ad agencies?',
        a: 'We reject vanity metrics like impressions and cheap clicks. We manage media buying on unit economics and Contribution Margin (net profit after ad spend, COGS, and shipping), scaling winning campaigns with relentless direct-response creative testing.'
      }
    ],
    cta: 'Get a Free Meta & Google Ads Audit'
  },
  'content-production': {
    title: "Content Production Services for Brands | Social Ninja's",
    h1: "Content Production That Converts",
    tagline: "High-converting video scripts, carousel graphics and social posts, generated and scheduled for your niche.",
    description: "Scroll-stopping video scripts, carousels and branded content systems produced for your niche — engineered to convert, not just get views.",
    hero: "Scroll-stopping video scripts, carousels and branded content systems produced for your niche — engineered to convert, not just get views. We produce high-velocity short-form videos, UGC-style creatives, and scroll-stopping visuals built specifically to turn cold viewers into paying customers.",
    problem: "Producing consistent, high-performing content requires videographers, direct-response scriptwriters, motion editors, and performance analysts. In-house production is slow and costly, while typical creative agencies deliver aesthetic art projects with zero conversion focus.",
    solution: "Our Creative Studio functions as your agile direct-response production team. We research high-performing competitor hooks, write psychologically calibrated scripts, and edit high-velocity creative packages designed for platform algorithms and maximum conversion rate.",
    stats: [
      ['3x', 'Average Engagement Lift'],
      ['48hrs', 'Rapid Creative Turnaround'],
      ['100%', 'Commercial Asset Ownership'],
      ['Data-Led', 'Every Frame Tested'],
    ],
    process: [
      { step: '01', title: 'Niche Research', desc: 'Algorithmic competitor teardown and viral hook discovery tailored to your industry.' },
      { step: '02', title: 'Script & Storyboard', desc: 'Direct-response scriptwriting with high-retention visual hooks and persuasive psychological framing.' },
      { step: '03', title: 'Production & Editing', desc: 'High-velocity video cutting, motion graphics, audio calibration, and formatting for vertical feeds.' },
      { step: '04', title: 'Review & Schedule', desc: 'Pre-scheduled calendar approvals and continuous performance iteration based on conversion metrics.' },
    ],
    benefits: [
      'Viral script writing tailored to your niche and market sophistication',
      'Short-form video production direction for Reels, Shorts & TikTok',
      'Carousel & graphic design engineered for high click-through rates',
      'Content calendar planning & automated multi-platform scheduling',
      'Niche audio models & trending sound curation for algorithmic reach',
      'Bi-weekly creative refresh cycles to combat ad fatigue and sustain scale',
    ],
    faqs: [
      {
        q: 'Who owns the content?',
        a: 'You own 100% of all scripts, video assets, graphics, and source files. All commercial rights belong to your brand permanently.'
      },
      {
        q: 'How many assets per month?',
        a: 'Packages typically range from 15 to 30 custom assets per month, combining vertical short-form videos (Reels/Shorts), multi-slide carousels, and high-CTR static ad graphics.'
      },
      {
        q: 'Can you match our brand voice?',
        a: 'Yes. During onboarding, we conduct a comprehensive brand audit and build a custom style guide, vocabulary matrix, and visual playbook to ensure every script and graphic feels native to your brand.'
      }
    ],
    cta: 'Build My Creative Strategy'
  },
  'email-whatsapp': {
    title: "WhatsApp Marketing & Email Automation Services",
    h1: "WhatsApp & Email Automation That Sells",
    tagline: "AI agents and automation sequences that qualify, nurture and close leads inside the apps your customers actually open.",
    description: "Turn chats into revenue with WhatsApp broadcast automation, AI follow-ups and email nurture sequences. Conversational commerce, done for you.",
    hero: "Turn chats into revenue with WhatsApp broadcast automation, AI follow-ups and email nurture sequences. Conversational commerce, done for you. We build high-converting automated Email and WhatsApp marketing funnels that engage leads instantly, recover abandoned revenue, and generate consistent repeat purchases on autopilot.",
    problem: "Most businesses rely solely on paid acquisition and neglect lead nurturing. Inbound leads grow cold within hours, abandoned checkouts are left unrecovered, and manual WhatsApp messaging is impossible to scale across hundreds of prospects.",
    solution: "We design and deploy automated lifecycle marketing systems. By integrating official WhatsApp Cloud API and Klaviyo/HubSpot email infrastructure, we deliver personalized sub-second messages, segmented broadcast campaigns, and automated sales sequences that nurture leads into loyal buyers.",
    stats: [
      ['< 1s', 'Response Time'],
      ['24/7', 'Always Online'],
      ['98%', 'WhatsApp Open Rate'],
      ['25-40%', 'Revenue From Retention'],
    ],
    process: [
      { step: '01', title: 'Infrastructure & API Setup', desc: 'Official WhatsApp Cloud API verification and email domain authentication (SPF, DKIM, DMARC).' },
      { step: '02', title: 'Flow Mapping & Copy', desc: 'Engineering high-converting welcome, abandoned checkout, and post-purchase conversational pathways.' },
      { step: '03', title: 'CRM Integration', desc: 'Bi-directional data syncing between WhatsApp, web forms, and your core sales CRM pipelines.' },
      { step: '04', title: 'Automated Scaling', desc: 'Deploying behavioral broadcast drops, automated re-engagement triggers, and VIP retention offers.' },
    ],
    benefits: [
      'WhatsApp broadcast & drip campaigns using official Cloud API',
      'AI DM & chat qualifier with sub-second intelligent response',
      'Email nurture sequences engineered for high open and click rates',
      'Automated abandoned-cart & abandoned-inquiry recovery flows',
      'CRM + calendar sync with HubSpot, Supabase, and Google Calendar',
      'Strict deliverability optimization & Meta template compliance verification',
    ],
    faqs: [
      {
        q: "Is WhatsApp automation compliant with Meta's policies?",
        a: "Yes. We deploy exclusively via the official Meta WhatsApp Business Cloud API with pre-approved opt-in templates, ensuring 100% compliance, zero risk of bans, and highest delivery rates."
      },
      {
        q: 'Do I need WhatsApp Business API?',
        a: 'Yes, scaling automated broadcasts and multi-agent inboxes requires the official WhatsApp Business API. We manage the entire verification and setup process for your business phone number.'
      },
      {
        q: 'How do you avoid spam filters?',
        a: 'We implement strict opt-in verification, warm up sender domains, configure SPF/DKIM/DMARC for email, and use behavioral segmenting so prospects only receive relevant, high-value communications.'
      }
    ],
    cta: 'Automate My Revenue Funnels'
  },
  'social-media': {
    title: "Social Media Management Services | Social Ninja's",
    h1: "Social Media Management for Growth",
    tagline: "Consistent brand dominance and organic growth — without manual overhead.",
    description: "Done-for-you social media management: content calendars, creatives and community management that grow pipeline — not just followers.",
    hero: "Social media growth requires relentless consistency and algorithmic resonance. Finding time to research trending formats, write engaging copy, produce graphics, post daily, and reply to comments is nearly impossible while managing core business operations. We take over your social media presence end-to-end.",
    problem: "Sporadic posting fails to build momentum. Platform algorithms heavily favor active accounts that post high-retention content consistently. Posting generic updates once a week gets swallowed by the feed while your competitors capture market attention.",
    solution: "We manage your social media channels completely. Our team builds a custom monthly content calendar, writes platform-specific copy, creates carousels and reels, schedules posts at peak engagement windows, and engages with your community in real time.",
    stats: [
      ['2x', 'Organic Reach In 90 Days'],
      ['Daily', 'Consistent Posting Schedule'],
      ['All Channels', 'Instagram, LinkedIn, X, Meta'],
      ['Monthly', 'Clear Transparent Reports'],
    ],
    process: [
      { step: '01', title: 'Brand & Niche Audit', desc: 'Analyzing current profile performance, competitor engagement gaps, and audience demographics.' },
      { step: '02', title: 'Content Blueprint', desc: 'Crafting monthly pillars: educational carousels, authority builder posts, and engagement reels.' },
      { step: '03', title: 'Design & Copywriting', desc: 'Writing punchy, platform-native copy paired with clean, on-brand graphic design.' },
      { step: '04', title: 'Publishing & Community', desc: 'Deploying at peak times, managing incoming comments, and reviewing monthly performance reports.' },
    ],
    benefits: [
      'Data-driven monthly content strategy aligned with your target audience and brand voice',
      'Platform-optimized copywriting, visual carousels, and hashtag strategy',
      'Consistent posting schedule scheduled during highest-activity audience windows',
      'Community management: Active replies to inbound comments, mentions, and questions',
      'Real-time trend and algorithm monitoring to capitalize on viral opportunities',
      'Monthly performance reviews tracking organic impressions, follower growth, and click-throughs',
    ],
    faqs: [
      {
        q: 'Which social platforms do you manage?',
        a: 'We manage Instagram, LinkedIn, X (Twitter), Facebook, and YouTube channels, with strategies tailored for B2B authority or B2C engagement.'
      },
      {
        q: 'Do I get to review and approve posts before they go live?',
        a: 'Yes. You receive a monthly content calendar in advance with all copy, designs, and scheduling dates for review and approval.'
      },
      {
        q: 'How do you capture our unique brand tone?',
        a: 'We conduct an onboarding brand audit and interview your team to establish brand guidelines, preferred vocabulary, and positioning rules.'
      },
      {
        q: 'Does organic social media replace paid advertising?',
        a: 'Organic social media builds brand credibility, trust, and search equity that makes your paid advertising perform significantly better by improving conversion rates.'
      }
    ],
    cta: 'Manage My Social Media'
  },
  'ai-automation': {
    title: "AI Lead Generation Agency | AI Sales Automation",
    h1: "AI Lead Generation & Sales Automation",
    tagline: "Your 24/7 sales and qualification engine — powered by AI.",
    description: "AI agents reply to Instagram & WhatsApp DMs in under a second — qualifying leads and booking calls 24/7. Automate your sales pipeline.",
    hero: "Most businesses lose qualified prospects simply because they respond too slowly. The average company takes 47 hours to follow up with an inbound inquiry. By then, the buyer has already purchased from a competitor. We deploy autonomous conversational AI agents that engage, qualify, and book meetings in under 1 second.",
    problem: "Your sales team cannot be online 24/7. Leads inquire late at night, on weekends, and during meetings. Every hour without an immediate response causes conversion rates to plummet.",
    solution: "We engineer and deploy custom AI sales agents trained on your specific product offerings, objection handling, and qualification criteria. The agent engages every inquiry instantly, answers questions conversationally, and books appointments directly into your calendar.",
    stats: [
      ['0.8s', 'Average Reply Time'],
      ['14x', 'Faster Than Human Teams'],
      ['24/7', 'Always Available'],
      ['3x', 'Lead Conversion Lift'],
    ],
    process: [
      { step: '01', title: 'Knowledge Base Curation', desc: 'Structuring your product docs, objection handling playbooks, and qualification criteria.' },
      { step: '02', title: 'Custom Agent Training', desc: 'Building prompt architecture, retrieval boundaries (RAG), and deterministic fallback rules.' },
      { step: '03', title: 'Omnichannel Integration', desc: 'Deploying web chat widgets, WhatsApp Cloud API, and calendar booking webhooks.' },
      { step: '04', title: 'Live Optimization', desc: 'Continuous transcript auditing, objection tuning, and conversion rate optimization.' },
    ],
    benefits: [
      'Sub-second conversational response to every incoming lead day or night',
      'Automated lead qualification matching your specific Ideal Customer Profile (ICP)',
      'Direct calendar booking into Google Calendar, Outlook, and Calendly',
      'Multi-channel deployment: Website live chat, WhatsApp Cloud API, Instagram DMs',
      'Automated multi-channel follow-up sequences across SMS and email',
      'Real-time CRM logging to Supabase, HubSpot, and custom sales pipelines',
    ],
    faqs: [
      {
        q: 'Does the AI hallucinate or give false information to clients?',
        a: 'No. Our agents use Retrieval-Augmented Generation (RAG) strictly bounded by your approved knowledge base, FAQs, and pricing documentation. If an unknown question arises, it seamlessly flags a human rep.'
      },
      {
        q: 'How long does it take to build and deploy our AI agent?',
        a: 'Our engineering team configures, tests, and deploys your custom agent within 7 to 10 business days.'
      },
      {
        q: 'Can the agent book appointments directly into my team\'s calendar?',
        a: 'Yes. The agent connects directly to Calendly, Cal.com, or Google Calendar, checking real-time availability and booking slots without double-booking.'
      },
      {
        q: 'Which channels does the AI agent support?',
        a: 'We deploy across your website, WhatsApp Business API, Instagram Direct Messages, and email.'
      }
    ],
    cta: 'Set Up My AI Agent'
  },
  'web-seo': {
    title: "SEO Services & High-Speed Websites | Social Ninja's",
    h1: "SEO Services That Turn Searches Into Customers",
    tagline: "Sub-second load times, technical SEO dominance, and high-converting landing pages.",
    description: "Rank higher and convert more with technical SEO, content systems and sub-second landing pages. SEO services built for revenue, not just traffic.",
    hero: "Your website should be an automated sales machine that ranks on Google and turns visitors into paying clients around the clock. If your site is slow, poorly indexed, or fails to convert traffic, revenue is leaking. We engineer sub-second websites and technical SEO architectures that dominate search results and maximize conversions.",
    problem: "Most agency websites look aesthetically pleasing but convert poorly. Slow loading times, bloated code, poor mobile responsiveness, missing schema markup, and weak search intent targeting prevent websites from ranking on page 1 of Google.",
    solution: "We conduct comprehensive audits across technical speed, keyword search intent, and user conversion funnels. We optimize Core Web Vitals, implement rich JSON-LD structured data, write keyword-rich content, and rebuild page architectures to maximize lead generation.",
    stats: [
      ['Top 3', 'Average Google Ranking In 6 Months'],
      ['< 1s', 'Sub-Second Load Times'],
      ['100%', 'Google PageSpeed Score'],
      ['2.5x', 'Average Conversion Rate Lift'],
    ],
    process: [
      { step: '01', title: 'Technical Audit', desc: 'Full architectural scan covering indexing, Core Web Vitals, crawl errors, and backlink health.' },
      { step: '02', title: 'Architecture & Code Optimization', desc: 'Refactoring page speed, implementing static pre-rendering, and embedding JSON-LD schemas.' },
      { step: '03', title: 'High-Intent Content Strategy', desc: 'Publishing targeted service guides and articles addressing high-intent buyer searches.' },
      { step: '04', title: 'Rankings & CRO Monitoring', desc: 'Tracking search console positions, optimizing internal links, and fine-tuning lead capture funnels.' },
    ],
    benefits: [
      'Comprehensive technical SEO audit and architectural optimization',
      'High-intent keyword research targeting buyers actively searching for your solutions',
      'Sub-second website engineering with optimized Core Web Vitals (LCP, FID, CLS)',
      'Rich JSON-LD structured data markup (Organization, Service, FAQ, Product schemas)',
      'Conversion-rate-optimized (CRO) landing pages with clear CTAs and friction-free lead forms',
      'Monthly keyword ranking and organic traffic analytics reporting',
    ],
    faqs: [
      {
        q: 'How long does SEO take to produce measurable traffic and rankings?',
        a: 'Technical SEO fixes and indexation updates typically show improvements within 30 to 45 days. Competitive keyword rankings and sustained organic traffic growth usually compound between 3 to 6 months.'
      },
      {
        q: 'What is Generative Engine Optimization (GEO)?',
        a: 'GEO optimizes your brand\'s digital footprint so AI search engines like ChatGPT, Google AI Overviews, and Perplexity cite and recommend your business when users search for your solutions.'
      },
      {
        q: 'Will you redesign our existing website or build from scratch?',
        a: 'We can optimize and speed up your existing website or build a brand-new, lightning-fast custom web application depending on your architecture and growth goals.'
      },
      {
        q: 'Do you provide website hosting and maintenance?',
        a: 'Yes. We deploy on global edge CDN infrastructure (like Cloudflare) ensuring 99.99% uptime, enterprise SSL, and global sub-second delivery.'
      }
    ],
    cta: 'Audit My Website & SEO'
  },
  'growth-consulting': {
    title: "Revenue Growth Consulting | Social Ninja's",
    h1: "Revenue Growth Consulting",
    tagline: "A data-driven 90-day scaling roadmap — and rigorous accountability.",
    description: "Strategic marketing audits, unit economic analysis, and 90-day execution roadmaps for founders and marketing teams ready to scale predictably.",
    hero: "Sometimes scaling does not require more random marketing tactics. It requires an objective, data-driven audit of your entire revenue funnel to identify where margins are leaking, what channels are working, and what clear priorities will accelerate bottom-line profit.",
    problem: "Founders and marketing teams often operate too close to day-to-day operations to pinpoint structural bottlenecks. Budget is wasted across fragmented initiatives with no clear attribution, while team execution lacks focus.",
    solution: "We conduct an exhaustive audit of your revenue engine — customer unit economics, acquisition funnels, conversion rates, and retention loops. We deliver an actionable 90-day growth roadmap and hold weekly strategy check-ins to ensure rigorous execution.",
    stats: [
      ['40%', 'Average Revenue Lift In Q1'],
      ['90 Days', 'From Audit To Scaled Execution'],
      ['Weekly', 'Executive Strategy Check-ins'],
      ['100%', 'You Own Every Strategy & Doc'],
    ],
    process: [
      { step: '01', title: 'Data Diagnostic', desc: 'Forensic review of revenue streams, CAC/LTV dynamics, churn, and team workflows.' },
      { step: '02', title: 'Bottleneck Mapping', desc: 'Isolating conversion leaks across media buying, landing pages, and lead follow-up.' },
      { step: '03', title: '90-Day Execution Roadmap', desc: 'Delivering an uncompromising, step-by-step master plan with prioritized milestones.' },
      { step: '04', title: 'Weekly Strategy Sprints', desc: 'Weekly 60-minute executive check-ins and asynchronous guidance to keep execution on track.' },
    ],
    benefits: [
      'Comprehensive marketing and sales funnel audit across all touchpoints',
      'Unit economics and Contribution Margin analysis (CAC, LTV, payback period)',
      'Clear 90-day prioritized execution roadmap with defined milestones',
      'Conversion Rate Optimization (CRO) review for landing pages and checkout flows',
      'Weekly executive advisory sessions and progress tracking',
      'Full documentation, SOPs, and marketing playbooks owned entirely by your team',
    ],
    faqs: [
      {
        q: 'Who is Revenue Growth Consulting best suited for?',
        a: 'It is built for founders, CEOs, and marketing leaders running businesses doing at least ₹25L–₹1Cr+ ($30K–$120K+) monthly revenue who need strategic clarity and scalable growth systems.'
      },
      {
        q: 'What is included in the 90-day growth roadmap?',
        a: 'A prioritized step-by-step master plan covering channel economics, creative strategy, conversion bottlenecks, automated follow-up systems, and weekly KPI benchmarks.'
      },
      {
        q: 'How frequently do we meet during the consulting engagement?',
        a: 'We conduct a weekly 60-minute strategy sprint and provide continuous asynchronous support via private Slack or WhatsApp channels.'
      }
    ],
    cta: 'Book a Strategy Session'
  },
  'geo-agency': {
    title: "GEO Agency | Get Cited by ChatGPT, Perplexity & Gemini",
    h1: "Be the Brand AI Search Recommends",
    tagline: "Generative Engine Optimization engineered for citation dominance across AI search engines.",
    description: "Generative Engine Optimization: get your brand cited in AI answers. Audits, entity building and content systems for the AI-search era.",
    hero: "Generative Engine Optimization (GEO) is the new frontier of search visibility. Buyers no longer just scroll 10 blue links on Google — they ask ChatGPT, Perplexity, Gemini, and Claude for direct recommendations. If your brand lacks structured entity architecture and citation authority, AI engines will recommend your competitors instead.",
    problem: "Traditional SEO keyword stuffing does not work in LLM answers. AI search engines synthesize answers using semantic entity extraction, retrieval-augmented knowledge bases, and authoritative multi-source consensus. Unstructured websites are invisible to generative AI.",
    solution: "We engineer your brand's digital presence specifically for LLM citation. Through comprehensive AI visibility audits, Knowledge Graph entity building, nested JSON-LD schema architectures, and citation-worthy technical data assets, we position your company as the authoritative answer across all major AI search platforms.",
    stats: [
      ['Top 3', 'Target AI Placement'],
      ['4x', 'Higher Conversion vs Blue Links'],
      ['100%', 'Entity Schema Verification'],
      ['Weekly', 'Prompt Citation Tracking'],
    ],
    process: [
      { step: '01', title: 'AI Visibility Audit', desc: 'Forensic audit across 50+ target commercial prompts in ChatGPT, Perplexity, and Gemini to identify current citation gaps.' },
      { step: '02', title: 'Entity & Schema Architecture', desc: 'Building Wikidata-aligned entity structures, Organization schemas, and verified sameAs authority networks.' },
      { step: '03', title: 'Citation-Dense Content Assets', desc: 'Publishing high-information-gain statistics, technical frameworks, and proprietary data tables that LLMs love to cite.' },
      { step: '04', title: 'Prompt Rank Monitoring', desc: 'Weekly algorithmic tracking of AI model responses to defend brand positioning and expand citation share.' },
    ],
    benefits: [
      'AI-search visibility audit across ChatGPT Search, Perplexity, Google Gemini, and Claude',
      'Knowledge Graph entity building & structured nested JSON-LD schema implementation',
      'Citation-worthy technical content systems & digital PR designed for LLM retrieval (RAG)',
      'Continuous Perplexity, Gemini & ChatGPT prompt tracking & sentiment monitoring',
      'Information gain analysis & multi-source authoritative co-citation engineering',
      'Sub-second crawlable web architecture with semantic markdown & clean HTML rendering',
    ],
    faqs: [
      {
        q: 'What is Generative Engine Optimization (GEO)?',
        a: 'GEO (Generative Engine Optimization) is the process of optimizing digital content and technical entity structures so that generative AI models (such as ChatGPT Search, Perplexity AI, Google Gemini, and Claude) cite and recommend your brand when users ask conversational questions.'
      },
      {
        q: 'How is GEO different from traditional SEO?',
        a: 'Traditional SEO focuses on ranking blue links for exact keyword searches on Google. GEO focuses on entity relationships, semantic knowledge graphs, information gain, and multi-source consensus so AI synthesis engines quote your data as authoritative facts.'
      },
      {
        q: 'How long does it take for AI models like ChatGPT and Perplexity to cite our brand?',
        a: 'Perplexity and ChatGPT Search access live web indexes and can reflect structured entity updates within 2 to 4 weeks. Foundational LLM model weights reflect updates during subsequent crawl and fine-tuning cycles.'
      },
      {
        q: 'How do you measure GEO performance and rankings?',
        a: 'We test and monitor a prioritized matrix of commercial buying prompts across ChatGPT, Perplexity, and Gemini weekly, tracking brand mention frequency, sentiment polarity, and direct referral traffic from AI search engines.'
      }
    ],
    cta: 'Audit My AI Search Visibility'
  },
  'instagram-seo': {
    title: "Instagram SEO Services | Rank Higher on Instagram",
    h1: "Get Discovered on Instagram Search",
    tagline: "Rank at the top of Instagram search and explore feeds for high-intent queries.",
    description: "Instagram SEO that gets your profile and reels discovered in search — keyword-optimized bios, captions and content systems.",
    hero: "Instagram has evolved into a primary search engine for modern consumers. Millions of high-intent buyers search for products, local services, and solutions directly in the Instagram search bar. We optimize your entire profile, reel metadata, and caption systems so your brand ranks at the top when ideal customers search your niche.",
    problem: "Relying exclusively on 30 random hashtags or hoping the algorithm randomly blesses your Reels is a failing strategy. Without deliberate keyword optimization across your profile name, bio, closed captions, and audio tags, your account remains invisible to searchers looking to buy right now.",
    solution: "We turn your Instagram account into a high-intent search engine funnel. By identifying high-volume search terms, structuring your profile metadata, and implementing semantic caption frameworks, we deliver compounding organic discovery from non-followers every single week.",
    stats: [
      ['3.2x', 'Lift in Non-Follower Reach'],
      ['Top 3', 'Target Search Positions'],
      ['100%', 'Organic Search-Driven Intent'],
      ['Weekly', 'Competitor Keyword Audits'],
    ],
    process: [
      { step: '01', title: 'Search Keyword Research', desc: 'Mining Instagram search suggestion data to uncover the exact terms your buyers type into the search bar.' },
      { step: '02', title: 'Profile Architecture Overhaul', desc: 'Optimizing your handle, searchable name field, bio hook, and category tags for algorithmic indexing.' },
      { step: '03', title: 'Searchable Content Framework', desc: 'Writing direct-response captions and Reel video scripts rich in semantic keywords, closed captions, and topic tags.' },
      { step: '04', title: 'Performance & Rank Tracking', desc: 'Monitoring search impression share, explore traffic percentage, and non-follower profile visits.' },
    ],
    benefits: [
      'Profile keyword optimization: Name field, bio, and categorization engineered for search ranking',
      'Searchable caption systems: Natural semantic keyword integration that feeds Instagram\'s recommendation AI',
      'Reel SEO & alt-text optimization: Audio tagging, text overlay keywords, and accessible metadata',
      'Strategic hashtag & topic categorization: Niche cluster tags that signal relevance to the Explore feed',
      'Inbound keyword intent mapping: Targeting high-intent commercial terms your buyers search for',
      'Monthly Instagram search impressions & organic reach growth reporting',
    ],
    faqs: [
      {
        q: 'How does Instagram SEO work?',
        a: 'Instagram uses computer vision, natural language processing, audio transcription, and metadata indexing to rank search results. By optimizing your name field, bio, captions, spoken video keywords, and on-screen text, your content matches user search queries.'
      },
      {
        q: 'Does Instagram SEO replace hashtags?',
        a: 'Instagram\'s leadership has confirmed that descriptive keywords in captions and bios carry significantly higher ranking weight than broad hashtags. Hashtags still assist with topical categorization, but semantic keywords drive core search discovery.'
      },
      {
        q: 'How quickly do Instagram search rankings update?',
        a: 'Profile name and bio optimizations index within 24 to 48 hours. Searchable Reel content begins accumulating non-follower search impressions over 7 to 30 days as engagement metrics validate relevance.'
      },
      {
        q: 'Can Instagram SEO drive direct inbound leads and sales?',
        a: 'Yes. Search traffic is inherently high-intent: users are actively seeking a solution rather than passively scrolling. When paired with our automated DM appointment setters, searchers convert directly into booked calls.'
      }
    ],
    cta: 'Optimize My Instagram for Search'
  },
  'meta-ads-audit': {
    title: "Free Meta Ads Audit | Find Your Wasted Spend",
    h1: "See Exactly What's Wrong With Your Ads",
    tagline: "Forensic account teardown that identifies wasted spend, creative fatigue, and your 3 biggest ROAS levers.",
    description: "A free, no-fluff audit of your Meta ad account: creative diagnosis, targeting gaps and the 3 fixes with the biggest ROAS upside.",
    hero: "Stop burning ad budget on uncalibrated campaigns. Our forensic Meta Ads Audit provides an uncompromising teardown of your ad accounts, creative performance, attribution tracking, and funnel drop-offs — showing you precisely where ad spend is leaking and the 3 high-leverage fixes to unlock profitable scale.",
    problem: "Most ad accounts suffer from hidden leaks: overlapping custom audiences bidding against each other, degraded attribution from broken Conversions API (CAPI) setups, severe creative fatigue, and ad spend poured into campaigns with negative unit contribution margins.",
    solution: "We perform a deep forensic analysis of your last 90 days of Meta advertising. We inspect CAPI match quality, dissect hook and hold rates on your creatives, audit account structure, and deliver an actionable 3-step blueprint to increase ROAS — 100% free with zero obligation.",
    stats: [
      ['₹0', '100% Free Audit'],
      ['48hrs', 'Delivery Turnaround'],
      ['20-40%', 'Wasted Spend Uncovered'],
      ['3', 'Prioritized ROAS Fixes'],
    ],
    process: [
      { step: '01', title: 'View-Only Access', desc: 'Grant secure, view-only analyst access to your Meta Ads Manager (no billing or edit permissions required).' },
      { step: '02', title: 'Forensic Account Teardown', desc: 'Analyzing tracking match rates, audience cannibalization, creative drop-off curves, and bid efficiency.' },
      { step: '03', title: 'Diagnosis & Levers', desc: 'Calculating wasted ad dollars and formulating the exact 3 adjustments needed to unlock scale.' },
      { step: '04', title: 'Video & Blueprint Delivery', desc: 'Receiving a personalized video breakdown and step-by-step PDF roadmap you can implement immediately.' },
    ],
    benefits: [
      'Full account structure teardown: Campaign architecture, budget allocation (CBO/ABO), and bid strategies',
      'Creative fatigue & scoring: Hook rate (<3s), hold rate, and visual fatigue diagnosis across past 90 days',
      'Audience overlap & tracking check: Meta Conversions API (CAPI) event match quality and pixel deduplication',
      '3 prioritized fixes with the highest immediate ROAS and net contribution margin upside',
      'Unit economics breakdown: Realistic CAC vs Contribution Margin benchmarks for your specific industry',
      '30-minute recorded video walk-through and actionable executive PDF summary',
    ],
    faqs: [
      {
        q: 'Is the Meta ads audit genuinely free?',
        a: 'Yes, 100% free with zero catch or obligation. We do not require credit card details or contracts. If you want us to implement the fixes, great; if you implement them in-house, you keep the full blueprint.'
      },
      {
        q: 'Do I need to share passwords or edit access?',
        a: 'No. You simply grant standard view-only analyst permissions to our Meta Business Manager ID. We cannot edit campaigns, change budgets, or access billing information.'
      },
      {
        q: 'What monthly ad spend level qualifies for the audit?',
        a: 'We perform audits for brands currently spending at least ₹50,000 ($600 USD) per month on Meta ads, ensuring sufficient conversion data for forensic analysis.'
      },
      {
        q: 'What happens after the audit is delivered?',
        a: 'You receive a 15–20 minute custom video walk-through and PDF summary. If you want our team to manage your ad operations and execute the strategy, we can discuss a performance partnership.'
      }
    ],
    cta: 'Claim Free Meta Ads Audit'
  },
  'ai-appointment-setter': {
    title: "AI Appointment Setter | Never Miss a Lead Again",
    h1: "Every Lead Answered in Seconds",
    tagline: "Autonomous AI setter that qualifies buyers and books meetings 24/7 across DMs, web forms, and WhatsApp.",
    description: "An AI setter that answers every DM, call and form in seconds, qualifies prospects and books them straight into your calendar — 24/7.",
    hero: "Every minute a prospect waits for a response, their likelihood of booking a call drops by 80%. Human sales reps sleep, take lunch breaks, and take hours to reply. Our AI Appointment Setter answers every Instagram DM, WhatsApp message, and website inquiry in under 1 second, asks rigorous qualifying questions, and books qualified meetings directly into your calendar 24/7.",
    problem: "Inbound leads cost serious money to acquire. When inquiries sit unaddressed for hours or days, high-value prospects hire a competitor. Human SDR teams are expensive to hire, train, and manage, and manual follow-up consistently drops qualified pipeline.",
    solution: "We build and deploy a dedicated conversational AI setter calibrated to your qualification criteria. The AI setter engages inquiries instantly, conversationalizes objection handling, validates budget and timeline, and seamlessly drops a calendar booking link with automated SMS/email reminders.",
    stats: [
      ['< 1s', 'Response Time'],
      ['24/7/365', 'Zero Downtime'],
      ['14x', 'Faster Than Human SDRs'],
      ['3x', 'More Booked Calls'],
    ],
    process: [
      { step: '01', title: 'ICP & Qualification Logic', desc: 'Mapping your target qualification criteria, deal disqualifiers, objection scripts, and booking protocols.' },
      { step: '02', title: 'Agent Configuration', desc: 'Programming conversational flows, tone of voice, RAG knowledge boundaries, and scheduling links.' },
      { step: '03', title: 'Omnichannel Integration', desc: 'Connecting the AI setter to your Instagram Direct, WhatsApp Cloud API, website forms, and CRM.' },
      { step: '04', title: 'Stress-Testing & Launch', desc: 'Conducting live simulation drills across 100+ edge-case scenarios before pushing the agent live.' },
    ],
    benefits: [
      'Sub-second (<1s) conversational response across Instagram DMs, WhatsApp, SMS, and website forms',
      'Custom qualification scripts: Screening budget, timeline, and decision-maker status against your ICP',
      'Direct calendar booking into Google Calendar, Calendly, or Cal.com with automated reminder notifications',
      'Bi-directional CRM sync with HubSpot, GoHighLevel, Supabase, and custom webhook pipelines',
      'Missed-lead & cold database reactivation sequences that revive old pipeline contacts automatically',
      'Strict anti-hallucination bounds: RAG architecture grounded strictly in your verified company knowledge',
    ],
    faqs: [
      {
        q: 'How does the AI appointment setter interact with leads?',
        a: 'The setter responds conversationally and naturally over chat (WhatsApp, Instagram DM, SMS, or web). It greets the prospect, answers product questions, asks your qualification criteria, and sends a booking link once qualified.'
      },
      {
        q: 'What happens if a lead asks a complex question the AI doesn\'t know?',
        a: 'Our systems use strict fallback bounds. If a prospect asks an out-of-scope question, the AI setter politely acknowledges the question and routes the conversation directly to your human sales rep with a notification.'
      },
      {
        q: 'Does the AI appointment setter reduce meeting no-show rates?',
        a: 'Yes. Upon booking, the AI immediately sends calendar invites and triggers automated, conversational WhatsApp and SMS reminders 24 hours and 1 hour before the scheduled call.'
      },
      {
        q: 'Which CRM platforms and calendar tools are supported?',
        a: 'We integrate with Google Calendar, Microsoft Outlook, Calendly, Cal.com, HubSpot, GoHighLevel, Salesforce, and custom Supabase/PostgreSQL databases.'
      }
    ],
    cta: 'Deploy My AI Appointment Setter'
  }
};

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

function generateServiceHtml(slug, data) {
  return `
    <main style="max-width:1140px;margin:120px auto 80px;padding:0 24px;width:100%;font-family:system-ui,sans-serif;box-sizing:border-box;">
      <a href="/services" style="color:#38bdf8;text-decoration:none;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:6px;">← Back to Services</a>
      <div style="margin-top:24px;margin-bottom:12px;color:#38bdf8;font-size:12.5px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">Social Ninja's Flagship Capability</div>
      <h1 style="font-size:clamp(32px,5vw,54px);font-weight:800;color:#ffffff;line-height:1.15;margin-bottom:16px;letter-spacing:-0.03em;">${data.h1}</h1>
      <p style="font-size:19px;color:#38bdf8;font-weight:500;margin-bottom:20px;line-height:1.4;">${data.tagline}</p>
      <p style="font-size:16px;line-height:1.75;color:#a0a0b0;margin-bottom:40px;max-width:820px;border-left:2px solid rgba(56,189,248,0.4);padding-left:20px;">${data.hero}</p>
      
      <!-- Stats -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:60px;">
        ${data.stats.map(([num, label]) => `
          <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-top:2px solid #38bdf8;border-radius:14px;padding:24px 20px;text-align:center;">
            <div style="font-size:32px;font-weight:800;color:#38bdf8;margin-bottom:6px;line-height:1;">${num}</div>
            <div style="font-size:13px;color:#94a3b8;font-weight:500;">${label}</div>
          </div>
        `).join('')}
      </div>

      <!-- Problem & Solution -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px;margin-bottom:60px;">
        <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-top:2px solid #ef4444;border-radius:16px;padding:32px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#f87171;margin-bottom:12px;">The Cost of Inaction</div>
          <h3 style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:12px;">Why typical strategies stall growth</h3>
          <p style="font-size:14.5px;color:#94a3b8;line-height:1.7;margin:0;">${data.problem}</p>
        </div>
        <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-top:2px solid #38bdf8;border-radius:16px;padding:32px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#38bdf8;margin-bottom:12px;">The Engineered Solution</div>
          <h3 style="font-size:20px;font-weight:700;color:#ffffff;margin-bottom:12px;">How our system scales predictably</h3>
          <p style="font-size:14.5px;color:#94a3b8;line-height:1.7;margin:0;">${data.solution}</p>
        </div>
      </div>

      <!-- What's Included -->
      <div style="margin-bottom:60px;">
        <div style="text-align:center;margin-bottom:32px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">WHAT'S INCLUDED</span>
          <h2 style="font-size:32px;font-weight:800;color:#ffffff;margin-top:16px;margin-bottom:0;">Everything included in your engagement.</h2>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;">
          ${data.benefits.map(b => `
            <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:20px 22px;color:#d0d0e0;font-size:14.5px;line-height:1.5;display:flex;align-items:flex-start;gap:12px;">
              <span style="color:#38bdf8;font-weight:700;font-size:16px;">✓</span>
              <span>${b}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Process -->
      ${data.process && data.process.length > 0 ? `
        <div style="margin-bottom:60px;">
          <div style="text-align:center;margin-bottom:32px;">
            <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">THE PROCESS</span>
            <h2 style="font-size:32px;font-weight:800;color:#ffffff;margin-top:16px;margin-bottom:0;">How we execute and scale.</h2>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px;">
            ${data.process.map(p => `
              <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:24px;">
                <div style="font-size:24px;font-weight:800;color:#38bdf8;margin-bottom:10px;">${p.step}</div>
                <h3 style="font-size:18px;font-weight:700;color:#ffffff;margin-bottom:8px;margin-top:0;">${p.title}</h3>
                <p style="font-size:14px;color:#94a3b8;line-height:1.6;margin:0;">${p.desc}</p>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Verified Case Study Outcomes -->
      ${serviceToCaseStudiesMap[slug] && serviceToCaseStudiesMap[slug].length > 0 ? `
        <div style="margin-bottom:60px;">
          <div style="text-align:center;margin-bottom:32px;">
            <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">PROOF &amp; PLAYBOOKS</span>
            <h2 style="font-size:32px;font-weight:800;color:#ffffff;margin-top:16px;margin-bottom:0;">Real Results, Clearly Labelled.</h2>
            <p style="font-size:15px;color:#94a3b8;margin-top:10px;">A real client result, plus sample playbooks (marked as such) showing how we'd apply ${data.title} to a brand like yours.</p>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;">
            ${serviceToCaseStudiesMap[slug].map(cs => `
              <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-radius:18px;padding:28px;display:flex;flex-direction:column;justify-content:space-between;gap:18px;">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
                    <span style="color:#38bdf8;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;background:rgba(56,189,248,0.1);padding:3px 10px;border-radius:999px;">${cs.category}</span>
                    <span style="font-size:11.5px;color:${cs.sample ? '#fbbf24' : '#64748b'};">${cs.sample ? 'Sample Playbook' : 'Client Result'}</span>
                  </div>
                  <h3 style="font-size:20px;color:#ffffff;margin:0 0 10px;font-weight:800;">${cs.client}</h3>
                  <div style="display:flex;align-items:baseline;gap:8px;margin:12px 0;">
                    <span style="font-size:34px;font-weight:900;color:#38bdf8;line-height:1;">${cs.metric}</span>
                    <span style="font-size:13.5px;color:#94a3b8;font-weight:600;">${cs.metricLabel}</span>
                  </div>
                </div>
                <a href="/case-studies/${cs.slug}" style="display:inline-block;text-align:center;background:rgba(255,255,255,0.05);color:#ffffff;border:1px solid rgba(255,255,255,0.12);padding:12px 18px;border-radius:8px;text-decoration:none;font-size:13.5px;font-weight:700;">${cs.sample ? 'Read the Playbook' : 'Read the Case Study'} →</a>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <!-- FAQ Section -->
      <div style="max-width:800px;margin:0 auto 60px;width:100%;">
        <div style="text-align:center;margin-bottom:32px;">
          <span style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#38bdf8;background:rgba(56,189,248,0.1);border:1px solid rgba(56,189,248,0.25);padding:6px 14px;border-radius:999px;">FREQUENTLY ASKED QUESTIONS</span>
          <h2 style="font-size:30px;font-weight:800;color:#ffffff;margin-top:16px;margin-bottom:0;">Common questions about this service.</h2>
        </div>
        <div style="display:flex;flex-direction:column;gap:14px;">
          ${data.faqs.map(faq => `
            <div style="background:#0e121d;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:24px;">
              <h3 style="font-size:17px;font-weight:700;color:#ffffff;margin-top:0;margin-bottom:10px;">${faq.q}</h3>
              <p style="font-size:14.5px;color:#94a3b8;line-height:1.7;margin:0;">${faq.a}</p>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- CTA -->
      <div style="background:linear-gradient(135deg,#0e121d 0%,#121826 100%);border:1px solid rgba(56,189,248,0.25);border-radius:20px;padding:56px 32px;text-align:center;">
        <h2 style="font-size:32px;font-weight:800;color:#ffffff;margin-bottom:16px;">Ready to engineer predictable growth?</h2>
        <p style="font-size:16px;color:#94a3b8;margin-bottom:28px;max-width:520px;margin-left:auto;margin-right:auto;line-height:1.6;">Schedule a confidential 30-minute growth roadmap session. We will audit your current acquisition funnels and present a concrete execution strategy.</p>
        <a href="/contact" style="display:inline-block;background:#1F4B99;color:#ffffff;font-size:15px;font-weight:700;padding:14px 36px;border-radius:8px;text-decoration:none;">${data.cta} →</a>
      </div>
    </main>
  `;
}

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

  // CRITICAL: Replace the empty React root div with rich static HTML body for SEO crawlers and AdSense reviewers
  const wrappedHtml = wrapInLayout(contentBodyHtml);
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', `<div id="root">${wrappedHtml}</div>`);
  } else {
    html = html.replace(
      /<div id="root">[\s\S]*?<\/div>(?=\s*<script)/i,
      `<div id="root">${wrappedHtml}</div>`
    );
  }

  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

// Dynamic routes list helper for index loop
const routes = {
  '': {
    title: "AI Performance Marketing Agency | Social Ninja's",
    description: "We build AI lead pipelines, run Meta & Google ads, and automate content for growing brands. Book a free strategy session."
  },
  'services': {
    title: "Digital Marketing Services | AI, Ads, Content & SEO",
    description: "Explore Social Ninja's growth services: AI sales automation, Meta & Google ads, content production, SEO and web systems engineered for revenue."
  },
  'about': {
    title: "About Us | AI Growth Agency for Global Brands",
    description: "Social Ninja's is an AI-powered performance marketing agency founded in Bangalore in 2022, building ads, content and AI lead systems for brands in India and abroad."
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
    title: "Case Studies & Playbooks | Social Ninja's",
    description: "A real client result (12 luxury cars sold in 90 days from Instagram) plus sample playbooks showing how we approach D2C and restaurant growth."
  },
  'blog': {
    title: "Blog | AI Marketing & Performance Growth Insights",
    description: "Playbooks on AI sales automation, Meta ads, GEO and content systems from the Social Ninja's team. Practical growth insights, no fluff."
  },
  'contact': {
    title: "Book a Free Growth Strategy Session | Social Ninja's",
    description: "Book a 15-minute growth strategy session. We'll audit your funnels and outline an AI-powered action plan for your brand.",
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
    title: "High-Retention Reels Studio & Samples | Social Ninja's",
    description: "Explore high-retention vertical Reels edited for aesthetic clinics, interior designers, and modern brands. Start the $200 4-Reel Growth Trial."
  }
};

// ── Execute Prerendering ──
console.log('Starting static route pre-rendering for SPA...');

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
    if (route === 'case-studies') {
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
    if (route === 'blog') {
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
for (const [slug, data] of Object.entries(servicesPrerenderData)) {
  try {
    const route = `services/${slug}`;
    const serviceHtml = generateServiceHtml(slug, data);

    const serviceSchema = {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": data.title,
      "description": data.description,
      "provider": {
        "@type": "Organization",
        "name": "Social Ninja's",
        "url": "https://socialninjas.in"
      }
    };

    const faqSchema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": data.faqs.map(f => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": f.a
        }
      }))
    };

    prerenderRoute(route, {
      title: data.title,
      description: data.description,
      schemas: [serviceSchema, faqSchema]
    }, serviceHtml);

    console.log(`✓ Pre-rendered: /${route} (Complete body & schemas written)`);
  } catch (err) {
    console.error(`✗ Failed to pre-render service page: /services/${slug}`, err.message);
  }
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
    { loc: 'https://socialninjas.in/', lastmod: '2026-09-29', changefreq: 'weekly', priority: '1.0' },
    { loc: 'https://socialninjas.in/services', lastmod: '2026-09-29', changefreq: 'weekly', priority: '0.8' },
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
