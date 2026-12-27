/**
 * data/seo-articles-2027-part1.js
 * Articles 01–05 for the 2027 Filing Season (Tax Year 2026).
 * Strictly original editorial writing grounded in verified IRS.gov sources (reviewed Dec 27, 2026).
 * Honest attribution: Tax Clearance Editorial (no fake EA claims, no IRS affiliation).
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
  // 01 — UPDATE IN PLACE: /article/how-to-file-tax-extension-2025
  {
    order: 1,
    action: 'update',
    slug: 'how-to-file-tax-extension-2025',
    category_slug: 'tax-deadlines',
    primary_keyword: 'when are taxes due 2027; how to file tax extension 2027',
    title: 'When Are Taxes Due in 2027? Federal Tax Deadlines & Extensions',
    seo_title: 'When Are Taxes Due in 2027? Deadlines & Form 4868 Extension',
    seo_description: 'Most 2026 federal tax returns and payments are due April 15, 2027. Learn how Form 4868 extensions move the filing date to October 15, not the payment date.',
    excerpt: 'Most calendar-year 2026 federal returns and balances are due April 15, 2027. A timely extension gives you until October 15, 2027 to file — not to pay.',
    featured_image: '/images/guides/01-tax-deadlines-2027.jpg',
    featured_image_alt: 'Minimalist 2027 federal tax deadline calendar and horizontal timeline illustration in forest green, cream, and amber',
    reading_time: 6,
    is_featured: 1,
    sources: [
      { label: 'IRS: Pay Taxes on Time', url: 'https://www.irs.gov/payments/pay-taxes-on-time' },
      { label: 'IRS Form 4868 (PDF)', url: 'https://www.irs.gov/pub/irs-pdf/f4868.pdf' },
      { label: 'IRS: Get an Extension to File Your Tax Return', url: 'https://www.irs.gov/filing/get-an-extension-to-file-your-tax-return' }
    ],
    content: `<p><strong>Most calendar-year 2026 federal individual tax returns and any tax balances owed are due Thursday, April 15, 2027.</strong> Filing a timely extension normally gives you six extra months to submit your paperwork — until <strong>Friday, October 15, 2027</strong> — but it does <em>not</em> extend your deadline to pay what you owe.</p>
<p>Every spring, thousands of taxpayers request an extension thinking they can safely pay in October. That single misunderstanding triggers failure-to-pay penalties and daily compounding interest starting right after April 15. Below is the plain-English timeline, how Form 4868 works, and what to do if you cannot pay in full.</p>

${ctaMid('Planning your 2027 filing calendar?', 'Build a custom checklist for your exact forms (W-2, 1099, credits) and track every deadline in one calm dashboard.', '/deadlines', 'Open the interactive IRS deadline calendar →')}

<h2>2027 Federal Tax Deadline Timeline (Tax Year 2026)</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.75rem;">Date</th><th style="padding:0.65rem 0.75rem;">Milestone</th><th style="padding:0.65rem 0.75rem;">Who It Applies To</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;white-space:nowrap;">Jan 15, 2027</td><td style="padding:0.65rem 0.75rem;">Final Q4 2026 estimated tax payment</td><td style="padding:0.65rem 0.75rem;">Self-employed, investors, or filers owing estimated tax</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;font-weight:700;white-space:nowrap;">Not yet announced</td><td style="padding:0.65rem 0.75rem;">IRS 2027 e-file opening day</td><td style="padding:0.65rem 0.75rem;">All federal e-filers (IRS announces separately in January)</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;white-space:nowrap;">Feb 1, 2027</td><td style="padding:0.65rem 0.75rem;">Employer W-2 &amp; certain 1099 furnishing date</td><td style="padding:0.65rem 0.75rem;">Shifted from Sunday Jan 31 to Monday Feb 1, 2027</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;font-weight:700;white-space:nowrap;">Apr 15, 2027</td><td style="padding:0.65rem 0.75rem;">Form 1040 filing, payment, and extension deadline</td><td style="padding:0.65rem 0.75rem;">Most calendar-year U.S. individual taxpayers</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;white-space:nowrap;">Jun 15, 2027</td><td style="padding:0.65rem 0.75rem;">Automatic 2-month extension (if living/working abroad)</td><td style="padding:0.65rem 0.75rem;">Qualifying U.S. citizens &amp; residents living outside the U.S.</td></tr>
    <tr><td style="padding:0.65rem 0.75rem;font-weight:700;white-space:nowrap;">Oct 15, 2027</td><td style="padding:0.65rem 0.75rem;">Extended Form 1040 filing deadline</td><td style="padding:0.65rem 0.75rem;">Taxpayers with a valid Form 4868 extension</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.84rem;color:#4B5E61;"><strong>Special note on filing opening date:</strong> As of December 27, 2026, the IRS has not yet announced the official first day it will begin accepting 2026 returns electronically. Watch our <a href="/irs-updates">IRS-only updates hub</a> for the official announcement.</p>

<h2>Ordinary Deadlines vs. Disaster Relief &amp; Special Exceptions</h2>
<p>While April 15, 2027 governs most households, federal law provides different dates in specific situations:</p>
<ul>
  <li><strong>Federally declared disasters:</strong> When FEMA designates a disaster area, the IRS often postpones both filing <em>and</em> payment deadlines for affected individuals and businesses. Always verify your county on IRS disaster relief announcements.</li>
  <li><strong>U.S. citizens &amp; residents living abroad:</strong> If your main place of business or abode is outside the United States and Puerto Rico on April 15, 2027, you generally receive an automatic two-month filing extension to June 15, 2027 (interest still accrues on unpaid tax after April 15).</li>
  <li><strong>Active-duty military in combat zones:</strong> Service members serving in qualifying combat zones receive automatic deadline extensions tied to the duration of service plus 180 days.</li>
</ul>

<h2>How to File a 2027 Tax Extension (Two Ways)</h2>
<h3>Option 1: Pay Online and Mark It as an Extension</h3>
<p>The fastest method requires no separate form. When you submit any payment through an official IRS electronic payment option (such as IRS Direct Pay) and designate the reason as <strong>“Extension”</strong> for tax year 2026 on or before April 15, 2027, the IRS automatically records your extension request.</p>

<h3>Option 2: Submit Form 4868</h3>
<p>You can e-file <a href="https://www.irs.gov/pub/irs-pdf/f4868.pdf" target="_blank" rel="noopener">Form 4868</a> using Free File, commercial software, or a tax professional — or mail the paper form postmarked by April 15, 2027. Be sure to enter a reasonable estimate of your 2026 total tax, withholding, and remaining balance due; the IRS can invalidate an extension if your estimate is not properly calculated.</p>

<h2>How to Estimate Your Balance Due Before April 15</h2>
<p>Use your W-2s, year-end 1099s, and bank statements to plug rough totals into our <a href="/tools#bracket">free 2026 federal tax calculator</a>. Remember the basic formula: <strong>(Total Payments + Refundable Credits) − Total Tax</strong>. If that result is negative, pay as much as you reasonably can by April 15 to shrink interest and penalties.</p>

<h2>What If You Cannot Pay in Full?</h2>
<p><strong>Still file your return or extension on time.</strong> The failure-to-file penalty is normally much steeper than the failure-to-pay penalty (generally 5% per month versus 0.5% per month of unpaid tax, subject to caps). Once you file, you can apply for an IRS short-term payment plan or long-term installment agreement to pay over time.</p>

<h2>Common Mistakes to Avoid</h2>
<ul>
  <li>Assuming an extension delays IRA/HSA contribution deadlines (2026 IRA contributions are generally due April 15, 2027 — not October 15).</li>
  <li>Forgetting state tax extensions — many states accept federal extensions only if you owe zero state tax; others require a separate state form.</li>
  <li>Waiting until 11:55 p.m. on April 15 to troubleshoot an e-file login or bank routing number.</li>
</ul>

<h2>Frequently Asked Questions</h2>
<h3>Does filing an extension increase my chance of an IRS audit?</h3>
<p>No. Millions of taxpayers request Form 4868 extensions every year, and the IRS encourages filing an extension rather than rushing out an inaccurate return.</p>
<h3>Can I pay $1 online to get an automatic extension?</h3>
<p>Paying online as an extension grants the filing extension, but any unpaid balance after April 15 still accrues interest and potential failure-to-pay penalties. Pay as close to your real balance due as you can.</p>
<h3>Should I read the full first-time filing checklist too?</h3>
<p>Yes — if you are organizing W-2 and side income together, start with our <a href="/article/how-to-file-taxes-first-time-2027-checklist">2027 First-Time Filing Checklist</a> and check <a href="/article/january-15-2027-estimated-tax-deadline">whether you owe the January 15, 2027 estimated tax payment</a>.</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS: Pay Taxes on Time', url: 'https://www.irs.gov/payments/pay-taxes-on-time' },
  { label: 'IRS Form 4868 (PDF)', url: 'https://www.irs.gov/pub/irs-pdf/f4868.pdf' },
  { label: 'IRS: Get an Extension to File Your Tax Return', url: 'https://www.irs.gov/filing/get-an-extension-to-file-your-tax-return' }
])}`
  },

  // 02 — UPDATE IN PLACE: /article/where-is-my-tax-refund
  {
    order: 2,
    action: 'update',
    slug: 'where-is-my-tax-refund',
    category_slug: 'tax-filing-tips',
    primary_keyword: "where's my refund 2027; IRS refund status; why is my tax refund delayed",
    title: 'Where Is My Tax Refund in 2027? How to Check Your IRS Refund Status',
    seo_title: "Where's My Refund 2027? Official IRS Refund Status Guide",
    seo_description: 'Track your 2026 tax return refund safely on IRS.gov in 2027. Learn the 3 status stages, EITC/ACTC mid-February hold, and why refunds get delayed.',
    excerpt: 'Check your federal refund safely using the official IRS Where’s My Refund? tool. Learn the 3 processing stages, PATH Act mid-February holds, and common delay causes.',
    featured_image: '/images/guides/02-refund-status-2027.jpg',
    featured_image_alt: 'Minimalist three-step horizontal refund progress illustration with privacy shield icon in forest green, cream, and amber',
    reading_time: 6,
    is_featured: 1,
    sources: [
      { label: 'IRS: About Where’s My Refund?', url: 'https://www.irs.gov/refunds/about-wheres-my-refund' },
      { label: 'IRS: Refunds (Official Tracker)', url: 'https://www.irs.gov/refunds' },
      { label: 'IRS: EITC & ACTC Refund Timing', url: 'https://www.irs.gov/credits-deductions/individuals/earned-income-tax-credit/when-to-expect-your-refund-if-you-claimed-the-earned-income-tax-credit-or-additional-child-tax-credit' }
    ],
    content: `<p><strong>The only safe, official way to check your 2027 federal tax refund status is directly through the IRS <a href="https://www.irs.gov/refunds" target="_blank" rel="noopener">Where’s My Refund?</a> tool or the official IRS2Go mobile app.</strong> Status for a current-year electronically filed return generally appears about <strong>24 hours</strong> after IRS acceptance (about 3 days for prior-year e-files and roughly 4 weeks for paper returns).</p>
<p><strong>Privacy notice:</strong> Tax Clearance is an independent educational guide. We do <em>not</em> have access to IRS taxpayer records, never ask for your Social Security number or bank details, and cannot guarantee a specific refund date. Use only IRS.gov to look up personal refund status.</p>

${ctaMid('Haven’t filed yet?', 'Estimate your federal refund or balance due from total payments (including refundable credits) minus total tax — privately in your browser.', '/diy/estimate-tax-refund', 'See the federal refund formula & estimator →')}

<h2>What You Need Before Checking IRS.gov</h2>
<p>The IRS tracker only asks for three exact items from your submitted Form 1040 (never your bank password or credit card):</p>
<ul>
  <li>Your <strong>Social Security number (SSN)</strong> or Individual Taxpayer Identification Number (ITIN)</li>
  <li>Your exact <strong>filing status</strong> (Single, Married Filing Jointly, Head of Household, etc.)</li>
  <li>The <strong>exact whole-dollar refund amount</strong> shown on your return</li>
</ul>

<h2>Privacy-Safe 3-Stage Refund Timeline</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.75rem;">Stage</th><th style="padding:0.65rem 0.75rem;">IRS Status Message</th><th style="padding:0.65rem 0.75rem;">What It Actually Means</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;font-weight:700;">Stage 1</td><td style="padding:0.65rem 0.75rem;">Return Received</td><td style="padding:0.65rem 0.75rem;">The IRS has your return and is actively processing it.</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;font-weight:700;">Stage 2</td><td style="padding:0.65rem 0.75rem;">Refund Approved</td><td style="padding:0.65rem 0.75rem;">Your return cleared checks and the IRS scheduled a specific send date.</td></tr>
    <tr><td style="padding:0.65rem 0.75rem;font-weight:700;">Stage 3</td><td style="padding:0.65rem 0.75rem;">Refund Sent</td><td style="padding:0.65rem 0.75rem;">Direct deposit was transmitted to your bank (or a paper check was mailed). Banks can take a few business days to post funds.</td></tr>
  </tbody>
</table>
</div>
<p>The tool updates once every 24 hours, usually overnight — checking multiple times in a single afternoon will not show new information.</p>

<h2>Why Early EITC &amp; ACTC Refunds Wait Until Mid-February</h2>
<p>Under federal law (the PATH Act), the IRS cannot issue refunds on returns claiming the <strong>Earned Income Tax Credit (EITC)</strong> or the <strong>Additional Child Tax Credit (ACTC)</strong> before <strong>mid-February</strong>. This legal hold covers your <em>entire</em> refund — not just the credit portion — to give the IRS extra time to match employer W-2s and prevent fraud.</p>
<p>For 2027, check the IRS’s <a href="https://www.irs.gov/credits-deductions/individuals/earned-income-tax-credit/when-to-expect-your-refund-if-you-claimed-the-earned-income-tax-credit-or-additional-child-tax-credit" target="_blank" rel="noopener">official EITC/ACTC refund timing page</a> once the 2027 filing season opens for the exact projected date — historically early March for most error-free direct-deposit returns.</p>

<h2>6 Common Reasons a Tax Refund Is Delayed</h2>
<ol>
  <li><strong>Paper filing or mailed checks:</strong> Paper returns require manual handling and can take several extra weeks compared with e-file plus direct deposit.</li>
  <li><strong>Identity verification letters (5071C / 4883C):</strong> If the IRS flags potential identity theft, it pauses processing until you verify. Decode any notice in our <a href="/tools#notices">IRS Notice Decoder</a>.</li>
  <li><strong>Name, SSN, or dependent mismatches:</strong> A typo or unclaimed recent name change forces manual review.</li>
  <li><strong>Missing forms or Schedule errors:</strong> Leaving off a 1099-B, 1095-A (Marketplace health insurance), or Form 8962 stops processing.</li>
  <li><strong>Amended returns (Form 1040-X):</strong> Amended returns follow a separate IRS tracker and take substantially longer than original e-files.</li>
  <li><strong>Refund offsets:</strong> Past-due federal debts, state income taxes, or child support can reduce a refund before deposit (Treasury sends a notice explaining any offset).</li>
</ol>

<h2>Frequently Asked Questions</h2>
<h3>Should I call the IRS if it has been 10 days?</h3>
<p>Generally no. The IRS asks taxpayers to wait at least <strong>21 days</strong> after e-filing (or 6 weeks after mailing a paper return) — and only call when Where’s My Refund? specifically instructs you to contact them.</p>
<h3>Can a third-party website speed up my IRS refund?</h3>
<p>No website, app, or preparer can speed up IRS processing. Be wary of any site promising instant IRS status lookups or asking for fees to check your refund.</p>
<h3>What if my employer never sent my W-2?</h3>
<p>Follow our step-by-step <a href="/article/missing-w2-2027-what-to-do-before-filing">missing W-2 guide</a> before rushing to file an incomplete return — filing with guessed wages often creates much longer refund delays.</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS: About Where’s My Refund?', url: 'https://www.irs.gov/refunds/about-wheres-my-refund' },
  { label: 'IRS: Refunds (Official Tracker)', url: 'https://www.irs.gov/refunds' },
  { label: 'IRS: EITC & ACTC Refund Timing', url: 'https://www.irs.gov/credits-deductions/individuals/earned-income-tax-credit/when-to-expect-your-refund-if-you-claimed-the-earned-income-tax-credit-or-additional-child-tax-credit' }
])}`
  },

  // 03 — UPDATE IN PLACE: /article/how-to-file-taxes-free-irs-free-file
  {
    order: 3,
    action: 'update',
    slug: 'how-to-file-taxes-free-irs-free-file',
    category_slug: 'tax-filing-tips',
    primary_keyword: 'file taxes free 2027; IRS Free File eligibility; free federal tax filing',
    title: 'How to File Your Taxes for Free in 2027: IRS Free File Explained',
    seo_title: 'How to File Taxes Free in 2027: IRS Free File ($95k Limit)',
    seo_description: 'Compare IRS Free File Guided Software ($95,000 AGI limit for 2027 season), Fillable Forms, and commercial $0 filing options — plus state-return fee rules.',
    excerpt: 'IRS Free File covers AGI up to $95,000 for the 2027 filing season (2026 returns), plus Fillable Forms with no income cap. Learn how to avoid surprise upsells.',
    featured_image: '/images/guides/03-free-file-2027.jpg',
    featured_image_alt: 'Minimalist side-by-side comparison of three free federal tax filing option cards above a clean laptop silhouette',
    reading_time: 6,
    is_featured: 0,
    sources: [
      { label: 'IRS: Free File — Do Your Taxes for Free', url: 'https://www.irs.gov/e-file-do-your-taxes-for-free' }
    ],
    content: `<p><strong>Most U.S. households can e-file their 2026 federal tax return for $0 in 2027 — without hitting a paywall halfway through.</strong> The official <a href="https://www.irs.gov/e-file-do-your-taxes-for-free" target="_blank" rel="noopener">IRS Free File</a> program offers guided partner software for taxpayers with an Adjusted Gross Income (AGI) of <strong>$95,000 or less</strong>, and electronic Fillable Forms with no income cap.</p>
<p><strong>Current availability (checked December 27, 2026):</strong> IRS Free File notes that the program is temporarily closed between seasons and reopens in <strong>January 2027</strong>. Recheck IRS.gov when the season opens, as individual partners finalize their exact state and form rules then. Tax Clearance is an independent educational guide — not IRS Free File and not e-filing software.</p>

${ctaMid('Not sure which $0 option fits your forms?', 'Run our quick readiness wizard to check free filing eligibility and compare neutral federal/state software options.', '/diy/free-tax-filing-eligibility', 'Check free tax filing eligibility →')}

<h2>IRS Free File Guided Software vs. Fillable Forms vs. Commercial “Free” Tiers</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.88rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.7rem;">Option</th><th style="padding:0.65rem 0.7rem;">Income Rule</th><th style="padding:0.65rem 0.7rem;">Federal Cost</th><th style="padding:0.65rem 0.7rem;">State Cost &amp; Key Limits</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.7rem;font-weight:700;">IRS Free File Guided</td><td style="padding:0.65rem 0.7rem;">AGI ≤ $95,000</td><td style="padding:0.65rem 0.7rem;">$0</td><td style="padding:0.65rem 0.7rem;">Some partners include free state filing; each partner sets age, state, or military rules.</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.7rem;font-weight:700;">Free File Fillable Forms</td><td style="padding:0.65rem 0.7rem;">No income cap</td><td style="padding:0.65rem 0.7rem;">$0</td><td style="padding:0.65rem 0.7rem;">No state returns; minimal step-by-step guidance — best if comfortable with IRS forms.</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.7rem;font-weight:700;">VITA / TCE (In-Person)</td><td style="padding:0.65rem 0.7rem;">VITA guidelines vary; TCE 60+</td><td style="padding:0.65rem 0.7rem;">$0</td><td style="padding:0.65rem 0.7rem;">IRS-certified volunteer prep; site capacity and return scope are not guaranteed.</td></tr>
    <tr><td style="padding:0.65rem 0.7rem;font-weight:700;">Commercial “Free” Tiers</td><td style="padding:0.65rem 0.7rem;">No cap (form-limited)</td><td style="padding:0.65rem 0.7rem;">$0 simple</td><td style="padding:0.65rem 0.7rem;">State fees vary; many upgrade you if you add Schedule C (1099-NEC), investments, or itemizing.</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.84rem;color:#4B5E61;"><strong>Program status reminder:</strong> IRS Direct File is discontinued for the 2026–2027 filing season. Compare current active options on our <a href="/file-your-own-taxes#wizard">DIY Filing Hub</a>.</p>

<h2>Crucial Tip: Always Start at IRS.gov — Not a Partner’s Homepage</h2>
<p>If you click straight onto a commercial tax company’s website from a search ad, you usually land on their <em>retail</em> product — not the IRS Free File partner version. That can trigger unexpected upgrade prompts for basic forms or state returns.</p>
<p>To lock in the negotiated IRS Free File offer, always begin at <a href="https://www.irs.gov/e-file-do-your-taxes-for-free" target="_blank" rel="noopener">IRS.gov/e-file-do-your-taxes-for-free</a> and follow the official Browse All Offers / Guided Software link into the participating partner.</p>

<h2>How AGI Eligibility Works (Program Cap vs. Partner Conditions)</h2>
<p>The <strong>$95,000 AGI ceiling</strong> is the overall IRS program limit — it does not mean every single partner accepts every filer earning $95,000. Each partner adds its own eligibility filters, such as:</p>
<ul>
  <li><strong>Age limits</strong> (for example, certain free state/federal partners cap age unless active-duty military)</li>
  <li><strong>State residency</strong> (not every partner participates in free state returns for every state)</li>
  <li><strong>Form availability</strong> (double-check support for Schedule C, Schedule D, or Schedule 1-A before typing in all your numbers)</li>
</ul>

<h2>Step-by-Step: Getting Ready Before Free File Opens</h2>
<ol>
  <li>Gather W-2s, 1099s, 1098s, and last year’s Form 1040 (you’ll need your prior-year AGI to e-file).</li>
  <li>Estimate your rough AGI — remember W-2 Box 1 already excludes pre-tax payroll 401(k) and HSA deductions.</li>
  <li>Review our <a href="/article/standard-deduction-2025">2026 standard vs. itemized deduction guide</a> and <a href="/article/how-to-file-taxes-first-time-2027-checklist">first-time filing checklist</a> so you know which schedules you need.</li>
  <li>Visit IRS.gov once Free File opens in January 2027 and confirm both federal <em>and</em> state costs before submitting.</li>
</ol>

<h2>Frequently Asked Questions</h2>
<h3>Is IRS Free File safe to use?</h3>
<p>Yes. Participating companies must meet IRS security and privacy standards, and they are barred from using your Free File return data for marketing unrelated products without your explicit consent.</p>
<h3>What if I earned over $95,000 AGI?</h3>
<p>You can still e-file federally for $0 using IRS Free File Fillable Forms, or compare low-cost commercial providers that do not lock Schedule C or investments behind expensive tiers.</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS: Free File — Do Your Taxes for Free', url: 'https://www.irs.gov/e-file-do-your-taxes-for-free' }
])}`
  },

  // 04 — UPDATE IN PLACE: /article/standard-deduction-2025
  {
    order: 4,
    action: 'update',
    slug: 'standard-deduction-2025',
    category_slug: 'tax-deductions',
    primary_keyword: '2026 standard deduction; 2027 tax filing standard deduction; standard vs itemized deduction',
    title: '2026 Standard Deduction vs. Itemized Deductions: Which Should You Choose?',
    seo_title: '2026 Standard Deduction vs. Itemized: Exact Amounts (2027 Filing)',
    seo_description: 'Compare 2026 standard deductions ($16,100 single, $32,200 MFJ/QSS, $24,150 HOH) vs. itemizing on Schedule A, plus how Schedule 1-A stacks separately.',
    excerpt: 'For tax year 2026 (filed in 2027), the basic standard deduction is $16,100 single/MFS, $32,200 MFJ/QSS, and $24,150 HOH. See when itemizing on Schedule A wins.',
    featured_image: '/images/guides/04-standard-vs-itemized-2026.jpg',
    featured_image_alt: 'Minimalist balance scale weighing the standard deduction against stacked itemized deduction blocks in green, mint, and amber',
    reading_time: 7,
    is_featured: 0,
    sources: [
      { label: 'IRS IRB 2025-45 (Rev. Proc. 2025-32)', url: 'https://www.irs.gov/irb/2025-45_IRB' },
      { label: 'IRS Topic No. 501: Should I Itemize?', url: 'https://www.irs.gov/taxtopics/tc501' },
      { label: 'IRS: About Schedule A (Form 1040)', url: 'https://www.irs.gov/forms-pubs/about-schedule-a-form-1040' }
    ],
    content: `<p><strong>For tax year 2026 (the return you file in spring 2027), the basic standard deduction is $16,100 for Single and Married Filing Separately, $32,200 for Married Filing Jointly and Qualifying Surviving Spouse, and $24,150 for Head of Household.</strong> In general, you choose whichever is larger: your standard deduction or your total eligible itemized deductions on <a href="https://www.irs.gov/forms-pubs/about-schedule-a-form-1040" target="_blank" rel="noopener">Schedule A</a>.</p>
<p>Itemizing is not automatically better — it only lowers your federal tax bill when your qualifying Schedule A expenses exceed the standard deduction for your filing status (with one important exception for Married Filing Separately filers explained below).</p>

${ctaMid('Want to run your real numbers?', 'Compare the 2026 standard deduction against your mortgage interest, SALT, and charitable receipts privately in seconds.', '/tools#deduction', 'Open Standard vs. Itemized Calculator →')}

<h2>2026 Basic Standard Deduction Amounts (Rev. Proc. 2025-32)</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.75rem;">Filing Status</th><th style="padding:0.65rem 0.75rem;">Basic 2026 Amount</th><th style="padding:0.65rem 0.75rem;">Additional Age 65+ or Blind (per condition)</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;">Single</td><td style="padding:0.65rem 0.75rem;font-weight:700;">$16,100</td><td style="padding:0.65rem 0.75rem;">+$2,050</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;">Married Filing Jointly (MFJ)</td><td style="padding:0.65rem 0.75rem;font-weight:700;">$32,200</td><td style="padding:0.65rem 0.75rem;">+$1,650</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.75rem;">Qualifying Surviving Spouse (QSS)</td><td style="padding:0.65rem 0.75rem;font-weight:700;">$32,200</td><td style="padding:0.65rem 0.75rem;">+$1,650</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.75rem;">Head of Household (HOH)</td><td style="padding:0.65rem 0.75rem;font-weight:700;">$24,150</td><td style="padding:0.65rem 0.75rem;">+$2,050</td></tr>
    <tr><td style="padding:0.65rem 0.75rem;">Married Filing Separately (MFS)</td><td style="padding:0.65rem 0.75rem;font-weight:700;">$16,100</td><td style="padding:0.65rem 0.75rem;">+$1,650</td></tr>
  </tbody>
</table>
</div>
<p style="font-size:0.84rem;color:#4B5E61;"><strong>Separate from the standard deduction:</strong> For 2025–2028, eligible taxpayers age 65+ may also qualify for an <em>enhanced senior deduction</em> (up to $6,000 per eligible individual, subject to income phaseouts) claimed on <strong>Schedule 1-A</strong> — alongside tips, qualified overtime premium, and eligible car-loan interest. Because Schedule 1-A sits separately below AGI, you can claim it whether you take the standard deduction <em>or</em> itemize.</p>

<h2>What Counts on Schedule A (Itemized Deductions)?</h2>
<ul>
  <li><strong>State and local taxes (SALT):</strong> State/local income or sales tax plus property taxes, subject to the annual SALT deduction cap and high-income phaseout rules. Verify your exact cap calculation inside our deduction calculator before assuming all property taxes count.</li>
  <li><strong>Mortgage interest:</strong> Qualified interest on your primary (and eligible second) home within federal acquisition-debt limits.</li>
  <li><strong>Eligible charitable contributions:</strong> Cash and non-cash donations to qualifying 501(c)(3) charities, backed by written receipts.</li>
  <li><strong>Medical and dental expenses:</strong> Only the portion of unreimbursed qualifying expenses exceeding <strong>7.5% of your AGI</strong> counts.</li>
</ul>

<h2>When You <em>Must</em> Itemize (Special Rules)</h2>
<p>According to <a href="https://www.irs.gov/taxtopics/tc501" target="_blank" rel="noopener">IRS Topic No. 501</a>, certain filers cannot take the standard deduction at all — most commonly a <strong>Married Filing Separately</strong> spouse when the other spouse itemizes deductions. Nonresident aliens and dual-status filers also generally face standard-deduction restrictions.</p>

<h2>Two Hypothetical Examples</h2>
<h3>Example A: Single Renter (Standard Deduction Wins)</h3>
<p>Alex is Single, under 65, paid $7,500 in state income taxes and donated $1,200 to charity ($8,700 itemized total). Because $8,700 is well below the <strong>$16,100</strong> standard deduction, Alex takes the standard deduction — saving tax on $7,400 more income than itemizing would.</p>
<h3>Example B: Married Homeowner in a High-Tax State (Itemizing Wins)</h3>
<p>Maya and Jordan file jointly, paid $19,000 in qualifying state/property taxes, $15,500 in eligible mortgage interest, and $3,500 to qualifying charities ($38,000 itemized total). Because $38,000 beats the <strong>$32,200</strong> MFJ standard deduction by $5,800, itemizing on Schedule A lowers their federal taxable income.</p>

<h2>Frequently Asked Questions</h2>
<h3>Can I claim the overtime deduction if I take the standard deduction?</h3>
<p>Yes — qualifying overtime premium is claimed separately on Schedule 1-A, not Schedule A. Read our <a href="/article/overtime-tax-deduction-irs-guidance-2026">2026 overtime deduction guide</a>.</p>
<h3>Are the 2027 standard deductions the same as 2026?</h3>
<p>No. The amounts above apply to tax year 2026 (filed in 2027). IRS Rev. Proc. 2026-35 sets slightly higher inflation-adjusted standard deductions for tax year 2027 (filed in 2028).</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS IRB 2025-45 (Rev. Proc. 2025-32)', url: 'https://www.irs.gov/irb/2025-45_IRB' },
  { label: 'IRS Topic No. 501: Should I Itemize?', url: 'https://www.irs.gov/taxtopics/tc501' },
  { label: 'IRS: About Schedule A (Form 1040)', url: 'https://www.irs.gov/forms-pubs/about-schedule-a-form-1040' }
])}`
  },

  // 05 — UPDATE IN PLACE: /article/child-tax-credit-rules-2024
  {
    order: 5,
    action: 'update',
    slug: 'child-tax-credit-rules-2024',
    category_slug: 'tax-credits',
    primary_keyword: 'child tax credit 2026; child tax credit 2027 filing; additional child tax credit',
    title: 'Child Tax Credit in 2026: Can I Claim It on My 2027 Return?',
    seo_title: '2026 Child Tax Credit: $2,200 Limit & Rules (2027 Filing)',
    seo_description: 'Verify 2026 Child Tax Credit rules for your 2027 return: up to $2,200 per child, up to $1,700 refundable ACTC, SSN rules, phaseouts, and Schedule 8812.',
    excerpt: 'For tax year 2026 (filed in 2027), the Child Tax Credit offers up to $2,200 per qualifying child, with up to $1,700 refundable via ACTC. Check all eligibility rules.',
    featured_image: '/images/guides/05-child-tax-credit-2026.jpg',
    featured_image_alt: 'Warm abstract emerald house silhouette with branching eligibility dots representing the 2026 Child Tax Credit',
    reading_time: 7,
    is_featured: 0,
    sources: [
      { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
      { label: 'IRS: Refundable Tax Credits', url: 'https://www.irs.gov/credits-deductions/individuals/refundable-tax-credits' },
      { label: 'IRS IRB 2025-45', url: 'https://www.irs.gov/irb/2025-45_IRB' },
      { label: 'IRS: About Schedule 8812 (Form 1040)', url: 'https://www.irs.gov/forms-pubs/about-schedule-8812-form-1040' }
    ],
    content: `<p><strong>For tax year 2026 (the return you file in 2027), the federal Child Tax Credit (CTC) provides up to $2,200 per qualifying child under age 17, and up to $1,700 per child may be refundable as the Additional Child Tax Credit (ACTC).</strong> Not every child qualifies automatically — age, residency, support, income phaseouts, and strict Social Security number rules all apply.</p>
<p>Note the year distinction: these rules cover <strong>tax year 2026 returns filed in spring 2027</strong>. Future tax year 2027 limits (filed in 2028) are indexed separately under IRS guidance.</p>

${ctaMid('Estimate credits alongside your federal tax', 'Model your Child Tax Credit, phaseout, and refundable ACTC estimate privately in your browser.', '/tools#credits', 'Open CTC, Tips & OT Calculator →')}

<h2>Quick Eligibility Decision Tree (Tax Year 2026)</h2>
<div style="overflow-x:auto;margin:1rem 0 1.4rem;">
<table style="width:100%;border-collapse:collapse;font-size:0.89rem;">
  <thead><tr style="background:#0F4C45;color:#fff;text-align:left;"><th style="padding:0.65rem 0.7rem;">Check</th><th style="padding:0.65rem 0.7rem;">Must Be True for 2026 CTC</th></tr></thead>
  <tbody>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.7rem;font-weight:700;">1. Age</td><td style="padding:0.65rem 0.7rem;">Under age 17 at the end of 2026 (born in 2010 or later).</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.7rem;font-weight:700;">2. Relationship &amp; Residency</td><td style="padding:0.65rem 0.7rem;">Eligible child/stepchild/sibling/descendant who lived with you for more than half of 2026 (limited exceptions apply).</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;"><td style="padding:0.65rem 0.7rem;font-weight:700;">3. Support &amp; Dependency</td><td style="padding:0.65rem 0.7rem;">Did not provide more than half of their own support, and is properly claimed as your dependent (no joint return with spouse except limited refund claims).</td></tr>
    <tr style="border-bottom:1px solid #E5E3DC;background:#FAF9F6;"><td style="padding:0.65rem 0.7rem;font-weight:700;">4. Citizenship &amp; SSN</td><td style="padding:0.65rem 0.7rem;">U.S. citizen, U.S. national, or U.S. resident alien. Both the child <strong>and</strong> the filer (or at least one spouse on a joint return) must have a valid work-authorized SSN issued by the return’s due date (including extensions).</td></tr>
    <tr><td style="padding:0.65rem 0.7rem;font-weight:700;">5. Income Phaseout</td><td style="padding:0.65rem 0.7rem;">Full credit up to <strong>$200,000 MAGI</strong> ($400,000 MFJ). Reduced by $50 for each $1,000 (or fraction thereof) above the threshold.</td></tr>
  </tbody>
</table>
</div>

<h2>Nonrefundable CTC vs. Refundable ACTC</h2>
<p>First, the up-to-<strong>$2,200</strong> Child Tax Credit reduces the federal income tax you owe dollar for dollar. If your tax liability drops to $0 before using the full credit, you may be able to claim part of the remainder as the refundable <strong>Additional Child Tax Credit (ACTC)</strong> on <a href="https://www.irs.gov/forms-pubs/about-schedule-8812-form-1040" target="_blank" rel="noopener">Schedule 8812 (Form 1040)</a>:</p>
<ul>
  <li><strong>Refundable ceiling:</strong> Up to <strong>$1,700 per qualifying child</strong> for tax year 2026.</li>
  <li><strong>Earned income test:</strong> Generally requires more than $2,500 in earned income (generally calculated as 15% of earned income above $2,500, up to the ACTC cap).</li>
  <li><strong>Refund timing alert:</strong> Claiming ACTC triggers the federal mid-February PATH Act hold on your <em>entire</em> refund. Read our <a href="/article/where-is-my-tax-refund">2027 refund status guide</a> for details.</li>
</ul>

<h2>Watch for 2026 Schedule 3-A Requirements</h2>
<p>Check the final 2026 IRS Form 1040 and <a href="https://www.irs.gov/credits-deductions/individuals/refundable-tax-credits" target="_blank" rel="noopener">Refundable Tax Credits</a> guidance regarding <strong>Schedule 3-A</strong> when claiming refundable credits such as the ACTC alongside applicable 2026 rules. Always use updated 2027-season software or official final IRS instructions so required schedules are attached automatically.</p>

<h2>Hypothetical Example</h2>
<p>Suppose a Single parent earns $42,000 in W-2 wages, has one qualifying 8-year-old child with a valid SSN, and owes $2,900 in federal income tax before credits. The full $2,200 credit drops tax owed to $700. Because the entire credit was absorbed by tax liability, none is left to claim as ACTC (and refund vs. balance due still depends on W-2 Box 2 withholding).</p>

<h2>Frequently Asked Questions</h2>
<h3>What if my child turned 17 during 2026?</h3>
<p>They no longer qualify for the $2,200 Child Tax Credit — you may instead check eligibility for the nonrefundable Credit for Other Dependents (up to $500) on Schedule 8812.</p>
<h3>Can divorced or separated parents both claim the same child?</h3>
<p>No. Only one return can claim a child’s SSN for the credit. Claiming the same dependent twice triggers an e-file rejection.</p>

${ctaEnd()}
${editorialFooter([
  { label: 'IRS: Child Tax Credit', url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit' },
  { label: 'IRS: Refundable Tax Credits', url: 'https://www.irs.gov/credits-deductions/individuals/refundable-tax-credits' },
  { label: 'IRS IRB 2025-45', url: 'https://www.irs.gov/irb/2025-45_IRB' },
  { label: 'IRS: About Schedule 8812 (Form 1040)', url: 'https://www.irs.gov/forms-pubs/about-schedule-8812-form-1040' }
])}`
  }
];
