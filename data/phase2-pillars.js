/**
 * data/phase2-pillars.js
 * Priority Refreshed Pillar #1: /article/irs-payment-plan-installment-agreement
 * Priority Refreshed Pillar #2: /article/child-care-tax-credit-vs-fsa
 * Plus targeted correction helper for /article/form-2441-child-dependent-care-credit-guide-2026
 */

const { takeaways, flowDiagram, node, arrow, branch, nextSteps, editorialBox } = require('./phase2-helpers');

const PILLARS = [
  // REFRESH #1 — /article/irs-payment-plan-installment-agreement
  {
    order: 0,
    action: 'update',
    slug: 'irs-payment-plan-installment-agreement',
    category_slug: 'tax-relief-programs',
    primary_keyword: 'IRS installment agreement; IRS payment plan; IRS online payment agreement',
    title: 'IRS Payment Plans in 2027: How to Apply for an Installment Agreement',
    seo_title: 'IRS Payment Plans (2027): Installment Agreement Guide & Fees',
    seo_description: 'Can’t pay your federal tax bill in full? Compare IRS short-term ($0 fee, 180 days) vs. long-term installment agreements, setup fees, Form 9465, and how to apply online.',
    excerpt: 'If you cannot pay your 2026 federal tax bill by April 15, 2027, an IRS short-term plan or monthly installment agreement lets you pay over time while cutting late-payment penalties.',
    featured_image: '/images/guides/01-tax-deadlines-2027.jpg',
    featured_image_alt: 'Minimalist 2027 IRS payment plan timeline and installment schedule illustration',
    reading_time: 8,
    is_featured: 1,
    content: `<p><strong>Yes — if you cannot pay your federal income tax bill in full, you can usually apply directly on IRS.gov for a short-term payment plan (up to 180 days, $0 setup fee) or a long-term monthly installment agreement.</strong> Applying online is typically faster and cheaper than filing Form 9465 by mail, and filing your return on time cuts the steepest IRS penalty dramatically.</p>
<p><em>Important note:</em> An IRS payment plan lets you spread payments over time, but <strong>interest and a reduced failure-to-pay penalty continue until the balance reaches $0.</strong> Tax Clearance is an independent educational guide and does not submit IRS applications or guarantee IRS approval.</p>

${takeaways([
  '<strong>Always file on time</strong> by April 15, 2027 (or with a valid extension) even if you cannot pay in full — failure-to-file penalties are normally 10× steeper than failure-to-pay penalties.',
  '<strong>Short-term plan (≤180 days):</strong> $0 setup fee for qualifying individual balances under $100,000 (combined tax, penalties, and interest).',
  '<strong>Long-term monthly installment agreement:</strong> Streamlined online setup for qualifying balances up to $50,000; online Direct Debit carries the lowest standard fee ($22; verify current IRS fee table before applying).',
  '<strong>Low-income relief:</strong> Taxpayers at or below 250% of the federal poverty level may qualify for fee waivers or reimbursement.'
])}

<h2>Decision Flowchart: Which IRS Payment Option Fits Your Bill?</h2>
${flowDiagram(
  'IRS Tax Bill Payment Decision Flowchart',
  [
    node('decision', 'Step 1 — Tax Bill Determined', 'You filed Form 1040 (or received a balance-due notice) showing federal tax owed.'),
    arrow(),
    branch(
      'Pay in Full by April 15',
      'Use IRS Direct Pay, EFTPS, debit/credit card, or check. Avoids ongoing interest & late-payment penalties.',
      'Cannot Pay in Full Today',
      'Pay as much as you can right now to shrink future interest and penalties, then move to Step 2.',
      'Can pay full',
      'Cannot pay full'
    ),
    arrow(),
    node('decision', 'Step 2 — Can You Pay Within 180 Days?', 'Check whether your combined tax, penalties, and interest total less than $100,000.'),
    arrow(),
    branch(
      'Short-Term Payment Plan',
      '$0 setup fee. Pay full balance within 180 days (interest & failure-to-pay penalty still accrue).',
      'Long-Term Monthly Plan Check',
      'If balance is ≤$50,000 and all required returns are filed, apply online via IRS Online Payment Agreement (Direct Debit lowest fee).',
      'Yes (≤180 days)',
      'Need >180 days'
    ),
    arrow(),
    node('caution', 'Balances Over $50,000 or Financial Hardship', 'Review Form 9465/Form 433-F requirements, partial-payment installment agreements, Currently Not Collectible (CNC), or Offer in Compromise with the IRS or a licensed EA/CPA.')
  ],
  'Start with your filed tax bill. If you can pay in full, pay electronically by April 15 to stop interest and penalties. If not, pay what you can immediately and check whether you can clear a balance under $100,000 within 180 days using a $0-fee Short-Term Payment Plan. If you need longer than 180 days and owe $50,000 or less with all returns filed, apply online for a Long-Term Installment Agreement (Direct Debit has the lowest user fee). For balances over $50,000 or hardship, explore Form 433-F, Currently Not Collectible status, or licensed representation.'
)}

<h2>Compare Your 2027 IRS Payment Options</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Option</th><th>Eligibility Benchmark</th><th>Timing</th><th>Standard User Fee</th><th>Best Next Action</th></tr></thead>
  <tbody>
    <tr><td><strong>Full Payment</strong></td><td>Any balance</td><td>By Apr 15, 2027</td><td>$0 (IRS Direct Pay)</td><td>Pay via IRS.gov Direct Pay</td></tr>
    <tr><td><strong>Short-Term Plan</strong></td><td>&lt;$100,000 combined balance</td><td>Up to 180 days</td><td><strong>$0</strong></td><td>Apply online (OPA)</td></tr>
    <tr><td><strong>Long-Term DDIA</strong><br><small>(Direct Debit)</small></td><td>≤$50,000 combined; returns filed</td><td>Monthly (up to collection statute)</td><td><strong>$22 online</strong><br>($107 phone/mail)*</td><td>Apply online with routing &amp; acct #</td></tr>
    <tr><td><strong>Long-Term Standard</strong><br><small>(Non-Direct Debit)</small></td><td>≤$50,000 combined; returns filed</td><td>Monthly</td><td><strong>$69 online</strong><br>($178 phone/mail)*</td><td>Apply online via OPA or Form 9465</td></tr>
    <tr><td><strong>Hardship / Special</strong></td><td>Cannot pay basic living costs</td><td>Reviewed case-by-case</td><td>Varies / waived for qualifying low-income</td><td>Review TAS &amp; IRS hardship guides</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*Verify exact current IRS user fee tiers on <a href="https://www.irs.gov/payments/payment-plans-installment-agreements" target="_blank" rel="noopener">IRS.gov</a> before submitting; Direct Debit is waived for qualifying low-income taxpayers (≤250% federal poverty level), and non-DD fees may be reduced to $43 (often reimbursed on completion).</p>

<h2>Application Checklist &amp; Form 9465</h2>
<p>Before opening the official <a href="https://www.irs.gov/payments/payment-plans-installment-agreements" target="_blank" rel="noopener">IRS Online Payment Agreement (OPA) tool</a>, gather:</p>
<ul>
  <li>Your verified <strong>IRS Online Account</strong> login (ID.me identity check if first time)</li>
  <li>Your exact tax year owed (e.g., 2026) and current balance due</li>
  <li>Checking account routing and account numbers (if choosing lowest-fee Direct Debit)</li>
  <li>A realistic monthly payment amount you can afford <em>without missing payments</em></li>
</ul>
<p><strong>When to use <a href="https://www.irs.gov/instructions/i9465" target="_blank" rel="noopener">Form 9465</a>:</strong> Use paper/e-filed Form 9465 (<em>Installment Agreement Request</em>) if you cannot use the online application, prefer attaching your request directly when filing Form 1040, or have special circumstances. Note that mail/phone setup fees are higher than online fees.</p>

<h2>Hypothetical Worked Examples</h2>
<h3>Example 1: $3,600 Balance Cleared in 5 Months (Short-Term Plan)</h3>
<p>Jordan owes $3,600 on a 2026 Form 1040 after side-hustle income lacked withholding. Expecting freelance invoices to clear by August, Jordan sets up a <strong>180-day Short-Term Payment Plan</strong> online ($0 setup fee) and makes voluntary monthly payments of ~$720 plus accruing interest/penalties. Because the balance stays below $100,000 and is paid inside 180 days, no user fee applies.</p>
<h3>Example 2: $9,600 Balance Over 36 Months (Long-Term DDIA)</h3>
<p>Morgan owes $9,600 and sets up an online <strong>Direct Debit Installment Agreement (DDIA)</strong> paying ~$285–$300/month (adjusted slightly to cover ongoing interest and reduced failure-to-pay penalty). Setup fee is $22 online (waived if Morgan qualifies as low-income). <em>Note: actual payoff time depends on IRS quarterly interest rates and exact payment posting dates — never assume exact interest totals in advance.</em></p>

<h2>Staying Compliant &amp; Refund Offsets</h2>
<ul>
  <li><strong>File all future returns on time</strong> and pay new tax balances when due — owing a brand-new unpaid balance can default your existing plan!</li>
  <li><strong>Expect refund offsets:</strong> While you owe on an installment agreement, the IRS generally applies any future federal tax refunds directly toward your remaining balance.</li>
  <li><strong>Need to adjust or missed a payment?</strong> Read our step-by-step guide to <a href="/article/change-or-reinstate-irs-installment-agreement">changing or reinstating an IRS installment agreement</a>.</li>
</ul>

<h2>Frequently Asked Questions</h2>
<h3>Can I apply for an IRS payment plan online right away?</h3>
<p>Yes — most individuals owing $50,000 or less (long-term) or under $100,000 (short-term) with all required returns filed receive immediate online confirmation on IRS.gov once the return balance posts.</p>
<h3>Can I file my tax return if I cannot pay anything on April 15?</h3>
<p>Yes — always file on time! Read <a href="/article/file-taxes-but-cant-pay-irs-2027">what happens if you file but can’t pay in 2027</a> and compare <a href="/article/irs-failure-to-file-vs-failure-to-pay-penalty">late-filing vs. late-payment penalties</a>.</p>
<h3>What if I miss an installment agreement payment?</h3>
<p>Your plan enters default risk. Watch your mail for <strong>Notice CP523</strong>, which generally gives <strong>30 days</strong> to cure the default or request reinstatement before the IRS can terminate the agreement.</p>
<h3>Does an IRS payment plan stop interest?</h3>
<p>No. Interest compounds daily until paid in full, though an approved plan cuts the monthly failure-to-pay penalty rate for timely-filed returns from 0.5% to <strong>0.25% per month</strong>.</p>
<h3>Which plan is better — short-term or long-term?</h3>
<p>Compare fees, timelines, and cash-flow trade-offs in our dedicated guide: <a href="/article/irs-short-term-vs-long-term-payment-plan">IRS Short-Term vs. Long-Term Payment Plans</a>.</p>

${nextSteps([
  { label: 'Official IRS Online Payment Agreement Application', url: 'https://www.irs.gov/payments/payment-plans-installment-agreements', external: true },
  { label: 'IRS Tax Topic No. 202 (Payment Options)', url: 'https://www.irs.gov/taxtopics/tc202', external: true },
  { label: 'Taxpayer Advocate Service: Installment Agreements', url: 'https://www.taxpayeradvocate.irs.gov/get-help/paying-taxes/installment-agreements/', external: true },
  { label: 'Short-Term vs. Long-Term Payment Plans', url: '/article/irs-short-term-vs-long-term-payment-plan' },
  { label: 'Change or Reinstate a Payment Plan', url: '/article/change-or-reinstate-irs-installment-agreement' },
  { label: 'IRS Failure-to-File vs. Failure-to-Pay Penalties', url: '/article/irs-failure-to-file-vs-failure-to-pay-penalty' }
])}
${editorialBox([
  { label: 'IRS: Payment Plans & Installment Agreements', url: 'https://www.irs.gov/payments/payment-plans-installment-agreements' },
  { label: 'IRS Tax Topic No. 202: Tax Payment Options', url: 'https://www.irs.gov/taxtopics/tc202' },
  { label: 'IRS Instructions for Form 9465', url: 'https://www.irs.gov/instructions/i9465' },
  { label: 'Taxpayer Advocate Service: Installment Agreements', url: 'https://www.taxpayeradvocate.irs.gov/get-help/paying-taxes/installment-agreements/' }
])}`
  },

  // REFRESH #2 — /article/child-care-tax-credit-vs-fsa
  {
    order: 0,
    action: 'update',
    slug: 'child-care-tax-credit-vs-fsa',
    category_slug: 'tax-credits',
    primary_keyword: 'Dependent Care FSA vs Child and Dependent Care Tax Credit 2026; child care tax credit vs FSA',
    title: 'Dependent Care FSA vs Child and Dependent Care Tax Credit (2026): Which Saves More?',
    seo_title: 'Dependent Care FSA vs Child Care Tax Credit (2026 Rules)',
    seo_description: 'Updated for 2026: compare the expanded $7,500 Dependent Care FSA exclusion vs. the new 20%–50% Child and Dependent Care Tax Credit (Form 2441) with 3 worked examples.',
    excerpt: 'Big 2026 updates change the math for parents: the Dependent Care FSA cap rose to $7,500 ($3,750 MFS) and the Form 2441 credit rate now ranges from 20% to 50%.',
    featured_image: '/images/guides/05-child-tax-credit-2026.jpg',
    featured_image_alt: 'Minimalist family tax benefit comparison illustration in emerald, mint, and amber',
    reading_time: 9,
    is_featured: 1,
    content: `<p><strong>For tax year 2026 (returns filed in 2027), BOTH child-care tax breaks became significantly more generous: the employer Dependent Care FSA exclusion rises to $7,500 ($3,750 MFS), and the Child and Dependent Care Tax Credit (Form 2441) increases to a 20%–50% credit rate (up from 20%–35% in prior years).</strong></p>
<p>Which saves more depends on your marginal tax bracket (including FICA payroll savings on an FSA), how many qualifying children you have, and your exact Adjusted Gross Income (AGI). Crucially, <strong>you cannot double-dip:</strong> the exact same dollar of childcare cannot be used for <em>both</em> your FSA exclusion and the tax credit.</p>

${takeaways([
  '<strong>2026 Dependent Care FSA cap:</strong> Up to <strong>$7,500</strong> pre-tax ($3,750 Married Filing Separately) — exempt from federal income tax <em>and</em> usually 7.65% FICA payroll tax (plus most state income taxes).',
  '<strong>2026 Form 2441 Credit rate:</strong> Ranges from <strong>50% down to 20%</strong> (floor never drops below 20%). Expense caps remain <strong>$3,000</strong> (1 qualifying person) or <strong>$6,000</strong> (2+ qualifying persons).',
  '<strong>No double-dipping:</strong> Employer-provided dependent care benefits (W-2 Box 10) reduce your credit-eligible expense cap dollar-for-dollar on Form 2441 Part III.',
  '<strong>2-child stack tip:</strong> If you spend $10,500+ on 2 children and max a $7,500 FSA, you may still be able to claim the credit on zero remaining cap — verify exact Form 2441 Part III math (since $7,500 exceeds the $6,000 credit cap!).'
])}

<h2>Decision Flowchart: Combining FSA Benefits &amp; Form 2441 (2026)</h2>
${flowDiagram(
  '2026 Dependent Care FSA vs Tax Credit Flowchart',
  [
    node('decision', 'Step 1 — Qualifying Care & Qualifying Person?', 'Child under age 13 (or disabled dependent/spouse) receiving eligible care from a valid provider (not paid camp overnight).'),
    arrow(),
    node('decision', 'Step 2 — Work-Related Expense?', 'Care enables you (and spouse, if MFJ) to work or actively look for work, and both spouses meet earned-income rules.'),
    arrow(),
    node('decision', 'Step 3 — Employer Dependent Care Benefits (W-2 Box 10)?', 'Did you use a Dependent Care FSA or receive employer childcare assistance?'),
    arrow(),
    branch(
      'Complete Form 2441 Part III First',
      'Calculate allowable pre-tax exclusion (up to $7,500 / $3,750 MFS). Any excess above eligible expenses or cap becomes taxable.',
      'Skip Part III Exclusion Reduction',
      'Apply full eligible expenses up to $3,000 (1 child) or $6,000 (2+ children) directly to Form 2441 Part II.',
      'Yes (Box 10 > $0)',
      'No Box 10'
    ),
    arrow(),
    node('action', 'Step 4 — Check Remaining Credit-Eligible Cap', 'Subtract the allowable Box 10 exclusion from $3,000 (1 child) or $6,000 (2+ children). Only the positive remainder can claim the 20%–50% credit on Form 2441.')
  ],
  'Confirm you have a qualifying person and work-related care expense. If your W-2 Box 10 shows employer dependent care benefits, complete Form 2441 Part III first to figure your allowable pre-tax exclusion (up to $7,500 or $3,750 MFS for 2026) and any taxable excess. Then subtract the excluded benefit from the $3,000 (1 child) or $6,000 (2+ children) credit cap. Only a positive remaining balance qualifies for the 20%–50% Form 2441 credit.'
)}

<h2>2026 Comparison: Dependent Care FSA vs. Form 2441 Credit</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Feature</th><th>Dependent Care FSA (Exclusion)</th><th>Child &amp; Dependent Care Credit (Form 2441)</th></tr></thead>
  <tbody>
    <tr><td><strong>Mechanism</strong></td><td>Pre-tax salary reduction (lowers federal, FICA &amp; usually state tax)</td><td>Dollar-for-dollar reduction of federal income tax owed</td></tr>
    <tr><td><strong>2026 Maximum</strong></td><td><strong>$7,500</strong> ($3,750 MFS) — regardless of 1 or 2+ children</td><td><strong>$3,000</strong> expenses (1 child) / <strong>$6,000</strong> (2+ children)</td></tr>
    <tr><td><strong>2026 Rate / Savings</strong></td><td>Your marginal federal rate + 7.65% FICA (+ state)</td><td><strong>20%–50%</strong> based on AGI (max $1,500 / $3,000 credit)</td></tr>
    <tr><td><strong>Refundable?</strong></td><td>N/A (reduces taxable paycheck upfront)</td><td>Generally nonrefundable for most filers</td></tr>
    <tr><td><strong>Use-It-or-Lose-It?</strong></td><td>Yes (check employer grace period / forfeiture rules)</td><td>No — based strictly on actual receipts</td></tr>
    <tr><td><strong>Form &amp; Box</strong></td><td>W-2 Box 10 + Form 2441 Part III</td><td>Form 2441 Part II (provider name, address &amp; TIN/EIN)</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.84rem;color:#4B5E61;"><strong>2026 Credit Rate Tiers (Verify final Form 2441 instructions):</strong> 50% at AGI ≤ $15,000 (single/other) or ≤ $30,000 (MFJ); phases down from 50% to 35%; sits at <strong>35%</strong> until $75,000 (single/other) or $150,000 (MFJ); then phases down from 35% to the permanent <strong>20% floor</strong> above $103,000 (single/other) or $206,000 (MFJ). Notice how middle-income families who previously sat at 20% may now qualify for <strong>35% or higher</strong> in 2026!</p>

<h2>3 Transparent Worked Examples (Tax Year 2026 Hypotheticals)</h2>
<h3>Example 1: One Child, No FSA (MFJ, $110,000 AGI)</h3>
<ul>
  <li><strong>Assumptions:</strong> Married Filing Jointly, 1 child under 13, $8,000 daycare paid, no employer FSA.</li>
  <li><strong>Form 2441 cap:</strong> $3,000 (1 child).</li>
  <li><strong>2026 credit rate check:</strong> AGI $110,000 sits in the 35% MFJ tier (verify exact Form 2441 table line upon filing).</li>
  <li><strong>Estimated credit:</strong> $3,000 × 35% = <strong>$1,050</strong> federal tax credit.</li>
</ul>
<h3>Example 2: Two Children, No FSA vs. Max FSA (MFJ, $220,000 AGI, 22%–24% Bracket)</h3>
<ul>
  <li><strong>Assumptions:</strong> MFJ, 2 qualifying children, $12,000 daycare paid, 22% federal marginal bracket + 7.65% FICA (~29.65% combined federal/FICA, ignoring state tax).</li>
  <li><strong>Tax Credit Only (no FSA):</strong> $6,000 cap × 20% floor = <strong>$1,200</strong>.</li>
  <li><strong>$7,500 Dependent Care FSA:</strong> $7,500 × 29.65% = <strong>~$2,224</strong> federal + FICA tax savings (even before state tax savings!).</li>
  <li><strong>Result:</strong> FSA wins by roughly <strong>$1,024+</strong> (and $7,500 already exceeds the $6,000 Form 2441 cap, leaving $0 remaining credit).</li>
</ul>
<h3>Example 3: Two Children, Partial FSA ($4,000 Box 10) + Credit Stack (MFJ, $140,000 AGI)</h3>
<ul>
  <li><strong>Assumptions:</strong> MFJ, 2 children, $9,500 qualifying care paid, employer W-2 Box 10 shows <strong>$4,000</strong> pre-tax FSA.</li>
  <li><strong>Step A (Exclusion — Part III):</strong> $4,000 is fully excluded from taxable income (saves ~$880+ federal income tax at 22% plus ~$306 FICA = <strong>~$1,186</strong>).</li>
  <li><strong>Step B (Remaining credit cap — Part II):</strong> $6,000 (2-child cap) − $4,000 (excluded Box 10) = <strong>$2,000 remaining eligible expenses</strong>.</li>
  <li><strong>Step C (Credit):</strong> $2,000 × 35% = <strong>$700</strong> credit (total combined federal + FICA tax benefit: <strong>~$1,886</strong>).</li>
</ul>

<h2>Filing Reminders: W-2 Box 10 &amp; Provider Details</h2>
<p>To claim either the exclusion or the credit, file <strong>Form 2441</strong> with your Form 1040, report your care provider’s legal name, street address, and TIN/EIN (SSN for an individual sitter), and reconcile W-2 Box 10 carefully — read our complete <a href="/article/w2-box-10-dependent-care-benefits-form-2441">W-2 Box 10 walkthrough</a> and check <a href="/article/qualifying-child-care-expenses-2026-tax-credit">which daycare and summer camp expenses qualify</a>.</p>

<h2>Frequently Asked Questions</h2>
<h3>Is the 2026 Dependent Care FSA really $7,500?</h3>
<p>Yes — starting with tax year 2026, federal law raises the maximum dependent care assistance exclusion to $7,500 ($3,750 MFS), though individual employers must update their plan documents to offer the higher election.</p>
<h3>Can married couples file separately and claim the credit?</h3>
<p>Generally no — married taxpayers must file jointly to claim the credit (limited exceptions apply when legally separated and living apart for the last 6 months of the year).</p>
<h3>Do both spouses need earned income?</h3>
<p>Yes (with exceptions for a spouse who is a full-time student or incapable of self-care). Eligible expenses are capped at the lower-earning spouse’s earned income.</p>
<h3>What if my child’s parents are divorced?</h3>
<p>Only the custodial parent can claim the Child and Dependent Care Credit — even if Form 8332 releases the Child Tax Credit! Read <a href="/article/which-parent-claims-child-after-divorce-form-8332">our divorce &amp; Form 8332 guide</a>.</p>

${nextSteps([
  { label: 'IRS Instructions for Form 2441', url: 'https://www.irs.gov/instructions/i2441', external: true },
  { label: 'IRS: Child and Dependent Care Credit Information', url: 'https://www.irs.gov/credits-deductions/individuals/child-and-dependent-care-credit-information', external: true },
  { label: 'IRS: Working Families Tax Cuts Overview', url: 'https://www.irs.gov/newsroom/working-families-tax-cuts', external: true },
  { label: 'Form 2441 Complete Guide (Updated for 2026)', url: '/article/form-2441-child-dependent-care-credit-guide-2026' },
  { label: 'Which Child Care Expenses Qualify in 2026?', url: '/article/qualifying-child-care-expenses-2026-tax-credit' },
  { label: 'W-2 Box 10 Reporting Walkthrough', url: '/article/w2-box-10-dependent-care-benefits-form-2441' }
])}
${editorialBox([
  { label: 'IRS Instructions for Form 2441', url: 'https://www.irs.gov/instructions/i2441' },
  { label: 'IRS: Child and Dependent Care Credit Information', url: 'https://www.irs.gov/credits-deductions/individuals/child-and-dependent-care-credit-information' },
  { label: 'IRS: Working Families Tax Cuts', url: 'https://www.irs.gov/newsroom/working-families-tax-cuts' }
])}`
  }
];

module.exports = { PILLARS };
