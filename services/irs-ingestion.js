/**
 * services/irs-ingestion.js
 * Automated Official IRS Updates Ingestion & Verification Engine.
 *
 * Flow (NO mandatory manual approval required):
 * 1. Fetch official public irs.gov pages (or receive authenticated email bulletin webhook).
 * 2. Deduplicate by canonical URL, content hash, and normalized title similarity.
 * 3. Classify into categories & detect exact guidance status (Proposed, Draft, Court Ruling, Final, Law, Tax Tip, etc.).
 * 4. Generate a strictly factual plain-English summary linked to the official irs.gov source.
 * 5. Run deterministic validation checks (official HTTPS URL, title quality, valid date,
 *    plausible tax year, verbatim number provenance, unambiguous status, no unsupported advice).
 * 6. ALL checks pass  -> auto-publish immediately (status='published', auto_published=1).
 *    ANY check fails  -> DO NOT publish; log as status='validation_failed' with retry schedule.
 *
 * Admin dashboard remains available for monitoring, manual corrections, unpublishing,
 * audit logs, manual retry, and the kill switch.
 */

const crypto = require('crypto');
const { db } = require('../database/db-turso');
const { logAudit } = require('../database/migrations');

const FETCH_TIMEOUT_MS = 12000;
const RATE_LIMIT_MS = 1500;
const MAX_RETRIES = 2;
const MAX_VALIDATION_RETRIES = 3;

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

const UNSUPPORTED_ADVICE_RE = /\b(you should sue|guaranteed refund|definitely claim|we recommend claiming|you are entitled to|file an amended return immediately|100% tax-free)\b/i;
const NAV_JUNK_RE = /^(subscribe|read more|click here|learn more|view all|home|newsroom|contact us|back to top)$/i;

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
    if (u.protocol !== 'https:') return null; // Strict HTTPS only for verified official sources
    if (!/(^|\.)irs\.gov$/i.test(u.hostname)) return null;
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
    if (rule.re.test(combined) && !matched.includes(rule.name)) matched.push(rule.name);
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
  const m = String(text || '').match(/\btax year\s+(202[4-9]|2030)\b/i) || String(text || '').match(/\b(202[4-9]|2030)\b/);
  return m ? m[1] : '';
}

function parseOfficialDate(dateStr) {
  const s = stripHtml(dateStr || '');
  if (!s) return null;
  const dt = new Date(s);
  if (Number.isNaN(dt.getTime())) return null;
  const yr = dt.getUTCFullYear();
  const maxYear = new Date().getUTCFullYear() + 1;
  if (yr < 2020 || yr > maxYear) return null;
  return dt;
}

function extractNumericTokens(text) {
  const matches = String(text || '').match(/\$?\d[\d,]*(?:\.\d+)?%?/g) || [];
  return [...new Set(matches.map(m => m.replace(/,/g, '')))];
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

function buildStructuredDraft(item, categories, docType, docNumber, taxYear) {
  const cleanTitle = stripHtml(item.title).slice(0, 220);
  const cleanExcerpt = stripHtml(item.excerpt || '').slice(0, 600);
  const statusLabel =
    docType === 'Proposed Rule' ? 'a proposed rule (not yet final law)' :
    docType === 'Draft Form' ? 'a draft IRS form (subject to revision before final release)' :
    docType === 'Court Decision' ? 'a court decision (subject to appeal or IRS response)' :
    docType === 'Final Guidance' ? 'official final IRS guidance' :
    docType === 'Enacted Law' ? 'enacted federal tax law' :
    docType === 'Tax Tip' ? 'an official IRS Tax Tip reminder' :
    docType === 'IRB Bulletin' ? 'an Internal Revenue Bulletin publication' :
    'an official IRS news release';

  const summary = `${cleanTitle}. Status: ${statusLabel}${taxYear ? ` (tax year ${taxYear})` : ''}${docNumber ? ` [${docNumber}]` : ''}. ${cleanExcerpt}`.trim();
  const whatChanged = cleanExcerpt
    ? `From the official IRS source: ${cleanExcerpt}`
    : 'See the linked official IRS.gov source for full text and exact details.';
  const actionRequired =
    docType === 'Proposed Rule' || docType === 'Draft Form'
      ? 'Informational only — no immediate filing change required. Monitor IRS.gov for final guidance before acting.'
      : docType === 'Court Decision'
        ? 'Informational update — monitor official IRS statements and consult a qualified professional before changing a filing position.'
        : 'Review the official IRS.gov link to confirm whether this update applies to your tax situation.';
  const uncertainties =
    docType === 'Proposed Rule'
      ? 'Proposed rules may change after public comment before final regulations take effect.'
      : docType === 'Draft Form'
        ? 'Draft forms are not final and may be revised before filing season.'
        : 'Federal guidance does not automatically conform to state tax rules.';

  return { summary, whatChanged, actionRequired, uncertainties };
}

/**
 * Deterministic verification gate.
 * Every check must pass for automatic publishing; otherwise item is held as validation_failed.
 */
function validateIrsCandidate({ canonicalUrl, title, excerpt, officialDate, taxYear, docNumber, docType, draft }) {
  const checks = [];
  const failures = [];
  const record = (name, ok, reason = '') => {
    checks.push({ name, ok, reason });
    if (!ok) failures.push(`${name}: ${reason}`);
  };

  // 1. Official HTTPS irs.gov URL
  const safeUrl = normalizeUrl(canonicalUrl);
  record('official_source', !!safeUrl, safeUrl ? 'Verified https://*.irs.gov URL' : 'Missing or non-IRS/non-HTTPS URL');

  // 2. Title quality & non-junk check
  const cleanTitle = stripHtml(title);
  const titleOk = cleanTitle.length >= 18 && cleanTitle.length <= 240 && /[a-zA-Z]{4,}/.test(cleanTitle) && !NAV_JUNK_RE.test(cleanTitle);
  record('title_quality', titleOk, titleOk ? 'Valid descriptive title' : 'Title too short, generic, or invalid');

  // 3. Source content / excerpt sufficiency
  const cleanExcerpt = stripHtml(excerpt);
  const excerptOk = cleanExcerpt.length >= 30;
  record('excerpt_sufficient', excerptOk, excerptOk ? 'Source excerpt present' : 'Missing or too-short source excerpt');

  // 4. Valid, plausible official publication date
  const parsedDate = parseOfficialDate(officialDate);
  record('official_date', !!parsedDate, parsedDate ? `Valid date (${parsedDate.toISOString().slice(0, 10)})` : 'Missing, ambiguous, or out-of-range publication date');

  // 5. Tax year sanity check
  const taxYearOk = !taxYear || /^(202[4-9]|2030)$/.test(String(taxYear));
  record('tax_year', taxYearOk, taxYearOk ? (taxYear ? `Valid tax year ${taxYear}` : 'No specific tax year required') : `Implausible tax year: ${taxYear}`);

  // 6. Ambiguous finality check (must not conflate Proposed/Draft with Final Regulation in same headline)
  const combined = `${cleanTitle} ${cleanExcerpt}`;
  const isAmbiguousStatus =
    (/\bproposed\s+(rule|regulation)\b/i.test(combined) && /\bfinal\s+(rule|regulation)\b/i.test(combined)) ||
    (/\bdraft\s+form\b/i.test(combined) && /\bfinal\s+version\b/i.test(combined));
  record('unambiguous_status', !isAmbiguousStatus, isAmbiguousStatus ? 'Conflicting draft/proposed and final status wording detected' : `Clear status: ${docType}`);

  // 7. Number provenance check — every number in generated summary must exist in the verified source text
  const sourcePool = new Set(extractNumericTokens(`${cleanTitle} ${cleanExcerpt} ${docNumber || ''} ${taxYear || ''}`));
  const summaryNums = extractNumericTokens(`${draft.summary} ${draft.whatChanged}`);
  const unverifiedNums = summaryNums.filter(n => !sourcePool.has(n));
  record('numbers_verified', unverifiedNums.length === 0, unverifiedNums.length === 0 ? 'All figures match source verbatim' : `Unverified figures detected: ${unverifiedNums.join(', ')}`);

  // 8. No unsupported personal tax advice
  const draftText = `${draft.summary} ${draft.whatChanged} ${draft.actionRequired}`;
  const hasBadAdvice = UNSUPPORTED_ADVICE_RE.test(draftText);
  record('no_unsupported_advice', !hasBadAdvice, hasBadAdvice ? 'Unsupported prescriptive tax-advice language detected' : 'Factual informational tone verified');

  return { passed: failures.length === 0, checks, failures };
}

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
        await new Promise(r => setTimeout(r, 700 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastErr;
}

async function isTitleTooSimilar(title, excludeId = null) {
  const key = normalizeTitleKey(title);
  if (!key) return false;
  const recent = await db.all(`SELECT id, title FROM irs_updates ORDER BY fetched_at DESC LIMIT 120`);
  for (const r of recent) {
    if (excludeId && r.id === excludeId) continue;
    if (normalizeTitleKey(r.title) === key) return true;
  }
  return false;
}

/**
 * Ingest candidate IRS items with automatic validation and auto-publishing.
 * Items passing all checks publish automatically (when autoPublish !== false).
 * Failed / ambiguous items are NEVER published and are logged as validation_failed.
 */
async function ingestItems(items, { autoPublish = true, actor = 'irs_sync' } = {}) {
  let fetched = 0, published = 0, validationFailed = 0, duplicates = 0, updated = 0, skipped = 0;

  for (const raw of (items || [])) {
    fetched++;
    const title = stripHtml(raw.title || '');
    const excerpt = stripHtml(raw.excerpt || '');
    const rawUrl = raw.canonical_url || raw.url || '';
    const canonical = normalizeUrl(rawUrl);

    // Reject completely invalid/non-IRS URLs immediately without publishing
    if (!canonical) {
      validationFailed++;
      await logAudit(actor, 'irs_validation_rejected', 'irs_updates', '', `Rejected non-IRS/invalid URL: ${String(rawUrl).slice(0, 140)}`);
      continue;
    }

    if (title.length < 10) {
      skipped++;
      continue;
    }

    const docType = detectDocType(title, excerpt, raw.source_key);
    const docNumber = raw.doc_number || extractDocNumber(`${title} ${excerpt}`);
    const taxYear = raw.tax_year || extractTaxYear(`${title} ${excerpt}`);
    const categories = classifyUpdate(title, excerpt);
    const affectedGroups = extractAffectedGroups(`${title} ${excerpt}`);
    const draft = buildStructuredDraft({ title, excerpt }, categories, docType, docNumber, taxYear);
    const hash = computeHash(`${title}|${excerpt}|${raw.official_date || ''}`);

    const validation = validateIrsCandidate({
      canonicalUrl: canonical,
      title,
      excerpt,
      officialDate: raw.official_date || '',
      taxYear,
      docNumber,
      docType,
      draft
    });

    const existing = await db.get(`SELECT * FROM irs_updates WHERE canonical_url = ?`, [canonical]);
    if (existing) {
      // Retry previously validation_failed item if content changed or retry window arrived
      if (existing.status === 'validation_failed' && (existing.retry_count || 0) < MAX_VALIDATION_RETRIES) {
        if (validation.passed && autoPublish) {
          await db.run(
            `UPDATE irs_updates SET title=?, doc_type=?, doc_number=?, tax_year=?, official_date=?, affected_groups=?, categories_json=?, raw_excerpt=?, draft_summary=?, what_changed=?, action_required=?, uncertainties=?, content_hash=?, status='published', validation_status='passed', validation_notes=?, auto_published=1, next_retry_at=NULL, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
            [title.slice(0, 240), docType, docNumber, taxYear, raw.official_date || '', affectedGroups.join(', '), JSON.stringify(categories), excerpt.slice(0, 800), draft.summary, draft.whatChanged, draft.actionRequired, draft.uncertainties, hash, JSON.stringify(validation.checks), existing.id]
          );
          published++;
          await logAudit(actor, 'irs_auto_published_retry', 'irs_updates', existing.id, `Passed validation on retry: ${title}`);
        } else {
          const nextCount = (existing.retry_count || 0) + 1;
          const delayHours = 6 * nextCount;
          const nextRetry = nextCount < MAX_VALIDATION_RETRIES
            ? new Date(Date.now() + delayHours * 3600000).toISOString()
            : null;
          await db.run(
            `UPDATE irs_updates SET raw_excerpt=?, content_hash=?, validation_status='failed', validation_notes=?, retry_count=?, next_retry_at=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
            [excerpt.slice(0, 800), hash, JSON.stringify(validation.failures), nextCount, nextRetry, existing.id]
          );
          validationFailed++;
        }
        continue;
      }

      if (existing.content_hash !== hash && excerpt.length >= 30) {
        await db.run(
          `UPDATE irs_updates SET raw_excerpt=?, content_hash=?, updated_at=CURRENT_TIMESTAMP, correction_note='Source page updated — verify details against IRS.gov link.' WHERE id=?`,
          [excerpt.slice(0, 800), hash, existing.id]
        );
        updated++;
      } else {
        duplicates++;
      }
      continue;
    }

    if (await isTitleTooSimilar(title)) {
      duplicates++;
      continue;
    }

    // Strict gate: publish automatically ONLY when every verification check passes
    const shouldPublish = validation.passed && autoPublish;
    const status = shouldPublish ? 'published' : (validation.passed ? 'pending_review' : 'validation_failed');
    const valStatus = validation.passed ? 'passed' : 'failed';
    const valNotes = JSON.stringify(validation.passed ? validation.checks : validation.failures);
    const nextRetry = !validation.passed ? new Date(Date.now() + 6 * 3600000).toISOString() : null;

    await db.run(
      `INSERT INTO irs_updates (
        source_key, source_identifier, canonical_url, title, doc_type, doc_number,
        tax_year, official_date, affected_groups, categories_json, raw_excerpt,
        draft_summary, what_changed, action_required, uncertainties, content_hash,
        status, validation_status, validation_notes, retry_count, next_retry_at, auto_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
        status,
        valStatus,
        valNotes,
        validation.passed ? 0 : 1,
        nextRetry,
        shouldPublish ? 1 : 0
      ]
    );

    if (shouldPublish) {
      published++;
    } else if (!validation.passed) {
      validationFailed++;
      await logAudit(actor, 'irs_validation_failed', 'irs_updates', canonical, validation.failures.join('; ').slice(0, 400));
    }
  }

  if (published > 0 || updated > 0 || validationFailed > 0) {
    await logAudit(actor, 'irs_ingest_summary', 'irs_updates', '', `published=${published}, failed=${validationFailed}, updated=${updated}, dup=${duplicates}, skipped=${skipped}`);
  }
  return { fetched, inserted: published, published, validationFailed, duplicates, updated, skipped };
}

async function runSyncJob({ triggerType = 'manual', actor = 'system' } = {}) {
  if (triggerType === 'scheduled') {
    const sw = await db.get(`SELECT value FROM settings WHERE key = 'irs_sync_enabled'`);
    if (!sw || sw.value !== '1') {
      return { status: 'paused', message: 'IRS auto-sync kill switch is OFF.' };
    }
  }

  const autoPubRow = await db.get(`SELECT value FROM settings WHERE key = 'irs_auto_publish'`);
  // Auto-publish ON by default when all validation checks pass; kill switch can turn it off
  const autoPublish = !autoPubRow || autoPubRow.value !== '0';

  const jobRes = await db.run(
    `INSERT INTO irs_sync_jobs (trigger_type, status) VALUES (?, 'running')`,
    [triggerType]
  );
  const jobId = jobRes.lastInsertRowid;

  let totalFetched = 0, totalPublished = 0, totalDup = 0, totalFailed = 0;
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
      totalPublished += res.published;
      totalDup += res.duplicates;
      totalFailed += res.validationFailed;
      await db.run(
        `UPDATE irs_sources SET last_success_at = CURRENT_TIMESTAMP, last_error = NULL, items_discovered = items_discovered + ? WHERE id = ?`,
        [res.published, s.id]
      );
    } catch (err) {
      totalFailed++;
      errors.push(`${s.source_key}: ${err.message}`);
      await db.run(`UPDATE irs_sources SET last_error = ? WHERE id = ?`, [String(err.message).slice(0, 400), s.id]);
    }
  }

  const finalStatus = errors.length > 0 && totalPublished === 0 && totalDup === 0 ? 'failed' : (errors.length > 0 || totalFailed > 0 ? 'partial' : 'success');
  await db.run(
    `UPDATE irs_sync_jobs SET status = ?, fetched_count = ?, new_count = ?, dup_count = ?, failed_count = ?, error_message = ?, finished_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [finalStatus, totalFetched, totalPublished, totalDup, totalFailed, errors.join(' | ').slice(0, 600), jobId]
  );
  await logAudit(actor, 'irs_sync_run', 'irs_sync_jobs', jobId, `${finalStatus}: fetched=${totalFetched}, published=${totalPublished}, dup=${totalDup}, failed=${totalFailed}`);

  return { jobId, status: finalStatus, fetched: totalFetched, newCount: totalPublished, published: totalPublished, duplicates: totalDup, failed: totalFailed, errors };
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
  validateIrsCandidate,
  parseIrsListingHtml,
  classifyUpdate,
  detectDocType,
  extractDocNumber,
  extractTaxYear,
  parseOfficialDate,
  extractNumericTokens,
  normalizeUrl,
  stripHtml,
  startIrsScheduler
};
