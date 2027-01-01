/**
 * services/bugfix-2027-v1.js
 * One-time idempotent DB repair:
 * 1. Fixes broken -2026 dependency link inside which-parent-claims-child-after-divorce-form-8332
 * 2. Adds crisp contextual interactive-checker CTA boxes onto the 5 matching high-value guides
 */
const FIX_KEY = 'bugfix_2027_checkers_links_v1';

const CHECKER_LINKS = [
  { slug: 'child-care-tax-credit-vs-fsa', marker: 'chk-cta-fsa', hash: '#checker-fsa', label: 'Try the Interactive 2026 FSA vs. Tax Credit Calculator →' },
  { slug: 'irs-payment-plan-installment-agreement', marker: 'chk-cta-pp', hash: '#checker-payment-plan', label: 'Try the 2027 IRS Payment Plan & Penalty Checker →' },
  { slug: 'w2-box-12-code-w-hsa-form-8889-2026', marker: 'chk-cta-hsa', hash: '#checker-hsa', label: 'Try the 2026 HSA Code W & Room Checker →' },
  { slug: 'skip-january-15-estimated-tax-payment-file-early-2027', marker: 'chk-cta-j15', hash: '#checker-jan15', label: 'Try the 3-Click Jan 15 vs. Feb 1 Eligibility Checker →' },
  { slug: 'child-turned-17-child-tax-credit-2026', marker: 'chk-cta-a17', hash: '#checker-age17', label: 'Try the Age-17 Child Tax Credit vs. $500 ODC Checker →' }
];

async function runBugfix2027V1({ force = false } = {}) {
  const { db, clearArticlesCache } = require('../database/db');
  if (!force) {
    const done = await db.get(`SELECT value FROM settings WHERE key = ?`, [FIX_KEY]).catch(() => null);
    if (done && done.value === '1') return { skipped: true, fixedLinks: 0, addedCtas: 0 };
  }

  let fixedLinks = 0;
  let addedCtas = 0;
  const nowIso = new Date().toISOString().replace('T', ' ').slice(0, 19);

  // 1. Fix broken -2026 dependency link inside stored articles
  const badRows = await db.all(
    `SELECT id, content FROM articles WHERE content LIKE '%qualifying-child-vs-qualifying-relative-irs-dependency-rules-2026%'`
  );
  for (const r of badRows) {
    const clean = String(r.content || '').replace(
      /qualifying-child-vs-qualifying-relative-irs-dependency-rules-2026/g,
      'qualifying-child-vs-qualifying-relative-irs-dependency-rules'
    );
    if (clean !== r.content) {
      await db.run(`UPDATE articles SET content = ?, updated_at = ? WHERE id = ?`, [clean, nowIso, r.id]);
      fixedLinks++;
    }
  }

  // 2. Add compact checker CTA right after opening/first </p> or before end on the 5 guides
  for (const c of CHECKER_LINKS) {
    const row = await db.get(`SELECT id, content FROM articles WHERE slug = ?`, [c.slug]);
    if (!row || String(row.content || '').includes(c.marker)) continue;
    const box = `\n<div class="checker-inline-cta ${c.marker}">
  <span>⚡ <strong>Quick Tool:</strong> Run your own numbers privately in your browser.</span>
  <a href="/tax-checkers${c.hash}">${c.label}</a>
</div>`;
    await db.run(`UPDATE articles SET content = ?, updated_at = ? WHERE id = ?`, [String(row.content || '') + box, nowIso, row.id]);
    addedCtas++;
  }

  await db.run(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, '1')`, [FIX_KEY]);
  if (typeof clearArticlesCache === 'function') clearArticlesCache();
  return { skipped: false, fixedLinks, addedCtas };
}

module.exports = { runBugfix2027V1, FIX_KEY };

if (require.main === module) {
  (async () => {
    const { initializeDatabase } = require('../database/db');
    const { runMigrations } = require('../database/migrations');
    await initializeDatabase();
    await runMigrations();
    console.log('✅ Bugfix 2027 v1:', await runBugfix2027V1({ force: true }));
    process.exit(0);
  })().catch(e => { console.error(e); process.exit(1); });
}
