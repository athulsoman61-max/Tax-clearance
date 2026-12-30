/**
 * data/phase2-cluster-c.js
 * Cluster C — Existing Organic Landing Clusters (New Articles 08–10)
 */

const { takeaways, flowDiagram, node, arrow, branch, nextSteps, editorialBox } = require('./phase2-helpers');

module.exports = [
  // 08 — Receiving Money / Gift From Parents
  {
    order: 8,
    action: 'create',
    slug: 'report-gift-from-parents-on-tax-return',
    category_slug: 'tax-planning',
    primary_keyword: 'do I have to report a gift from my parents on my taxes',
    title: 'Do I Have to Report a Gift From My Parents on My Tax Return?',
    seo_title: 'Gift From Parents on Taxes (2026): Do Recipients Report It?',
    seo_description: 'Received cash or money from parents in 2026? Learn why recipients rarely owe federal income tax, when Form 709 applies to donors ($19k), and the $100k foreign-gift Form 3520 trap.',
    excerpt: 'Cash gifts from U.S. parents are generally NOT taxable income to you — no matter the amount. The main exception that traps recipients is large foreign gifts (Form 3520).',
    featured_image: '/images/guides/p2-08-gift-from-parents.jpg',
    featured_image_alt: 'Minimalist gift-box transfer icon showing recipient owes no income tax with a separate Form 3520 alert note for foreign gifts',
    reading_time: 6,
    is_featured: 0,
    content: `<p><strong>No — if your parents are U.S. citizens or U.S. residents, receiving a cash gift from them is generally NOT taxable income and does NOT get reported on your federal Form 1040, regardless of size.</strong> Gift tax reporting (<strong>Form 709</strong>) is the <em>giver’s</em> responsibility when gifts exceed the annual exclusion (<strong>$19,000 per recipient in 2026</strong>). The biggest trap for recipients is a <strong>foreign gift exceeding $100,000</strong>, which must be reported on <strong>IRS Form 3520</strong>.</p>

${takeaways([
  '<strong>Recipient = $0 federal income tax:</strong> Money received as a true gift (no services/work performed in return) is excluded from your taxable income.',
  '<strong>Donor’s Form 709 ($19,000 in 2026):</strong> Only the giver files Form 709 when exceeding $19,000 per recipient — and filing Form 709 rarely means gift tax is actually owed (lifetime exemption absorbs it for most families).',
  '<strong>Foreign gift trap ($100,000+):</strong> Gifts from a nonresident alien individual or foreign estate exceeding <strong>$100,000 total in a year</strong> require <strong>Form 3520 Part IV</strong> — penalties for skipping it are severe (5%/month, up to 25%).',
  '<strong>Future earnings still count:</strong> Interest, dividends, or capital gains earned <em>after</em> you invest gifted money ARE taxable.'
])}

<h2>Decision Flowchart: Do You Need to Report a Family Gift?</h2>
${flowDiagram(
  '2026 Recipient Gift Reporting Decision Flowchart',
  [
    node('decision', '1. Is It Truly a Gift (No Work / Loan Terms)?', 'No expectation of repayment, services performed, or business compensation.'),
    arrow(),
    branch(
      'Move to Donor Location Check',
      'True gifts are excluded from federal income tax for the recipient.',
      'May Be Taxable Income or Loan',
      'Payments for work = taxable income; loans require written terms & Applicable Federal Rate (AFR) interest considerations.',
      'True gift',
      'Pay / Loan'
    ),
    arrow(),
    node('decision', '2. Foreign Individual / Estate Gift > $100,000?', 'Add ALL gifts from related foreign individuals/estates in calendar year 2026 (different ~\$20,573 threshold applies to foreign corporations/partnerships).'),
    arrow(),
    branch(
      'Recipient MUST File Form 3520!',
      'Informational only — still $0 income tax on the gift itself, but missing Form 3520 triggers steep 5%/mo penalties (up to 25%).',
      'Recipient Files NOTHING on Form 1040',
      'Donor handles Form 709 if total gifts to you exceeded $19,000 in 2026 ($38,000 if gift-splitting with spouse). Keep a short gift letter if buying a home!',
      'Yes (Foreign >$100k)',
      'No (U.S. donor or ≤$100k)'
    )
  ],
  'First verify the transfer is a true gift, not payment for work or a loan. True gifts are never federal taxable income to the recipient. Next check whether the donor is a foreign individual/estate giving more than $100,000 combined in 2026: if yes, the U.S. recipient must file informational Form 3520 (no income tax, but steep penalties if omitted). For U.S. parent gifts of any size, the recipient reports nothing on Form 1040; the giver files Form 709 if over $19,000 per recipient.'
)}

<h2>Key Thresholds &amp; Who Files What (2026)</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Transfer Scenario</th><th>Recipient Reports?</th><th>Donor Reports?</th><th>Income Tax Owed?</th></tr></thead>
  <tbody>
    <tr><td><strong>$15,000 cash from U.S. mom</strong></td><td>No</td><td>No (under $19,000)</td><td>$0</td></tr>
    <tr><td><strong>$50,000 house down-payment gift from U.S. parents</strong></td><td>No (keep lender gift letter!)</td><td><strong>Form 709</strong> (donor only)*</td><td>$0 income tax**</td></tr>
    <tr><td><strong>$125,000 wire from parent living abroad (NRA)</strong></td><td><strong>Form 3520 Part IV</strong></td><td>U.S. Form 709 generally N/A</td><td>$0 income tax (penalty if Form 3520 skipped!)</td></tr>
    <tr><td><strong>Gifted stocks later sold for a gain</strong></td><td>Yes — on Schedule D when sold</td><td>Donor basis transfers (carryover!)</td><td>Capital gains tax on sale</td></tr>
    <tr><td><strong>Cash deposited into interest-bearing savings</strong></td><td>Yes — interest only (1099-INT)</td><td>Only if gift &gt; $19,000</td><td>Tax on interest earned</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*If married parents give jointly ($25,000 each from two parents to one child = $50,000 total; or $19,000 × 2 = $38,000 gift-splitting), verify Form 709 rules with our <a href="/article/can-you-give-money-to-child-without-gift-tax-return-2026">parent-to-child gift tax guide</a>. **Donor normally applies excess above $19,000 toward lifetime estate/gift exemption — no actual gift tax owed for most households.</p>

<h2>Practical Tips: Gift Letters &amp; Bank Questions</h2>
<ul>
  <li><strong>Mortgage underwriters care even when the IRS doesn’t:</strong> Banks routinely ask for a signed <strong>gift letter</strong> stating the money does not need to be repaid and showing the transfer trail.</li>
  <li><strong>Never split wires to “dodge $10,000”:</strong> Banks file routine Currency Transaction Reports (CTRs) only for cash transactions over $10,000 — intentionally breaking up deposits (“structuring”) is illegal. Electronic wires of legitimate gifts are completely normal and legal!</li>
  <li><strong>Gifted stock or crypto:</strong> Ask the giver for their <strong>original purchase date and cost basis</strong> right away — you usually inherit their basis when you later sell.</li>
</ul>

<h2>Frequently Asked Questions</h2>
<h3>Do I owe taxes if my parents gift me $100,000 for a house in the U.S.?</h3>
<p>No — recipients owe $0 federal income tax on cash gifts from U.S. parents. Your parents (the donors) handle Form 709 reporting for amounts exceeding $19,000 per recipient ($38,000 for a married couple splitting gifts).</p>
<h3>Is a gift from grandparents treated the same way?</h3>
<p>Yes — same $0 income-tax rule for the recipient, same $19,000 per-donor-per-recipient 2026 Form 709 threshold, and same Form 3520 rule for large foreign gifts.</p>
<h3>What if my parents paid my college tuition or hospital bill directly?</h3>
<p>Payments made <em>directly</em> to a qualifying educational institution for tuition or directly to a medical provider don’t even count against the $19,000 annual gift exclusion!</p>
<h3>When is Form 3520 due for a foreign gift?</h3>
<p>Generally the same due date as your individual Form 1040 (April 15, 2027 for 2026 gifts, or October 15, 2027 if properly extended). Verify exact instructions on <a href="https://www.irs.gov/instructions/i3520" target="_blank" rel="noopener">IRS Form 3520</a>.</p>

${nextSteps([
  { label: 'Giving Money to Your Child Without Gift Tax (Donor Guide)', url: '/article/can-you-give-money-to-child-without-gift-tax-return-2026' },
  { label: 'IRS: Frequently Asked Questions on Gift Taxes', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/frequently-asked-questions-on-gift-taxes', external: true },
  { label: 'IRS Form 3520 Instructions (Foreign Gifts)', url: 'https://www.irs.gov/instructions/i3520', external: true },
  { label: 'IRS Form 709 Instructions (Donor Return)', url: 'https://www.irs.gov/instructions/i709', external: true }
])}
${editorialBox([
  { label: 'IRS: Frequently Asked Questions on Gift Taxes', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/frequently-asked-questions-on-gift-taxes' },
  { label: 'IRS Instructions for Form 709', url: 'https://www.irs.gov/instructions/i709' },
  { label: 'IRS Instructions for Form 3520', url: 'https://www.irs.gov/instructions/i3520' }
])}`
  },

  // 09 — 1099-B Missing Cost Basis
  {
    order: 9,
    action: 'create',
    slug: '1099-b-missing-cost-basis-stock-sales-2027',
    category_slug: 'tax-planning',
    primary_keyword: '1099-B missing cost basis; Form 8949 cost basis adjustment',
    title: '1099-B Missing Cost Basis: How to Avoid Overpaying Capital Gains Tax',
    seo_title: '1099-B Missing Cost Basis (2027): Form 8949 Code B Fix & Example',
    seo_description: 'Brokerage left Box 1e blank or $0 on your 1099-B? Missing basis does NOT automatically make proceeds taxable — learn how to report adjusted basis on Form 8949.',
    excerpt: 'A missing or $0 cost basis on Form 1099-B does NOT automatically mean your entire proceeds are taxable gain. Establish your verified basis and report any Form 8949 adjustment.',
    featured_image: '/images/guides/p2-09-1099-b-missing-basis.jpg',
    featured_image_alt: 'Minimalist cost basis bar contrasting full sale proceeds against original purchase cost with emerald gain highlight',
    reading_time: 7,
    is_featured: 0,
    content: `<p><strong>A missing or $0 cost basis on Form 1099-B does <em>not</em> automatically mean your entire sale proceeds are taxable gain.</strong> What is taxable is your actual realized gain (sale proceeds minus verified adjusted cost basis). However, leaving Box 1e blank or entering $0 on your tax return can cause software or automated IRS matching to treat the full proceeds as gain — so you should establish your true adjusted basis from reliable records and report it (plus any required adjustment code) according to the applicable-year <a href="https://www.irs.gov/instructions/i8949" target="_blank" rel="noopener">IRS Instructions for Form 8949</a>.</p>

${takeaways([
  '<strong>Common culprits:</strong> Pre-2011 (“noncovered”) shares, transferred brokerage accounts, <strong>RSUs (restricted stock units)</strong>, <strong>ESPPs</strong>, inherited/gifted shares, and some crypto transactions.',
  '<strong>Why RSU sellers get double-taxed:</strong> RSUs already show up in W-2 Box 1 wages on vesting day — brokers frequently report $0 or unadjusted basis on 1099-B, so you must enter the correct adjusted basis on Form 8949!',
  '<strong>Match the right Form 8949 box:</strong> Basis reported to IRS → Box A (short-term) / D (long-term). Basis <em>not</em> reported to IRS → Box B (short-term) / E (long-term).',
  '<strong>Never guess basis:</strong> Use brokerage trade confirmations, dividend reinvestment statements, W-2 supplemental RSU sheets, or historical records. Unverified guesses risk IRS CP2000 letters.'
])}

<h2>Decision Flowchart: Fixing a Missing or $0 Cost Basis</h2>
${flowDiagram(
  'Form 1099-B Missing or Incorrect Cost Basis Flowchart',
  [
    node('decision', '1. Check Form 1099-B Box 1e & Box 12', 'Is Box 1e blank, $0, or clearly lower than what you actually paid / included in W-2 wages?'),
    arrow(),
    node('action', '2. Gather Proof of Real Cost Basis', 'Pull original trade confirmation, RSU/ESPP supplemental broker statement, DRIP reinvestments, or inheritance date-of-death valuation.'),
    arrow(),
    node('decision', '3. Was Basis Reported to the IRS?', 'Look at the box header on your 1099-B (“Basis reported to IRS” vs. “Basis NOT reported to IRS”).'),
    arrow(),
    branch(
      'Form 8949 Box B (ST) or Box E (LT)',
      'Basis NOT reported to IRS (noncovered): report exact 1099-B proceeds, enter your verified real cost basis directly in column (e).',
      'Form 8949 Box A (ST) or Box D (LT) + Code B',
      'Basis reported to IRS incorrectly (e.g., RSU $0): enter 1099-B Box 1e in column (e), put Code “B” in column (f), and enter the negative adjustment in column (g).',
      'NOT reported to IRS',
      'Reported incorrectly'
    )
  ],
  'Check whether Form 1099-B Box 1e is blank, $0, or missing W-2 RSU/ESPP income. Gather documentary proof (trade confirmations, RSU supplemental statements, estate valuation). If basis was NOT reported to the IRS, use Form 8949 Box B (short-term) or E (long-term) and fill in real basis in column (e). If incorrect basis WAS reported to the IRS, use Box A/D, enter the 1099-B figure in column (e), place Code B in column (f), and enter the negative basis correction in column (g).'
)}

<h2>Worked Example: Avoiding $2,250 in Overpaid Tax on RSU Sale</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Item</th><th>Using Wrong $0 Basis</th><th>Fixed Correctly (Form 8949 Code B)</th></tr></thead>
  <tbody>
    <tr><td><strong>1099-B Proceeds (Box 1d)</strong></td><td>$15,000</td><td>$15,000</td></tr>
    <tr><td><strong>1099-B Basis (Box 1e)</strong></td><td>$0 (blank/unadjusted)</td><td>$0 entered in col. (e)</td></tr>
    <tr><td><strong>Real Basis (taxed on W-2 at vest)</strong></td><td>Ignored!</td><td><strong>−$13,500</strong> adjustment (Code B, col. g)</td></tr>
    <tr><td><strong>Taxable Long-Term Capital Gain</strong></td><td><strong>$15,000</strong></td><td><strong>$1,500</strong></td></tr>
    <tr><td><strong>Tax at illustrative 15% LTCG rate*</strong></td><td>$2,250</td><td><strong>$225</strong> (saves <strong>$2,025</strong>!)</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*Illustrative 15% long-term rate — check your exact bracket in our <a href="/article/2026-capital-gains-tax-rates">2026 capital gains tax rates guide</a>. State income taxes and NIIT (3.8%) may also apply.</p>

<h2>Special Basis Cases Worth Double-Checking</h2>
<ul>
  <li><strong>Inherited shares:</strong> Generally receive a <strong>“step-up” in basis</strong> to fair market value on the decedent’s date of death (and typically count as long-term automatically).</li>
  <li><strong>Gifted shares:</strong> Usually carry over the giver’s original cost basis and holding period for gains (separate fair-market-value rule applies for losses).</li>
  <li><strong>Dividend reinvestment (DRIP):</strong> Each reinvested dividend bought a tiny new lot that <em>adds</em> to your total basis — don’t forget those lots on pre-2011 funds!</li>
  <li><strong>Form 1099-DA (digital assets):</strong> Broker crypto reporting phases in under evolving IRS rules — keep wallet purchase history organized separately if your platform omits basis.</li>
</ul>

<h2>Frequently Asked Questions</h2>
<h3>Why doesn’t my brokerage just put my RSU vesting value in Box 1e?</h3>
<p>Brokerages are prohibited under IRS reporting rules from adjusting Box 1e for certain compensatory stock income (like RSUs/ESPPs) unless handled separately — so they provide a <strong>supplemental tax information statement</strong> in your portal with the exact adjusted basis.</p>
<h3>Will entering Code B trigger an audit?</h3>
<p>No — Code B is literally the official IRS instruction designed to reconcile mismatched basis cleanly so automated CP2000 matching understands why your gain is lower.</p>
<h3>What if I literally lost old trade records from 15 years ago?</h3>
<p>Contact the broker’s historical archives, corporate investor relations (for mergers/splits), or transfer agents first. If records are truly unavailable after diligent effort, document your research — avoid guessing arbitrarily without evidence.</p>
<h3>Where do I enter the final totals?</h3>
<p>Form 8949 flows directly onto <strong>Schedule D</strong> (Form 1040). Verify rules in <a href="https://www.irs.gov/instructions/i8949" target="_blank" rel="noopener">IRS Instructions for Form 8949</a>.</p>

${nextSteps([
  { label: '2026 Capital Gains Tax Rates & Brackets Guide', url: '/article/2026-capital-gains-tax-rates' },
  { label: 'Capital Gains Tax Calculator', url: '/tools#gains' },
  { label: 'IRS Instructions for Form 8949', url: 'https://www.irs.gov/instructions/i8949', external: true },
  { label: 'IRS Publication 550 (Investment Income & Expenses)', url: 'https://www.irs.gov/publications/p550', external: true }
])}
${editorialBox([
  { label: 'IRS Instructions for Form 8949', url: 'https://www.irs.gov/instructions/i8949' },
  { label: 'IRS Publication 550: Investment Income and Expenses', url: 'https://www.irs.gov/publications/p550' },
  { label: 'IRS Form 1099-B Instructions', url: 'https://www.irs.gov/instructions/i1099b' }
])}`
  },

  // 10 — Rental Property Improvements & Depreciation
  {
    order: 10,
    action: 'create',
    slug: 'rental-property-improvements-depreciation-vs-deduct',
    category_slug: 'tax-planning',
    primary_keyword: 'rental property improvements depreciation; depreciate vs deduct rental expense',
    title: 'Rental Property Improvements: What Must Be Depreciated vs Deducted Now?',
    seo_title: 'Rental Property Improvements: Depreciation (27.5 Yr) vs. Deduct Now',
    seo_description: 'Landlord guide to Schedule E expenses: repairs vs. capital improvements (27.5 yr residential) and when the $2,500 de minimis safe harbor actually qualifies under IRS Pub 527.',
    excerpt: 'Not every item under $2,500 is automatically deductible in Year 1. Learn when repairs, the elected de minimis safe harbor, or 5/15/27.5-year MACRS depreciation apply.',
    featured_image: '/images/guides/p2-10-rental-improvements-depreciation.jpg',
    featured_image_alt: 'Minimalist house roof line over a stepped 27.5-year horizontal depreciation timeline illustration',
    reading_time: 7,
    is_featured: 0,
    content: `<p><strong>Under IRS Publication 527 and the tangible property regulations, landlords deduct ordinary <em>repairs</em> immediately on Schedule E — while capital <em>improvements</em> (betterments, restorations, or adaptations) must generally be capitalized and depreciated over their applicable recovery period (27.5 years for U.S. residential rental structures, or shorter schedules like 5 or 15 years for certain appliances, carpeting, or land improvements).</strong> Importantly, <strong>not every item costing under $2,500 is automatically deductible in Year 1:</strong> using the <strong>de minimis safe harbor</strong> ($2,500 per item/invoice without an applicable financial statement, or $5,000 with one) requires qualifying tangible property costs, consistent accounting procedures in place at the start of the year, itemized invoices, and a timely annual election statement attached to your return.</p>

${takeaways([
  '<strong>BAR Test = Capitalize &amp; Depreciate:</strong> Anything that is a <strong>B</strong>etterment, <strong>A</strong>daptation, or <strong>R</strong>estoration normally gets depreciated rather than deducted in Year 1.',
  '<strong>27.5-year MACRS schedule:</strong> Structural improvements to U.S. residential rentals (new roof, HVAC system, room addition) depreciate over <strong>27.5 years</strong> (mid-month convention); appliances/carpeting often use <strong>5 years</strong> and fences/driveways <strong>15 years</strong>.',
  '<strong>De minimis safe harbor is conditional (NOT automatic):</strong> Items ≤$2,500 per invoice/item ($5,000 with AFS) qualify <em>only</em> with eligible tangible property costs, consistent accounting procedures, separate itemized invoices, and a timely annual election statement.',
  '<strong>Separate from repairs:</strong> Already deciding whether a project is a repair or improvement? Read our companion <a href="/article/repairs-vs-improvements-rental-property-tax-difference-2026">repairs vs. improvements guide</a> first!'
])}

<h2>Decision Flowchart: Deduct Now vs. Depreciate (Schedule E)</h2>
${flowDiagram(
  'Landlord Rental Expense: Deduct Now vs. Depreciate Flowchart',
  [
    node('decision', '1. Routine Maintenance / Repair Only?', 'Keeps the property in ordinary working condition (fixing a leak, patching drywall, repainting a room)?'),
    arrow(),
    branch(
      'Deduct Immediately (Schedule E)',
      'Claim full cost in the year paid under Repairs on Schedule E (keep invoice describing repair work!).',
      'Check De Minimis Safe Harbor Conditions',
      'Qualifying item/invoice ≤$2,500 ($5,000 with AFS) AND consistent accounting procedures + separate invoice + timely annual election? If ALL met, expense in Year 1; otherwise continue to Step 2.',
      'Yes — repair',
      'No — replacement/upgrade'
    ),
    arrow(),
    node('decision', '2. Structural Property or Personal Property?', 'Is it permanently attached to the building (roof, addition, furnace) or movable/appliance/land-improvement class?'),
    arrow(),
    branch(
      'Residential Building: 27.5 Years',
      'Report on Form 4562 (MACRS, straight-line, mid-month convention). Track separately from land value.',
      '5-Year / 15-Year MACRS Assets',
      'Appliances & carpeting (5-yr) or fences/driveways/landscaping (15-yr) depreciate faster (may qualify for special bonus depreciation rules if applicable).',
      'Building / Structural',
      'Appliances / Land imp.'
    )
  ],
  'First check whether the cost is a routine repair that keeps the property working — if yes, deduct immediately on Schedule E. If it is a replacement or upgrade, check ALL conditions of the de minimis safe harbor: qualifying tangible property cost ≤$2,500 per item/invoice ($5,000 with an applicable financial statement), consistent accounting procedures at the start of the year, itemized invoice, and timely annual election statement. If not eligible or not elected, capitalize and depreciate it on Form 4562: 27.5 years for residential structural improvements, or shorter 5-year/15-year schedules for appliances, carpeting, and land improvements.'
)}

<h2>Common Projects &amp; Recovery Periods (Residential Rental)</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Project / Purchase</th><th>Tax Treatment</th><th>Typical Recovery Period</th></tr></thead>
  <tbody>
    <tr><td><strong>Plumbing leak fix, broken window, repainting</strong></td><td>Deduct immediately (Repair)</td><td>Year 1 (Schedule E)</td></tr>
    <tr><td><strong>$1,800 stove or washer/dryer replacement</strong></td><td>De minimis safe harbor <em>only if qualified + elected</em>*</td><td>Year 1 (with election) or 5-yr MACRS</td></tr>
    <tr><td><strong>Full roof replacement ($14,000)</strong></td><td>Depreciate (Form 4562)</td><td><strong>27.5 years</strong></td></tr>
    <tr><td><strong>Central HVAC system replacement ($9,500)</strong></td><td>Depreciate (Form 4562)</td><td><strong>27.5 years</strong></td></tr>
    <tr><td><strong>Kitchen remodel ($28,000)</strong></td><td>Depreciate (Form 4562)</td><td><strong>27.5 years</strong> (some appliances 5-yr)</td></tr>
    <tr><td><strong>New vinyl fence or paved driveway ($6,000)</strong></td><td>Depreciate (Land improvement)</td><td><strong>15 years</strong></td></tr>
    <tr><td><strong>Repaving parking lot patch (minor)</strong></td><td>Deduct immediately (Repair)</td><td>Year 1</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*Some landlords also explore the <strong>Safe Harbor for Small Taxpayers (SHST)</strong> (gross receipts ≤$10M, building basis ≤$1M, annual total expenses ≤ lesser of $10,000 or 2% of unadjusted building basis) — review IRS tangible property regs with a tax pro before electing.</p>

<h2>Hypothetical Worked Example: $11,000 Roof vs. $2,200 Fridge</h2>
<ul>
  <li><strong>$11,000 full roof replacement (placed in service July 2026):</strong> Must depreciate over <strong>27.5 years</strong>. Annual full-year depreciation is <code>$11,000 ÷ 27.5 = $400/year</code> (first-year 2026 mid-month fraction is smaller — roughly <code>~$183</code> for July). You keep deducting ~$400/yr while you own &amp; rent the property.</li>
  <li><strong>$2,200 refrigerator replacement (separate itemized invoice):</strong> <em>Only if</em> you maintain consistent accounting procedures at the start of the year, have a separate itemized invoice ≤$2,500, and attach a timely annual <strong>Section 1.263(a)-1(f) de minimis safe harbor election</strong>, you may generally expense the <strong>$2,200 in 2026</strong> instead of depreciating it over 5 years! Not every sub-$2,500 purchase automatically qualifies without meeting those rules.</li>
  <li><strong>Remember depreciation recapture on sale:</strong> Depreciation lowers your adjusted basis and can be subject to up to 25% unrecaptured Section 1250 gain when you eventually sell — even if you forgot to claim it (“allowed or allowable” rule).</li>
</ul>

<h2>Recordkeeping Tip: Keep Separate Invoices!</h2>
<p>If a contractor combines a $1,200 faucet repair, a $2,100 dishwasher, and a $15,000 bath remodel onto a single lump-sum invoice, you may lose immediate deductions! Always ask contractors to <strong>itemize repairs, appliances, and structural upgrades separately</strong>.</p>

<h2>Frequently Asked Questions</h2>
<h3>Can I deduct the cost of land under my rental property?</h3>
<p>No — land never wears out and is <strong>never depreciable</strong>. Always split purchase price between building value and land value (commonly using property-tax assessment ratios).</p>
<h3>Do I have to file Form 4562 every year?</h3>
<p>Form 4562 is mandatory in the year you place new assets in service (and for listed property); ongoing depreciation continues on Schedule E Line 18 with your depreciation worksheet retained in records.</p>
<h3>What happens if I did these upgrades before my rental was ready for tenants?</h3>
<p>Pre-rental “make-ready” renovations generally capitalize into the property’s starting depreciable basis when placed in service — they are not deducted as Year 1 repairs.</p>
<h3>Does the $2,500 safe harbor require an attachment?</h3>
<p>Yes — attach the annual <strong>“Section 1.263(a)-1(f) de minimis safe harbor election”</strong> statement with your timely-filed return each year you use it (most tax software adds this automatically when checked).</p>

${nextSteps([
  { label: 'Repairs vs. Improvements Tax Difference (Companion Guide)', url: '/article/repairs-vs-improvements-rental-property-tax-difference-2026' },
  { label: 'IRS Publication 527 (Residential Rental Property)', url: 'https://www.irs.gov/publications/p527', external: true },
  { label: 'IRS Instructions for Form 4562 (Depreciation)', url: 'https://www.irs.gov/instructions/i4562', external: true },
  { label: 'IRS Tangible Property Regulations FAQs', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/tangible-property-final-regulations', external: true }
])}
${editorialBox([
  { label: 'IRS Publication 527: Residential Rental Property', url: 'https://www.irs.gov/publications/p527' },
  { label: 'IRS Instructions for Form 4562', url: 'https://www.irs.gov/instructions/i4562' },
  { label: 'IRS: Tangible Property Final Regulations FAQs', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/tangible-property-final-regulations' }
])}`
  }
];
