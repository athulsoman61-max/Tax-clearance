// ═══════════════════════════════════════════════════════════════════
// Tax Clearance — Companion Core (Shared State, Task Generator & Helpers)
// Privacy-first: Stored strictly in browser localStorage. ZERO SSNs,
// bank details, raw documents, or server-side personal tax profiles.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  const STORAGE_KEY = 'tc_filing_plan_v1';
  const CONSENT_KEY = 'tc_analytics_consent_v1';

  const STATUS_META = {
    single: { label: 'Single', hint: 'Unmarried, divorced, or legally separated on Dec 31 and not qualifying for HOH or QSS.' },
    mfj: { label: 'Married Filing Jointly', hint: 'Married and combining income & deductions on one return (often lowest combined tax).' },
    qss: { label: 'Qualifying Surviving Spouse', hint: 'Spouse died within the prior 2 tax years and you maintain a home for a dependent child.' },
    hoh: { label: 'Head of Household', hint: 'Unmarried and paid more than half the cost of keeping up a home for a qualifying person.' },
    mfs: { label: 'Married Filing Separately', hint: 'Married filing individually; generally disqualifies Schedule 1-A deductions and restricts credits.' },
    not_sure: { label: 'Not Sure Yet', hint: 'We will include a filing-status check step so you can verify eligibility before filing.' }
  };

  const INCOME_OPTIONS = [
    { id: 'w2', label: 'W-2 Employee Job', desc: 'Regular paycheck with employer tax withholding' },
    { id: '1099', label: 'Freelance / 1099 / Gig', desc: 'Contract work, consulting, Uber/DoorDash, side hustle' },
    { id: 'business', label: 'Small Business / LLC', desc: 'Sole prop or single-member business income & expenses' },
    { id: 'invest', label: 'Stocks, ETFs, Crypto or Interest', desc: 'Brokerage sales, dividends, bank interest, digital assets' },
    { id: 'retire', label: 'Retirement / Social Security', desc: '401(k)/IRA distributions, pension, or SSA-1099' },
    { id: 'rental', label: 'Rental Property Income', desc: 'Landlord income, repairs, mortgage interest, depreciation' },
    { id: 'foreign', label: 'Foreign Income or Accounts', desc: 'Non-U.S. wages, bank accounts, or investments' },
    { id: 'other', label: 'Other Income', desc: 'Unemployment (1099-G), gambling, alimony, or prizes' },
    { id: 'none', label: 'None / Unsure Yet', desc: 'Start with a minimal baseline checklist' }
  ];

  const CIRCUMSTANCE_OPTIONS = [
    { id: 'dependents', label: 'Dependents / Children', desc: 'Check CTC ($2,200/child), ACTC, or childcare credit' },
    { id: 'senior', label: 'Age 65 or Older', desc: 'Extra standard deduction + Schedule 1-A $6,000 senior deduction' },
    { id: 'student', label: 'Student / Tuition / Loans', desc: '1098-T education credits or 1098-E student loan interest' },
    { id: 'homeowner', label: 'Homeowner / Mortgage', desc: '1098 mortgage interest & 2026 $40,400 SALT cap check' },
    { id: 'marketplace', label: 'Healthcare.gov (ACA)', desc: 'Form 1095-A & required Form 8962 reconciliation' },
    { id: 'moved', label: 'Moved Between States', desc: 'Part-year resident returns in two or more states' },
    { id: 'tips_ot', label: 'Tips, Overtime or New Car Loan', desc: 'Check Schedule 1-A below-AGI deductions (2025–2028)' },
    { id: 'other_complex', label: 'Other Complexity / IRS Notice', desc: 'Audits, CP2000 letter, estate/trust, or prior-year unfiled' }
  ];

  const AGI_LABELS = {
    under70: '$70,000 or less',
    '70to95': '$70,001 – $95,000',
    over95: 'Over $95,000',
    unsure: 'Not sure yet'
  };

  function trackEvent(name, context) {
    try {
      const payload = JSON.stringify({ event: name, context: String(context || '').slice(0, 60) });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/funnel-event', new Blob([payload], { type: 'application/json' }));
      } else {
        fetch('/api/funnel-event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
      }
    } catch {}
  }

  function defaultPlan() {
    return {
      version: 1,
      taxYear: 2026,
      createdAt: null,
      updatedAt: null,
      onboardingDone: false,
      lastStage: 'documents',
      selectedSoftwareId: null,
      answers: {
        taxYear: 2026,
        filingStatus: 'single',
        incomeSources: ['w2'],
        circumstances: [],
        agiBand: 'unsure',
        stateComplexity: 'single'
      },
      tasks: {},
      undoStack: []
    };
  }

  function loadPlan() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      const base = defaultPlan();
      return {
        ...base,
        ...parsed,
        answers: { ...base.answers, ...(parsed.answers || {}) },
        tasks: (parsed.tasks && typeof parsed.tasks === 'object') ? parsed.tasks : {},
        undoStack: Array.isArray(parsed.undoStack) ? parsed.undoStack.slice(-15) : []
      };
    } catch {
      return null;
    }
  }

  function savePlan(plan) {
    try {
      plan.updatedAt = new Date().toISOString();
      if (!plan.createdAt) plan.createdAt = plan.updatedAt;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
      return true;
    } catch {
      return false;
    }
  }

  function clearPlan() {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }

  function isComplexSituation(answers) {
    const inc = answers.incomeSources || [];
    const circ = answers.circumstances || [];
    return (
      inc.includes('rental') ||
      inc.includes('foreign') ||
      inc.includes('business') ||
      answers.stateComplexity === 'multi' ||
      circ.includes('moved') ||
      circ.includes('other_complex')
    );
  }

  /**
   * Generate structured tasks across all 6 stages based on onboarding answers.
   * Preserves existing task completion statuses when user edits answers.
   */
  function buildStageTasks(answers) {
    const yr = Number(answers.taxYear) === 2027 ? 2027 : 2026;
    const inc = new Set(answers.incomeSources || []);
    const circ = new Set(answers.circumstances || []);
    const status = answers.filingStatus || 'not_sure';

    // Stage A — Gather documents
    const docs = [
      {
        id: 'doc_prior_agi',
        title: 'Last year’s accepted Form 1040 (Prior-Year AGI)',
        desc: 'Needed to electronically sign your return and verify identity with the IRS.',
        where: 'Download from last year’s tax software account, your PDF folder, or your IRS Online Account transcript (irs.gov/account).',
        url: 'https://www.irs.gov/individuals/get-transcript',
        urlLabel: 'IRS Transcript Portal'
      },
      {
        id: 'doc_bank_routing',
        title: 'Direct deposit routing & account numbers (keep private)',
        desc: 'Keep handy only when ready to enter into your chosen e-file software — never enter them here.',
        where: 'Bottom of a paper check or inside your bank’s mobile app under “Account Details.”',
        url: 'https://www.irs.gov/refunds/get-your-refund-faster-tell-irs-to-direct-deposit-your-refund-to-one-two-or-three-accounts',
        urlLabel: 'IRS Direct Deposit Info'
      }
    ];
    if (inc.has('w2') || inc.size === 0 || inc.has('none')) {
      docs.push({
        id: 'doc_w2',
        title: `Form W-2 from every ${yr} employer`,
        desc: 'Shows wages (Box 1 — pre-tax 401k/HSA already removed) and federal tax withheld (Box 2).',
        where: 'Payroll portals (ADP, Gusto, Workday, Paychex) or mail. Employers must furnish W-2s by late January.',
        url: 'https://www.irs.gov/forms-pubs/about-form-w-2',
        urlLabel: 'IRS Form W-2 Guide',
        guide: '/diy/how-to-file-w2'
      });
    }
    if (inc.has('1099') || inc.has('business')) {
      docs.push({
        id: 'doc_1099_nec',
        title: 'Forms 1099-NEC / 1099-K + income ledger',
        desc: `For ${yr}, payers issue 1099-NEC at $2,000+ (raised from $600), but ALL taxable business income must still be reported even below $2,000.`,
        where: 'Client emails, Upwork/Fiverr dashboards, Stripe/PayPal/Square tax centers, and your bank deposits.',
        url: 'https://www.irs.gov/businesses/small-businesses-self-employed/am-i-required-to-file-a-form-1099-or-other-information-return',
        urlLabel: 'IRS 1099-NEC Rules',
        guide: '/diy/w2-and-1099-together'
      });
      docs.push({
        id: 'doc_biz_expenses',
        title: 'Business expense receipts & mileage log',
        desc: 'Software, equipment, supplies, marketing, home office, and documented business miles lower Schedule C net profit.',
        where: 'Business credit card statements, bookkeeping software, receipts folder, and mileage tracker.',
        url: 'https://www.irs.gov/forms-pubs/about-schedule-c-form-1040',
        urlLabel: 'IRS Schedule C'
      });
    }
    if (inc.has('invest')) {
      docs.push({
        id: 'doc_1099_int_div',
        title: 'Forms 1099-INT & 1099-DIV (all bank/savings interest)',
        desc: 'All taxable interest must be reported on your return — even if under $10 or no 1099-INT was issued.',
        where: 'Online banking, high-yield savings, TreasuryDirect, and brokerage “Tax Documents” tabs.',
        url: 'https://www.irs.gov/taxtopics/tc403',
        urlLabel: 'IRS Topic 403 (Interest)'
      });
      docs.push({
        id: 'doc_1099_b_da',
        title: 'Forms 1099-B / 1099-DA + cost basis records',
        desc: 'Reports stock, ETF, mutual fund, and digital asset sales. Verify cost basis isn’t missing or $0.',
        where: 'Brokerage or crypto exchange tax center (available mid-February to mid-March).',
        url: 'https://www.irs.gov/forms-pubs/about-form-8949',
        urlLabel: 'IRS Form 8949'
      });
    }
    if (inc.has('retire')) {
      docs.push({
        id: 'doc_1099_r',
        title: 'Form 1099-R & SSA-1099 (Retirement / Social Security)',
        desc: 'Reports 401(k)/IRA withdrawals, rollovers, pensions, and Social Security benefits.',
        where: 'Retirement custodian portal (Fidelity, Vanguard, Schwab) and ssa.gov/myaccount.',
        url: 'https://www.irs.gov/forms-pubs/about-form-1099-r',
        urlLabel: 'IRS Form 1099-R'
      });
    }
    if (inc.has('rental')) {
      docs.push({
        id: 'doc_rental',
        title: 'Rental income, expenses & depreciation basis',
        desc: 'Annual rent collected, repairs, insurance, property taxes, mortgage interest, and prior depreciation schedule.',
        where: 'Property manager year-end statement, bank ledger, and prior-year Schedule E.',
        url: 'https://www.irs.gov/forms-pubs/about-schedule-e-form-1040',
        urlLabel: 'IRS Schedule E'
      });
    }
    if (inc.has('foreign')) {
      docs.push({
        id: 'doc_foreign',
        title: 'Foreign income statements & max account balances',
        desc: 'Foreign bank accounts exceeding $10,000 aggregate may trigger separate FBAR (FinCEN 114) reporting.',
        where: 'Foreign bank annual statements, employer tax summaries, and foreign tax receipts.',
        url: 'https://www.irs.gov/businesses/small-businesses-self-employed/report-of-foreign-bank-and-financial-accounts-fbar',
        urlLabel: 'IRS FBAR Guide'
      });
    }
    if (inc.has('other')) {
      docs.push({
        id: 'doc_other',
        title: 'Other income forms (1099-G, W-2G, 1099-MISC)',
        desc: 'Unemployment benefits, taxable state refunds, gambling winnings, or miscellaneous income.',
        where: 'State labor agency portal, payer mailings, or IRS Wage & Income Transcript.',
        url: 'https://www.irs.gov/forms-pubs/about-form-1099-g',
        urlLabel: 'IRS Form 1099-G'
      });
    }
    if (circ.has('homeowner')) {
      docs.push({
        id: 'doc_1098',
        title: 'Form 1098 (Mortgage Interest & Property Taxes)',
        desc: 'Compare against the standard deduction using the expanded SALT cap rules.',
        where: 'Mortgage lender online portal and county property tax bill.',
        url: 'https://www.irs.gov/forms-pubs/about-form-1098',
        urlLabel: 'IRS Form 1098'
      });
    }
    if (circ.has('marketplace')) {
      docs.push({
        id: 'doc_1095a',
        title: 'Form 1095-A (Healthcare.gov Marketplace)',
        desc: 'Required to file Form 8962 and reconcile Premium Tax Credits — omitting it causes IRS e-file rejections.',
        where: 'HealthCare.gov account messages or your state health exchange portal.',
        url: 'https://www.irs.gov/forms-pubs/about-form-8962',
        urlLabel: 'IRS Form 8962'
      });
    }
    if (circ.has('student')) {
      docs.push({
        id: 'doc_1098_edu',
        title: 'Forms 1098-T (Tuition) & 1098-E (Student Loan Interest)',
        desc: 'Used for American Opportunity / Lifetime Learning credits and student loan interest deduction.',
        where: 'University bursar portal and student loan servicer tax statements.',
        url: 'https://www.irs.gov/credits-deductions/individuals/education-credits-aotc-llc',
        urlLabel: 'IRS Education Credits'
      });
    }
    if (circ.has('dependents')) {
      docs.push({
        id: 'doc_dependents',
        title: 'Dependent details & childcare provider EIN/receipts',
        desc: 'Confirm legal names/SSNs match Social Security cards exactly; gather daycare totals if claiming the credit.',
        where: 'Physical Social Security cards (keep off this site) and daycare annual tax statement.',
        url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit',
        urlLabel: 'IRS Child Tax Credit'
      });
    }
    if (circ.has('tips_ot')) {
      docs.push({
        id: 'doc_tips_ot_car',
        title: 'Tips, FLSA overtime premium & qualified car loan statements',
        desc: 'Only the FLSA overtime “half” premium qualifies — check W-2 Box 12/14 or year-end pay stub + Form 1098-VLI for new car loan interest.',
        where: 'Final pay stub, employer HR summary, or auto lender year-end interest statement.',
        url: 'https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form',
        urlLabel: 'IRS Schedule 1-A'
      });
    }

    // Stage B — Review personal filing situation
    const situation = [
      {
        id: 'sit_status',
        title: `Confirm filing status (${STATUS_META[status]?.label || 'Verify'})`,
        desc: status === 'not_sure'
          ? 'Compare Single, Head of Household, Married Filing Jointly, MFS, and Qualifying Surviving Spouse (QSS) eligibility rules.'
          : status === 'mfs'
            ? 'Double-check whether Married Filing Separately makes sense — it generally restricts Schedule 1-A deductions and several credits.'
            : status === 'qss'
              ? 'Verify you meet all QSS tests (spouse died in prior 2 years, unmarried, qualifying dependent child, paid >50% home costs).'
              : 'Confirm your marital status on December 31 and whether HOH or QSS applies.',
        where: 'IRS Interactive Tax Assistant confirms filing status in under 5 minutes without storing private info.',
        url: 'https://www.irs.gov/help/ita/what-is-my-filing-status',
        urlLabel: 'IRS Filing Status Tool'
      },
      {
        id: 'sit_state',
        title: answers.stateComplexity === 'multi'
          ? 'Map out each state where you lived or worked'
          : answers.stateComplexity === 'none'
            ? 'Verify whether you have any state return obligation'
            : 'Check your state filing deadline and local tax rules',
        desc: answers.stateComplexity === 'multi'
          ? 'Part-year and multi-state returns require allocating income between states. Some free software tiers exclude multi-state.'
          : 'Federal and state returns are filed separately; state rules can differ on deductions and Schedule 1-A.',
        where: 'Your state Department of Revenue website.',
        url: 'https://www.irs.gov/businesses/small-businesses-self-employed/state-government-websites',
        urlLabel: 'State Tax Agencies'
      },
      {
        id: 'sit_ippin',
        title: 'Check if you have an IRS Identity Protection PIN (IP PIN)',
        desc: 'If you opted in or experienced identity theft, your return will be rejected without the current-year 6-digit IP PIN.',
        where: 'Log into your IRS Online Account (irs.gov/getanippin) each January for your new PIN.',
        url: 'https://www.irs.gov/identity-theft-fraud-scams/get-an-identity-protection-pin',
        urlLabel: 'IRS IP PIN Info'
      }
    ];
    if (circ.has('dependents')) {
      situation.push({
        id: 'sit_dependents',
        title: 'Confirm no other taxpayer is claiming your dependent',
        desc: 'Duplicate dependent SSNs are a top cause of e-file rejections (especially after separation/custody changes).',
        where: 'Check IRS tie-breaker rules in Publication 501.',
        url: 'https://www.irs.gov/publications/p501',
        urlLabel: 'IRS Pub 501'
      });
    }

    // Stage C — Review income & possible deductions/credits
    const incomeCredits = [
      {
        id: 'ic_income_basis',
        title: 'Avoid double-deducting pre-tax 401(k) / HSA amounts',
        desc: 'W-2 Box 1 already excludes pre-tax payroll contributions. Do not subtract them a second time when estimating or entering income.',
        where: 'Compare your final pay stub gross pay to W-2 Box 1 and Box 12.',
        url: 'https://www.irs.gov/taxtopics/tc424',
        urlLabel: 'IRS Topic 424'
      },
      {
        id: 'ic_std_vs_item',
        title: `Compare ${yr} standard deduction vs. itemized (Schedule A)`,
        desc: yr === 2026
          ? '2026 standard deduction is $16,100 (Single/MFS), $24,150 (HOH), $32,200 (MFJ/QSS). SALT cap is $40,400 ($20,200 MFS) with phase-out above $505k MAGI.'
          : '2027 standard deduction is $16,600 (Single/MFS), $24,925 (HOH), $33,200 (MFJ/QSS).',
        where: 'Use our free Standard vs. Itemized calculator.',
        tool: '/tools#deduction',
        toolLabel: 'Run Std vs. Itemized Tool'
      },
      {
        id: 'ic_schedule_1a',
        title: 'Check Schedule 1-A below-AGI deductions (Form 1040 Line 13a)',
        desc: 'Qualified tips ($25k), FLSA overtime premium ($12.5k/$25k), qualified car loan interest ($10k), and enhanced senior deduction ($6k/person 65+) sit BELOW AGI — available with standard OR itemized deduction (MFS ineligible).',
        where: 'IRS Schedule 1-A guidance and our free Schedule 1-A checker.',
        url: 'https://www.irs.gov/newsroom/schedule-1-a-additional-deductions-what-to-know-about-the-new-form',
        urlLabel: 'IRS Schedule 1-A',
        tool: '/tools#credits',
        toolLabel: 'Open Schedule 1-A Checker'
      }
    ];
    if (inc.has('1099') || inc.has('business')) {
      incomeCredits.push({
        id: 'ic_se_tax',
        title: 'Review Schedule C profit, 15.3% SE tax & 20% QBI deduction',
        desc: 'Self-employed net profit over $400 triggers Schedule SE tax (with 50% SE tax adjustment on Schedule 1) and potential QBI deduction on Form 8995.',
        where: 'Use our 1099 / Self-Employment estimator.',
        tool: '/tools#se',
        toolLabel: 'Estimate 1099 / SE Tax'
      });
    }
    if (circ.has('dependents')) {
      incomeCredits.push({
        id: 'ic_ctc_eitc',
        title: 'Check Child Tax Credit ($2,200/child), ACTC & EITC',
        desc: 'Up to $2,200 per qualifying child under 17 (max $1,700 refundable ACTC, phased out above $200k/$400k MAGI).',
        where: 'IRS Schedule 8812 instructions.',
        url: 'https://www.irs.gov/credits-deductions/individuals/child-tax-credit',
        urlLabel: 'IRS CTC Guide'
      });
    }
    if (circ.has('marketplace')) {
      incomeCredits.push({
        id: 'ic_8962',
        title: 'Plan to attach Form 8962 (Premium Tax Credit reconciliation)',
        desc: 'Required if anyone on your return received advance Marketplace subsidies shown on Form 1095-A.',
        where: 'IRS Form 8962 instructions.',
        url: 'https://www.irs.gov/forms-pubs/about-form-8962',
        urlLabel: 'IRS Form 8962'
      });
    }
    if (circ.has('other_complex')) {
      incomeCredits.push({
        id: 'ic_notice_check',
        title: 'Review any open IRS letters or prior-year notices first',
        desc: 'For CP2000 or similar letters, respond by the exact date printed on the notice — outcomes depend on records and are never guaranteed.',
        where: 'Use our IRS Notice Decoder for official IRS.gov explanations.',
        tool: '/tools#notices',
        toolLabel: 'Open Notice Decoder'
      });
    }

    // Stage F — Review & ready-to-file error-prevention checklist
    const review = [
      { id: 'rev_names', title: 'Legal names & SSN/ITINs match Social Security cards letter-for-letter', desc: 'Top cause of e-file rejection after marriages or typos.', where: 'Verify carefully inside your chosen tax software before submitting.' },
      { id: 'rev_all_income', title: 'Entered ALL taxable income (incl. <$10 interest & <$2,000 freelance)', desc: 'IRS automated matching compares third-party forms several months after filing.', where: 'Cross-check against your Stage A gathered list.' },
      { id: 'rev_basis', title: 'Verified stock/crypto cost basis is not blank or $0', desc: 'Leaving basis blank can make proceeds look like 100% taxable profit.', where: 'Check Form 1099-B / 1099-DA noncovered lots.' },
      { id: 'rev_ot_half', title: 'For Schedule 1-A overtime, entered only the FLSA premium (“half”) portion', desc: 'Total overtime pay (1.5×) is not deductible — only the extra 0.5× premium portion qualifies.', where: 'Confirm with employer pay summary or Form W-2 reporting.' },
      { id: 'rev_direct_deposit', title: 'Double-checked bank routing & account numbers before signing', desc: 'A single wrong digit can delay refunds by weeks.', where: 'Verify inside your chosen software checkout screen.' },
      { id: 'rev_save_pdf', title: 'Save an accepted PDF copy + confirmation number for 3–7 years', desc: 'You will need next year’s prior-year AGI to e-file again.', where: 'Download both federal and state PDFs immediately after e-file acceptance.' }
    ];

    return {
      documents: docs,
      situation,
      income_credits: incomeCredits,
      estimate: [],
      software: [],
      review
    };
  }

  function getProgress(plan) {
    const stages = buildStageTasks(plan.answers);
    const checkable = [...stages.documents, ...stages.situation, ...stages.income_credits, ...stages.review];
    let done = 0, na = 0, totalApplicable = 0, firstTodo = null;
    for (const t of checkable) {
      const st = plan.tasks[t.id]?.status || 'todo';
      if (st === 'na') { na++; continue; }
      totalApplicable++;
      if (st === 'done') done++;
      else if (!firstTodo) firstTodo = t;
    }
    const pct = totalApplicable > 0 ? Math.round((done / totalApplicable) * 100) : 0;
    return {
      totalTasks: checkable.length,
      totalApplicable,
      done,
      na,
      remaining: Math.max(0, totalApplicable - done),
      pct,
      isComplete: totalApplicable > 0 && done === totalApplicable,
      upNext: firstTodo,
      stages
    };
  }

  function setTaskStatus(plan, taskId, newStatus) {
    const prev = plan.tasks[taskId]?.status || 'todo';
    if (prev === newStatus) return plan;
    plan.undoStack = Array.isArray(plan.undoStack) ? plan.undoStack : [];
    plan.undoStack.push({ taskId, prevStatus: prev, at: Date.now() });
    if (plan.undoStack.length > 15) plan.undoStack.shift();
    plan.tasks[taskId] = { status: newStatus, updatedAt: new Date().toISOString() };
    savePlan(plan);
    trackEvent('task_toggle', newStatus);
    return plan;
  }

  function undoLastTask(plan) {
    if (!plan.undoStack || !plan.undoStack.length) return null;
    const last = plan.undoStack.pop();
    plan.tasks[last.taskId] = { status: last.prevStatus, updatedAt: new Date().toISOString() };
    savePlan(plan);
    return last;
  }

  function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  window.TaxCompanion = {
    STORAGE_KEY,
    CONSENT_KEY,
    STATUS_META,
    INCOME_OPTIONS,
    CIRCUMSTANCE_OPTIONS,
    AGI_LABELS,
    defaultPlan,
    loadPlan,
    savePlan,
    clearPlan,
    isComplexSituation,
    buildStageTasks,
    getProgress,
    setTaskStatus,
    undoLastTask,
    trackEvent,
    escHtml
  };
})();
