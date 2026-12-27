/**
 * data/seo-articles-2027-part2.js
 * Articles 06–10 for the 2027 Filing Season (Tax Year 2026).
 * Strictly original editorial writing grounded in verified IRS.gov sources (reviewed Dec 27, 2026).
 */

const REVIEW_DATE = 'December 27, 2026';

function ctaMid(heading, body, href = '/file-your-own-taxes#wizard', label = 'Build your free filing plan →') {
  return `<div class="guide-cta-box" style="margin:1.75rem 0;padding:1.1rem 1.25rem;background:#F1F7F6;border:1px solid rgba(15,76,69,0.18);border-left:4px solid #0F4C45;border-radius:10px;">
  <strong style="display:block;color:#0F4C45;font-size:0.96rem;margin-bottom:0.25rem;">${heading}</strong>
  <p style="margin:0 0 0.65rem;font-size:0.9rem;color:#2C3E40;line-height:1.5;">${body}</p>
  <a href="${href}" style="display:inline-block;font-weight:700;font-size:0.88rem;color:#0F4C45;text-decoration:underline;">${label}</a>
</div>`;
}

function ctaEnd() {
  return `<div class="guide-cta-end" style="margin:2rem 0 1.25rem;padding:1.4rem 1.5rem;background:linear-gradient(135deg,#0F4C45 0%,#0B3A35 100%);color:#fff;border-radius:14px;">
  <h2 style="margin:0 0 0.45rem;font-size:1.25rem;color:#fff;border:none;padding:0;">Ready to organize your 2026 return?</h2>
  <p style="margin:0 0 1rem;font-size:0.94rem;color:#DCECE9;line-height:1.55;">Tax Clearance is an independent, free preparation companion — not the IRS and not tax filing software. Build your personalized checklist before you file, with no account and no SSN required.</p>
  <a href="https://www.taxclearance.space/file-your-own-taxes" style="display:inline-block;background:#F5B731;color:#14211F;font-weight:800;font-size:0.92rem;padding:0.7rem 1.2rem;border-radius:999px;text-decoration:none;">Build your free filing plan →</a>
</div>`;
}

function editorialFooter(sources) {
  const items = sources.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.label} ↗</a></li>`).join('');
  return `<div class="guide-sources-box" style="margin-top:1.75rem;padding:1.1rem 1.25rem;background:#FAF9F6;border:1px solid #E5E3DC;border-radius:10px;font-size:0.86rem;line-height:1.55;">
  <p style="margin:0 0 0.45rem;font-weight:700;color:#0E2225;">Editorial Note &amp; Official IRS Sources</p>
  <p style="margin:0 0 0.65rem;color:#4B5E61;">By <strong>Tax Clearance Editorial</strong> · Last reviewed: ${REVIEW_DATE} · Applies to <strong>Tax Year 2026</strong> (2027 filing season). Educational information only — not legal or personalized tax advice. Tax Clearance is independent and not affiliated with the IRS.</p>
  <ul style="margin:0;padding-left:1.15rem;">${items}</ul>
</div>`;
}

module.exports = [
  // 06 — CREATE: /article/missing-w2-2027-what-to-do-before-filing
  {
    order: 6,
    action: 'create',
    slug: 'missing-w2-2027-what-to-do-before-filing',
    category_slug: 'tax-filing-tips',
    primary_keyword: 'W-2 not received 2027; missing W-2; can I file without W-2',
    title: 'Missing Your W-2 in 2027? What to Do Before Filing',
    seo_title: 'Missing W-2 in 2027? Exact Steps Before Filing (Form 4852)',
    seo_description: 'Haven’t received your 2026 Form W-2 by February 1, 2027? Follow the official IRS steps: payroll portal, IRS Online Account, employer request, and Form 4852.',
    excerpt: 'Wait for your W-2 before filing — never guess wages. Follow the official IRS timeline starting February 1, 2027, including when to use Form 4852.',
    featured_image: '/images/guides/06-missing-w2-2027.jpg',
    featured_image_alt: 'Minimalist anonymized W-2 document checklist illustration with magnifying glass and three checkmark steps',
    reading_time: 6,
    is_featured: 0,
    sources: [
      { label: 'IRS Topic No. 154: Form W-2 and Form 1099-R', url: 'https://www.irs.gov/taxtopics/tc154' },
      { label: 'IRS: If You Don’t Get a W-2 or Your W-2 Is Wrong', url: 'https://www.irs.gov/filing/if-you-dont-get-a-w-2-or-your-w-2-is-wrong' },
      { label: 'IRS: About Form 4852 (Substitute W-2)', url: 'https://www.irs.gov/forms-pubs/about-form-4852' }
    ],
    content: `<p><strong>Do not file your 2026 return by guessing missing W-2 numbers.</strong> Because January 31, 2027 falls on a Sunday, employers generally have until <strong>Monday, February 1, 2027</strong> to furnish Form W-2 (per <a href="https://www.irs.gov/taxtopics/tc154" target="_blank" rel="noopener">IRS Topic No. 154</a>). If your form is still missing or incorrect after that date, follow the IRS’s three-step sequence before considering Form 4852.</p>
<p>Filing early with incomplete wage figures frequently triggers automated mismatch notices and much longer refund delays than simply waiting a few extra weeks or requesting an extension.</p>

${ctaMid('Tracking every document before you file?', 'Use our quick document solver and checklist to see every form you still need to collect.', '/diy/missing-w2', 'View the quick missing W-2 checklist →')}

<h2>3-Step Action Checklist for a Missing or Wrong W-2</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.75rem;">Step</th><th style="padding:0.65rem 0.75rem;">When</th><th style="padding:0.65rem 0.75rem;">Exact Action</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;">1. Check Portals</td><td style="padding:0.65rem 0.75rem;white-space:nowrap;">Feb 1, 2027+</td><td style="padding:0.65rem 0.75rem;">Log into your employer’s payroll portal (ADP, Gusto, Workday, Paychex) and check your <strong>IRS Individual Online Account</strong> to see if the form was posted electronically.</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;font-weight:700;">2. Contact Employer</td><td style="padding:0.65rem 0.75rem;white-space:nowrap;">Early February</td><td style="padding:0.65rem 0.75rem;">Ask HR/payroll to confirm your mailing address and reissue a missing or corrected W-2 (Form W-2c). Keep a written record of your request date.</td></tr>
    <tr><td style="padding:0.65rem 0.75rem;font-weight:700;">3. Call IRS &amp; Prepare</td><td style="padding:0.65rem 0.75rem;white-space:nowrap;">End of February</td><td style="padding:0.65rem 0.75rem;">If unresolved after asking your employer, call the IRS at <strong>800-829-1040</strong>. The IRS will contact the employer and send instructions for <a href="https://www.irs.gov/forms-pubs/about-form-4852" target="_blank" rel="noopener">Form 4852</a>.</td></tr>
  </tbody>
</table>
</div>

<h2>Privacy Reminder Before Calling the IRS</h2>
<p>When calling the IRS directly, have your own personal info (name, address, SSN/ITIN, birthdate) plus the employer’s name, address, phone number, dates of employment, and EIN if shown on a pay stub. <strong>Never send your SSN or pay stubs to unverified websites or Tax Clearance</strong> — we never collect sensitive identifiers.</p>

<h2>When to Use Form 4852 (Substitute W-2)</h2>
<p>If April 15, 2027 is approaching and the real W-2 still has not arrived, you can attach <strong>Form 4852</strong> to estimate wages and federal tax withheld using your final 2026 pay stub or year-end earnings summary. Save every supporting pay record.</p>
<p><strong>Crucial follow-up:</strong> If the actual W-2 (or W-2c) arrives later and the numbers materially differ from your Form 4852 estimates, you must file an amended return on <strong>Form 1040-X</strong> to reconcile the difference.</p>

<h2>Alternative: Request an Extension While Waiting</h2>
<p>If you expect the missing W-2 shortly after April 15 and prefer not to use Form 4852 and later amend, consider filing an extension by April 15, 2027 (and paying any estimated tax owed). See our <a href="/article/how-to-file-tax-extension-2025">2027 tax deadlines and Form 4868 extension guide</a>.</p>

<h2>Frequently Asked Questions</h2>
<h3>What if my former employer went out of business?</h3>
<p>Check your IRS Online Account for reported wage transcripts and call 800-829-1040 after the end of February; keep your final pay stub to complete Form 4852 if needed.</p>
<h3>Will filing Form 4852 delay my refund?</h3>
<p>Often yes — the IRS must verify your substitute wage estimates before releasing a refund, which can take extra processing time compared with a standard W-2 e-file.</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS Topic No. 154: Form W-2 and Form 1099-R', url: 'https://www.irs.gov/taxtopics/tc154' },
  { label: 'IRS: If You Don’t Get a W-2 or Your W-2 Is Wrong', url: 'https://www.irs.gov/filing/if-you-dont-get-a-w-2-or-your-w-2-is-wrong' },
  { label: 'IRS: About Form 4852', url: 'https://www.irs.gov/forms-pubs/about-form-4852' }
])}`
  },

  // 07 — CREATE: /article/report-side-hustle-income-without-1099-nec-2026
  {
    order: 7,
    action: 'create',
    slug: 'report-side-hustle-income-without-1099-nec-2026',
    category_slug: 'self-employed-taxes',
    primary_keyword: 'do I report income without 1099; 1099-NEC $2,000 threshold 2026; side hustle taxes 2027',
    title: 'No 1099-NEC? Do You Still Need to Report Side Hustle Income?',
    seo_title: 'No 1099-NEC? Reporting Side Hustle Income (2026 $2,000 Rule)',
    seo_description: 'The 2026 Form 1099-NEC payer threshold is $2,000 — not $600. Still, you must report ALL taxable side-hustle income even if no form arrives.',
    excerpt: 'No 1099-NEC does NOT make side-hustle money tax-free. Learn the 2026 $2,000 payer threshold, the $400 Schedule SE rule, and how to avoid double counting.',
    featured_image: '/images/guides/07-side-hustle-no-1099-nec.jpg',
    featured_image_alt: 'Minimalist freelancer income ledger, laptop, and receipt graphic illustrating side hustle reporting without Form 1099-NEC',
    reading_time: 7,
    is_featured: 0,
    sources: [
      { label: 'IRS: Am I Required to File a Form 1099?', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/am-i-required-to-file-a-form-1099-or-other-information-return' },
      { label: 'IRS: Self-Employed Individuals Tax Center', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employed-individuals-tax-center' },
      { label: 'IRS: Get Ready to File Your Taxes', url: 'https://www.irs.gov/individuals/get-ready-to-file-your-taxes' }
    ],
    content: `<p><strong>Yes — you generally must report <em>all</em> taxable side-hustle and freelance income on your 2026 federal tax return, even if you never receive a Form 1099-NEC.</strong> For qualifying 2026 payments, the IRS states that the general payer reporting threshold for Form 1099-NEC is <strong>$2,000</strong> (raised from $600) — but that rule determines when a <em>client</em> must mail a form, <em>not</em> whether your income is taxable.</p>
<p>This distinction is more important than ever in the 2027 filing season: millions of freelancers who used to receive forms from $600–$1,999 clients will receive zero paper 1099-NECs for 2026, yet their tax obligation stays unchanged.</p>

${ctaMid('Estimate 1099 + W-2 taxes privately', 'See how Schedule C net profit affects self-employment tax and income tax (note: educational estimate — not a formal return).', '/tools#se', 'Open 1099 / Self-Employment Calculator →')}

<h2>Payer Reporting Rule vs. Your Tax Obligation</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.75rem;">Question</th><th style="padding:0.65rem 0.75rem;">Rule for 2026 Income (Filed 2027)</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;">When must a client send Form 1099-NEC?</td><td style="padding:0.65rem 0.75rem;">Generally when qualifying payments total <strong>$2,000 or more</strong> in 2026.</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;font-weight:700;">When must <em>you</em> report freelance income?</td><td style="padding:0.65rem 0.75rem;">Every taxable dollar earned — even $150 or $1,200 with no 1099 form.</td></tr>
    <tr><td style="padding:0.65rem 0.75rem;font-weight:700;">When is Schedule SE generally required?</td><td style="padding:0.65rem 0.75rem;">Generally when <strong>net earnings from self-employment reach $400 or more</strong> (exceptions apply, e.g., certain church employee income).</td></tr>
  </tbody>
</table>
</div>

<h2>Practical Example: $1,200 Side Gig With No 1099-NEC</h2>
<p>Imagine you earned <strong>$1,200</strong> doing weekend graphic design for one small business in 2026. Because $1,200 is below the $2,000 payer threshold, the client does not send you a 1099-NEC.</p>
<ul>
  <li><strong>Gross receipts (Schedule C):</strong> $1,200</li>
  <li><strong>Allowable ordinary &amp; necessary expenses</strong> (e.g., design software, client stock assets): −$300</li>
  <li><strong>Net business profit:</strong> <strong>$900</strong> (before other tax adjustments)</li>
</ul>
<p>Because $900 exceeds the $400 self-employment threshold, you generally report it on <strong>Schedule C</strong> and calculate self-employment tax on <strong>Schedule SE</strong> — even with no 1099 in your mailbox. Also remember you may deduct half of self-employment tax as an adjustment when calculating AGI.</p>

<h2>Reconciling Receipts, 1099-K, and 1099-NEC (Avoid Double Counting!)</h2>
<p>Payment apps and marketplaces may report card/platform payments on <strong>Form 1099-K</strong> while clients report direct bank/check payments on <strong>Form 1099-NEC</strong>. Never blindly add every form box on top of your own bookkeeping total if the same invoice appears twice:</p>
<ol>
  <li>Total all actual business income from your bank deposits, invoices, and platform payout reports.</li>
  <li>Compare that total against your received 1099-NEC and business 1099-K amounts.</li>
  <li>Subtract legitimate fees, refunds, shipping, and personal reimbursements (such as splitting dinner with friends on a payment app).</li>
</ol>
<p>For more detail on combining a day job with freelance work, read <a href="/diy/w2-and-1099-together">W-2 and 1099 income together</a> or our <a href="/article/side-hustle-taxes-1099-k-rules-2024">Form 1099-K explainer</a>.</p>

<h2>Frequently Asked Questions</h2>
<h3>Is cash or Venmo side income exempt if nobody issues a form?</h3>
<p>No. Taxable income is defined by what you earn, not whether a third party sends an information return.</p>
<h3>Will free software let me file Schedule C?</h3>
<p>Several commercial “free” tiers block Schedule C and require paid upgrades — compare options first in our <a href="/article/how-to-file-taxes-free-irs-free-file">2027 Free File guide</a>.</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS: Am I Required to File a Form 1099?', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/am-i-required-to-file-a-form-1099-or-other-information-return' },
  { label: 'IRS: Self-Employed Individuals Tax Center', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/self-employed-individuals-tax-center' },
  { label: 'IRS: Get Ready to File Your Taxes', url: 'https://www.irs.gov/individuals/get-ready-to-file-your-taxes' }
])}`
  },

  // 08 — CREATE: /article/january-15-2027-estimated-tax-deadline
  {
    order: 8,
    action: 'create',
    slug: 'january-15-2027-estimated-tax-deadline',
    category_slug: 'tax-deadlines',
    primary_keyword: 'Q4 estimated tax due date 2027; January 15 estimated tax payment',
    title: 'January 15, 2027 Estimated Tax Deadline: Do I Need to Make a Payment?',
    seo_title: 'January 15, 2027 Estimated Tax Deadline: Safe Harbor & Exception',
    seo_description: 'Q4 2026 estimated taxes are due January 15, 2027. Check the $1,000 rule, 90%/100%/110% safe harbors, and the February 1, 2027 early-filing exception.',
    excerpt: 'The fourth and final 2026 estimated tax installment is due January 15, 2027 — unless you file and pay in full by February 1, 2027. Check if you owe.',
    featured_image: '/images/guides/08-estimated-tax-jan-15-2027.jpg',
    featured_image_alt: 'Four minimalist quarterly calendar tiles with the fourth tile highlighted in amber and a clean safe-harbor arc',
    reading_time: 6,
    is_featured: 0,
    sources: [
      { label: 'IRS Form 1040-ES (PDF)', url: 'https://www.irs.gov/pub/irs-pdf/f1040es.pdf' },
      { label: 'IRS Publication 505: Tax Withholding and Estimated Tax', url: 'https://www.irs.gov/publications/p505' },
      { label: 'IRS: Pay As You Go (Withholding & Estimated Taxes)', url: 'https://www.irs.gov/payments/pay-as-you-go-so-you-wont-owe-a-guide-to-withholding-estimated-taxes-and-ways-to-avoid-the-estimated-tax-penalty' }
    ],
    content: `<p><strong>Friday, January 15, 2027 is the fourth and final scheduled estimated tax payment deadline for calendar-year 2026 individual returns.</strong> You may be able to skip this installment only if you already paid enough through withholding/earlier installments — or if you file your complete 2026 Form 1040 and pay the entire balance due by <strong>Monday, February 1, 2027</strong> (shifted from Sunday, January 31 under <a href="https://www.irs.gov/pub/irs-pdf/f1040es.pdf" target="_blank" rel="noopener">Form 1040-ES</a> rules).</p>

${ctaMid('Calculate your quarterly installment', 'Estimate your quarterly tax target alongside your full 2026 federal tax calendar.', '/tools#quarterly', 'Open Quarterly Estimated Tax Calculator →')}

<h2>Who Generally Needs to Pay Estimated Tax?</h2>
<p>Because U.S. income tax is pay-as-you-go, the IRS generally expects quarterly payments if you expect to owe <strong>$1,000 or more</strong> in federal tax for 2026 <em>after</em> subtracting paycheck withholding and refundable credits. Common triggers include:</p>
<ul>
  <li>1099 freelance, consulting, or gig-economy net profit</li>
  <li>Significant investment capital gains, dividends, or high-yield interest</li>
  <li>Rental property profit or retirement distributions without enough withholding</li>
</ul>

<h2>Understanding Safe-Harbor Rules (Penalty Protection ≠ Zero Balance Due)</h2>
<p>Under <a href="https://www.irs.gov/publications/p505" target="_blank" rel="noopener">IRS Publication 505</a>, taxpayers generally avoid the estimated-tax underpayment penalty if total timely withholding and estimated payments cover at least the <strong>smaller</strong> of:</p>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.75rem;">Safe-Harbor Benchmark</th><th style="padding:0.65rem 0.75rem;">Applies To</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;">90% of 2026 tax</td><td style="padding:0.65rem 0.75rem;">Most calendar-year filers based on current-year liability.</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;font-weight:700;">100% of 2025 total tax</td><td style="padding:0.65rem 0.75rem;">If prior-year (2025) AGI was $150,000 or less ($75,000 MFS).</td></tr>
    <tr><td style="padding:0.65rem 0.75rem;font-weight:700;">110% of 2025 total tax</td><td style="padding:0.65rem 0.75rem;">If prior-year (2025) AGI exceeded $150,000 ($75,000 MFS).</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.86rem;color:#4B5E61;"><strong>Important caveat:</strong> Meeting safe harbor generally protects against underpayment <em>penalties</em> — it does <strong>not</strong> mean your April 15, 2027 balance due is $0. You still pay any remaining tax owed by April 15. Special rules also apply to installment timing (each quarter must be timely), annualized income (Form 2210 Schedule AI for uneven year-end gains), farmers/fishers, and FEMA-declared disaster relief areas.</p>

<h2>Simple Hypothetical Illustration</h2>
<p>Suppose Priya owed <strong>$12,000</strong> in total federal tax on her 2025 return (AGI $95,000). Because of a big Q4 2026 freelance contract, her 2026 tax jumps to $18,000. So far, her W-2 withholding and Q1–Q3 payments total $10,500. Paying an extra <strong>$1,500</strong> by January 15, 2027 brings her to $12,000 (100% of 2025 tax), helping shield her from underpayment penalties — though she would still owe the remaining $6,000 balance by April 15, 2027.</p>

<h2>How to Pay &amp; Next Steps</h2>
<p>Submit Q4 estimated payments through official IRS payment channels (selecting <strong>Estimated Tax</strong> and tax year <strong>2026</strong>). Track this date and April 15 together on our <a href="/deadlines">federal tax deadline calendar</a>, and read <a href="/article/how-to-file-tax-extension-2025">when 2027 returns and extensions are due</a>.</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS Form 1040-ES (PDF)', url: 'https://www.irs.gov/pub/irs-pdf/f1040es.pdf' },
  { label: 'IRS Publication 505', url: 'https://www.irs.gov/publications/p505' },
  { label: 'IRS: Pay As You Go', url: 'https://www.irs.gov/payments/pay-as-you-go-so-you-wont-owe-a-guide-to-withholding-estimated-taxes-and-ways-to-avoid-the-estimated-tax-penalty' }
])}`
  },

  // 09 — UPDATE IN PLACE: /article/overtime-tax-deduction-irs-guidance-2026
  {
    order: 9,
    action: 'update',
    slug: 'overtime-tax-deduction-irs-guidance-2026',
    category_slug: 'tax-deductions',
    primary_keyword: 'no tax on overtime 2026; overtime deduction 2027; how to claim Schedule 1-A',
    title: 'No Tax on Overtime in 2026: What Is Actually Deductible?',
    seo_title: 'No Tax on Overtime in 2026: FLSA Rules & Schedule 1-A Guide',
    seo_description: 'Overtime wages are still taxable for payroll taxes — only the qualifying FLSA premium portion is deductible on Schedule 1-A (up to $12,500 / $25,000 MFJ).',
    excerpt: '“No tax on overtime” does NOT mean your whole overtime paycheck is tax-free. Learn the FLSA premium rule, $12,500/$25,000 caps, and Schedule 1-A.',
    featured_image: '/images/guides/09-overtime-deduction-2026.jpg',
    featured_image_alt: 'Two-color horizontal overtime wage breakdown bar showing regular base pay vs deductible overtime premium portion',
    reading_time: 7,
    is_featured: 1,
    sources: [
      { label: 'IRS: Working Families Tax Cuts — Individuals & Workers', url: 'https://www.irs.gov/newsroom/working-families-tax-cuts-individuals-and-workers' },
      { label: 'IRS: Schedule 1-A Additional Deductions', url: 'https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form' },
      { label: 'IRS: About Form 1040', url: 'https://www.irs.gov/forms-pubs/about-form-1040' }
    ],
    content: `<p><strong>Overtime pay is <em>not</em> automatically excluded from your W-2 wages, and it generally remains subject to Social Security and Medicare (payroll) taxes.</strong> Under current federal law for tax year 2026 (filed in 2027), eligible workers may claim a federal income tax deduction for only the <strong>qualifying overtime premium portion</strong> required under Section 7 of the Fair Labor Standards Act (FLSA) — reported on <strong><a href="https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form" target="_blank" rel="noopener">Schedule 1-A (Form 1040)</a></strong>, not as a Schedule 1 adjustment.</p>

${ctaMid('Estimate your Schedule 1-A deduction', 'Plug in your FLSA overtime premium (the extra “half” in time-and-a-half) to preview your federal tax savings.', '/tools#credits', 'Open Tips, OT & CTC Calculator →')}

<h2>Visual Breakdown: Whole Overtime Hour vs. Deductible Premium</h2>
<div style="margin:1.25rem 0;padding:1.1rem 1.25rem;background:#FAF9F6;border:1px solid #E5E3DC;border-radius:12px;">
  <div style="font-size:0.84rem;font-weight:700;color:#0E2225;margin-bottom:0.55rem;">Example: $20/hr Regular Rate × 1.5 Overtime = $30/hr Total Overtime Pay</div>
  <div style="display:flex;border-radius:8px;overflow:hidden;height:42px;font-size:0.82rem;font-weight:700;" role="img" aria-label="Of a $30 overtime hour, $20 is regular base pay (not deductible) and $10 is the overtime premium (potentially deductible on Schedule 1-A)">
    <div style="width:66.7%;background:#0F4C45;color:#fff;display:flex;align-items:center;justify-content:center;padding:0 0.5rem;">$20 Base (Regular Pay)</div>
    <div style="width:33.3%;background:#C26D08;color:#fff;display:flex;align-items:center;justify-content:center;padding:0 0.4rem;">$10 Premium</div>
  </div>
  <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:#4B5E61;margin-top:0.45rem;gap:0.5rem;flex-wrap:wrap;">
    <span><strong>66.7% ($20):</strong> Still regular taxable wages</span>
    <span><strong>33.3% ($10):</strong> Potential Schedule 1-A deduction (before limits)</span>
  </div>
</div>

<h2>2026 Qualified Overtime Deduction Limits &amp; Rules</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.75rem;">Rule</th><th style="padding:0.65rem 0.75rem;">Tax Year 2026 (Filed in 2027)</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;">Maximum Deduction</td><td style="padding:0.65rem 0.75rem;">Up to <strong>$12,500</strong> (Single / HOH / QSS) or <strong>$25,000</strong> (Married Filing Jointly).</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;font-weight:700;">MAGI Phaseout Start</td><td style="padding:0.65rem 0.75rem;">Begins phasing out above <strong>$150,000 MAGI</strong> ($300,000 MFJ).</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;">Filing Status &amp; SSN</td><td style="padding:0.65rem 0.75rem;">Valid SSN required. <strong>Married taxpayers must file jointly</strong> (Married Filing Separately generally ineligible).</td></tr>
    <tr><td style="padding:0.65rem 0.75rem;font-weight:700;">Where Claimed</td><td style="padding:0.65rem 0.75rem;"><strong>Schedule 1-A (Form 1040)</strong> — below AGI, available with standard <em>or</em> itemized deduction.</td></tr>
  </tbody>
</table>
</div>

<h2>Why It Is Called Schedule 1-A (Not Schedule 1)</h2>
<p>Schedule 1 adjustments lower your Adjusted Gross Income (AGI). By contrast, Schedule 1-A deductions sit <strong>below AGI</strong>: they reduce your taxable income whether you take the <a href="/article/standard-deduction-2025">2026 standard deduction</a> or itemize on Schedule A, but they do <em>not</em> lower your AGI itself (important for income-based credits and state returns that conform only to AGI).</p>

<h2>Documentation to Keep for Your 2027 Return</h2>
<ul>
  <li>Your 2026 <strong>Form W-2</strong> (check employer reporting of qualified overtime compensation) and year-end pay stub showing regular vs. overtime hours separately.</li>
  <li>Separate out any <em>contractual</em> or double-time pay above the FLSA-required “half” premium — only FLSA-required qualified overtime premium qualifies under federal rules.</li>
</ul>

<h2>Frequently Asked Questions</h2>
<h3>Do I still pay Social Security and Medicare taxes on overtime?</h3>
<p>Yes. The deduction applies only to federal income tax on Form 1040 — not payroll (FICA) taxes.</p>
<h3>Can I claim the entire $30/hour overtime wage?</h3>
<p>No. Entering your entire overtime paycheck instead of only the qualifying premium portion ($10/hour in the example above) overstates the deduction.</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS: Working Families Tax Cuts — Individuals & Workers', url: 'https://www.irs.gov/newsroom/working-families-tax-cuts-individuals-and-workers' },
  { label: 'IRS: Schedule 1-A Additional Deductions', url: 'https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form' },
  { label: 'IRS: About Form 1040', url: 'https://www.irs.gov/forms-pubs/about-form-1040' }
])}`
  },

  // 10 — CREATE (MAIN PILLAR): /article/how-to-file-taxes-first-time-2027-checklist
  {
    order: 10,
    action: 'create',
    slug: 'how-to-file-taxes-first-time-2027-checklist',
    category_slug: 'tax-filing-tips',
    primary_keyword: 'how to file taxes for first time 2027; what tax documents do I need; tax checklist W-2 and 1099',
    title: 'How to File Your Own Taxes for the First Time in 2027: W-2 + Side Income Checklist',
    seo_title: 'How to File Taxes for the First Time in 2027: Complete Checklist',
    seo_description: 'Step-by-step 2027 first-time tax filing checklist for 2026 W-2 and 1099 side income: documents, filing status, Free File options, and refund tracking.',
    excerpt: 'Your complete step-by-step roadmap for filing your own 2026 federal tax return in 2027 — covering W-2 wages, 1099 side income, deductions, and free e-filing.',
    featured_image: '/images/guides/10-first-time-filing-roadmap-2027.jpg',
    featured_image_alt: 'Minimalist curved stepping-stone tax filing roadmap connecting folders, checklist, chart, and completion flag',
    reading_time: 9,
    is_featured: 1,
    sources: [
      { label: 'IRS: Get Ready to File Your Taxes', url: 'https://www.irs.gov/individuals/get-ready-to-file-your-taxes' },
      { label: 'IRS: How to File Your Taxes', url: 'https://www.irs.gov/filing/individuals/how-to-file' },
      { label: 'IRS: First Steps to Get Ready for the 2027 Filing Season', url: 'https://www.irs.gov/newsroom/the-first-steps-to-get-ready-for-the-2027-filing-season' }
    ],
    content: `<p><strong>Filing your own U.S. federal tax return for the first time in 2027 is straightforward once you follow a calm, eight-step order: collect every income document, separate W-2 wages from side-hustle profit, pick a qualifying filing option, review carefully, and e-file safely.</strong> Tax Clearance is an independent preparation companion — not the IRS and not filing software — designed to help you get organized before you submit your 2026 return.</p>

${ctaMid('Want an interactive version of this checklist?', 'Answer five non-sensitive questions and unlock a personalized 6-stage checklist saved privately in your browser.', '/file-your-own-taxes#wizard', 'Start your free filing plan →')}

<h2>8-Step First-Time Filing Roadmap (2027 Season / Tax Year 2026)</h2>

<h3>Step 1: Confirm Whether You Are Required (or Benefit) to File</h3>
<p>Filing requirements depend on your filing status, age, gross income, and self-employment net earnings (generally $400+ triggers a filing obligation). Even if below the general wage threshold, filing lets you claim a refund of withheld W-2 Box 2 federal tax or refundable credits.</p>

<h3>Step 2: Collect Every W-2, 1099 &amp; Actual Income Record</h3>
<ul>
  <li><strong>W-2 wages:</strong> From every employer you worked for in 2026 (due February 1, 2027). Missing one? Follow our <a href="/article/missing-w2-2027-what-to-do-before-filing">missing W-2 guide</a>.</li>
  <li><strong>1099 &amp; side income:</strong> Gather 1099-NEC, 1099-K, bank 1099-INT, dividends (1099-DIV), and brokerage/crypto forms (1099-B / 1099-DA). Remember: you must report side-hustle income even without a form — read <a href="/article/report-side-hustle-income-without-1099-nec-2026">our 2026 $2,000 1099-NEC guide</a>.</li>
  <li><strong>Basics:</strong> SSN/ITIN cards, prior-year Form 1040 (for e-file signature AGI), and bank routing/account numbers for direct deposit. See the printable <a href="/diy/documents-needed-to-file">documents needed checklist</a>.</li>
</ul>

<h3>Step 3: Organize Deductions, Expenses &amp; Credit Records</h3>
<ul>
  <li><strong>Side-hustle expenses:</strong> Software, supplies, mileage logs, and business fees (reduces Schedule C profit — separate from W-2 wages).</li>
  <li><strong>Standard vs. Itemized:</strong> Compare the 2026 standard deduction against Schedule A in our <a href="/article/standard-deduction-2025">standard vs. itemized guide</a>.</li>
  <li><strong>Special 2026 items:</strong> Year-end overtime pay stubs for <a href="/article/overtime-tax-deduction-irs-guidance-2026">Schedule 1-A overtime premium deductions</a>, tuition (1098-T), student loan interest (1098-E), and qualifying dependents for the <a href="/article/child-tax-credit-rules-2024">2026 Child Tax Credit</a>.</li>
</ul>

<h3>Step 4: Confirm Filing Status &amp; Dependent Rules</h3>
<p>Most first-time solo filers use <strong>Single</strong>; check Head of Household or Qualifying Surviving Spouse rules carefully if supporting a qualifying person. Confirm nobody else (such as a parent) can claim you as a dependent before answering the dependency checkbox.</p>

<h3>Step 5: Estimate Your Federal Refund or Balance Due</h3>
<p>Run your numbers through our <a href="/tools#bracket">2026 federal tax calculator</a> before opening paid software. Formula: <strong>(Total Payments + Refundable Credits) − Total Tax</strong>. If you have side income, also check our <a href="/article/january-15-2027-estimated-tax-deadline">January 15, 2027 estimated tax guide</a>.</p>

<h3>Step 6: Choose Free File, Commercial Software, or a Pro</h3>
<p>Compare <a href="/article/how-to-file-taxes-free-irs-free-file">IRS Free File ($95,000 AGI limit in 2027)</a>, Free File Fillable Forms, low-cost commercial tools that support Schedule C, or IRS-certified VITA/TCE volunteer assistance. Complex multi-state, equity, or business returns may warrant a qualified CPA or Enrolled Agent.</p>

<h3>Step 7: Review &amp; Securely E-File Through Your Chosen Software</h3>
<p>Verify legal names/SSNs, direct-deposit routing numbers, cost basis on investments, and prior-year AGI before submitting. If you cannot finish by April 15, 2027, review our <a href="/article/how-to-file-tax-extension-2025">Form 4868 extension &amp; deadlines guide</a>.</p>

<h3>Step 8: Save Your PDF &amp; Track Your Refund Officially</h3>
<p>Download and store your accepted return PDF and e-file confirmation for at least 3 years (longer for asset basis records). Track refunds exclusively on IRS.gov — see <a href="/article/where-is-my-tax-refund">Where Is My Tax Refund in 2027?</a>.</p>

<h2>Complete 2027 Filing Season Reading Map</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.88rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.6rem 0.7rem;">Topic</th><th style="padding:0.6rem 0.7rem;">Guide</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.55rem 0.7rem;font-weight:700;">Deadlines &amp; Extensions</td><td style="padding:0.55rem 0.7rem;"><a href="/article/how-to-file-tax-extension-2025">When Are Taxes Due in 2027?</a></td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.55rem 0.7rem;font-weight:700;">Refund Tracking</td><td style="padding:0.55rem 0.7rem;"><a href="/article/where-is-my-tax-refund">Where Is My Tax Refund in 2027?</a></td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.55rem 0.7rem;font-weight:700;">$0 Federal Filing</td><td style="padding:0.55rem 0.7rem;"><a href="/article/how-to-file-taxes-free-irs-free-file">How to File Taxes for Free in 2027</a></td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.55rem 0.7rem;font-weight:700;">Deductions</td><td style="padding:0.55rem 0.7rem;"><a href="/article/standard-deduction-2025">2026 Standard vs. Itemized Deductions</a></td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.55rem 0.7rem;font-weight:700;">Family Credit</td><td style="padding:0.55rem 0.7rem;"><a href="/article/child-tax-credit-rules-2024">2026 Child Tax Credit Rules</a></td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.55rem 0.7rem;font-weight:700;">Missing Form</td><td style="padding:0.55rem 0.7rem;"><a href="/article/missing-w2-2027-what-to-do-before-filing">Missing Your W-2 in 2027?</a></td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.55rem 0.7rem;font-weight:700;">Side Hustles</td><td style="padding:0.55rem 0.7rem;"><a href="/article/report-side-hustle-income-without-1099-nec-2026">No 1099-NEC? Reporting Side Income</a></td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.55rem 0.7rem;font-weight:700;">Quarterly Payments</td><td style="padding:0.55rem 0.7rem;"><a href="/article/january-15-2027-estimated-tax-deadline">January 15, 2027 Estimated Tax Deadline</a></td></tr>
    <tr><td style="padding:0.55rem 0.7rem;font-weight:700;">Overtime Deduction</td><td style="padding:0.55rem 0.7rem;"><a href="/article/overtime-tax-deduction-irs-guidance-2026">No Tax on Overtime in 2026</a></td></tr>
  </tbody>
</table>
</div>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS: Get Ready to File Your Taxes', url: 'https://www.irs.gov/individuals/get-ready-to-file-your-taxes' },
  { label: 'IRS: How to File Your Taxes', url: 'https://www.irs.gov/filing/individuals/how-to-file' },
  { label: 'IRS: First Steps to Get Ready for the 2027 Filing Season', url: 'https://www.irs.gov/newsroom/the-first-steps-to-get-ready-for-the-2027-filing-season' }
])}`
  }
];
