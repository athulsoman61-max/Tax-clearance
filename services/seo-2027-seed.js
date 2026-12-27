/**
 * services/seo-2027-seed.js
 * Idempotent upsert publisher for the 10 high-intent 2027 Filing Season (Tax Year 2026) guides.
 * Preserves existing indexed URLs, preserves publish_date on updated guides, sets real updated_at,
 * and recalculates category counts + clears article caches.
 *
 * Guarded in production by settings.seo_2027_guides_v1 = '1' so edits made later in Admin CMS
 * are NEVER overwritten on subsequent server restarts!
 */

const part1 = require('../data/seo-articles-2027-part1');
const part2 = require('../data/seo-articles-2027-part2');
const ALL_2027_GUIDES = [...part1, ...part2];

const SEED_VERSION_KEY = 'seo_2027_guides_v1';

async function sync2027SeoArticles({ force = false } = {}) {
  const { db, clearArticlesCache, clearCategoriesCache } = require('../database/db');

  if (!force) {
    const done = await db.get(`SELECT value FROM settings WHERE key = ?`, [SEED_VERSION_KEY]).catch(() => null);
    if (done && done.value === '1') {
      return { skipped: true, updated: 0, created: 0 };
    }
  }

  const authorRow = await db.get(`SELECT id FROM users ORDER BY id ASC LIMIT 1`).catch(() => null);
  const authorId = authorRow ? authorRow.id : 1;

  const catRows = await db.all(`SELECT id, slug FROM categories`);
  const catMap = Object.fromEntries(catRows.map(c => [c.slug, c.id]));

  let created = 0;
  let updated = 0;
  const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19);

  for (const g of ALL_2027_GUIDES) {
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

  // Recompute category article counts cleanly
  await db.exec(`UPDATE categories SET article_count = (SELECT COUNT(*) FROM articles WHERE articles.category_id = categories.id AND articles.status = 'published')`);
  await db.run(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, '1')`, [SEED_VERSION_KEY]);

  if (typeof clearArticlesCache === 'function') clearArticlesCache();
  if (typeof clearCategoriesCache === 'function') clearCategoriesCache();

  return { skipped: false, created, updated, total: ALL_2027_GUIDES.length };
}

module.exports = { ALL_2027_GUIDES, sync2027SeoArticles, SEED_VERSION_KEY };

if (require.main === module) {
  (async () => {
    const { initializeDatabase } = require('../database/db');
    const { runMigrations } = require('../database/migrations');
    await initializeDatabase();
    await runMigrations();
    const res = await sync2027SeoArticles({ force: true });
    console.log('✅ Synced 2027 SEO Articles:', res);
    process.exit(0);
  })().catch(e => {
    console.error(e);
    process.exit(1);
  });
}
