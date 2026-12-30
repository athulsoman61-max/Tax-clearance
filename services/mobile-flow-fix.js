/**
 * services/mobile-flow-fix.js
 * One-time idempotent DB cleanup removing stray literal commas inside .tc-flow-stack
 * caused by interpolating an unjoined array in flowDiagram() prior to fix.
 */
const FIX_KEY = 'mobile_flow_comma_fix_v1';

function stripFlowCommas(html) {
  if (!html || !html.includes('tc-flow-stack')) return html;
  return html.replace(/(<div class="tc-flow-stack">)([\s\S]*?)(<\/div>\s*<div class="tc-flow-text-alt">)/g, (_, open, body, close) => {
    const cleaned = body
      .replace(/<\/div>\s*,\s*<div/g, '</div>\n<div')
      .replace(/^\s*,\s*/g, '')
      .replace(/\s*,\s*$/g, '');
    return open + cleaned + close;
  });
}

async function runMobileFlowFix({ force = false } = {}) {
  const { db, clearArticlesCache } = require('../database/db');
  if (!force) {
    const done = await db.get(`SELECT value FROM settings WHERE key = ?`, [FIX_KEY]).catch(() => null);
    if (done && done.value === '1') return { skipped: true, fixed: 0 };
  }
  const rows = await db.all(`SELECT id, slug, content FROM articles WHERE content LIKE '%tc-flow-stack%'`);
  let fixed = 0;
  for (const row of rows) {
    const updated = stripFlowCommas(row.content);
    if (updated !== row.content) {
      await db.run(`UPDATE articles SET content = ? WHERE id = ?`, [updated, row.id]);
      fixed++;
    }
  }
  await db.run(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, '1')`, [FIX_KEY]);
  if (typeof clearArticlesCache === 'function') clearArticlesCache();
  return { skipped: false, fixed, scanned: rows.length };
}

module.exports = { stripFlowCommas, runMobileFlowFix, FIX_KEY };

if (require.main === module) {
  (async () => {
    const { initializeDatabase } = require('../database/db');
    const { runMigrations } = require('../database/migrations');
    await initializeDatabase();
    await runMigrations();
    console.log('✅ Mobile flowchart comma fix:', await runMobileFlowFix({ force: true }));
    process.exit(0);
  })().catch(e => { console.error(e); process.exit(1); });
}
