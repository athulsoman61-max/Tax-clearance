/**
 * data/phase2-cluster-a.js
 * Cluster A — IRS Tax Payment Problems (New Articles 01–04)
 */

const { takeaways, flowDiagram, node, arrow, branch, nextSteps, editorialBox } = require('./phase2-helpers');

module.exports = [
  // 01 — File Taxes But Can't Pay
  {
    order: 1,
    action: 'create',
    slug: 'file-taxes-but-cant-pay-irs-2027',
    category_slug: 'tax-relief-programs',
    primary_keyword: "file taxes but can't pay; owe taxes can't pay IRS 2027",
    title: "What Happens If You File Your Taxes but Can't Pay the IRS in 2027?",
    seo_title: "Filed Taxes but Can't Pay the IRS (2027)? Exact Next Steps",
    seo_description: "Owe federal taxes in 2027 but can’t pay in full? Learn why filing on time cuts penalties by up to 10×, how partial payments work, and your IRS resolution options.",
    excerpt: "Filing your 2026 return on time without full payment is far cheaper than skipping April 15. Learn what happens next, partial payments, and official IRS options.",
    featured_image: '/images/guides/p2-01-cant-pay-irs-2027.jpg',
    featured_image_alt: 'Minimalist illustration of filing taxes on time with a partial payment bar when unable to pay in full',
    reading_time: 6,
    is_featured: 0,
    content: `<p><strong>If you file your 2026 federal tax return on time by April 15, 2027 — even if you pay $0 right now — the IRS will accept your return, send a balance-due notice (such as CP14), and let you apply for a payment option while avoiding the far steeper failure-to-file penalty.</strong></p>
<p>The worst financial mistake taxpayers make is waiting to file until they have the cash. Filing and paying are two separate legal deadlines, and missing the filing deadline normally triggers penalties roughly ten times higher than late payment alone.</p>

${takeaways([
  '<strong>Filing on time saves money immediately:</strong> Late-filing penalty is normally <strong>5% per month</strong> vs. <strong>0.5% per month</strong> for late payment (capped at 25% each).',
  '<strong>Extensions do NOT delay payment:</strong> Form 4868 moves the filing deadline to October 15, 2027 — unpaid tax after April 15 still accrues interest and penalties.',
  '<strong>Pay whatever you can by April 15:</strong> Even a partial payment lowers the balance used to compute future interest and penalties.'
])}

<h2>Decision Flowchart: Filing Without Full Payment</h2>
${flowDiagram(
  'Filed Return Without Full Payment Flowchart',
  [
    node('action', '1. File Timely by April 15, 2027', 'Submit Form 1040 (or Form 4868 extension) to block the 5%/mo failure-to-file penalty.'),
    arrow(),
    node('action', '2. Pay Any Amount You Can Afford', 'Use IRS Direct Pay to shrink the unpaid balance before daily interest starts compounding.'),
    arrow(),
    node('decision', '3. Choose a Payment Option', 'Can you pay the rest within 180 days, or do you need monthly installments?'),
    arrow(),
    branch(
      'Set Up Online Payment Plan',
      'Apply via IRS.gov OPA for a $0-fee short-term plan or monthly installment agreement (cuts failure-to-pay to 0.25%/mo).',
      'Explore Hardship / Official Relief',
      'Review Currently Not Collectible status, Offer in Compromise pre-qualifier, or Taxpayer Advocate Service help.',
      'Can pay over time',
      'Severe hardship'
    ),
    arrow(),
    node('caution', '4. Manage Outstanding Balance & Stay Current', 'Open every IRS mail notice (CP14, CP501, CP503) promptly and keep future tax filings/withholding on track.')
  ],
  'File your return on time by April 15, 2027 to avoid the 5% monthly failure-to-file penalty. Pay whatever amount you can afford immediately to shrink compounding interest. Then choose either an IRS online payment plan (if you can pay over 180 days or monthly) or hardship options like Currently Not Collectible status. Respond promptly to balance-due notices like CP14.'
)}

<h2>Why Paying Nothing on April 15 Is Still Better Than Not Filing</h2>
<ul>
  <li><strong>No surprise criminal risk for simply owing:</strong> Being unable to pay an accurately filed return is a civil collection matter handled routinely by IRS payment plans.</li>
  <li><strong>Immediate notice trail:</strong> Within a few weeks after April 15, the IRS typically mails <strong>Notice CP14</strong> showing your balance, interest, and payment options.</li>
  <li><strong>Lower penalty rate once enrolled:</strong> Entering an approved installment agreement normally cuts the monthly failure-to-pay penalty in half (from 0.5% to <strong>0.25%</strong> on timely-filed returns).</li>
</ul>

<h2>Extension Misconception Check</h2>
<p>Submitting <a href="/article/how-to-file-tax-extension-2025">Form 4868</a> only gives extra time to finish missing paperwork — it never stops interest or late-payment penalties on unpaid tax after April 15, 2027. If your return is ready, go ahead and file it rather than extending just to delay facing the bill.</p>

<h2>Frequently Asked Questions</h2>
<h3>Will the IRS immediately garnish my paycheck if I can’t pay April 15?</h3>
<p>No. The IRS follows a formal multi-notice sequence (CP14 → reminder notices → formal Intent to Levy notice with appeal rights) before enforced collection can begin.</p>
<h3>Can I pay using a debit or credit card?</h3>
<p>Yes — authorized IRS payment processors accept cards, though they charge third-party processing fees. Compare card APRs against IRS installment interest before putting tax debt on a high-interest credit card.</p>
<h3>How do I choose between a short-term and long-term plan?</h3>
<p>Read our side-by-side <a href="/article/irs-short-term-vs-long-term-payment-plan">short-term vs. long-term IRS payment plan comparison</a> and full <a href="/article/irs-payment-plan-installment-agreement">installment agreement application guide</a>.</p>
<h3>What if I don’t even have the cash for a monthly payment?</h3>
<p>Review IRS hardship options (Currently Not Collectible or Offer in Compromise Pre-Qualifier) and consider contacting the <a href="https://www.taxpayeradvocate.irs.gov/get-help/paying-taxes/" target="_blank" rel="noopener">Taxpayer Advocate Service</a> if you face economic hardship.</p>

${nextSteps([
  { label: 'Full IRS Payment Plan Application Guide (Pillar)', url: '/article/irs-payment-plan-installment-agreement' },
  { label: 'Short-Term vs. Long-Term Payment Plans', url: '/article/irs-short-term-vs-long-term-payment-plan' },
  { label: 'IRS Failure-to-File vs. Failure-to-Pay Penalties', url: '/article/irs-failure-to-file-vs-failure-to-pay-penalty' },
  { label: 'IRS Notice Decoder (CP14, CP501, CP523)', url: '/tools#notices' },
  { label: 'IRS: Pay Taxes on Time', url: 'https://www.irs.gov/payments/pay-taxes-on-time', external: true }
])}
${editorialBox([
  { label: 'IRS: Pay Taxes on Time', url: 'https://www.irs.gov/payments/pay-taxes-on-time' },
  { label: 'IRS: Payment Plans & Installment Agreements', url: 'https://www.irs.gov/payments/payment-plans-installment-agreements' },
  { label: 'Taxpayer Advocate Service: Paying Taxes', url: 'https://www.taxpayeradvocate.irs.gov/get-help/paying-taxes/' }
])}`
  },

  // 02 — Short-Term vs Long-Term Payment Plans
  {
    order: 2,
    action: 'create',
    slug: 'irs-short-term-vs-long-term-payment-plan',
    category_slug: 'tax-relief-programs',
    primary_keyword: 'IRS short term vs long term payment plan',
    title: 'IRS Short-Term vs Long-Term Payment Plans: Which Is Right for You?',
    seo_title: 'IRS Short-Term vs. Long-Term Payment Plan: Compare Fees & Limits',
    seo_description: 'Compare IRS 180-day short-term payment plans ($0 fee, under $100k) vs. long-term monthly installment agreements (up to $50k, $22–$178 fees) with clear examples.',
    excerpt: 'Choosing the right IRS plan comes down to repayment speed, balance size, and setup fees. Compare 180-day short-term plans against monthly installment agreements.',
    featured_image: '/images/guides/p2-02-short-vs-long-term-plan.jpg',
    featured_image_alt: 'Side-by-side timeline illustration comparing a compact short-term IRS payment plan against a longer stepped installment plan',
    reading_time: 6,
    is_featured: 0,
    content: `<p><strong>Choose an IRS Short-Term Payment Plan if you can pay off a balance under $100,000 within 180 days — it carries a $0 setup fee. Choose a Long-Term Installment Agreement if you owe $50,000 or less and need predictable monthly payments past 180 days (lowest setup fee is $22 online with Direct Debit).</strong></p>
<p>This guide focuses strictly on <em>picking</em> the right plan structure. When you are ready to submit your request, follow our step-by-step <a href="/article/irs-payment-plan-installment-agreement">IRS installment agreement application guide</a>.</p>

${takeaways([
  '<strong>Short-term plan:</strong> Up to <strong>180 days</strong> · combined debt &lt;<strong>$100,000</strong> · <strong>$0 setup fee</strong> · no automatic monthly draft required.',
  '<strong>Long-term plan (DDIA):</strong> Monthly payments past 180 days · combined debt ≤<strong>$50,000</strong> · <strong>$22 online Direct Debit fee</strong> · cuts failure-to-pay rate to 0.25%/mo (timely filed returns).',
  '<strong>Fee vs. penalty trade-off:</strong> On larger balances kept near 6 months, the reduced 0.25%/mo penalty under a formal installment agreement can sometimes outweigh the $22 online setup fee!'
])}

<h2>Decision Tree: Short-Term vs. Long-Term</h2>
${flowDiagram(
  'Short-Term vs. Long-Term Payment Plan Decision Tree',
  [
    node('decision', 'Check Total Combined Debt', 'Add federal tax owed + assessed penalties + accrued interest.'),
    arrow(),
    branch(
      'Can Pay Full in ≤180 Days?',
      'Combined debt must be under $100,000. Short-term plan: $0 setup fee, pay via IRS Direct Pay in lump sums.',
      'Need Monthly Terms >180 Days',
      'If combined debt is ≤$50,000 and all required returns are filed, pick a Long-Term Installment Agreement.',
      'Yes — fast payoff',
      'No — need >6 months'
    ),
    arrow(),
    branch(
      'Online Direct Debit ($22)',
      'Lowest fee, automatic bank drafts prevent accidental defaults, no checks to mail.',
      'Online Non-DD ($69) or Offline ($107/$178)',
      'Higher user fee (low-income waivers/reductions available for ≤250% federal poverty level).',
      'Use Direct Debit',
      'Manual payments'
    )
  ],
  'Start with combined tax, penalties, and interest. If under $100,000 and payable within 180 days, choose the $0-fee short-term plan. If you need longer than 180 days and owe $50,000 or less, choose a long-term monthly installment agreement — Direct Debit online has the lowest standard fee ($22 vs $69 manual online or $107/$178 offline).'
)}

<h2>Side-by-Side Comparison (Verify Current IRS Fees)</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Feature</th><th>Short-Term Payment Plan</th><th>Long-Term Installment Agreement</th></tr></thead>
  <tbody>
    <tr><td><strong>Maximum Window</strong></td><td>180 days</td><td>Monthly (up to statutory collection period)</td></tr>
    <tr><td><strong>Combined Balance Cap (Online)</strong></td><td>Under $100,000</td><td>$50,000 or less</td></tr>
    <tr><td><strong>Setup Fee (Online)</strong></td><td><strong>$0</strong></td><td>$22 (Direct Debit) / $69 (Standard)</td></tr>
    <tr><td><strong>Setup Fee (Phone/Mail)</strong></td><td><strong>$0</strong></td><td>$107 (Direct Debit) / $178 (Standard)</td></tr>
    <tr><td><strong>Failure-to-Pay Penalty Rate</strong></td><td>Standard 0.5%/month*</td><td>Reduced 0.25%/month* (timely filed)</td></tr>
    <tr><td><strong>Automatic Bank Draft</strong></td><td>Optional (manual lump sums)</td><td>Recommended (Direct Debit lowers fee)</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*Interest continues compounding daily under both plans until balance reaches $0. Always verify exact fee tiers at <a href="https://www.irs.gov/payments/payment-plans-installment-agreements" target="_blank" rel="noopener">IRS.gov</a>.</p>

<h2>Two Cash-Flow Scenarios</h2>
<ul>
  <li><strong>Scenario A ($2,400 owed, summer bonus expected):</strong> A short-term 180-day plan wins cleanly — $0 setup fee, simple lump-sum payment via Direct Pay once the bonus lands.</li>
  <li><strong>Scenario B ($14,000 owed, tight monthly budget):</strong> A long-term Direct Debit Installment Agreement ($22 online fee) spreads payments predictably, lowers risk of missed payments, and cuts the monthly failure-to-pay rate in half compared with an informal delay.</li>
</ul>

<h2>Frequently Asked Questions</h2>
<h3>Can I pay off a long-term plan early with no penalty?</h3>
<p>Yes — there is zero prepayment penalty. Sending extra lump sums lowers future interest immediately.</p>
<h3>Can I switch from a short-term plan to a long-term plan later?</h3>
<p>Yes — if your cash flow changes, you can request a long-term installment agreement before defaulting (note user fees may apply). See <a href="/article/change-or-reinstate-irs-installment-agreement">how to change an IRS payment plan</a>.</p>
<h3>Does a short-term plan stop future tax refunds from being offset?</h3>
<p>No — refunds can still be applied to unpaid federal tax balances.</p>
<h3>What if I owe more than $50,000 and need over 180 days?</h3>
<p>You can pay the balance down below $50,000 to qualify online, or submit financial disclosures (such as Form 433-F) by phone/mail with the IRS.</p>

${nextSteps([
  { label: 'How to Apply for an IRS Installment Agreement (Pillar)', url: '/article/irs-payment-plan-installment-agreement' },
  { label: 'Filed Taxes but Can’t Pay in 2027?', url: '/article/file-taxes-but-cant-pay-irs-2027' },
  { label: 'Change or Reinstate an Existing Payment Plan', url: '/article/change-or-reinstate-irs-installment-agreement' },
  { label: 'IRS Official Payment Plans Page', url: 'https://www.irs.gov/payments/payment-plans-installment-agreements', external: true }
])}
${editorialBox([
  { label: 'IRS: Payment Plans & Installment Agreements', url: 'https://www.irs.gov/payments/payment-plans-installment-agreements' },
  { label: 'IRS Tax Topic No. 202: Tax Payment Options', url: 'https://www.irs.gov/taxtopics/tc202' }
])}`
  },

  // 03 — Change or Reinstate Installment Agreement
  {
    order: 3,
    action: 'create',
    slug: 'change-or-reinstate-irs-installment-agreement',
    category_slug: 'tax-relief-programs',
    primary_keyword: 'change IRS payment plan; missed IRS installment agreement payment',
    title: 'How to Change or Reinstate an IRS Installment Agreement',
    seo_title: 'Change or Reinstate an IRS Payment Plan (Missed Payment & CP523)',
    seo_description: 'Need to update your monthly amount, bank account, or due date — or fix a missed IRS installment payment? Learn online changes, CP523 30-day deadlines, and fees.',
    excerpt: 'You can update most IRS payment plan dates, amounts, and bank accounts online — and reinstate a defaulted plan if you act quickly on Notice CP523.',
    featured_image: '/images/guides/p2-03-change-reinstate-plan.jpg',
    featured_image_alt: 'Minimalist refresh arc looping around a calendar tile transitioning from an amber alert dot to an emerald checkmark',
    reading_time: 6,
    is_featured: 0,
    content: `<p><strong>Most active IRS installment agreements can be modified online — including changing your monthly payment amount, due date, or Direct Debit bank account — through your IRS Online Payment Agreement portal.</strong> If you missed a payment or received <strong>Notice CP523</strong>, you normally have <strong>30 days from the notice date</strong> to bring the account current or request reinstatement before termination.</p>

${takeaways([
  '<strong>Small updates are easy online:</strong> Log into IRS.gov to revise your due date, payment amount (within minimum rules), or bank routing/account details.',
  '<strong>Notice CP523 clock:</strong> You generally have <strong>30 days</strong> to respond or cure a defaulted agreement before termination and potential levy action.',
  '<strong>Don’t forget new tax years:</strong> Failing to file a new return or owing a brand-new unpaid balance can trigger default even if you paid every old installment on time.'
])}

<h2>Decision Flowchart: Modifying or Reinstating Your Plan</h2>
${flowDiagram(
  'Active IRS Installment Agreement Change or Default Flowchart',
  [
    node('decision', 'Check Agreement Status', 'Are you making a proactive change, or did you miss a payment / receive Notice CP523?'),
    arrow(),
    branch(
      'Proactive Change Online',
      'Sign in to IRS.gov Online Payment Agreement tool to adjust due date, monthly amount, or bank routing/account info (small revision fee may apply depending on method).',
      'Missed Payment / CP523 Received',
      'Read the exact deadline printed on your notice (typically 30 days). Gather past-due payment amount and confirm all returns are filed.',
      'Active & current',
      'Missed / Default'
    ),
    arrow(),
    node('caution', 'Act Before the 30-Day Window Expires', 'Pay the past-due balance if possible, then request reinstatement online (if eligible) or call the exact IRS number printed on Notice CP523. Reinstatement fees may apply (reduced/waived for qualifying low-income taxpayers).')
  ],
  'If your installment agreement is active and current, log into IRS.gov Online Payment Agreement to update your due date, monthly amount, or bank account. If you missed a payment or received Notice CP523, act within the 30-day window printed on the notice by curing past-due amounts, filing missing returns, and requesting reinstatement online or via the number on your notice.'
)}

<h2>3 Common Reasons Plans Default (And How to Prevent Them)</h2>
<ol>
  <li><strong>Closed bank account or insufficient funds:</strong> Update Direct Debit bank details online at least 2 weeks before the draft date (or submit a new Form 433-D / phone update if needed).</li>
  <li><strong>New unpaid tax balance:</strong> Adjust your W-4 paycheck withholding or quarterly estimated taxes so next year’s return doesn’t generate a new balance due.</li>
  <li><strong>Unfiled tax return:</strong> Even if you owe $0 on a new year, leaving a required return unfiled breaches your installment agreement terms.</li>
</ol>

<h2>Revision &amp; Reinstatement Fees</h2>
<p>Revising or reinstating an installment agreement may carry a modest IRS user fee (for example, standard offline reinstatement has historically been $89, with lower online rates and low-income taxpayer waivers/reductions available for households at or below 250% of the federal poverty level). Check your exact fee inside IRS.gov before confirming — approval is never guaranteed automatically if multiple defaults occurred.</p>

<h2>Frequently Asked Questions</h2>
<h3>Can I skip just one monthly payment and pay double next month?</h3>
<p>Do not skip without contacting the IRS first. Call the number on your notice ahead of time if you face a temporary cash crunch — moving the due date proactively is much safer than triggering CP523.</p>
<h3>How fast do bank-account updates take effect?</h3>
<p>Give the IRS at least 15–30 days (often 1–2 billing cycles) for a Direct Debit bank change to settle — check your portal status so an old account isn’t drafted unexpectedly.</p>
<h3>What happens if the 30-day CP523 deadline already passed?</h3>
<p>You can still contact the IRS to ask about setting up a new agreement or appeal rights listed on your notice. If you face severe economic hardship, reach out to the <a href="https://www.taxpayeradvocate.irs.gov/get-help/paying-taxes/installment-agreements/" target="_blank" rel="noopener">Taxpayer Advocate Service</a>.</p>
<h3>Can Tax Clearance reinstate my plan for me?</h3>
<p>No. Tax Clearance is an independent educational resource — always use official IRS.gov tools or a licensed EA/CPA/tax attorney authorized via Power of Attorney.</p>

${nextSteps([
  { label: 'IRS Official Revise/Update Payment Plan Portal', url: 'https://www.irs.gov/payments/payment-plans-installment-agreements', external: true },
  { label: 'IRS CP523 Notice Explanation', url: 'https://www.irs.gov/individuals/understanding-your-cp523-notice', external: true },
  { label: 'IRS Payment Plans Pillar Guide', url: '/article/irs-payment-plan-installment-agreement' },
  { label: 'IRS Notice Decoder Tool', url: '/tools#notices' }
])}
${editorialBox([
  { label: 'IRS: Payment Plans & Installment Agreements', url: 'https://www.irs.gov/payments/payment-plans-installment-agreements' },
  { label: 'IRS: Understanding Your CP523 Notice', url: 'https://www.irs.gov/individuals/understanding-your-cp523-notice' },
  { label: 'Taxpayer Advocate Service: Installment Agreements', url: 'https://www.taxpayeradvocate.irs.gov/get-help/paying-taxes/installment-agreements/' }
])}`
  },

  // 04 — Failure-to-File vs Failure-to-Pay Penalties
  {
    order: 4,
    action: 'create',
    slug: 'irs-failure-to-file-vs-failure-to-pay-penalty',
    category_slug: 'tax-relief-programs',
    primary_keyword: 'IRS late filing vs late payment penalty; failure to file vs failure to pay',
    title: 'IRS Failure-to-File vs Failure-to-Pay Penalties: How They Differ',
    seo_title: 'IRS Failure-to-File vs. Failure-to-Pay Penalty (5% vs. 0.5%)',
    seo_description: 'Compare IRS late-filing (5%/mo, max 25%) vs. late-payment (0.5%/mo, or 0.25% on payment plans) penalties, 60-day minimum penalty, interest, and relief options.',
    excerpt: 'The IRS charges 5% per month for filing late — ten times the 0.5% monthly late-payment rate. See exact penalty math, caps, and penalty-relief rules.',
    featured_image: '/images/guides/p2-04-late-file-vs-late-pay.jpg',
    featured_image_alt: 'Two vertical comparison bars contrasting the taller amber late-filing penalty with the shorter emerald late-payment penalty',
    reading_time: 7,
    is_featured: 0,
    content: `<p><strong>The IRS Failure-to-File penalty is normally 5% of unpaid tax per month (or partial month) late — ten times higher than the standard 0.5% monthly Failure-to-Pay penalty.</strong> Both penalties cap at 25% of unpaid tax, and when both apply in the same month, the combined total is capped at 5% (4.5% late filing + 0.5% late payment).</p>

${takeaways([
  '<strong>Failure-to-File (FTF):</strong> <strong>5%/month</strong> up to 25%. If more than <strong>60 days late</strong>, minimum penalty applies (adjusted annually — $525 for returns due after Dec 31, 2025, or 100% of tax owed, whichever is less).',
  '<strong>Failure-to-Pay (FTP):</strong> <strong>0.5%/month</strong> up to 25% — drops to <strong>0.25%/month</strong> with an approved installment agreement on a timely-filed return.',
  '<strong>Interest is separate:</strong> Daily compounding interest accrues on unpaid tax <em>and</em> penalties until paid in full.'
])}

<h2>Decision Flowchart: Which IRS Penalty Applies?</h2>
${flowDiagram(
  'IRS Late Filing vs. Late Payment Penalty Flowchart',
  [
    node('decision', 'Did You File by April 15 (or Valid Extension)?', 'Check submission timestamp / postmark.'),
    arrow(),
    branch(
      'No Failure-to-File Penalty',
      'Check payment status next.',
      'Failure-to-File Applies (5%/mo)',
      'Up to 25% cap; minimum penalty applies if >60 days late.',
      'Yes — filed on time',
      'No — filed late'
    ),
    arrow(),
    node('decision', 'Did You Pay Full Tax by April 15?', 'Note: Extensions do NOT extend payment deadline.'),
    arrow(),
    branch(
      'No Late-Payment Penalty!',
      'Zero penalty and zero ongoing interest.',
      'Failure-to-Pay Applies (0.5%/mo)',
      'Drops to 0.25%/mo if enrolled in an approved installment agreement (timely return). Combined FTF+FTP in same month = 5%.',
      'Yes — paid in full',
      'No — balance unpaid'
    ),
    arrow(),
    node('action', 'Check Penalty Relief Eligibility', 'Ask about First-Time Abatement (clean 3-year compliance history) or Reasonable Cause relief if extraordinary circumstances occurred.')
  ],
  'Check whether you filed on time: filing on time eliminates the 5%/month failure-to-file penalty (and the 60-day minimum penalty). Next check whether you paid in full by April 15: unpaid balances incur 0.5%/month failure-to-pay (or 0.25%/month with an approved payment plan). Check First-Time Abatement or Reasonable Cause for potential penalty relief.'
)}

<h2>Side-by-Side Comparison &amp; Hypothetical Math ($2,000 Unpaid, 3 Months Late)</h2>
<div class="tc-table-wrap">
<table class="tc-table">
  <thead><tr><th>Scenario (Hypothetical $2,000 Tax Owed)</th><th>Late-Filing Penalty</th><th>Late-Payment Penalty</th><th>Total Penalties (excl. interest)</th></tr></thead>
  <tbody>
    <tr><td><strong>Filed on time, paid 3 months late (no plan)</strong></td><td>$0</td><td>3 × $10 (0.5%) = $30</td><td><strong>$30</strong></td></tr>
    <tr><td><strong>Filed on time, approved payment plan (3 mo)</strong></td><td>$0</td><td>3 × $5 (0.25%) = $15</td><td><strong>$15</strong></td></tr>
    <tr><td><strong>Filed AND paid 3 months late</strong></td><td>3 × $90 (4.5%) = $270</td><td>3 × $10 (0.5%) = $30</td><td><strong>$300</strong>*</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.8rem;color:#546669;">*Plus IRS interest compounding daily. Notice that because 3 months &gt; 60 days, if unpaid tax were smaller (say $400), the 60-day minimum failure-to-file penalty (100% of tax owed, capped at the annual statutory dollar minimum) would apply!</p>

<h2>Common Exceptions &amp; Penalty Relief</h2>
<ul>
  <li><strong>First-Time Abatement (FTA):</strong> You may qualify to waive one tax year’s FTF/FTP penalty if you filed all required returns, paid (or arranged to pay) tax owed, and had zero penalties during the prior 3 tax years.</li>
  <li><strong>Reasonable Cause:</strong> Serious illness, natural disasters, fire/casualty, or inability to obtain records despite ordinary care may qualify with written documentation.</li>
  <li><strong>Refund owed = $0 penalty:</strong> FTF and FTP percentages apply strictly to <em>unpaid tax</em> — if the IRS owes you a refund, filing late does not trigger these penalties (though waiting over 3 years forfeits the refund!).</li>
</ul>

<h2>Frequently Asked Questions</h2>
<h3>Does First-Time Abatement remove IRS interest too?</h3>
<p>Only interest charged <em>directly on the abated penalty</em> disappears — interest on the underlying unpaid tax itself remains due by law.</p>
<h3>Does filing an extension eliminate Failure-to-Pay?</h3>
<p>No — Form 4868 prevents Failure-to-File until October 15, 2027, not Failure-to-Pay after April 15.</p>
<h3>Can I request First-Time Abatement by phone?</h3>
<p>Yes — once your return is processed and the penalty is assessed, you can call the IRS number on your notice to request administrative FTA review.</p>
<h3>Where can I read the exact statutory rates?</h3>
<p>Check IRS.gov’s official <a href="https://www.irs.gov/payments/failure-to-file-penalty" target="_blank" rel="noopener">Failure to File Penalty</a> and <a href="https://www.irs.gov/payments/failure-to-pay-penalty" target="_blank" rel="noopener">Failure to Pay Penalty</a> pages.</p>

${nextSteps([
  { label: 'IRS Failure to File Penalty (Official)', url: 'https://www.irs.gov/payments/failure-to-file-penalty', external: true },
  { label: 'IRS Failure to Pay Penalty (Official)', url: 'https://www.irs.gov/payments/failure-to-pay-penalty', external: true },
  { label: 'IRS Penalty Relief Options', url: 'https://www.irs.gov/payments/penalty-relief', external: true },
  { label: 'IRS Payment Plans Pillar Guide', url: '/article/irs-payment-plan-installment-agreement' },
  { label: 'Filed Taxes but Can’t Pay in 2027?', url: '/article/file-taxes-but-cant-pay-irs-2027' }
])}
${editorialBox([
  { label: 'IRS: Failure to File Penalty', url: 'https://www.irs.gov/payments/failure-to-file-penalty' },
  { label: 'IRS: Failure to Pay Penalty', url: 'https://www.irs.gov/payments/failure-to-pay-penalty' },
  { label: 'IRS: Penalty Relief', url: 'https://www.irs.gov/payments/penalty-relief' }
])}`
  }
];
