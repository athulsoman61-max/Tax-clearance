/**
 * data/phase2-cluster-b.js
 * Cluster B — Family & Dependent Tax Savings (New Articles 05–07)
 */

const { takeaways, flowDiagram, node, arrow, branch, nextSteps, editorialBox } = require('./phase2-helpers');

module.exports = [
  // 05 — Qualifying Child Care Expenses 2026
  {
    order: 5,
    action: 'create',
    slug: 'qualifying-child-care-expenses-2026-tax-credit',
    category_slug: 'tax-credits',
    primary_keyword: 'qualifying child care expenses 2026; summer day camp tax credit',
    title: 'Which Child Care Expenses Qualify for the 2026 Tax Credit?',
    seo_title: 'Qualifying Child Care Expenses (2026): Daycare, Camp & Nanny Rules',
    seo_description: 'See which expenses qualify for the 2026 Child and Dependent Care Credit (Form 2441): daycare, preschool, after-school care, day camp vs. overnight camp, and provider TIN rules.',
    excerpt: 'Daycare, preschool, before/after-school care, and summer day camp often qualify for the 2026 Form 2441 credit — overnight camp and kindergarten tuition do not.',
    featured_image: '/images/guides/p2-05-qualifying-childcare-2026.jpg',
    featured_image_alt: 'Minimalist illustration of qualifying childcare expenses with an emerald checkmark and non-qualifying overnight camp with an amber cross',
    reading_time: 6,
    is_featured: 0,
    content: `<p><strong>Work-related care for a qualifying child under age 13 (or a spouse/dependent incapable of self-care) generally qualifies for the 2026 Child and Dependent Care Tax Credit on Form 2441 — including daycare, preschool, before- and after-school programs, nannies, and summer day camp.</strong> Expenses that are primarily educational (kindergarten and higher), overnight camps, and payments to the child’s parent or your own dependent do <em>not</em> qualify.</p>

${takeaways([
  '<strong>Primary purpose test:</strong> The expense must ensure your child’s well-being and protection so <strong>you (and your spouse, if MFJ) can work or actively look for work</strong>.',
  '<strong>Day camp vs. overnight camp:</strong> Summer <strong>day camp</strong> typically qualifies even if themed around sports or computers; <strong>overnight camp never qualifies</strong>.',
  '<strong>2026 caps &amp; rate:</strong> Eligible expenses cap at <strong>$3,000</strong> (1 qualifying person) or <strong>$6,000</strong> (2+ qualifying persons), multiplied by the new <strong>20%–50%</strong> AGI-based rate (verified Form 2441 rules).',
  '<strong>Provider ID required:</strong> Keep your provider’s legal name, street address, and EIN or SSN — Form 2441 asks for it.'
])}

<h2>Decision Flowchart: Does This Child Care Expense Qualify?</h2>
${flowDiagram(
  '2026 Qualifying Child Care Expense Check',
  [
    node('decision', '1. Qualifying Person?', 'Child under age 13 when care was provided, OR spouse/dependent physically or mentally incapable of self-care who lived with you >6 months.'),
    arrow(),
    node('decision', '2. Work-Related Test?', 'Did the care allow you (and spouse, if MFJ) to work or look for work? Both spouses generally need earned income (exceptions: full-time student / disabled).'),
    arrow(),
    node('decision', '3. Eligible Provider & Care Type?', 'Is the provider NOT your spouse, the child’s parent, your dependent, or your own child under age 19?'),
    arrow(),
    branch(
      'Likely Qualifies (Form 2441)',
      'Licensed daycare, preschool, before/after-school care, summer day camp, nanny/babysitter wages (watch household-employee payroll rules!).',
      'Does NOT Qualify',
      'Overnight camp, kindergarten+ tuition, tutoring, private lessons, food/clothing billed separately, or care so you can volunteer/run errands.',
      'Passes all tests',
      'Fails a test'
    )
  ],
  'First verify you paid for a qualifying person (child under 13 or disabled dependent/spouse). Second confirm the care let you and your spouse work or actively seek work. Third ensure the provider is not your spouse, the child’s parent, your dependent, or your child under age 19. Daycare, preschool, before/after-school care, nannies, and summer day camp typically pass; overnight camp, kindergarten tuition, and tutoring do not.'
)}

<h2>Common Expenses: Qualifies vs. Does Not Qualify</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Expense Type</th><th>Qualifies for Form 2441?</th><th>Key Rule / Watch-Out</th></tr></thead>
  <tbody>
    <tr><td><strong>Daycare center / home daycare</strong></td><td><strong>Yes</strong></td><td>Must obtain provider legal name, address &amp; EIN/SSN.</td></tr>
    <tr><td><strong>Preschool / nursery school</strong></td><td><strong>Yes</strong></td><td>Below kindergarten counts as care even if it includes learning activities.</td></tr>
    <tr><td><strong>Kindergarten and higher tuition</strong></td><td><strong>No</strong></td><td>Education expense — only separate before/after-school care qualifies.</td></tr>
    <tr><td><strong>Summer day camp</strong></td><td><strong>Yes</strong></td><td>Qualifies even with specialty themes (soccer, STEM, music).</td></tr>
    <tr><td><strong>Summer overnight camp</strong></td><td><strong>No</strong></td><td>Explicitly excluded by IRS rules, regardless of work schedule.</td></tr>
    <tr><td><strong>In-home nanny / au pair / sitter</strong></td><td><strong>Yes</strong></td><td>Check <a href="https://www.irs.gov/publications/p926" target="_blank" rel="noopener">IRS Pub 926</a> if paying a household employee above the annual wage threshold (Schedule H).</td></tr>
    <tr><td><strong>Grandparent / relative</strong></td><td><strong>Sometimes</strong></td><td>Qualifies only if <em>not</em> your spouse, the child’s parent, your dependent, or your own child under age 19 (relative must report income).</td></tr>
    <tr><td><strong>Application / deposit / registration fees</strong></td><td><strong>Usually yes*</strong></td><td>Fees required to obtain care may qualify if care is actually provided (forfeited deposits do not).</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*See <a href="https://www.irs.gov/publications/p503" target="_blank" rel="noopener">IRS Publication 503</a> (Child and Dependent Care Expenses) for nuanced edge cases like split nursery/kindergarten invoices and short absences.</p>

<h2>Recordkeeping Checklist Before Filing</h2>
<ul>
  <li>Itemized annual statement or receipts showing <strong>dates of care, child’s name, and amount paid</strong> (separate from school tuition or field-trip fees).</li>
  <li>Provider’s <strong>Form W-10</strong> (or written confirmation) with exact legal name, address, and EIN/SSN — or document “due diligence” if a provider refuses after good-faith effort.</li>
  <li>Your <strong>W-2 Box 10</strong> amount so you don’t accidentally double-count Dependent Care FSA dollars. See our <a href="/article/w2-box-10-dependent-care-benefits-form-2441">W-2 Box 10 Form 2441 guide</a>.</li>
</ul>

<h2>Frequently Asked Questions</h2>
<h3>What if my child turns 13 during 2026?</h3>
<p>You can count qualifying care expenses paid <strong>only for the portion of the year before their 13th birthday</strong> (unless the child is physically or mentally incapable of self-care).</p>
<h3>Can I pay my teenage daughter to babysit and claim the credit?</h3>
<p>No — payments to your own child who is <strong>under age 19 at the end of 2026</strong> never qualify, even if they file their own return.</p>
<h3>What if my daycare also billed separate late-pickup fees or meals?</h3>
<p>Incidental meals/snacks included inside standard care normally qualify; separate optional items (such as field trips, uniforms, or separate tutoring) should be excluded from Form 2441.</p>
<h3>Does the same list of expenses qualify for a Dependent Care FSA?</h3>
<p>Generally yes — most employer Dependent Care FSAs mirror IRS Pub 503 eligible expenses, though individual plan documents can be stricter. Compare both in our <a href="/article/child-care-tax-credit-vs-fsa">2026 Dependent Care FSA vs. Tax Credit guide</a>.</p>

${nextSteps([
  { label: 'Dependent Care FSA vs. Tax Credit (2026 Pillar)', url: '/article/child-care-tax-credit-vs-fsa' },
  { label: 'Form 2441 Complete Guide (Updated for 2026)', url: '/article/form-2441-child-dependent-care-credit-guide-2026' },
  { label: 'W-2 Box 10 Dependent Care Benefits Walkthrough', url: '/article/w2-box-10-dependent-care-benefits-form-2441' },
  { label: 'IRS Publication 503 (Official)', url: 'https://www.irs.gov/publications/p503', external: true },
  { label: 'IRS Form W-10 (Provider Identification)', url: 'https://www.irs.gov/forms-pubs/about-form-w-10', external: true }
])}
${editorialBox([
  { label: 'IRS Publication 503: Child and Dependent Care Expenses', url: 'https://www.irs.gov/publications/p503' },
  { label: 'IRS Instructions for Form 2441', url: 'https://www.irs.gov/instructions/i2441' },
  { label: 'IRS Publication 926: Household Employer’s Tax Guide', url: 'https://www.irs.gov/publications/p926' }
])}`
  },

  // 06 — W-2 Box 10 Dependent Care Benefits & Form 2441
  {
    order: 6,
    action: 'create',
    slug: 'w2-box-10-dependent-care-benefits-form-2441',
    category_slug: 'tax-credits',
    primary_keyword: 'W-2 Box 10 dependent care benefits; Form 2441 Part III',
    title: 'W-2 Box 10 Dependent Care Benefits: How to Report Them on Form 2441',
    seo_title: 'W-2 Box 10 Explained: Form 2441 Part III & 2026 $7,500 Cap',
    seo_description: 'Have a dollar amount in W-2 Box 10? Learn why you MUST file Form 2441 Part III, how the new 2026 $7,500 ($3,750 MFS) exclusion cap works, and how to avoid double taxation.',
    excerpt: 'Any number in W-2 Box 10 triggers a mandatory Form 2441 Part III filing — even if you don’t claim the credit. Avoid accidentally paying tax twice on your FSA.',
    featured_image: '/images/guides/p2-06-w2-box-10-form-2441.jpg',
    featured_image_alt: 'Minimalist Form W-2 Box 10 card linked with a crisp emerald arrow to Form 2441 Part III',
    reading_time: 7,
    is_featured: 0,
    content: `<p><strong>If your Form W-2 shows an amount in Box 10 (Dependent Care Benefits), you MUST attach Form 2441 and complete Part III on your 2026 federal tax return — even if you are NOT claiming any extra tax credit.</strong> Skipping Form 2441 causes IRS tax software or automated matching notices to treat your pre-tax Dependent Care FSA contributions as taxable income, forcing you to pay tax on benefits meant to be tax-free.</p>

${takeaways([
  '<strong>Box 10 is NOT automatic exclusion:</strong> Form 2441 Part III proves you actually spent those dollars on qualifying care for a qualifying person.',
  '<strong>2026 exclusion cap:</strong> Up to <strong>$7,500</strong> ($3,750 if Married Filing Separately), limited further by actual qualifying expenses and the lower-earning spouse’s earned income.',
  '<strong>Carryover &amp; forfeitures count:</strong> Subtract forfeited amounts or properly allowed carryovers when calculating Part III — check your year-end FSA statement.',
  '<strong>Remaining credit cap:</strong> Part III’s excluded benefit reduces the $3,000 (1 child) or $6,000 (2+ children) Form 2441 Part II cap dollar-for-dollar.'
])}

<h2>Decision Flowchart: Handling W-2 Box 10 on Your 2026 Return</h2>
${flowDiagram(
  'W-2 Box 10 to Form 2441 Reporting Flow',
  [
    node('decision', 'Step 1 — Check W-2 Box 10', 'Is Box 10 greater than $0? (Includes your pre-tax DCFSA salary reductions + any employer matching/subsidy.)'),
    arrow(),
    node('action', 'Step 2 — Complete Form 2441 Part I & Part III', 'Enter care provider details (Part I) and Box 10 benefits (Part III), minus any forfeited dollars or valid carryover.'),
    arrow(),
    node('decision', 'Step 3 — Compare Against 2026 Limits', 'Take the SMALLEST of: (a) actual qualifying expenses paid, (b) $7,500 ($3,750 MFS), or (c) lower-earning spouse’s earned income.'),
    arrow(),
    branch(
      'Box 10 ≤ Limit → Fully Excluded!',
      'Zero taxable excess added to Form 1040. If excluded benefit is below $3,000 (1 child) or $6,000 (2+ children), check remaining Part II credit.',
      'Box 10 > Limit → Excess Is Taxable',
      'The difference is added to Form 1040 Line 1e (taxable dependent care benefits) so excess pre-tax dollars are taxed fairly.',
      'Within cap',
      'Over cap / unspent'
    )
  ],
  'When W-2 Box 10 is greater than $0, file Form 2441 Part I (provider TIN/address) and Part III. Subtract any forfeitures/carryovers and compare the net benefit to the smallest of actual qualifying care expenses, $7,500 ($3,750 MFS for 2026), or the lower-earning spouse’s earned income. Any amount within the limit is tax-free; any excess adds to Form 1040 Line 1e as taxable wages.'
)}

<h2>Step-by-Step Worked Example (Tax Year 2026)</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Scenario</th><th>Box 10 Reported</th><th>Actual Qualifying Care</th><th>Tax-Free Exclusion (Part III)</th><th>Taxable Excess (1040 Line 1e)</th></tr></thead>
  <tbody>
    <tr><td><strong>Normal full use (1 child)</strong></td><td>$5,000</td><td>$8,200</td><td><strong>$5,000</strong></td><td>$0</td></tr>
    <tr><td><strong>2026 max use (2 children)</strong></td><td>$7,500</td><td>$11,000</td><td><strong>$7,500</strong></td><td>$0</td></tr>
    <tr><td><strong>Left $900 unused (forfeited)</strong></td><td>$4,000</td><td>$3,100</td><td><strong>$3,100</strong></td><td>$0 (forfeiture line entered)*</td></tr>
    <tr><td><strong>Only spent $2,400, no forfeiture</strong></td><td>$4,000</td><td>$2,400</td><td><strong>$2,400</strong></td><td><strong>$1,600</strong> (if no valid grace-period spend)</td></tr>
    <tr><td><strong>MFS above half-cap</strong></td><td>$5,000</td><td>$6,000</td><td><strong>$3,750</strong></td><td><strong>$1,250</strong></td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*Verify exact Form 2441 Part III line numbers on the official 2026 Form 2441 before filing; employer grace-period carryovers spent in early 2027 affect how Box 10 is reconciled.</p>

<h2>3 Mistakes That Trigger IRS Letters on Box 10</h2>
<ol>
  <li><strong>Forgetting to list the provider in Part I:</strong> Leaving provider name, address, or EIN/SSN blank can cause your tax software to hold or reject e-filing.</li>
  <li><strong>Double-counting Box 10 expenses in Part II:</strong> Only out-of-pocket expenses <em>above</em> your Box 10 exclusion — and still within the $3,000 / $6,000 cap — qualify for the credit.</li>
  <li><strong>Not checking spouse earned income:</strong> If one spouse earned $0 in 2026 (and wasn’t a full-time student or incapable of self-care), the exclusion limit drops to $0 and the entire Box 10 amount can become taxable!</li>
</ol>

<h2>Frequently Asked Questions</h2>
<h3>Why is my Box 10 already excluded from Box 1 wages?</h3>
<p>Payroll excludes pre-tax Dependent Care FSA contributions from Box 1 (federal income), Box 3 (Social Security), and Box 5 (Medicare) throughout the year — Form 2441 verifies you remained eligible for that exclusion.</p>
<h3>I got a refund/reimbursement of $0 excess — do I still file Form 2441?</h3>
<p>Yes. Anytime Box 10 has a dollar figure, Form 2441 must accompany Form 1040 (or Form 1040-SR).</p>
<h3>Can I claim the credit on remaining costs after maxing a $7,500 FSA?</h3>
<p>Usually no — because the $7,500 FSA exclusion already exceeds both the $3,000 (1 child) and $6,000 (2+ children) Form 2441 credit caps, the remaining credit-eligible balance drops to $0. See examples in our <a href="/article/child-care-tax-credit-vs-fsa">2026 Dependent Care FSA vs. Tax Credit guide</a>.</p>
<h3>What if my employer reported a daycare subsidy (not my own paycheck deduction) in Box 10?</h3>
<p>Employer-paid dependent care subsidies are treated identically on Form 2441 Part III and count toward the same $7,500 / $3,750 annual cap.</p>

${nextSteps([
  { label: 'Dependent Care FSA vs. Tax Credit (2026 Pillar)', url: '/article/child-care-tax-credit-vs-fsa' },
  { label: 'Form 2441 Complete Guide (Updated for 2026)', url: '/article/form-2441-child-dependent-care-credit-guide-2026' },
  { label: 'Which Child Care Expenses Qualify in 2026?', url: '/article/qualifying-child-care-expenses-2026-tax-credit' },
  { label: 'IRS Instructions for Form 2441', url: 'https://www.irs.gov/instructions/i2441', external: true }
])}
${editorialBox([
  { label: 'IRS Instructions for Form 2441', url: 'https://www.irs.gov/instructions/i2441' },
  { label: 'IRS Form W-2 Box 10 Explanation (Pub 15-B)', url: 'https://www.irs.gov/publications/p15b' },
  { label: 'IRS Publication 503: Child and Dependent Care Expenses', url: 'https://www.irs.gov/publications/p503' }
])}`
  },

  // 07 — Divorced Parents & Form 8332
  {
    order: 7,
    action: 'create',
    slug: 'which-parent-claims-child-after-divorce-form-8332',
    category_slug: 'tax-credits',
    primary_keyword: 'which parent claims child on taxes after divorce; Form 8332 rules',
    title: 'Which Parent Claims a Child on Taxes After Divorce? (Form 8332 Rules)',
    seo_title: 'Which Parent Claims a Child After Divorce? Form 8332 Split Rules',
    seo_description: 'Learn IRS custodial vs. noncustodial parent rules, the “most nights” tie-breaker, exactly what Form 8332 transfers (Child Tax Credit) vs. keeps (Head of Household, EITC, childcare credit).',
    excerpt: 'Form 8332 only transfers the Child Tax Credit — it NEVER transfers Head of Household, EITC, or the Child and Dependent Care Credit. See the exact IRS split rules.',
    featured_image: '/images/guides/p2-07-divorce-form-8332.jpg',
    featured_image_alt: 'Minimalist split tax benefit illustration showing Form 8332 separating Child Tax Credit from Head of Household and EITC',
    reading_time: 7,
    is_featured: 0,
    content: `<p><strong>Under federal IRS rules, the custodial parent — the parent the child slept with for the greater number of nights during the tax year — automatically gets the right to claim the child.</strong> A custodial parent can sign <strong>IRS Form 8332</strong> to release <em>only</em> the Child Tax Credit / Additional Child Tax Credit / Credit for Other Dependents to the noncustodial parent. <strong>Head of Household, EITC, and the Child and Dependent Care Credit ALWAYS stay with the custodial parent.</strong></p>

${takeaways([
  '<strong>Nights rule controls:</strong> The IRS counts where the child <strong>slept</strong> most nights in 2026 (not the divorce decree alone, and not who paid more child support).',
  '<strong>50/50 split tie-breaker:</strong> If nights are literally equal, the parent with the <strong>higher Adjusted Gross Income (AGI)</strong> is treated as the custodial parent under IRS tie-breaker rules.',
  '<strong>Form 8332 splits credits:</strong> Noncustodial parent gets <strong>Child Tax Credit ($2,200 max in 2026) / ODC</strong>; custodial parent keeps <strong>Head of Household, EITC, and Form 2441 Child Care Credit</strong>.',
  '<strong>Post-2008 divorce decrees:</strong> For divorces finalized after 2008, the IRS generally does <em>not</em> accept a decree page instead of Form 8332 (or substantially similar written statement).'
])}

<h2>Decision Flowchart: Who Claims Which Benefit?</h2>
${flowDiagram(
  'Divorced / Separated Parents Tax Benefit Split (Form 8332)',
  [
    node('decision', 'Step 1 — Count Nights Slept in 2026', 'Which parent did the child live with for MORE than half the year (>182.5 nights in a 365-day year)?'),
    arrow(),
    branch(
      'Clearly One Parent (Custodial)',
      'That parent automatically holds all qualifying-child tax benefits unless they sign Form 8332.',
      'Exact 50/50 Tie? Use AGI Tie-Breaker',
      'Parent with the higher AGI wins qualifying-child status under IRS tie-breaker rules (consult Pub 501 for rare exceptions).',
      'One parent > nights',
      'Exact 50/50 nights'
    ),
    arrow(),
    node('decision', 'Step 2 — Did Custodial Parent Sign Form 8332?', 'Signed release attached to the noncustodial parent’s tax return?'),
    arrow(),
    branch(
      'Credits SPLIT Between Both Parents',
      'Noncustodial gets Child Tax Credit / ACTC / ODC. Custodial KEEPS Head of Household, EITC, and Child & Dependent Care Credit (Form 2441)!',
      'Custodial Keeps ALL Benefits',
      'Noncustodial parent cannot claim CTC, HoH, EITC, or Form 2441 using that child (even if a divorce decree mentions alternating years — enforce via family court, not IRS e-file).',
      'Yes — Form 8332 signed',
      'No Form 8332'
    )
  ],
  'Start by counting where the child slept the most nights in 2026. If tied exactly 50/50, the higher-AGI parent is the custodial parent under IRS tie-breaker rules. Without a signed Form 8332, the custodial parent keeps every tax benefit. With a signed Form 8332, the noncustodial parent claims only the Child Tax Credit/ACTC/Credit for Other Dependents, while the custodial parent still keeps Head of Household, EITC, and the Child and Dependent Care Credit.'
)}

<h2>Exact Split Table: What Form 8332 Transfers vs. Keeps</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Federal Tax Benefit</th><th>With Signed Form 8332 — Custodial Parent</th><th>With Signed Form 8332 — Noncustodial Parent</th></tr></thead>
  <tbody>
    <tr><td><strong>Child Tax Credit (up to $2,200 in 2026) / ACTC</strong></td><td>Released</td><td><strong>Claims (attach Form 8332)</strong></td></tr>
    <tr><td><strong>Credit for Other Dependents ($500)</strong></td><td>Released</td><td><strong>Claims (attach Form 8332)</strong></td></tr>
    <tr><td><strong>Head of Household filing status</strong></td><td><strong>KEEPS</strong> (if pays &gt;½ home costs)</td><td>Cannot claim using this child</td></tr>
    <tr><td><strong>Earned Income Tax Credit (EITC)</strong></td><td><strong>KEEPS</strong> (if otherwise eligible)</td><td>Cannot claim using this child</td></tr>
    <tr><td><strong>Child &amp; Dependent Care Credit (Form 2441)</strong></td><td><strong>KEEPS</strong> (for work-related care)</td><td>Cannot claim using this child</td></tr>
    <tr><td><strong>Child’s medical expenses paid</strong></td><td>May deduct if paid</td><td>May deduct if paid (special rule!)</td></tr>
  </tbody>
</table>
</div>

<h2>Why Divorce Decrees Alone Cause E-File Rejections</h2>
<p>If your state court decree says “Parent B claims the child in even years,” the <strong>IRS still enforces federal residency rules first</strong>. If Parent A refuses to sign Form 8332, Parent B cannot override IRS rules just by uploading the decree — Parent B’s remedy is asking the family court to enforce the decree, not claiming the child without Form 8332 (which triggers duplicate-SSN rejections and IRS letters).</p>

<h2>Frequently Asked Questions</h2>
<h3>Can a parent revoke Form 8332 later?</h3>
<p>Yes — Part III of Form 8332 revokes a prior release for <em>future</em> tax years (must deliver written notice to the noncustodial parent and attach a copy to your return).</p>
<h3>Can a noncustodial parent claim Dependent Care FSA or Form 2441?</h3>
<p>No — only the custodial parent qualifies for the Child and Dependent Care Credit or Dependent Care FSA exclusion for that child.</p>
<h3>What if we have two children and want to split them?</h3>
<p>Parents commonly each take one child — <em>only if each child actually slept more nights with the claiming parent</em> (or with signed Form 8332 for the Child Tax Credit portion). See our <a href="/article/qualifying-child-vs-qualifying-relative-irs-dependency-rules-2026">Qualifying Child vs. Qualifying Relative guide</a> for full dependency tests.</p>
<h3>Does the noncustodial parent have to attach Form 8332 every year?</h3>
<p>Yes — attach a copy of the signed Form 8332 (or PDF attachment when e-filing, or Form 8453 transmittal if software requires) for every year claimed.</p>

${nextSteps([
  { label: 'Qualifying Child vs. Qualifying Relative Rules (2026)', url: '/article/qualifying-child-vs-qualifying-relative-irs-dependency-rules-2026' },
  { label: 'Child Tax Credit in 2026 ($2,200 Rules)', url: '/article/child-tax-credit-rules-2024' },
  { label: 'Dependent Care FSA vs. Tax Credit (2026 Pillar)', url: '/article/child-care-tax-credit-vs-fsa' },
  { label: 'IRS Form 8332 (Official Release/Revocation)', url: 'https://www.irs.gov/forms-pubs/about-form-8332', external: true },
  { label: 'IRS Publication 504 (Divorced or Separated Individuals)', url: 'https://www.irs.gov/publications/p504', external: true }
])}
${editorialBox([
  { label: 'IRS: About Form 8332', url: 'https://www.irs.gov/forms-pubs/about-form-8332' },
  { label: 'IRS Publication 504: Divorced or Separated Individuals', url: 'https://www.irs.gov/publications/p504' },
  { label: 'IRS Publication 501: Dependents & Standard Deduction', url: 'https://www.irs.gov/publications/p501' }
])}`
  }
];
