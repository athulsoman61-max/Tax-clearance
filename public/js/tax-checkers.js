/**
 * public/js/tax-checkers.js
 * Five browser-private interactive 2026/2027 U.S. Tax Decision Checkers:
 *  1. Dependent Care FSA ($7,500/$3,750 MFS) vs. Form 2441 Credit (20%–50%)
 *  2. 2027 IRS Payment Plan & Penalty Cost Checker
 *  3. 2026 HSA Contribution Room & W-2 Box 12 Code W Checker (Form 8889)
 *  4. Jan 15 vs. Feb 1, 2027 Early-Filing Exception Checker
 *  5. Child Turned 17? 2026 CTC ($2,200) vs. ODC ($500) Age Checker
 *
 * ZERO server storage, ZERO SSNs, ZERO PII sent to analytics.
 */
(function () {
  const fmt = n => '$' + Math.round(Number(n) || 0).toLocaleString('en-US');
  const num = id => Math.max(0, parseFloat(document.getElementById(id)?.value) || 0);
  const val = id => document.getElementById(id)?.value || '';
  const chk = id => !!document.getElementById(id)?.checked;

  const tracked = new Set();
  function pingChecker(id) {
    if (tracked.has(id) || typeof window.gtag !== 'function') return;
    tracked.add(id);
    window.gtag('event', 'tax_checker_used', { checker_id: id });
  }

  // Verified 2026 Form 2441 credit rate tiers (OBBBA / Working Families Tax Cuts)
  // 50% at AGI ≤ $15k (single/other) or $30k (MFJ); steps down by 1% per $2k ($4k MFJ) to 35%;
  // plateaus at 35% through $75k ($150k MFJ); then steps down by 1% per $2k ($4k MFJ) to 20% floor.
  function creditRate2026(agi, isMfj) {
    const low = isMfj ? 30000 : 15000;
    const mid = isMfj ? 150000 : 75000;
    const step = isMfj ? 4000 : 2000;
    if (agi <= low) return 0.50;
    const drop1 = Math.ceil((agi - low) / step) * 0.01;
    const rateAfterLow = Math.max(0.35, 0.50 - drop1);
    if (agi <= mid) return Math.round(rateAfterLow * 100) / 100;
    const drop2 = Math.ceil((agi - mid) / step) * 0.01;
    return Math.round(Math.max(0.20, 0.35 - drop2) * 100) / 100;
  }

  // 1. FSA vs Child & Dependent Care Credit
  function calcFsa() {
    const out = document.getElementById('fsaResult');
    if (!out) return;
    const status = val('fsaStatus');
    const isMfj = status === 'mfj';
    const isMfs = status === 'mfs';
    const kids = parseInt(val('fsaKids'), 10) || 1;
    const agi = num('fsaAgi');
    const care = num('fsaCare');
    const bracket = (parseFloat(val('fsaBracket')) || 22) / 100;
    const fsaElect = num('fsaElect');

    const creditCap = kids >= 2 ? 6000 : 3000;
    const fsaCap = isMfs ? 3750 : 7500;
    const maxFsaUsable = Math.min(care, fsaCap, fsaElect > 0 ? fsaElect : fsaCap);
    const rate = creditRate2026(agi, isMfj);

    // Scenario A: Credit Only (MFS generally ineligible except separated rule)
    const creditOnlyBase = Math.min(care, creditCap);
    const creditOnlyAmt = isMfs ? 0 : creditOnlyBase * rate;

    // Scenario B: Max/Elected FSA + Any Remaining Credit Cap
    const fsaIncomeSavings = maxFsaUsable * (bracket + 0.0765);
    const remCreditCap = Math.max(0, creditCap - maxFsaUsable);
    const remCreditBase = Math.min(Math.max(0, care - maxFsaUsable), remCreditCap);
    const remCreditAmt = isMfs ? 0 : remCreditBase * rate;
    const comboTotal = fsaIncomeSavings + remCreditAmt;

    const winner = isMfs
      ? 'Dependent Care FSA (MFS generally cannot claim Form 2441 credit)'
      : comboTotal > creditOnlyAmt + 5
        ? `FSA${remCreditAmt > 0 ? ' + Remaining Credit Stack' : ''} saves ~${fmt(comboTotal - creditOnlyAmt)} more`
        : creditOnlyAmt > comboTotal + 5
          ? `Tax Credit Only saves ~${fmt(creditOnlyAmt - comboTotal)} more`
          : 'Both options are roughly tied (check state taxes!)';

    out.innerHTML = `
      <div class="chk-verdict chk-good"><strong>${winner}</strong></div>
      <div class="chk-metrics">
        <div class="chk-metric"><span>2026 Credit Rate</span><strong>${isMfs ? 'N/A (MFS)' : Math.round(rate * 100) + '%'}</strong></div>
        <div class="chk-metric"><span>Credit Only (No FSA)</span><strong>${fmt(creditOnlyAmt)}</strong></div>
        <div class="chk-metric"><span>FSA Tax + FICA Savings</span><strong>${fmt(fsaIncomeSavings)}</strong></div>
        <div class="chk-metric"><span>FSA + Leftover Credit</span><strong>${fmt(comboTotal)}</strong></div>
      </div>
      <p class="chk-note">Uses verified 2026 federal caps: <strong>$7,500</strong> FSA ($3,750 MFS) and <strong>$3,000/$6,000</strong> credit cap × <strong>20%–50%</strong> AGI rate (excludes state tax savings and employer plan restrictions). No double-dipping on the same care dollars.</p>
    `;
  }

  // 2. 2027 IRS Payment Plan & Penalty Checker
  function calcPlan() {
    const out = document.getElementById('planResult');
    if (!out) return;
    const bal = num('ppBalance');
    const months = Math.max(1, Math.min(72, parseInt(val('ppMonths'), 10) || 12));
    const onTime = chk('ppOnTime');
    const dd = chk('ppDirectDebit');
    const lowInc = chk('ppLowIncome');

    if (bal <= 0) {
      out.innerHTML = `<div class="chk-verdict chk-neutral">Enter an unpaid federal balance above $0 to compare IRS plan options.</div>`;
      return;
    }

    const shortOk = bal < 100000 && months <= 6;
    const longOnlineOk = bal <= 50000;
    const setupFee = shortOk
      ? 0
      : lowInc
        ? (dd ? 0 : 43)
        : (dd ? 22 : 69);

    const monthlyEst = bal / months;
    const ftpRate = onTime && !shortOk ? 0.0025 : 0.005;
    const month1Ftp = bal * ftpRate;
    const month1Ftf = onTime ? 0 : bal * 0.045;

    const headline = shortOk
      ? 'Short-Term Payment Plan (≤180 Days) — $0 Setup Fee'
      : longOnlineOk
        ? `Long-Term ${dd ? 'Direct Debit' : 'Standard'} Plan — ${fmt(setupFee)} Online Setup Fee${lowInc && dd ? ' (Low-Income Waiver)' : ''}`
        : 'Balance Over $50,000 — Phone/Mail Setup (Form 433-F May Be Required)';

    out.innerHTML = `
      <div class="chk-verdict ${onTime ? 'chk-good' : 'chk-warn'}"><strong>${headline}</strong></div>
      <div class="chk-metrics">
        <div class="chk-metric"><span>Est. Monthly Principal</span><strong>${fmt(monthlyEst)}/mo</strong></div>
        <div class="chk-metric"><span>Online Setup Fee*</span><strong>${longOnlineOk || shortOk ? fmt(setupFee) : 'Varies'}</strong></div>
        <div class="chk-metric"><span>Month 1 FTP Penalty</span><strong>${fmt(month1Ftp)} (${(ftpRate * 100).toFixed(2)}%)</strong></div>
        <div class="chk-metric"><span>Month 1 Late-File Penalty</span><strong>${fmt(month1Ftf)}</strong></div>
      </div>
      <p class="chk-note">*Daily compounding IRS interest is NOT included (varies quarterly). ${!onTime ? '<strong>Filing on time saves huge money:</strong> avoiding the 5%/mo failure-to-file penalty beats delaying your return!' : 'Timely-filed installment agreements cut the monthly failure-to-pay rate in half (0.5% → 0.25%).'} Verify current fees on <a href="https://www.irs.gov/payments/payment-plans-installment-agreements" target="_blank" rel="noopener">IRS.gov ↗</a>.</p>
    `;
  }

  // 3. 2026 HSA Contribution Room & W-2 Code W Checker
  function calcHsa() {
    const out = document.getElementById('hsaResult');
    if (!out) return;
    const cov = val('hsaCov');
    const age55 = chk('hsa55');
    const months = Math.max(1, Math.min(12, parseInt(val('hsaMonths'), 10) || 12));
    const codeW = num('hsaCodeW');
    const direct = num('hsaDirect');

    const baseCap = cov === 'family' ? 8750 : 4400;
    const totalFull = baseCap + (age55 ? 1000 : 0);
    const proratedCap = Math.round((totalFull * months) / 12);
    const combined = codeW + direct;
    const diff = proratedCap - combined;

    const statusCls = diff >= 0 ? 'chk-good' : 'chk-warn';
    const verdict = diff >= 0
      ? `Within 2026 Limit — ${fmt(diff)} Contribution Room Left Until Apr 15, 2027`
      : `Over 2026 Limit by ${fmt(Math.abs(diff))} — Withdraw Excess + Earnings Before Apr 15, 2027`;

    out.innerHTML = `
      <div class="chk-verdict ${statusCls}"><strong>${verdict}</strong></div>
      <div class="chk-metrics">
        <div class="chk-metric"><span>2026 Max Cap (${months} mo)</span><strong>${fmt(proratedCap)}</strong></div>
        <div class="chk-metric"><span>Form 8889 Line 9 (Code W)</span><strong>${fmt(codeW)}</strong></div>
        <div class="chk-metric"><span>Form 8889 Line 2 (Deduction)</span><strong>${fmt(direct)}</strong></div>
        <div class="chk-metric"><span>Total Combined</span><strong>${fmt(combined)}</strong></div>
      </div>
      <p class="chk-note"><strong>Never copy Code W onto Line 2</strong> — Box 12 Code W (employer + pre-tax payroll) is already excluded from W-2 Box 1 wages. Unremoved excess contributions face a 6% annual excise tax on Form 5329.</p>
    `;
  }

  // 4. Jan 15 vs Feb 1, 2027 Early-Filing Checker
  function calcJan15() {
    const out = document.getElementById('jan15Result');
    if (!out) return;
    const q4Due = chk('j15Due');
    const formsReady = chk('j15Forms');
    const canPayAll = chk('j15PayAll');

    let cls = 'chk-good', head = '', desc = '';
    if (!q4Due) {
      head = 'No Q4 Estimated Payment Required';
      desc = 'If you met an IRS safe harbor (90% of 2026 tax or 100%/110% of 2025 tax, or under $1,000 owed), you can file and pay normally by April 15, 2027.';
    } else if (formsReady && canPayAll) {
      head = 'Eligible to Skip Jan 15 — File & Pay 100% by Mon, Feb 1, 2027';
      desc = 'Because Jan 31, 2027 is a Sunday, filing your complete Form 1040 and paying the entire balance by Monday, Feb 1, 2027 waives Q4 ONLY (does not erase Q1–Q3 Form 2210 penalties).';
    } else {
      cls = 'chk-warn';
      head = 'Do NOT Skip January 15, 2027 — Pay Q4 Instead';
      desc = !formsReady
        ? 'Missing W-2, 1099-NEC, or brokerage 1099-B forms make early filing risky. Send your Q4 estimate by Jan 15 and file accurately by April 15.'
        : 'Partial payment breaks the early-filing exception retroactively. Pay what you can by Jan 15 to shrink daily underpayment interest.';
    }
    out.innerHTML = `<div class="chk-verdict ${cls}"><strong>${head}</strong></div><p class="chk-note" style="margin-top:0.55rem;">${desc}</p>`;
  }

  // 5. Child Turned 17? CTC vs $500 ODC Age Checker
  function calcAge17() {
    const out = document.getElementById('age17Result');
    if (!out) return;
    const dobRaw = val('a17Dob');
    const hasSsn = chk('a17Ssn');
    const highInc = chk('a17HighInc');
    if (!dobRaw) {
      out.innerHTML = `<div class="chk-verdict chk-neutral">Enter your child's date of birth to check 2026 Child Tax Credit age eligibility.</div>`;
      return;
    }
    const parts = dobRaw.split('-').map(Number);
    const y = parts[0], m = parts[1], d = parts[2];
    if (!y || !m || !d) return;

    // IRS year-end age rule (including Jan 1 common-law quirk: born Jan 1, 2010 turns 17 on Dec 31, 2026!)
    const ageDec31 = (2026 - y) + (m === 1 && d === 1 ? 1 : 0);
    const under17 = ageDec31 < 17 && ageDec31 >= 0;
    const phaseNote = highInc ? ' (reduced/phased out above $200k single / $400k MFJ MAGI)' : '';

    if (ageDec31 < 0) {
      out.innerHTML = `<div class="chk-verdict chk-neutral">Child born after 2026 is not eligible for a 2026 tax return credit.</div>`;
      return;
    }
    if (under17 && hasSsn) {
      out.innerHTML = `
        <div class="chk-verdict chk-good"><strong>Likely Age-Eligible for $2,200 Child Tax Credit (CTC)</strong></div>
        <p class="chk-note" style="margin-top:0.5rem;">IRS age on Dec 31, 2026: <strong>${ageDec31}</strong> (under 17) with valid work-eligible SSN → up to <strong>$2,200 CTC</strong> / <strong>$1,700 refundable ACTC</strong>${phaseNote}. Subject to dependency, residency &amp; support tests on Schedule 8812.</p>`;
    } else {
      const reason = !under17
        ? `IRS age on Dec 31, 2026 is <strong>${ageDec31}</strong>${m === 1 && d === 1 && y === 2010 ? ' (under IRS Jan 1 birthday rule!)' : ' (17 or older — misses CTC cutoff)'}`
        : 'Child lacks a CTC-eligible work-eligible SSN';
      out.innerHTML = `
        <div class="chk-verdict chk-warn"><strong>Shifts to $500 Credit for Other Dependents (ODC — Nonrefundable)</strong></div>
        <p class="chk-note" style="margin-top:0.5rem;">${reason} → <strong>$0 Child Tax Credit</strong>, may qualify for up to <strong>$500 nonrefundable ODC</strong>${phaseNote} if claimed as a dependent (U.S. citizen/national/resident alien). Note: Head of Household &amp; EITC age limits are higher (19, or 24 if full-time student)!</p>`;
    }
  }

  function wire(panelId, ids, fn) {
    const el = document.getElementById(panelId);
    if (!el) return;
    ids.forEach(id => {
      const input = document.getElementById(id);
      if (!input) return;
      const run = () => { fn(); pingChecker(panelId); };
      input.addEventListener('input', run);
      input.addEventListener('change', run);
    });
    fn();
  }

  wire('checker-fsa', ['fsaStatus', 'fsaKids', 'fsaAgi', 'fsaCare', 'fsaBracket', 'fsaElect'], calcFsa);
  wire('checker-payment-plan', ['ppBalance', 'ppMonths', 'ppOnTime', 'ppDirectDebit', 'ppLowIncome'], calcPlan);
  wire('checker-hsa', ['hsaCov', 'hsa55', 'hsaMonths', 'hsaCodeW', 'hsaDirect'], calcHsa);
  wire('checker-jan15', ['j15Due', 'j15Forms', 'j15PayAll'], calcJan15);
  wire('checker-age17', ['a17Dob', 'a17Ssn', 'a17HighInc'], calcAge17);
})();
