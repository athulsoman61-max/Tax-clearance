/**
 * data/phase3-articles-part1.js
 * High-intent 2027 Filing Season (Tax Year 2026) guides: Articles 1–3
 * - Article 1: Skip Jan 15, 2027 Estimated Tax Payment by Filing Early (Feb 1, 2027)
 * - Article 2: 1099-K for Personal Items Sold at a Loss (2026)
 * - Article 3: Child Turned 17 in 2026 (CTC vs. Credit for Other Dependents)
 */

const {
  quickAnswer,
  toc,
  takeawaysP3,
  timeline,
  flowDiagram,
  node,
  arrow,
  branch,
  nextSteps,
  editorialBoxP3
} = require('./phase3-helpers');

module.exports = [
  // ARTICLE 1 — Skip Jan 15 Estimated Tax Payment If Filing Early
  {
    order: 1,
    slug: 'skip-january-15-estimated-tax-payment-file-early-2027',
    category_slug: 'tax-deadlines',
    primary_keyword: 'can I skip January 15 estimated tax payment if I file early',
    title: 'Can I Skip the January 15 Estimated Tax Payment If I File My Return Early?',
    seo_title: 'Skip January 15 Estimated Tax? Feb 1, 2027 Early Filing Rule',
    seo_description: 'Yes — you can skip the Jan 15, 2027 Q4 estimated tax payment if you file your 2026 Form 1040 and pay the entire balance by Monday, Feb 1, 2027. Rules & Form 2210 caveats.',
    excerpt: 'You can legally skip the January 15, 2027 Q4 estimated payment if you file your full 2026 return and pay every dollar owed by Monday, February 1, 2027.',
    featured_image: '/images/guides/p3-01-skip-jan-15-estimated-tax-2027.jpg',
    featured_image_alt: 'Minimalist calendar card linked to an abstract tax return sheet and emerald confirmation checkmark illustrating the February 1 early filing exception',
    reading_time: 7,
    is_featured: 1,
    content: `<p><strong>Yes — under the IRS fourth-quarter early-filing exception, you do not have to make the January 15, 2027 estimated tax payment if you file your complete 2026 federal tax return (Form 1040 or 1040-SR) <em>and</em> pay the entire balance due by Monday, February 1, 2027.</strong> Because January 31, 2027 falls on a Sunday, the statutory cutoff shifts to the next business day.</p>

${quickAnswer(
  'Skip Jan 15 only if you can BOTH file AND pay 100% by February 1, 2027.',
  'Under IRS Publication 505 and Form 1040-ES rules, this exception waives ONLY the Q4 installment. It never cancels underpayment penalties from Q1, Q2, or Q3, and it fails completely if any tax remains unpaid after February 1.'
)}

${toc([
  { id: 'early-filing-rule', label: 'How the Early-Filing Exception Works' },
  { id: 'flowchart', label: 'Decision Flowchart: Pay Jan 15 or File Early?' },
  { id: 'timeline', label: '2027 Estimated-Tax & Filing Timeline' },
  { id: 'earlier-quarters', label: 'Why Earlier Quarters Still Matter (Form 2210)' },
  { id: 'examples', label: 'Two Hypothetical Scenarios' },
  { id: 'faq', label: 'Frequently Asked Questions' }
])}

${takeawaysP3([
  '<strong>Calendar shift verified for 2027:</strong> January 31, 2027 is a <strong>Sunday</strong>, so the early-filing cutoff moves to <strong>Monday, February 1, 2027</strong>.',
  '<strong>Two requirements, zero shortcuts:</strong> Your complete Form 1040 must be filed <strong>and</strong> the full tax balance paid on or before Feb 1, 2027.',
  '<strong>Don’t wait on missing forms:</strong> Many W-2s, 1099-NECs, and brokerage 1099-Bs aren’t issued until Jan 31 (or mid-February for consolidated brokerage statements). If you might be missing documents, pay Q4 by Jan 15 instead.',
  '<strong>Q1–Q3 penalties remain separate:</strong> Filing early protects only the January 15 Q4 period under <a href="https://www.irs.gov/forms-pubs/about-form-2210" target="_blank" rel="noopener">Form 2210</a>.'
])}

<h2 id="early-filing-rule">How the Fourth-Quarter Early-Filing Exception Works</h2>
<p>Estimated taxes normally run on four quarterly due dates. For tax year 2026, the fourth and final installment is due <strong>January 15, 2027</strong>. Under <a href="https://www.irs.gov/publications/p505" target="_blank" rel="noopener">IRS Publication 505 (Chapter 2)</a> and <a href="https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes" target="_blank" rel="noopener">IRS Estimated Taxes guidance</a>, you may skip that January 15 voucher if you meet <em>both</em> conditions:</p>
<ol>
  <li><strong>File your complete 2026 Form 1040 (or 1040-SR)</strong> on or before <strong>February 1, 2027</strong> (shifted from Sunday, Jan 31, 2027).</li>
  <li><strong>Pay the entire balance due</strong> on that return on or before <strong>February 1, 2027</strong>.</li>
</ol>
<p><em>Important distinction:</em> Notice the IRS opening date for e-filing typically falls in late January — leaving only a narrow window of a few days between e-file opening, receiving all tax forms, and clearing full payment by February 1. Never count on skipping January 15 unless you already have complete, accurate income and deduction records in hand.</p>

<h2 id="flowchart">Decision Flowchart: Pay Jan 15 or File Early?</h2>
${flowDiagram(
  'January 15, 2027 Q4 Estimated Tax Decision Flowchart',
  [
    node('decision', '1. Do You Owe a Q4 Estimated Payment?', 'Check safe-harbor rules: expected tax ≥$1,000 after withholding AND below 90% of 2026 tax (or 100%/110% of 2025 tax)?'),
    arrow(),
    branch(
      'Check Early-Filing Readiness',
      'Move to Step 2 if a Q4 payment is required.',
      'No Q4 Payment Needed',
      'You are generally protected from estimated-tax penalties for Q4 — file normally by April 15, 2027.',
      'Yes — payment due',
      'No — safe harbor met'
    ),
    arrow(),
    node('decision', '2. Will ALL Tax Forms Be Ready Before Feb 1, 2027?', 'Think W-2, 1099-NEC, 1099-INT, 1099-DIV, 1099-B, K-1s — no guesses needed?'),
    arrow(),
    node('decision', '3. Can You Pay 100% of the Balance Due by Feb 1, 2027?', 'Partial payment does NOT qualify for the early-filing exception.'),
    arrow(),
    branch(
      'Skip Jan 15 — File & Pay in Full by Feb 1',
      'Submit complete Form 1040 and pay 100% electronically (IRS Direct Pay) on or before Monday, Feb 1, 2027.',
      'Pay Q4 by Jan 15, 2027 Instead',
      'Send your Q4 estimate via Direct Pay by Jan 15, 2027 to stop Q4 penalty growth, then file accurately by April 15, 2027.',
      'Yes to BOTH',
      'No to either'
    )
  ],
  'First verify whether you actually need a Q4 estimated payment under IRS safe-harbor rules. If yes, check two gates: (1) all income and deduction forms will be complete before Monday, February 1, 2027, and (2) you can pay 100% of the remaining balance due by February 1. If both are true, you can skip January 15 and file/pay in full by February 1. Otherwise, pay your Q4 estimated tax by January 15, 2027.'
)}

<h2 id="timeline">2027 Estimated-Tax &amp; Filing Timeline</h2>
${timeline('Three Key Dates for Your 2026 Return in Early 2027', [
  { date: 'Jan 15, 2027', label: 'Standard Q4 Payment Due', detail: 'Pay 2026 fourth-quarter estimated tax (Form 1040-ES) if not using the early-filing exception.', tone: 'amber' },
  { date: 'Feb 1, 2027', label: 'Early-Filing Cutoff (Shifted)', detail: 'Jan 31, 2027 is a Sunday. Complete Form 1040 filed AND 100% paid cancels the Jan 15 Q4 payment requirement.' },
  { date: 'Apr 15, 2027', label: 'Regular Filing Deadline', detail: 'Final day to file 2026 federal return (or Form 4868 extension) and pay any remaining balance owed without late penalties.' }
])}

<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Deadline</th><th>What Must Happen</th><th>If You Miss It</th></tr></thead>
  <tbody>
    <tr><td><strong>January 15, 2027</strong></td><td>Submit Q4 estimated payment (if required &amp; not filing early)</td><td>Q4 underpayment penalty accrues daily until paid or Apr 15</td></tr>
    <tr><td><strong>February 1, 2027</strong></td><td>File complete 2026 return <em>and</em> pay 100% balance due</td><td>Early-filing exception fails retroactively — Q4 counts as late from Jan 15!</td></tr>
    <tr><td><strong>April 15, 2027</strong></td><td>File 2026 return (or extension) &amp; pay balance</td><td>Failure-to-file (5%/mo) and/or failure-to-pay (0.5%/mo) penalties apply</td></tr>
  </tbody>
</table>
</div>

<h2 id="earlier-quarters">Why Filing Early Does NOT Erase Q1, Q2, or Q3 Penalties</h2>
<p>IRS underpayment penalties are computed quarter by quarter on <a href="https://www.irs.gov/forms-pubs/about-form-2210" target="_blank" rel="noopener">Form 2210</a>. Skipping January 15 safely by filing and paying by February 1 stops penalty accrual for the <strong>fourth quarter only</strong> (Jan 16–Apr 15). If you underpaid April 15, June 15, or September 15, 2026 installments — and didn't meet the annual safe harbor or annualized-income method — those earlier-quarter penalty days remain due.</p>
<p>Need help figuring out what happens if you simply don’t have the cash right now? Review our <a href="/article/irs-payment-plan-installment-agreement">IRS Payment Plans &amp; Installment Agreement guide</a> — and avoid skipping both the Jan 15 payment and April 15 filing!</p>

<h2 id="examples">Two Hypothetical Scenarios</h2>
<h3>Scenario A: Simple Freelancer With Complete Records (Qualifies)</h3>
<ul>
  <li><strong>Situation:</strong> Sam earned all 2026 income from two retainer clients plus a single bank savings account. By January 24, 2027, Sam has both 1099-NECs, the 1099-INT, and clean expense totals.</li>
  <li><strong>Action:</strong> Sam skips the Jan 15 voucher, e-files a complete 2026 Form 1040 on <strong>January 28, 2027</strong>, and pays the entire remaining <strong>$2,800</strong> balance via IRS Direct Pay the same day.</li>
  <li><strong>Result:</strong> The Q4 early-filing exception applies cleanly (no Q4 underpayment penalty).</li>
</ul>
<h3>Scenario B: Investor Waiting on Consolidated 1099-B (Do NOT Skip Jan 15)</h3>
<ul>
  <li><strong>Situation:</strong> Priya owes ~$3,500 in Q4 estimated tax from freelance income <em>and</em> sold stocks at a brokerage that doesn’t issue final consolidated 1099-B statements until mid-February 2027.</li>
  <li><strong>Action:</strong> Priya should <strong>NOT</strong> skip January 15. Filing an incomplete return early causes amended-return headaches, and waiting past Feb 1 breaks the exception.</li>
  <li><strong>Result:</strong> Paying the estimated $3,500 by <strong>January 15, 2027</strong> keeps Priya protected while waiting for accurate brokerage forms before April 15.</li>
</ul>

<h2 id="faq">Frequently Asked Questions</h2>
<h3>Why is the 2027 early-filing deadline February 1 instead of January 31?</h3>
<p>Because January 31, 2027 falls on a Sunday. Under IRS weekend-adjustment rules, deadlines falling on a Saturday, Sunday, or legal holiday shift to the next business day — Monday, February 1, 2027.</p>
<h3>What if I missed the January 15 payment — should I still pay now or wait?</h3>
<p>Pay as soon as possible (or file &amp; pay in full by Feb 1 if ready!). Estimated-tax underpayment interest accrues daily, so paying a missed Q4 installment even a week late shrinks the penalty immediately.</p>
<h3>What if I file by February 1, 2027, but set up a payment plan for the balance?</h3>
<p>Setting up a payment plan does <strong>not</strong> satisfy the “pay the entire balance” requirement — the early-filing exception fails, and Q4 underpayment calculations run back to January 15. Always check our <a href="/article/january-15-2027-estimated-tax-deadline">full January 15, 2027 Q4 estimated-tax guide</a>.</p>
<h3>Does this rule apply to farmers and fishermen?</h3>
<p>Qualifying farmers and fishermen follow a separate special deadline (normally March 1) — verify current-year rules directly inside <a href="https://www.irs.gov/publications/p505" target="_blank" rel="noopener">IRS Publication 505</a>.</p>
<h3>Will skipping January 15 affect my state estimated taxes?</h3>
<p>Not automatically — this article covers <strong>federal taxes only</strong>. Some states mirror the early-filing rule and others do not; verify your state revenue agency's instructions separately.</p>

${nextSteps([
  { label: 'January 15, 2027 Estimated Tax Deadline (Full Guide)', url: '/article/january-15-2027-estimated-tax-deadline' },
  { label: 'Quarterly Estimated Tax Calculator', url: '/tools#quarterly' },
  { label: 'IRS Payment Plans & Installment Agreements', url: '/article/irs-payment-plan-installment-agreement' },
  { label: 'IRS Publication 505 (Tax Withholding & Estimated Tax)', url: 'https://www.irs.gov/publications/p505', external: true },
  { label: 'IRS Form 1040-ES', url: 'https://www.irs.gov/forms-pubs/about-form-1040-es', external: true }
])}
${editorialBoxP3([
  { label: 'IRS Publication 505: Tax Withholding and Estimated Tax', url: 'https://www.irs.gov/publications/p505' },
  { label: 'IRS: Estimated Taxes', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/estimated-taxes' },
  { label: 'IRS: About Form 1040-ES', url: 'https://www.irs.gov/forms-pubs/about-form-1040-es' },
  { label: 'IRS: About Form 2210 (Underpayment Penalty)', url: 'https://www.irs.gov/forms-pubs/about-form-2210' }
])}`
  },

  // ARTICLE 2 — 1099-K Personal Items Sold at a Loss (2026)
  {
    order: 2,
    slug: '1099-k-personal-items-sold-at-a-loss-2026',
    category_slug: 'tax-planning',
    primary_keyword: '1099-K personal items sold at a loss',
    title: 'I Received a 1099-K for Selling Personal Items at a Loss: Do I Owe Tax?',
    seo_title: '1099-K for Personal Items Sold at a Loss (2026): Schedule 1 Fix',
    seo_description: 'Got an eBay, PayPal, or Venmo 1099-K for used personal items sold at a loss? Learn why you owe $0 tax, how to report it at the top of Schedule 1, and worked examples.',
    excerpt: 'Selling used household items for less than you paid creates NO taxable income — even if eBay or PayPal sends a Form 1099-K. Report it cleanly to avoid IRS matching notices.',
    featured_image: '/images/guides/p3-02-1099-k-personal-loss-2026.jpg',
    featured_image_alt: 'Minimalist secondhand armchair icon paired with a marketplace payment card and abstract tax statement indicating zero gain on a personal-item loss',
    reading_time: 7,
    is_featured: 1,
    content: `<p><strong>No — if you sold used personal items (like furniture, clothes, electronics, or a bicycle) for <em>less</em> than you originally paid, you owe $0 federal income tax on the sale, even if a payment app or marketplace sent you a Form 1099-K.</strong> However, because the IRS receives a copy of that 1099-K, you should still reconcile it on your 2026 return (using the dedicated entry space at the top of <strong>Schedule 1, Form 1040</strong>, or Form 8949 / Schedule D) so automated matching doesn't mistake gross proceeds for taxable profit.</p>

${quickAnswer(
  'Personal item sold at a loss = $0 tax, non-deductible loss, MUST still reconcile the 1099-K.',
  'Under IRS guidance for Form 1099-K, you cannot deduct a loss on personal-use items — and you do not owe tax on recovering part of your original purchase price. Reconciling the form prevents an automated CP2000 underreporter notice.'
)}

${toc([
  { id: 'threshold-note', label: '2026 Threshold Note (Reporting ≠ Exemption)' },
  { id: 'flowchart', label: 'Decision Chart: Personal, Business, or Error?' },
  { id: 'comparison', label: 'Comparison Table: 3 Types of 1099-K Payments' },
  { id: 'how-to-report', label: 'How to Report a Personal-Item Loss on Schedule 1' },
  { id: 'examples', label: 'Two Worked Examples (Loss vs. Gain)' },
  { id: 'faq', label: 'Frequently Asked Questions' }
])}

${takeawaysP3([
  '<strong>2026 federal threshold:</strong> Third-party payment networks generally issue federal 1099-Ks only above <strong>$20,000 AND 200 transactions</strong> — though lower state thresholds or platform policies still trigger forms.',
  '<strong>Threshold is NOT a tax exemption:</strong> Even without a 1099-K, any sale at a <em>profit</em> (gain) is legally taxable.',
  '<strong>Gross payments, not profit:</strong> Form 1099-K shows total money processed — before shipping, seller fees, refunds, or what you originally paid.',
  '<strong>Check final 2026 Schedule 1 layout:</strong> Recent IRS instructions placed a dedicated line at the <strong>very top of Schedule 1 (Form 1040)</strong> specifically for personal items sold at a loss or incorrect 1099-K amounts (verify exact line wording when e-filing your final 2026 return rather than blindly copying old Line 8z tutorials).'
])}

<h2 id="threshold-note">Why You Might Still Receive a 2026 Form 1099-K</h2>
<p>Even with the federal reporting threshold set at <strong>$20,000 and 200 transactions</strong>, many taxpayers still receive Form 1099-K for smaller amounts because of state-level reporting thresholds (which can be as low as $600 in some states), voluntary platform reporting, or accidental “goods and services” tags on friend reimbursements.</p>
<p><strong>Crucial distinction:</strong> A Form 1099-K is only an <em>information return</em> — it never determines whether money is taxable. Only actual <strong>gains</strong> (profit above your original cost) or business/self-employment income are taxed.</p>

<h2 id="flowchart">Decision Chart: How to Handle Your Form 1099-K</h2>
${flowDiagram(
  '2026 Form 1099-K Reporting Decision Chart',
  [
    node('decision', 'What Produced the Payments on Form 1099-K?', 'Separate mixed accounts item by item using receipts and payout logs.'),
    arrow(),
    branch(
      'Personal Item Sold (Loss or Gain)',
      'Loss (sold for LESS than paid): $0 tax, non-deductible — reconcile at top of Schedule 1 (or Form 8949/Schedule D). Gain (sold for MORE than paid): taxable capital gain on Form 8949 & Schedule D!',
      'Business / Side-Hustle OR Form Error',
      'Business resale/services → Report on Schedule C & deduct fees/COGS. Incorrect/gift/reimbursement → Request corrected 1099-K from payer (or zero out at top of Schedule 1 if uncorrected).',
      'Personal-use items',
      'Business / Incorrect'
    ),
    arrow(),
    node('action', 'Keep Supporting Records for 3+ Years', 'Save original purchase receipts, online listings, shipping costs, marketplace fee summaries, and messages explaining reimbursements.')
  ],
  'Separate your 1099-K transactions into three buckets. Personal items sold at a loss owe $0 tax (non-deductible loss) and are reconciled using the top of Schedule 1 or Form 8949/Schedule D. Personal items sold at a gain are taxable capital gains on Form 8949 and Schedule D. Business/side-hustle sales belong on Schedule C where you deduct cost of goods and fees. Erroneous or non-taxable reimbursements should be corrected with the issuer (or offset transparently via Schedule 1 if the issuer refuses).'
)}

<h2 id="comparison">Comparison Table: Three Types of 1099-K Transactions</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Transaction Type</th><th>Taxable?</th><th>Where Reported on 2026 Return</th><th>Can Deduct Fees / Loss?</th></tr></thead>
  <tbody>
    <tr><td><strong>Used personal item sold at a loss</strong><br><small>(e.g., couch bought $1,200, sold $450)</small></td><td><strong>No ($0 tax)</strong></td><td>Dedicated entry space at top of <strong>Schedule 1</strong> (or Form 8949 / Sch. D)</td><td>Loss is <strong>NOT deductible</strong></td></tr>
    <tr><td><strong>Personal item sold at a gain</strong><br><small>(e.g., concert ticket or collectible flipped for profit)</small></td><td><strong>Yes (capital gain)</strong></td><td><strong>Form 8949 &amp; Schedule D</strong> (ST ≤1 yr / LT &gt;1 yr)</td><td>Add selling fees/shipping to basis; reduce net gain</td></tr>
    <tr><td><strong>Business / reselling side hustle</strong><br><small>(items bought specifically to resell for profit)</small></td><td><strong>Yes (net profit)</strong></td><td><strong>Schedule C</strong> (plus SE tax if net ≥$400)</td><td><strong>Yes</strong> — deduct COGS, platform fees, shipping, mileage</td></tr>
    <tr><td><strong>Gift / rent split / roommate reimbursement</strong><br><small>(erroneously tagged Goods &amp; Services)</small></td><td><strong>No ($0 tax)</strong></td><td>Request corrected 1099-K first; otherwise reconcile at top of <strong>Schedule 1</strong></td><td>N/A — keep payment notes</td></tr>
  </tbody>
</table>
</div>

<h2 id="how-to-report">Reporting a Personal-Item Loss Cleanly (No Prior-Year Guessing)</h2>
<p>Follow the official <a href="https://www.irs.gov/businesses/what-to-do-with-form-1099-k" target="_blank" rel="noopener">IRS “What to do with Form 1099-K” guide</a>:</p>
<ol>
  <li><strong>Separate personal losses from gains/business sales:</strong> Never lump a profitable ticket flip together with a used sofa loss — the IRS does <em>not</em> let a personal-item loss offset a personal-item gain!</li>
  <li><strong>Use the current IRS entry space:</strong> On recent Schedule 1 (Form 1040) revisions, the IRS added a line right at the <strong>top of Schedule 1</strong> labeled for amounts reported on Form 1099-K that are <em>in error or for personal items sold at a loss</em>. Most tax software asks “Were any of these personal items sold at a loss?” and fills the exact final 2026 field automatically.</li>
  <li><strong>If the issuer made a mistake:</strong> Contact the payment app (eBay, PayPal, Venmo, etc.) promptly and ask for a corrected Form 1099-K. If they cannot issue one before filing, report the erroneous amount cleanly using the IRS Schedule 1 reconciliation instructions and save proof.</li>
</ol>

<h2 id="examples">Two Worked Examples</h2>
<h3>Example 1: Used Laptop Sold on eBay at a Loss ($0 Tax)</h3>
<ul>
  <li><strong>Original purchase price (2023):</strong> $1,400 (personal home use).</li>
  <li><strong>2026 sale proceeds reported on Form 1099-K (gross):</strong> $650 (seller paid $85 in eBay/shipping fees, net payout $565).</li>
  <li><strong>Result:</strong> Net loss of $835 — <strong>NOT deductible</strong>, and <strong>$0 taxable income</strong>. Enter the $650 personal-item-loss gross amount in the Schedule 1 reconciliation entry space so the IRS sees you accounted for it.</li>
</ul>
<h3>Example 2: Sold a Collectible Card for a Profit (Taxable Gain!)</h3>
<ul>
  <li><strong>Original purchase price (2024):</strong> $300.</li>
  <li><strong>2026 sale proceeds on 1099-K:</strong> $1,100 (after $120 marketplace/shipping fees, net amount realized = $980).</li>
  <li><strong>Result:</strong> Because held over 1 year, <strong>$680 long-term capital gain</strong> ($980 − $300) reported on Form 8949 &amp; Schedule D — taxed at applicable <a href="/article/2026-capital-gains-tax-rates">2026 capital gains rates</a>.</li>
</ul>

<h2 id="faq">Frequently Asked Questions</h2>
<h3>I didn’t keep the receipt for a jacket I bought 5 years ago — what now?</h3>
<p>Check old email order confirmations, bank/credit-card statements, or store loyalty accounts. If unavailable, document a reasonable good-faith estimate showing why the used item clearly sold for less than original retail cost.</p>
<h3>Can I offset a profitable sneaker flip with losses from selling old clothes?</h3>
<p>No. Personal-use losses are non-deductible and <strong>cannot</strong> offset personal-item gains. Only <em>business</em> inventory items inside a bona fide profit-seeking activity on Schedule C net together.</p>
<h3>What if PayPal/Venmo counted my roommate’s rent share on a 1099-K?</h3>
<p>Personal reimbursements are not taxable income. Ask the platform for a corrected 1099-K first; if not received in time, report the erroneous figure in the Schedule 1 1099-K reconciliation entry space and keep bank/lease records showing it was a split expense.</p>
<h3>Is a 1099-K different from a 1099-NEC?</h3>
<p>Yes — 1099-NEC reports direct nonemployee compensation (generally $2,000+ for 2026), while 1099-K reports card and third-party payment-app gross volume. Compare both in our <a href="/article/report-side-hustle-income-without-1099-nec-2026">side-hustle income guide</a>.</p>

${nextSteps([
  { label: 'Side-Hustle Taxes & 1099-K Rules (Overview)', url: '/article/side-hustle-taxes-1099-k-rules-2024' },
  { label: '2026 Capital Gains Tax Rates & Brackets', url: '/article/2026-capital-gains-tax-rates' },
  { label: 'Side-Hustle Income Without a 1099-NEC (2026)', url: '/article/report-side-hustle-income-without-1099-nec-2026' },
  { label: 'IRS: What to Do With Form 1099-K', url: 'https://www.irs.gov/businesses/what-to-do-with-form-1099-k', external: true },
  { label: 'IRS: Understanding Your Form 1099-K', url: 'https://www.irs.gov/businesses/understanding-your-form-1099-k', external: true }
])}
${editorialBoxP3([
  { label: 'IRS: What to Do With Form 1099-K', url: 'https://www.irs.gov/businesses/what-to-do-with-form-1099-k' },
  { label: 'IRS: Understanding Your Form 1099-K', url: 'https://www.irs.gov/businesses/understanding-your-form-1099-k' },
  { label: 'IRS: Instructions for Schedule 1 (Form 1040)', url: 'https://www.irs.gov/instructions/i1040gi' }
])}`
  },

  // ARTICLE 3 — My Child Turned 17 in 2026 (CTC vs ODC)
  {
    order: 3,
    slug: 'child-turned-17-child-tax-credit-2026',
    category_slug: 'tax-credits',
    primary_keyword: 'child turned 17 child tax credit 2026',
    title: 'My Child Turned 17 in 2026: Can I Still Claim the Child Tax Credit?',
    seo_title: 'Child Turned 17 in 2026? Child Tax Credit vs. $500 ODC Rules',
    seo_description: 'If your child turned 17 in 2026, they no longer qualify for the $2,200 Child Tax Credit — even if their birthday was Dec 31. See the $500 Credit for Other Dependents rules.',
    excerpt: 'Age is checked on December 31, 2026: a child who turned 17 anytime during 2026 misses the $2,200 Child Tax Credit, but may qualify for the $500 Credit for Other Dependents.',
    featured_image: '/images/guides/p3-03-child-turned-17-ctc-2026.jpg',
    featured_image_alt: 'Minimalist family silhouette with a teenager alongside a milestone birthday calendar and sleek filing folder illustrating the age 17 credit shift',
    reading_time: 6,
    is_featured: 1,
    content: `<p><strong>No — if your child turned 17 on or before December 31, 2026, you CANNOT claim the 2026 Child Tax Credit (up to $2,200) for that child, even if their 17th birthday was in late December.</strong> However, if they still meet IRS dependent requirements, you may still claim the nonrefundable <strong>Credit for Other Dependents (up to $500)</strong> on Schedule 8812.</p>

${quickAnswer(
  'The IRS checks age on December 31, 2026 — one day makes a $1,700 difference.',
  'Under age 17 on Dec 31, 2026 (born Jan 1, 2010 or later) → may qualify for the up-to-$2,200 Child Tax Credit. Age 17+ on Dec 31, 2026 (born Dec 31, 2009 or earlier) → shifts to the up-to-$500 nonrefundable Credit for Other Dependents (assuming all other tests and income limits are met).'
)}

${toc([
  { id: 'year-end-rule', label: 'The Year-End Age Rule Explained' },
  { id: 'flowchart', label: 'Age Decision Flowchart (Schedule 8812)' },
  { id: 'comparison', label: 'CTC vs. Credit for Other Dependents (2026)' },
  { id: 'other-tests', label: 'SSN, Support & Income Phaseout Checks' },
  { id: 'examples', label: 'Two Family Examples With Birthdays' },
  { id: 'faq', label: 'Frequently Asked Questions' }
])}

${takeawaysP3([
  '<strong>Full-year age cliff:</strong> There is <strong>no proration</strong> for the months your child was 16 during 2026. Age 17 on Dec 31 means $0 Child Tax Credit for the entire year.',
  '<strong>2026 credit amounts (Schedule 8812):</strong> Child Tax Credit up to <strong>$2,200</strong> (refundable ACTC up to <strong>$1,700</strong>); Credit for Other Dependents up to <strong>$500</strong> (<strong>nonrefundable</strong>).',
  '<strong>Valid SSN rule:</strong> Qualifying children need a work-eligible <strong>Social Security Number (SSN)</strong> issued by the return due date for CTC/ACTC; ITIN/ATIN dependents may still qualify for the $500 ODC.',
  '<strong>Income phaseouts apply:</strong> Credits begin phasing out above <strong>$400,000 MAGI (Married Filing Jointly)</strong> or <strong>$200,000 (all other statuses)</strong>.'
])}

<h2 id="year-end-rule">Why a Child’s December Birthday Costs the Full Child Tax Credit</h2>
<p>Under <a href="https://www.irs.gov/credits-deductions/individuals/child-tax-credit" target="_blank" rel="noopener">IRS Child Tax Credit rules</a> and <a href="https://www.irs.gov/instructions/i1040s8" target="_blank" rel="noopener">Schedule 8812 instructions</a>, a child must be <strong>under age 17 at the end of the tax year</strong>. That means the IRS looks strictly at their age at 11:59 p.m. on <strong>December 31, 2026</strong> — not their age during the school year or for most of 2026.</p>
<p><em>Note on the Jan 1 birthday quirk:</em> Under IRS common-law age rules, someone born on <strong>January 1</strong> is treated as attaining their next age on December 31 of the prior year! Check the exact date-of-birth guidance in IRS Publication 501 if your child has a January 1 birthday.</p>

<h2 id="flowchart">Age Decision Flowchart: Which Credit Applies in 2026?</h2>
${flowDiagram(
  '2026 Child Tax Credit vs. Credit for Other Dependents Flowchart',
  [
    node('decision', '1. Is the Child Claimed as Your Qualifying Dependent?', 'Passes relationship, residency (>½ year), support, and joint-return tests?'),
    arrow(),
    node('decision', '2. Was the Child Under Age 17 on Dec 31, 2026?', 'Check exact birthday (note: child born Jan 1, 2010 counts as turning 17 on Dec 31, 2026 under IRS age rules).'),
    arrow(),
    branch(
      'Check Child Tax Credit ($2,200 Max)',
      'Does the child have a work-eligible SSN issued on/before the due date? If yes → CTC (up to $2,200; ACTC refundable up to $1,700). Subject to $200k/$400k MAGI phaseout.',
      'Check Credit for Other Dependents ($500 Max)',
      'Age 17+ dependent (or lacks CTC-eligible SSN) who is a U.S. citizen, national, or resident alien → ODC up to $500 (NONREFUNDABLE). Subject to same $200k/$400k phaseout.',
      'Under 17 on Dec 31',
      'Age 17 or older'
    ),
    arrow(),
    node('action', '3. Report on Form 1040 + Schedule 8812', 'Check separate credits too: college students may later unlock the American Opportunity Tax Credit (Form 8863), and Head of Household may still apply!')
  ],
  'First confirm the child qualifies as your dependent. Then check their age on December 31, 2026. If under age 17 with a valid work-eligible SSN, they may qualify for the Child Tax Credit (up to $2,200; up to $1,700 refundable ACTC). If age 17 or older (or lacking a CTC-eligible SSN), they shift to the nonrefundable Credit for Other Dependents (up to $500) on Schedule 8812. Both phase out above $200,000 ($400,000 MFJ).'
)}

<h2 id="comparison">2026 Comparison: Child Tax Credit vs. Credit for Other Dependents</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Feature</th><th>Child Tax Credit (CTC)</th><th>Credit for Other Dependents (ODC)</th></tr></thead>
  <tbody>
    <tr><td><strong>Age Requirement (Dec 31, 2026)</strong></td><td><strong>Under age 17</strong></td><td><strong>Age 17 or older</strong> (no upper age limit if qualifying dependent)</td></tr>
    <tr><td><strong>2026 Maximum Credit</strong></td><td>Up to <strong>$2,200</strong> per child</td><td>Up to <strong>$500</strong> per dependent</td></tr>
    <tr><td><strong>Refundable?</strong></td><td>Yes — ACTC up to <strong>$1,700</strong> (earned income &gt;$2,500 rule)</td><td><strong>No</strong> (nonrefundable — only offsets tax owed)</td></tr>
    <tr><td><strong>Child Tax ID Required</strong></td><td>Valid <strong>work-eligible SSN</strong></td><td>SSN, ITIN, or ATIN (U.S. citizen/national/resident alien)</td></tr>
    <tr><td><strong>MAGI Phaseout Start</strong></td><td>$400,000 MFJ / $200,000 other</td><td>$400,000 MFJ / $200,000 other (phases down $50 per $1,000 over)</td></tr>
    <tr><td><strong>IRS Form</strong></td><td><strong>Schedule 8812</strong> (Form 1040)</td><td><strong>Schedule 8812</strong> (Form 1040)</td></tr>
  </tbody>
</table>
</div>

<h2 id="other-tests">Don’t Assume It’s Automatic: 3 Other Conditions</h2>
<ul>
  <li><strong>Residency &amp; support tests:</strong> A 17-year-old must still generally live with you more than half the year and not provide more than half of their own financial support.</li>
  <li><strong>Nonrefundable impact on ODC:</strong> If your federal income tax liability is already $0 (before refundable credits), the $500 Credit for Other Dependents produces <strong>$0 additional refund</strong>.</li>
  <li><strong>Divorced parents:</strong> Remember <a href="/article/which-parent-claims-child-after-divorce-form-8332">Form 8332</a> controls who claims the $500 ODC just like the Child Tax Credit — Head of Household and EITC stay with the custodial parent!</li>
</ul>

<h2 id="examples">Two Family Examples (Stated Assumptions)</h2>
<h3>Example 1: Birthday on December 20, 2009 (Turns 17 in Late 2026)</h3>
<ul>
  <li><strong>Assumptions:</strong> Married Filing Jointly, MAGI $115,000, teen lived at home all year, valid SSN, federal tax owed before credits is $8,400.</li>
  <li><strong>2026 Result:</strong> Child is <strong>17 on Dec 31, 2026</strong> → <strong>$0 Child Tax Credit</strong>, eligible for up to <strong>$500 Credit for Other Dependents</strong> (reduces tax bill from $8,400 to $7,900).</li>
</ul>
<h3>Example 2: Birthday on February 14, 2010 (Still 16 on Dec 31, 2026)</h3>
<ul>
  <li><strong>Assumptions:</strong> Single parent, MAGI $68,000, child lived with parent all year, valid work-eligible SSN.</li>
  <li><strong>2026 Result:</strong> Child is <strong>16 on Dec 31, 2026</strong> → qualifies for the full <strong>$2,200 Child Tax Credit</strong> (2026 is the final year before stepping down to $500 in 2027!).</li>
</ul>

<h2 id="faq">Frequently Asked Questions</h2>
<h3>Can I claim the Child Tax Credit for the 11 months my child was 16?</h3>
<p>No — federal tax law uses a single year-end snapshot on December 31, 2026 with zero monthly proration.</p>
<h3>What if my 17-year-old had a part-time summer job and filed their own W-2?</h3>
<p>They can still be your dependent (and qualify for the $500 ODC) as long as they didn't pay more than half of their own total support and they check the box “Someone can claim you as a dependent” on their return.</p>
<h3>Do I still qualify for Head of Household with a 17-year-old dependent?</h3>
<p>Yes — a qualifying child can be under age 19 (or under 24 if a full-time student) for Head of Household and EITC, even after they outgrow the Child Tax Credit at 17!</p>
<h3>What if my 17-year-old starts college next year?</h3>
<p>Once enrolled at least half-time in an eligible college program, you may unlock education credits like the <strong>American Opportunity Tax Credit</strong> (if you claim them as a dependent) — worth up to $2,500.</p>
<h3>Where do I check full qualifying-child vs. qualifying-relative rules?</h3>
<p>Read our complete <a href="/article/qualifying-child-vs-qualifying-relative-irs-dependency-rules">Qualifying Child vs. Qualifying Relative dependency guide</a>.</p>

${nextSteps([
  { label: '2026 Child Tax Credit Complete Guide ($2,200 Rules)', url: '/article/child-tax-credit-rules-2024' },
  { label: 'Qualifying Child vs. Qualifying Relative Rules', url: '/article/qualifying-child-vs-qualifying-relative-irs-dependency-rules' },
  { label: 'Which Parent Claims a Child After Divorce (Form 8332)', url: '/article/which-parent-claims-child-after-divorce-form-8332' },
  { label: 'IRS Instructions for Schedule 8812', url: 'https://www.irs.gov/instructions/i1040s8', external: true },
  { label: 'IRS: Child Tax Credit Overview', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit', external: true }
])}
${editorialBoxP3([
  { label: 'IRS: Instructions for Schedule 8812 (Form 1040)', url: 'https://www.irs.gov/instructions/i1040s8' },
  { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
  { label: 'IRS Publication 501: Dependents & Standard Deduction', url: 'https://www.irs.gov/publications/p501' }
])}`
  }
];
