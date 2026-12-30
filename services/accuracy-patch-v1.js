/**
 * services/accuracy-patch-v1.js
 * Targeted idempotent accuracy update for two Cluster C guides:
 *  A. 1099-b-missing-cost-basis-stock-sales-2027 — clarify that missing basis on a 1099-B
 *     does NOT automatically mean the entire proceeds are taxable gain.
 *  B. rental-property-improvements-depreciation-vs-deduct — clarify that NOT every item under
 *     $2,500 is automatically immediately deductible (requires qualifying costs, consistent
 *     accounting procedures, itemized invoices, and timely annual election).
 *
 * Preserves existing URLs and updates updated_at ONLY on these two affected articles.
 * Guarded by settings.accuracy_patch_v1 = '1'.
 */

const CLUSTER_C = require('../data/phase2-cluster-c');
const PATCH_KEY = 'accuracy_patch_v1';
const TARGET_SLUGS = [
  '1099-b-missing-cost-basis-stock-sales-2027',
  'rental-property-improvements-depreciation-vs-deduct'
];

async function runAccuracyPatchV1({ force = false } = {}) {
  const { db, clearArticlesCache } = require('../database/db');
  if (!force) {
    const done = await db.get(`SELECT value FROM settings WHERE key = ?`, [PATCH_KEY]).catch(() => null);
    if (done && done.value === '1') return { skipped: true, updated: 0 };
  }

  const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19);
  let updated = 0;

  for (const slug of TARGET_SLUGS) {
    const src = CLUSTER_C.find(a => a.slug === slug);
    if (!src) continue;
    const row = await db.get(`SELECT id FROM articles WHERE slug = ?`, [slug]);
    if (!row) continue;
    await db.run(
      `UPDATE articles
       SET content = ?, excerpt = ?, seo_description = ?, updated_at = ?
       WHERE id = ?`,
      [src.content, src.excerpt, src.seo_description, nowIso, row.id]
    );
    updated++;
  }

  await db.run(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, '1')`, [PATCH_KEY]);
  if (typeof clearArticlesCache === 'function') clearArticlesCache();
  return { skipped: false, updated, slugs: TARGET_SLUGS };
}

module.exports = { runAccuracyPatchV1, PATCH_KEY, TARGET_SLUGS };

if (require.main === module) {
  (async () => {
    const { initializeDatabase } = require('../database/db');
    const { runMigrations } = require('../database/migrations');
    await initializeDatabase();
    await runMigrations();
    console.log('✅ Accuracy patch v1:', await runAccuracyPatchV1({ force: true }));
    process.exit(0);
  })().catch(e => { console.error(e); process.exit(1); });
}
