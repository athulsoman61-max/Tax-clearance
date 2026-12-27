const express = require('express');
const router = express.Router();
const { db, getAllSettings, getSetting, getCategories, getTotalArticles } = require('../database/db');

// SEO Consolidation: 301 redirects for verified duplicate slugs (preserves backlinks & ranking equity)
const DUPLICATE_REDIRECTS = {
  '/article/irs-draft-2026-form-1040-citizenship-work-authorization-question-1': '/article/irs-draft-2026-form-1040-citizenship-work-authorization-question',
  '/article/appeals-court-ruling-irs-unlawfully-shared-taxpayer-information-ice-2026': '/article/appeals-court-rules-irs-unlawfully-shared-taxpayer-info-ice-2026',
  '/article/irs-illegally-shared-taxpayer-data-ice-court-ruling-2026': '/article/appeals-court-rules-irs-unlawfully-shared-taxpayer-info-ice-2026'
};
router.use((req, res, next) => {
  const dest = DUPLICATE_REDIRECTS[req.path];
  if (dest) return res.redirect(301, dest);
  next();
});

// SEO Trailing Slash Redirect
router.use((req, res, next) => {
  if (req.path.endsWith('/') && req.path.length > 1) {
    const query = req.url.slice(req.path.length);
    res.redirect(301, req.path.slice(0, -1) + query);
  } else {
    next();
  }
});

// Clean helpers for public quality & trust hygiene
function sanitizeEaName(name) {
  const n = (name || '').trim();
  if (!n || /your\s*name|your\s*tax\s*expert|placeholder/i.test(n)) return 'Tax Clearance Enrolled Agent';
  return n;
}
function sanitizeEaBio(bio) {
  const b = (bio || '').trim();
  if (!b || /your\s*bio|write\s*your|placeholder/i.test(b) || b.length < 40) {
    return 'Dedicated to translating U.S. federal tax law, IRS notices, and annual tax-planning changes into simple, accurate, plain-English guides for everyday American taxpayers, freelancers, and small business owners.';
  }
  return b;
}
function isCleanQuestion(q) {
  const title = (q && q.title ? String(q.title) : '').trim();
  if (title.length < 12) return false;
  if (!/[a-zA-Z]{3,}/.test(title)) return false;
  if (/['"`;]|(\)\()|union\s+select|<script/i.test(title)) return false;
  return true;
}
function isB2BOutsourcingPost(a) {
  const txt = `${a.title || ''} ${a.slug || ''}`.toLowerCase();
  return /outsourced-bookkeeping|outsource-bookkeeping|remote-tax-preparation|remote tax preparation|small cpa firm|cpa firms can/.test(txt);
}
function isPlaceholderArticle(a) {
  const title = (a && a.title ? String(a.title) : '').trim();
  if (title.length < 8) return true;
  if (/^(test|lorem ipsum|placeholder|untitled|draft article)\b/i.test(title)) return true;
  return false;
}
function dedupeArticles(list) {
  const seen = new Set();
  return list.filter(a => {
    const key = (a.title || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Homepage
router.get('/', async (req, res, next) => {
  try {
    const settings = await getAllSettings();
    const perPage = parseInt(settings.articles_per_page) || 10;

    const { getPublishedNews, getLastNewsMeta, formatNewsForDisplay } = require('../services/irs-ingestion');
    const [rawArticles, trending, irsUpdates, rawCategories, totalArticles, rawQuestions, rawFinanceNews, newsMeta] = await Promise.all([
      db.all(`
        SELECT a.*, c.name as category_name, c.slug as category_slug, c.color as category_color, c.icon as category_icon,
               u.display_name as author_name
        FROM articles a
        LEFT JOIN categories c ON a.category_id = c.id
        LEFT JOIN users u ON a.author_id = u.id
        WHERE a.status = 'published'
          AND (a.content_origin = 'original' OR a.content_origin IS NULL OR a.content_origin = '')
          AND (a.publish_date IS NULL OR a.publish_date <= CURRENT_TIMESTAMP)
        ORDER BY a.is_featured DESC, COALESCE(a.publish_date, a.created_at) DESC, a.id DESC
        LIMIT 50
      `),
      db.all(`
        SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image, a.views, a.reading_time, a.publish_date,
               c.name as category_name, c.slug as category_slug, c.color as category_color
        FROM articles a
        LEFT JOIN categories c ON a.category_id = c.id
        WHERE a.status = 'published' AND (a.content_origin = 'original' OR a.content_origin IS NULL OR a.content_origin = '')
        ORDER BY a.views DESC LIMIT 12
      `),
      db.all(`
        SELECT a.id, a.title, a.slug, a.excerpt, a.publish_date
        FROM articles a
        LEFT JOIN categories c ON a.category_id = c.id
        WHERE a.status = 'published' AND c.slug = 'irs-updates'
          AND (a.content_origin = 'original' OR a.content_origin IS NULL OR a.content_origin = '')
        ORDER BY a.publish_date DESC LIMIT 8
      `),
      getCategories(),
      getTotalArticles(),
      db.all(`
        SELECT q.id, q.title, q.description, q.views, q.created_at, q.status,
               c.name as category_name, c.color as category_color,
               u.display_name as author_name, u.avatar,
               (SELECT COUNT(*) FROM answers WHERE question_id = q.id) as answer_count
        FROM questions q
        LEFT JOIN categories c ON q.category_id = c.id
        LEFT JOIN users u ON q.user_id = u.id
        ORDER BY q.created_at DESC
        LIMIT 40
      `),
      getPublishedNews({ limit: 8 }),
      getLastNewsMeta()
    ]);

    // Strictly original, published, deduplicated, consumer-focused Tax Clearance articles
    const cleanAll = dedupeArticles(
      rawArticles.filter(a => !isB2BOutsourcingPost(a) && !isPlaceholderArticle(a))
    );
    // Top 3 original editorial cards (pinned/featured first without modifying publish_date)
    const latestOriginalArticles = cleanAll.slice(0, 3);
    const articles = cleanAll.slice(0, perPage);
    const featured = cleanAll.find(a => a.is_featured === 1) || cleanAll[0] || null;
    const cleanTrending = dedupeArticles(trending.filter(a => !isB2BOutsourcingPost(a) && !isPlaceholderArticle(a))).slice(0, 5);
    const categories = (rawCategories || []).filter(c => (c.article_count || 0) > 0);
    const recentQuestions = (rawQuestions || []).filter(isCleanQuestion).slice(0, 3);

    // Deduplicate & sanitize latest 3 verified official releases (NEVER mix into original grid!)
    const seenNews = new Set();
    const latestFinanceNews = [];
    for (const u of (rawFinanceNews || [])) {
      const formatted = formatNewsForDisplay(u, 150);
      const k = formatted.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (!k || seenNews.has(k)) continue;
      seenNews.add(k);
      latestFinanceNews.push(formatted);
      if (latestFinanceNews.length >= 3) break;
    }

    res.render('home', {
      latestOriginalArticles,
      articles,
      trending: cleanTrending,
      irsUpdates: dedupeArticles(irsUpdates).slice(0, 4),
      latestFinanceNews,
      newsMeta: newsMeta || {},
      featured,
      categories,
      totalArticles,
      recentQuestions,
      hasMore: totalArticles > perPage,
      settings,
      page: 'home',
      title: `${settings.site_name} — Simple U.S. Tax Help, Calculators & IRS News`,
      description: settings.site_description,
    });
  } catch (err) {
    next(err);
  }
});

// --- DIY U.S. TAX FILING HUB (PRIMARY CONSUMER ACQUISITION FUNNEL) ---
router.get('/file-your-own-taxes', async (req, res, next) => {
  try {
    const diy = require('../config/diy-filing');
    const [settings, categories] = await Promise.all([getAllSettings(), getCategories()]);
    res.render('diy-hub', {
      rules: diy.FILING_SEASON_RULES,
      software: diy.SOFTWARE_COMPARISON,
      formExplainers: diy.FORM_EXPLAINERS,
      form1040Steps: diy.FORM_1040_STEPS,
      preFilingErrors: diy.PRE_FILING_ERRORS,
      guides: diy.DIY_GUIDES,
      categories: (categories || []).filter(c => (c.article_count || 0) > 0),
      settings,
      page: 'diy',
      title: 'Filing Your Own Taxes? Free DIY Filing Hub & Checklist | ' + (settings.site_name || 'Tax Clearance'),
      description: 'Start here before you file: interactive filing readiness wizard, 2027 IRS Free File eligibility checker ($95k AGI limit), refund estimator, neutral software comparison, and Form 1040 guide.'
    });
  } catch (err) {
    next(err);
  }
});

router.get('/diy/:slug', async (req, res, next) => {
  try {
    const diy = require('../config/diy-filing');
    const guide = diy.DIY_GUIDES.find(g => g.slug === req.params.slug);
    const [settings, categories] = await Promise.all([getAllSettings(), getCategories()]);
    if (!guide) {
      return res.status(404).render('404', { settings, page: '404', title: 'Guide Not Found', description: '' });
    }
    res.render('diy-guide', {
      guide,
      allGuides: diy.DIY_GUIDES,
      categories: (categories || []).filter(c => (c.article_count || 0) > 0),
      settings,
      page: 'diy',
      title: guide.seoTitle + ' | ' + (settings.site_name || 'Tax Clearance'),
      description: guide.description
    });
  } catch (err) {
    next(err);
  }
});

// --- DEDICATED SEARCHABLE, FILTERABLE U.S. TAXES & FINANCE NEWS FEED ---
router.get('/news', async (req, res, next) => {
  try {
    const { NEWS_CATEGORIES, getPublishedNews, getLastNewsMeta, formatNewsForDisplay } = require('../services/irs-ingestion');
    const q = (req.query.q || '').trim().slice(0, 100);
    const category = (req.query.category || '').trim();
    const agency = (req.query.agency || '').trim();
    const [settings, categories, rawItems, newsMeta] = await Promise.all([
      getAllSettings(),
      getCategories(),
      getPublishedNews({ limit: 50, category, agency, q }),
      getLastNewsMeta()
    ]);
    const seenKeys = new Set();
    const items = [];
    for (const u of (rawItems || [])) {
      const f = formatNewsForDisplay(u, 260);
      const k = f.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (!k || seenKeys.has(k)) continue;
      if (agency && f.source_agency !== agency) continue;
      seenKeys.add(k);
      items.push(f);
    }
    res.render('news', {
      items,
      newsMeta,
      newsCategories: NEWS_CATEGORIES,
      filters: { q, category, agency },
      categories: (categories || []).filter(c => (c.article_count || 0) > 0),
      settings,
      page: 'news',
      title: 'Today in U.S. Taxes & Finance — Official IRS, Treasury, Fed, BLS & BEA News | ' + (settings.site_name || 'Tax Clearance'),
      description: 'Searchable official U.S. tax and finance updates from IRS, U.S. Treasury, Federal Reserve, BLS, and BEA — covering IRS News, Tax Law, Economy, Interest Rates, Inflation, Jobs, and Personal Finance.'
    });
  } catch (err) {
    next(err);
  }
});

// --- LATEST VERIFIED IRS UPDATES HUB (Strictly IRS-Only!) ---
router.get('/irs-updates', async (req, res, next) => {
  try {
    const { formatNewsForDisplay } = require('../services/irs-ingestion');
    const q = (req.query.q || '').trim();
    const type = (req.query.type || '').trim();
    const cat = (req.query.category || '').trim();
    const [settings, categories] = await Promise.all([getAllSettings(), getCategories()]);

    let where = `status = 'published' AND (source_agency = 'IRS' OR (source_agency IS NULL AND canonical_url LIKE 'https://%.irs.gov/%'))`;
    const params = [];
    if (type) { where += ' AND doc_type = ?'; params.push(type); }
    if (cat) { where += ' AND categories_json LIKE ?'; params.push(`%${cat}%`); }
    if (q) { where += ' AND (title LIKE ? OR draft_summary LIKE ? OR doc_number LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }

    const [rawUpdates, fallbackArticles] = await Promise.all([
      db.all(`SELECT * FROM irs_updates WHERE ${where} ORDER BY COALESCE(published_ts, fetched_at) DESC LIMIT 40`, params).catch(() => []),
      db.all(`
        SELECT a.*, c.name as category_name, c.slug as category_slug, c.color as category_color
        FROM articles a
        LEFT JOIN categories c ON a.category_id = c.id
        WHERE a.status = 'published' AND c.slug = 'irs-updates'
          AND (a.publish_date IS NULL OR a.publish_date <= CURRENT_TIMESTAMP)
        ORDER BY a.publish_date DESC LIMIT 12
      `)
    ]);

    const seenIrs = new Set();
    const updates = [];
    for (const u of (rawUpdates || [])) {
      if (!/^https:\/\/([a-z0-9-]+\.)*irs\.gov\//i.test(u.canonical_url || '')) continue;
      const f = formatNewsForDisplay(u, 320);
      if (f.source_agency !== 'IRS') continue;
      const k = f.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (!k || seenIrs.has(k)) continue;
      seenIrs.add(k);
      updates.push(f);
    }

    res.render('irs-updates', {
      updates,
      fallbackArticles: dedupeArticles(fallbackArticles || []).filter(a => !DUPLICATE_REDIRECTS['/article/' + a.slug]),
      filters: { q, type, category: cat },
      categories: (categories || []).filter(c => (c.article_count || 0) > 0),
      settings,
      page: 'irs-updates',
      title: 'Latest Verified IRS Updates & Guidance | ' + (settings.site_name || 'Tax Clearance'),
      description: 'Official IRS-only news releases, Tax Tips, proposed rules, draft forms, and notices — summarized in plain English with direct IRS.gov source links.'
    });
  } catch (err) {
    next(err);
  }
});

// --- PERSISTENT 6-STAGE FILING DASHBOARD (LOCAL-FIRST, NOINDEX) ---
router.get('/my-filing-plan', async (req, res, next) => {
  try {
    const diy = require('../config/diy-filing');
    const { TAX_RULES } = require('../config/tax-rules');
    const { getFeatureFlags } = require('../config/feature-flags');
    const [settings, categories] = await Promise.all([getAllSettings(), getCategories()]);
    const flags = getFeatureFlags(settings);
    res.render('filing-plan', {
      rules: diy.FILING_SEASON_RULES,
      software: diy.SOFTWARE_COMPARISON,
      taxRules: TAX_RULES,
      proFlag: flags.pro,
      assistantMode: flags.assistant.mode,
      categories: (categories || []).filter(c => (c.article_count || 0) > 0),
      settings,
      page: 'filing-plan',
      title: 'My Filing Plan — Tax Clearance Companion',
      description: 'Personal browser-saved U.S. tax filing preparation checklist, estimator, software chooser, and IRS-sourced assistant.'
    });
  } catch (err) {
    next(err);
  }
});

// --- TRUST, LEGAL & DISCLOSURE PAGES (Brand-Level, Zero Personal Info) ---
const POLICY_PAGES = {
  privacy: {
    eyebrow: 'Legal & Privacy',
    heading: 'Privacy Policy',
    updatedAt: 'December 26, 2026',
    html: `<p>Tax Clearance ("we", "our") respects your privacy. This policy explains what limited data is collected when you visit <strong>taxclearance.space</strong>.</p>
    <h2>1. Tax Calculator &amp; Filing Plan Privacy</h2><p>All tax calculators, the 6-stage Filing Plan checklist, and the IRS Notice Decoder run <strong>directly in your browser</strong> using local storage. We do not collect, store, or transmit your income figures, filing status, Social Security number, EIN, IP PIN, bank account numbers, tax returns, or uploaded documents.</p>
    <h2>2. Ask Tax Clearance Assistant</h2><p>Questions sent to Ask Tax Clearance are screened for sensitive identifiers (such as SSNs, EINs, IP PINs, and bank/routing numbers). If detected, the question is refused without echoing or logging it. We never store raw tax queries.</p>
    <h2>3. Email &amp; Contact Submissions</h2><p>If you subscribe to the weekly digest or submit a question via our contact form, we store your email address and message solely to deliver the requested communication. Every newsletter includes a one-click unsubscribe link.</p>
    <h2>4. Analytics &amp; Advertising</h2><p>Aggregate, cookie-free funnel events (e.g., anonymous button counts without tax inputs or IP addresses) help us improve usability. Advertising and third-party analytics load only when explicitly configured. We do not sell personal information.</p>
    <h2>5. Data Requests</h2><p>To request deletion of a newsletter subscription or inquiry, email <strong>hello@taxclearance.space</strong> using the subject line "Privacy Request".</p>`
  },
  terms: {
    eyebrow: 'Legal & Privacy',
    heading: 'Terms of Use',
    updatedAt: 'December 26, 2026',
    html: `<p>By using <strong>taxclearance.space</strong>, you agree to these Terms of Use.</p>
    <h2>Educational Purpose Only</h2><p>All guides, tools, calculators, checklists, deadlines, Ask Tax Clearance responses, and Q&amp;A discussions are provided strictly for <strong>general educational and informational purposes</strong>. Nothing on this site constitutes individualized legal, tax, accounting, or investment advice, and using this site does not create a professional-client relationship.</p>
    <h2>No IRS Affiliation &amp; No Return Filing</h2><p>Tax Clearance is an independent publication. We are <strong>not affiliated with, endorsed by, or operated by</strong> the Internal Revenue Service (IRS) or the U.S. Department of the Treasury. We do not prepare, transmit, or verify IRS tax returns. “Preparation checklist complete” indicates only that your personal checklist items were marked complete.</p>
    <h2>Assistant &amp; AI Limitations</h2><p>Ask Tax Clearance retrieves information from verified local IRS-sourced references (operating in retrieval-only mode unless an optional external synthesis provider is explicitly enabled). Always confirm dates, dollar limits, and filing requirements against official IRS.gov publications or a licensed tax professional (Enrolled Agent, CPA, or tax attorney).</p>
    <h2>Optional Season Pass ($19/tax season)</h2><p>All core calculators, guides, checklists, and IRS-sourced guidance remain free. If the optional Season Pass upgrade is enabled in the future, it is billed as a <strong>one-time $19 payment per tax season with no automatic renewal</strong>. No live billing is active in sandbox preview mode.</p>`
  },
  'editorial-policy': {
    eyebrow: 'Editorial Standards',
    heading: 'Editorial, Verification & Corrections Policy',
    updatedAt: 'December 2026',
    html: `<p>Tax Clearance publishes plain-English U.S. tax education grounded in primary official sources.</p>
    <h2>Primary Source Standard</h2><p>Guides and calculator rule tables reference official sources such as IRS Revenue Procedures, Internal Revenue Code sections, IRS Newsroom releases, and enacted federal statutes. Every tax tool clearly displays its tax year, assumptions, and official source links.</p>
    <h2>Automated IRS Ingestion &amp; Strict Verification Gate</h2><p>Updates retrieved from official <strong>IRS.gov</strong> sources are automatically categorized, deduplicated, and checked against deterministic verification rules (official HTTPS source, valid publication date, plausible tax year, verbatim number provenance, unambiguous guidance status, and no unsupported tax advice). Items that pass all checks publish automatically with official source links; ambiguous or incomplete items are held as validation failures and never published automatically. Every item clearly distinguishes proposed rules, draft forms, court decisions, enacted law, and final guidance.</p>
    <h2>Corrections &amp; Updates</h2><p>When the IRS revises guidance or we discover a factual error, we update the affected article or tool table and record a visible update note. Report corrections to <strong>hello@taxclearance.space</strong>.</p>`
  },
  'affiliate-disclosure': {
    eyebrow: 'Transparency',
    heading: 'Advertising & Affiliate Disclosure',
    updatedAt: 'December 2026',
    html: `<p>Tax Clearance is free to use. To keep core tax guides, deadlines, and calculators free, the site may participate in display advertising or affiliate partnerships once enabled.</p>
    <h2>Editorial Independence</h2><p>Compensation never determines our editorial conclusions, calculator outputs, or IRS guidance summaries. If an article contains an approved affiliate link, it will be clearly labeled adjacent to the link or comparison.</p>
    <h2>No Paid Rankings or Unsafe Schemes</h2><p>We do not promote abusive tax shelters, fake credits, or misleading refund claims. Core taxpayer education remains accessible regardless of sponsorship status.</p>`
  }
};

['privacy', 'terms', 'editorial-policy', 'affiliate-disclosure'].forEach(slug => {
  router.get('/' + slug, async (req, res, next) => {
    try {
      const [settings, categories] = await Promise.all([getAllSettings(), getCategories()]);
      const policy = POLICY_PAGES[slug];
      res.render('policy', {
        policy,
        settings,
        categories: (categories || []).filter(c => (c.article_count || 0) > 0),
        page: slug,
        title: `${policy.heading} | ${settings.site_name || 'Tax Clearance'}`,
        description: `${policy.heading} for Tax Clearance — independent U.S. tax education and tools.`
      });
    } catch (err) {
      next(err);
    }
  });
});

// Flag-gated ads.txt
router.get('/ads.txt', (req, res) => {
  const { getFeatureFlags } = require('../config/feature-flags');
  const flags = getFeatureFlags();
  if (!flags.ads.enabled || !flags.ads.publisherId) {
    return res.status(404).type('text/plain').send('Not configured');
  }
  const pubId = flags.ads.publisherId.replace(/[^a-zA-Z0-9-]/g, '');
  return res.type('text/plain').send(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);
});

// --- INTERACTIVE TAX TOOLS HUB ---
router.get('/tools', async (req, res, next) => {
  try {
    const [settings, categories] = await Promise.all([getAllSettings(), getCategories()]);
    res.render('tools', {
      categories,
      settings,
      page: 'tools',
      title: 'Free 2026 U.S. Tax Calculators & IRS Notice Decoder | ' + (settings.site_name || 'Tax Clearance'),
      description: 'Free 2026 federal income tax bracket calculator, standard vs. itemized deduction checker (with $40,400 SALT cap), 1099 self-employment tax estimator, and IRS notice decoder.'
    });
  } catch (err) {
    next(err);
  }
});

// --- FEDERAL TAX DEADLINES CALENDAR ---
router.get('/deadlines', async (req, res, next) => {
  try {
    const [settings, categories] = await Promise.all([getAllSettings(), getCategories()]);
    res.render('deadlines', {
      categories,
      settings,
      page: 'deadlines',
      title: 'IRS Federal Tax Deadlines Calendar & Filing Checklist | ' + (settings.site_name || 'Tax Clearance'),
      description: 'Every upcoming U.S. federal tax deadline for W-2 employees, freelancers, and small businesses — with live countdowns, interactive checklist, and .ics calendar reminders.'
    });
  } catch (err) {
    next(err);
  }
});

// --- CONTENT HUBS ---
router.get('/education', async (req, res, next) => {
  try {
    const settings = await getAllSettings();
    const categories = await getCategories();
    const hubs = await db.all(`
      SELECT h.*, COUNT(ha.article_id) as article_count 
      FROM hubs h 
      LEFT JOIN hub_articles ha ON h.id = ha.hub_id 
      GROUP BY h.id 
      ORDER BY h.created_at DESC
    `);
    res.render('education-index', {
      hubs,
      categories,
      settings,
      page: 'education',
      title: 'Tax Education Hubs | ' + settings.site_name,
      description: 'Comprehensive guides and content hubs to master tax topics.'
    });
  } catch (err) {
    next(err);
  }
});

router.get('/education/:slug', async (req, res, next) => {
  try {
    const settings = await getAllSettings();
    const categories = await getCategories();
    const hub = await db.get("SELECT * FROM hubs WHERE slug = ?", [req.params.slug]);
    
    if (!hub) return res.status(404).render('404', { settings, title: 'Hub Not Found', description: '' });

    const hubArticles = await db.all(`
      SELECT a.id, a.title, a.slug, a.excerpt, a.reading_time, ha.sort_order 
      FROM articles a 
      JOIN hub_articles ha ON a.id = ha.article_id 
      WHERE ha.hub_id = ? 
      ORDER BY ha.sort_order ASC
    `, [hub.id]);

    res.render('education-hub', {
      hub,
      hubArticles,
      categories,
      settings,
      page: 'education',
      title: hub.title + ' | ' + settings.site_name,
      description: hub.description
    });
  } catch (err) {
    next(err);
  }
});

// Article page
router.get('/article/:slug', async (req, res, next) => {
  try {
    const settings = await getAllSettings();
    const article = await db.get(`
      SELECT a.*, c.name as category_name, c.slug as category_slug, c.color as category_color, c.icon as category_icon,
             u.display_name as author_name, u.bio as author_bio, u.avatar as author_avatar
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.author_id = u.id
      WHERE a.slug = ? AND a.status = 'published'
    `, [req.params.slug]);

    if (!article) return res.status(404).render('404', { settings, title: 'Page Not Found', description: '' });

    // Increment views
    const viewUpdatePromise = db.run('UPDATE articles SET views = views + 1 WHERE id = ?', [article.id]);

    const [related, comments, tags, categories, relatedQuestions, hubContext] = await Promise.all([
      db.all(`
        SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image, a.reading_time, a.publish_date,
               c.name as category_name, c.slug as category_slug, c.color as category_color
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.status = 'published' AND a.category_id = ? AND a.id != ?
      ORDER BY a.views DESC LIMIT 3
    `, [article.category_id, article.id]),
      db.all(`
        SELECT * FROM comments WHERE article_id = ? AND status = 'approved' ORDER BY created_at DESC
    `, [article.id]),
      db.all(`
        SELECT t.name, t.slug FROM tags t
      JOIN article_tags at ON t.id = at.tag_id
      WHERE at.article_id = ?
    `, [article.id]),
      getCategories(),
      db.all(`
        SELECT q.id, q.title, q.description, q.views, q.created_at, q.status,
               c.name as category_name, c.color as category_color,
               u.display_name as author_name, u.avatar,
               (SELECT COUNT(*) FROM answers WHERE question_id = q.id) as answer_count
        FROM questions q
        LEFT JOIN categories c ON q.category_id = c.id
        LEFT JOIN users u ON q.user_id = u.id
        WHERE q.category_id = ?
        ORDER BY q.created_at DESC
        LIMIT 3
      `, [article.category_id]),
      db.get(`
        SELECT h.title as hub_title, h.slug as hub_slug, ha.sort_order 
        FROM hubs h 
        JOIN hub_articles ha ON h.id = ha.hub_id 
        WHERE ha.article_id = ?
      `, [article.id]),
      viewUpdatePromise
    ]);
    
    let hubArticles = [];
    if (hubContext) {
      hubArticles = await db.all(`
        SELECT a.title, a.slug, ha.sort_order 
        FROM articles a 
        JOIN hub_articles ha ON a.id = ha.article_id 
        JOIN hubs h ON ha.hub_id = h.id 
        WHERE h.slug = ?
        ORDER BY ha.sort_order ASC
      `, [hubContext.hub_slug]);
    }

    res.render('article', {
      article,
      related,
      relatedQuestions,
      comments,
      tags,
      categories,
      hubContext,
      hubArticles,
      settings,
      page: 'article',
      query: req.query,
      title: article.seo_title || `${article.title} | ${settings.site_name}`,
      description: article.seo_description || article.excerpt,
    });
  } catch (err) {
    next(err);
  }
});

// Category page
router.get('/category/:slug', async (req, res, next) => {
  try {
    const settings = await getAllSettings();
    const category = await db.get('SELECT * FROM categories WHERE slug = ?', [req.params.slug]);
    if (!category) return res.status(404).render('404', { settings, title: 'Category Not Found', description: '' });

    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(settings.articles_per_page) || 10;
    const offset = (page - 1) * perPage;

    const [articles, totalRow, categories] = await Promise.all([
      db.all(`
        SELECT a.*, c.name as category_name, c.slug as category_slug, c.color as category_color, c.icon as category_icon,
               u.display_name as author_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.author_id = u.id
      WHERE a.status = 'published' AND a.category_id = ?
      ORDER BY a.publish_date DESC, a.created_at DESC
      LIMIT ? OFFSET ?
    `, [category.id, perPage, offset]),
      db.get('SELECT COUNT(*) as cnt FROM articles WHERE status = ? AND category_id = ?', ['published', category.id]),
      getCategories()
    ]);

    const total = totalRow?.cnt || 0;

    res.render('category', {
      category,
      articles,
      categories,
      settings,
      page: 'category',
      currentPage: page,
      totalPages: Math.ceil(total / perPage),
      total,
      title: `${category.name} | ${settings.site_name}`,
      description: category.description,
    });
  } catch (err) {
    next(err);
  }
});

// Search
router.get('/search', async (req, res, next) => {
  try {
    const settings = await getAllSettings();
    const q = (req.query.q || '').trim();
    const categories = await getCategories();

    let results = [];
    if (q.length >= 2) {
      results = await db.all(`
        SELECT a.*, c.name as category_name, c.slug as category_slug, c.color as category_color,
               u.display_name as author_name
        FROM articles a
        LEFT JOIN categories c ON a.category_id = c.id
        LEFT JOIN users u ON a.author_id = u.id
        WHERE a.status = 'published' AND (
          a.title LIKE ? OR a.content LIKE ? OR a.excerpt LIKE ? OR a.seo_keywords LIKE ?
        )
        ORDER BY a.views DESC LIMIT 30
      `, [`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`]);
    }

    res.render('search', {
      results,
      query: q,
      categories,
      settings,
      page: 'search',
      title: q ? `Search: "${q}" | ${settings.site_name}` : `Search | ${settings.site_name}`,
      description: `Search results for "${q}" on ${settings.site_name}`,
    });
  } catch (err) {
    next(err);
  }
});

// About page
router.get('/about', async (req, res, next) => {
  try {
    const [settings, categories, articlesCount, categoriesCount, readersCount] = await Promise.all([
      getAllSettings(),
      getCategories(),
      getTotalArticles(),
      db.get('SELECT COUNT(*) as cnt FROM categories WHERE article_count > 0'),
      db.get('SELECT SUM(views) as total FROM articles')
    ]);

    const eaName = sanitizeEaName(settings.ea_name);
    const eaBio = sanitizeEaBio(settings.ea_bio);
    const cleanSettings = { ...settings, ea_name: eaName, ea_bio: eaBio };

    const stats = {
      articles: articlesCount,
      categories: categoriesCount?.cnt || 0,
      readers: readersCount?.total || 0,
    };

    res.render('about', {
      settings: cleanSettings,
      categories: (categories || []).filter(c => (c.article_count || 0) > 0),
      stats,
      page: 'about',
      title: `About ${eaName} | ${settings.site_name}`,
      description: eaBio,
    });
  } catch (err) {
    next(err);
  }
});

// Contact page
router.get('/contact', async (req, res, next) => {
  try {
    const [settings, categories] = await Promise.all([
      getAllSettings(),
      getCategories()
    ]);
    const eaName = sanitizeEaName(settings.ea_name);
    res.render('contact', {
      settings: { ...settings, ea_name: eaName },
      categories: (categories || []).filter(c => (c.article_count || 0) > 0),
      page: 'contact',
      title: `Contact & Consultation | ${settings.site_name}`,
      description: `Schedule a consultation with ${eaName}, an IRS-authorized Enrolled Agent. Get plain-English U.S. tax help today.`,
      success: req.query.success,
    });
  } catch (err) {
    next(err);
  }
});

const { createRateLimiter } = require('../middleware/rate-limit');
const publicWriteLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many submissions. Please wait a few minutes.' });

// Post comment
router.post('/article/:slug/comment', publicWriteLimiter, async (req, res, next) => {
  try {
    const { name, email, content } = req.body;
    const article = await db.get('SELECT id FROM articles WHERE slug = ? AND status = ?', [req.params.slug, 'published']);
    if (!article || !name || !email || !content) return res.redirect(`/article/${req.params.slug}#comments`);
    await db.run('INSERT INTO comments (article_id, author_name, author_email, content) VALUES (?, ?, ?, ?)', [article.id, String(name).slice(0, 80), String(email).slice(0, 120), String(content).slice(0, 2000)]);
    res.redirect(`/article/${req.params.slug}?commented=1#comments`);
  } catch (err) {
    next(err);
  }
});

// Newsletter signup (with consent timestamp & one-click unsubscribe token)
router.post('/newsletter', publicWriteLimiter, async (req, res, next) => {
  try {
    const crypto = require('crypto');
    const email = String(req.body.email || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim().slice(0, 80);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.json({ success: false, message: 'Please enter a valid email address.' });
    const token = crypto.randomBytes(20).toString('hex');
    await db.run(
      `INSERT INTO newsletter (email, name, unsubscribe_token, consent_at, source, status)
       VALUES (?, ?, ?, CURRENT_TIMESTAMP, 'web_form', 'active')
       ON CONFLICT(email) DO UPDATE SET status = 'active', unsubscribe_token = COALESCE(newsletter.unsubscribe_token, excluded.unsubscribe_token)`,
      [email, name, token]
    );
    return res.json({ success: true, message: 'Subscribed! You can unsubscribe anytime in one click.' });
  } catch (e) {
    return res.json({ success: true, message: 'You are subscribed to the weekly tax brief.' });
  }
});

// One-click newsletter unsubscribe
router.get('/newsletter/unsubscribe', async (req, res, next) => {
  try {
    const token = String(req.query.token || '').trim();
    const settings = await getAllSettings();
    let unsub = false;
    if (token.length >= 16) {
      const r = await db.run(`UPDATE newsletter SET status = 'unsubscribed' WHERE unsubscribe_token = ?`, [token]);
      unsub = (r.changes || 0) > 0;
    }
    res.render('policy', {
      policy: {
        eyebrow: 'Newsletter Preferences',
        heading: unsub ? 'You Are Unsubscribed' : 'Invalid or Expired Link',
        updatedAt: 'Immediate Effect',
        html: unsub
          ? '<p>You have been unsubscribed from the Tax Clearance weekly digest and will receive no further emails.</p><p><a href="/">Return to Tax Clearance →</a></p>'
          : '<p>We could not find an active subscription matching that link. Email <strong>hello@taxclearance.space</strong> if you still need help unsubscribing.</p>'
      },
      settings,
      categories: [],
      page: 'unsubscribe',
      title: 'Newsletter Unsubscribe | Tax Clearance',
      description: 'Manage your Tax Clearance newsletter preferences.'
    });
  } catch (err) {
    next(err);
  }
});

// Contact form
router.post('/contact', publicWriteLimiter, async (req, res, next) => {
  try {
    const { name, email, phone, service_type, message, preferred_date } = req.body;
    if (!name || !email || !message) return res.redirect('/contact?error=1');
    await db.run('INSERT INTO leads (name, email, phone, service_type, message, preferred_date) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, phone || '', service_type || '', message, preferred_date || '']);
    res.redirect('/contact?success=1');
  } catch (err) {
    next(err);
  }
});

// Sitemap (with dynamic real lastmod dates for /, /news, /irs-updates & articles)
router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const { getLastNewsMeta } = require('../services/irs-ingestion');
    const [settings, articles, categories, newsMeta] = await Promise.all([
      getAllSettings(),
      db.all(`SELECT slug, updated_at FROM articles WHERE status = 'published' ORDER BY updated_at DESC`),
      getCategories(),
      getLastNewsMeta().catch(() => ({}))
    ]);
    const rawSiteUrl = (process.env.SITE_URL || (req.protocol + '://' + req.get('host'))).replace(/\/+$/, '');
    const siteUrl = rawSiteUrl.replace('://taxclearance.space', '://www.taxclearance.space');
    const latestArtMod = articles[0] && articles[0].updated_at ? String(articles[0].updated_at).split(/[T ]/)[0] : '';
    const latestNewsMod = newsMeta && newsMeta.latestPublishedTs ? String(newsMeta.latestPublishedTs).split(/[T ]/)[0] : latestArtMod;
    const tag = d => d ? `<lastmod>${d}</lastmod>` : '';

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${siteUrl}/</loc>${tag(latestNewsMod || latestArtMod)}<changefreq>daily</changefreq><priority>1.0</priority></url>
  <url><loc>${siteUrl}/file-your-own-taxes</loc><changefreq>weekly</changefreq><priority>0.98</priority></url>
  <url><loc>${siteUrl}/news</loc>${tag(latestNewsMod)}<changefreq>daily</changefreq><priority>0.96</priority></url>
  <url><loc>${siteUrl}/tools</loc><changefreq>weekly</changefreq><priority>0.95</priority></url>
  <url><loc>${siteUrl}/irs-updates</loc>${tag(latestNewsMod)}<changefreq>daily</changefreq><priority>0.95</priority></url>
  <url><loc>${siteUrl}/deadlines</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>
  <url><loc>${siteUrl}/articles</loc><changefreq>daily</changefreq><priority>0.85</priority></url>
  <url><loc>${siteUrl}/education</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>
  <url><loc>${siteUrl}/community</loc><changefreq>daily</changefreq><priority>0.8</priority></url>
  <url><loc>${siteUrl}/experts</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>
  <url><loc>${siteUrl}/about</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>${siteUrl}/contact</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
  <url><loc>${siteUrl}/editorial-policy</loc><changefreq>yearly</changefreq><priority>0.5</priority></url>
  <url><loc>${siteUrl}/privacy</loc><changefreq>yearly</changefreq><priority>0.4</priority></url>
  <url><loc>${siteUrl}/terms</loc><changefreq>yearly</changefreq><priority>0.4</priority></url>
  <url><loc>${siteUrl}/affiliate-disclosure</loc><changefreq>yearly</changefreq><priority>0.4</priority></url>`;

    require('../config/diy-filing').DIY_GUIDES.forEach(g => {
      xml += `\n  <url><loc>${siteUrl}/diy/${g.slug}</loc><changefreq>monthly</changefreq><priority>0.9</priority></url>`;
    });
    categories.filter(c => (c.article_count || 0) > 0).forEach(c => {
      xml += `\n  <url><loc>${siteUrl}/category/${c.slug}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`;
    });
    articles.filter(a => !DUPLICATE_REDIRECTS['/article/' + a.slug]).forEach(a => {
      const lastmod = a.updated_at ? String(a.updated_at).split(/[T ]/)[0] : new Date().toISOString().split('T')[0];
      xml += `\n  <url><loc>${siteUrl}/article/${a.slug}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>0.9</priority></url>`;
    });

    xml += '\n</urlset>';
    res.set('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

// RSS Feed
router.get('/rss.xml', async (req, res, next) => {
  try {
    const [settings, articles] = await Promise.all([
      getAllSettings(),
      db.all(`
        SELECT a.id, a.title, a.slug, a.excerpt, a.publish_date, a.created_at,
               c.name as category_name, u.display_name as author_name
        FROM articles a
        LEFT JOIN categories c ON a.category_id = c.id
        LEFT JOIN users u ON a.author_id = u.id
        WHERE a.status = 'published' AND (a.publish_date IS NULL OR a.publish_date <= CURRENT_TIMESTAMP)
        ORDER BY a.publish_date DESC, a.created_at DESC
        LIMIT 50
      `)
    ]);
    const siteUrl = process.env.SITE_URL || (req.protocol + '://' + req.get('host'));
    const siteName = settings.site_name || 'Tax Clearance';
    const siteDesc = settings.site_description || 'Independent Tax Publication';

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title><![CDATA[${siteName}]]></title>
    <link>${siteUrl}</link>
    <description><![CDATA[${siteDesc}]]></description>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
    <language>en-us</language>`;

    articles.forEach(a => {
      const pubDate = new Date(a.publish_date || a.created_at).toUTCString();
      xml += `
    <item>
      <title><![CDATA[${a.title}]]></title>
      <link>${siteUrl}/article/${a.slug}</link>
      <guid>${siteUrl}/article/${a.slug}</guid>
      <pubDate>${pubDate}</pubDate>
      <description><![CDATA[${a.excerpt || ''}]]></description>
      ${a.category_name ? `<category><![CDATA[${a.category_name}]]></category>` : ''}
    </item>`;
    });

    xml += `
  </channel>
</rss>`;
    res.set('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

// Robots.txt
router.get('/robots.txt', (req, res) => {
  const siteUrl = (process.env.SITE_URL || (req.protocol + '://' + req.get('host'))).replace(/\/+$/, '');
  res.set('Content-Type', 'text/plain');
  res.send(`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nDisallow: /login\nDisallow: /register\nDisallow: /search\nDisallow: /my-filing-plan\nDisallow: /newsletter/unsubscribe\nSitemap: ${siteUrl}/sitemap.xml\nSitemap: ${siteUrl}/rss.xml\n`);
});


// All Articles Route
router.get('/articles', async (req, res, next) => {
  try {
    const settings = await getAllSettings();
    const categories = await getCategories();
    
    const pageNum = parseInt(req.query.page) || 1;
    const limit = 12;
    const offset = (pageNum - 1) * limit;

    const articles = await db.all(`
      SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image, a.publish_date, a.created_at,
             c.name as category_name, c.slug as category_slug, c.color as category_color,
             u.display_name as author_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.author_id = u.id
      WHERE a.status = 'published' AND (a.publish_date IS NULL OR a.publish_date <= CURRENT_TIMESTAMP)
      ORDER BY a.publish_date DESC, a.created_at DESC
      LIMIT ? OFFSET ?
    `, [limit, offset]);
    
    const countRow = await db.get(`SELECT COUNT(*) as count FROM articles WHERE status = 'published' AND (publish_date IS NULL OR publish_date <= CURRENT_TIMESTAMP)`);
    const totalArticles = countRow.count;
    const totalPages = Math.ceil(totalArticles / limit);

    res.render('category', {
      category: { name: 'All Articles', slug: 'articles', description: 'Browse all our latest tax and finance articles.', color: '#6366f1', icon: '📚' },
      articles,
      total: totalArticles,
      categories,
      settings,
      page: 'articles',
      title: `All Articles | ${settings.site_name}`,
      description: 'Browse all tax and finance articles on TaxClearance.',
      currentPage: pageNum,
      totalPages,
      hasMore: pageNum < totalPages
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
