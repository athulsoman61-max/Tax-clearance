/**
 * database/migrations.js
 * Non-destructive, idempotent schema migrations for both Turso and local SQLite.
 * Preserves all existing production data, articles, users, and SEO history.
 */

const { db } = require('./db-turso');

const OFFICIAL_IRS_SOURCES = [
  {
    key: 'irs_newsroom',
    name: 'IRS Newsroom',
    url: 'https://www.irs.gov/newsroom',
    source_type: 'public_page',
    description: 'Official IRS newsroom announcements and press releases.'
  },
  {
    key: 'irs_irb',
    name: 'Internal Revenue Bulletin (IRB)',
    url: 'https://www.irs.gov/irb',
    source_type: 'public_page',
    description: 'Authoritative weekly IRS Internal Revenue Bulletin publications.'
  },
  {
    key: 'treasury_press',
    name: 'U.S. Treasury Press Releases',
    url: 'https://home.treasury.gov/news/press-releases',
    source_type: 'public_page',
    description: 'Official U.S. Department of the Treasury press releases, tax policy, and regulatory rules.'
  },
  {
    key: 'fed_monetary',
    name: 'Federal Reserve — Monetary Policy (FOMC)',
    url: 'https://www.federalreserve.gov/feeds/press_monetary.xml',
    source_type: 'rss_xml',
    description: 'Official Federal Reserve RSS feed for FOMC statements and interest-rate policy decisions.'
  },
  {
    key: 'fed_press_all',
    name: 'Federal Reserve — All Press Releases',
    url: 'https://www.federalreserve.gov/feeds/press_all.xml',
    source_type: 'rss_xml',
    description: 'Official Federal Reserve RSS feed covering banking, regulation, and economic policy.'
  },
  {
    key: 'bls_cpi',
    name: 'BLS — Consumer Price Index (Inflation)',
    url: 'https://www.bls.gov/feed/cpi.rss',
    source_type: 'atom_xml',
    description: 'Official U.S. Bureau of Labor Statistics Atom feed for monthly CPI inflation releases.'
  },
  {
    key: 'bls_empsit',
    name: 'BLS — Employment Situation (Jobs)',
    url: 'https://www.bls.gov/feed/empsit.rss',
    source_type: 'atom_xml',
    description: 'Official U.S. Bureau of Labor Statistics Atom feed for monthly jobs and unemployment reports.'
  },
  {
    key: 'bls_latest',
    name: 'BLS — Major Economic Indicators',
    url: 'https://www.bls.gov/feed/bls_latest.rss',
    source_type: 'rss_xml',
    description: 'Official BLS RSS feed for headline economic indicator updates.'
  },
  {
    key: 'bea_releases',
    name: 'BEA — GDP, Income & PCE Releases',
    url: 'https://apps.bea.gov/rss/rss.xml',
    source_type: 'rss_xml',
    description: 'Official U.S. Bureau of Economic Analysis RSS feed for GDP, personal income, and PCE inflation.'
  },
  {
    key: 'irs_email_ingest',
    name: 'Authorized Email Bulletin Webhook',
    url: 'https://www.irs.gov/newsroom/subscribe-to-irs-newswire',
    source_type: 'email_webhook',
    description: 'Ingests forwarded official IRS Newswire / Tax Tips / GuideWire bulletins via authenticated POST /api/irs/ingest-email.'
  }
];

async function safeAlter(sql) {
  try {
    await db.exec(sql);
  } catch (e) {
    // Column already exists or SQLite duplicate-column notice — safe to ignore
    if (!/duplicate column|already exists/i.test(e.message || '')) {
      console.warn('Migration notice:', e.message);
    }
  }
}

async function runMigrations() {
  const tables = [
    `CREATE TABLE IF NOT EXISTS irs_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_key TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      source_type TEXT DEFAULT 'public_page',
      description TEXT,
      enabled INTEGER DEFAULT 1,
      last_attempt_at DATETIME,
      last_success_at DATETIME,
      last_error TEXT,
      items_discovered INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS irs_updates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_key TEXT NOT NULL,
      source_identifier TEXT,
      canonical_url TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      doc_type TEXT DEFAULT 'News Release',
      doc_number TEXT,
      tax_year TEXT,
      official_date TEXT,
      affected_groups TEXT,
      categories_json TEXT,
      raw_excerpt TEXT,
      draft_summary TEXT,
      what_changed TEXT,
      action_required TEXT,
      uncertainties TEXT,
      content_hash TEXT,
      status TEXT DEFAULT 'pending_review',
      reviewed_by TEXT,
      reviewed_at DATETIME,
      correction_note TEXT,
      linked_article_id INTEGER,
      fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS irs_sync_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trigger_type TEXT DEFAULT 'manual',
      status TEXT DEFAULT 'running',
      fetched_count INTEGER DEFAULT 0,
      new_count INTEGER DEFAULT 0,
      dup_count INTEGER DEFAULT 0,
      failed_count INTEGER DEFAULT 0,
      error_message TEXT,
      started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      finished_at DATETIME
    )`,
    `CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      target_type TEXT,
      target_id TEXT,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS pro_interest (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      persona TEXT,
      note TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS funnel_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_name TEXT NOT NULL,
      context TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  for (const sql of tables) {
    await db.exec(sql);
  }

  // Safely add consent + one-click unsubscribe fields to newsletter table
  await safeAlter(`ALTER TABLE newsletter ADD COLUMN unsubscribe_token TEXT`);
  await safeAlter(`ALTER TABLE newsletter ADD COLUMN consent_at DATETIME`);
  await safeAlter(`ALTER TABLE newsletter ADD COLUMN source TEXT`);

  // Explicit content-origin separation on articles table (original CMS content vs imported news)
  await safeAlter(`ALTER TABLE articles ADD COLUMN content_origin TEXT DEFAULT 'original'`);
  await db.run(`UPDATE articles SET content_origin = 'original' WHERE content_origin IS NULL OR content_origin = ''`);

  // Safely add validation & auto-publish tracking columns to irs_updates
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN validation_status TEXT DEFAULT 'pending'`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN validation_notes TEXT`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN retry_count INTEGER DEFAULT 0`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN next_retry_at DATETIME`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN auto_published INTEGER DEFAULT 0`);
  // Multi-agency Tax & Finance News columns (non-destructive)
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN source_agency TEXT DEFAULT 'IRS'`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN primary_category TEXT DEFAULT 'IRS News'`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN impact_summary TEXT`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN published_ts TEXT`);
  await safeAlter(`ALTER TABLE irs_sources ADD COLUMN source_agency TEXT DEFAULT 'IRS'`);

  // Disable legacy 404 IRS sub-pages cleanly while preserving historical rows
  await db.run(
    `UPDATE irs_sources SET enabled = 0, last_error = 'Retired URL (404 on irs.gov) — replaced by irs_newsroom'
     WHERE source_key IN ('irs_newswire', 'irs_tax_tips', 'irs_guidewire') AND enabled = 1`
  );

  // Ensure default official source rows exist without overwriting admin toggles
  for (const s of OFFICIAL_IRS_SOURCES) {
    const agency =
      s.key.startsWith('treasury_') ? 'U.S. Treasury' :
      s.key.startsWith('fed_') ? 'Federal Reserve' :
      s.key.startsWith('bls_') ? 'BLS' :
      s.key.startsWith('bea_') ? 'BEA' : 'IRS';
    await db.run(
      `INSERT OR IGNORE INTO irs_sources (source_key, name, url, source_type, description, enabled, source_agency) VALUES (?, ?, ?, ?, ?, 1, ?)`,
      [s.key, s.name, s.url, s.source_type, s.description, agency]
    );
    await db.run(`UPDATE irs_sources SET source_agency = ? WHERE source_key = ? AND (source_agency IS NULL OR source_agency = '')`, [agency, s.key]);
  }

  // Ensure default kill-switch setting exists; auto-publish ON for strictly validated items
  await db.run(
    `INSERT OR IGNORE INTO settings (key, value) VALUES ('irs_sync_enabled', '0')`
  );
  await db.run(
    `INSERT OR IGNORE INTO settings (key, value) VALUES ('irs_auto_publish', '1')`
  );

  // Idempotent cleanup of previously ingested official rows (strips `-row">`, decodes entities, fixes agency labels)
  try {
    const { stripHtml, agencyForSourceKey, detectDocType, extractPeriodMeta, classifyUpdate, pickPrimaryCategory } = require('../services/irs-ingestion');
    const rows = await db.all(`SELECT id, source_key, canonical_url, title, raw_excerpt, draft_summary, what_changed, source_agency, doc_type, tax_year FROM irs_updates`);
    for (const r of (rows || [])) {
      const cleanTitle = stripHtml(r.title || '');
      const cleanExcerpt = stripHtml(r.raw_excerpt || '');
      const cleanSummary = stripHtml(r.draft_summary || '');
      const cleanWhat = stripHtml(r.what_changed || '');
      const agency = r.canonical_url && /treasury\.gov/i.test(r.canonical_url) ? 'U.S. Treasury'
        : r.canonical_url && /federalreserve\.gov/i.test(r.canonical_url) ? 'Federal Reserve'
        : r.canonical_url && /bls\.gov/i.test(r.canonical_url) ? 'BLS'
        : r.canonical_url && /bea\.gov/i.test(r.canonical_url) ? 'BEA'
        : agencyForSourceKey(r.source_key);
      const docType = detectDocType(cleanTitle, cleanExcerpt, r.source_key);
      const periodMeta = extractPeriodMeta(`${cleanTitle} ${cleanExcerpt}`, r.source_key);
      const fixedTaxYear = (agency === 'BLS' || agency === 'BEA' || agency === 'Federal Reserve') ? '' : (periodMeta.taxYear || '');
      const cats = classifyUpdate(cleanTitle, cleanExcerpt, r.source_key);
      const primaryCat = pickPrimaryCategory(cats, r.source_key);
      if (
        cleanTitle !== (r.title || '') ||
        cleanExcerpt !== (r.raw_excerpt || '') ||
        cleanSummary !== (r.draft_summary || '') ||
        cleanWhat !== (r.what_changed || '') ||
        agency !== r.source_agency ||
        docType !== r.doc_type ||
        fixedTaxYear !== (r.tax_year || '')
      ) {
        await db.run(
          `UPDATE irs_updates SET title=?, raw_excerpt=?, draft_summary=?, what_changed=?, source_agency=?, doc_type=?, tax_year=?, primary_category=?, categories_json=? WHERE id=?`,
          [cleanTitle, cleanExcerpt, cleanSummary, cleanWhat, agency, docType, fixedTaxYear, primaryCat, JSON.stringify(cats), r.id]
        );
      }
    }
  } catch (e) {
    console.warn('News sanitization notice:', e.message);
  }
}

async function logAudit(actor, action, targetType, targetId, details = '') {
  try {
    await db.run(
      `INSERT INTO audit_logs (actor, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)`,
      [actor || 'system', action, targetType || '', String(targetId || ''), String(details || '').slice(0, 500)]
    );
  } catch (e) {
    console.warn('Audit log write warning:', e.message);
  }
}

module.exports = { runMigrations, logAudit, OFFICIAL_IRS_SOURCES };
