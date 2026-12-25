// ═══════════════════════════════════════════════════════════════════
// Tax Clearance — Interactive Tax Engine (v6)
// Separates rule tables (loaded from /api/tax-rules backed by config/tax-rules.js)
// from UI logic. Supports Tax Year 2026 (Rev. Proc. 2025-32) & 2027 (Rev. Proc. 2026-35).
// All calculations run 100% locally in the visitor's browser.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  // Verified 2026 fallback embedded in case API is still warming; replaced live from /api/tax-rules
  let RULES_BY_YEAR = {
    2026: {
      year: 2026,
      standardDeduction: { single: 16100, mfj: 32200, qss: 32200, hoh: 24150, mfs: 16100 },
      seniorBonus: { single: 2050, hoh: 2050, mfj: 1650, qss: 1650, mfs: 1650 },
      brackets: {
        single: [{ rate: 0.10, max: 12400 }, { rate: 0.12, max: 50400 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201775 }, { rate: 0.32, max: 256225 }, { rate: 0.35, max: 640600 }, { rate: 0.37, max: null }],
        mfj: [{ rate: 0.10, max: 24800 }, { rate: 0.12, max: 100800 }, { rate: 0.22, max: 211400 }, { rate: 0.24, max: 403550 }, { rate: 0.32, max: 512450 }, { rate: 0.35, max: 768700 }, { rate: 0.37, max: null }],
        qss: [{ rate: 0.10, max: 24800 }, { rate: 0.12, max: 100800 }, { rate: 0.22, max: 211400 }, { rate: 0.24, max: 403550 }, { rate: 0.32, max: 512450 }, { rate: 0.35, max: 768700 }, { rate: 0.37, max: null }],
        hoh: [{ rate: 0.10, max: 17700 }, { rate: 0.12, max: 67450 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201750 }, { rate: 0.32, max: 256200 }, { rate: 0.35, max: 640600 }, { rate: 0.37, max: null }],
        mfs: [{ rate: 0.10, max: 12400 }, { rate: 0.12, max: 50400 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201775 }, { rate: 0.32, max: 256225 }, { rate: 0.35, max: 384350 }, { rate: 0.37, max: null }]
      },
      saltCap: { single: 40400, mfj: 40400, qss: 40400, hoh: 40400, mfs: 20200, phaseoutStart: { single: 505000, mfj: 505000, qss: 505000, hoh: 505000, mfs: 252500 }, phaseoutRate: 0.30, floor: { single: 10000, mfj: 10000, qss: 10000, hoh: 10000, mfs: 5000 } },
      socialSecurityWageBase: 184500,
      capitalGains: {
        single: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 545500 }, { rate: 0.20, max: null }],
        mfj: [{ rate: 0, max: 98900 }, { rate: 0.15, max: 613700 }, { rate: 0.20, max: null }],
        qss: [{ rate: 0, max: 98900 }, { rate: 0.15, max: 613700 }, { rate: 0.20, max: null }],
        hoh: [{ rate: 0, max: 66200 }, { rate: 0.15, max: 579600 }, { rate: 0.20, max: null }],
        mfs: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 306850 }, { rate: 0.20, max: null }],
        niitRate: 0.038,
        niitThreshold: { single: 200000, hoh: 200000, mfj: 250000, qss: 250000, mfs: 125000 }
      },
      childTaxCredit: { maxPerChild: 2200, refundableMax: 1700, minEarnedIncome: 2500, phaseoutStart: { single: 200000, hoh: 200000, mfj: 400000, qss: 400000, mfs: 200000 }, reductionPer1000: 50 },
      obbbaDeductions: { tipsMax: { single: 25000, hoh: 25000, mfj: 25000, qss: 25000, mfs: 0 }, overtimeMax: { single: 12500, hoh: 12500, mfj: 25000, qss: 25000, mfs: 0 }, phaseoutStart: { single: 150000, hoh: 150000, mfj: 300000, qss: 300000, mfs: 0 } }
    }
  };

  let activeYear = 2026;
  const listeners = [];
  function onRulesUpdate(fn) { listeners.push(fn); }
  function triggerAll() { listeners.forEach(fn => { try { fn(); } catch {} }); }

  function rules() { return RULES_BY_YEAR[activeYear] || RULES_BY_YEAR[2026]; }
  function money(n) { return '$' + Math.round(n || 0).toLocaleString('en-US'); }
  function pct(n) { return (n * 100).toFixed(1) + '%'; }

  function calcFederalTax(grossIncome, status, extraDeduction, yearOverride) {
    const r = RULES_BY_YEAR[yearOverride || activeYear] || rules();
    const std = r.standardDeduction[status] || r.standardDeduction.single;
    const ded = Math.max(std, extraDeduction || 0);
    const taxable = Math.max(0, grossIncome - ded);
    const brackets = r.brackets[status] || r.brackets.single;

    let remaining = taxable, prev = 0, totalTax = 0, marginal = 0.10;
    const breakdown = [];
    for (const b of brackets) {
      const cap = b.max === null ? Infinity : b.max;
      const span = cap === Infinity ? remaining : Math.min(remaining, Math.max(0, cap - prev));
      if (span > 0) {
        const tax = span * b.rate;
        totalTax += tax;
        marginal = b.rate;
        breakdown.push({ rate: b.rate, taxable: span, tax });
        remaining -= span;
      } else if (taxable === 0 && b.rate === 0.10) {
        breakdown.push({ rate: 0.10, taxable: 0, tax: 0 });
      }
      prev = cap;
      if (remaining <= 0) break;
    }
    const effective = grossIncome > 0 ? totalTax / grossIncome : 0;
    return { year: r.year, std, ded, taxable, totalTax, effective, marginal, takeHome: Math.max(0, grossIncome - totalTax), breakdown };
  }

  window.TaxEngine = {
    calcFederalTax,
    calcRefundOrOwed: function ({ totalTax = 0, withholding = 0, estimatedPayments = 0, nonRefundableCredits = 0, refundableCredits = 0 }) {
      const taxAfterNonRef = Math.max(0, Number(totalTax) - Math.max(0, Number(nonRefundableCredits)));
      const totalPayments = Math.max(0, Number(withholding)) + Math.max(0, Number(estimatedPayments));
      const totalRef = Math.max(0, Number(refundableCredits));
      const balance = (totalPayments + totalRef) - taxAfterNonRef;
      return { taxAfterNonRef, totalPayments, totalRef, netBalance: balance, isRefund: balance >= 0, amount: Math.abs(balance) };
    },
    money,
    pct,
    getRules: rules
  };

  // Fetch canonical rule tables from server API (2026 & 2027)
  if (typeof fetch === 'function') {
    fetch('/api/tax-rules').then(res => res.ok ? res.json() : null).then(data => {
      if (data && data[2026]) {
        RULES_BY_YEAR = data;
        triggerAll();
      }
    }).catch(() => {});
  }

  // Year selector buttons on /tools
  const yearBtns = document.querySelectorAll('[data-tax-year]');
  yearBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeYear = parseInt(btn.dataset.taxYear, 10) || 2026;
      yearBtns.forEach(b => b.classList.toggle('active', b === btn));
      const lbl = document.getElementById('activeYearLabel');
      if (lbl) lbl.textContent = String(activeYear);
      triggerAll();
    });
  });

  // 1. Homepage Mini Estimator
  function initMiniCalc() {
    const incEl = document.getElementById('miniIncome');
    const stEl = document.getElementById('miniStatus');
    if (!incEl || !stEl) return;
    function update() {
      const r = calcFederalTax(Math.max(0, parseFloat(incEl.value) || 0), stEl.value, 0, 2026);
      const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      set('miniTaxOut', money(r.totalTax));
      set('miniEffOut', pct(r.effective));
      set('miniMargOut', Math.round(r.marginal * 100) + '%');
      set('miniStdOut', money(r.std));
      set('miniNetOut', money(r.takeHome) + '/yr take-home (pre-FICA/state)');
    }
    incEl.addEventListener('input', update);
    stEl.addEventListener('change', update);
    onRulesUpdate(update);
    update();
  }

  // 2. Full Federal Tax Bracket Calculator (/tools#bracket)
  function initBracketCalc() {
    const incEl = document.getElementById('fcIncome');
    const stEl = document.getElementById('fcStatus');
    const preEl = document.getElementById('fcPreTax');
    const basisEl = document.getElementById('fcIncomeBasis');
    const ageEl = document.getElementById('fcSenior');
    if (!incEl || !stEl) return;
    function update() {
      const R = rules();
      const rawIncome = Math.max(0, parseFloat(incEl.value) || 0);
      const incomeBasis = basisEl ? basisEl.value : 'gross';
      const preTaxInput = Math.max(0, parseFloat(preEl?.value) || 0);
      // Prevent double-deducting payroll pre-tax 401(k)/HSA when user enters W-2 Box 1
      const effectivePreTax = incomeBasis === 'box1' ? 0 : preTaxInput;
      if (preEl) {
        preEl.disabled = incomeBasis === 'box1';
        preEl.style.opacity = incomeBasis === 'box1' ? '0.55' : '1';
      }
      const preNote = document.getElementById('fcBasisHint');
      if (preNote) {
        preNote.textContent = incomeBasis === 'box1'
          ? 'W-2 Box 1 already excludes payroll pre-tax 401(k), HSA, and health premiums — we do NOT subtract them again.'
          : 'Enter pre-tax payroll deductions (401k, HSA, Section 125 health) to estimate AGI from gross pay.';
      }
      const status = stEl.value;
      const bonus = ageEl && ageEl.checked ? (R.seniorBonus[status] || 0) : 0;
      const stdPlus = (R.standardDeduction[status] || 16100) + bonus;
      const agi = Math.max(0, rawIncome - effectivePreTax);
      const r = calcFederalTax(agi, status, stdPlus);
      const ssBase = R.socialSecurityWageBase || 184500;
      const ficaWages = incomeBasis === 'box1' ? rawIncome : rawIncome;
      const fica = Math.min(ficaWages, ssBase) * 0.062 + ficaWages * 0.0145;

      document.getElementById('fcTaxTotal').textContent = money(r.totalTax);
      document.getElementById('fcTaxable').textContent = money(r.taxable);
      document.getElementById('fcStd').textContent = money(stdPlus);
      document.getElementById('fcEff').textContent = pct(r.effective);
      document.getElementById('fcMarg').textContent = Math.round(r.marginal * 100) + '%';
      document.getElementById('fcTakeHome').textContent = money(Math.max(0, agi - r.totalTax - fica));
      document.getElementById('fcFicaNote').textContent = `TY ${r.year} · Last verified ${R.lastVerified || '2026-12-26'} · Est. FICA: ${money(fica)}/yr · Monthly net: ${money(Math.max(0, (agi - r.totalTax - fica) / 12))}`;
      const yrBadge = document.getElementById('fcYearBadge');
      if (yrBadge) yrBadge.textContent = `Estimated ${r.year} Federal Income Tax`;

      const barsWrap = document.getElementById('fcBars');
      if (barsWrap) {
        const maxTax = Math.max(1, ...r.breakdown.map(b => b.tax));
        barsWrap.innerHTML = r.breakdown.map(b => `
          <div class="bracket-bar-row">
            <strong style="color:#FCD34D;">${Math.round(b.rate * 100)}%</strong>
            <div class="bracket-track"><div class="bracket-fill" style="width:${Math.max(4, (b.tax / maxTax) * 100).toFixed(1)}%"></div></div>
            <span style="text-align:right;font-variant-numeric:tabular-nums;color:#ECFDF5;">${money(b.tax)}</span>
          </div>`).join('');
      }
    }
    [incEl, stEl, preEl, basisEl, ageEl].forEach(el => { el && el.addEventListener('input', update); el && el.addEventListener('change', update); });
    onRulesUpdate(update);
    update();
  }

  // 3. Standard vs Itemized Deduction Checker (/tools#deduction)
  function initDeductionCalc() {
    const stEl = document.getElementById('dedStatus');
    const magiEl = document.getElementById('dedMagi');
    if (!stEl || !magiEl) return;
    function update() {
      const R = rules();
      const status = stEl.value;
      const magi = Math.max(0, parseFloat(magiEl.value) || 0);
      const rawSalt = Math.max(0, parseFloat(document.getElementById('dedSalt')?.value) || 0);
      const mort = Math.max(0, parseFloat(document.getElementById('dedMortgage')?.value) || 0);
      const charity = Math.max(0, parseFloat(document.getElementById('dedCharity')?.value) || 0);
      const med = Math.max(0, parseFloat(document.getElementById('dedMedical')?.value) || 0);
      const sc = R.saltCap;
      const saltCap = Math.max(sc.floor[status] || 10000, (sc[status] || 40400) - Math.max(0, magi - (sc.phaseoutStart[status] || 505000)) * sc.phaseoutRate);
      const allowedSalt = Math.min(rawSalt, saltCap);
      const medDed = Math.max(0, med - magi * 0.075);
      const itemized = allowedSalt + mort + charity + medDed;
      const std = R.standardDeduction[status] || 16100;
      const diff = itemized - std;

      document.getElementById('dedVerdict').textContent = diff > 0 ? 'Itemize Deductions' : 'Take Standard Deduction';
      document.getElementById('dedDiff').textContent = diff > 0
        ? `Itemizing adds ${money(diff)} in extra deductions (${R.year})`
        : `Standard Deduction beats itemized by ${money(Math.abs(diff))} (${R.year})`;
      document.getElementById('dedStdOut').textContent = money(std);
      document.getElementById('dedItemOut').textContent = money(itemized);
      document.getElementById('dedSaltCapOut').textContent = money(saltCap);
      document.getElementById('dedMedOut').textContent = money(medDed);
    }
    ['dedStatus','dedMagi','dedSalt','dedMortgage','dedCharity','dedMedical'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', update); el.addEventListener('change', update); }
    });
    onRulesUpdate(update);
    update();
  }

  // 4. 1099 Self-Employment Tax (/tools#se)
  function initSeCalc() {
    const revEl = document.getElementById('seRevenue');
    const expEl = document.getElementById('seExpenses');
    if (!revEl || !expEl) return;
    function update() {
      const R = rules();
      const rev = Math.max(0, parseFloat(revEl.value) || 0);
      const exp = Math.max(0, parseFloat(expEl.value) || 0);
      const w2 = Math.max(0, parseFloat(document.getElementById('seW2')?.value) || 0);
      const status = document.getElementById('seStatus')?.value || 'single';
      const net = Math.max(0, rev - exp);
      const seBase = net * 0.9235;
      const ssRem = Math.max(0, (R.socialSecurityWageBase || 184500) - w2);
      const seTax = Math.min(seBase, ssRem) * 0.124 + seBase * 0.029;
      const halfSeDed = seTax * 0.5;
      const estIncomeBase = Math.max(0, net - halfSeDed);
      const qbi = estIncomeBase * 0.20;
      const inc = calcFederalTax(w2 + Math.max(0, estIncomeBase - qbi), status, 0);
      const w2Only = calcFederalTax(w2, status, 0);
      const totalDue = seTax + Math.max(0, inc.totalTax - w2Only.totalTax);

      document.getElementById('seTotalDue').textContent = money(totalDue);
      document.getElementById('seQuarterly').textContent = money(totalDue / 4);
      document.getElementById('seNet').textContent = money(net);
      document.getElementById('seSelfTax').textContent = money(seTax);
      document.getElementById('seHalfDed').textContent = money(halfSeDed);
      document.getElementById('seQbi').textContent = money(qbi);
    }
    ['seRevenue','seExpenses','seW2','seStatus'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', update); el.addEventListener('change', update); }
    });
    onRulesUpdate(update);
    update();
  }

  // 5. Quarterly Estimated Tax Safe-Harbor (/tools#quarterly)
  function initQuarterlyCalc() {
    const totEl = document.getElementById('qtTotalTax');
    if (!totEl) return;
    function update() {
      const estTax = Math.max(0, parseFloat(totEl.value) || 0);
      const withheld = Math.max(0, parseFloat(document.getElementById('qtWithheld')?.value) || 0);
      const priorTax = Math.max(0, parseFloat(document.getElementById('qtPriorTax')?.value) || 0);
      const paid = Math.max(0, parseFloat(document.getElementById('qtPaid')?.value) || 0);
      const mult = document.getElementById('qtHighIncome')?.checked ? 1.10 : 1.00;
      const safeTarget = Math.min(estTax * 0.90, priorTax > 0 ? priorTax * mult : estTax * 0.90);
      const covered = withheld + paid;
      const remaining = Math.max(0, safeTarget - covered);

      document.getElementById('qtRemaining').textContent = money(remaining);
      document.getElementById('qtSafeTarget').textContent = money(safeTarget);
      document.getElementById('qtPerQtr').textContent = money(Math.max(0, estTax - withheld) / 4);
      document.getElementById('qtCovered').textContent = money(covered);
      const riskEl = document.getElementById('qtPenaltyRisk');
      const noteEl = document.getElementById('qtStatusNote');
      if (remaining === 0 || estTax - withheld < 1000) {
        riskEl.textContent = 'Protected';
        noteEl.textContent = 'You already meet the IRS safe-harbor threshold!';
      } else {
        riskEl.textContent = 'Pay by Due Date';
        noteEl.textContent = `Pay ${money(remaining)} by the next due date to avoid underpayment penalties.`;
      }
    }
    ['qtTotalTax','qtWithheld','qtPriorTax','qtPaid','qtHighIncome'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', update); el.addEventListener('change', update); }
    });
    update();
  }

  // 6. Capital Gains + NIIT & Family / Overtime / Tips Helpers (/tools#gains)
  function initGainsCalc() {
    const gainEl = document.getElementById('cgGain');
    if (!gainEl) return;
    function update() {
      const R = rules();
      const status = document.getElementById('cgStatus')?.value || 'single';
      const ord = Math.max(0, parseFloat(document.getElementById('cgOrdinary')?.value) || 0);
      const gain = Math.max(0, parseFloat(gainEl.value) || 0);
      const cg = R.capitalGains;
      const brackets = cg[status] || cg.single;
      let pos = ord, rem = gain, ltcgTax = 0;
      for (const b of brackets) {
        if (rem <= 0) break;
        const cap = b.max === null ? Infinity : b.max;
        if (pos >= cap) continue;
        const room = cap === Infinity ? rem : Math.min(rem, cap - pos);
        ltcgTax += room * b.rate;
        pos += room; rem -= room;
      }
      const thr = cg.niitThreshold[status] || 200000;
      const magi = ord + gain;
      const niit = magi > thr ? Math.min(gain, magi - thr) * cg.niitRate : 0;
      const total = ltcgTax + niit;
      document.getElementById('cgTaxOut').textContent = money(total);
      document.getElementById('cgLtcgOnly').textContent = money(ltcgTax);
      document.getElementById('cgNiitOut').textContent = money(niit);
      document.getElementById('cgEffRate').textContent = gain > 0 ? pct(total / gain) : '0.0%';
      document.getElementById('cgKeepOut').textContent = money(Math.max(0, gain - total));
    }
    ['cgStatus','cgOrdinary','cgGain'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', update); el.addEventListener('change', update); }
    });
    onRulesUpdate(update);
    update();
  }

  function initBonusCreditsCalc() {
    const kidsEl = document.getElementById('bcChildren');
    if (!kidsEl) return;
    function update() {
      const R = rules();
      const status = document.getElementById('bcStatus')?.value || 'single';
      const magi = Math.max(0, parseFloat(document.getElementById('bcMagi')?.value) || 0);
      const kids = Math.max(0, Math.floor(parseFloat(kidsEl.value) || 0));
      const tips = Math.max(0, parseFloat(document.getElementById('bcTips')?.value) || 0);
      const ot = Math.max(0, parseFloat(document.getElementById('bcOvertime')?.value) || 0);
      const carInt = Math.max(0, parseFloat(document.getElementById('bcCarLoan')?.value) || 0);
      const senCount = Math.max(0, Math.floor(parseFloat(document.getElementById('bcSeniors')?.value) || 0));

      // CTC
      const ctc = R.childTaxCredit;
      const baseCtc = kids * ctc.maxPerChild;
      const ctcThr = ctc.phaseoutStart[status] || 200000;
      const ctcRed = magi > ctcThr ? Math.ceil((magi - ctcThr) / 1000) * ctc.reductionPer1000 : 0;
      const finalCtc = Math.max(0, baseCtc - ctcRed);

      // Schedule 1-A below-AGI deductions (2025–2028) — NOT above-the-line!
      const s1a = R.schedule1A || R.obbbaDeductions;
      let tipsDed = 0, otDed = 0, carDed = 0, senDed = 0;
      if (status !== 'mfs') {
        const red = Math.ceil(Math.max(0, magi - (s1a.phaseoutStart[status] || 150000)) / 1000) * 100;
        tipsDed = Math.max(0, Math.min(s1a.tipsMax[status] || 25000, tips) - red);
        otDed = Math.max(0, Math.min(s1a.overtimeMax[status] || 12500, ot) - red);
        const carCap = (s1a.carLoanInterestMax && s1a.carLoanInterestMax[status]) || 10000;
        carDed = Math.max(0, Math.min(carCap, carInt) - red);
        const senStart = (s1a.seniorPhaseoutStart && s1a.seniorPhaseoutStart[status]) || (status === 'mfj' || status === 'qss' ? 150000 : 75000);
        const senCap = ((s1a.seniorEnhancedMax && s1a.seniorEnhancedMax[status]) || 6000) * senCount;
        const senRed = Math.ceil(Math.max(0, magi - senStart) / 1000) * 60;
        senDed = senCount > 0 ? Math.max(0, senCap - senRed) : 0;
      }
      document.getElementById('bcTotalOut').textContent = money(finalCtc);
      document.getElementById('bcRefundOut').textContent = money(Math.min(finalCtc, kids * ctc.refundableMax));
      document.getElementById('bcTipsOut').textContent = money(tipsDed);
      document.getElementById('bcOtOut').textContent = money(otDed);
      const carOut = document.getElementById('bcCarOut');
      const senOut = document.getElementById('bcSeniorOut');
      if (carOut) carOut.textContent = money(carDed);
      if (senOut) senOut.textContent = money(senDed);
      document.getElementById('bcMfsNote').textContent = status === 'mfs'
        ? 'Note: Married Filing Separately generally does not qualify for Schedule 1-A deductions.'
        : 'Claimed BELOW AGI on Schedule 1-A (Form 1040 Line 13a) with either standard or itemized deductions. Does not lower AGI or FICA.';
    }
    ['bcStatus','bcMagi','bcChildren','bcTips','bcOvertime','bcCarLoan','bcSeniors'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', update); el.addEventListener('change', update); }
    });
    onRulesUpdate(update);
    update();
  }

  // Copy Summary button
  function initCopySummary() {
    document.getElementById('copyBracketBtn')?.addEventListener('click', async () => {
      const text = [
        `Tax Clearance — ${activeYear} Federal Tax Estimate`,
        `Est. Federal Income Tax: ${document.getElementById('fcTaxTotal')?.textContent}`,
        `Effective Rate: ${document.getElementById('fcEff')?.textContent} | Marginal Bracket: ${document.getElementById('fcMarg')?.textContent}`,
        `Standard Deduction: ${document.getElementById('fcStd')?.textContent} | Taxable Income: ${document.getElementById('fcTaxable')?.textContent}`,
        `Take-Home Estimate: ${document.getElementById('fcTakeHome')?.textContent}/yr`,
        'Calculated privately at https://www.taxclearance.space/tools'
      ].join('\n');
      try {
        await navigator.clipboard.writeText(text);
        window.showToast && window.showToast('Tax summary copied!', 'success');
      } catch {
        window.showToast && window.showToast('Select and copy manually.', 'info');
      }
    });
  }

  // IRS Notice Decoder (with official IRS.gov source links)
  const IRS_NOTICES = [
    { code: 'CP2000', title: 'Proposed Changes to Your Tax Return', urgency: 'high', deadline: 'By response date on notice', url: 'https://www.irs.gov/taxtopics/tc652', meaning: 'IRS computers matched third-party forms (W-2, 1099-B, 1099-NEC) and found a mismatch. This is NOT yet a formal audit or final bill.', action: 'Compare every line with your records and respond by the date printed on your notice — agree, partially agree, or disagree with documentation. Outcomes vary; do not assume balance drops to $0.' },
    { code: 'CP14', title: 'Balance Due Notice', urgency: 'high', deadline: '21 days (or due date shown)', url: 'https://www.irs.gov/individuals/understanding-your-cp14-notice', meaning: 'Your first official bill showing unpaid federal tax plus any applicable penalties and interest.', action: 'Pay via IRS.gov/payments, request a payment plan, or verify against your filed return.' },
    { code: '5071C', title: 'Identity & Return Verification', urgency: 'high', deadline: 'Verify promptly to release refund', url: 'https://www.irs.gov/individuals/understanding-your-letter-5071c-or-6331c', meaning: 'The IRS paused processing your return to confirm your identity before issuing a refund.', action: 'Verify online using your ID.me IRS account or call the official number printed on the letter.' },
    { code: 'CP05', title: 'Return Under Review', urgency: 'med', deadline: 'Up to 60 days', url: 'https://www.irs.gov/individuals/understanding-your-cp05-notice', meaning: 'The IRS is verifying income, withholding, or refundable credits. No action is requested yet.', action: 'Review W-2/1099 totals for accuracy and wait up to 60 days unless contacted.' },
    { code: 'CP504', title: 'Notice of Intent to Levy', urgency: 'high', deadline: 'Immediate action (30 days)', url: 'https://www.irs.gov/individuals/understanding-your-cp504-notice', meaning: 'Serious notice that the IRS intends to levy your state tax refund or certain assets for unpaid taxes.', action: 'Pay in full, request an installment agreement, or review collection alternatives with a licensed professional.' },
    { code: 'LT11', title: 'Final Notice of Intent to Levy & Right to Hearing', urgency: 'high', deadline: '30 days for CDP appeal', url: 'https://www.irs.gov/individuals/understanding-your-lt11-notice-or-letter-1058', meaning: 'Statutory warning before potential wage garnishment or bank levy, detailing your appeal rights.', action: 'Resolve the balance or file Form 12153 within 30 days to request a Collection Due Process hearing.' },
    { code: 'CP22A', title: 'Changes Made to Your Return', urgency: 'med', deadline: 'See date on notice', url: 'https://www.irs.gov/individuals/understanding-your-cp22a-notice', meaning: 'The IRS adjusted your return and reports an additional balance owed after a review or exam.', action: 'Verify the explanation carefully. Dispute with documentation if incorrect, or pay/arrange a plan.' },
    { code: 'CP12', title: 'Math Error — Refund Adjusted', urgency: 'low', deadline: '60 days to dispute', url: 'https://www.irs.gov/individuals/understanding-your-cp12-notice', meaning: 'The IRS corrected a calculation or credit error and adjusted your refund amount.', action: 'Check the math. If you agree, wait for the adjusted refund; if not, contact the IRS within 60 days.' },
    { code: 'CP501', title: 'Reminder — Unpaid Balance', urgency: 'med', deadline: 'Act soon to limit interest', url: 'https://www.irs.gov/individuals/understanding-your-cp501-notice', meaning: 'Follow-up reminder that an unpaid federal balance continues accruing penalties and daily interest.', action: 'Check your IRS Online Account to pay or set up an installment plan.' },
    { code: 'CP2100', title: 'Backup Withholding (B-Notice)', urgency: 'med', deadline: '15–30 business days', url: 'https://www.irs.gov/taxtopics/tc307', meaning: 'For payers/businesses: a contractor name/TIN on a filed 1099 did not match IRS records.', action: 'Send a formal W-9 solicitation ("B-Notice") promptly to avoid backup withholding rules.' }
  ];

  function initNoticeDecoder() {
    const grid = document.getElementById('noticeGrid');
    const search = document.getElementById('noticeSearch');
    if (!grid) return;
    function render(q) {
      const term = (q || '').trim().toLowerCase();
      const filtered = IRS_NOTICES.filter(n => !term || n.code.toLowerCase().includes(term) || n.title.toLowerCase().includes(term) || n.meaning.toLowerCase().includes(term));
      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p style="color:var(--ink-muted);">No matching notice found. Try CP2000, 5071C, CP14, or LT11 — or <a href="/contact" style="color:var(--brand);font-weight:700;">contact Tax Clearance</a>.</p></div>`;
        return;
      }
      grid.innerHTML = filtered.map(n => `
        <div class="notice-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.45rem;">
            <span class="notice-code">${n.code}</span>
            <span class="urgency-pill urgency-${n.urgency}">${n.urgency === 'high' ? 'Action Needed' : n.urgency === 'med' ? 'Important' : 'Low Urgency'}</span>
          </div>
          <h3 style="font-size:0.98rem;font-weight:700;color:var(--ink);margin-bottom:0.25rem;">${n.title}</h3>
          <div style="font-size:0.74rem;font-weight:700;color:var(--amber);margin-bottom:0.4rem;">⏱ Window: ${n.deadline}</div>
          <p style="font-size:0.84rem;color:var(--ink-muted);line-height:1.5;margin-bottom:0.65rem;">${n.meaning}</p>
          <div style="background:var(--surface-tint);border-radius:var(--radius-sm);padding:0.6rem 0.75rem;font-size:0.8rem;color:var(--brand-dark);line-height:1.45;margin-bottom:0.55rem;">
            <strong>Next step:</strong> ${n.action}
          </div>
          <a href="${n.url}" target="_blank" rel="noopener" style="font-size:0.76rem;font-weight:700;color:var(--brand);">Official IRS.gov Explanation ↗</a>
        </div>`).join('');
    }
    search && search.addEventListener('input', () => render(search.value));
    render('');
  }

  function initToolTabs() {
    const tabs = document.querySelectorAll('.tool-tab');
    const panels = document.querySelectorAll('.tool-panel');
    if (!tabs.length) return;
    function activate(id) {
      tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === id));
      panels.forEach(p => p.classList.toggle('active', p.id === 'panel-' + id));
    }
    tabs.forEach(t => t.addEventListener('click', () => {
      const id = t.dataset.tab;
      activate(id);
      history.replaceState(null, '', '#' + id);
    }));
    const hash = window.location.hash.replace('#', '');
    if (hash && document.getElementById('panel-' + hash)) activate(hash);
  }

  function initDeadlinesPage() {
    const listEl = document.getElementById('deadlinesList');
    if (!listEl || !window.TaxDeadlines) return;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const items = window.TaxDeadlines.list.filter(d => d.date >= new Date(today.getTime() - 10 * 86400000)).slice(0, 12);
    let nextMarked = false;
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    listEl.innerHTML = items.map((d, i) => {
      const days = Math.ceil((d.date - today) / 86400000);
      const isNext = !nextMarked && days >= 0;
      if (isNext) nextMarked = true;
      const statusHtml = days < 0 ? `<span class="urgency-pill urgency-low">Passed</span>`
        : days === 0 ? `<span class="urgency-pill urgency-high">Today!</span>`
        : `<span class="urgency-pill ${days <= 21 ? 'urgency-high' : 'urgency-med'}">${days} day${days === 1 ? '' : 's'} left</span>`;
      return `
        <div class="deadline-row ${isNext ? 'is-next' : ''}">
          <div class="dl-cal-box"><div class="dl-cal-month">${months[d.date.getMonth()]}</div><div class="dl-cal-day">${d.date.getDate()}</div><div class="dl-cal-year">${d.date.getFullYear()}</div></div>
          <div>
            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.2rem;">
              <strong style="font-size:1.02rem;color:var(--ink);">${d.title}</strong>
              ${isNext ? '<span class="cat-badge amber">Next Up</span>' : ''}
            </div>
            <p style="font-size:0.86rem;color:var(--ink-muted);line-height:1.48;margin-bottom:0.35rem;">${d.desc}</p>
            <div style="font-size:0.74rem;font-weight:700;color:var(--brand);">${d.who}</div>
          </div>
          <div class="dl-status" style="display:flex;flex-direction:column;align-items:flex-end;gap:0.5rem;">
            ${statusHtml}
            ${days >= 0 ? `<button type="button" class="btn btn-secondary btn-sm" data-ics="${i}">+ Calendar</button>` : ''}
          </div>
        </div>`;
    }).join('');
    listEl.querySelectorAll('[data-ics]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = items[parseInt(btn.dataset.ics, 10)];
        const y = d.date.getFullYear(), m = String(d.date.getMonth() + 1).padStart(2, '0'), day = String(d.date.getDate()).padStart(2, '0');
        const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//TaxClearance//IRS Deadlines//EN','BEGIN:VEVENT',`DTSTART;VALUE=DATE:${y}${m}${day}`,`SUMMARY:IRS Deadline: ${d.title}`,`DESCRIPTION:${d.desc} (via taxclearance.space)`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        a.download = `irs-deadline-${y}-${m}-${day}.ics`;
        a.click();
        window.showToast && window.showToast('Added .ics reminder download!', 'success');
      });
    });
  }

  function initChecklist() {
    const boxes = document.querySelectorAll('.prep-check');
    if (!boxes.length) return;
    const saved = JSON.parse(localStorage.getItem('tc_prep_checks') || '{}');
    function updateProgress() {
      const done = [...boxes].filter(b => b.checked).length;
      const pctVal = Math.round((done / boxes.length) * 100);
      const pctEl = document.getElementById('prepPct');
      const barEl = document.getElementById('prepBar');
      if (pctEl) pctEl.textContent = `${done} of ${boxes.length} ready (${pctVal}%)`;
      if (barEl) barEl.style.width = pctVal + '%';
    }
    boxes.forEach(cb => {
      if (saved[cb.id]) cb.checked = true;
      cb.addEventListener('change', () => {
        saved[cb.id] = cb.checked;
        localStorage.setItem('tc_prep_checks', JSON.stringify(saved));
        updateProgress();
      });
    });
    document.getElementById('resetChecklistBtn')?.addEventListener('click', () => {
      localStorage.removeItem('tc_prep_checks');
      boxes.forEach(cb => cb.checked = false);
      updateProgress();
    });
    updateProgress();
  }

  initMiniCalc();
  initBracketCalc();
  initDeductionCalc();
  initSeCalc();
  initQuarterlyCalc();
  initGainsCalc();
  initBonusCreditsCalc();
  initCopySummary();
  initNoticeDecoder();
  initToolTabs();
  initDeadlinesPage();
  initChecklist();
})();
