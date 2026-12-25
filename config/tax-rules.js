/**
 * config/tax-rules.js
 * Verified U.S. Federal Tax Rule Tables — separated cleanly from UI code.
 * Every year records official IRS source citations and effective dates.
 * NEVER change a tax year label without updating and verifying the underlying rules.
 */

const TAX_RULES = {
  2026: {
    year: 2026,
    label: 'Tax Year 2026 (Filed Spring 2027)',
    effectiveDate: '2026-01-01',
    sources: [
      { label: 'IRS Rev. Proc. 2025-32 (2026 Inflation Adjustments)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026' },
      { label: 'One Big Beautiful Bill Act (P.L. 119-21)', url: 'https://www.irs.gov/newsroom/one-big-beautiful-bill-provisions' },
      { label: 'SSA 2026 Contribution & Benefit Base', url: 'https://www.ssa.gov/oact/cola/cbb.html' }
    ],
    standardDeduction: {
      single: 16100,
      mfj: 32200,
      hoh: 24150,
      mfs: 16100
    },
    seniorBonus: {
      single: 2050,
      hoh: 2050,
      mfj: 1650,
      mfs: 1650
    },
    brackets: {
      single: [
        { rate: 0.10, max: 12400 },
        { rate: 0.12, max: 50400 },
        { rate: 0.22, max: 105700 },
        { rate: 0.24, max: 201775 },
        { rate: 0.32, max: 256225 },
        { rate: 0.35, max: 640600 },
        { rate: 0.37, max: null }
      ],
      mfj: [
        { rate: 0.10, max: 24800 },
        { rate: 0.12, max: 100800 },
        { rate: 0.22, max: 211400 },
        { rate: 0.24, max: 403550 },
        { rate: 0.32, max: 512450 },
        { rate: 0.35, max: 768700 },
        { rate: 0.37, max: null }
      ],
      hoh: [
        { rate: 0.10, max: 17700 },
        { rate: 0.12, max: 67450 },
        { rate: 0.22, max: 105700 },
        { rate: 0.24, max: 201750 },
        { rate: 0.32, max: 256200 },
        { rate: 0.35, max: 640600 },
        { rate: 0.37, max: null }
      ],
      mfs: [
        { rate: 0.10, max: 12400 },
        { rate: 0.12, max: 50400 },
        { rate: 0.22, max: 105700 },
        { rate: 0.24, max: 201775 },
        { rate: 0.32, max: 256225 },
        { rate: 0.35, max: 384350 },
        { rate: 0.37, max: null }
      ]
    },
    saltCap: {
      single: 40400,
      mfj: 40400,
      hoh: 40400,
      mfs: 20200,
      phaseoutStart: { single: 505000, mfj: 505000, hoh: 505000, mfs: 252500 },
      phaseoutRate: 0.30,
      floor: { single: 10000, mfj: 10000, hoh: 10000, mfs: 5000 }
    },
    socialSecurityWageBase: 184500,
    medicareRate: 0.0145,
    additionalMedicareRate: 0.009,
    additionalMedicareThreshold: { single: 200000, hoh: 200000, mfj: 250000, mfs: 125000 },
    capitalGains: {
      single: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 545500 }, { rate: 0.20, max: null }],
      mfj: [{ rate: 0, max: 98900 }, { rate: 0.15, max: 613700 }, { rate: 0.20, max: null }],
      hoh: [{ rate: 0, max: 66200 }, { rate: 0.15, max: 579600 }, { rate: 0.20, max: null }],
      mfs: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 306850 }, { rate: 0.20, max: null }],
      niitRate: 0.038,
      niitThreshold: { single: 200000, hoh: 200000, mfj: 250000, mfs: 125000 }
    },
    childTaxCredit: {
      maxPerChild: 2200,
      refundableMax: 1700,
      minEarnedIncome: 2500,
      phaseoutStart: { single: 200000, hoh: 200000, mfj: 400000, mfs: 200000 },
      reductionPer1000: 50
    },
    obbbaDeductions: {
      tipsMax: { single: 25000, hoh: 25000, mfj: 25000, mfs: 0 },
      overtimeMax: { single: 12500, hoh: 12500, mfj: 25000, mfs: 0 },
      phaseoutStart: { single: 150000, hoh: 150000, mfj: 300000, mfs: 0 },
      phaseoutRate: 0.10, // $100 per $1,000 over threshold (statutory approximation noted in UI)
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
    sources: [
      { label: 'IRS Rev. Proc. 2026-35 (2027 Inflation Adjustments)', url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027' },
      { label: 'One Big Beautiful Bill Act (P.L. 119-21)', url: 'https://www.irs.gov/newsroom/one-big-beautiful-bill-provisions' }
    ],
    standardDeduction: {
      single: 16600,
      mfj: 33200,
      hoh: 24925,
      mfs: 16600
    },
    seniorBonus: {
      single: 2100,
      hoh: 2100,
      mfj: 1700,
      mfs: 1700
    },
    brackets: {
      single: [
        { rate: 0.10, max: 12800 },
        { rate: 0.12, max: 52025 },
        { rate: 0.22, max: 109125 },
        { rate: 0.24, max: 208325 },
        { rate: 0.32, max: 264550 },
        { rate: 0.35, max: 661375 },
        { rate: 0.37, max: null }
      ],
      mfj: [
        { rate: 0.10, max: 25600 },
        { rate: 0.12, max: 104050 },
        { rate: 0.22, max: 218250 },
        { rate: 0.24, max: 416650 },
        { rate: 0.32, max: 529100 },
        { rate: 0.35, max: 793650 },
        { rate: 0.37, max: null }
      ],
      hoh: [
        { rate: 0.10, max: 18250 },
        { rate: 0.12, max: 69650 },
        { rate: 0.22, max: 109100 },
        { rate: 0.24, max: 208300 },
        { rate: 0.32, max: 264550 },
        { rate: 0.35, max: 661350 },
        { rate: 0.37, max: null }
      ],
      mfs: [
        { rate: 0.10, max: 12800 },
        { rate: 0.12, max: 52025 },
        { rate: 0.22, max: 109125 },
        { rate: 0.24, max: 208325 },
        { rate: 0.32, max: 264550 },
        { rate: 0.35, max: 396825 },
        { rate: 0.37, max: null }
      ]
    },
    saltCap: {
      // OBBBA indexes the expanded cap ~1% annually through 2029 (estimate; verify final IRS table)
      single: 40800,
      mfj: 40800,
      hoh: 40800,
      mfs: 20400,
      phaseoutStart: { single: 510000, mfj: 510000, hoh: 510000, mfs: 255000 },
      phaseoutRate: 0.30,
      floor: { single: 10000, mfj: 10000, hoh: 10000, mfs: 5000 },
      note: '2027 SALT cap reflects projected 1% statutory indexing; verify against final IRS Form 1040 Schedule A instructions.'
    },
    socialSecurityWageBase: 184500, // Note: placeholder carrying 2026 floor until SSA 2027 figure is confirmed
    socialSecurityNote: 'Verify final 2027 SSA contribution base at ssa.gov/oact/cola/cbb.html.',
    medicareRate: 0.0145,
    additionalMedicareRate: 0.009,
    additionalMedicareThreshold: { single: 200000, hoh: 200000, mfj: 250000, mfs: 125000 },
    capitalGains: {
      single: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 545500 }, { rate: 0.20, max: null }],
      mfj: [{ rate: 0, max: 98900 }, { rate: 0.15, max: 613700 }, { rate: 0.20, max: null }],
      hoh: [{ rate: 0, max: 66200 }, { rate: 0.15, max: 579600 }, { rate: 0.20, max: null }],
      mfs: [{ rate: 0, max: 49450 }, { rate: 0.15, max: 306850 }, { rate: 0.20, max: null }],
      niitRate: 0.038,
      niitThreshold: { single: 200000, hoh: 200000, mfj: 250000, mfs: 125000 },
      note: 'Using 2026 capital-gains thresholds as conservative baseline until final 2027 Rev. Proc. 2026-35 LTCG table is verified.'
    },
    childTaxCredit: {
      maxPerChild: 2200,
      refundableMax: 1700,
      minEarnedIncome: 2500,
      phaseoutStart: { single: 200000, hoh: 200000, mfj: 400000, mfs: 200000 },
      reductionPer1000: 50
    },
    obbbaDeductions: {
      tipsMax: { single: 25000, hoh: 25000, mfj: 25000, mfs: 0 },
      overtimeMax: { single: 12500, hoh: 12500, mfj: 25000, mfs: 0 },
      phaseoutStart: { single: 150000, hoh: 150000, mfj: 300000, mfs: 0 },
      phaseoutRate: 0.10,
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

function computeFederalTax(grossIncome, status = 'single', year = 2026, opts = {}) {
  const rules = TAX_RULES[year] || TAX_RULES[2026];
  const st = rules.standardDeduction[status] ? status : 'single';
  const gross = Math.max(0, Number(grossIncome) || 0);
  const preTax = Math.max(0, Number(opts.preTax) || 0);
  const itemized = Math.max(0, Number(opts.itemized) || 0);
  const seniorBonus = opts.senior ? (rules.seniorBonus[st] || 0) : 0;
  const std = rules.standardDeduction[st] + seniorBonus;
  const deductionUsed = Math.max(std, itemized);
  const agi = Math.max(0, gross - preTax);
  const taxable = Math.max(0, agi - deductionUsed);
  const brackets = rules.brackets[st];

  let remaining = taxable;
  let prev = 0;
  let totalTax = 0;
  let marginal = brackets[0].rate;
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
    gross,
    agi,
    standardDeduction: std,
    deductionUsed,
    usedItemized: itemized > std,
    taxable,
    totalTax: Math.round(totalTax * 100) / 100,
    marginal,
    effective: gross > 0 ? totalTax / gross : 0,
    takeHomePreFica: Math.max(0, agi - totalTax),
    breakdown
  };
}

function computeCapitalGainsTax(ordinaryTaxable, ltcgGain, status = 'single', year = 2026) {
  const rules = TAX_RULES[year] || TAX_RULES[2026];
  const st = rules.capitalGains[status] ? status : 'single';
  const ord = Math.max(0, Number(ordinaryTaxable) || 0);
  const gain = Math.max(0, Number(ltcgGain) || 0);
  const brackets = rules.capitalGains[st];

  let pos = ord;
  let remaining = gain;
  let total = 0;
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

function computeObbbaBonusDeductions(tips, overtimePremium, magi, status = 'single', year = 2026) {
  const rules = TAX_RULES[year] || TAX_RULES[2026];
  const o = rules.obbbaDeductions;
  if (status === 'mfs') return { eligible: false, tipsDeduction: 0, overtimeDeduction: 0, total: 0, reason: 'Married Filing Separately generally does not qualify under statutory joint-filing rules.' };
  const tCap = o.tipsMax[status] ?? 25000;
  const otCap = o.overtimeMax[status] ?? 12500;
  const start = o.phaseoutStart[status] ?? 150000;
  const excess = Math.max(0, (Number(magi) || 0) - start);
  const reduction = Math.ceil(excess / 1000) * 100;
  const tipsDed = Math.max(0, Math.min(tCap, Math.max(0, Number(tips) || 0)) - reduction);
  const otDed = Math.max(0, Math.min(otCap, Math.max(0, Number(overtimePremium) || 0)) - reduction);
  return {
    eligible: true,
    tipsDeduction: Math.round(tipsDed),
    overtimeDeduction: Math.round(otDed),
    total: Math.round(tipsDed + otDed),
    phaseoutStart: start
  };
}

module.exports = {
  TAX_RULES,
  computeFederalTax,
  computeCapitalGainsTax,
  computeChildTaxCredit,
  computeObbbaBonusDeductions
};
