/**
 * services/phase2-seo-seed.js
 * Idempotent upsert publisher for Phase 2 Organic SEO Growth:
 * - Refreshes 2 priority pillar guides (preserving original publish_date)
 * - Publishes 10 original high-intent guides across 3 clusters (A, B, C)
 * - Applies a surgical 2026 factual patch to existing form-2441-child-dependent-care-credit-guide-2026
 *   (replacing outdated 20%–35% credit rate & $5,000 FSA wording with verified 2026 20%–50% & $7,500/$3,750 MFS rules)
 * - Recalculates category counts and clears caches.
 *
 * Guarded by settings.seo_phase2_guides_v1 = '1' so future CMS edits are never overwritten on restart.
 */

const { PILLARS } = require('../data/phase2-pillars');
const CLUSTER_A = require('../data/phase2-cluster-a');
const CLUSTER_B = require('../data/phase2-cluster-b');
const CLUSTER_C = require('../data/phase2-cluster-c');

const ALL_PHASE2_GUIDES = [...PILLARS, ...CLUSTER_A, ...CLUSTER_B, ...CLUSTER_C];
const PHASE2_VERSION_KEY = 'seo_phase2_guides_v1';

const FORM_2441_SLUG = 'form-2441-child-dependent-care-credit-guide-2026';

function patchForm2441Content(html) {
  let out = String(html || '');
  // Replace outdated 20%–35% credit rate wording with verified 2026 20%–50% tiers
  out = out
    .replace(/20%\s*(?:to|–|-|&ndash;|&mdash;)\s*35%/gi, '20%–50%')
    .replace(/between 20% and 35%/gi, 'between 20% and 50%')
    .replace(/up to 35%\s*(of qualifying|credit rate|rate)/gi, 'up to 50% $1')
    .replace(/maximum (?:credit )?rate of 35%/gi, 'maximum credit rate of 50%')
    .replace(/\$1,050\s*(?:\(|for one)/gi, '$1,500 (')
    .replace(/\$2,100\s*(?:\(|for two)/gi, '$3,000 (');

  // Update outdated $5,000 / $2,500 MFS Dependent Care FSA cap wording where tied to FSA/DCFSA/Box 10/dependent care
  out = out
    .replace(/(Dependent Care FSA[^.<]{0,80}?)\$5,000/gi, '$1$7,500')
    .replace(/(dependent care benefits?[^.<]{0,80}?)\$5,000/gi, '$1$7,500')
    .replace(/(Box 10[^.<]{0,80}?)\$5,000/gi, '$1$7,500')
    .replace(/\$5,000\s*\(\s*\$2,500\s*(?:if\s+)?(?:MFS|Married Filing Separately)/gi, '$7,500 ($3,750 MFS')
    .replace(/\$2,500\s*(?:if\s+)?(?:Married Filing Separately|MFS)/gi, '$3,750 MFS');

  // Catch any remaining standalone "35%" tied to Form 2441 credit cap language
  out = out.replace(/maxes out at 35%/gi, 'maxes out at 50%');

  const updateMarker = 'phase2-2026-form2441-note';
  if (!out.includes(updateMarker)) {
    const banner = `<div class="tc-takeaways ${updateMarker}" style="margin:0 0 1.4rem;">
  <div class="tc-takeaways-title">2026 Rule Update (Reviewed December 28, 2026)</div>
  <ul>
    <li><strong>Credit rate expanded to 20%–50%:</strong> Under tax year 2026 rules, Form 2441 rises to a <strong>50% maximum rate</strong> (AGI &le;$15,000 single / &le;$30,000 MFJ), plateaus at <strong>35%</strong> until $75,000 single / $150,000 MFJ, and phases down to a <strong>20% floor</strong> above $103,000 single / $206,000 MFJ. Expense caps remain $3,000 (1 child) / $6,000 (2+ children).</li>
    <li><strong>Dependent Care FSA cap rose to $7,500:</strong> Starting in 2026, the federal exclusion rises from $5,000 to <strong>$7,500 ($3,750 MFS)</strong> for employers that adopt the higher limit.</li>
    <li><strong>Compare side by side:</strong> <a href="/article/child-care-tax-credit-vs-fsa">Dependent Care FSA vs. Child and Dependent Care Tax Credit (2026) &rarr;</a> · <a href="/article/w2-box-10-dependent-care-benefits-form-2441">W-2 Box 10 Walkthrough &rarr;</a></li>
  </ul>
</div>\n`;
    out = banner + out;
  }
  return out;
}

const COMPANION_LINKS = [
  {
    slug: 'can-you-give-money-to-child-without-gift-tax-return-2026',
    marker: 'phase2-companion-gift',
    heading: 'Received Money From Parents Instead?',
    text: 'If you are the recipient wondering whether to report a family gift (or checking the $100,000+ foreign-gift Form 3520 rule), read our companion flowchart guide:',
    href: '/article/report-gift-from-parents-on-tax-return',
    label: 'Do I Have to Report a Gift From My Parents on My Tax Return? →'
  },
  {
    slug: '2026-capital-gains-tax-rates',
    marker: 'phase2-companion-1099b',
    heading: 'Missing or $0 Cost Basis on Form 1099-B?',
    text: 'Sold RSUs, ESPP, inherited, or pre-2011 stock where Box 1e is blank or wrong? Fix it cleanly on Form 8949 before overpaying capital gains tax:',
    href: '/article/1099-b-missing-cost-basis-stock-sales-2027',
    label: '1099-B Missing Cost Basis: Form 8949 Code B Guide →'
  },
  {
    slug: 'repairs-vs-improvements-rental-property-tax-difference-2026',
    marker: 'phase2-companion-rental',
    heading: 'Deciding Between Year-1 Safe Harbor vs. 27.5-Year Depreciation?',
    text: 'Once you classify a project as an improvement, use our landlord Schedule E decision flowchart covering Form 4562 and the $2,500 de minimis safe harbor:',
    href: '/article/rental-property-improvements-depreciation-vs-deduct',
    label: 'Rental Property Improvements: Depreciate vs. Deduct Now →'
  }
];

async function syncPhase2SeoArticles({ force = false } = {}) {
  const { db, clearArticlesCache, clearCategoriesCache } = require('../database/db');

  if (!force) {
    const done = await db.get(`SELECT value FROM settings WHERE key = ?`, [PHASE2_VERSION_KEY]).catch(() => null);
    if (done && done.value === '1') {
      return { skipped: true, updated: 0, created: 0, patchedForm2441: false };
    }
  }

  const authorRow = await db.get(`SELECT id FROM users ORDER BY id ASC LIMIT 1`).catch(() => null);
  const authorId = authorRow ? authorRow.id : 1;

  const catRows = await db.all(`SELECT id, slug FROM categories`);
  const catMap = Object.fromEntries(catRows.map(c => [c.slug, c.id]));

  let created = 0;
  let updated = 0;
  const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19);

  for (const g of ALL_PHASE2_GUIDES) {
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

  // Targeted surgical patch on existing form-2441-child-dependent-care-credit-guide-2026
  let patchedForm2441 = false;
  const f2441 = await db.get(`SELECT id, title, content, excerpt, seo_description FROM articles WHERE slug = ?`, [FORM_2441_SLUG]);
  if (f2441) {
    const newContent = patchForm2441Content(f2441.content);
    const newExcerpt = String(f2441.excerpt || '')
      .replace(/20%\s*(?:to|–|-)\s*35%/gi, '20%–50%')
      .replace(/\$5,000/g, '$7,500');
    const newSeoDesc = String(f2441.seo_description || '')
      .replace(/20%\s*(?:to|–|-)\s*35%/gi, '20%–50%')
      .replace(/\$5,000/g, '$7,500');
    if (newContent !== f2441.content || newExcerpt !== (f2441.excerpt || '') || newSeoDesc !== (f2441.seo_description || '')) {
      await db.run(
        `UPDATE articles SET content = ?, excerpt = ?, seo_description = ?, updated_at = ? WHERE id = ?`,
        [newContent, newExcerpt, newSeoDesc, nowIso, f2441.id]
      );
      patchedForm2441 = true;
    }
  }

  // Idempotent reverse internal links on existing Cluster C organic landing pages
  let backlinked = 0;
  for (const cl of COMPANION_LINKS) {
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
  await db.run(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, '1')`, [PHASE2_VERSION_KEY]);

  if (typeof clearArticlesCache === 'function') clearArticlesCache();
  if (typeof clearCategoriesCache === 'function') clearCategoriesCache();

  return { skipped: false, created, updated, patchedForm2441, backlinked, total: ALL_PHASE2_GUIDES.length };
}

module.exports = {
  PILLARS,
  CLUSTER_A,
  CLUSTER_B,
  CLUSTER_C,
  ALL_PHASE2_GUIDES,
  PHASE2_VERSION_KEY,
  patchForm2441Content,
  syncPhase2SeoArticles
};

if (require.main === module) {
  (async () => {
    const { initializeDatabase } = require('../database/db');
    const { runMigrations } = require('../database/migrations');
    await initializeDatabase();
    await runMigrations();
    const res = await syncPhase2SeoArticles({ force: true });
    console.log('✅ Synced Phase 2 SEO Guides:', res);
    process.exit(0);
  })().catch(e => {
    console.error(e);
    process.exit(1);
  });
}
