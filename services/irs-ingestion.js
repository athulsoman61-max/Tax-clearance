/**
 * services/irs-ingestion.js
 * Automated Official U.S. Tax & Finance News Ingestion, Verification & Publishing Engine.
 *
 * Verified Primary Official Sources:
 * - IRS (irs.gov/newsroom, irs.gov/irb, optional email bulletin webhook)
 * - U.S. Department of the Treasury (home.treasury.gov/news/press-releases)
 * - Federal Reserve Board (federalreserve.gov/feeds/press_monetary.xml & press_all.xml)
 * - Bureau of Labor Statistics (bls.gov/feed/cpi.rss, empsit.rss, bls_latest.rss)
 * - Bureau of Economic Analysis (apps.bea.gov/rss/rss.xml)
 *
 * Flow (NO mandatory manual approval required):
 * 1. Fetch official RSS/Atom XML or public HTML pages with timeout, retries & polite rate limits.
 * 2. Deduplicate by canonical HTTPS URL, content hash, and normalized title similarity.
 * 3. Classify into primary feed categories (IRS News, Tax Law, Economy, Interest Rates, Inflation, Jobs, Personal Finance).
 * 4. Generate strictly factual original summary + grounded "What this means for your money and taxes" ONLY when supported.
 * 5. Run deterministic verification gate (allow-listed official HTTPS host, title, excerpt, valid date,
 *    tax year sanity, unambiguous status, verbatim number provenance, zero unsupported advice).
 * 6. ALL pass -> auto-publish immediately (status='published', auto_published=1).
 *    ANY fail -> log as status='validation_failed' with retry schedule; NEVER publish unverified reports.
 */

const crypto = require('crypto');
const { db } = require('../database/db-turso');
const { logAudit } = require('../database/migrations');

const FETCH_TIMEOUT_MS = 12000;
const RATE_LIMIT_MS = 1200;
const MAX_RETRIES = 2;
const MAX_VALIDATION_RETRIES = 3;
const NEWS_CACHE_TTL_MS = 60 * 1000;

const ALLOWED_OFFICIAL_HOSTS = [
  'irs.gov',
  'home.treasury.gov',
  'treasury.gov',
  'federalreserve.gov',
  'bls.gov',
  'bea.gov',
  'apps.bea.gov'
];

const NEWS_CATEGORIES = [
  'IRS News',
  'Tax Law',
  'Economy',
  'Interest Rates',
  'Inflation',
  'Jobs',
  'Personal Finance'
];

const CATEGORY_RULES = [
  { name: 'Interest Rates', re: /\bfomc\b|federal funds|interest rate|rate cut|rate hike|monetary policy|discount rate|treasury yield|borrow/i },
  { name: 'Inflation', re: /\bcpi\b|consumer price index|\bppi\b|producer price|\bpce\b|inflation|price index|cost of living|gasoline/i },
  { name: 'Jobs', re: /\bpayroll|employment situation|unemployment|jobless|nonfarm|jolts|job openings|wages|labor market|hiring/i },
  { name: 'Tax Law', re: /\bproposed regulation|final regulation|final rule|statute|congress|court|appeals court|ruling|rev\. proc\.|revenue ruling|treasury decision|t\.d\.|tax credit|penalty relief|safe harbor|guidance/i },
  { name: 'Personal Finance', re: /\bpersonal income|disposable personal income|outlays|consumer spending|saving rate|401\(k\)|ira\b|roth|retirement|mortgage|student loan|credit card|household|digital asset/i },
  { name: 'Economy', re: /\bgdp\b|gross domestic product|economic|trade balance|tariff|deficit|fiscal|treasury issues|genius act|capital requirement|banking/i },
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
  { name: 'Deductions', re: /\bdeduction|standard deduction|itemize|salt|overtime|tips deduction|hsa|charitable\b/i }
];

const UNSUPPORTED_ADVICE_RE = /\b(you should sue|guaranteed refund|definitely claim|we recommend claiming|you are entitled to|file an amended return immediately|100% tax-free|buy stocks now|sell stocks now|guaranteed return)\b/i;
const NAV_JUNK_RE = /^(subscribe|read more|click here|learn more|view all|home|newsroom|contact us|back to top|topics in the news|reliance on guidance)$/i;

// ─── Simple in-memory response cache (invalidated on writes) ───────
let newsCache = new Map();
function clearNewsCache() {
  newsCache.clear();
}

function decodeHtmlEntities(input) {
  let s = String(input || '');
  for (let pass = 0; pass < 2; pass++) {
    s = s
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;|&#x27;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&mdash;|&#8212;|&#x2014;/gi, '—')
      .replace(/&ndash;|&#8211;|&#x2013;/gi, '–')
      .replace(/&rsquo;|&lsquo;|&#8217;|&#8216;/gi, "'")
      .replace(/&rdquo;|&ldquo;|&#8220;|&#8221;/gi, '"')
      .replace(/&hellip;|&#8230;/gi, '…')
      .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
        const cp = parseInt(hex, 16);
        return cp > 0 && cp < 0x110000 ? String.fromCodePoint(cp) : '';
      })
      .replace(/&#(\d+);/g, (_, dec) => {
        const cp = parseInt(dec, 10);
        return cp > 0 && cp < 0x110000 ? String.fromCodePoint(cp) : '';
      });
  }
  return s;
}

function stripHtml(raw) {
  let s = decodeHtmlEntities(raw)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  s = decodeHtmlEntities(s);
  // Strip orphaned mid-tag fragments left when slicing HTML (e.g. `-row">`, `class="x">`, leading/inline `">`)
  s = s
    .replace(/^[-a-z0-9_="'\s:./]*>\s*/i, '')
    .replace(/\s+[a-z_-]+="[^"]*">\s*/gi, ' ')
    .replace(/(^|[\s.;:])[-a-z_][a-z0-9_-]*">\s*/gi, '$1 ')
    .replace(/<[^>]*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s;
}

function cleanSnippet(raw, maxLen = 220) {
  const s = stripHtml(raw);
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen);
  const abbrRe = /\b(?:U\.S|U\.K|D\.C|Inc|Ltd|Corp|No|Sec|Rev|Proc|Rul|T\.D|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|Dr|Mr|Mrs|Ms|St|vs|e\.g|i\.e)$/i;
  let lastSentence = -1;
  const sentenceRe = /[.!?]\s/g;
  let m;
  while ((m = sentenceRe.exec(cut)) !== null) {
    const idx = m.index;
    const before = cut.slice(Math.max(0, idx - 10), idx);
    if (cut[idx] === '.' && abbrRe.test(before)) continue;
    lastSentence = idx;
  }
  if (lastSentence > maxLen * 0.55) return cut.slice(0, lastSentence + 1).trim();
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 0 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\-–—\s]+$/, '') + '…';
}

function agencyForSourceKey(sourceKey) {
  const k = String(sourceKey || '').toLowerCase();
  if (k.startsWith('treasury_')) return 'U.S. Treasury';
  if (k.startsWith('fed_')) return 'Federal Reserve';
  if (k.startsWith('bls_')) return 'BLS';
  if (k.startsWith('bea_')) return 'BEA';
  return 'IRS';
}

function baseUrlForSourceKey(sourceKey) {
  const k = String(sourceKey || '').toLowerCase();
  if (k.startsWith('treasury_')) return 'https://home.treasury.gov';
  if (k.startsWith('fed_')) return 'https://www.federalreserve.gov';
  if (k.startsWith('bls_')) return 'https://www.bls.gov';
  if (k.startsWith('bea_')) return 'https://www.bea.gov';
  return 'https://www.irs.gov';
}

// Strict IRS-only normalizer (preserved for backward compatibility with existing tests)
function normalizeUrl(rawUrl) {
  try {
    const u = new URL(rawUrl, 'https://www.irs.gov');
    if (u.protocol !== 'https:') return null;
    if (!/(^|\.)irs\.gov$/i.test(u.hostname)) return null;
    u.hash = '';
    u.search = '';
    return u.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

// Multi-agency allow-listed HTTPS normalizer
function normalizeOfficialUrl(rawUrl, baseUrl = 'https://www.irs.gov') {
  try {
    const u = new URL(rawUrl, baseUrl);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    const allowed = ALLOWED_OFFICIAL_HOSTS.some(h => host === h || host.endsWith('.' + h));
    if (!allowed) return null;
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

function classifyUpdate(title, excerpt, sourceKey = 'irs_newsroom') {
  const combined = `${title || ''} ${excerpt || ''}`;
  const agency = agencyForSourceKey(sourceKey);
  const matched = [];
  if (agency === 'IRS') matched.push('IRS Updates');
  for (const rule of CATEGORY_RULES) {
    if (rule.re.test(combined) && !matched.includes(rule.name)) matched.push(rule.name);
  }
  if (agency === 'BLS' && !matched.includes('Economy')) matched.push('Economy');
  if (agency === 'BEA' && !matched.includes('Economy')) matched.push('Economy');
  if (agency === 'Federal Reserve' && !matched.includes('Economy')) matched.push('Economy');
  return matched.length ? matched : ['IRS Updates'];
}

function pickPrimaryCategory(categories, sourceKey) {
  const agency = agencyForSourceKey(sourceKey);
  const cats = Array.isArray(categories) ? categories : [];
  if (cats.includes('Interest Rates')) return 'Interest Rates';
  if (cats.includes('Inflation')) return 'Inflation';
  if (cats.includes('Jobs')) return 'Jobs';
  if (cats.includes('Tax Law') && (agency === 'IRS' || agency === 'U.S. Treasury')) return 'Tax Law';
  if (agency === 'IRS') return 'IRS News';
  if (cats.includes('Personal Finance')) return 'Personal Finance';
  if (cats.includes('Economy')) return 'Economy';
  if (agency === 'U.S. Treasury') return 'Tax Law';
  return 'Economy';
}

function detectDocType(title, excerpt, sourceKey) {
  const t = `${title || ''} ${excerpt || ''}`;
  const agency = agencyForSourceKey(sourceKey);
  if (agency === 'BLS' || agency === 'BEA') return 'Economic Release';
  if (agency === 'Federal Reserve') {
    if (/\bfomc statement|monetary policy|federal funds\b/i.test(t)) return 'Policy Statement';
    if (/\bproposed rule|proposed regulation|nprm|request for comment\b/i.test(t)) return 'Proposed Rule';
    if (/\bcapital requirement|stress test|bank|supervision|enforcement|basel|rule\b/i.test(t)) return 'Regulatory Update';
    return 'News Release';
  }
  if (/\bproposed rule|proposed regulation|nprm\b/i.test(t)) return 'Proposed Rule';
  if (/\bdraft form|draft instructions\b/i.test(t)) return 'Draft Form';
  if (/\bcourt|appeals court|ruling|injunction\b/i.test(t)) return 'Court Decision';
  if (/\bfinal regulation|final rule|t\.d\.\s*\d+|rev\.\s*proc\.|rev\.\s*rul\.|notice\s+20\d{2}-\d+/i.test(t)) return 'Final Guidance';
  if (/\benacted|signed into law|public law|p\.l\.\s*\d+/i.test(t)) return 'Enacted Law';
  if (/\btax tip|scam|dirty dozen\b/i.test(t) || sourceKey === 'irs_tax_tips') return 'Tax Tip';
  if (/\birb\b|internal revenue bulletin/i.test(t) || sourceKey === 'irs_irb') return 'IRB Bulletin';
  return 'News Release';
}

function extractDocNumber(text) {
  const m = String(text || '').match(/\b(IR-\d{4}-\d+|Rev\.\s*Proc\.\s*\d{4}-\d+|Rev\.\s*Rul\.\s*\d{4}-\d+|Notice\s+\d{4}-\d+|T\.D\.\s*\d+|FS-\d{4}-\d+|IRS\s+Tax\s+Tip\s+\d{4}-\d+|IRB\s+\d{4}-\d+|SB\d{4})\b/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : '';
}

/**
 * Separates economic reporting period, filing season, and explicit tax year so we never
 * label "November 2026" GDP/CPI data or "Notice 2027-3" as "Tax Year 2027".
 */
function extractPeriodMeta(text, sourceKey = 'irs_newsroom') {
  const t = String(text || '');
  const agency = agencyForSourceKey(sourceKey);

  if (agency === 'BLS' || agency === 'BEA') {
    const qMatch = t.match(/\b((?:1st|2nd|3rd|4th|first|second|third|fourth)\s+quarter\s+20\d{2}|Q[1-4]\s+20\d{2})\b/i);
    const mMatch = t.match(/\b((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.?\s+20\d{2})\b/i);
    return { taxYear: '', filingSeason: '', reportingPeriod: qMatch ? qMatch[1] : (mMatch ? mMatch[1] : '') };
  }
  if (agency === 'Federal Reserve') {
    return { taxYear: '', filingSeason: '', reportingPeriod: '' };
  }

  // Explicitly stated tax year wins
  const tyExplicit = t.match(/\btax year\s+(202[4-9]|2030)\b/i);
  if (tyExplicit) return { taxYear: tyExplicit[1], filingSeason: '', reportingPeriod: '' };

  // "2027 filing season" generally covers 2026 returns — never label it tax year 2027!
  const fsMatch = t.match(/\b(202[5-9]|2030)\s+filing season\b/i);
  if (fsMatch) {
    const returnsYr = String(Number(fsMatch[1]) - 1);
    return { taxYear: returnsYr, filingSeason: `${fsMatch[1]} filing season`, reportingPeriod: '' };
  }

  // Ignore notice/IR/bulletin identifiers when scanning for a bare year
  const scrubbed = t
    .replace(/\b(?:IR|Notice|Rev\.\s*Proc\.|Rev\.\s*Rul\.|FS|IRB|SB)[- ]?\d{4}[-–]\d+\b/gi, ' ')
    .replace(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{1,2},?\s+20\d{2}\b/gi, ' ');
  const bare = scrubbed.match(/\b(202[4-9]|2030)\s+returns?\b/i);
  return { taxYear: bare ? bare[1] : '', filingSeason: '', reportingPeriod: '' };
}

function extractTaxYear(text, sourceKey = 'irs_newsroom') {
  const m = String(text || '').match(/\btax year\s+(202[4-9]|2030)\b/i);
  if (m) return m[1];
  const pm = extractPeriodMeta(text, sourceKey);
  if (pm.taxYear) return pm.taxYear;
  // Backward-compatible fallback only when source is IRS and no economic release wording
  if (agencyForSourceKey(sourceKey) === 'IRS') {
    const simple = String(text || '').match(/\b(202[4-9]|2030)\b/);
    return simple ? simple[1] : '';
  }
  return '';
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

function formatShortDate(dt) {
  if (!dt) return '';
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function extractNumericTokens(text) {
  const matches = String(text || '').match(/\$?\d[\d,]*(?:\.\d+)?%?/g) || [];
  return [...new Set(matches.map(m => m.replace(/,/g, '')))];
}

function extractAffectedGroups(text) {
  const groups = [];
  const t = String(text || '');
  if (/\bindividual|taxpayer|family|families|worker|employee|w-2|household|consumer\b/i.test(t)) groups.push('Individuals & Households');
  if (/\bself-employed|freelanc|gig|contractor|1099\b/i.test(t)) groups.push('Freelancers / 1099');
  if (/\bsmall business|employer|business|corporation|partnership|payroll\b/i.test(t)) groups.push('Small Businesses');
  if (/\binvestor|capital gain|brokerage|crypto|digital asset|retirement|ira|401\(k\)|treasury|fomc|rate\b/i.test(t)) groups.push('Investors & Savers');
  if (/\bpreparer|cpa|enrolled agent|tax professional|practitioner\b/i.test(t)) groups.push('Tax Professionals');
  return groups.length > 0 ? groups : ['All U.S. Taxpayers'];
}

/**
 * Generates a strictly educational, non-advisory "What this means for your money and taxes"
 * note ONLY when clearly supported by the topic. Returns '' when unsupported.
 */
function buildImpactSummary(primaryCategory, docType, combinedText) {
  if (docType === 'Proposed Rule' || docType === 'Draft Form') {
    return 'Proposed rules and draft forms are not final law yet. No immediate tax-filing change is required — monitor final agency guidance before acting.';
  }
  if (primaryCategory === 'Interest Rates') {
    return 'Federal Reserve rate decisions can influence mortgage, credit-card, auto-loan, savings, and Treasury yields over time. Check how variable-rate debt or cash yields fit your budget.';
  }
  if (primaryCategory === 'Inflation') {
    return 'Inflation reports track consumer price pressures and can influence future Federal Reserve decisions and annual IRS tax-bracket inflation adjustments (applied in future tax years, not automatically to the current year).';
  }
  if (primaryCategory === 'Jobs') {
    return 'Labor-market reports affect wage trends, hiring conditions, and Federal Reserve policy expectations. If your income or withholding shifts, consider reviewing Form W-4.';
  }
  if (primaryCategory === 'Personal Finance' && /\bpersonal income|outlays|pce\b/i.test(combinedText)) {
    return 'Personal income and PCE spending data show household buying-power trends and are closely watched alongside inflation when planning savings and budgets.';
  }
  if (primaryCategory === 'IRS News' || primaryCategory === 'Tax Law') {
    return 'Verify whether this official rule or announcement applies to your filing year, forms, or credits before submitting your return.';
  }
  return '';
}

function buildStructuredDraft(item, categories, docType, docNumber, taxYear, sourceKey) {
  const agency = agencyForSourceKey(sourceKey);
  const cleanTitle = stripHtml(item.title).slice(0, 220);
  const cleanExcerpt = cleanSnippet(item.excerpt || '', 360);
  const periodMeta = extractPeriodMeta(`${cleanTitle} ${cleanExcerpt}`, sourceKey);
  const statusLabel =
    docType === 'Proposed Rule' ? 'a proposed rule (not yet final law)' :
    docType === 'Draft Form' ? 'a draft IRS form (subject to revision before final release)' :
    docType === 'Court Decision' ? 'a court decision (subject to appeal or agency response)' :
    docType === 'Final Guidance' ? `official final ${agency} guidance` :
    docType === 'Regulatory Update' ? `a ${agency} regulatory update (non-tax)` :
    docType === 'Enacted Law' ? 'enacted federal law' :
    docType === 'Policy Statement' ? 'an official Federal Reserve policy statement' :
    docType === 'Economic Release' ? `an official ${agency} economic data release` :
    docType === 'Tax Tip' ? 'an official IRS Tax Tip reminder' :
    docType === 'IRB Bulletin' ? 'an Internal Revenue Bulletin publication' :
    `an official ${agency} release`;

  const periodTag = periodMeta.filingSeason
    ? ` (${periodMeta.filingSeason}${periodMeta.taxYear ? ` · ${periodMeta.taxYear} returns` : ''})`
    : periodMeta.reportingPeriod
      ? ` (period: ${periodMeta.reportingPeriod})`
      : taxYear
        ? ` (tax year ${taxYear})`
        : '';
  const summary = `${cleanTitle}. Status: ${statusLabel}${periodTag}${docNumber ? ` [${docNumber}]` : ''}.${cleanExcerpt ? ' ' + cleanExcerpt : ''}`.trim();
  const whatChanged = cleanExcerpt
    ? `From the official ${agency} source: ${cleanExcerpt}`
    : `See the linked official ${agency} source for full text and exact details.`;
  const actionRequired =
    docType === 'Proposed Rule' || docType === 'Draft Form'
      ? 'Informational only — no immediate filing change required. Monitor official agency guidance before acting.'
      : docType === 'Court Decision'
        ? 'Informational update — monitor official statements and consult a qualified professional before changing a filing position.'
        : `Review the official ${agency} link to verify full numbers, dates, and whether this applies to you.`;
  const uncertainties =
    docType === 'Proposed Rule'
      ? 'Proposed rules may change after public comment before final regulations take effect.'
      : docType === 'Draft Form'
        ? 'Draft forms are not final and may be revised before filing season.'
        : agency === 'IRS' || agency === 'U.S. Treasury'
          ? 'Federal guidance does not automatically conform to state tax rules.'
          : 'Initial economic releases may be revised in subsequent agency reports.';

  return { summary, whatChanged, actionRequired, uncertainties };
}

/**
 * Deterministic verification gate (multi-agency allow-listed official HTTPS sources).
 */
function validateIrsCandidate({ canonicalUrl, title, excerpt, officialDate, taxYear, docNumber, docType, draft, sourceKey = 'irs_newsroom' }) {
  const checks = [];
  const failures = [];
  const record = (name, ok, reason = '') => {
    checks.push({ name, ok, reason });
    if (!ok) failures.push(`${name}: ${reason}`);
  };

  // 1. Official HTTPS government domain (irs.gov, treasury.gov, federalreserve.gov, bls.gov, bea.gov)
  const base = baseUrlForSourceKey(sourceKey);
  const safeUrl = normalizeOfficialUrl(canonicalUrl, base);
  record('official_source', !!safeUrl, safeUrl ? `Verified HTTPS official URL (${new URL(safeUrl).hostname})` : 'Missing or non-official/non-HTTPS URL');

  // 2. Title quality
  const cleanTitle = stripHtml(title);
  const titleOk = cleanTitle.length >= 16 && cleanTitle.length <= 240 && /[a-zA-Z]{4,}/.test(cleanTitle) && !NAV_JUNK_RE.test(cleanTitle);
  record('title_quality', titleOk, titleOk ? 'Valid descriptive title' : 'Title too short, generic, or invalid');

  // 3. Source content / excerpt sufficiency
  const cleanExcerpt = stripHtml(excerpt);
  const excerptOk = cleanExcerpt.length >= 25;
  record('excerpt_sufficient', excerptOk, excerptOk ? 'Source excerpt present' : 'Missing or too-short source excerpt');

  // 4. Valid, plausible official publication date
  const parsedDate = parseOfficialDate(officialDate);
  record('official_date', !!parsedDate, parsedDate ? `Valid date (${parsedDate.toISOString().slice(0, 10)})` : 'Missing, ambiguous, or out-of-range publication date');

  // 5. Tax year sanity check
  const taxYearOk = !taxYear || /^(202[4-9]|2030)$/.test(String(taxYear));
  record('tax_year', taxYearOk, taxYearOk ? (taxYear ? `Valid tax year ${taxYear}` : 'No specific tax year required') : `Implausible tax year: ${taxYear}`);

  // 6. Ambiguous finality check
  const combined = `${cleanTitle} ${cleanExcerpt}`;
  const isAmbiguousStatus =
    (/\bproposed\s+(rule|regulation)\b/i.test(combined) && /\bfinal\s+(rule|regulation)\b/i.test(combined)) ||
    (/\bdraft\s+form\b/i.test(combined) && /\bfinal\s+version\b/i.test(combined));
  record('unambiguous_status', !isAmbiguousStatus, isAmbiguousStatus ? 'Conflicting draft/proposed and final status wording detected' : `Clear status: ${docType}`);

  // 7. Number provenance check
  const sourcePool = new Set(extractNumericTokens(`${cleanTitle} ${cleanExcerpt} ${docNumber || ''} ${taxYear || ''}`));
  const summaryNums = extractNumericTokens(`${draft.summary} ${draft.whatChanged}`);
  const unverifiedNums = summaryNums.filter(n => !sourcePool.has(n));
  record('numbers_verified', unverifiedNums.length === 0, unverifiedNums.length === 0 ? 'All figures match source verbatim' : `Unverified figures detected: ${unverifiedNums.join(', ')}`);

  // 8. No unsupported personal tax/financial advice
  const draftText = `${draft.summary} ${draft.whatChanged} ${draft.actionRequired}`;
  const hasBadAdvice = UNSUPPORTED_ADVICE_RE.test(draftText);
  record('no_unsupported_advice', !hasBadAdvice, hasBadAdvice ? 'Unsupported prescriptive advice language detected' : 'Factual informational tone verified');

  return { passed: failures.length === 0, checks, failures };
}

// ─── Parsers: RSS 2.0, Atom XML, Treasury HTML, IRS HTML ────────────
function extractXmlTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = block.match(re);
  return m ? m[1] : '';
}

function parseXmlFeed(xml, sourceKey) {
  const base = baseUrlForSourceKey(sourceKey);
  const found = [];
  const seen = new Set();

  // RSS 2.0 <item> blocks
  const itemBlocks = String(xml || '').match(/<item\b[\s\S]*?<\/item>/gi) || [];
  for (const blk of itemBlocks) {
    const title = stripHtml(extractXmlTag(blk, 'title'));
    const rawLink = stripHtml(extractXmlTag(blk, 'link') || extractXmlTag(blk, 'guid'));
    const canonical = normalizeOfficialUrl(rawLink, base);
    if (!canonical || seen.has(canonical) || !title) continue;
    seen.add(canonical);
    const pubDate = stripHtml(extractXmlTag(blk, 'pubDate') || extractXmlTag(blk, 'dc:date'));
    const rawDesc = extractXmlTag(blk, 'description') || extractXmlTag(blk, 'content:encoded');
    const excerpt = stripHtml(rawDesc).slice(0, 480) || `${title}. Official release published by ${agencyForSourceKey(sourceKey)}.`;
    found.push({ source_key: sourceKey, canonical_url: canonical, title, official_date: pubDate, excerpt });
    if (found.length >= 20) break;
  }

  // Atom <entry> blocks (e.g., BLS CPI & Employment Situation)
  if (!found.length) {
    const entryBlocks = String(xml || '').match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
    for (const blk of entryBlocks) {
      const title = stripHtml(extractXmlTag(blk, 'title'));
      const hrefMatch = blk.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?>/i);
      const rawLink = hrefMatch ? hrefMatch[1] : stripHtml(extractXmlTag(blk, 'id'));
      const canonical = normalizeOfficialUrl(rawLink, base);
      if (!canonical || seen.has(canonical) || !title) continue;
      seen.add(canonical);
      const pubDate = stripHtml(extractXmlTag(blk, 'published') || extractXmlTag(blk, 'updated'));
      const rawDesc = extractXmlTag(blk, 'content') || extractXmlTag(blk, 'summary');
      const excerpt = stripHtml(rawDesc).slice(0, 480) || `${title}. Official release published by ${agencyForSourceKey(sourceKey)}.`;
      found.push({ source_key: sourceKey, canonical_url: canonical, title, official_date: pubDate, excerpt });
      if (found.length >= 20) break;
    }
  }
  return found;
}

function parseTreasuryHtml(html, sourceKey = 'treasury_press') {
  const found = [];
  const seen = new Set();
  const s = String(html || '');
  // Handles both quoted and unquoted Drupal attributes used by home.treasury.gov
  const entryRe = /<time\b[^>]*datetime=["']?([^"'\s>]+)["']?[^>]*>([^<]*)<\/time>[\s\S]{0,350}?href=["']?(\/news\/press-releases\/[a-z0-9-]+)\/?["']?[^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = entryRe.exec(s)) !== null) {
    const iso = m[1];
    const labelDate = stripHtml(m[2]);
    const canonical = normalizeOfficialUrl(m[3], 'https://home.treasury.gov');
    const title = stripHtml(m[4]);
    if (!canonical || seen.has(canonical) || title.length < 18) continue;
    seen.add(canonical);
    found.push({
      source_key: sourceKey,
      canonical_url: canonical,
      title,
      official_date: iso || labelDate,
      excerpt: `${title} — official U.S. Department of the Treasury press release (${labelDate || iso.slice(0, 10)}).`
    });
    if (found.length >= 15) break;
  }
  return found;
}

function parseIrsListingHtml(html, sourceKey) {
  const found = [];
  const seen = new Set();
  const linkRe = /<a\b[^>]*href=["']?([^"'\s>]+)["']?[^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = linkRe.exec(String(html || ''))) !== null) {
    const rawHref = m[1];
    const text = stripHtml(m[2]);
    if (text.length < 18 || text.length > 220) continue;
    const isRelevantPath =
      /\/newsroom\/(?!subscribe|irs-news-bulletins|news-releases$|tax-tips$|irs-guidewire$|working-families-tax-cuts$|tax-relief-in-disaster-situations$|irs-statements-and-announcements$|tax-articles-to-share$)[a-z0-9-]+/i.test(rawHref) ||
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
    if (found.length >= 20) break;
  }
  return found;
}

async function fetchWithRetry(url, accept = 'text/html,application/xhtml+xml,application/xml,text/xml', retries = MAX_RETRIES) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'TaxClearanceBot/1.0 (+https://www.taxclearance.space/editorial-policy)',
          'Accept': accept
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

async function enrichIrsItemFromPage(item) {
  if (item.official_date && item.excerpt && item.excerpt.length >= 60) return item;
  try {
    const html = await fetchWithRetry(item.canonical_url, 'text/html', 1);
    const metaDesc = html.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
    const timeTag = html.match(/<time\b[^>]*datetime=["']([^"']+)["']/i) || html.match(/<meta\b[^>]*property=["']article:published_time["'][^>]*content=["']([^"']+)["']/i);
    const textDate = stripHtml(html).match(/\b((?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+20\d{2})\b/i);
    return {
      ...item,
      official_date: item.official_date || (timeTag ? timeTag[1] : (textDate ? textDate[1] : '')),
      excerpt: (metaDesc && metaDesc[1].length > 35) ? stripHtml(metaDesc[1]).slice(0, 480) : (item.excerpt || `${item.title}. Official IRS newsroom announcement.`)
    };
  } catch {
    return item;
  }
}

async function sendFailureAlert(summaryText) {
  await logAudit('news_monitor', 'sync_failure_alert', 'irs_sync_jobs', '', summaryText.slice(0, 480));
  const hook = process.env.NEWS_ALERT_WEBHOOK_URL || '';
  if (!hook || !/^https:\/\//i.test(hook)) return;
  try {
    await fetch(hook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'taxclearance.space', alert: summaryText, at: new Date().toISOString() })
    });
  } catch {}
}

async function isTitleTooSimilar(title, excludeId = null) {
  const key = normalizeTitleKey(title);
  if (!key) return false;
  const recent = await db.all(`SELECT id, title FROM irs_updates ORDER BY fetched_at DESC LIMIT 200`);
  for (const r of recent) {
    if (excludeId && r.id === excludeId) continue;
    if (normalizeTitleKey(r.title) === key) return true;
  }
  return false;
}

/**
 * Ingest candidate official items (multi-agency or IRS-only) with deterministic verification.
 */
async function ingestItems(items, { autoPublish = true, actor = 'news_sync' } = {}) {
  let fetched = 0, published = 0, validationFailed = 0, duplicates = 0, updated = 0, skipped = 0;

  for (const raw of (items || [])) {
    fetched++;
    const sourceKey = raw.source_key || 'irs_newsroom';
    const agency = agencyForSourceKey(sourceKey);
    const title = stripHtml(raw.title || '');
    const excerpt = stripHtml(raw.excerpt || '');
    const rawUrl = raw.canonical_url || raw.url || '';
    const canonical = normalizeOfficialUrl(rawUrl, baseUrlForSourceKey(sourceKey));

    if (!canonical) {
      validationFailed++;
      await logAudit(actor, 'news_validation_rejected', 'irs_updates', '', `Rejected non-official/invalid URL: ${String(rawUrl).slice(0, 140)}`);
      continue;
    }

    if (title.length < 10) {
      skipped++;
      continue;
    }

    const docType = detectDocType(title, excerpt, sourceKey);
    const docNumber = raw.doc_number || extractDocNumber(`${title} ${excerpt}`);
    const periodMeta = extractPeriodMeta(`${title} ${excerpt}`, sourceKey);
    const taxYear = raw.tax_year || periodMeta.taxYear;
    const categories = classifyUpdate(title, excerpt, sourceKey);
    const primaryCategory = pickPrimaryCategory(categories, sourceKey);
    const impactSummary = buildImpactSummary(primaryCategory, docType, `${title} ${excerpt}`);
    const affectedGroups = extractAffectedGroups(`${title} ${excerpt}`);
    const draft = buildStructuredDraft({ title, excerpt }, categories, docType, docNumber, taxYear, sourceKey);
    const parsedDt = parseOfficialDate(raw.official_date || '');
    const publishedTs = parsedDt ? parsedDt.toISOString() : null;
    const displayDate = parsedDt ? formatShortDate(parsedDt) : stripHtml(raw.official_date || '');
    const hash = computeHash(`${title}|${excerpt}|${displayDate}`);

    const validation = validateIrsCandidate({
      canonicalUrl: canonical,
      title,
      excerpt,
      officialDate: raw.official_date || '',
      taxYear,
      docNumber,
      docType,
      draft,
      sourceKey
    });

    const existing = await db.get(`SELECT * FROM irs_updates WHERE canonical_url = ?`, [canonical]);
    if (existing) {
      if (existing.status === 'validation_failed' && (existing.retry_count || 0) < MAX_VALIDATION_RETRIES) {
        if (validation.passed && autoPublish) {
          await db.run(
            `UPDATE irs_updates SET title=?, doc_type=?, doc_number=?, tax_year=?, official_date=?, published_ts=?, source_agency=?, primary_category=?, impact_summary=?, affected_groups=?, categories_json=?, raw_excerpt=?, draft_summary=?, what_changed=?, action_required=?, uncertainties=?, content_hash=?, status='published', validation_status='passed', validation_notes=?, auto_published=1, next_retry_at=NULL, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
            [title.slice(0, 240), docType, docNumber, taxYear, displayDate, publishedTs, agency, primaryCategory, impactSummary, affectedGroups.join(', '), JSON.stringify(categories), excerpt.slice(0, 800), draft.summary, draft.whatChanged, draft.actionRequired, draft.uncertainties, hash, JSON.stringify(validation.checks), existing.id]
          );
          published++;
          await logAudit(actor, 'news_auto_published_retry', 'irs_updates', existing.id, `Passed validation on retry: ${title}`);
        } else {
          const nextCount = (existing.retry_count || 0) + 1;
          const nextRetry = nextCount < MAX_VALIDATION_RETRIES
            ? new Date(Date.now() + 6 * nextCount * 3600000).toISOString()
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
          `UPDATE irs_updates SET raw_excerpt=?, content_hash=?, updated_at=CURRENT_TIMESTAMP, correction_note='Source page updated — verify details against original official link.' WHERE id=?`,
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

    const shouldPublish = validation.passed && autoPublish;
    const status = shouldPublish ? 'published' : (validation.passed ? 'pending_review' : 'validation_failed');
    const valStatus = validation.passed ? 'passed' : 'failed';
    const valNotes = JSON.stringify(validation.passed ? validation.checks : validation.failures);
    const nextRetry = !validation.passed ? new Date(Date.now() + 6 * 3600000).toISOString() : null;

    await db.run(
      `INSERT INTO irs_updates (
        source_key, source_agency, primary_category, impact_summary, published_ts,
        source_identifier, canonical_url, title, doc_type, doc_number,
        tax_year, official_date, affected_groups, categories_json, raw_excerpt,
        draft_summary, what_changed, action_required, uncertainties, content_hash,
        status, validation_status, validation_notes, retry_count, next_retry_at, auto_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sourceKey,
        agency,
        primaryCategory,
        impactSummary,
        publishedTs,
        raw.source_identifier || docNumber || canonical.split('/').pop(),
        canonical,
        title.slice(0, 240),
        docType,
        docNumber,
        taxYear,
        displayDate,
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
      await logAudit(actor, 'news_validation_failed', 'irs_updates', canonical, validation.failures.join('; ').slice(0, 400));
    }
  }

  if (published > 0 || updated > 0 || validationFailed > 0) {
    clearNewsCache();
    await logAudit(actor, 'news_ingest_summary', 'irs_updates', '', `published=${published}, failed=${validationFailed}, updated=${updated}, dup=${duplicates}, skipped=${skipped}`);
  }
  return { fetched, inserted: published, published, validationFailed, duplicates, updated, skipped };
}

async function runSyncJob({ triggerType = 'manual', actor = 'system', sourceFilter = null } = {}) {
  if (triggerType === 'scheduled') {
    const sw = await db.get(`SELECT value FROM settings WHERE key = 'irs_sync_enabled'`);
    if (!sw || sw.value !== '1') {
      return { status: 'paused', message: 'Automated news sync kill switch is OFF.' };
    }
  }

  const autoPubRow = await db.get(`SELECT value FROM settings WHERE key = 'irs_auto_publish'`);
  const autoPublish = !autoPubRow || autoPubRow.value !== '0';

  const jobRes = await db.run(
    `INSERT INTO irs_sync_jobs (trigger_type, status) VALUES (?, 'running')`,
    [triggerType]
  );
  let jobId = jobRes && jobRes.lastInsertRowid ? jobRes.lastInsertRowid : null;
  if (!jobId) {
    const latestJob = await db.get(`SELECT id FROM irs_sync_jobs ORDER BY id DESC LIMIT 1`);
    jobId = latestJob ? latestJob.id : 0;
  }

  let totalFetched = 0, totalPublished = 0, totalDup = 0, totalFailed = 0;
  const errors = [];

  const allSources = await db.all(
    `SELECT * FROM irs_sources WHERE source_type IN ('public_page', 'rss_xml', 'atom_xml') AND enabled = 1`
  );
  const sources = sourceFilter ? allSources.filter(s => s.source_key === sourceFilter) : allSources;

  for (let i = 0; i < sources.length; i++) {
    const s = sources[i];
    if (i > 0) await new Promise(r => setTimeout(r, RATE_LIMIT_MS));
    await db.run(`UPDATE irs_sources SET last_attempt_at = CURRENT_TIMESTAMP WHERE id = ?`, [s.id]);
    try {
      const accept = (s.source_type === 'rss_xml' || s.source_type === 'atom_xml')
        ? 'application/rss+xml,application/atom+xml,application/xml,text/xml'
        : 'text/html,application/xhtml+xml';
      const body = await fetchWithRetry(s.url, accept);

      let parsed = [];
      if (s.source_type === 'rss_xml' || s.source_type === 'atom_xml') {
        parsed = parseXmlFeed(body, s.source_key);
      } else if (s.source_key === 'treasury_press') {
        parsed = parseTreasuryHtml(body, s.source_key);
      } else {
        parsed = parseIrsListingHtml(body, s.source_key);
        // Politely enrich up to 5 IRS newsroom items missing a listing date/excerpt
        if (s.source_key === 'irs_newsroom') {
          let enrichedCount = 0;
          for (let j = 0; j < parsed.length && enrichedCount < 5; j++) {
            if (!parsed[j].official_date || (parsed[j].excerpt || '').length < 50) {
              parsed[j] = await enrichIrsItemFromPage(parsed[j]);
              enrichedCount++;
            }
          }
        }
      }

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
  await logAudit(actor, 'news_sync_run', 'irs_sync_jobs', jobId, `${finalStatus}: fetched=${totalFetched}, published=${totalPublished}, dup=${totalDup}, failed=${totalFailed}`);
  clearNewsCache();

  if (errors.length > 0) {
    await sendFailureAlert(`Sync job #${jobId} (${finalStatus}): ${errors.join(' | ')}`);
  }

  return { jobId, status: finalStatus, fetched: totalFetched, newCount: totalPublished, published: totalPublished, duplicates: totalDup, failed: totalFailed, errors };
}

/**
 * Cached public news query helper (returns newest official published updates first).
 */
async function getPublishedNews({ limit = 20, category = '', agency = '', q = '' } = {}) {
  const cacheKey = `${limit}|${category}|${agency}|${q}`;
  const hit = newsCache.get(cacheKey);
  if (hit && Date.now() - hit.at < NEWS_CACHE_TTL_MS) return hit.data;

  let where = `status = 'published'`;
  const params = [];
  if (category) {
    where += ` AND (primary_category = ? OR categories_json LIKE ?)`;
    params.push(category, `%${category}%`);
  }
  if (agency) {
    if (agency === 'IRS') {
      where += ` AND (source_agency = 'IRS' OR (source_agency IS NULL AND canonical_url LIKE 'https://%.irs.gov/%'))`;
    } else {
      where += ` AND source_agency = ?`;
      params.push(agency);
    }
  }
  if (q) {
    where += ` AND (title LIKE ? OR draft_summary LIKE ? OR doc_number LIKE ? OR source_agency LIKE ?)`;
    params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  }
  params.push(Math.min(100, Math.max(1, Number(limit) || 20)));

  const rows = await db.all(
    `SELECT * FROM irs_updates WHERE ${where}
     ORDER BY COALESCE(published_ts, fetched_at) DESC, fetched_at DESC
     LIMIT ?`,
    params
  ).catch(() => []);

  newsCache.set(cacheKey, { at: Date.now(), data: rows });
  return rows;
}

async function getLastNewsMeta() {
  const cacheKey = '__meta__';
  const hit = newsCache.get(cacheKey);
  if (hit && Date.now() - hit.at < NEWS_CACHE_TTL_MS) return hit.data;

  const [latestItem, lastJob] = await Promise.all([
    db.get(`SELECT official_date, published_ts, fetched_at FROM irs_updates WHERE status = 'published' ORDER BY COALESCE(published_ts, fetched_at) DESC LIMIT 1`).catch(() => null),
    db.get(`SELECT finished_at, status FROM irs_sync_jobs WHERE status IN ('success','partial') ORDER BY finished_at DESC LIMIT 1`).catch(() => null)
  ]);

  const data = {
    latestOfficialDate: latestItem ? (latestItem.official_date || '') : '',
    latestPublishedTs: latestItem ? (latestItem.published_ts || latestItem.fetched_at || '') : '',
    lastSyncAt: lastJob ? (lastJob.finished_at || '') : '',
    lastSyncStatus: lastJob ? lastJob.status : ''
  };
  newsCache.set(cacheKey, { at: Date.now(), data });
  return data;
}

let schedulerHandle = null;
let staleSyncInFlight = false;
let lastStaleCheckMs = 0;

/**
 * Non-blocking, single-flight catch-up sync for free/sleeping hosts (e.g. Render).
 * Triggers runSyncJob ONLY if the last successful sync in the DB is older than maxAgeHours.
 * Strictly respects explicit IRS_SYNC_ENABLED=0 kill switch.
 */
function triggerSyncIfStale({ maxAgeHours = 6, actor = 'auto_stale_check' } = {}) {
  if (staleSyncInFlight) return false;
  if (['0', 'false', 'no', 'off'].includes(String(process.env.IRS_SYNC_ENABLED || '').trim().toLowerCase())) {
    return false;
  }
  const now = Date.now();
  // Avoid querying DB on every single request burst (at most check once every 5 minutes)
  if (now - lastStaleCheckMs < 5 * 60 * 1000) return false;
  lastStaleCheckMs = now;

  const thresholdMs = Math.max(1, Number(maxAgeHours) || 6) * 60 * 60 * 1000;
  setImmediate(async () => {
    try {
      const meta = await getLastNewsMeta();
      const rawTs = meta && meta.lastSyncAt ? String(meta.lastSyncAt).trim() : '';
      const parsedMs = rawTs
        ? Date.parse(rawTs.includes('T') ? rawTs : rawTs.replace(' ', 'T') + 'Z')
        : 0;
      const ageMs = parsedMs && !Number.isNaN(parsedMs) ? (Date.now() - parsedMs) : Infinity;
      if (ageMs < thresholdMs) return;

      staleSyncInFlight = true;
      const res = await runSyncJob({ triggerType: 'scheduled', actor });
      console.log(`🏛️ Auto stale-check news sync finished: status=${res.status}, published=${res.published}, dup=${res.duplicates}`);
    } catch (err) {
      console.warn('Auto stale-check news sync notice:', err.message);
    } finally {
      staleSyncInFlight = false;
    }
  });
  return true;
}

function startIrsScheduler(intervalHours = 6) {
  if (schedulerHandle) return;
  const ms = Math.max(1, intervalHours) * 60 * 60 * 1000;
  schedulerHandle = setInterval(() => {
    runSyncJob({ triggerType: 'scheduled', actor: 'scheduler' }).catch(err => {
      console.error('Scheduled official news sync error:', err.message);
    });
  }, ms);
  if (schedulerHandle.unref) schedulerHandle.unref();
}

/**
 * Defensive display formatter shared by /, /news, /irs-updates, and /api/news.
 * Strips HTML fragments (like `-row">`), decodes entities, fixes agency labels from
 * canonical URL host, and separates reporting period / filing season / tax year.
 */
function formatNewsForDisplay(u, summaryMax = 220) {
  const url = String(u.canonical_url || '');
  const hostAgency =
    /treasury\.gov/i.test(url) ? 'U.S. Treasury' :
    /federalreserve\.gov/i.test(url) ? 'Federal Reserve' :
    /bls\.gov/i.test(url) ? 'BLS' :
    /bea\.gov/i.test(url) ? 'BEA' :
    /irs\.gov/i.test(url) ? 'IRS' :
    (u.source_agency || agencyForSourceKey(u.source_key));

  const title = stripHtml(u.title || '');
  const rawSummary = stripHtml(u.draft_summary || u.raw_excerpt || '');
  const rawExcerpt = stripHtml(u.raw_excerpt || '');
  const combined = `${title} ${rawExcerpt || rawSummary}`;

  // Derive agency-appropriate sourceKey for classification helpers
  const effKey =
    hostAgency === 'U.S. Treasury' ? 'treasury_press' :
    hostAgency === 'Federal Reserve' ? 'fed_press' :
    hostAgency === 'BLS' ? 'bls_latest' :
    hostAgency === 'BEA' ? 'bea_latest' :
    (u.source_key || 'irs_newsroom');

  const docType = detectDocType(title, rawExcerpt || rawSummary, effKey);
  const periodMeta = extractPeriodMeta(combined, effKey);
  const isMacroAgency = hostAgency === 'BLS' || hostAgency === 'BEA' || hostAgency === 'Federal Reserve';
  const taxYear = isMacroAgency ? '' : (periodMeta.taxYear || '');
  // Clean stale "(tax year 20xx)" embedded inside old ingested summaries for macro agencies or filing-season items
  const cleanedDraftBase = isMacroAgency
    ? rawSummary.replace(/\s*\(tax year 20\d{2}\)/gi, '').trim()
    : rawSummary;
  const periodLabel = periodMeta.reportingPeriod
    ? `Data period: ${periodMeta.reportingPeriod}`
    : periodMeta.filingSeason
      ? `${periodMeta.filingSeason.replace(/^./, c => c.toUpperCase())}${taxYear ? ` (${taxYear} returns)` : ''}`
      : (taxYear ? `Tax Year ${taxYear}` : '');

  const cleanCats = classifyUpdate(title, rawExcerpt || rawSummary, effKey);
  const primaryCategory = pickPrimaryCategory(cleanCats, effKey);

  return {
    ...u,
    title,
    source_agency: hostAgency,
    doc_type: docType,
    primary_category: primaryCategory,
    tax_year: taxYear,
    reporting_period: periodMeta.reportingPeriod || '',
    filing_season: periodMeta.filingSeason || '',
    period_label: periodLabel,
    draft_summary: cleanSnippet(cleanedDraftBase, Math.max(summaryMax, 280)),
    clean_summary: cleanSnippet(rawExcerpt || rawSummary, summaryMax),
    raw_excerpt: rawExcerpt,
    what_changed: stripHtml(u.what_changed || ''),
    action_required: stripHtml(u.action_required || ''),
    impact_summary: stripHtml(u.impact_summary || ''),
    correction_note: stripHtml(u.correction_note || '')
  };
}

module.exports = {
  NEWS_CATEGORIES,
  ALLOWED_OFFICIAL_HOSTS,
  runSyncJob,
  ingestItems,
  validateIrsCandidate,
  parseIrsListingHtml,
  parseXmlFeed,
  parseTreasuryHtml,
  classifyUpdate,
  pickPrimaryCategory,
  buildImpactSummary,
  detectDocType,
  extractDocNumber,
  extractPeriodMeta,
  extractTaxYear,
  parseOfficialDate,
  extractNumericTokens,
  normalizeUrl,
  normalizeOfficialUrl,
  agencyForSourceKey,
  stripHtml,
  decodeHtmlEntities,
  cleanSnippet,
  formatNewsForDisplay,
  clearNewsCache,
  getPublishedNews,
  getLastNewsMeta,
  triggerSyncIfStale,
  startIrsScheduler
};
