/**
 * config/diy-filing.js
 * Verified DIY U.S. Tax Filing rules, neutral software comparison, document guides,
 * Form 1040 steps, pre-filing error checklist, and 8 high-intent SEO guide clusters.
 *
 * Primary official sources verified for the 2027 Filing Season (Tax Year 2026 returns):
 * - https://www.irs.gov/e-file-do-your-taxes-for-free
 * - https://www.irs.gov/individuals/free-tax-return-preparation-for-qualifying-taxpayers
 * - https://www.irs.gov/forms-pubs/about-form-1040
 *
 * Tax Clearance is an independent educational platform — NOT the IRS and NOT tax software.
 * All software listings are neutral and independent of affiliate commissions.
 */

const FILING_SEASON_RULES = {
  seasonLabel: '2027 Filing Season (Tax Year 2026 Returns)',
  lastVerified: 'December 26, 2026',
  lastVerifiedIso: '2026-12-26',
  freeFileAgiLimit: 95000, // Verified 2027 filing season (up from $89,000 prior season)
  fillableFormsIncomeLimit: null, // No income limit
  directFileStatus: 'discontinued', // Discontinued for 2026-2027 filing season
  vitaBenchmarkIncome: 70244, // General IRS VITA benchmark aligned with EITC limits; local sites vary — NOT guaranteed
  tceMinAge: 60, // Primarily age 60+; no strict federal income cutoff
  officialSources: [
    { label: 'IRS Free File & E-File Options', url: 'https://www.irs.gov/e-file-do-your-taxes-for-free' },
    { label: 'IRS Free Tax Return Prep (VITA & TCE)', url: 'https://www.irs.gov/individuals/free-tax-return-preparation-for-qualifying-taxpayers' },
    { label: 'IRS Form 1040 & Official Instructions', url: 'https://www.irs.gov/forms-pubs/about-form-1040' },
    { label: 'IRS Schedule 1-A (Additional Deductions)', url: 'https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form' },
    { label: 'IRS Form 1099-NEC Reporting Rules', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/am-i-required-to-file-a-form-1099-or-other-information-return' },
    { label: 'IRS VITA/TCE Locator Tool', url: 'https://irs.treasury.gov/freetaxprep/' }
  ],
  notes: [
    'IRS Free File guided partners apply their own sub-criteria (age, state, or military status) in addition to the $95,000 AGI limit.',
    'VITA sites apply local capacity and income guidelines (roughly ~$70,244 benchmark aligned with EITC limits) — eligibility is NOT guaranteed.',
    'IRS Direct File is discontinued / unavailable for the 2026–2027 filing season.',
    'Exact commercial software promotional pricing changes during tax season — always verify current fees on the provider\'s official checkout page.'
  ]
};

const SOFTWARE_COMPARISON = [
  {
    id: 'irs_free_file',
    name: 'IRS Free File Guided Software',
    type: 'Official IRS Partner Program',
    federalCost: '$0',
    stateCost: '$0 (selected partners; varies by state)',
    eligibility: 'AGI $95,000 or less (plus partner age/state/military rules)',
    forms: 'Form 1040 & common schedules (partner-dependent)',
    supportsComplex: true,
    freeState: true,
    multiState: true,
    url: 'https://www.irs.gov/e-file-do-your-taxes-for-free',
    bestFor: 'Filers with AGI ≤ $95,000 who start directly from IRS.gov to avoid paid upsells.'
  },
  {
    id: 'irs_fillable',
    name: 'IRS Free File Fillable Forms',
    type: 'Official IRS Tool',
    federalCost: '$0',
    stateCost: 'Not included',
    eligibility: 'No income limit (self-guided only)',
    forms: 'Electronic versions of Form 1040 & major IRS forms',
    supportsComplex: true,
    freeState: false,
    multiState: false,
    url: 'https://www.irs.gov/e-file-do-your-taxes-for-free',
    bestFor: 'Experienced DIY filers above $95,000 AGI comfortable reading IRS form instructions.'
  },
  {
    id: 'cash_app_taxes',
    name: 'Cash App Taxes',
    type: 'Commercial Free Software',
    federalCost: '$0',
    stateCost: '$0 (single state)',
    eligibility: 'No income limit; single-state residents only',
    forms: 'W-2, 1099-NEC, Schedule C, stocks/crypto (no multi-state/part-year/nonresident)',
    supportsComplex: true,
    freeState: true,
    multiState: false,
    url: 'https://cash.app/taxes',
    bestFor: 'Budget filers living and working in exactly one state.'
  },
  {
    id: 'freetaxusa',
    name: 'FreeTaxUSA',
    type: 'Low-Cost Commercial',
    federalCost: '$0',
    stateCost: '$15.99 per state (verify current rate)',
    eligibility: 'No income limit',
    forms: 'All major federal forms incl. Schedule C, D, E, rentals, crypto, multi-state',
    supportsComplex: true,
    freeState: false,
    multiState: true,
    url: 'https://www.freetaxusa.com/',
    bestFor: 'Self-employed, investors, landlords, and multi-state filers avoiding high tier upgrades.'
  },
  {
    id: 'hrblock_free',
    name: 'H&R Block Free Online',
    type: 'Tiered Commercial',
    federalCost: '$0 (simple returns only)',
    stateCost: '$0 on Free tier; extra on paid tiers',
    eligibility: 'Simple returns only (W-2, basic interest, unemployment, std. deduction)',
    forms: 'Basic Form 1040 only; upgrades required for 1099-NEC, stocks, itemizing',
    supportsComplex: false,
    freeState: true,
    multiState: true,
    url: 'https://www.hrblock.com/online-tax-filing/free-online-tax-filing/',
    bestFor: 'Simple W-2 filers who want optional access to local office support.'
  },
  {
    id: 'turbotax_free',
    name: 'TurboTax Free Edition',
    type: 'Tiered Commercial',
    federalCost: '$0 (simple returns only)',
    stateCost: 'Verify on provider site (varies by tier/promo)',
    eligibility: 'Simple returns only (W-2, std. deduction, EITC, CTC, student loan interest)',
    forms: 'Basic Form 1040 only; upgrades required for Schedule C, stocks/crypto, itemizing',
    supportsComplex: false,
    freeState: false,
    multiState: true,
    url: 'https://turbotax.intuit.com/personal-taxes/online/free-edition.jsp',
    bestFor: 'Simple returns where step-by-step guided UX matters most.'
  }
];

const FORM_EXPLAINERS = [
  { code: 'W-2', title: 'Wage and Tax Statement', who: 'W-2 Employees', what: 'Shows annual wages (Box 1), federal income tax withheld (Box 2), Social Security/Medicare wages, and state taxes.', tip: 'Check Box 2 before filing — it directly determines whether you get a refund or owe.' },
  { code: '1099-NEC', title: 'Nonemployee Compensation', who: 'Freelancers & Contractors', what: 'For 2026 payments, payers generally issue Form 1099-NEC for $2,000+ (raised from $600 under OBBBA). Recipients must STILL report ALL taxable business income even below $2,000.', tip: 'Keep receipts for deductible business expenses to lower Schedule C net profit.' },
  { code: '1099-K', title: 'Payment Card & Third-Party Transactions', who: 'Sellers & Gig Workers', what: 'Reports payments received through apps/marketplaces (Stripe, eBay, PayPal, Uber). Not every dollar is taxable profit!', tip: 'Reconcile gross receipts against cost of goods, fees, and personal reimbursements.' },
  { code: '1099-B / DA', title: 'Brokerage & Digital Asset Proceeds', who: 'Stock & Crypto Investors', what: 'Reports sales of stocks, ETFs, or digital assets. Check whether cost basis was reported to the IRS.', tip: 'Missing cost basis can make the IRS think your entire sale proceeds were pure profit.' },
  { code: '1099-INT / DIV', title: 'Interest & Dividends', who: 'Savers & Investors', what: 'Reports bank/CD/Treasury interest and stock/ETF dividends. All taxable interest MUST be reported even if below $10 or no 1099-INT arrives.', tip: 'Check every bank and high-yield savings account statement for total annual interest.' },
  { code: '1098', title: 'Mortgage Interest Statement', who: 'Homeowners', what: 'Reports mortgage interest and often real estate taxes paid during the year.', tip: 'Compare against the 2026 $40,400 SALT cap to check if itemizing beats the standard deduction.' }
];

const FORM_1040_STEPS = [
  { step: 1, title: 'Gather Every Tax Form & Prior Return', detail: 'Wait until late January / mid-February for all W-2s, 1099s, and 1098s. Keep last year’s Form 1040 handy for your prior-year AGI (needed to sign your e-file).' },
  { step: 2, title: 'Confirm Filing Status & Dependents', detail: 'Choose Single, Married Filing Jointly, Qualifying Surviving Spouse (QSS), Head of Household, or Married Filing Separately. Verify dependent SSNs/ITINs match Social Security cards exactly.' },
  { step: 3, title: 'Report All Income (Lines 1–9)', detail: 'Enter W-2 Box 1 wages, ALL taxable interest (even under $10), 1099-DIV/B/DA/NEC (report all business income even under the 2026 $2,000 payer threshold), Schedule C profit, and 1099-R/G.' },
  { step: 4, title: 'Apply Above-the-Line Adjustments (Schedule 1)', detail: 'Deduct eligible student loan interest, HSA contributions, and 50% of self-employment tax to calculate AGI. (Do NOT re-deduct payroll 401(k)/HSA already excluded from W-2 Box 1.)' },
  { step: 5, title: 'Apply Standard/Itemized + Schedule 1-A Deductions', detail: 'Compare the 2026 standard deduction ($16,100 Single / $32,200 MFJ or QSS / $24,150 HOH) vs. Schedule A ($40,400 SALT cap). Then claim eligible Schedule 1-A below-AGI deductions (tips, FLSA overtime premium, car loan interest, enhanced $6,000 senior deduction) on Form 1040 Line 13a.' },
  { step: 6, title: 'Claim Credits & Enter Withholding', detail: 'Apply eligible credits (Child Tax Credit up to $2,200/child, EITC, AOTC) and enter federal tax withheld from W-2 Box 2 and 1099s plus quarterly estimated payments.' },
  { step: 7, title: 'Review, E-File & Choose Direct Deposit', detail: 'Run the pre-filing error checklist below, verify routing/account numbers twice, sign with prior-year AGI, and save a PDF copy of your accepted return for at least 3–7 years.' }
];

const PRE_FILING_ERRORS = [
  { id: 'err_name_ssn', label: 'Legal name & SSN/ITIN match Social Security card letter-for-letter' },
  { id: 'err_status', label: 'Double-checked filing status (especially Head of Household / MFS rules)' },
  { id: 'err_all_forms', label: 'Included ALL W-2s, 1099-NEC, 1099-INT, 1099-DIV, and 1099-B/DA forms' },
  { id: 'err_basis', label: 'Verified cost basis on stock/crypto sales (not leaving basis blank or $0)' },
  { id: 'err_routing', label: 'Checked direct-deposit bank routing & account numbers twice' },
  { id: 'err_prior_agi', label: 'Have exact prior-year AGI from last year’s accepted Form 1040' },
  { id: 'err_overtime', label: 'For OBBBA overtime deduction, entered only the FLSA premium (“half”) portion' },
  { id: 'err_signed', label: 'Both spouses signed joint return before e-filing & saved PDF confirmation' }
];

const DIY_GUIDES = [
  {
    slug: 'free-tax-filing-eligibility',
    title: 'Free Tax Filing Eligibility (2027 Season / Tax Year 2026)',
    seoTitle: 'Do I Qualify for Free Tax Filing? 2026/2027 IRS Free File & VITA Rules',
    description: 'Check who qualifies for IRS Free File ($95,000 AGI limit), Free File Fillable Forms, VITA, TCE, and commercial $0 filing options. Notes discontinued Direct File.',
    eyebrow: 'Free Filing Guide',
    summary: 'Most U.S. taxpayers qualify for at least one legitimate $0 federal filing option. For the 2027 filing season (tax year 2026 returns), IRS Free File Guided Software covers AGI of $95,000 or less — while IRS Direct File is discontinued.',
    toolLink: '/file-your-own-taxes#wizard',
    toolLabel: 'Check My Free Filing Eligibility →',
    sections: [
      { heading: '1. IRS Free File Guided Software (AGI ≤ $95,000)', body: '<p>If your Adjusted Gross Income (AGI) is <strong>$95,000 or less</strong>, you can access trusted partner software at $0 federal cost by starting at <a href="https://www.irs.gov/e-file-do-your-taxes-for-free" target="_blank" rel="noopener">IRS.gov/e-file-do-your-taxes-for-free</a>. Each partner sets additional sub-rules such as age, state residency, or active military status.</p>' },
      { heading: '2. IRS Free File Fillable Forms (No Income Limit)', body: '<p>Earned above $95,000? Free File Fillable Forms are electronic versions of IRS paper forms available at $0 federal cost with no income cap. There is no step-by-step interview guidance and no state return filing.</p>' },
      { heading: '3. Status Update: IRS Direct File Is Discontinued', body: '<p>The IRS Direct File program is <strong>discontinued and unavailable</strong> for the 2026–2027 filing season. Taxpayers who previously considered Direct File should compare IRS Free File, Cash App Taxes, FreeTaxUSA, or VITA/TCE.</p>' },
      { heading: '4. Free In-Person Help: VITA & TCE', body: '<p><strong>VITA</strong> generally prioritizes taxpayers earning roughly <strong>$70,244 or less</strong> (aligned with EITC thresholds), people with disabilities, and limited English speakers — <em>eligibility and scope vary by local site and are not guaranteed</em>. <strong>TCE</strong> primarily serves taxpayers aged <strong>60+</strong> focusing on pensions and retirement. Find a site at the <a href="https://irs.treasury.gov/freetaxprep/" target="_blank" rel="noopener">IRS VITA/TCE Locator</a>.</p>' }
    ],
    faq: [
      { q: 'Is there any income limit for Free File Fillable Forms?', a: 'No. Any taxpayer comfortable completing IRS forms without guided software can e-file federally for $0.' },
      { q: 'Is Tax Clearance affiliated with the IRS or Free File?', a: 'No. Tax Clearance is an independent educational website providing plain-English guidance and free calculators.' }
    ]
  },
  {
    slug: 'how-to-file-w2',
    title: 'How to File a W-2 Return Step-by-Step (Plain English)',
    seoTitle: 'How to File a W-2 Tax Return Step-by-Step (2026/2027 Guide)',
    description: 'Simple walkthrough of every W-2 box that matters (Boxes 1, 2, 12, and 17), how to avoid errors, and how to pick a free federal filing option.',
    eyebrow: 'W-2 Employee Guide',
    summary: 'Filing a straightforward W-2 return usually takes under 30 minutes once you understand the handful of boxes that drive your refund or balance due.',
    toolLink: '/file-your-own-taxes#refund',
    toolLabel: 'Estimate My Refund From W-2 →',
    sections: [
      { heading: 'The W-2 Boxes You Actually Need', body: '<ul><li><strong>Box 1:</strong> Taxable federal wages (already excludes pre-tax 401(k)/health deductions).</li><li><strong>Box 2:</strong> Federal income tax withheld from your paychecks — this credits directly toward your tax bill.</li><li><strong>Boxes 3–6:</strong> Social Security &amp; Medicare wages and taxes.</li><li><strong>Box 12:</strong> Benefit and deduction codes (e.g., D for 401(k), W for HSA, DD for health coverage cost, and updated overtime reporting codes).</li><li><strong>Boxes 15–17:</strong> State employer ID, wages, and state tax withheld.</li></ul>' },
      { heading: 'Step-by-Step Filing Flow', body: '<ol><li>Wait until you receive a W-2 from <em>every</em> employer you worked for during the year.</li><li>Verify your legal name and SSN match your Social Security card.</li><li>Check if you also earned bank interest (1099-INT), dividends, or sold stocks/crypto.</li><li>Choose a qualifying $0 filing option (IRS Free File, H&amp;R Block Free, Cash App Taxes, or FreeTaxUSA).</li><li>Verify bank routing/account numbers twice for fast direct deposit.</li></ol>' }
    ],
    faq: [
      { q: 'When must employers send my W-2?', a: 'Employers must furnish W-2 forms by January 31 (or the next business day if Jan 31 falls on a weekend).' }
    ]
  },
  {
    slug: 'w2-and-1099-together',
    title: 'How to File W-2 and 1099 Income Together on One Return',
    seoTitle: 'How to File W-2 and 1099 Income Together (Schedule C + SE Guide)',
    description: 'Have a day job plus a side hustle? Learn how W-2 and 1099-NEC/1099-K income combine on Form 1040, how deductions lower 15.3% SE tax, and when to make quarterly payments.',
    eyebrow: 'W-2 + Side Hustle',
    summary: 'You do NOT file two separate tax returns when you have both a W-2 job and 1099 freelance/gig income. Both flow onto one Form 1040 — but 1099 net profit triggers Schedule C and 15.3% self-employment tax.',
    toolLink: '/tools#se',
    toolLabel: 'Calculate My 1099 + W-2 Tax →',
    sections: [
      { heading: 'How Both Forms Fit on Form 1040', body: '<p>Your W-2 goes on Line 1a. Your 1099-NEC or business 1099-K income goes on <strong>Schedule C</strong>, where you subtract legitimate business expenses (software, mileage, supplies, portion of phone/internet, home office) to calculate <em>net profit</em>.</p>' },
      { heading: 'Why Side-Hustle Taxes Feel Higher', body: '<p>Unlike a W-2 job where your employer splits Social Security and Medicare taxes, self-employed net profit over $400 triggers <strong>15.3% self-employment tax</strong> on 92.35% of net profit (calculated on Schedule SE). Good news: you automatically deduct half of SE tax and may qualify for the 20% QBI deduction.</p>' },
      { heading: 'Watch Out for Paid Software Upsells', body: '<p>Simple free tiers like TurboTax Free Edition and H&amp;R Block Free Online generally <strong>block Schedule C</strong> and force paid upgrades. Compare <a href="/file-your-own-taxes#compare">FreeTaxUSA ($0 federal)</a>, Cash App Taxes ($0 single-state), or IRS Free File (if AGI ≤ $95,000) first.</p>' }
    ],
    faq: [
      { q: 'Can my W-2 withholding cover my 1099 taxes?', a: 'Yes! You can increase your W-2 Form W-4 withholding instead of paying separate quarterly estimated taxes.' }
    ]
  },
  {
    slug: 'estimate-tax-refund',
    title: 'How to Estimate Your Federal Tax Refund Before You File',
    seoTitle: 'How to Estimate Your Federal Tax Refund (Formula + Free Calculator)',
    description: 'Understand the simple refund formula: Total Tax Minus Withholding & Credits. Estimate your 2026 federal refund accurately in 30 seconds.',
    eyebrow: 'Refund Planning',
    summary: 'Your tax refund is simply the difference between what you actually owe for the year and what was already paid through paycheck withholding (W-2 Box 2), estimated payments, and refundable tax credits.',
    toolLink: '/file-your-own-taxes#refund',
    toolLabel: 'Open Free Refund Estimator →',
    sections: [
      { heading: 'The 4-Line Refund Formula (Corrected)', body: '<ol><li><strong>Taxable Income</strong> = AGI (W-2 Box 1 or Gross minus pre-tax) − Standard/Itemized Deduction − Schedule 1-A Below-AGI Deductions</li><li><strong>Total Tax</strong> = Ordinary progressive tax (10%–37%) + any SE/capital gains taxes − non-refundable credits</li><li><strong>Total Payments + Refundable Credits</strong> = W-2 Box 2 withholding + quarterly estimated payments + refundable credits (e.g., ACTC/EITC)</li><li><strong>Refund or Balance Due</strong> = <strong>(Payments + Refundable Credits) − Total Tax</strong>. Positive = refund; negative = balance due.</li></ol>' },
      { heading: 'Why Refunds Change Year to Year', body: '<p>Even with identical pay, your refund can shift because of updated standard deductions ($16,100 Single / $32,200 MFJ in 2026), W-4 changes, added side-hustle income without withholding, capital gains, or eligibility for credits and OBBBA deductions.</p>' }
    ],
    faq: [
      { q: 'Is a huge refund always good?', a: 'A large refund means you overpaid the IRS interest-free all year. Adjusting your W-4 can keep more cash in every paycheck.' }
    ]
  },
  {
    slug: 'missing-w2',
    title: 'Missing a W-2? Exact Steps to File on Time Without Guessing',
    seoTitle: 'Missing W-2? What to Do Step-by-Step (IRS Form 4852 Guide)',
    description: 'Employer won’t send your W-2 or closed down? Follow the official IRS timeline: contact employer, request IRS Wage & Income Transcript, or file Form 4852.',
    eyebrow: 'Problem Solver',
    summary: 'If you still haven’t received a W-2 by late February, you have three official IRS-approved ways to handle it without missing the April 15 filing deadline.',
    toolLink: '/deadlines',
    toolLabel: 'Check IRS Filing Deadlines →',
    sections: [
      { heading: 'Step 1: Contact the Employer & Check Payroll Portals', body: '<p>Confirm your mailing address and check online payroll systems (ADP, Gusto, Workday). Employers have until January 31 (next business day on weekends) to send W-2s.</p>' },
      { heading: 'Step 2: Call the IRS (After February) or Pull Your Transcript', body: '<p>If you still don’t have it by the end of February, call the IRS at 800-829-1040 with your employer’s name, address, dates worked, and estimated wages. You can also check your IRS Online Account Wage &amp; Income Transcript.</p>' },
      { heading: 'Step 3: Use Form 4852 (Substitute W-2) or File an Extension', body: '<p>Use your final year-end pay stub to estimate wages and withholding on <a href="https://www.irs.gov/forms-pubs/about-form-4852" target="_blank" rel="noopener">Form 4852</a>. If the real W-2 arrives later with different numbers, file Form 1040-X to correct it.</p>' }
    ],
    faq: [
      { q: 'Should I file with a guess before April 15?', a: 'Never guess blindly — use your final pay stub on Form 4852 or file Form 4868 for a 6-month filing extension (paying any estimated tax owed by April 15).' }
    ]
  },
  {
    slug: 'documents-needed-to-file',
    title: 'Documents Needed to File Taxes: Complete Interactive Checklist',
    seoTitle: 'Documents Needed to File Taxes (2026/2027 Printable Checklist)',
    description: 'Printable checklist of every document needed to file your U.S. tax return: personal ID, W-2s, 1099s, 1098s, HSA/IRA forms, receipts, and prior-year AGI.',
    eyebrow: 'Prep Checklist',
    summary: 'Most e-file delays and IRS matching letters happen because one small tax form was still sitting in a portal or mailbox. Check off every applicable document below before opening your software.',
    toolLink: '/file-your-own-taxes#wizard',
    toolLabel: 'Get My Personalized Checklist →',
    sections: [
      { heading: 'Personal & Banking Basics', body: '<ul><li>Government photo ID (often needed for VITA/TCE or ID.me verification)</li><li>Legal names, birthdates, and SSN/ITIN cards for you, spouse, and dependents</li><li>Last year’s Form 1040 (exact AGI needed to e-file)</li><li>Bank routing &amp; account number for direct deposit</li></ul>' },
      { heading: 'Income Documents', body: '<ul><li>W-2s from every employer</li><li>1099-NEC (freelance), 1099-K (payment apps/marketplaces), 1099-G (unemployment/state refund)</li><li>1099-INT, 1099-DIV, 1099-B (stocks), 1099-DA (crypto), 1099-R (retirement), SSA-1099</li></ul>' },
      { heading: 'Deductions & Credits', body: '<ul><li>1098 (mortgage interest/property taxes), 1098-T (tuition), 1098-E (student loan interest)</li><li>Childcare provider EIN &amp; total paid</li><li>Charitable receipts, medical expenses, and 1099-SA / 5498-SA (HSA)</li></ul>' }
    ],
    faq: [
      { q: 'How long should I keep tax records after filing?', a: 'Generally at least 3 years from the filing date (7 years for loss claims or certain employment/asset basis records).' }
    ]
  },
  {
    slug: 'form-1040-filing-guide',
    title: 'Step-by-Step Form 1040 Filing Guide (Linked to Official Instructions)',
    seoTitle: 'Form 1040 Filing Guide (Step-by-Step 2026/2027 Instructions)',
    description: 'Clear line-by-line overview of IRS Form 1040: income, adjustments, standard vs itemized deductions, credits, withholding, signing, and e-filing safely.',
    eyebrow: 'Form 1040 Guide',
    summary: 'IRS Form 1040 is the core U.S. individual federal income tax return. Whether you use guided software or Free File Fillable Forms, understanding the 7-step flow prevents costly mistakes.',
    toolLink: '/file-your-own-taxes#form1040',
    toolLabel: 'See Full Interactive 1040 Steps →',
    sections: [
      { heading: 'Official Primary Reference', body: '<p>Always consult the official <a href="https://www.irs.gov/forms-pubs/about-form-1040" target="_blank" rel="noopener">IRS About Form 1040 page</a> for the current tax year’s final PDF instructions, schedules, and updates.</p>' },
      { heading: 'How the Schedules Connect to Form 1040', body: '<ul><li><strong>Schedule 1:</strong> Additional income &amp; above-the-line AGI adjustments (student loan interest, HSA, half-SE tax).</li><li><strong>Schedule 1-A (Below AGI → Line 13a):</strong> Additional deductions for qualified tips, FLSA overtime premium, qualified passenger car loan interest, and the enhanced $6,000 senior deduction (available with standard OR itemized deduction).</li><li><strong>Schedule 2:</strong> Additional taxes (self-employment tax, early withdrawal penalty).</li><li><strong>Schedule 3:</strong> Additional credits &amp; payments.</li><li><strong>Schedule A:</strong> Itemized deductions (SALT up to $40,400 in 2026, mortgage interest, charity).</li><li><strong>Schedule C &amp; SE:</strong> Freelance/self-employment profit and 15.3% SE tax (report all business income even below the 2026 $2,000 1099-NEC payer threshold).</li><li><strong>Schedule D &amp; Form 8949:</strong> Stock and crypto capital gains/losses.</li></ul>' }
    ],
    faq: [
      { q: 'Does an extension give extra time to pay Form 1040 tax?', a: 'No. Form 4868 gives 6 extra months to file the paperwork, not to pay taxes owed after April 15.' }
    ]
  },
  {
    slug: 'common-e-file-rejection-reasons',
    title: 'Common IRS E-File Rejection Reasons (And Exact Quick Fixes)',
    seoTitle: 'Common IRS E-File Rejection Reasons & Fixes (Prior-Year AGI, SSN, IP PIN)',
    description: 'Return rejected by the IRS? Fix the top e-file errors fast: wrong prior-year AGI, name/SSN mismatch, missing Identity Protection PIN, or duplicate dependent.',
    eyebrow: 'Troubleshooting',
    summary: 'An IRS e-file rejection does NOT mean you are audited or penalized — it simply means an automated check caught a mismatch before processing. Fix it and resubmit promptly.',
    toolLink: '/tools#notices',
    toolLabel: 'Try IRS Notice Decoder →',
    sections: [
      { heading: 'Top 5 E-File Rejections & Fixes', body: '<ol><li><strong>IND-031-04 / Wrong Prior-Year AGI:</strong> Pull the exact AGI line from your accepted prior-year Form 1040 (or enter $0 if you did not file or your return was processed late).</li><li><strong>Name / SSN Mismatch:</strong> Check spelling against your Social Security card — recent marriage name changes must be updated with SSA first.</li><li><strong>Missing Identity Protection PIN (IP PIN):</strong> If you opted in (or experienced identity theft), enter the current-year 6-digit IP PIN from IRS.gov.</li><li><strong>Duplicate Dependent SSN:</strong> Another return already claimed that child. Verify custody rules; if yours is valid, you may need to paper-file with supporting proof.</li><li><strong>Missing Form 8962 (Marketplace Health Insurance):</strong> If you had ACA/Healthcare.gov coverage (Form 1095-A), you must reconcile Premium Tax Credits on Form 8962.</li></ol>' }
    ],
    faq: [
      { q: 'How long do I have to fix a rejected e-file after April 15?', a: 'The IRS typically grants a 5-calendar-day perfection period to correct and resubmit a timely rejected e-file (or 10 days to mail a paper return).' }
    ]
  }
];

module.exports = {
  FILING_SEASON_RULES,
  SOFTWARE_COMPARISON,
  FORM_EXPLAINERS,
  FORM_1040_STEPS,
  PRE_FILING_ERRORS,
  DIY_GUIDES
};
