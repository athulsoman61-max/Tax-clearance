/**
 * services/irs-ingestion.js
 * Compliant IRS newsroom & guidance ingestion service.
 * - Monitors official public irs.gov pages (the IRS does not provide native newsroom RSS).
 * - Also accepts authorized email bulletin payloads via POST /api/irs/ingest-email.
 * - Runs in draft-and-review mode by default. Never fabricates tax advice or citations.
 * - All fetched external content is treated as untrusted data and stripped/escaped safely.
 */

const crypto = require('crypto');
const { db } = require('../database/db-turso');
const { logAudit } = require('../database/migrations');

const FETCH_TIMEOUT_MS = 12000;
const RATE_LIMIT_MS = 1500;
const MAX_RETRIES = 2;

const CATEGORY_RULES = [
  { name: 'Scam Alerts', re: /\bscam|phishing|fraud|dirty dozen|impersonat|smishing|vishing|identity theft\b/i },
  { name: 'IRS Notices', re: /\bnotice\s+\d{4}|cp\d{3,4}|lt\d{2}|letter\s+\d+|5071c|backup withholding\b/i },
  { name: 'Forms & Instructions', re: /\bform\s+\d+|schedule\s+[a-z0-9]|draft form|instructions for|w-2|1099-[a-z]+|1040\b/i },
  { name: 'Crypto', re: /\bcrypto|digital asset|virtual currency|bitcoin|stablecoin|1099-da\b/i },
  { name: 'International Tax', re: /\bexpat|foreign|fbar|fatca|overseas|international|nonresident|treaty\b/i },
  { name: 'Retirement', re: /\b401\(k\)|ira\b|roth|rmd|pension|retirement|secure 2\.0|thrift savings\b/i },
  { name: 'Small Business', re: /\bsmall business|s-corp|partnership|1120|1065|payroll|employer|section 179|bonus depreciation|qbi\b/i },
  { name: 'Self-Employed', re: /\bself-employed|freelanc|gig|independent contractor|estimated tax|mileage|home office\b/i },
  { name: 'Deadlines', re: /\bdeadline|due date|extension|april 15|october 15|january 15|postponed|disaster relief.*deadline\b/i },
  { name: 'Filing Season', re: /\bfiling season|free file|direct file|e-file|refund|where's my refund|transcript\b/i },
  { name: 'Credits', re: /\bcredit|eitc|child tax credit|earned income|aotc|energy credit|saver's credit\b/i },
  { name: 'Deductions', re: /\bdeduction|standard deduction|itemize|salt|overtime|tips deduction|hsa|charitable\b/i },
  { name: 'Tax Law', re: /\bproposed regulation|final regulation|statute|congress|court|appeals court|ruling|rev\. proc\.|revenue ruling|treasury decision|t\.d\.\b/i }
];

function stripHtml(raw) {
  return String(raw || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeUrl(rawUrl) {
  try {
    const u = new URL(rawUrl, 'https://www.irs.gov');
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (!/(^|\.)irs\.gov$/i.test(u.hostname)) return null; // Only allow official irs.gov links
    u.hash = '';
    u.search = '';
    return u.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

function normalizeTitleKey(title) {
  return stripHtml(title).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function computeHash(text) {
  return crypto.createHash('sha256').update(String(text || '')).digest('hex');
}

function classifyUpdate(title, excerpt) {
  const combined = `${title || ''} ${excerpt || ''}`;
  const matched = ['IRS Updates'];
  for (const rule of CATEGORY_RULES) {
    if (rule.re.test(combined) && !matched.includes(rule.name)) {
      matched.push(rule.name);
    }
  }
  return matched;
}

function detectDocType(title, excerpt, sourceKey) {
  const t = `${title || ''} ${excerpt || ''}`;
  if (/\bproposed rule|proposed regulation|nprm\b/i.test(t)) return 'Proposed Rule';
  if (/\bdraft form|draft instructions\b/i.test(t)) return 'Draft Form';
  if (/\bcourt|appeals court|ruling|injunction\b/i.test(t)) return 'Court Decision';
  if (/\bfinal regulation|t\.d\.\s*\d+|rev\.\s*proc\.|rev\.\s*rul\.|notice\s+20\d{2}-\d+/i.test(t)) return 'Final Guidance';
  if (/\benacted|signed into law|public law|p\.l\.\s*\d+/i.test(t)) return 'Enacted Law';
  if (/\btax tip|scam|dirty dozen\b/i.test(t) || sourceKey === 'irs_tax_tips') return 'Tax Tip';
  if (/\birb\b|internal revenue bulletin/i.test(t) || sourceKey === 'irs_irb') return 'IRB Bulletin';
  return 'News Release';
}

function extractDocNumber(text) {
  const m = String(text || '').match(/\b(IR-\d{4}-\d+|Rev\.\s*Proc\.\s*\d{4}-\d+|Rev\.\s*Rul\.\s*\d{4}-\d+|Notice\s+\d{4}-\d+|T\.D\.\s*\d+|FS-\d{4}-\d+|IRS\s+Tax\s+Tip\s+\d{4}-\d+|IRB\s+\d{4}-\d+)\b/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}

function extractTaxYear(text) {
  const m = String(text || '').match(/\b(202[4-9]|2030)\b/);
  return m ? m[1] : '';
}

function extractAffectedGroups(text) {
  const groups = [];
  const t = String(text || '');
  if (/\bindividual|taxpayer|family|families|worker|employee|w-2\b/i.test(t)) groups.push('Individuals & Employees');
  if (/\bself-employed|freelanc|gig|contractor|1099\b/i.test(t)) groups.push('Freelancers / 1099');
  if (/\bsmall business|employer|business|corporation|partnership|payroll\b/i.test(t)) groups.push('Small Businesses');
  if (/\binvestor|capital gain|brokerage|crypto|digital asset|retirement|ira|401\(k\)\b/i.test(t)) groups.push('Investors & Retirees');
  if (/\bpreparer|cpa|enrolled agent|tax professional|practitioner\b/i.test(t)) groups.push('Tax Professionals');
  return groups.length > 0 ? groups : ['All U.S. Taxpayers'];
}

function buildStructuredDraft(item, categories, docType, docNumber, taxYear, affectedGroups) {
  const cleanTitle = stripHtml(item.title).slice(0, 220);
  const cleanExcerpt = stripHtml(item.excerpt || '').slice(0, 600);
  const statusLabel =
    docType === 'Proposed Rule' ? 'a proposed rule (not yet final law)' :
    docType === 'Draft Form' ? 'a draft IRS form (subject to revision before final release)' :
    docType === 'Court Decision' ? 'a court decision (monitor IRS response and appeals)' :
    docType === 'Final Guidance' ? 'official final IRS guidance' :
    docType === 'Enacted Law' ? 'enacted federal tax law' :
    'an official IRS announcement';

  const summary = `${cleanTitle}. This update represents ${statusLabel}${taxYear ? ` relevant to tax year ${taxYear}` : ''}${docNumber ? ` (${docNumber})` : ''}. ${cleanExcerpt}`.trim();
  const whatChanged = cleanExcerpt
    ? `Source excerpt: ${cleanExcerpt} Review the full official IRS release before updating any filing or withholding position.`
    : 'Review the linked official IRS document for exact figures, thresholds, and effective dates.';
  const actionRequired =
    docType === 'Proposed Rule' || docType === 'Draft Form'
      ? 'No immediate filing change required yet. Monitor official final guidance before relying on draft rules.'
      : docType === 'Tax Tip'
        ? 'Check whether this reminder applies to your upcoming return or recordkeeping.'
        : 'Confirm whether your filing status, business structure, or estimated payments are affected by checking the official IRS source link.';
  const uncertainties =
    docType === 'Proposed Rule'
      ? 'Proposed rules may change following public comment and before final regulations are issued.'
      : docType === 'Draft Form'
        ? 'Draft forms are informational until the IRS publishes final instructions.'
        : 'Verify state-tax conformity separately; federal IRS updates do not automatically apply to all states.';

  return { summary, whatChanged, actionRequired, uncertainties };
}

/**
 * Parse anchored links to official IRS newsroom items from an HTML listing page.
 * Conservative parser: only accepts clean irs.gov article paths and non-empty titles.
 */
function parseIrsListingHtml(html, sourceKey) {
  const found = [];
  const seen = new Set();
  const linkRe = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = linkRe.exec(String(html || ''))) !== null) {
    const rawHref = m[1];
    const text = stripHtml(m[2]);
    if (text.length < 18 || text.length > 220) continue;
    const isRelevantPath =
      /\/newsroom\/(?!subscribe|irs-news-bulletins|news-releases$|tax-tips$|irs-guidewire$)[a-z0-9-]+/i.test(rawHref) ||
      /\/irb\/\d{4}-\d+_irb/i.test(rawHref);
    if (!isRelevantPath) continue;
    const canonical = normalizeUrl(rawHref);
    if (!canonical || seen.has(canonical)) continue;
    seen.add(canonical);

    // Grab brief surrounding text window for date / excerpt clue (still strictly stripped)
    const startIdx = Math.max(0, m.index - 80);
    const endIdx = Math.min(html.length, m.index + m[0].length + 260);
    const contextText = stripHtml(html.slice(startIdx, endIdx));
    const dateMatch = contextText.match(/\b((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+20\d{2})\b/i);

    found.push({
      source_key: sourceKey,
      canonical_url: canonical,
      title: text,
      official_date: dateMatch ? dateMatch[1] : '',
      excerpt: contextText.replace(text, '').trim().slice(0, 320)
    });
    if (found.length >= 25) break;
  }
  return found;
}

async function fetchWithRetry(url, retries = MAX_RETRIES) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'TaxClearanceBot/1.0 (+https://www.taxclearance.space/editorial-policy)',
          'Accept': 'text/html,application/xhtml+xml'
        }
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
      return await res.text();
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt < retries) {
        const backoff = 700 * Math.pow(2, attempt);
        await new Promise(r => setTimeout(r, backoff));
      }
    }
  }
  throw lastErr;
}

async function isTitleTooSimilar(title) {
  const key = normalizeTitleKey(title);
  if (!key) return false;
  const recent = await db.all(`SELECT id, title FROM irs_updates ORDER BY fetched_at DESC LIMIT 120`);
  for (const r of recent) {
    if (normalizeTitleKey(r.title) === key) return true;
  }
  return false;
}

/**
 * Ingest an array of structured candidate IRS items (idempotent, deduplicated, safe).
 * Returns { fetched, inserted, duplicates, updated, skipped }.
 */
async function ingestItems(items, { autoPublish = false, actor = 'irs_sync' } = {}) {
  let fetched = 0, inserted = 0, duplicates = 0, updated = 0, skipped = 0;

  for (const raw of (items || [])) {
    fetched++;
    const canonical = normalizeUrl(raw.canonical_url || raw.url || '');
    const title = stripHtml(raw.title || '');
    if (!canonical || title.length < 10) {
      skipped++;
      continue;
    }

    const excerpt = stripHtml(raw.excerpt || '');
    const hash = computeHash(`${title}|${excerpt}|${raw.official_date || ''}`);
    const existing = await db.get(`SELECT * FROM irs_updates WHERE canonical_url = ?`, [canonical]);

    if (existing) {
      if (existing.content_hash !== hash && excerpt.length > 20) {
        await db.run(
          `UPDATE irs_updates SET raw_excerpt = ?, content_hash = ?, updated_at = CURRENT_TIMESTAMP, correction_note = COALESCE(correction_note, 'Source page changed since initial fetch — review diff.') WHERE id = ?`,
          [excerpt.slice(0, 800), hash, existing.id]
        );
        updated++;
      } else {
        duplicates++;
      }
      continue;
    }

    // Check title similarity against recent updates to avoid near-duplicate clutter
    if (await isTitleTooSimilar(title)) {
      duplicates++;
      continue;
    }

    const docType = detectDocType(title, excerpt, raw.source_key);
    const docNumber = raw.doc_number || extractDocNumber(`${title} ${excerpt}`);
    const taxYear = raw.tax_year || extractTaxYear(`${title} ${excerpt}`);
    const categories = classifyUpdate(title, excerpt);
    const affectedGroups = extractAffectedGroups(`${title} ${excerpt}`);
    const draft = buildStructuredDraft({ title, excerpt }, categories, docType, docNumber, taxYear, affectedGroups);

    // Narrow auto-publish only if explicitly enabled AND simple factual official announcement
    const canAutoPublish = autoPublish && ['News Release', 'Tax Tip', 'IRB Bulletin'].includes(docType);
    const status = canAutoPublish ? 'published' : 'pending_review';

    await db.run(
      `INSERT INTO irs_updates (
        source_key, source_identifier, canonical_url, title, doc_type, doc_number,
        tax_year, official_date, affected_groups, categories_json, raw_excerpt,
        draft_summary, what_changed, action_required, uncertainties, content_hash, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        raw.source_key || 'irs_newswire',
        raw.source_identifier || docNumber || canonical.split('/').pop(),
        canonical,
        title.slice(0, 240),
        docType,
        docNumber,
        taxYear,
        raw.official_date || '',
        affectedGroups.join(', '),
        JSON.stringify(categories),
        excerpt.slice(0, 800),
        draft.summary,
        draft.whatChanged,
        draft.actionRequired,
        draft.uncertainties,
        hash,
        status
      ]
    );
    inserted++;
  }

  if (inserted > 0 || updated > 0) {
    await logAudit(actor, 'irs_ingest', 'irs_updates', '', `inserted=${inserted}, updated=${updated}, dup=${duplicates}, skipped=${skipped}`);
  }
  return { fetched, inserted, duplicates, updated, skipped };
}

async function runSyncJob({ triggerType = 'manual', actor = 'system' } = {}) {
  // Respect database kill switch for scheduled runs
  if (triggerType === 'scheduled') {
    const sw = await db.get(`SELECT value FROM settings WHERE key = 'irs_sync_enabled'`);
    if (!sw || sw.value !== '1') {
      return { status: 'paused', message: 'IRS auto-sync kill switch is OFF.' };
    }
  }

  const autoPubRow = await db.get(`SELECT value FROM settings WHERE key = 'irs_auto_publish'`);
  const autoPublish = autoPubRow && autoPubRow.value === '1';

  const jobRes = await db.run(
    `INSERT INTO irs_sync_jobs (trigger_type, status) VALUES (?, 'running')`,
    [triggerType]
  );
  const jobId = jobRes.lastInsertRowid;

  let totalFetched = 0, totalNew = 0, totalDup = 0, totalFailed = 0;
  const errors = [];

  const sources = await db.all(`SELECT * FROM irs_sources WHERE source_type = 'public_page' AND enabled = 1`);
  for (let i = 0; i < sources.length; i++) {
    const s = sources[i];
    if (i > 0) await new Promise(r => setTimeout(r, RATE_LIMIT_MS));
    await db.run(`UPDATE irs_sources SET last_attempt_at = CURRENT_TIMESTAMP WHERE id = ?`, [s.id]);
    try {
      const html = await fetchWithRetry(s.url);
      const parsed = parseIrsListingHtml(html, s.source_key);
      const res = await ingestItems(parsed, { autoPublish, actor });
      totalFetched += res.fetched;
      totalNew += res.inserted;
      totalDup += res.duplicates;
      await db.run(
        `UPDATE irs_sources SET last_success_at = CURRENT_TIMESTAMP, last_error = NULL, items_discovered = items_discovered + ? WHERE id = ?`,
        [res.inserted, s.id]
      );
    } catch (err) {
      totalFailed++;
      const msg = `${s.source_key}: ${err.message}`;
      errors.push(msg);
      await db.run(`UPDATE irs_sources SET last_error = ? WHERE id = ?`, [String(err.message).slice(0, 400), s.id]);
    }
  }

  const finalStatus = totalFailed > 0 && totalNew === 0 && totalDup === 0 ? 'failed' : (totalFailed > 0 ? 'partial' : 'success');
  await db.run(
    `UPDATE irs_sync_jobs SET status = ?, fetched_count = ?, new_count = ?, dup_count = ?, failed_count = ?, error_message = ?, finished_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [finalStatus, totalFetched, totalNew, totalDup, totalFailed, errors.join(' | ').slice(0, 600), jobId]
  );
  await logAudit(actor, 'irs_sync_run', 'irs_sync_jobs', jobId, `${finalStatus}: fetched=${totalFetched}, new=${totalNew}, dup=${totalDup}, failed=${totalFailed}`);

  return { jobId, status: finalStatus, fetched: totalFetched, newCount: totalNew, duplicates: totalDup, failed: totalFailed, errors };
}

let schedulerHandle = null;
function startIrsScheduler(intervalHours = 6) {
  if (schedulerHandle) return;
  const ms = Math.max(1, intervalHours) * 60 * 60 * 1000;
  schedulerHandle = setInterval(() => {
    runSyncJob({ triggerType: 'scheduled', actor: 'scheduler' }).catch(err => {
      console.error('Scheduled IRS sync error:', err.message);
    });
  }, ms);
  if (schedulerHandle.unref) schedulerHandle.unref();
}

module.exports = {
  runSyncJob,
  ingestItems,
  parseIrsListingHtml,
  classifyUpdate,
  detectDocType,
  extractDocNumber,
  extractTaxYear,
  normalizeUrl,
  stripHtml,
  startIrsScheduler
};
