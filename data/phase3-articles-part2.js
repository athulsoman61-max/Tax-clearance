/**
 * data/phase3-articles-part2.js
 * High-intent 2027 Filing Season (Tax Year 2026) guides: Articles 4–5
 * - Article 4: Why Did the IRS Reduce My Tax Refund Because of an Old Debt? (Topic 203 & Form 8379)
 * - Article 5: What Does Code W in Box 12 of My W-2 Mean? (HSA & Form 8889)
 */

const {
  quickAnswer,
  toc,
  takeawaysP3,
  flowDiagram,
  node,
  arrow,
  branch,
  nextSteps,
  editorialBoxP3
} = require('./phase3-helpers');

module.exports = [
  // ARTICLE 4 — Refund Reduced Because of an Old Debt (Topic 203 / Form 8379)
  {
    order: 4,
    slug: 'irs-refund-reduced-debt-offset-injured-spouse-2027',
    category_slug: 'tax-relief-programs',
    primary_keyword: 'IRS refund reduced because of debt',
    title: 'Why Did the IRS Reduce My Tax Refund Because of an Old Debt?',
    seo_title: 'IRS Refund Reduced for Debt (2027)? Topic 203 & Form 8379',
    seo_description: 'Smaller tax refund than expected? Learn the difference between a Treasury Offset (Topic 203), an IRS adjustment, and delays — plus Form 8379 Injured Spouse steps.',
    excerpt: 'A smaller-than-expected federal refund usually comes from a Treasury Offset (past-due debts) or an IRS return adjustment. Read the notice first to see who took it and what to do.',
    featured_image: '/images/guides/p3-04-refund-reduced-offset-8379.jpg',
    featured_image_alt: 'Minimalist refund progress bar with an amber offset segment overlapping a notice envelope and emerald magnifying glass icon',
    reading_time: 7,
    is_featured: 1,
    content: `<p><strong>When your federal tax refund arrives smaller than expected (or drops to $0), it is usually caused by either a <em>refund offset</em> for an old debt (under IRS Tax Topic 203) or an <em>IRS return adjustment</em> correcting a math/credit error on your Form 1040.</strong> Do not guess — check the official mailed notice first to confirm whether the <strong>IRS</strong> kept the money or the <strong>Treasury Bureau of the Fiscal Service (BFS)</strong> sent it to another federal or state agency.</p>

${quickAnswer(
  'Read the notice to identify WHO took the money: IRS (federal taxes or adjustment) vs. BFS/TOP (other debts).',
  'For non-tax debts (child support, state taxes, defaulted federal student loans, certain unemployment debts), call the BFS Treasury Offset Program at 1-800-304-3107 — the IRS cannot reverse another agency’s offset. If a joint refund went toward your spouse’s separate debt, review Form 8379 (Injured Spouse).'
)}

${toc([
  { id: 'three-causes', label: 'Offset vs. Adjustment vs. Refund Delay' },
  { id: 'flowchart', label: 'Decision Flowchart: Smaller Refund Next Steps' },
  { id: 'offset-table', label: 'Offset Reasons, Notices & Contacts' },
  { id: 'injured-vs-innocent', label: 'Injured Spouse (Form 8379) vs. Innocent Spouse' },
  { id: 'example', label: 'Hypothetical Refund Offset Example' },
  { id: 'faq', label: 'Frequently Asked Questions' }
])}

${takeawaysP3([
  '<strong>IRS Topic 203 covers 5 debt buckets:</strong> past-due federal income tax, past-due child/spousal support, federal non-tax debts (e.g., defaulted federal student loans), state income tax, and certain state unemployment compensation debts.',
  '<strong>BFS / TOP automated line:</strong> Call <strong>1-800-304-3107</strong> (TTY 1-800-877-8339) to check whether a non-tax offset occurred and which agency received your refund.',
  '<strong>Notice arrives separately:</strong> “Where’s My Refund?” may show an offset banner before the paper BFS Notice of Offset reaches your mailbox.',
  '<strong>No guaranteed reimbursement timeline:</strong> Filing Form 8379 asks the IRS to allocate your share of a joint refund — processing varies widely by return type and season.'
])}

<h2 id="three-causes">Offset vs. Adjustment vs. Delay (Know the Difference)</h2>
<ul>
  <li><strong>Refund Offset (Debt Collection):</strong> Your return math was accepted, <em>and</em> the IRS or BFS applied part or all of your refund toward an eligible past-due debt.</li>
  <li><strong>IRS Return Adjustment (Math/Credit Error):</strong> No outside debt took it — the IRS changed a number on your return (for example, mismatched withholding, Recovery Rebate, or estimated payments) and typically mails <strong>Notice CP12</strong> explaining the change.</li>
  <li><strong>Processing Delay:</strong> Your refund hasn't been reduced — it's simply held for review (such as identity verification Letter 5071C or PATH Act EITC/ACTC mid-February hold). Check our <a href="/article/where-is-my-tax-refund">2027 refund-status guide</a>.</li>
</ul>

<h2 id="flowchart">Decision Flowchart: Smaller Refund Than Expected</h2>
${flowDiagram(
  'Reduced Federal Tax Refund Troubleshooting Flowchart',
  [
    node('decision', '1. Check “Where’s My Refund?” & Your Mail', 'Look for Topic 203 (“reduced” / “applied to debt”) vs. IRS Notice CP12 (return adjustment).'),
    arrow(),
    branch(
      'IRS Adjustment (No Old Debt)',
      'Compare CP12 line-by-line against your filed Form 1040. If the IRS misread a figure, follow the notice’s 60-day dispute instructions.',
      'Debt Offset (Topic 203)',
      'Identify the agency printed on your BFS Notice of Offset (or IRS CP49 for past-due federal taxes).',
      'Math / Credit Change',
      'Applied to Past Debt'
    ),
    arrow(),
    node('decision', '2. Is the Debt Solely Your Spouse’s (Joint Return)?', 'Did you file Married Filing Jointly, earn/pay part of the refund, and bear NO legal liability for the debt?'),
    arrow(),
    branch(
      'File Form 8379 (Injured Spouse)',
      'Requests your proportionate share of the joint overpayment back (subject to state community-property rules).',
      'Contact the Receiving Agency Directly',
      'Call BFS TOP (1-800-304-3107) only to identify the agency — then dispute, verify, or arrange repayment with THAT agency (or set up an IRS payment plan for back taxes).',
      'Yes — spouse’s debt',
      'No — my/joint debt'
    )
  ],
  'Check Where’s My Refund and your mailed notices first. If you received Notice CP12, the IRS adjusted your return math — review and dispute within 60 days if incorrect. If Topic 203 applies, identify whether the IRS (CP49) or BFS offset your refund for another agency. If the debt belongs strictly to your spouse on a joint return, consider Form 8379 (Injured Spouse Allocation). Otherwise contact the specific agency listed on your offset notice directly.'
)}

<h2 id="offset-table">Offset Reasons, Notice Type &amp; Who to Contact</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Debt Category</th><th>Notice / Program</th><th>Who to Contact</th><th>Next Step</th></tr></thead>
  <tbody>
    <tr><td><strong>Past-due federal taxes</strong></td><td>IRS Notice <strong>CP49</strong></td><td>IRS (number printed on CP49)</td><td>Check balance in IRS Online Account; review <a href="/article/irs-payment-plan-installment-agreement">payment plan options</a></td></tr>
    <tr><td><strong>Past-due child / spousal support</strong></td><td>BFS Notice of Offset (TOP)</td><td>State child-support agency on notice</td><td>Verify payment records directly with state agency</td></tr>
    <tr><td><strong>State income tax debt</strong></td><td>BFS Notice of Offset (TOP)</td><td>State department of revenue on notice</td><td>Confirm prior-year state balance &amp; receipts</td></tr>
    <tr><td><strong>Defaulted federal student loan</strong></td><td>BFS Notice of Offset (TOP)</td><td>Dept. of Education / debt holder on notice</td><td>Ask about loan status/rehabilitation options</td></tr>
    <tr><td><strong>Certain state unemployment debts</strong></td><td>BFS Notice of Offset (TOP)</td><td>State workforce agency on notice</td><td>Request written accounting of overpayment/penalty</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">Need to verify which agency received a non-tax offset? Call the Treasury Offset Program (TOP) Call Center at <strong>1-800-304-3107</strong> (TTY <strong>1-800-877-8339</strong>), Mon–Fri 7:30 a.m.–5:00 p.m. CT, per <a href="https://www.irs.gov/taxtopics/tc203" target="_blank" rel="noopener">IRS Tax Topic 203</a>.</p>

<h2 id="injured-vs-innocent">Injured Spouse (Form 8379) vs. Innocent Spouse (Form 8857)</h2>
<p>People frequently mix these up — they solve completely different problems:</p>
<ul>
  <li><strong>Injured Spouse Allocation (<a href="https://www.irs.gov/instructions/i8379" target="_blank" rel="noopener">Form 8379</a>):</strong> Your return itself is accurate, and you filed jointly — you are asking to keep <em>your share</em> of the refund from paying your spouse’s separate pre-existing debt (such as child support or prior-year individual tax debt). You generally have <strong>3 years</strong> from the original filing date (or 2 years from payment, whichever is later) to submit Form 8379.</li>
  <li><strong>Innocent Spouse Relief (Form 8857):</strong> Your spouse made an <em>error or omission</em> (unreported income, false deductions) on a joint tax return creating an unexpected <strong>IRS tax bill</strong> you didn't know about and shouldn't be held liable for.</li>
</ul>

<h2 id="example">Hypothetical Refund Offset Example</h2>
<ul>
  <li><strong>Assumptions:</strong> Married Filing Jointly couple expected a <strong>$3,200</strong> federal refund on their 2026 return. Spouse A earned $60,000 (W-2 withholding $6,200); Spouse B earned $20,000 (W-2 withholding $1,000) and owes <strong>$1,900</strong> in past-due state child support from before marriage.</li>
  <li><strong>Offset result:</strong> Without Form 8379, BFS sends <strong>$1,900</strong> to the state agency and deposits the remaining <strong>$1,300</strong> to the couple.</li>
  <li><strong>With Form 8379:</strong> Spouse A files Form 8379 asking the IRS to calculate each spouse’s share of income, credits, and withholding so Spouse A’s legally allocable portion isn’t taken for Spouse B’s separate debt (actual allocation depends on federal rules and state community-property laws — never guaranteed in advance).</li>
</ul>

<h2 id="faq">Frequently Asked Questions</h2>
<h3>Can the IRS stop a child-support or state-tax offset if I call them?</h3>
<p>No. Once a debt is certified to the Treasury Offset Program, only the <strong>originating agency</strong> listed on your BFS notice can resolve or update the debt amount.</p>
<h3>Will an offset stop my IRS installment agreement from being needed?</h3>
<p>If your refund covers only part of your back federal taxes, any remaining unpaid federal balance still needs payment or an approved <a href="/article/irs-payment-plan-installment-agreement">IRS installment agreement</a>.</p>
<h3>What if my refund was reduced because of a CP12 math error?</h3>
<p>CP12 is not a debt offset — decode your notice code in our <a href="/tools#notices">IRS Notice Decoder</a> and respond in writing before the 60-day deadline if you disagree with the IRS adjustment.</p>
<h3>Does filing Form 8379 slow down my refund?</h3>
<p>Yes — attaching Form 8379 requires manual allocation review, which adds processing time compared with a standard e-filed refund. Verify current general timeframes on <a href="https://www.irs.gov/individuals/injured-spouse-relief" target="_blank" rel="noopener">IRS.gov</a>.</p>

${nextSteps([
  { label: 'Where Is My Tax Refund in 2027?', url: '/article/where-is-my-tax-refund' },
  { label: 'IRS Notice Decoder (CP12, CP14, CP49 & More)', url: '/tools#notices' },
  { label: 'IRS Payment Plans & Installment Agreements', url: '/article/irs-payment-plan-installment-agreement' },
  { label: 'IRS Tax Topic 203: Reduced Refund', url: 'https://www.irs.gov/taxtopics/tc203', external: true },
  { label: 'IRS Form 8379 (Injured Spouse Allocation)', url: 'https://www.irs.gov/instructions/i8379', external: true }
])}
${editorialBoxP3([
  { label: 'IRS Tax Topic No. 203: Reduced Refund', url: 'https://www.irs.gov/taxtopics/tc203' },
  { label: 'IRS: Injured Spouse Relief', url: 'https://www.irs.gov/individuals/injured-spouse-relief' },
  { label: 'IRS Instructions for Form 8379', url: 'https://www.irs.gov/instructions/i8379' }
])}`
  },

  // ARTICLE 5 — W-2 Box 12 Code W (HSA & Form 8889)
  {
    order: 5,
    slug: 'w2-box-12-code-w-hsa-form-8889-2026',
    category_slug: 'tax-deductions',
    primary_keyword: 'W-2 box 12 code W',
    title: 'What Does Code W in Box 12 of My W-2 Mean? HSA Tax Reporting Explained',
    seo_title: 'W-2 Box 12 Code W Explained (2026): Form 8889 & HSA Limits',
    seo_description: 'Code W in W-2 Box 12 shows employer AND pre-tax payroll HSA contributions — do NOT deduct it again! See 2026 limits ($4,400 / $8,750), Form 8889 Line 9, and examples.',
    excerpt: 'Box 12 Code W combines your employer’s HSA deposits plus your pre-tax payroll contributions. Report it on Form 8889 Line 9 — never deduct it a second time.',
    featured_image: '/images/guides/p3-05-w2-box-12-code-w-hsa.jpg',
    featured_image_alt: 'Minimalist pay statement card with a highlighted amber slot linked by an emerald arrow to a health-savings shield icon illustrating W-2 Box 12 Code W',
    reading_time: 7,
    is_featured: 1,
    content: `<p><strong>Code W in Box 12 of your Form W-2 reports the <em>combined total</em> of employer Health Savings Account (HSA) contributions AND your own pre-tax payroll contributions made through an employer cafeteria plan (Section 125).</strong> Because those dollars were <em>already</em> excluded from your W-2 Box 1 taxable wages, <strong>you must NOT deduct Code W a second time</strong> — instead, enter it on <strong>Form 8889, Part I, Line 9</strong> to verify you stayed within your 2026 HSA limit.</p>

${quickAnswer(
  'Do NOT deduct W-2 Box 12 Code W on Form 8889 Line 2 — report it on Line 9.',
  'Code W money is already tax-free in W-2 Box 1 (plus Boxes 3 and 5). Only separate after-tax personal deposits you sent directly to your HSA custodian outside payroll go on Form 8889 Line 2 as a tax deduction.'
)}

${toc([
  { id: '2026-limits', label: '2026 HSA Contribution Limits' },
  { id: 'flowchart', label: 'Flowchart: W-2 Code W to Form 8889' },
  { id: 'comparison', label: 'Employer vs. Payroll vs. After-Tax Contributions' },
  { id: 'double-deduct', label: 'How to Avoid the Double-Deduction Trap' },
  { id: 'example', label: 'Worked Example (2026 Family Coverage)' },
  { id: 'faq', label: 'Frequently Asked Questions' }
])}

${takeawaysP3([
  '<strong>2026 HSA annual limits (Rev. Proc.):</strong> <strong>$4,400</strong> self-only HDHP coverage · <strong>$8,750</strong> family HDHP coverage · <strong>+$1,000</strong> catch-up if age 55 or older by Dec 31, 2026 (total <strong>$5,400 / $9,750</strong>).',
  '<strong>Code W is mandatory to report:</strong> Any HSA contribution (including Code W alone!) requires attaching <a href="https://www.irs.gov/instructions/i8889" target="_blank" rel="noopener">Form 8889</a> with Form 1040.',
  '<strong>Combined cap:</strong> Employer seed money + your payroll Code W + your after-tax direct deposits <em>all share one annual cap</em>.',
  '<strong>Check Form 5498-SA later:</strong> Custodians send Form 5498-SA (often in May) confirming total contributions for the tax year — compare it with your records!'
])}

<h2 id="2026-limits">2026 HSA Contribution Limits (Verify HDHP Eligibility)</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>2026 HDHP Coverage Tier</th><th>Base Limit</th><th>Age 55+ Catch-Up*</th><th>Max Total (All Sources Combined)</th></tr></thead>
  <tbody>
    <tr><td><strong>Self-Only HDHP</strong></td><td><strong>$4,400</strong></td><td>+$1,000</td><td><strong>$5,400</strong></td></tr>
    <tr><td><strong>Family HDHP</strong></td><td><strong>$8,750</strong></td><td>+$1,000 per eligible spouse**</td><td><strong>$9,750</strong> (one 55+ spouse)</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*Catch-up requires age 55+ by Dec 31, 2026 and NOT enrolled in Medicare. **Each eligible 55+ spouse must put their own $1,000 catch-up into <em>their own</em> HSA! Remember: partial-year HDHP coverage prorates monthly unless you qualify under the IRS “last-month rule” (with its 12-month testing period — see <a href="https://www.irs.gov/publications/p969" target="_blank" rel="noopener">IRS Pub 969</a>).</p>

<h2 id="flowchart">Flowchart: W-2 Code W to Form 8889 Workflow</h2>
${flowDiagram(
  'W-2 Box 12 Code W → Form 8889 Reporting Flow',
  [
    node('action', '1. Enter W-2 Box 12 Code W on Form 8889 Line 9', 'Includes employer contributions PLUS your pre-tax payroll deductions (already excluded from W-2 Box 1).'),
    arrow(),
    node('decision', '2. Did You Make Separate After-Tax Direct Deposits?', 'Cash transferred directly from your personal bank account to your HSA outside payroll?'),
    arrow(),
    branch(
      'Enter Direct Deposits on Line 2',
      'Only these after-tax personal deposits generate an above-the-line HSA deduction (Form 1040 Schedule 1) — never repeat Code W here!',
      'Enter $0 on Form 8889 Line 2',
      'You already received your full income-tax and FICA tax exclusion inside your paychecks!',
      'Yes — outside payroll',
      'No — payroll only'
    ),
    arrow(),
    node('decision', '3. Compare (Line 2 + Line 9) vs. Your 2026 Limit', 'Self-only $4,400 / Family $8,750 (+$1,000 if 55+), prorated if partial-year HDHP.'),
    arrow(),
    branch(
      'Within Limit → Done!',
      'Zero excess penalty. Attach Form 8889 to Form 1040.',
      'Over Limit → Fix Before April 15, 2027',
      'Withdraw the excess contribution + attributable earnings before the tax deadline (or pay a 6% annual excise tax on Form 5329).',
      '≤ Annual cap',
      'Excess over cap'
    )
  ],
  'Start by entering W-2 Box 12 Code W on Form 8889 Part I, Line 9. Next check whether you made any separate after-tax deposits straight from your bank account into the HSA: if yes, enter only those on Line 2 for an additional deduction; if no, enter $0 on Line 2. Add both together and compare against your 2026 HDHP limit ($4,400 self-only or $8,750 family, plus $1,000 catch-up if 55+). Remove any excess plus earnings before April 15, 2027 to avoid the 6% excise tax.'
)}

<h2 id="comparison">Comparison Table: 3 Ways Money Enters an HSA</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Contribution Type</th><th>Included in W-2 Code W?</th><th>Form 8889 Line</th><th>FICA Payroll Tax Saved?</th><th>Claim Extra Line 2 Deduction?</th></tr></thead>
  <tbody>
    <tr><td><strong>Employer contribution</strong></td><td><strong>Yes</strong></td><td><strong>Line 9</strong></td><td>Yes (not wages)</td><td><strong>No</strong></td></tr>
    <tr><td><strong>Your pre-tax payroll deduction</strong><br><small>(Section 125 cafeteria plan)</small></td><td><strong>Yes</strong></td><td><strong>Line 9</strong></td><td><strong>Yes (7.65% saved!)</strong></td><td><strong>No</strong></td></tr>
    <tr><td><strong>Your after-tax personal deposit</strong><br><small>(bank transfer to HSA)</small></td><td>No</td><td><strong>Line 2</strong></td><td>No (income tax only)</td><td><strong>Yes</strong> (up to remaining cap)</td></tr>
  </tbody>
</table>
</div>

<h2 id="double-deduct">Why Tax Software Triggers a “Surprise” Tax Jump If Entered Wrong</h2>
<p>When you type your W-2 into tax software, Box 12 Code W flows automatically to Form 8889 Line 9 — reducing your remaining HSA room. Many first-time filers see a big number like $4,400 in Code W, mistakenly think they should <em>also</em> type $4,400 into the “HSA contributions you made” box (Line 2), and accidentally double-count the contribution! That falsely shows an <strong>$8,800 contribution</strong> and triggers a bogus 6% excess-contribution penalty warning. Check Line 2 carefully so it contains <strong>only</strong> non-payroll bank transfers.</p>

<h2 id="example">Worked Example: 2026 Family Coverage With All 3 Buckets</h2>
<ul>
  <li><strong>2026 Limit:</strong> Taylor (age 42) has family HDHP coverage all 12 months → <strong>$8,750 maximum</strong>.</li>
  <li><strong>Employer deposit:</strong> $1,200 (included in W-2 Box 12 Code W).</li>
  <li><strong>Pre-tax payroll deductions:</strong> $5,800 (included in W-2 Box 12 Code W → <strong>total Code W = $7,000</strong>).</li>
  <li><strong>After-tax bank transfer to HSA:</strong> $1,500 sent directly in December 2026 (NOT on W-2).</li>
  <li><strong>Correct Form 8889 entry:</strong>
    <ul>
      <li><strong>Line 9 (employer + pre-tax payroll):</strong> <strong>$7,000</strong> (already excluded from Box 1 — no extra deduction).</li>
      <li><strong>Line 2 (after-tax personal):</strong> <strong>$1,500</strong> (deducted above the line on Schedule 1!).</li>
      <li><strong>Total combined:</strong> $8,500 ≤ $8,750 limit → <strong>$0 excess penalty</strong> ($250 room left until April 15, 2027 if Taylor wants to top up!).</li>
    </ul>
  </li>
</ul>

<h2 id="faq">Frequently Asked Questions</h2>
<h3>Why is my W-2 Box 12 Code W BIGGER than what came out of my paychecks?</h3>
<p>Because Code W combines <strong>both</strong> your payroll deductions and any free seed/matching money your employer deposited into your HSA.</p>
<h3>What if my employer put money in my HSA, I put in $0, and I had zero withdrawals?</h3>
<p>You <strong>still must attach Form 8889</strong> with your 2026 Form 1040 whenever Box 12 Code W shows an amount — even if you take $0 new deduction.</p>
<h3>What happens if I turned 55 during 2026 — do I prorate the $1,000 catch-up?</h3>
<p>No — as long as you turn 55 on or before Dec 31, 2026 and have eligible HDHP coverage all 12 months (not enrolled in Medicare), you receive the full <strong>$1,000</strong> catch-up.</p>
<h3>Can I make a 2026 after-tax HSA contribution in early 2027?</h3>
<p>Yes — if you have remaining 2026 cap room, you generally have until <strong>April 15, 2027</strong> to contribute directly to your HSA custodian and designate it for tax year 2026 (goes on Line 2).</p>
<h3>Where do I compare an HSA against a Healthcare FSA?</h3>
<p>Read our <a href="/article/hsa-vs-fsa-healthcare-taxes">HSA vs. Healthcare FSA tax comparison guide</a> — and double-check your W-2 boxes in our <a href="/diy/how-to-file-w2">How to File a W-2 guide</a>.</p>

${nextSteps([
  { label: 'HSA vs. FSA Healthcare Tax Guide', url: '/article/hsa-vs-fsa-healthcare-taxes' },
  { label: 'How to File a W-2 (Box-by-Box Guide)', url: '/diy/how-to-file-w2' },
  { label: '2026 Standard Deduction vs. Itemized', url: '/article/standard-deduction-2025' },
  { label: 'IRS Instructions for Form 8889', url: 'https://www.irs.gov/instructions/i8889', external: true },
  { label: 'IRS Publication 969 (HSAs & Other Health Plans)', url: 'https://www.irs.gov/publications/p969', external: true }
])}
${editorialBoxP3([
  { label: 'IRS: General Instructions for Forms W-2 and W-3 (Code W)', url: 'https://www.irs.gov/instructions/iw2w3' },
  { label: 'IRS: Instructions for Form 8889', url: 'https://www.irs.gov/instructions/i8889' },
  { label: 'IRS Publication 969: Health Savings Accounts', url: 'https://www.irs.gov/publications/p969' }
])}`
  }
];
