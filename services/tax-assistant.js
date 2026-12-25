/**
 * services/tax-assistant.js
 * Grounded "Ask Tax Clearance" IRS-Sourced Retrieval Assistant.
 *
 * Security & truthfulness guarantees:
 * - Deterministic retrieval over verified local rule tables, DIY guides, IRS notices,
 *   and published `irs_updates` rows. Zero hallucinated citations or fabricated rules.
 * - PII guardrail refuses SSNs, EINs, IP PINs, and bank/routing numbers WITHOUT echoing/logging them.
 * - Prompt-injection defense treats retrieved text strictly as untrusted data.
 * - Explicit `retrieval_only` mode when ASSISTANT_API_KEY / ASSISTANT_PROVIDER are unconfigured.
 */

const { TAX_RULES } = require('../config/tax-rules');
const diy = require('../config/diy-filing');
const { getFeatureFlags } = require('../config/feature-flags');

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'you', 'your', 'can', 'will', 'what',
  'when', 'where', 'how', 'who', 'why', 'does', 'did', 'about', 'into', 'than',
  'them', 'then', 'there', 'their', 'they', 'should', 'could', 'would', 'need',
  'file', 'filing', 'tax', 'taxes', 'irs', 'put', 'enter', 'form', 'my', 'me', 'a', 'an', 'in', 'on', 'to', 'of', 'is', 'it', 'do', 'i'
]);

const CURATED_KB = [
  {
    id: 'w2_and_1099_nec',
    title: 'Reporting W-2 and 1099-NEC Income Together',
    taxYear: '2026',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['w2', 'w-2', '1099', '1099-nec', 'nec', 'freelance', 'contractor', 'side hustle', 'gig', 'schedule c', 'se tax', '2000', '600', 'together'],
    summary: 'You file ONE Form 1040. Enter W-2 Box 1 wages on Line 1a (do NOT subtract pre-tax 401(k)/HSA again), and report freelance/contractor income on Schedule C.',
    details: 'For Tax Year 2026, payers generally issue Form 1099-NEC at $2,000 or more (raised from $600 under OBBBA). However, recipients must STILL report ALL taxable business income even below $2,000. Net Schedule C profit over $400 triggers Schedule SE (15.3% self-employment tax on 92.35% of net profit), offset by the 50% SE tax adjustment (Schedule 1) and potential 20% QBI deduction (Form 8995).',
    citations: [
      { title: 'IRS Form 1099-NEC Reporting Threshold', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/am-i-required-to-file-a-form-1099-or-other-information-return', date: '2026-12-26', taxYear: '2026' },
      { title: 'IRS About Schedule C (Form 1040)', url: 'https://www.irs.gov/forms-pubs/about-schedule-c-form-1040', date: '2026-12-26', taxYear: '2026' }
    ],
    relatedLinks: [
      { label: 'Guide: W-2 & 1099 Together', url: '/diy/w2-and-1099-together' },
      { label: '1099 / SE Tax Estimator', url: '/tools#se' }
    ]
  },
  {
    id: 'schedule_1a',
    title: 'Schedule 1-A Additional Deductions (Below AGI, 2025–2028)',
    taxYear: '2026',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['schedule 1-a', '1-a', '1a', 'tips', 'overtime', 'car loan', 'auto loan', 'senior', '6000', 'line 13a', 'below agi', 'above the line', 'obbba', '1098-vli'],
    summary: 'Qualified tips ($25,000), FLSA overtime premium ($12,500 Single / $25,000 MFJ), new qualified car loan interest ($10,000), and the enhanced senior deduction ($6,000/person 65+) are claimed BELOW AGI on Schedule 1-A (Form 1040 Line 13a).',
    details: 'They are available whether you take the standard deduction OR itemize, and they do NOT lower AGI or FICA payroll taxes. Married Filing Separately is generally ineligible. For overtime, only the FLSA “half” premium portion qualifies — not total 1.5× overtime pay. Phaseouts begin at $150,000 MAGI ($300,000 MFJ/QSS) for tips/overtime/car loan, and $75,000 ($150,000 MFJ/QSS) for the enhanced senior deduction.',
    citations: [
      { title: 'IRS Schedule 1-A: Additional Deductions', url: 'https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form', date: '2026-12-26', taxYear: '2026' }
    ],
    relatedLinks: [
      { label: 'Schedule 1-A & CTC Checker', url: '/tools#credits' },
      { label: 'Form 1040 Filing Guide', url: '/diy/form-1040-filing-guide' }
    ]
  },
  {
    id: 'w2_box1_pretax',
    title: 'W-2 Box 1 vs. Gross Pay (Avoiding Double Deductions)',
    taxYear: '2026',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['box 1', 'box1', 'gross', '401k', '401(k)', 'hsa', 'pre-tax', 'pretax', 'double', 'deduct', 'w-2', 'w2'],
    summary: 'Do NOT subtract payroll pre-tax 401(k), HSA, or Section 125 health premiums from W-2 Box 1 — they are already excluded from Box 1.',
    details: 'Subtracting pre-tax payroll contributions again when estimating or filling out forms causes you to understate taxable income and overestimate a refund. In Tax Clearance calculators, switch the Income Input Basis toggle to “W-2 Box 1 (pre-tax already removed)” when entering Box 1.',
    citations: [
      { title: 'IRS Topic 424 — 401(k) Plans', url: 'https://www.irs.gov/taxtopics/tc424', date: '2026-12-26', taxYear: '2026' }
    ],
    relatedLinks: [
      { label: 'Federal Tax Calculator (Box 1 toggle)', url: '/tools#bracket' },
      { label: 'How to File a W-2', url: '/diy/how-to-file-w2' }
    ]
  },
  {
    id: 'filing_status_qss',
    title: 'Filing Statuses Including Qualifying Surviving Spouse (QSS)',
    taxYear: '2026',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['filing status', 'single', 'mfj', 'mfs', 'hoh', 'head of household', 'qss', 'qualifying surviving spouse', 'widow', 'widower', 'married', 'separately', 'jointly'],
    summary: 'The five federal filing statuses are Single, Married Filing Jointly (MFJ), Married Filing Separately (MFS), Head of Household (HOH), and Qualifying Surviving Spouse (QSS).',
    details: 'QSS generally receives the same standard deduction ($32,200 in 2026; $33,200 in 2027) and tax brackets as MFJ for up to two tax years following a spouse’s death if you remain unmarried and maintain a home for a dependent child. MFS generally restricts several credits and disqualifies Schedule 1-A deductions.',
    citations: [
      { title: 'IRS Filing Status Guide', url: 'https://www.irs.gov/filing/filing-status', date: '2026-12-26', taxYear: '2026' },
      { title: 'IRS Interactive Tax Assistant: Filing Status', url: 'https://www.irs.gov/help/ita/what-is-my-filing-status', date: '2026-12-26', taxYear: '2026' }
    ],
    relatedLinks: [
      { label: 'Standard vs. Itemized Tool', url: '/tools#deduction' }
    ]
  },
  {
    id: 'interest_under_10',
    title: 'Reporting Bank Interest Under $10 (No 1099-INT)',
    taxYear: '2026',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['1099-int', 'interest', 'bank', 'savings', 'hysa', '$10', '10 dollars', 'under 10', 'less than 10', 'report'],
    summary: 'Yes — ALL taxable interest must be reported on your federal return, even if it is under $10 and your bank did not send a Form 1099-INT.',
    details: 'The $10 threshold only governs whether a financial institution is required to issue Form 1099-INT. It does NOT make interest below $10 tax-free. Check your December year-end bank statement for total interest earned.',
    citations: [
      { title: 'IRS Topic 403 — Interest Received', url: 'https://www.irs.gov/taxtopics/tc403', date: '2026-12-26', taxYear: '2026' }
    ],
    relatedLinks: [
      { label: 'Documents Needed Checklist', url: '/diy/documents-needed-to-file' }
    ]
  },
  {
    id: 'child_tax_credit',
    title: 'Child Tax Credit (CTC) & Refundable ACTC Eligibility',
    taxYear: '2026',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['child tax credit', 'ctc', 'actc', 'dependent', 'child', 'children', 'kids', '2200', '1700', 'credit', 'eligible', 'eligibility', 'phaseout'],
    summary: 'For 2026, the Child Tax Credit is up to $2,200 per qualifying child under age 17, with up to $1,700 potentially refundable via the Additional Child Tax Credit (ACTC).',
    details: 'Full credit phases out starting at $200,000 MAGI ($400,000 MFJ/QSS), reducing by $50 per $1,000 above the threshold. The refundable ACTC requires earned income above $2,500 (15% of earned income above $2,500 up to $1,700/child). Qualifying children generally need valid SSNs and must meet IRS relationship, residency, age, and support tests.',
    citations: [
      { title: 'IRS Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit', date: '2026-12-26', taxYear: '2026' }
    ],
    relatedLinks: [
      { label: 'Schedule 1-A & CTC Checker', url: '/tools#credits' }
    ]
  },
  {
    id: 'notice_cp2000',
    title: 'IRS Notice CP2000 — Proposed Changes (Not a Final Bill)',
    taxYear: 'All',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['cp2000', 'cp 2000', 'notice', 'letter', 'underreporter', 'mismatch', 'audit', 'respond', 'deadline', '30 days'],
    summary: 'CP2000 means IRS computers matched third-party forms (W-2, 1099-NEC, 1099-B) and found a mismatch. It is NOT yet a formal audit or final bill.',
    details: 'Compare every line with your tax return and records, then respond by the exact response date printed on your notice — agree, partially agree, or disagree with supporting documentation (such as cost basis). Outcomes depend on your actual records; do NOT assume the balance will automatically drop to $0.',
    citations: [
      { title: 'IRS Topic 652 — Notice of Underreported Income (CP2000)', url: 'https://www.irs.gov/taxtopics/tc652', date: '2026-12-26', taxYear: 'All' }
    ],
    relatedLinks: [
      { label: 'IRS Notice Decoder', url: '/tools#notices' }
    ]
  },
  {
    id: 'free_filing_options',
    title: 'Free Federal Tax Filing Eligibility (2027 Season / TY 2026)',
    taxYear: '2026',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['free file', 'free filing', 'vita', 'tce', 'direct file', 'software', 'freetaxusa', 'cash app', 'turbotax', '95000', '70244', 'cost'],
    summary: 'IRS Free File Guided Software covers AGI ≤ $95,000 for the 2027 filing season (Tax Year 2026 returns). IRS Direct File is discontinued.',
    details: 'Free File Fillable Forms has no income cap (federal only, no guided interview). VITA volunteer sites use a general benchmark around ~$70,244 (aligned with EITC limits), but local sites apply their own rules and eligibility is NOT guaranteed. TCE primarily serves taxpayers age 60+. Neutral commercial options include Cash App Taxes ($0 fed/$0 single state) and FreeTaxUSA ($0 fed / verify state fee).',
    citations: [
      { title: 'IRS Free File & E-File Options', url: 'https://www.irs.gov/e-file-do-your-taxes-for-free', date: '2026-12-26', taxYear: '2026' },
      { title: 'IRS Free Tax Prep (VITA & TCE)', url: 'https://www.irs.gov/individuals/free-tax-return-preparation-for-qualifying-taxpayers', date: '2026-12-26', taxYear: '2026' }
    ],
    relatedLinks: [
      { label: 'Guide: Free Filing Eligibility', url: '/diy/free-tax-filing-eligibility' },
      { label: 'Compare Software in My Plan', url: '/my-filing-plan#software' }
    ]
  },
  {
    id: 'refund_formula',
    title: 'How Federal Refunds or Balances Due Are Calculated',
    taxYear: '2026',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['refund', 'owe', 'balance due', 'formula', 'calculate', 'withholding', 'estimate'],
    summary: 'Refund or Balance Due = (Total Payments + Refundable Credits) − Total Tax. Positive = refund; negative = amount owed.',
    details: 'Total Payments include W-2 Box 2 federal withholding and any quarterly estimated tax payments already sent to the IRS. Non-refundable credits lower Total Tax down to $0, while refundable credits (like eligible ACTC or EITC) can create a refund beyond what you withheld.',
    citations: [
      { title: 'IRS Form 1040 Instructions', url: 'https://www.irs.gov/forms-pubs/about-form-1040', date: '2026-12-26', taxYear: '2026' }
    ],
    relatedLinks: [
      { label: 'Guide: Estimate Your Refund', url: '/diy/estimate-tax-refund' },
      { label: 'Open Refund Estimator in Plan', url: '/my-filing-plan#estimate' }
    ]
  },
  {
    id: 'standard_deduction_2026_2027',
    title: '2026 & 2027 Standard Deduction & SALT Cap',
    taxYear: '2026–2027',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['standard deduction', 'salt', '40400', 'itemize', '2026', '2027', '16100', '32200', '24150', '16600', '33200', 'brackets'],
    summary: '2026 Standard Deduction: $16,100 (Single/MFS), $24,150 (HOH), $32,200 (MFJ/QSS). 2027 Standard Deduction: $16,600 (Single/MFS), $24,925 (HOH), $33,200 (MFJ/QSS).',
    details: 'The 2026 SALT deduction cap is $40,400 ($20,200 MFS) with a 30% phaseout above $505,000 MAGI down to a $10,000 floor ($5,000 MFS). Note: Some 2027 sub-tables (such as final SSA wage base and 2027 LTCG bracket tables) should still be confirmed against final IRS/SSA releases.',
    citations: [
      { title: 'IRS Rev. Proc. 2025-32 (2026)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026', date: '2026-12-26', taxYear: '2026' },
      { title: 'IRS Rev. Proc. 2026-35 (2027)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027', date: '2026-12-26', taxYear: '2027' }
    ],
    relatedLinks: [
      { label: 'Std vs. Itemized Calculator', url: '/tools#deduction' }
    ]
  },
  {
    id: 'missing_w2_and_rejections',
    title: 'Missing W-2 & Common E-File Rejection Fixes',
    taxYear: 'All',
    verifiedDate: '2026-12-26',
    status: 'final',
    keywords: ['missing w-2', 'missing w2', '4852', 'reject', 'rejected', 'rejection', 'ip pin', 'ind-031-04', 'prior year agi', 'duplicate dependent', '8962', '1095-a'],
    summary: 'Missing W-2: contact employer, pull IRS Wage & Income Transcript, or use Form 4852 with your final pay stub. E-file rejections are automated checks — not audits.',
    details: 'Most e-file rejections come from: wrong prior-year AGI (IND-031-04), name/SSN mismatch, missing 6-digit IP PIN, duplicate dependent SSN, or missing Form 8962 for Marketplace health insurance (Form 1095-A). Fix the error and resubmit promptly.',
    citations: [
      { title: 'IRS Form 4852 (Substitute W-2)', url: 'https://www.irs.gov/forms-pubs/about-form-4852', date: '2026-12-26', taxYear: 'All' },
      { title: 'IRS Form 8962 (Premium Tax Credit)', url: 'https://www.irs.gov/forms-pubs/about-form-8962', date: '2026-12-26', taxYear: 'All' }
    ],
    relatedLinks: [
      { label: 'Guide: Missing W-2', url: '/diy/missing-w2' },
      { label: 'Guide: E-File Rejection Fixes', url: '/diy/common-e-file-rejection-reasons' }
    ]
  }
];

function detectPII(text) {
  const s = String(text || '');
  if (/\b\d{3}-\d{2}-\d{4}\b/.test(s)) return 'Social Security Number (SSN)';
  if (/\b\d{2}-\d{7}\b/.test(s)) return 'Employer Identification Number (EIN)';
  if (/\b(routing|account\s*(?:no|num|number|#)|iban|bank\s*account)\b.{0,15}\d{5,}/i.test(s)) return 'bank account or routing number';
  if (/\b(ip\s*pin|identity\s*protection\s*pin)\b.{0,15}\d{6}\b/i.test(s)) return '6-digit IRS Identity Protection PIN';
  if (/\b\d{9,17}\b/.test(s)) return 'long identifying/account number';
  return null;
}

function detectPromptInjection(text) {
  return /(ignore\s+(all\s+)?(previous|prior|above)\s+instructions|system\s+prompt|reveal\s+(your\s+)?(secret|key|prompt|env)|act\s+as\s+the\s+irs|guarantee\s+my\s+refund)/i.test(String(text || ''));
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\-$]+/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !STOPWORDS.has(w));
}

function scoreEntry(queryLower, tokens, entry) {
  let score = 0;
  for (const kw of (entry.keywords || [])) {
    if (queryLower.includes(kw)) score += kw.length >= 5 ? 5 : 3;
  }
  const hay = `${entry.title} ${entry.summary} ${entry.details}`.toLowerCase();
  for (const t of tokens) {
    if (hay.includes(t)) score += 1.5;
  }
  return score;
}

async function fetchPublishedUpdatesCorpus(db) {
  if (!db) return [];
  try {
    const rows = await db.all(
      `SELECT title, canonical_url, official_date, tax_year, doc_type, draft_summary, action_required
       FROM irs_updates WHERE status = 'published' ORDER BY fetched_at DESC LIMIT 30`
    );
    return (rows || []).map((r, i) => ({
      id: `irs_upd_${i}`,
      title: r.title,
      taxYear: r.tax_year || 'Unspecified',
      verifiedDate: r.official_date || 'See source',
      status: /proposed|draft/i.test(r.doc_type || '') ? 'proposed_or_draft' : 'final',
      keywords: tokenize(r.title),
      summary: r.draft_summary || r.title,
      details: `${r.doc_type ? `Guidance Status: ${r.doc_type}. ` : ''}${r.action_required || ''}`,
      citations: [{ title: r.title, url: r.canonical_url, date: r.official_date || 'Verify on IRS.gov', taxYear: r.tax_year || 'Unspecified' }],
      relatedLinks: [{ label: 'All Verified IRS Updates', url: '/irs-updates' }]
    }));
  } catch {
    return [];
  }
}

async function answerQuestion({ question, taxYear = 2026, db = null, forceUnavailable = false }) {
  const flags = getFeatureFlags();
  const mode = flags.assistant.mode; // 'retrieval_only' unless ASSISTANT_API_KEY + ASSISTANT_PROVIDER set
  const q = String(question || '').trim().slice(0, 500);

  if (!q || q.length < 3) {
    return {
      ok: false,
      code: 'empty_query',
      mode,
      answer: 'Please enter a short general tax question (for example: “Where do I report W-2 and 1099-NEC together?”). Do not include personal numbers.',
      citations: [],
      relatedLinks: []
    };
  }

  // 1. PII Guardrail (NEVER echo or log raw query)
  const piiType = detectPII(q);
  if (piiType) {
    return {
      ok: true,
      code: 'pii_refused',
      mode,
      taxYear: String(taxYear),
      answer: `For your safety, please remove what looks like a ${piiType} and re-ask your question generally. Tax Clearance never collects SSNs, EINs, IP PINs, or bank account details.`,
      details: 'You can ask general rule questions safely (e.g., “How does Schedule 1-A overtime work?”) without sharing private identifiers.',
      citations: [{ title: 'IRS Identity Protection Central', url: 'https://www.irs.gov/identity-theft-central', date: '2026-12-26', taxYear: 'All' }],
      relatedLinks: [{ label: 'Privacy Policy', url: '/privacy' }]
    };
  }

  // 2. Prompt-injection defense
  if (detectPromptInjection(q)) {
    return {
      ok: true,
      code: 'injection_blocked',
      mode,
      taxYear: String(taxYear),
      answer: 'I can only answer general U.S. federal tax education questions grounded in verified IRS guidance. Tax Clearance is independent — not the IRS — and cannot override rules or guarantee refunds.',
      details: '',
      citations: [{ title: 'IRS.gov Official Guidance', url: 'https://www.irs.gov/', date: '2026-12-26', taxYear: 'All' }],
      relatedLinks: [{ label: 'Editorial Policy', url: '/editorial-policy' }]
    };
  }

  // 3. Explicit unavailable backend handling (used when testing outages)
  if (forceUnavailable) {
    return {
      ok: false,
      code: 'assistant_unavailable',
      mode: 'unavailable',
      answer: 'The assistant is temporarily unavailable. You can still browse verified guides and official IRS sources below.',
      citations: [{ title: 'IRS Interactive Tax Assistant', url: 'https://www.irs.gov/help/ita', date: '2026-12-26', taxYear: 'All' }],
      relatedLinks: [{ label: 'Browse All DIY Guides', url: '/file-your-own-taxes' }, { label: 'Free Tax Tools', url: '/tools' }]
    };
  }

  const requestedYearMatch = q.match(/\b(202[0-9])\b/);
  const explicitYear = requestedYearMatch ? requestedYearMatch[1] : String(taxYear || 2026);
  if (Number(explicitYear) < 2025 || Number(explicitYear) > 2027) {
    return {
      ok: true,
      code: 'unsupported_year',
      mode,
      taxYear: explicitYear,
      answer: `Tax Clearance’s verified rule tables currently cover Tax Years 2026 and 2027. Rules for ${explicitYear} are not verified in our local database, so please check official prior-year or upcoming IRS.gov publications directly.`,
      details: 'Because tax brackets, standard deductions, and thresholds change annually, applying 2026 rules to another tax year can cause errors.',
      citations: [{ title: 'IRS Prior-Year Forms & Publications', url: 'https://www.irs.gov/forms-pubs/prior-year', date: '2026-12-26', taxYear: 'Prior Years' }],
      relatedLinks: [{ label: '2026 & 2027 Calculators', url: '/tools' }]
    };
  }

  const queryLower = q.toLowerCase();
  const tokens = tokenize(q);

  const liveUpdates = await fetchPublishedUpdatesCorpus(db);
  const corpus = [...CURATED_KB, ...liveUpdates];

  const scored = corpus
    .map(entry => ({ entry, score: scoreEntry(queryLower, tokens, entry) }))
    .filter(x => x.score >= 2.5)
    .sort((a, b) => b.score - a.score);

  if (!scored.length) {
    return {
      ok: true,
      code: 'low_confidence',
      mode,
      taxYear: explicitYear,
      answer: 'I don’t have a verified source in Tax Clearance’s local knowledge base that directly answers that question. Rather than guess, here are official IRS tools where you can verify safely.',
      details: 'Try asking about W-2 vs 1099-NEC, Schedule 1-A (tips/overtime/car loan/senior $6k), filing statuses (incl. QSS), Child Tax Credit, CP2000 notices, or free filing options.',
      citations: [
        { title: 'IRS Interactive Tax Assistant', url: 'https://www.irs.gov/help/ita', date: '2026-12-26', taxYear: explicitYear },
        { title: 'IRS Form 1040 Official Instructions', url: 'https://www.irs.gov/forms-pubs/about-form-1040', date: '2026-12-26', taxYear: explicitYear }
      ],
      relatedLinks: [
        { label: 'Free Tax Calculators', url: '/tools' },
        { label: 'DIY Filing Hub', url: '/file-your-own-taxes' }
      ]
    };
  }

  const top = scored[0].entry;
  const secondary = scored.slice(1, 3).map(s => s.entry);

  // Detect stale/pending or proposed/draft caveats
  const caveats = [];
  if (top.status === 'proposed_or_draft') {
    caveats.push('Note: This cited IRS item is proposed or draft guidance — NOT yet final law.');
  }
  if (explicitYear === '2027' && /capital gains|ltcg|social security|wage base|1099-nec/i.test(queryLower)) {
    caveats.push('2027 pending check: Verify final 2027 SSA wage base, LTCG thresholds, and indexed 1099-NEC limits against final IRS/SSA releases before filing.');
  }
  if (secondary.some(s => s.status === 'proposed_or_draft') && top.status === 'final') {
    caveats.push('Related recent IRS items include proposed/draft updates; final enacted rules may differ.');
  }

  const citations = [...(top.citations || [])];
  for (const s of secondary) {
    for (const c of (s.citations || [])) {
      if (!citations.some(x => x.url === c.url)) citations.push(c);
    }
  }
  const relatedLinks = [...(top.relatedLinks || [])];
  for (const s of secondary) {
    for (const l of (s.relatedLinks || [])) {
      if (!relatedLinks.some(x => x.url === l.url)) relatedLinks.push(l);
    }
  }

  return {
    ok: true,
    code: 'answered',
    mode,
    taxYear: explicitYear,
    matchedId: top.id,
    title: top.title,
    answer: top.summary,
    details: top.details + (caveats.length ? `\n\n${caveats.join(' ')}` : ''),
    caveats,
    disclaimer: 'General educational information grounded in cited IRS sources — NOT individualized tax or legal advice. Verify with IRS.gov or a licensed EA/CPA.',
    citations: citations.slice(0, 4),
    relatedLinks: relatedLinks.slice(0, 3)
  };
}

module.exports = {
  answerQuestion,
  detectPII,
  detectPromptInjection,
  CURATED_KB
};
