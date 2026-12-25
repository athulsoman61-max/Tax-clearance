/**
 * tests/run-tests.js
 * Comprehensive automated unit, boundary, regression, security, and ingestion tests.
 * Run with: node tests/run-tests.js
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const {
  TAX_RULES,
  computeFederalTax,
  computeCapitalGainsTax,
  computeChildTaxCredit,
  computeObbbaBonusDeductions
} = require('../config/tax-rules');

const {
  classifyUpdate,
  detectDocType,
  extractDocNumber,
  extractTaxYear,
  normalizeUrl,
  stripHtml,
  parseIrsListingHtml,
  ingestItems
} = require('../services/irs-ingestion');

const { initializeDatabase } = require('../database/db');
const { runMigrations } = require('../database/migrations');

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log('  ✅', name);
  } catch (err) {
    failed++;
    console.error('  ❌', name, '—', err.message);
  }
}

(async () => {
  console.log('\n── 1. Verified 2026 & 2027 Tax Rule Tests ──');
  await test('2026 Single $85,000 exact federal tax', () => {
    const r = computeFederalTax(85000, 'single', 2026);
    assert.strictEqual(r.standardDeduction, 16100);
    assert.strictEqual(r.taxable, 68900);
    assert.strictEqual(r.totalTax, 9870); // 1240 + 4560 + 4070
    assert.strictEqual(r.marginal, 0.22);
  });
  await test('2026 MFJ $0 income boundary', () => {
    const r = computeFederalTax(0, 'mfj', 2026);
    assert.strictEqual(r.totalTax, 0);
    assert.strictEqual(r.taxable, 0);
    assert.strictEqual(r.effective, 0);
  });
  await test('2026 Senior deduction applied (+$2,050 single)', () => {
    const r = computeFederalTax(50000, 'single', 2026, { senior: true });
    assert.strictEqual(r.standardDeduction, 18150);
  });
  await test('2027 Rev. Proc. 2026-35 Single standard deduction ($16,600)', () => {
    const r = computeFederalTax(85000, 'single', 2027);
    assert.strictEqual(r.standardDeduction, 16600);
    assert.strictEqual(r.taxable, 68400);
  });
  await test('2027 MFJ standard deduction ($33,200)', () => {
    assert.strictEqual(TAX_RULES[2027].standardDeduction.mfj, 33200);
  });
  await test('2026 Long-Term Capital Gains 0% bracket boundary (Single)', () => {
    const r = computeCapitalGainsTax(30000, 15000, 'single', 2026);
    assert.strictEqual(r.totalTax, 0);
  });
  await test('2026 LTCG + 3.8% NIIT above $200k threshold', () => {
    const r = computeCapitalGainsTax(210000, 50000, 'single', 2026);
    assert.strictEqual(r.ltcgTax, 7500); // 15% of 50k
    assert.strictEqual(r.niit, 1900); // 3.8% of 50k
    assert.strictEqual(r.totalTax, 9400);
  });
  await test('2026 Child Tax Credit full & phaseout ($2,200/child)', () => {
    const full = computeChildTaxCredit(2, 100000, 100000, 'mfj', 2026);
    assert.strictEqual(full.totalCredit, 4400);
    assert.strictEqual(full.maxRefundable, 3400);
    const phased = computeChildTaxCredit(1, 205000, 205000, 'single', 2026);
    assert.strictEqual(phased.totalCredit, 1950); // $2,200 - (5 * $50)
  });
  await test('2026 OBBBA Tips & Overtime deductions (caps & MFS exclusion)', () => {
    const s = computeObbbaBonusDeductions(30000, 20000, 90000, 'single', 2026);
    assert.strictEqual(s.tipsDeduction, 25000);
    assert.strictEqual(s.overtimeDeduction, 12500);
    const mfs = computeObbbaBonusDeductions(20000, 10000, 90000, 'mfs', 2026);
    assert.strictEqual(mfs.eligible, false);
    assert.strictEqual(mfs.total, 0);
  });

  console.log('\n── 2. IRS Ingestion Security & Parsing Tests ──');
  await test('normalizeUrl accepts official irs.gov and rejects external/js URLs', () => {
    assert.strictEqual(normalizeUrl('https://www.irs.gov/newsroom/test?foo=1#bar'), 'https://www.irs.gov/newsroom/test');
    assert.strictEqual(normalizeUrl('https://evil.example/newsroom/fake'), null);
    assert.strictEqual(normalizeUrl('javascript:alert(1)'), null);
  });
  await test('stripHtml removes scripts and tags safely', () => {
    const cleaned = stripHtml('<script>alert(1)</script><b>IRS</b> &amp; Tax Tip');
    assert.ok(!cleaned.includes('script'));
    assert.ok(!cleaned.includes('alert(1)'));
    assert.strictEqual(cleaned, 'IRS & Tax Tip');
  });
  await test('classification, doc type, doc number, and tax year extraction', () => {
    const cats = classifyUpdate('Proposed Regulation on Crypto Form 1099-DA for 2026', 'digital asset broker');
    assert.ok(cats.includes('Crypto'));
    assert.ok(cats.includes('Forms & Instructions'));
    assert.strictEqual(detectDocType('Proposed Regulation on Crypto', '', 'irs_guidewire'), 'Proposed Rule');
    assert.strictEqual(extractDocNumber('IR-2026-112 announced today'), 'IR-2026-112');
    assert.strictEqual(extractTaxYear('inflation adjustments for tax year 2027'), '2027');
  });
  await test('parseIrsListingHtml extracts only official article links', () => {
    const html = `
      <a href="/newsroom/irs-announces-2027-filing-season-opening-dates">IRS announces 2027 filing season opening dates</a> January 12, 2027
      <a href="https://evil.com/phish">Free refund click here now today</a>
    `;
    const items = parseIrsListingHtml(html, 'irs_newswire');
    assert.strictEqual(items.length, 1);
    assert.strictEqual(items[0].canonical_url, 'https://www.irs.gov/newsroom/irs-announces-2027-filing-season-opening-dates');
  });

  console.log('\n── 3. Database Migration & Idempotent Fixture Ingestion Tests ──');
  await initializeDatabase();
  await runMigrations();
  const fixturePath = path.join(__dirname, 'fixtures/irs-sample.json');
  const fixture = JSON.parse(fs.readFileSync(fixturePath, 'utf8'));

  await test('ingestItems inserts fixture into pending_review and deduplicates repeat runs', async () => {
    const first = await ingestItems(fixture, { autoPublish: false, actor: 'test_suite' });
    const second = await ingestItems(fixture, { autoPublish: false, actor: 'test_suite' });
    assert.ok(first.inserted >= 0);
    assert.strictEqual(second.inserted, 0);
    assert.ok(second.duplicates >= fixture.length);
  });

  console.log(`\n── Summary: ${passed} passed, ${failed} failed ──\n`);
  process.exit(failed > 0 ? 1 : 0);
})();
