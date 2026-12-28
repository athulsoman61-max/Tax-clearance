const express = require('express');
const router = express.Router();
const { db } = require('../database/db');

// Infinite scroll API
router.get('/articles', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const perPage = parseInt(req.query.per_page) || 10;
    const offset = (page - 1) * perPage;
    const category = req.query.category || null;

    let query = `
      SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image, a.reading_time,
             a.publish_date, a.created_at, a.views,
             c.name as category_name, c.slug as category_slug, c.color as category_color, c.icon as category_icon,
             u.display_name as author_name
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      LEFT JOIN users u ON a.author_id = u.id
      WHERE a.status = 'published' AND (a.publish_date IS NULL OR a.publish_date <= CURRENT_TIMESTAMP)
    `;
    const params = [];

    if (category) {
      query += ' AND c.slug = ?';
      params.push(category);
    }

    query += ' ORDER BY a.publish_date DESC, a.created_at DESC LIMIT ? OFFSET ?';
    params.push(perPage, offset);

    const articles = await db.all(query, params);

    const countQuery = category
      ? `SELECT COUNT(*) as cnt FROM articles a LEFT JOIN categories c ON a.category_id = c.id WHERE a.status = 'published' AND c.slug = ?`
      : `SELECT COUNT(*) as cnt FROM articles WHERE status = 'published'`;
    
    const countParams = category ? [category] : [];
    const totalRow = await db.get(countQuery, countParams);
    const total = totalRow?.cnt || 0;

    res.json({
      articles,
      page,
      perPage,
      total,
      hasMore: offset + articles.length < total,
    });
  } catch (err) {
    next(err);
  }
});

// Live search API
router.get('/search', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (q.length < 2) return res.json([]);

    const results = await db.all(`
      SELECT a.id, a.title, a.slug, a.excerpt, a.featured_image,
             c.name as category_name, c.slug as category_slug, c.color as category_color
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.status = 'published' AND (a.title LIKE ? OR a.excerpt LIKE ? OR a.seo_keywords LIKE ?)
      ORDER BY a.views DESC LIMIT 6
    `, [`%${q}%`, `%${q}%`, `%${q}%`]);

    res.json(results);
  } catch (err) {
    next(err);
  }
});

// Trending articles
router.get('/trending', async (req, res, next) => {
  try {
    const articles = await db.all(`
      SELECT a.id, a.title, a.slug, a.views, a.reading_time,
             c.name as category_name, c.color as category_color
      FROM articles a
      LEFT JOIN categories c ON a.category_id = c.id
      WHERE a.status = 'published'
      ORDER BY a.views DESC LIMIT 5
    `);
    res.json(articles);
  } catch (err) {
    next(err);
  }
});

// ─── Public Verified Tax & Finance News API (Cached) ────────────────
router.get('/news', async (req, res) => {
  try {
    const { getPublishedNews, getLastNewsMeta, NEWS_CATEGORIES, formatNewsForDisplay, triggerSyncIfStale } = require('../services/irs-ingestion');
    if (process.env.NODE_ENV === 'production') triggerSyncIfStale({ maxAgeHours: 6, actor: 'api_news_ping' });
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const category = String(req.query.category || '').trim();
    const agency = String(req.query.agency || '').trim();
    const q = String(req.query.q || '').trim().slice(0, 100);
    const [rawItems, meta] = await Promise.all([
      getPublishedNews({ limit, category, agency, q }),
      getLastNewsMeta()
    ]);
    const seen = new Set();
    const items = [];
    for (const u of (rawItems || [])) {
      const f = formatNewsForDisplay(u, 220);
      const k = f.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (!k || seen.has(k)) continue;
      if (agency && f.source_agency !== agency) continue;
      seen.add(k);
      items.push(f);
    }
    res.set('Cache-Control', 'public, max-age=60');
    return res.json({ categories: NEWS_CATEGORIES, meta, count: items.length, items });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load news feed' });
  }
});

// ─── Public Verified Tax Rules API (2026 & 2027) ───────────────────
router.get('/tax-rules', (req, res) => {
  const { TAX_RULES } = require('../config/tax-rules');
  res.set('Cache-Control', 'public, max-age=3600');
  res.json(TAX_RULES);
});

// ─── Authorized IRS Email Bulletin Webhook ──────────────────────────
router.post('/irs/ingest-email', async (req, res) => {
  const crypto = require('crypto');
  const secret = process.env.IRS_INGEST_SECRET || '';
  if (!secret) {
    return res.status(503).json({ error: 'IRS email webhook is disabled until IRS_INGEST_SECRET is configured.' });
  }
  const authHeader = String(req.headers.authorization || '');
  const supplied = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const a = Buffer.from(supplied);
  const b = Buffer.from(secret);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { ingestItems } = require('../services/irs-ingestion');
    const items = Array.isArray(req.body.items) ? req.body.items : [req.body];
    // Respect admin kill switch: if irs_auto_publish explicitly set to '0', hold instead of publishing
    const autoPubRow = await db.get(`SELECT value FROM settings WHERE key = 'irs_auto_publish'`);
    const autoPublish = !autoPubRow || autoPubRow.value !== '0';
    const result = await ingestItems(items, { autoPublish, actor: 'email_webhook' });
    return res.json({ ok: true, ...result });
  } catch (err) {
    console.error('IRS email ingest error:', err.message);
    return res.status(400).json({ error: 'Invalid ingestion payload' });
  }
});

// ─── Private Pro Interest / Demand Validation Waitlist ──────────────
const { createRateLimiter } = require('../middleware/rate-limit');
router.post('/pro-interest', createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 }), async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const persona = String(req.body.persona || '').trim().slice(0, 80);
  const note = String(req.body.note || '').trim().slice(0, 300);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  try {
    await db.run('INSERT OR IGNORE INTO pro_interest (email, persona, note) VALUES (?, ?, ?)', [email, persona, note]);
    return res.json({ success: true, message: 'Thanks! We\'ll notify you if Tax Clearance Pro launches.' });
  } catch {
    return res.status(500).json({ success: false, message: 'Could not save your interest right now.' });
  }
});

// ─── Ask Tax Clearance (Grounded IRS-Sourced Retrieval Assistant) ───
router.post('/ask', createRateLimiter({ windowMs: 5 * 60 * 1000, max: 30, message: 'Too many questions. Please wait a few minutes.' }), async (req, res) => {
  try {
    const { answerQuestion } = require('../services/tax-assistant');
    const result = await answerQuestion({
      question: req.body.question,
      taxYear: req.body.taxYear || 2026,
      db
    });
    return res.status(result.ok ? 200 : 400).json(result);
  } catch (err) {
    console.error('Assistant error:', err.message);
    return res.status(503).json({
      ok: false,
      code: 'assistant_unavailable',
      mode: 'unavailable',
      answer: 'The assistant is temporarily unavailable. Please use our verified guides and official IRS.gov resources.',
      citations: [{ title: 'IRS Interactive Tax Assistant', url: 'https://www.irs.gov/help/ita', date: '2026-12-26', taxYear: 'All' }],
      relatedLinks: [{ label: 'Free Tax Tools', url: '/tools' }]
    });
  }
});

// Feedback on assistant answers (stores ONLY matchedId & helpful boolean — NO query text/PII)
router.post('/ask/feedback', createRateLimiter({ windowMs: 5 * 60 * 1000, max: 40 }), async (req, res) => {
  const matchedId = String(req.body.matchedId || '').replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
  const helpful = req.body.helpful ? 'helpful' : 'not_helpful';
  try {
    await db.run('INSERT INTO funnel_events (event_name, context) VALUES (?, ?)', ['assistant_feedback', `${matchedId}:${helpful}`.slice(0, 64)]);
    return res.json({ ok: true });
  } catch {
    return res.json({ ok: false });
  }
});

// ─── Optional $19/Tax Season Pro Entitlement & Sandbox Checkout Stub ─
router.get('/pro/entitlement', (req, res) => {
  const { getFeatureFlags } = require('../config/feature-flags');
  const flags = getFeatureFlags();
  // Live entitlement checks will verify authenticated session + payment provider record once enabled.
  return res.json({
    enabled: flags.pro.enabled,
    billingMode: flags.pro.billingMode,
    priceSeason: flags.pro.priceSeason,
    billingLabel: flags.pro.billingLabel,
    entitled: false
  });
});

router.post('/pro/checkout-stub', createRateLimiter({ windowMs: 15 * 60 * 1000, max: 15 }), (req, res) => {
  const { getFeatureFlags } = require('../config/feature-flags');
  const flags = getFeatureFlags();
  if (!flags.pro.enabled) {
    return res.status(503).json({
      ok: false,
      mode: 'disabled',
      priceSeason: flags.pro.priceSeason,
      message: `The optional $${flags.pro.priceSeason}/season pass is not active yet. All core filing tools, checklists, calculators, and IRS-sourced guidance remain free.`
    });
  }
  return res.json({
    ok: true,
    mode: flags.pro.billingMode,
    priceSeason: flags.pro.priceSeason,
    billingLabel: flags.pro.billingLabel,
    message: `Sandbox checkout stub ($${flags.pro.priceSeason} one-time for tax year ${Number(req.body.planYear) || 2026}). No real charge was created — connect a live payment provider after approval.`
  });
});

// ─── Privacy-Respecting Anonymous Funnel Event Tracking (Zero PII) ──
const ALLOWED_FUNNEL_EVENTS = new Set([
  'diy_hub_view',
  'wizard_complete',
  'refund_est_used',
  'software_filter',
  'software_link_click',
  'guide_to_tool',
  'checklist_print',
  'newsletter_cta_click',
  'plan_start',
  'plan_resume',
  'task_toggle',
  'pro_preview',
  'assistant_ask',
  'summary_export',
  'assistant_feedback'
]);
router.post('/funnel-event', createRateLimiter({ windowMs: 5 * 60 * 1000, max: 60 }), async (req, res) => {
  const eventName = String(req.body.event || '').trim();
  const context = String(req.body.context || '').trim().replace(/[^a-zA-Z0-9_\-:\/]/g, '').slice(0, 64);
  if (!ALLOWED_FUNNEL_EVENTS.has(eventName)) {
    return res.status(400).json({ ok: false });
  }
  try {
    // Stores ONLY event name & short context tag — NO IP, NO cookies, NO SSNs, NO income values
    await db.run('INSERT INTO funnel_events (event_name, context) VALUES (?, ?)', [eventName, context]);
    return res.json({ ok: true });
  } catch {
    return res.json({ ok: false });
  }
});

module.exports = router;
