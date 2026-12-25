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
    ['/', 200, h => h.includes('7 Free') && h.includes('/irs-updates')],
    ['/irs-updates', 200, h => h.includes('Latest Verified IRS Updates')],
    ['/tools', 200, h => h.includes('panel-gains') && h.includes('panel-credits') && h.includes('data-tax-year="2027"')],
    ['/deadlines', 200, h => h.includes('resetChecklistBtn')],
    ['/privacy', 200, h => h.includes('Privacy Policy') && h.includes('browser')],
    ['/terms', 200, h => h.includes('not affiliated with')],
    ['/editorial-policy', 200, h => h.includes('verification rules') && h.includes('validation failures')],
    ['/affiliate-disclosure', 200, h => h.includes('Editorial Independence')],
    ['/api/tax-rules', 200, h => h.includes('2026') && h.includes('2027') && h.includes('40400')],
    ['/ads.txt', 404, () => true],
    ['/robots.txt', 200, h => h.includes('Disallow: /admin/') && h.includes('Disallow: /search')],
    ['/sitemap.xml', 200, h => h.includes('/irs-updates') && h.includes('/tools') && !h.includes('citizenship-work-authorization-question-1')],
    ['/admin/irs-updates', 302, () => true],
    ['/admin/fix-images', 302, () => true],
    ['/article/irs-draft-2026-form-1040-citizenship-work-authorization-question-1', 301, () => true],
    ['/article/irs-illegally-shared-taxpayer-data-ice-court-ruling-2026', 301, () => true],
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

  const hasPassLeak = /TaxClearance2024/.test(out);
  console.log(!hasPassLeak ? '  ✅' : '  ❌', 'No plaintext admin password leaked in stdout');
  if (hasPassLeak) fails++;

  console.log(`\nSmoke Test Summary: ${checks.length + 2 - fails} passed, ${fails} failed`);
  srv.kill();
  process.exit(fails > 0 ? 1 : 0);
}

run().catch(e => { console.error(e); srv.kill(); process.exit(1); });
