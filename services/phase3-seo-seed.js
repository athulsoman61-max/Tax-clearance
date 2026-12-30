/**
 * services/phase3-seo-seed.js
 * Idempotent upsert publisher for the 5 high-intent 2027 Filing Season (Tax Year 2026) guides:
 *  1. skip-january-15-estimated-tax-payment-file-early-2027
 *  2. 1099-k-personal-items-sold-at-a-loss-2026
 *  3. child-turned-17-child-tax-credit-2026
 *  4. irs-refund-reduced-debt-offset-injured-spouse-2027
 *  5. w2-box-12-code-w-hsa-form-8889-2026
 *
 * Also adds idempotent reverse companion links onto existing overlapping guides,
 * recalculates category counts, and clears caches.
 * Guarded by settings.seo_phase3_guides_v1 = '1' so future CMS edits are preserved.
 */

const part1 = require('../data/phase3-articles-part1');
const part2 = require('../data/phase3-articles-part2');

const ALL_PHASE3_GUIDES = [...part1, ...part2];
const PHASE3_VERSION_KEY = 'seo_phase3_guides_v1';

const REVERSE_LINKS = [
  {
    slug: 'january-15-2027-estimated-tax-deadline',
    marker: 'phase3-link-skip-jan15',
    heading: 'Planning to File Early Instead of Paying Jan 15?',
    text: 'Check the exact February 1, 2027 early-filing exception (and why it does not erase Q1–Q3 penalties):',
    href: '/article/skip-january-15-estimated-tax-payment-file-early-2027',
    label: 'Can I Skip the January 15 Estimated Tax Payment If I File Early? →'
  },
  {
    slug: 'side-hustle-taxes-1099-k-rules-2024',
    marker: 'phase3-link-1099k-loss',
    heading: 'Received a 1099-K for Used Personal Items Sold at a Loss?',
    text: 'See how to report non-taxable personal-item sales cleanly on Schedule 1 without triggering a matching notice:',
    href: '/article/1099-k-personal-items-sold-at-a-loss-2026',
    label: '1099-K for Personal Items Sold at a Loss (2026 Guide) →'
  },
  {
    slug: 'child-tax-credit-rules-2024',
    marker: 'phase3-link-turned-17',
    heading: 'Did Your Child Turn 17 During 2026?',
    text: 'Understand the December 31 age cliff and how the $2,200 Child Tax Credit shifts to the $500 Credit for Other Dependents:',
    href: '/article/child-turned-17-child-tax-credit-2026',
    label: 'My Child Turned 17 in 2026: Can I Still Claim the Child Tax Credit? →'
  },
  {
    slug: 'where-is-my-tax-refund',
    marker: 'phase3-link-refund-offset',
    heading: 'Refund Smaller Than Expected Because of an Old Debt?',
    text: 'Learn the difference between a Treasury Offset (Topic 203), an IRS CP12 adjustment, and Form 8379 Injured Spouse relief:',
    href: '/article/irs-refund-reduced-debt-offset-injured-spouse-2027',
    label: 'Why Did the IRS Reduce My Tax Refund for an Old Debt? →'
  },
  {
    slug: 'hsa-vs-fsa-healthcare-taxes',
    marker: 'phase3-link-code-w',
    heading: 'Confused by Code W in Box 12 of Your W-2?',
    text: 'Avoid double-deducting employer and pre-tax payroll HSA contributions on Form 8889 (updated with 2026 limits):',
    href: '/article/w2-box-12-code-w-hsa-form-8889-2026',
    label: 'W-2 Box 12 Code W & Form 8889 Explained (2026) →'
  }
];

async function syncPhase3SeoArticles({ force = false } = {}) {
  const { db, clearArticlesCache, clearCategoriesCache } = require('../database/db');

  if (!force) {
    const done = await db.get(`SELECT value FROM settings WHERE key = ?`, [PHASE3_VERSION_KEY]).catch(() => null);
    if (done && done.value === '1') {
      return { skipped: true, updated: 0, created: 0, backlinked: 0 };
    }
  }

  const authorRow = await db.get(`SELECT id FROM users ORDER BY id ASC LIMIT 1`).catch(() => null);
  const authorId = authorRow ? authorRow.id : 1;

  const catRows = await db.all(`SELECT id, slug FROM categories`);
  const catMap = Object.fromEntries(catRows.map(c => [c.slug, c.id]));

  let created = 0;
  let updated = 0;
  const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19);

  for (const g of ALL_PHASE3_GUIDES) {
    const categoryId = catMap[g.category_slug] || null;
    const existing = await db.get(`SELECT id, publish_date FROM articles WHERE slug = ?`, [g.slug]);

    if (existing) {
      await db.run(
        `UPDATE articles
         SET title = ?, content = ?, excerpt = ?, category_id = COALESCE(?, category_id),
             status = 'published', content_origin = 'original',
             is_featured = ?, featured_image = ?, featured_image_alt = ?, og_image = ?,
             seo_title = ?, seo_description = ?, seo_keywords = ?, reading_time = ?,
             updated_at = ?
         WHERE id = ?`,
        [
          g.title, g.content, g.excerpt, categoryId,
          g.is_featured ? 1 : 0, g.featured_image, g.featured_image_alt, g.featured_image,
          g.seo_title, g.seo_description, g.primary_keyword, g.reading_time,
          nowIso, existing.id
        ]
      );
      updated++;
    } else {
      await db.run(
        `INSERT INTO articles (
           title, slug, content, excerpt, author_id, category_id, status,
           publish_date, created_at, updated_at, is_featured, is_trending,
           featured_image, featured_image_alt, og_image,
           seo_title, seo_description, seo_keywords, reading_time, content_origin
         ) VALUES (?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, 'original')`,
        [
          g.title, g.slug, g.content, g.excerpt, authorId, categoryId,
          nowIso, nowIso, nowIso, g.is_featured ? 1 : 0,
          g.featured_image, g.featured_image_alt, g.featured_image,
          g.seo_title, g.seo_description, g.primary_keyword, g.reading_time
        ]
      );
      created++;
    }
  }

  let backlinked = 0;
  for (const cl of REVERSE_LINKS) {
    const row = await db.get(`SELECT id, content FROM articles WHERE slug = ?`, [cl.slug]);
    if (row && !String(row.content || '').includes(cl.marker)) {
      const box = `\n<div class="tc-next-box ${cl.marker}" style="margin-top:1.5rem;">
  <strong style="display:block;font-size:0.98rem;color:#0E2225;margin-bottom:0.25rem;">${cl.heading}</strong>
  <p style="margin:0 0 0.5rem;font-size:0.88rem;color:#4B5E61;">${cl.text}</p>
  <a href="${cl.href}" style="font-weight:700;color:#0F4C45;font-size:0.88rem;">${cl.label}</a>
</div>`;
      await db.run(`UPDATE articles SET content = ?, updated_at = ? WHERE id = ?`, [String(row.content || '') + box, nowIso, row.id]);
      backlinked++;
    }
  }

  await db.exec(`UPDATE categories SET article_count = (SELECT COUNT(*) FROM articles WHERE articles.category_id = categories.id AND articles.status = 'published')`);
  await db.run(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, '1')`, [PHASE3_VERSION_KEY]);

  if (typeof clearArticlesCache === 'function') clearArticlesCache();
  if (typeof clearCategoriesCache === 'function') clearCategoriesCache();

  return { skipped: false, created, updated, backlinked, total: ALL_PHASE3_GUIDES.length };
}

module.exports = { ALL_PHASE3_GUIDES, PHASE3_VERSION_KEY, syncPhase3SeoArticles };

if (require.main === module) {
  (async () => {
    const { initializeDatabase } = require('../database/db');
    const { runMigrations } = require('../database/migrations');
    await initializeDatabase();
    await runMigrations();
    const res = await syncPhase3SeoArticles({ force: true });
    console.log('✅ Synced Phase 3 SEO Guides:', res);
    process.exit(0);
  })().catch(e => {
    console.error(e);
    process.exit(1);
  });
}
