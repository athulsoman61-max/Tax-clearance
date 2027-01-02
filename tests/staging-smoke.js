/**
 * tests/staging-smoke.js
 * Spawns local Express server with local SQLite and verifies all critical routes,
 * security gates, feature flags, SEO redirects, robots.txt, and sitemap.xml.
 */
const { spawn } = require('child_process');

const PORT = '3095';
const BASE = `http://127.0.0.1:${PORT}`;
const env = {
  ...process.env,
  PORT,
  NODE_ENV: 'development',
  TURSO_DATABASE_URL: '',
  TURSO_AUTH_TOKEN: '',
  JWT_SECRET: 'local-staging-test-secret-key-123456'
};

const srv = spawn(process.execPath, ['server.js'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
let out = '', err = '';
srv.stdout.on('data', d => out += d.toString());
srv.stderr.on('data', d => err += d.toString());

async function run() {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(`${BASE}/robots.txt`); if (r.ok) { ready = true; break; } } catch {}
    await new Promise(r => setTimeout(r, 300));
  }
  if (!ready) {
    console.error('SERVER NOT READY', out, err);
    srv.kill();
    process.exit(1);
  }

  const checks = [
    ['/file-your-own-taxes', 200, h => h.includes('companionWizard') && h.includes('FAQPage') && h.includes('BreadcrumbList') && h.includes('Estimate your federal refund or balance due from your total payments (including refundable credits) and total tax.')],
    ['/news', 200, h => h.includes('Latest U.S. Tax News &amp; IRS Updates') && h.includes('CollectionPage') && h.includes('BreadcrumbList') && !/-row(&quot;|")&gt;/.test(h)],
    ['/tools', 200, h => h.includes('fcIncomeBasis') && h.includes('BreadcrumbList')],
    ['/irs-updates', 200, h => h.includes('Latest Verified IRS Updates') && h.includes('BreadcrumbList') && !/href="https?:\/\/([a-z0-9-]+\.)*(bea|bls|federalreserve|treasury)\.gov/i.test(h) && !/-row(&quot;|")&gt;/.test(h)],
    ['/my-filing-plan', 200, h => h.includes('noindex, nofollow') && h.includes('fpStageRail') && h.includes('Ask Tax Clearance')],
    ['/diy/free-tax-filing-eligibility', 200, h => h.includes('$95,000') && h.includes('FAQPage') && h.includes('not guaranteed')],
    ['/diy/how-to-file-w2', 200, h => h.includes('Box 2')],
    ['/diy/w2-and-1099-together', 200, h => h.includes('Schedule C')],
    ['/diy/estimate-tax-refund', 200, h => h.includes('Refund Formula') && h.includes('Schedule 1-A') && h.includes('Estimate your federal refund or balance due from your total payments (including refundable credits) and total tax.')],
    ['/diy/missing-w2', 200, h => h.includes('Form 4852')],
    ['/diy/documents-needed-to-file', 200, h => h.includes('1099-NEC')],
    ['/diy/form-1040-filing-guide', 200, h => h.includes('about-form-1040') && h.includes('Schedule 1-A')],
    ['/diy/common-e-file-rejection-reasons', 200, h => h.includes('IP PIN')],
    ['/', 200, h => {
      const iCta = h.indexOf('Start My Free Filing Plan');
      const iOrig = h.indexOf('Latest from Tax Clearance');
      const iPop = h.indexOf('Popular Tax Questions');
      const iNews = h.indexOf('Today in U.S. Taxes &amp; Finance');
      const origSec = h.slice(iOrig, iPop);
      const popSec = h.slice(iPop, iNews);
      const noDupes = !origSec.includes('skip-january-15-estimated-tax-payment-file-early-2027') && !origSec.includes('irs-payment-plan-installment-agreement') && !origSec.includes('1099-k-personal-items-sold-at-a-loss-2026');
      return iCta > 0 && iOrig > iCta && iPop > iOrig && iNews > iPop && noDupes && popSec.includes('View All 17 Tax Questions') && popSec.includes('Read Guide') && h.includes('editorial-grid') && h.includes('/2027-tax-filing-guide') && h.includes('/tax-questions') && h.includes('/tax-checkers') && h.includes('/css/main.css?v=17') && !/-row(&quot;|")&gt;/.test(h);
    }],
    ['/news', 200, h => h.includes('Latest U.S. Tax News &amp; IRS Updates') && h.includes('Interest Rates') && h.includes('Inflation') && h.includes('Jobs')],
    ['/news?category=Inflation', 200, h => h.includes('Inflation')],
    ['/api/news', 200, h => h.includes('"Interest Rates"') && h.includes('"meta"') && !h.includes('-row\\">')],
    ['/irs-updates', 200, h => h.includes('Latest Verified IRS Updates')],
    ['/tools', 200, h => h.includes('panel-gains') && h.includes('fcIncomeBasis') && h.includes('bcCarLoan') && h.includes('value="qss"')],
    ['/2027-tax-filing-guide', 200, h => h.includes('2027 Tax Filing Guide') && h.includes('CollectionPage') && h.includes('how-to-file-taxes-first-time-2027-checklist') && h.includes('missing-w2-2027-what-to-do-before-filing')],
    ['/article/how-to-file-tax-extension-2025', 200, h => h.includes('When Are Taxes Due in 2027?') && h.includes('Tax Clearance Editorial') && h.includes('01-tax-deadlines-2027.jpg')],
    ['/article/where-is-my-tax-refund', 200, h => h.includes('Where Is My Tax Refund in 2027?') && h.includes('02-refund-status-2027.jpg')],
    ['/article/how-to-file-taxes-free-irs-free-file', 200, h => h.includes('How to File Your Taxes for Free in 2027') && h.includes('$95,000') && h.includes('03-free-file-2027.jpg')],
    ['/article/standard-deduction-2025', 200, h => h.includes('2026 Standard Deduction vs. Itemized') && h.includes('$16,100') && h.includes('04-standard-vs-itemized-2026.jpg')],
    ['/article/child-tax-credit-rules-2024', 200, h => h.includes('Child Tax Credit in 2026') && h.includes('$2,200') && h.includes('05-child-tax-credit-2026.jpg')],
    ['/article/missing-w2-2027-what-to-do-before-filing', 200, h => h.includes('Missing Your W-2 in 2027?') && h.includes('Form 4852') && h.includes('06-missing-w2-2027.jpg')],
    ['/article/report-side-hustle-income-without-1099-nec-2026', 200, h => h.includes('No 1099-NEC?') && h.includes('$2,000') && h.includes('07-side-hustle-no-1099-nec.jpg')],
    ['/article/january-15-2027-estimated-tax-deadline', 200, h => h.includes('January 15, 2027 Estimated Tax Deadline') && h.includes('08-estimated-tax-jan-15-2027.jpg')],
    ['/article/overtime-tax-deduction-irs-guidance-2026', 200, h => h.includes('No Tax on Overtime in 2026') && h.includes('Schedule 1-A') && h.includes('09-overtime-deduction-2026.jpg')],
    ['/article/how-to-file-taxes-first-time-2027-checklist', 200, h => h.includes('First Time in 2027') && h.includes('10-first-time-filing-roadmap-2027.jpg') && h.includes('Build your free filing plan')],
    ['/tax-questions', 200, h => h.includes('Tax Questions Answered') && h.includes('CollectionPage') && h.includes('irs-payment-plan-installment-agreement') && h.includes('rental-property-improvements-depreciation-vs-deduct')],
    ['/tax-checkers', 200, h => h.includes('checker-fsa') && h.includes('checker-payment-plan') && h.includes('checker-hsa') && h.includes('checker-jan15') && h.includes('checker-age17') && h.includes('WebApplication') && h.includes('tax-checkers.js') && h.includes('data-lm-source="tax_checkers"')],
    ['/irs-forms', 200, h => h.includes('Form 8889') && h.includes('Notice CP523') && h.includes('CollectionPage') && h.includes('data-lm-source="irs_forms"')],
    ['/2026-tax-cheat-sheet', 200, h => h.includes('$16,100') && h.includes('$32,200') && h.includes('$7,500') && h.includes('$4,400') && h.includes('Rev. Proc. 2026-35') && h.includes('data-lm-source="cheat_sheet"')],
    ['/pro', 200, () => true],
    ['/home', 301, () => true],
    ['/article/qualifying-child-vs-qualifying-relative-irs-dependency-rules-2026', 301, () => true],
    ['/article/irs-payment-plan-installment-agreement', 200, h => h.includes('IRS Payment Plans in 2027') && h.includes('tc-flow') && h.includes('tc-flow-text-alt') && h.includes('$22')],
    ['/article/child-care-tax-credit-vs-fsa', 200, h => h.includes('$7,500') && h.includes('20%–50%') && h.includes('tc-flow') && !/up to 35% of/i.test(h)],
    ['/article/file-taxes-but-cant-pay-irs-2027', 200, h => h.includes('p2-01-cant-pay-irs-2027.jpg') && h.includes('tc-flow') && h.includes('CP14')],
    ['/article/irs-short-term-vs-long-term-payment-plan', 200, h => h.includes('p2-02-short-vs-long-term-plan.jpg') && h.includes('180 days') && h.includes('tc-flow')],
    ['/article/change-or-reinstate-irs-installment-agreement', 200, h => h.includes('p2-03-change-reinstate-plan.jpg') && h.includes('CP523') && h.includes('tc-flow')],
    ['/article/irs-failure-to-file-vs-failure-to-pay-penalty', 200, h => h.includes('p2-04-late-file-vs-late-pay.jpg') && h.includes('0.25%') && h.includes('tc-flow')],
    ['/article/qualifying-child-care-expenses-2026-tax-credit', 200, h => h.includes('p2-05-qualifying-childcare-2026.jpg') && h.includes('day camp') && h.includes('tc-flow')],
    ['/article/w2-box-10-dependent-care-benefits-form-2441', 200, h => h.includes('p2-06-w2-box-10-form-2441.jpg') && h.includes('$7,500') && h.includes('tc-flow')],
    ['/article/which-parent-claims-child-after-divorce-form-8332', 200, h => h.includes('p2-07-divorce-form-8332.jpg') && h.includes('Form 8332') && h.includes('tc-flow')],
    ['/article/report-gift-from-parents-on-tax-return', 200, h => h.includes('p2-08-gift-from-parents.jpg') && h.includes('Form 3520') && h.includes('tc-flow')],
    ['/article/1099-b-missing-cost-basis-stock-sales-2027', 200, h => h.includes('p2-09-1099-b-missing-basis.jpg') && h.includes('Form 8949') && h.includes('not</em> automatically mean') && h.includes('tc-flow')],
    ['/article/rental-property-improvements-depreciation-vs-deduct', 200, h => h.includes('p2-10-rental-improvements-depreciation.jpg') && h.includes('27.5') && h.includes('not every item costing under $2,500') && h.includes('tc-flow')],
    ['/e4b91c7d82a64f0593c1e7b2d5a846f9.txt', 200, h => h.trim() === 'e4b91c7d82a64f0593c1e7b2d5a846f9'],
    ['/article/skip-january-15-estimated-tax-payment-file-early-2027', 200, h => h.includes('February 1, 2027') && h.includes('tc-quick-answer') && h.includes('tc-toc') && h.includes('tc-timeline') && h.includes('p3-01-skip-jan-15-estimated-tax-2027.jpg') && !/<\/div>\s*,\s*<div/.test(h)],
    ['/article/1099-k-personal-items-sold-at-a-loss-2026', 200, h => h.includes('Schedule 1') && h.includes('tc-quick-answer') && h.includes('tc-flow') && h.includes('p3-02-1099-k-personal-loss-2026.jpg') && !/<\/div>\s*,\s*<div/.test(h)],
    ['/article/child-turned-17-child-tax-credit-2026', 200, h => h.includes('$2,200') && h.includes('$500') && h.includes('tc-quick-answer') && h.includes('tc-flow') && h.includes('p3-03-child-turned-17-ctc-2026.jpg')],
    ['/article/irs-refund-reduced-debt-offset-injured-spouse-2027', 200, h => h.includes('1-800-304-3107') && h.includes('Form 8379') && h.includes('tc-quick-answer') && h.includes('p3-04-refund-reduced-offset-8379.jpg')],
    ['/article/w2-box-12-code-w-hsa-form-8889-2026', 200, h => h.includes('$4,400') && h.includes('$8,750') && h.includes('Line 9') && h.includes('tc-quick-answer') && h.includes('p3-05-w2-box-12-code-w-hsa.jpg')],
    ['/education', 200, h => h.includes('IRS Notices &amp; Tax Issues') && h.includes('BreadcrumbList') && h.includes('/file-your-own-taxes')],
    ['/deadlines', 200, h => h.includes('resetChecklistBtn') && h.includes('BreadcrumbList')],
    ['/privacy', 200, h => h.includes('Privacy Policy') && h.includes('Ask Tax Clearance')],
    ['/terms', 200, h => h.includes('not affiliated with') && h.includes('$19/tax season')],
    ['/editorial-policy', 200, h => h.includes('verification rules') && h.includes('validation failures')],
    ['/affiliate-disclosure', 200, h => h.includes('Editorial Independence')],
    ['/api/tax-rules', 200, h => h.includes('2026') && h.includes('2027') && h.includes('form1099NecThreshold') && h.includes('schedule1A') && h.includes('"qss"')],
    ['/api/pro/entitlement', 200, h => h.includes('"priceSeason":19') && h.includes('"enabled":false')],
    ['/ads.txt', 404, () => true],
    ['/robots.txt', 200, h => h.includes('Disallow: /admin/') && h.includes('Disallow: /my-filing-plan')],
    ['/sitemap.xml', 200, h => {
      if (!h.includes('/file-your-own-taxes') || !h.includes('/news') || !h.includes('/tax-questions') || !h.includes('skip-january-15-estimated-tax-payment-file-early-2027') || !h.includes('w2-box-12-code-w-hsa-form-8889-2026') || h.includes('/my-filing-plan')) return false;
      if (h.includes('citizenship-work-authorization-question-1') || h.includes('world-cup-earnings-by-30-1') || h.includes('one-big-beautiful-bill-explained-2026-1')) return false;
      const lastmods = [...h.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map(m => m[1]);
      return lastmods.every(d => /^\d{4}-\d{2}-\d{2}$/.test(d));
    }],
    ['/rss.xml', 200, h => h.includes('<rss') && !h.includes('world-cup-earnings-by-30-1')],
    ['/admin/irs-updates', 302, () => true],
    ['/admin/fix-images', 302, () => true],
    ['/article/irs-draft-2026-form-1040-citizenship-work-authorization-question-1', 301, () => true],
    ['/article/irs-illegally-shared-taxpayer-data-ice-court-ruling-2026', 301, () => true],
    ['/article/us-tax-rules-may-cut-spains-50m-world-cup-earnings-by-30-1', 301, () => true],
    ['/article/one-big-beautiful-bill-explained-2026-1', 301, () => true],
    ['/article/diy-taxes-vs-hiring-tax-professional-guide-1', 301, () => true],
    ['/search?q=tax', 200, h => h.includes('noindex, follow')],
    ['/about', 200, h => !/Your Name, EA/.test(h)]
  ];

  let fails = 0;
  for (const [p, expected, fn] of checks) {
    const r = await fetch(BASE + p, { redirect: 'manual' });
    const body = await r.text();
    const ok = r.status === expected && fn(body);
    console.log(ok ? '  ✅' : '  ❌', r.status, p, expected !== r.status ? `(expected ${expected})` : '');
    if (!ok) fails++;
  }

  const wh = await fetch(`${BASE}/api/irs/ingest-email`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  const whOk = wh.status === 503;
  console.log(whOk ? '  ✅' : '  ❌', wh.status, 'POST /api/irs/ingest-email (disabled by default)');
  if (!whOk) fails++;

  const feOkRes = await fetch(`${BASE}/api/funnel-event`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'wizard_complete', context: 'under70' }) });
  const feBadRes = await fetch(`${BASE}/api/funnel-event`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'evil_event' }) });
  const feOk = feOkRes.status === 200 && feBadRes.status === 400;
  console.log(feOk ? '  ✅' : '  ❌', `POST /api/funnel-event (${feOkRes.status}/${feBadRes.status})`);
  if (!feOk) fails++;

  const askRes = await fetch(`${BASE}/api/ask`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: 'I have a W-2 and 1099-NEC', taxYear: 2026 }) });
  const askJson = await askRes.json();
  const askOk = askRes.status === 200 && askJson.ok && askJson.mode === 'retrieval_only' && askJson.citations.length > 0;
  console.log(askOk ? '  ✅' : '  ❌', askRes.status, 'POST /api/ask (grounded retrieval_only)');
  if (!askOk) fails++;

  const askPiiRes = await fetch(`${BASE}/api/ask`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: 'SSN 123-45-6789 refund?', taxYear: 2026 }) });
  const askPiiJson = await askPiiRes.json();
  const askPiiOk = askPiiRes.status === 200 && askPiiJson.code === 'pii_refused' && !JSON.stringify(askPiiJson).includes('123-45-6789');
  console.log(askPiiOk ? '  ✅' : '  ❌', askPiiRes.status, 'POST /api/ask (PII refused without echo)');
  if (!askPiiOk) fails++;

  const proRes = await fetch(`${BASE}/api/pro/checkout-stub`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ planYear: 2026 }) });
  const proOk = proRes.status === 503;
  console.log(proOk ? '  ✅' : '  ❌', proRes.status, 'POST /api/pro/checkout-stub (disabled by default)');
  if (!proOk) fails++;

  const hasPassLeak = /TaxClearance2024/.test(out);
  console.log(!hasPassLeak ? '  ✅' : '  ❌', 'No plaintext admin password leaked in stdout');
  if (hasPassLeak) fails++;

  const sp = await fetch(`${BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ name: 'Bot', email: 'bot@spam.example', message: 'IT Security Team update certificate https://evil.co.uk/update', website_url: 'https://spam.example', form_ts: String(Date.now()) }).toString(),
    redirect: 'manual'
  });
  const spOk = sp.status === 302 && (sp.headers.get('location') || '').includes('success=1');
  console.log(spOk ? '  ✅' : '  ❌', sp.status, 'POST /contact honeypot spam silently dropped');
  if (!spOk) fails++;

  console.log(`\nSmoke Test Summary: ${checks.length + 7 - fails} passed, ${fails} failed`);
  srv.kill();
  process.exit(fails > 0 ? 1 : 0);
}

run().catch(e => { console.error(e); srv.kill(); process.exit(1); });
