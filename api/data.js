import crypto from 'crypto';

// data.js — Unified API for blogs and leads
// Blogs: Upstash KV (fast, tiny data)
// Leads: Supabase CRM (structured, queryable)

const KV_URL   = process.env.KV_REST_API_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN;

// ── Admin Auth Helper ─────────────────────────────────────────────────
// Server-only secret. Never add a hardcoded fallback or a VITE_ variable here:
// this repo is public and VITE_ values are bundled into the browser JS.
const ADMIN_KEY = process.env.ADMIN_API_KEY || process.env.ADMIN_PASSWORD || '';

function isAuthorizedAdmin(req) {
  if (!ADMIN_KEY) {
    console.warn('[api/data] Warning: ADMIN_API_KEY / ADMIN_PASSWORD is not set in environment.');
    return false;
  }
  const authHeader = req.headers.authorization || req.headers.Authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const customHeader = req.headers['x-admin-key'] || req.headers['x-admin-password'];
  const token = bearerToken || customHeader;
  if (!token) return false;

  try {
    const bufToken = Buffer.from(token, 'utf8');
    const bufKey = Buffer.from(ADMIN_KEY, 'utf8');
    return bufToken.length === bufKey.length && crypto.timingSafeEqual(bufToken, bufKey);
  } catch (_) {
    return false;
  }
}

// ── Who is asking ─────────────────────────────────────────────────────
// The owner signs in with ADMIN_API_KEY and can do everything. Each team member has a login of their own,
// "sn-<id>-<secret>", limited to the parts ticked for them. Only a hash of it is stored, in task_log:
// task_id = "user:<id>:<json>", day_key = "team".
const PARTS = ['sales', 'marketing', 'clients', 'money'];
const sha256 = t => crypto.createHash('sha256').update(t).digest('hex');
const tokenOf = req => {
  const h = req.headers.authorization || req.headers.Authorization || '';
  return String((h.startsWith('Bearer ') ? h.slice(7).trim() : '') || req.headers['x-admin-key'] || req.headers['x-admin-password'] || '');
};

async function teamRows() {
  const r = await rest('task_log?select=task_id,completed_at&day_key=eq.team&order=completed_at.desc&limit=1000');
  if (!r.ok) throw new Error('Could not load the team');
  const seen = new Set();
  const out = [];
  for (const row of await r.json()) {
    const m = row.task_id.match(/^user:([a-z0-9]+):([\s\S]*)$/);
    if (!m || seen.has(m[1])) continue; // newest wins
    seen.add(m[1]);
    try { out.push({ ...JSON.parse(m[2]), id: m[1] }); } catch { /* skip a damaged row */ }
  }
  return out;
}

async function identify(req) {
  if (isAuthorizedAdmin(req)) return { id: 'owner', name: 'Nazim', owner: true, parts: PARTS };
  const token = tokenOf(req);
  const m = token.match(/^sn-([a-z0-9]{1,20})-[a-z0-9]{20,}$/);
  if (!m || !CRM_KEY) return null;
  const user = (await teamRows()).find(u => u.id === m[1]);
  if (!user || !user.active || !user.hash) return null;
  const a = Buffer.from(sha256(token)), b = Buffer.from(user.hash);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return { id: user.id, name: user.name, owner: false, parts: user.parts || [] };
}

// ── Supabase CRM helpers ──────────────────────────────────────────────
const CRM_URL = process.env.SUPABASE_CRM_URL || process.env.SUPABASE_URL || 'https://mocqyvmntemsnmdusjcy.supabase.co';
const CRM_KEY = process.env.SUPABASE_CRM_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

const rest = (path, init = {}) => fetch(`${CRM_URL}/rest/v1/${path}`, {
  ...init, headers: { apikey: CRM_KEY, Authorization: `Bearer ${CRM_KEY}`, 'Content-Type': 'application/json', ...(init.headers || {}) }
});

// Supabase returns at most 1,000 rows at a time, so long lists are read page by page.
async function restAll(path) {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const r = await rest(`${path}&limit=1000&offset=${offset}`);
    if (!r.ok) throw new Error(await r.text());
    const rows = await r.json();
    out.push(...rows);
    if (rows.length < 1000) return out;
  }
}

// Keeps one task_log row per prefix + period. Saves the new row before dropping older ones,
// so a failure never loses the record. value null removes it. Returns an error text or null.
async function replaceLog(prefix, value, period) {
  let keep = '';
  if (value !== null) {
    const r = await rest('task_log', {
      method: 'POST', headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ task_id: prefix + value, day_key: period, completed_at: new Date().toISOString() })
    });
    if (!r.ok) return await r.text();
    keep = `&id=neq.${(await r.json())[0].id}`;
  }
  const d = await rest(`task_log?day_key=eq.${period}&task_id=like.${encodeURIComponent(prefix)}*${keep}`, { method: 'DELETE' });
  return !d.ok && value === null ? await d.text() : null;
}

const istDay = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const istShort = () => new Date().toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' });
const isAppLead = l => /fitninja|membership/i.test(l.source || '') || ['active member', 'paid pro member', 'cancelled'].includes((l.status || '').toLowerCase());

async function crmGet(table, options = {}) {
  if (!CRM_URL || !CRM_KEY) {
    console.warn('[api/data] crmGet skipped: SUPABASE_SERVICE_ROLE_KEY not configured.');
    return null;
  }
  try {
    let url = `${CRM_URL}/rest/v1/${table}?`;
    if (options.filter)   url += `${options.filter}&`;
    if (options.order)    url += `order=${options.order}&`;
    if (options.limit)    url += `limit=${options.limit}&`;
    url += 'select=*';
    const r = await fetch(url, {
      headers: { 'apikey': CRM_KEY, 'Authorization': `Bearer ${CRM_KEY}` }
    });
    if (!r.ok) { console.error('crmGet error:', await r.text()); return null; }
    return await r.json();
  } catch(e) { console.error('crmGet exception:', e); return null; }
}

async function crmUpsert(table, body, conflictCol = 'id') {
  if (!CRM_URL || !CRM_KEY) return false;
  try {
    const r = await fetch(`${CRM_URL}/rest/v1/${table}?on_conflict=${conflictCol}`, {
      method: 'POST',
      headers: {
        'apikey': CRM_KEY,
        'Authorization': `Bearer ${CRM_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify(body)
    });
    if (!r.ok) { console.error('crmUpsert error:', await r.text()); return false; }
    return true;
  } catch(e) { console.error('crmUpsert exception:', e); return false; }
}

async function crmPatch(table, colName = 'id', val, updates) {
  if (!CRM_URL || !CRM_KEY) return false;
  try {
    const r = await fetch(`${CRM_URL}/rest/v1/${table}?${colName}=eq.${val}`, {
      method: 'PATCH',
      headers: {
        'apikey': CRM_KEY,
        'Authorization': `Bearer ${CRM_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(updates)
    });
    if (!r.ok) { console.error('crmPatch error:', await r.text()); return false; }
    const data = await r.json();
    return data && data.length > 0 ? data[0] : true;
  } catch(e) { console.error('crmPatch exception:', e); return false; }
}

async function crmDelete(table, colName = 'id', val) {
  if (!CRM_URL || !CRM_KEY) return false;
  try {
    const r = await fetch(`${CRM_URL}/rest/v1/${table}?${colName}=eq.${val}`, {
      method: 'DELETE',
      headers: {
        'apikey': CRM_KEY,
        'Authorization': `Bearer ${CRM_KEY}`
      }
    });
    if (!r.ok) { console.error('crmDelete error:', await r.text()); return false; }
    return true;
  } catch(e) { console.error('crmDelete exception:', e); return false; }
}
// ──────────────────────────────────────────────────────────────────────

async function kvGet(key) {
  if (!KV_URL || !KV_TOKEN) return null;
  try {
    const r = await fetch(`${KV_URL}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${KV_TOKEN}` }
    });
    const d = await r.json();
    return d.result ? JSON.parse(d.result) : null;
  } catch { return null; }
}

async function kvSet(key, value) {
  if (!KV_URL || !KV_TOKEN) return false;
  try {
    await fetch(`${KV_URL}/set/${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${KV_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: JSON.stringify(value) })
    });
    return true;
  } catch { return false; }
}

// Seed blogs — shown until admin creates real ones
const SEED_BLOGS = [
  {
    id: 'ai-lead-response',
    title: 'Why 70% of Your Leads Are Going Cold (And How AI Fixes It in 60 Seconds)',
    excerpt: 'The average company takes 47 hours to respond to a new lead. Your competitor responds in under 1 second. Here\'s how to close that gap with AI.',
    content: `## The Lead Response Problem\n\nEvery day, your sales team is losing deals they don't even know exist.\n\nResearch from Harvard Business Review shows that companies who respond to leads within 1 hour are **7× more likely to qualify** that lead. Yet the average response time across industries is still 47 hours.\n\nThat's 47 hours of your prospect talking to your competition.\n\n## Why Traditional Follow-Up Fails\n\n1. **Human bandwidth is finite.** Your sales team can't be available 24/7.\n2. **Leads come in at unpredictable times.** Most B2C leads submit outside business hours.\n3. **Manual processes create inconsistency.** Not every lead gets the same quality of follow-up.\n\n## The AI Solution\n\nModern AI sales agents solve all three problems simultaneously:\n\n- **Instant response** — Under 1 second, 24/7, 365 days\n- **Consistent qualification** — Every lead gets the same high-quality questions\n- **Automatic booking** — Qualified leads land directly in your calendar\n\n## What This Looks Like in Practice\n\nOne of our clients in the fitness industry was manually following up with 50+ leads per day. Their close rate was 8%. After deploying an AI qualification agent:\n\n- Response time: 47 hours → 0.8 seconds\n- Qualified leads per week: 12 → 34\n- Close rate: 8% → 21%\n\nThe system didn't replace their sales team. It made their sales team 3× more effective by ensuring they only spoke to people who were actually ready to buy.\n\n## How to Get Started\n\nDeploying an AI sales agent doesn't require technical knowledge. The key is:\n\n1. Map your current qualification questions\n2. Define what a "qualified lead" looks like\n3. Set your calendar availability\n4. Let the agent handle the rest\n\nAt Social Ninja's, we build and deploy these systems for brands in 7–10 days. [Book a free demo](#contact) to see exactly how it would work for your business.`,
    author: 'Social Ninja\'s Team',
    category: 'AI & Automation',
    readTime: '5 min read',
    publishedAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    slug: 'ai-lead-response'
  },
  {
    id: 'posting-frequency-myth',
    title: 'The Content Trap: Why Posting More Is Killing Your Engagement',
    excerpt: 'Most brands are posting 7 times a week and seeing 0.3% engagement. The solution isn\'t more content — it\'s smarter content backed by live trend data.',
    content: `## The Posting Frequency Myth\n\nEvery social media "guru" tells you to post every day. Multiple times. Consistency is key, they say.\n\nBut here's what the data actually shows:\n\nThe top 10% of Instagram accounts by engagement post an average of **3.2 times per week** — not 7. They win on *quality and timing*, not volume.\n\n## Why More Often = Less Reach\n\nPlatform algorithms are smarter than most marketers give them credit for. They track:\n\n- **Save rate** — Are people bookmarking your content?\n- **Share rate** — Are people sending it to friends?\n- **Watch time** — Are people watching your Reels to the end?\n- **Comment quality** — Are people having real conversations?\n\nWhen you post mediocre content to "stay consistent," you teach the algorithm that your content isn't worth amplifying. Your reach quietly shrinks — and you don't even notice until it's too late.\n\n## What Actually Drives Reach in 2026\n\n### 1. Trend Timing\nPosting about a topic 48 hours after it peaks gets you 60% less reach than posting during the rising phase. This requires live research — not a content calendar built 4 weeks ago.\n\n### 2. Platform-Native Hooks\nInstagram hooks are different from LinkedIn hooks, which are different from YouTube hooks. Generic captions that "work everywhere" actually work nowhere.\n\n### 3. Content Memory\nYour audience follows you because they trust your perspective. If you post the same angle twice, they disengage — and you never get a second chance at that first impression.\n\n## The Better Approach\n\nPost 3 times per week. But:\n\n- Research what's trending in your exact niche **this week**\n- Write platform-native copy with hooks that stop the scroll\n- Track which angles resonate and never repeat them\n\nThis is how we help modern brands scale organically — live trend research before every campaign, creative angle testing, and platform-specific writing for every format.\n\n[Book a free organic strategy call →](/contact)`,
    author: 'Social Ninja\'s Team',
    category: 'Content Strategy',
    readTime: '4 min read',
    publishedAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    slug: 'posting-frequency-myth'
  },
  {
    id: 'roas-myth',
    title: 'ROAS is a Vanity Metric (Here\'s What to Track Instead)',
    excerpt: 'A 4× ROAS sounds impressive. But if your margins are 25%, you\'re losing money. Here\'s the metric framework that actually tells you if your ads are working.',
    content: `## The Problem With ROAS\n\nReturn on Ad Spend (ROAS) is the metric every agency reports. "We achieved 4× ROAS this month!" Sounds great.\n\nBut here's the math that most agencies don't show you:\n\n- Ad spend: ₹1,00,000\n- Revenue generated: ₹4,00,000 (4× ROAS ✓)\n- Cost of goods: ₹2,40,000 (60% COGS)\n- **Gross profit: ₹1,60,000**\n- **Net profit after ad spend: ₹60,000**\n\nYou spent ₹1 lakh to make ₹60k net. That's a 60% return on ad spend — not 400%.\n\nThis is why brands with "great ROAS" sometimes feel like they're always broke.\n\n## The Metrics That Actually Matter\n\n### 1. MER (Marketing Efficiency Ratio)\nTotal revenue ÷ Total marketing spend (across all channels). This is the number that matters for business health.\n\n### 2. nCAC (New Customer Acquisition Cost)\nHow much does it cost to acquire one *new* customer? This tells you if your ads are truly growing the business or just recirculating existing demand.\n\n### 3. LTV:CAC Ratio\nIf your customer lifetime value is ₹15,000 and your CAC is ₹3,000, you have a 5:1 ratio — healthy and scalable. Below 3:1 means your business model needs work before scaling ads.\n\n### 4. Contribution Margin per Order\n(Revenue - COGS - Variable shipping - Ad spend) ÷ Orders. This is your true per-order profitability.\n\n## Building a Proper Reporting Dashboard\n\nWe build these dashboards for every client. The key is connecting:\n\n- Your ad platforms (Meta, Google)\n- Your backend revenue data (Shopify, CRM)\n- Your actual COGS and margins\n\nWhen these are connected, you can see the truth — and make decisions that actually grow your business.\n\n**The brands that win at paid media aren't the ones with the highest ROAS. They're the ones who know their real numbers.**\n\n[Book a free revenue audit →](/contact)`,
    author: 'Social Ninja\'s Team',
    category: 'Performance Marketing',
    readTime: '6 min read',
    publishedAt: new Date(Date.now() - 21 * 86400000).toISOString(),
    slug: 'roas-myth'
  }
];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, apikey, x-admin-key, x-admin-password');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const resource = req.query.resource;
  const id       = req.query.id || req.query.clientId;

  // Public requests (blog, website forms) carry no key and stay anonymous.
  let me = null;
  if (tokenOf(req)) {
    try { me = await identify(req); }
    catch { return res.status(503).json({ error: 'Could not check your login. Try again.' }); }
  }
  const can = part => !!me && (me.owner || me.parts.includes(part));
  const deny = () => me
    ? res.status(403).json({ error: 'Your login does not open this part' })
    : res.status(401).json({ error: 'Unauthorized: Admin authentication required' });

  // ── BLOGS ─────────────────────────────────────────────────────
  if (resource === 'blogs') {

    if (req.method === 'GET') {
      // Single post
      if (id) {
        const stored = await kvGet('sn_blogs');
        const all = stored || SEED_BLOGS;
        const post = all.find(b => b.id === id || b.slug === id);
        if (!post) return res.status(404).json({ error: 'Not found' });
        return res.json(post);
      }
      // All posts
      const stored = await kvGet('sn_blogs');
      const all = stored || SEED_BLOGS;
      // Return without full content for list view
      const list = all.map(({ content: _, ...rest }) => rest);
      return res.json(list.sort((a,b) => new Date(b.publishedAt) - new Date(a.publishedAt)));
    }

    if (req.method === 'POST') {
      if (!isAuthorizedAdmin(req)) {
        return res.status(401).json({ error: 'Unauthorized: Admin authentication required' });
      }
      const body = req.body;
      if (!body.title) return res.status(400).json({ error: 'Title required' });
      const stored = await kvGet('sn_blogs') || [...SEED_BLOGS];
      const newPost = {
        id: body.id || `post-${Date.now()}`,
        slug: body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),
        title: body.title,
        excerpt: body.excerpt || body.title,
        content: body.content || '',
        author: body.author || "Social Ninja's Team",
        category: body.category || 'Insights',
        readTime: body.readTime || '3 min read',
        publishedAt: body.publishedAt || new Date().toISOString(),
      };
      // Upsert
      const idx = stored.findIndex(b => b.id === newPost.id);
      if (idx >= 0) stored[idx] = newPost; else stored.unshift(newPost);
      await kvSet('sn_blogs', stored);
      return res.status(201).json(newPost);
    }

    if (req.method === 'DELETE') {
      if (!isAuthorizedAdmin(req)) {
        return res.status(401).json({ error: 'Unauthorized: Admin authentication required' });
      }
      if (!id) return res.status(400).json({ error: 'id required' });
      const stored = await kvGet('sn_blogs') || [...SEED_BLOGS];
      const updated = stored.filter(b => b.id !== id);
      await kvSet('sn_blogs', updated);
      return res.json({ success: true });
    }
  }

  // ── LEADS (Supabase CRM) ─────────────────────────────────────
  if (resource === 'leads') {
    if (req.method === 'GET') {
      if (!can('sales')) return deny();
      try {
        const [rows, who] = await Promise.all([
          restAll('leads?select=*&order=created_at.desc,id.asc'),
          restAll('task_log?select=task_id,completed_at&day_key=eq.leadwho&order=completed_at.asc,id.asc')
        ]);
        const handler = {};
        for (const w of who) { const m = w.task_id.match(/^lead:([^:]+):(.+)$/); if (m) handler[m[1]] = m[2]; } // newest wins
        return res.json(rows.filter(l => me.owner || !isAppLead(l)).map(l => ({ ...l, handled_by: handler[l.id] || null })));
      } catch (e) {
        console.error('leads GET failed:', e);
        return res.status(500).json({ error: 'Could not load the leads. Try again.' });
      }
    }
    if (req.method === 'PATCH') {
      if (!can('sales')) return deny();
      const targetId = id || req.body?.id;
      if (!targetId) return res.status(400).json({ error: 'id required for PATCH' });
      
      const allowedFields = ['status', 'notes', 'next_follow_up', 'follow_up_notes', 'message', 'company', 'website', 'phone', 'email', 'name', 'source'];
      const updates = {};
      for (const f of allowedFields) {
        if (req.body && req.body[f] !== undefined) updates[f] = req.body[f];
      }
      if (req.body && req.body.nextFollowUp !== undefined && updates.next_follow_up === undefined) updates.next_follow_up = req.body.nextFollowUp;
      if (req.body && req.body.followUpNotes !== undefined && updates.follow_up_notes === undefined) updates.follow_up_notes = req.body.followUpNotes;

      // append_note adds to the notes as they are now, so two people (or Muse) never overwrite each other.
      const line = String(req.body?.append_note || '').trim();
      if (line || !me.owner) {
        const rows = await crmGet('leads', { filter: `id=eq.${encodeURIComponent(targetId)}`, limit: 1 });
        if (!rows) return res.status(500).json({ error: 'Could not load the lead. Try again.' });
        if (!rows.length || (!me.owner && isAppLead(rows[0]))) return res.status(404).json({ error: 'Lead not found' });
        if (!me.owner) delete updates.notes; // team members add to the notes, they never replace them
        if (line) updates.notes = `${rows[0].notes || ''}\n[${istShort()} · ${me.name}] ${line}`.trim();
      }
      const handledBy = req.body?.handled_by;
      if (handledBy !== undefined && handledBy !== null && !/^[a-z0-9]{1,20}$/.test(handledBy)) return res.status(400).json({ error: 'bad person' });

      let result = true;
      if (Object.keys(updates).length) {
        result = await crmPatch('leads', 'id', encodeURIComponent(targetId), updates);
        if (!result) return res.status(500).json({ error: 'Failed to update lead' });
      }
      if (handledBy !== undefined) {
        const failed = await replaceLog(`lead:${targetId}:`, handledBy, 'leadwho');
        if (failed) return res.status(500).json({ error: 'Saved, but not who handles it' });
      }
      return res.json({ success: true, updated: result });
    }
    if (req.method === 'POST') {
      const body = req.body || {};
      const targetId = id || body.id;

      // Partial update scenario (e.g. updating status, notes, or follow up) - requires Admin auth
      if (targetId && (body._action === 'update' || (!body.name && can('sales')))) {
        if (!can('sales')) return deny();
        const allowedFields = ['status', 'notes', 'next_follow_up', 'follow_up_notes', 'message', 'company', 'website', 'phone', 'email', 'name', 'source'];
        const updates = {};
        for (const f of allowedFields) {
          if (body[f] !== undefined) updates[f] = body[f];
        }
        if (body.nextFollowUp !== undefined && updates.next_follow_up === undefined) updates.next_follow_up = body.nextFollowUp;
        if (body.followUpNotes !== undefined && updates.follow_up_notes === undefined) updates.follow_up_notes = body.followUpNotes;

        if (!me.owner) {
          const rows = await crmGet('leads', { filter: `id=eq.${encodeURIComponent(targetId)}`, limit: 1 });
          if (!rows?.length || isAppLead(rows[0])) return res.status(404).json({ error: 'Lead not found' });
          delete updates.notes;
        }
        const result = await crmPatch('leads', 'id', encodeURIComponent(targetId), updates);
        if (!result) return res.status(500).json({ error: 'Failed to update lead' });
        return res.json({ success: true, updated: result });
      }

      // Public website forms, and anyone without Sales, can only add a new lead. They never read, match or
      // change a saved one, and cannot choose its id, stage, notes or follow-up date.
      if (!can('sales')) {
        if (body._action === 'manual') return deny();
        const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '') || null;
        const row = {
          id: `lead_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
          name: clip(body.name, 120) || 'Anonymous Prospect', email: clip(body.email, 200) || 'lead@socialninjas.in',
          phone: clip(body.phone, 40), company: clip(body.company, 120), website: clip(body.website, 300),
          message: clip(body.message, 3000), source: clip(body.source, 80) || 'main-contact-page', status: 'New Inbound'
        };
        if (!clip(body.name, 120) && !clip(body.email, 200) && !clip(body.phone, 40)) return res.status(400).json({ error: 'Name, email or phone is required' });
        const saved = await rest('leads', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) }).catch(() => null);
        if (!saved?.ok) return res.status(500).json({ error: 'Failed to save lead' });
        return res.status(201).json({ success: true, id: row.id });
      }

      // Complete lead creation/upsert with deduplication & status protection (signed in only)
      // Leads Nazim types into HQ: never merged by name alone, and a real match is reported instead of merged.
      // Team members always use this path; only the owner key can merge into a saved lead.
      const isManual = body._action === 'manual' || !me.owner;
      let existingLead = null;
      if (body.website) {
        const rows = await crmGet('leads', { filter: `website=eq.${encodeURIComponent(body.website)}`, limit: 1 });
        if (rows && rows.length > 0) existingLead = rows[0];
      }
      if (!existingLead && body.email && !body.email.includes('@instagram.lead') && !body.email.includes('@reddit.lead')) {
        const rows = await crmGet('leads', { filter: `email=eq.${encodeURIComponent(body.email)}`, limit: 1 });
        if (rows && rows.length > 0) existingLead = rows[0];
      }
      if (!existingLead && body.name && !isManual) {
        const rows = await crmGet('leads', { filter: `name=eq.${encodeURIComponent(body.name)}`, limit: 1 });
        if (rows && rows.length > 0) existingLead = rows[0];
      }

      // A typed-in lead is always a new row, so it can never land on top of a saved one.
      if (isManual && body.id && (await crmGet('leads', { filter: `id=eq.${encodeURIComponent(body.id)}`, limit: 1 }))?.length !== 0) {
        return res.status(409).json({ error: 'Could not add this lead. Try again.' });
      }
      if (existingLead && isManual) {
        if (!me.owner && isAppLead(existingLead)) return res.status(409).json({ error: 'This person is already saved elsewhere. Ask Nazim.' });
        return res.status(409).json({ error: `Already saved as "${existingLead.name}" (${existingLead.status || 'no stage'})` });
      }
      if (existingLead) {
        // PRESERVE touched/progressed status: do not overwrite touched status with 'New Inbound' or 'NEW LEAD'
        const existingStatus = existingLead.status;
        const incomingStatus = body.status || 'New Inbound';
        const isProgressed = existingStatus && !['new inbound', 'new lead', 'new'].includes(existingStatus.toLowerCase());

        let mergedNotes = existingLead.notes || '';
        if (body.notes && (!mergedNotes || !mergedNotes.includes(body.notes))) {
          mergedNotes = mergedNotes ? `${mergedNotes}\n\n${body.notes}` : body.notes;
        }

        const updates = {
          status: isProgressed ? existingStatus : incomingStatus,
          notes: mergedNotes || body.notes || existingLead.notes,
          next_follow_up: existingLead.next_follow_up || body.nextFollowUp || body.next_follow_up || null,
          follow_up_notes: existingLead.follow_up_notes || body.followUpNotes || body.follow_up_notes || null,
          phone: body.phone || existingLead.phone,
          company: body.company || existingLead.company,
          message: body.message || existingLead.message,
        };

        const result = await crmPatch('leads', 'id', existingLead.id, updates);
        if (!result) return res.status(500).json({ error: 'Failed to update existing lead' });
        return res.json({ success: true, updated: result, deduped: true, id: existingLead.id });
      }

      const leadRow = {
        id: body.id || `lead_${Date.now()}`,
        name: body.name || 'Anonymous Prospect',
        email: body.email || 'lead@socialninjas.in',
        phone: body.phone || null,
        company: body.company || null,
        website: body.website || null,
        message: body.message || null,
        source: body.source || 'main-contact-page',
        status: body.status || 'New Inbound',
        next_follow_up: body.nextFollowUp || body.next_follow_up || null,
        follow_up_notes: body.followUpNotes || body.follow_up_notes || null,
        notes: body.notes || null
      };
      const ok = await crmUpsert('leads', leadRow, 'id');
      if (!ok) return res.status(500).json({ error: 'Failed to save lead' });
      return res.status(201).json({ success: true, lead: leadRow });
    }
    if (req.method === 'DELETE') {
      if (!me?.owner) return deny();
      if (!id) return res.status(400).json({ error: 'id required' });
      const ok = await crmDelete('leads', 'id', id);
      if (!ok) return res.status(500).json({ error: 'Failed to delete lead' });
      return res.json({ success: true });
    }
  }

  // ── SCRIPTS (Supabase CRM) ──────────────────────────────────
  if (resource === 'scripts') {
    if (!isAuthorizedAdmin(req)) {
      return res.status(401).json({ error: 'Unauthorized: Admin authentication required' });
    }
    if (req.method === 'GET') {
      const rows = await crmGet('scripts', { order: 'created_at.desc' });
      return res.json(rows || []);
    }
    if (req.method === 'POST') {
      const body = req.body || {};
      const scriptRow = {
        id: body.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `sc_${Date.now()}`),
        profile: body.profile || body.brand || 'Social Ninjas',
        topic: body.topic || 'Untitled Script',
        yt_title: body.yt_title || body.ytTitle || body.title || '',
        hook: body.hook || '',
        section1: body.section1 || '',
        section2: body.section2 || '',
        section3: body.section3 || '',
        cta: body.cta || '',
        caption: body.caption || '',
        status: body.status || 'ready',
        created_at: body.created_at || new Date().toISOString()
      };
      const ok = await crmUpsert('scripts', scriptRow, 'id');
      if (!ok) return res.status(500).json({ error: 'Failed to save script' });
      return res.status(201).json({ success: true, script: scriptRow });
    }
    if (req.method === 'DELETE') {
      if (!id) return res.status(400).json({ error: 'id required' });
      await crmDelete('scripts', 'id', id);
      return res.json({ success: true });
    }
  }

  // ── HQ WORKSPACE (admin only): post queue, agency clients, daily checklist ──
  if (['me', 'team', 'queue', 'clients', 'clientlog', 'tasklog', 'todos'].includes(resource)) {
    if (!me) return deny();
    if (!CRM_KEY) return res.status(500).json({ error: 'CRM key not configured' });
    const isoDay = /^\d{4}-\d{2}-\d{2}$/;
    const body = req.body || {};

    // Who am I, what can I open, and who can work be given to.
    if (resource === 'me' && req.method === 'GET') {
      const team = await teamRows().catch(() => []);
      if (!me.owner) {
        const seen = `task_log?day_key=eq.${istDay()}&task_id=eq.${encodeURIComponent(`${me.id}~seen`)}`;
        const r = await rest(`${seen}&select=id&limit=1`);
        if (r.ok && !(await r.json()).length) {
          await rest('task_log', { method: 'POST', body: JSON.stringify({ task_id: `${me.id}~seen`, day_key: istDay(), completed_at: new Date().toISOString() }) });
        }
      }
      return res.json({ ...me, people: [{ id: 'owner', name: 'Nazim', parts: PARTS }, ...team.filter(u => u.active).map(u => ({ id: u.id, name: u.name, parts: u.parts }))] });
    }

    if (resource === 'team') {
      if (!me.owner) return deny();
      let team;
      try { team = await teamRows(); } catch { return res.status(500).json({ error: 'Could not load the team' }); }
      const save = u => replaceLog(`user:${u.id}:`, JSON.stringify({ name: u.name, parts: u.parts, active: u.active, hash: u.hash, created: u.created }), 'team');
      const newLogin = uid => `sn-${uid}-${Array.from(crypto.randomBytes(24), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('')}`;
      const shown = ({ hash, ...u }) => u;
      const goodParts = p => Array.isArray(p) && p.length > 0 && p.every(x => PARTS.includes(x));

      if (req.method === 'GET') {
        const from = isoDay.test(String(req.query.from || '')) ? req.query.from : istDay();
        const [s, w] = await Promise.all([
          rest('task_log?select=task_id,day_key&task_id=like.*~seen&order=day_key.desc&limit=1000'),
          rest(`task_log?select=task_id&day_key=gte.${from}&day_key=lte.${istDay()}&task_id=like.*~*&limit=1000`)
        ]);
        const seen = s.ok ? await s.json() : [];
        const work = w.ok ? await w.json() : [];
        return res.json(team.map(u => ({
          ...shown(u),
          lastSeen: seen.find(r => r.task_id === `${u.id}~seen`)?.day_key || null,
          doneThisWeek: work.filter(r => r.task_id.startsWith(`${u.id}~`) && !/~(seen|day_done|short_day|hide-.*)$/.test(r.task_id)).length
        })));
      }
      if (req.method === 'POST') {
        const name = String(body.name || '').replace(/[\[\]·\n]/g, '').trim().slice(0, 30);
        if (!name) return res.status(400).json({ error: 'Add a name' });
        if (!goodParts(body.parts)) return res.status(400).json({ error: 'Tick at least one part' });
        if ([...team.map(u => u.name), 'Nazim'].some(n => n.toLowerCase() === name.toLowerCase())) return res.status(409).json({ error: 'That name is already used' });
        const uid = `${name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) || 'person'}${crypto.randomInt(100, 1000)}`;
        const login = newLogin(uid);
        const user = { id: uid, name, parts: body.parts, active: true, hash: sha256(login), created: istDay() };
        const failed = await save(user);
        if (failed) return res.status(500).json({ error: 'Could not save this person' });
        return res.status(201).json({ ...shown(user), lastSeen: null, doneThisWeek: 0, login }); // shown once, never stored
      }
      if (req.method === 'PATCH') {
        const user = team.find(u => u.id === id);
        if (!user) return res.status(404).json({ error: 'Person not found' });
        if (body.parts !== undefined) { if (!goodParts(body.parts)) return res.status(400).json({ error: 'Tick at least one part' }); user.parts = body.parts; }
        if (typeof body.active === 'boolean') user.active = body.active;
        const login = body.new_login ? newLogin(user.id) : undefined;
        if (login) user.hash = sha256(login);
        const failed = await save(user);
        if (failed) return res.status(500).json({ error: 'Could not save the change' });
        return res.json({ ...shown(user), ...(login ? { login } : {}) });
      }
    }

    if (resource === 'queue' && !can('marketing')) return deny();
    if (['clients', 'clientlog'].includes(resource) && !can('clients')) return deny();

    if (resource === 'queue') {
      if (req.method === 'GET') {
        const from = new Date(req.query.from || Date.now() - 86400000);
        const to = new Date(req.query.to || Date.now() + 8 * 86400000);
        if (isNaN(from) || isNaN(to)) return res.status(400).json({ error: 'bad range' });
        const sel = 'id,brand_id,scheduled_at,media_type,caption,title,platforms,status,post_deliveries(platform,status,post_url,error)';
        const r = await rest(`content_posts?select=${sel}&scheduled_at=gte.${from.toISOString()}&scheduled_at=lt.${to.toISOString()}&status=neq.cancelled&order=scheduled_at.asc`);
        if (!r.ok) return res.status(500).json({ error: await r.text() });
        return res.json(await r.json());
      }
      if (req.method === 'PATCH' && body.action === 'retry') {
        // Send a failed post again, only to the platforms where it failed. The publisher picks up pending
        // deliveries every 10 minutes. Platforms that already have the post are never touched.
        if (!/^[A-Za-z0-9-]{1,40}$/.test(String(id || ''))) return res.status(400).json({ error: 'id required' });
        const g = await rest(`content_posts?id=eq.${id}&select=id,status,scheduled_at,media_urls,platform_overrides,post_deliveries(platform,status)`);
        const post = g.ok ? (await g.json())[0] : null;
        if (!post) return res.status(404).json({ error: 'Post not found' });
        const failed = (post.post_deliveries || []).filter(d => d.status === 'failed');
        if (!['failed', 'partial'].includes(post.status) || !failed.length) return res.status(409).json({ error: 'Nothing failed on this post, or it is already being sent again' });
        if (Date.now() - new Date(post.scheduled_at) > 3 * 86400000) return res.status(409).json({ error: 'This post is more than 3 days old. Schedule it again instead.' });
        const gone = await Promise.all((post.media_urls || []).map(u => fetch(u, { method: 'HEAD', signal: AbortSignal.timeout(6000) }).then(x => [404, 410].includes(x.status), () => false)));
        if (gone.includes(true)) return res.status(409).json({ error: 'The file for this post is no longer stored. Schedule it again instead.' });
        const now = new Date().toISOString();
        const d = await rest(`post_deliveries?post_id=eq.${id}&status=eq.failed`, {
          method: 'PATCH', headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ status: 'pending', attempts: 0, next_attempt_at: now, error: null })
        });
        const again = d.ok ? await d.json() : [];
        if (!again.length) return res.status(409).json({ error: 'Could not send it again. Refresh and try once more.' });
        // A failed post's Drive file was put back in Ready: let the publisher file it again when this is done.
        const { drive_archived, ...kept } = post.platform_overrides || {};
        const overrides = drive_archived === 'returned to ready' ? { platform_overrides: kept } : {};
        await rest(`content_posts?id=eq.${id}&status=in.(failed,partial)`, { method: 'PATCH', body: JSON.stringify({ status: 'publishing', updated_at: now, ...overrides }) });
        return res.json({ success: true, platforms: again.map(x => x.platform) });
      }
      if (req.method === 'PATCH') {
        // Pause (draft) or resume (scheduled) a post that hasn't started publishing.
        const next = body.status;
        if (!id || !['draft', 'scheduled'].includes(next)) return res.status(400).json({ error: 'id and status draft|scheduled required' });
        const r = await rest(`content_posts?id=eq.${encodeURIComponent(id)}&status=in.(draft,scheduled)`, {
          method: 'PATCH', headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ status: next, updated_at: new Date().toISOString() })
        });
        const rows = r.ok ? await r.json() : [];
        if (!rows.length) return res.status(409).json({ error: 'Post is already publishing or done' });
        return res.json({ success: true, post: rows[0] });
      }
    }

    if (resource === 'clients') {
      const fields = ['brand_name', 'niche', 'email', 'phone', 'plan', 'plan_name', 'payment_status', 'active', 'join_date', 'next_follow_up', 'notes'];
      const noMoney = c => { if (can('money')) return c; const { plan, payment_status, ...rest } = c; return rest; };
      const pick = () => Object.fromEntries(fields.filter(f => body[f] !== undefined && (can('money') || !['plan', 'payment_status'].includes(f))).map(f => [f, body[f]]));
      if (req.method === 'GET') {
        const r = await rest('content_studio_clients?select=*&source=eq.agency&order=created_at.desc');
        return r.ok ? res.json((await r.json()).map(noMoney)) : res.status(500).json({ error: await r.text() });
      }
      if (req.method === 'POST') {
        if (!body.brand_name) return res.status(400).json({ error: 'brand_name required' });
        const row = { id: `client_${Date.now()}`, source: 'agency', active: true, ...pick() };
        if (!row.email) row.email = `no-email+${row.id}@socialninjas.in`; // column is NOT NULL and UNIQUE
        const r = await rest('content_studio_clients', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(row) });
        if (r.status === 409) return res.status(409).json({ error: 'That email already belongs to another client' });
        return r.ok ? res.status(201).json(noMoney((await r.json())[0])) : res.status(500).json({ error: await r.text() });
      }
      if (req.method === 'PATCH') {
        if (!id) return res.status(400).json({ error: 'id required' });
        const changes = pick();
        if (changes.brand_name !== undefined && !String(changes.brand_name).trim()) return res.status(400).json({ error: 'brand_name required' });
        if (changes.email === '') changes.email = `no-email+${id}@socialninjas.in`;
        const r = await rest(`content_studio_clients?id=eq.${encodeURIComponent(id)}&source=eq.agency`, {
          method: 'PATCH', headers: { Prefer: 'return=representation' },
          body: JSON.stringify({ ...changes, updated_at: new Date().toISOString() })
        });
        if (r.status === 409) return res.status(409).json({ error: 'That email already belongs to another client' });
        if (!r.ok) return res.status(500).json({ error: await r.text() });
        const rows = await r.json();
        return rows.length ? res.json(noMoney(rows[0])) : res.status(404).json({ error: 'Client not found' });
      }
    }

    // Per-client records, kept in task_log so no new table is needed.
    // task_id = "client:<clientId>:<key>:<value>", day_key = "YYYY-MM" (monthly) or "setup" (one-off).
    if (resource === 'clientlog') {
      if (req.method === 'GET') {
        const r = await rest('task_log?select=task_id,day_key,completed_at&task_id=like.client:*&order=completed_at.desc&limit=1000');
        if (!r.ok) return res.status(500).json({ error: await r.text() });
        const seen = new Set();
        const out = [];
        for (const row of await r.json()) {
          const [, client_id, key, value] = row.task_id.split(':');
          const k = `${client_id}:${key}:${row.day_key}`;
          if (seen.has(k)) continue; // newest wins
          seen.add(k);
          if (key === 'paid' && !can('money')) continue;
          out.push({ client_id, key, value, period: row.day_key, at: row.completed_at });
        }
        return res.json(out);
      }
      if (req.method === 'POST') {
        const clientId = String(body.client_id || '');
        const key = String(body.key || '');
        const period = String(body.period || '');
        const value = body.value === null || body.value === undefined ? null : String(body.value);
        const monthly = ['paid', 'delivered'].includes(key);
        const setup = key === 'target' || /^onboard_[a-z]+$/.test(key);
        if (!/^[A-Za-z0-9_-]{1,60}$/.test(clientId) || !(monthly || setup)
          || !(monthly ? /^\d{4}-(0[1-9]|1[0-2])$/.test(period) : period === 'setup')
          || (value !== null && !/^\d{1,4}$/.test(value))) {
          return res.status(400).json({ error: 'bad client record' });
        }
        if (key === 'paid' && !can('money')) return deny();
        const failed = await replaceLog(`client:${clientId}:${key}:`, value, period);
        if (failed) return res.status(500).json({ error: failed });
        return res.json({ success: true });
      }
    }

    // Tasks and reminders: task_id = "todo:<id>:<json>", day_key = "todo". who = the person it is for
    // (empty means the owner), by = who added it. Team members see only their own.
    if (resource === 'todos') {
      const mine = t => me.owner || t.who === me.id || t.by === me.id;
      const allTodos = async () => {
        const r = await rest('task_log?select=task_id,completed_at&day_key=eq.todo&order=completed_at.desc&limit=1000');
        if (!r.ok) throw new Error('Could not load the tasks');
        const seen = new Set();
        const out = [];
        for (const row of await r.json()) {
          const m = row.task_id.match(/^todo:([A-Za-z0-9-]+):([\s\S]*)$/);
          if (!m || seen.has(m[1])) continue; // newest wins
          seen.add(m[1]);
          try { out.push({ ...JSON.parse(m[2]), id: m[1] }); } catch { /* skip a damaged row */ }
        }
        return out;
      };
      let known = [];
      if (req.method === 'GET' || !me.owner) {
        try { known = await allTodos(); } catch (e) { return res.status(500).json({ error: e.message }); }
      }
      if (req.method === 'GET') return res.json(known.filter(mine));
      const todoId = String(id || body.id || '');
      if (!/^[A-Za-z0-9-]{1,40}$/.test(todoId)) return res.status(400).json({ error: 'bad task id' });
      const existing = known.find(t => t.id === todoId);
      if (existing && !mine(existing)) return deny();
      if (req.method === 'DELETE') {
        if (!me.owner && existing?.by !== me.id) return res.status(403).json({ error: 'Only the person who added this can delete it' });
        const failed = await replaceLog(`todo:${todoId}:`, null, 'todo');
        return failed ? res.status(500).json({ error: failed }) : res.json({ success: true });
      }
      if (req.method === 'POST') {
        const title = String(body.title || '').trim().slice(0, 200);
        if (!title || !isoDay.test(String(body.due || ''))) return res.status(400).json({ error: 'title and due date required' });
        if (body.link && !/^https?:\/\//i.test(body.link)) return res.status(400).json({ error: 'link must start with http' });
        const todo = {
          title, due: body.due,
          time: /^\d{2}:\d{2}$/.test(body.time || '') ? body.time : '',
          repeat: ['daily', 'weekdays', 'weekly', 'monthly'].includes(body.repeat) ? body.repeat : '',
          day: Number(body.day) >= 1 && Number(body.day) <= 31 ? Number(body.day) : undefined, // monthly repeats keep their day
          area: String(body.area || '').slice(0, 30),
          note: String(body.note || '').slice(0, 400),
          link: String(body.link || '').slice(0, 300),
          doneOn: isoDay.test(String(body.doneOn || '')) ? body.doneOn : '',
          prevDue: isoDay.test(String(body.prevDue || '')) ? body.prevDue : '',
          who: me.owner ? (/^[a-z0-9]{1,20}$/.test(body.who || '') && body.who !== 'owner' ? body.who : '') : existing ? existing.who : body.who === me.id ? me.id : '',
          by: me.owner ? (/^[a-z0-9]{1,20}$/.test(body.by || '') ? body.by : '') : existing ? existing.by : me.id
        };
        const failed = await replaceLog(`todo:${todoId}:`, JSON.stringify(todo), 'todo');
        return failed ? res.status(500).json({ error: failed }) : res.json({ ...todo, id: todoId });
      }
    }

    // Daily ticks, one set per person. Team members' rows are stored as "<id>~<task>".
    if (resource === 'tasklog') {
      const own = me.owner ? '' : `${me.id}~`;
      if (req.method === 'GET') {
        const day = String(req.query.day || '');
        const from = String(req.query.from || day);
        if (!isoDay.test(day) || !isoDay.test(from)) return res.status(400).json({ error: 'day=YYYY-MM-DD required' });
        const r = await rest(`task_log?select=task_id,day_key,completed_at&day_key=gte.${from}&day_key=lte.${day}&limit=1000`);
        if (!r.ok) return res.status(500).json({ error: await r.text() });
        return res.json((await r.json())
          .filter(x => isoDay.test(x.day_key) && (own ? x.task_id.startsWith(own) : !x.task_id.includes('~')))
          .map(x => ({ ...x, task_id: x.task_id.slice(own.length) })));
      }
      if (req.method === 'POST') {
        const day = String(body.day || '');
        const task = String(body.task_id || '').replace(/~/g, '').slice(0, 80);
        if (!isoDay.test(day) || !task) return res.status(400).json({ error: 'day and task_id required' });
        await rest(`task_log?day_key=eq.${day}&task_id=eq.${encodeURIComponent(own + task)}`, { method: 'DELETE' });
        if (body.done) {
          const r = await rest('task_log', { method: 'POST', body: JSON.stringify({ task_id: own + task, day_key: day, completed_at: new Date().toISOString() }) });
          if (!r.ok) return res.status(500).json({ error: await r.text() });
        }
        return res.json({ success: true });
      }
    }
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return res.status(404).json({ error: 'Unknown resource' });
}
