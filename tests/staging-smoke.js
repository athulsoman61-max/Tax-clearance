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
      const iNews = h.indexOf('Today in U.S. Taxes &amp; Finance');
      return iCta > 0 && iOrig > iCta && iNews > iOrig && h.includes('editorial-grid') && h.includes('View all articles') && h.includes('/css/main.css?v=10') && !/-row(&quot;|")&gt;/.test(h);
    }],
    ['/news', 200, h => h.includes('Latest U.S. Tax News &amp; IRS Updates') && h.includes('Interest Rates') && h.includes('Inflation') && h.includes('Jobs')],
    ['/news?category=Inflation', 200, h => h.includes('Inflation')],
    ['/api/news', 200, h => h.includes('"Interest Rates"') && h.includes('"meta"') && !h.includes('-row\\">')],
    ['/irs-updates', 200, h => h.includes('Latest Verified IRS Updates')],
    ['/tools', 200, h => h.includes('panel-gains') && h.includes('fcIncomeBasis') && h.includes('bcCarLoan') && h.includes('value="qss"')],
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
      if (!h.includes('/file-your-own-taxes') || !h.includes('/news') || h.includes('/my-filing-plan')) return false;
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

  console.log(`\nSmoke Test Summary: ${checks.length + 6 - fails} passed, ${fails} failed`);
  srv.kill();
  process.exit(fails > 0 ? 1 : 0);
}

run().catch(e => { console.error(e); srv.kill(); process.exit(1); });
