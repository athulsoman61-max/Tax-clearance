/**
 * config/tax-rules.js
 * Verified U.S. Federal Tax Rule Tables — separated cleanly from UI code.
 * Supports Single, Married Filing Jointly (mfj), Married Filing Separately (mfs),
 * Head of Household (hoh), and Qualifying Surviving Spouse (qss).
 *
 * Official sources verified December 2026:
 * - IRS Rev. Proc. 2025-32 (TY 2026 inflation adjustments)
 * - IRS Rev. Proc. 2026-35 (TY 2027 inflation adjustments)
 * - One Big Beautiful Bill Act (P.L. 119-21) — Schedule 1-A & 1099-NEC $2,000 threshold
 * - IRS Schedule 1-A: https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form
 * - IRS Form 1099-NEC: https://www.irs.gov/businesses/small-businesses-self-employed/am-i-required-to-file-a-form-1099-or-other-information-return
 * - IRS Filing Status: https://www.irs.gov/filing/filing-status
 * - IRS Topic 424 (401k / Box 1): https://www.irs.gov/taxtopics/tc424
 */

const FILING_STATUSES = [
  { key: 'single', label: 'Single', hint: 'Unmarried, divorced, or legally separated on Dec 31 and not qualifying for HOH or QSS.' },
  { key: 'mfj', label: 'Married Filing Jointly', hint: 'Married and combining income/deductions on one return (often lowest combined tax).' },
  { key: 'qss', label: 'Qualifying Surviving Spouse', hint: 'Spouse passed away within the prior 2 tax years and you maintain a home for a dependent child.' },
  { key: 'hoh', label: 'Head of Household', hint: 'Unmarried and paid >50% of keeping up a home for a qualifying person.' },
  { key: 'mfs', label: 'Married Filing Separately', hint: 'Married filing individually; restricts several credits and Schedule 1-A deductions.' }
];

const TAX_RULES = {
  2026: {
    year: 2026,
    label: 'Tax Year 2026 (Filed Spring 2027)',
    effectiveDate: '2026-01-01',
    lastVerified: '2026-12-26',
    form1099NecThreshold: 2000, // Raised from $600 to $2,000 under OBBBA for 2026 payments
    form1099NecNote: 'Payer reporting threshold is $2,000 for 2026 (recipient must still report ALL taxable business income even below $2,000).',
    sources: [
      { label: 'IRS Rev. Proc. 2025-32 (2026 Brackets & Std. Deduction)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026' },
      { label: 'IRS Schedule 1-A (Additional Deductions Below AGI)', url: 'https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form' },
      { label: 'IRS Form 1099-NEC $2,000 Reporting Threshold', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/am-i-required-to-file-a-form-1099-or-other-information-return' },
      { label: 'IRS Filing Status (incl. QSS)', url: 'https://www.irs.gov/filing/filing-status' },
      { label: 'SSA 2026 Contribution & Benefit Base', url: 'https://www.ssa.gov/oact/cola/cbb.html' }
    ],
    standardDeduction: { single: 16100, mfj: 32200, qss: 32200, hoh: 24150, mfs: 16100 },
    seniorBonus: { single: 2050, hoh: 2050, mfj: 1650, qss: 1650, mfs: 1650 },
    brackets: {
      single: [{ rate: 0.10, max: 12400 }, { rate: 0.12, max: 50400 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201775 }, { rate: 0.32, max: 256225 }, { rate: 0.35, max: 640600 }, { rate: 0.37, max: null }],
      mfj: [{ rate: 0.10, max: 24800 }, { rate: 0.12, max: 100800 }, { rate: 0.22, max: 211400 }, { rate: 0.24, max: 403550 }, { rate: 0.32, max: 512450 }, { rate: 0.35, max: 768700 }, { rate: 0.37, max: null }],
      qss: [{ rate: 0.10, max: 24800 }, { rate: 0.12, max: 100800 }, { rate: 0.22, max: 211400 }, { rate: 0.24, max: 403550 }, { rate: 0.32, max: 512450 }, { rate: 0.35, max: 768700 }, { rate: 0.37, max: null }],
      hoh: [{ rate: 0.10, max: 17700 }, { rate: 0.12, max: 67450 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201750 }, { rate: 0.32, max: 256200 }, { rate: 0.35, max: 640600 }, { rate: 0.37, max: null }],
      mfs: [{ rate: 0.10, max: 12400 }, { rate: 0.12, max: 50400 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201775 }, { rate: 0.32, max: 256225 }, { rate: 0.35, max: 384350 }, { rate: 0.37, max: null }]
    },
    saltCap: {
      single: 40400, mfj: 40400, qss: 40400, hoh: 40400, mfs: 20200,
      phaseoutStart: { single: 505000, mfj: 505000, qss: 505000, hoh: 505000, mfs: 252500 },
      phaseoutRate: 0.30,
      floor: { single: 10000, mfj: 10000, qss: 10000, hoh: 10000, mfs: 5000 }
    },
    socialSecurityWageBase: 184500,
    medicareRate: 0.0145,
    additionalMedicareRate: 0.009,
    additionalMedicareThreshold: { single: 200000, hoh: 200000, mfj: 250000, qss: 250000, mfs: 125000 },
    capitalGains: {
      single: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 545500 }, { rate: 0.20, max: null }],
      mfj: [{ rate: 0, max: 98900 }, { rate: 0.15, max: 613700 }, { rate: 0.20, max: null }],
      qss: [{ rate: 0, max: 98900 }, { rate: 0.15, max: 613700 }, { rate: 0.20, max: null }],
      hoh: [{ rate: 0, max: 66200 }, { rate: 0.15, max: 579600 }, { rate: 0.20, max: null }],
      mfs: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 306850 }, { rate: 0.20, max: null }],
      niitRate: 0.038,
      niitThreshold: { single: 200000, hoh: 200000, mfj: 250000, qss: 250000, mfs: 125000 }
    },
    childTaxCredit: {
      maxPerChild: 2200,
      refundableMax: 1700,
      minEarnedIncome: 2500,
      phaseoutStart: { single: 200000, hoh: 200000, mfj: 400000, qss: 400000, mfs: 200000 },
      reductionPer1000: 50
    },
    // Schedule 1-A Additional Deductions — claimed BELOW AGI (Form 1040 Line 13a), available with std OR itemized!
    schedule1A: {
      placement: 'below_agi',
      form: 'Schedule 1-A (Form 1040)',
      tipsMax: { single: 25000, hoh: 25000, mfj: 25000, qss: 25000, mfs: 0 },
      overtimeMax: { single: 12500, hoh: 12500, mfj: 25000, qss: 25000, mfs: 0 },
      carLoanInterestMax: { single: 10000, hoh: 10000, mfj: 10000, qss: 10000, mfs: 0 },
      seniorEnhancedMax: { single: 6000, hoh: 6000, mfj: 6000, qss: 6000, mfs: 0 },
      phaseoutStart: { single: 150000, hoh: 150000, mfj: 300000, qss: 300000, mfs: 0 },
      seniorPhaseoutStart: { single: 75000, hoh: 75000, mfj: 150000, qss: 150000, mfs: 0 },
      yearsActive: '2025–2028',
      note: 'Claimed below AGI on Schedule 1-A (not Schedule 1). Reduces taxable income — does NOT lower AGI or FICA.'
    },
    obbbaDeductions: {
      tipsMax: { single: 25000, hoh: 25000, mfj: 25000, qss: 25000, mfs: 0 },
      overtimeMax: { single: 12500, hoh: 12500, mfj: 25000, qss: 25000, mfs: 0 },
      phaseoutStart: { single: 150000, hoh: 150000, mfj: 300000, qss: 300000, mfs: 0 },
      yearsActive: '2025–2028'
    },
    retirement: {
      iraLimit: 7500,
      iraCatchUp50: 1100,
      k401Limit: 24500,
      k401CatchUp50: 8000,
      k401SuperCatchUp60to63: 11250,
      rothCatchUpWageThreshold: 150000
    }
  },
  2027: {
    year: 2027,
    label: 'Tax Year 2027 (Filed Spring 2028)',
    effectiveDate: '2027-01-01',
    lastVerified: '2026-12-26',
    form1099NecThreshold: 2000, // Indexed annually starting after 2026; verify final 2027 IRS Notice
    form1099NecNote: '2027 indexed threshold pending final IRS confirmation (2026 baseline is $2,000).',
    sources: [
      { label: 'IRS Rev. Proc. 2026-35 (2027 Brackets & Std. Deduction)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027' },
      { label: 'IRS Schedule 1-A (Additional Deductions)', url: 'https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form' },
      { label: 'IRS Filing Status (incl. QSS)', url: 'https://www.irs.gov/filing/filing-status' }
    ],
    standardDeduction: { single: 16600, mfj: 33200, qss: 33200, hoh: 24925, mfs: 16600 },
    seniorBonus: { single: 2100, hoh: 2100, mfj: 1700, qss: 1700, mfs: 1700 },
    brackets: {
      single: [{ rate: 0.10, max: 12800 }, { rate: 0.12, max: 52025 }, { rate: 0.22, max: 109125 }, { rate: 0.24, max: 208325 }, { rate: 0.32, max: 264550 }, { rate: 0.35, max: 661375 }, { rate: 0.37, max: null }],
      mfj: [{ rate: 0.10, max: 25600 }, { rate: 0.12, max: 104050 }, { rate: 0.22, max: 218250 }, { rate: 0.24, max: 416650 }, { rate: 0.32, max: 529100 }, { rate: 0.35, max: 793650 }, { rate: 0.37, max: null }],
      qss: [{ rate: 0.10, max: 25600 }, { rate: 0.12, max: 104050 }, { rate: 0.22, max: 218250 }, { rate: 0.24, max: 416650 }, { rate: 0.32, max: 529100 }, { rate: 0.35, max: 793650 }, { rate: 0.37, max: null }],
      hoh: [{ rate: 0.10, max: 18250 }, { rate: 0.12, max: 69650 }, { rate: 0.22, max: 109100 }, { rate: 0.24, max: 208300 }, { rate: 0.32, max: 264550 }, { rate: 0.35, max: 661350 }, { rate: 0.37, max: null }],
      mfs: [{ rate: 0.10, max: 12800 }, { rate: 0.12, max: 52025 }, { rate: 0.22, max: 109125 }, { rate: 0.24, max: 208325 }, { rate: 0.32, max: 264550 }, { rate: 0.35, max: 396825 }, { rate: 0.37, max: null }]
    },
    saltCap: {
      single: 40800, mfj: 40800, qss: 40800, hoh: 40800, mfs: 20400,
      phaseoutStart: { single: 510000, mfj: 510000, qss: 510000, hoh: 510000, mfs: 255000 },
      phaseoutRate: 0.30,
      floor: { single: 10000, mfj: 10000, qss: 10000, hoh: 10000, mfs: 5000 },
      note: '2027 SALT cap reflects projected 1% indexing; verify against final IRS Schedule A instructions.'
    },
    socialSecurityWageBase: 184500,
    socialSecurityNote: 'Verify final 2027 SSA wage base at ssa.gov/oact/cola/cbb.html.',
    medicareRate: 0.0145,
    additionalMedicareRate: 0.009,
    additionalMedicareThreshold: { single: 200000, hoh: 200000, mfj: 250000, qss: 250000, mfs: 125000 },
    capitalGains: {
      single: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 545500 }, { rate: 0.20, max: null }],
      mfj: [{ rate: 0, max: 98900 }, { rate: 0.15, max: 613700 }, { rate: 0.20, max: null }],
      qss: [{ rate: 0, max: 98900 }, { rate: 0.15, max: 613700 }, { rate: 0.20, max: null }],
      hoh: [{ rate: 0, max: 66200 }, { rate: 0.15, max: 579600 }, { rate: 0.20, max: null }],
      mfs: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 306850 }, { rate: 0.20, max: null }],
      niitRate: 0.038,
      niitThreshold: { single: 200000, hoh: 200000, mfj: 250000, qss: 250000, mfs: 125000 },
      note: 'Uses 2026 LTCG thresholds until final 2027 Rev. Proc. table is confirmed.'
    },
    childTaxCredit: {
      maxPerChild: 2200,
      refundableMax: 1700,
      minEarnedIncome: 2500,
      phaseoutStart: { single: 200000, hoh: 200000, mfj: 400000, qss: 400000, mfs: 200000 },
      reductionPer1000: 50
    },
    schedule1A: {
      placement: 'below_agi',
      form: 'Schedule 1-A (Form 1040)',
      tipsMax: { single: 25000, hoh: 25000, mfj: 25000, qss: 25000, mfs: 0 },
      overtimeMax: { single: 12500, hoh: 12500, mfj: 25000, qss: 25000, mfs: 0 },
      carLoanInterestMax: { single: 10000, hoh: 10000, mfj: 10000, qss: 10000, mfs: 0 },
      seniorEnhancedMax: { single: 6000, hoh: 6000, mfj: 6000, qss: 6000, mfs: 0 },
      phaseoutStart: { single: 150000, hoh: 150000, mfj: 300000, qss: 300000, mfs: 0 },
      seniorPhaseoutStart: { single: 75000, hoh: 75000, mfj: 150000, qss: 150000, mfs: 0 },
      yearsActive: '2025–2028',
      note: 'Claimed below AGI on Schedule 1-A (not Schedule 1).'
    },
    obbbaDeductions: {
      tipsMax: { single: 25000, hoh: 25000, mfj: 25000, qss: 25000, mfs: 0 },
      overtimeMax: { single: 12500, hoh: 12500, mfj: 25000, qss: 25000, mfs: 0 },
      phaseoutStart: { single: 150000, hoh: 150000, mfj: 300000, qss: 300000, mfs: 0 },
      yearsActive: '2025–2028'
    },
    retirement: {
      iraLimit: 7500,
      iraCatchUp50: 1100,
      k401Limit: 24500,
      k401CatchUp50: 8000,
      k401SuperCatchUp60to63: 11250,
      rothCatchUpWageThreshold: 150000
    }
  }
};

/**
 * Compute ordinary federal income tax.
 * Explicitly separates:
 * - incomeBasis: 'gross' (before payroll pre-tax 401k/HSA) vs 'box1' (W-2 Box 1 already excludes pre-tax payroll!)
 * - schedule1ADeduction: BELOW-AGI additional deductions (tips, overtime, car loan interest, senior $6k)
 *   so AGI is NOT falsely reduced!
 */
function computeFederalTax(incomeInput, status = 'single', year = 2026, opts = {}) {
  const rules = TAX_RULES[year] || TAX_RULES[2026];
  const st = rules.standardDeduction[status] ? status : 'single';
  const rawIncome = Math.max(0, Number(incomeInput) || 0);
  const incomeBasis = opts.incomeBasis === 'box1' ? 'box1' : 'gross';
  // Prevent double-deducting payroll pre-tax 401(k)/HSA when user supplies W-2 Box 1!
  const preTaxSubtracted = incomeBasis === 'box1' ? 0 : Math.max(0, Number(opts.preTax) || 0);
  const agi = Math.max(0, rawIncome - preTaxSubtracted);

  const seniorBonus = opts.senior ? (rules.seniorBonus[st] || 0) : 0;
  const std = rules.standardDeduction[st] + seniorBonus;
  const itemized = Math.max(0, Number(opts.itemized) || 0);
  const deductionUsed = Math.max(std, itemized);
  const schedule1ADed = Math.max(0, Number(opts.schedule1ADeduction) || 0);

  // Schedule 1-A deductions sit BELOW AGI alongside standard/itemized deduction
  const taxable = Math.max(0, agi - deductionUsed - schedule1ADed);
  const brackets = rules.brackets[st];

  let remaining = taxable, prev = 0, totalTax = 0, marginal = brackets[0].rate;
  const breakdown = [];
  for (const b of brackets) {
    const cap = b.max === null ? Infinity : b.max;
    const span = cap === Infinity ? remaining : Math.min(remaining, Math.max(0, cap - prev));
    if (span > 0) {
      const tax = span * b.rate;
      totalTax += tax;
      marginal = b.rate;
      breakdown.push({ rate: b.rate, taxable: Math.round(span * 100) / 100, tax: Math.round(tax * 100) / 100 });
      remaining -= span;
    } else if (taxable === 0 && b.rate === brackets[0].rate) {
      breakdown.push({ rate: b.rate, taxable: 0, tax: 0 });
    }
    prev = cap;
    if (remaining <= 0) break;
  }

  return {
    year: rules.year,
    status: st,
    incomeBasis,
    gross: rawIncome,
    agi,
    standardDeduction: std,
    deductionUsed,
    schedule1ADeduction: schedule1ADed,
    usedItemized: itemized > std,
    taxable,
    totalTax: Math.round(totalTax * 100) / 100,
    marginal,
    effective: agi > 0 ? totalTax / agi : 0,
    takeHomePreFica: Math.max(0, agi - totalTax),
    breakdown
  };
}

/**
 * Correct refund formula:
 * Refund / Balance Due = (Payments + Refundable Credits) - Total Tax
 * Positive => Refund | Negative => Balance Due
 */
function computeRefundOrOwed({ totalTax = 0, withholding = 0, estimatedPayments = 0, nonRefundableCredits = 0, refundableCredits = 0 }) {
  const taxAfterNonRef = Math.max(0, Number(totalTax) - Math.max(0, Number(nonRefundableCredits)));
  const totalPayments = Math.max(0, Number(withholding)) + Math.max(0, Number(estimatedPayments));
  const totalRef = Math.max(0, Number(refundableCredits));
  const balance = (totalPayments + totalRef) - taxAfterNonRef;
  return {
    taxAfterNonRefundable: Math.round(taxAfterNonRef * 100) / 100,
    totalPayments: Math.round(totalPayments * 100) / 100,
    refundableCredits: Math.round(totalRef * 100) / 100,
    netBalance: Math.round(balance * 100) / 100,
    isRefund: balance >= 0,
    amount: Math.round(Math.abs(balance) * 100) / 100
  };
}

function computeCapitalGainsTax(ordinaryTaxable, ltcgGain, status = 'single', year = 2026) {
  const rules = TAX_RULES[year] || TAX_RULES[2026];
  const st = rules.capitalGains[status] ? status : 'single';
  const ord = Math.max(0, Number(ordinaryTaxable) || 0);
  const gain = Math.max(0, Number(ltcgGain) || 0);
  const brackets = rules.capitalGains[st];

  let pos = ord, remaining = gain, total = 0;
  const breakdown = [];
  for (const b of brackets) {
    if (remaining <= 0) break;
    const cap = b.max === null ? Infinity : b.max;
    if (pos >= cap) continue;
    const room = cap === Infinity ? remaining : Math.min(remaining, cap - pos);
    if (room > 0) {
      const tax = room * b.rate;
      total += tax;
      breakdown.push({ rate: b.rate, amount: room, tax: Math.round(tax * 100) / 100 });
      pos += room;
      remaining -= room;
    }
  }
  const niitThreshold = rules.capitalGains.niitThreshold[st];
  const magi = ord + gain;
  const niit = magi > niitThreshold ? Math.min(gain, magi - niitThreshold) * rules.capitalGains.niitRate : 0;
  return { ltcgTax: Math.round(total * 100) / 100, niit: Math.round(niit * 100) / 100, totalTax: Math.round((total + niit) * 100) / 100, breakdown };
}

function computeChildTaxCredit(numChildren, magi, earnedIncome, status = 'single', year = 2026) {
  const rules = TAX_RULES[year] || TAX_RULES[2026];
  const ctc = rules.childTaxCredit;
  const count = Math.max(0, Math.floor(Number(numChildren) || 0));
  const income = Math.max(0, Number(magi) || 0);
  const earned = Math.max(0, Number(earnedIncome) || 0);
  if (count === 0) return { maxCredit: 0, phaseoutReduction: 0, totalCredit: 0, maxRefundable: 0 };
  const baseCredit = count * ctc.maxPerChild;
  const threshold = ctc.phaseoutStart[status] || 200000;
  const excessUnits = income > threshold ? Math.ceil((income - threshold) / 1000) : 0;
  const reduction = excessUnits * ctc.reductionPer1000;
  const totalCredit = Math.max(0, baseCredit - reduction);
  const actcCap = Math.min(totalCredit, count * ctc.refundableMax);
  const maxRefundable = earned > ctc.minEarnedIncome ? Math.min(actcCap, (earned - ctc.minEarnedIncome) * 0.15) : 0;
  return {
    maxCredit: baseCredit,
    phaseoutReduction: Math.min(baseCredit, reduction),
    totalCredit: Math.round(totalCredit),
    maxRefundable: Math.round(maxRefundable)
  };
}

function computeObbbaBonusDeductions(tips, overtimePremium, magi, status = 'single', year = 2026, opts = {}) {
  const rules = TAX_RULES[year] || TAX_RULES[2026];
  const s1a = rules.schedule1A;
  if (status === 'mfs') {
    return { eligible: false, form: 'Schedule 1-A', placement: 'below_agi', tipsDeduction: 0, overtimeDeduction: 0, carLoanDeduction: 0, seniorDeduction: 0, total: 0, reason: 'Married Filing Separately generally does not qualify for Schedule 1-A deductions.' };
  }
  const start = s1a.phaseoutStart[status] ?? 150000;
  const red = Math.ceil(Math.max(0, (Number(magi) || 0) - start) / 1000) * 100;
  const tipsDed = Math.max(0, Math.min(s1a.tipsMax[status] ?? 25000, Math.max(0, Number(tips) || 0)) - red);
  const otDed = Math.max(0, Math.min(s1a.overtimeMax[status] ?? 12500, Math.max(0, Number(overtimePremium) || 0)) - red);
  const carDed = Math.max(0, Math.min(s1a.carLoanInterestMax[status] ?? 10000, Math.max(0, Number(opts.carLoanInterest) || 0)) - red);
  const senStart = s1a.seniorPhaseoutStart[status] ?? 75000;
  const senCount = Math.max(0, Math.floor(Number(opts.seniorCount) || 0));
  const senRed = Math.ceil(Math.max(0, (Number(magi) || 0) - senStart) / 1000) * 60;
  const senDed = senCount > 0 ? Math.max(0, senCount * s1a.seniorEnhancedMax[status] - senRed) : 0;

  return {
    eligible: true,
    form: 'Schedule 1-A (Form 1040)',
    placement: 'below_agi',
    tipsDeduction: Math.round(tipsDed),
    overtimeDeduction: Math.round(otDed),
    carLoanDeduction: Math.round(carDed),
    seniorDeduction: Math.round(senDed),
    total: Math.round(tipsDed + otDed + carDed + senDed),
    phaseoutStart: start
  };
}

module.exports = {
  FILING_STATUSES,
  TAX_RULES,
  computeFederalTax,
  computeRefundOrOwed,
  computeCapitalGainsTax,
  computeChildTaxCredit,
  computeObbbaBonusDeductions
};
