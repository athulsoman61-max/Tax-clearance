/**
 * database/migrations.js
 * Non-destructive, idempotent schema migrations for both Turso and local SQLite.
 * Preserves all existing production data, articles, users, and SEO history.
 */

const { db } = require('./db-turso');

const OFFICIAL_IRS_SOURCES = [
  {
    key: 'irs_newswire',
    name: 'IRS Newswire (News Releases)',
    url: 'https://www.irs.gov/newsroom/news-releases',
    source_type: 'public_page',
    description: 'Official IRS news releases published by National Media Relations. (Also available via email at irs.gov/newsroom/subscribe-to-irs-newswire.)'
  },
  {
    key: 'irs_tax_tips',
    name: 'IRS Tax Tips',
    url: 'https://www.irs.gov/newsroom/tax-tips',
    source_type: 'public_page',
    description: 'Short plain-English IRS Tax Tips on deductions, credits, scams, and filing season.'
  },
  {
    key: 'irs_guidewire',
    name: 'IRS GuideWire (Legal Guidance)',
    url: 'https://www.irs.gov/newsroom/irs-guidewire',
    source_type: 'public_page',
    description: 'Advance copies of IRS notices, revenue rulings, procedures, and regulations.'
  },
  {
    key: 'irs_bulletins',
    name: 'IRS News Bulletins',
    url: 'https://www.irs.gov/newsroom/irs-news-bulletins',
    source_type: 'public_page',
    description: 'Directory and announcements covering official IRS news bulletins.'
  },
  {
    key: 'irs_irb',
    name: 'Internal Revenue Bulletin (IRB)',
    url: 'https://www.irs.gov/irb',
    source_type: 'public_page',
    description: 'Authoritative weekly IRS Internal Revenue Bulletin publications.'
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

  // Safely add validation & auto-publish tracking columns to irs_updates
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN validation_status TEXT DEFAULT 'pending'`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN validation_notes TEXT`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN retry_count INTEGER DEFAULT 0`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN next_retry_at DATETIME`);
  await safeAlter(`ALTER TABLE irs_updates ADD COLUMN auto_published INTEGER DEFAULT 0`);

  // Ensure default IRS source rows exist without overwriting admin toggles
  for (const s of OFFICIAL_IRS_SOURCES) {
    await db.run(
      `INSERT OR IGNORE INTO irs_sources (source_key, name, url, source_type, description, enabled) VALUES (?, ?, ?, ?, ?, 1)`,
      [s.key, s.name, s.url, s.source_type, s.description]
    );
  }

  // Ensure default kill-switch setting exists; auto-publish ON for strictly validated items
  await db.run(
    `INSERT OR IGNORE INTO settings (key, value) VALUES ('irs_sync_enabled', '0')`
  );
  await db.run(
    `INSERT OR IGNORE INTO settings (key, value) VALUES ('irs_auto_publish', '1')`
  );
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
