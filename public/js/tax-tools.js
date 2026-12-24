// ═══════════════════════════════════════════════════════════════════
// Tax Clearance — 2026 Interactive Federal Tax Engine (tax-tools.js)
// Official IRS Rev. Proc. 2025-32 & OBBBA Tax Year 2026 parameters
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  const STD_DEDUCTION_2026 = {
    single: 16100,
    mfj: 32200,
    hoh: 24150,
    mfs: 16100
  };

  const BRACKETS_2026 = {
    single: [
      { rate: 0.10, max: 12400 },
      { rate: 0.12, max: 50400 },
      { rate: 0.22, max: 105700 },
      { rate: 0.24, max: 201775 },
      { rate: 0.32, max: 256225 },
      { rate: 0.35, max: 640600 },
      { rate: 0.37, max: Infinity }
    ],
    mfj: [
      { rate: 0.10, max: 24800 },
      { rate: 0.12, max: 100800 },
      { rate: 0.22, max: 211400 },
      { rate: 0.24, max: 403550 },
      { rate: 0.32, max: 512450 },
      { rate: 0.35, max: 768700 },
      { rate: 0.37, max: Infinity }
    ],
    hoh: [
      { rate: 0.10, max: 17700 },
      { rate: 0.12, max: 67450 },
      { rate: 0.22, max: 105700 },
      { rate: 0.24, max: 201750 },
      { rate: 0.32, max: 256200 },
      { rate: 0.35, max: 640600 },
      { rate: 0.37, max: Infinity }
    ],
    mfs: [
      { rate: 0.10, max: 12400 },
      { rate: 0.12, max: 50400 },
      { rate: 0.22, max: 105700 },
      { rate: 0.24, max: 201775 },
      { rate: 0.32, max: 256225 },
      { rate: 0.35, max: 384350 },
      { rate: 0.37, max: Infinity }
    ]
  };

  function money(n) {
    return '$' + Math.round(n || 0).toLocaleString('en-US');
  }

  function pct(n) {
    return (n * 100).toFixed(1) + '%';
  }

  function calcFederalTax(grossIncome, status, extraDeduction) {
    const std = STD_DEDUCTION_2026[status] || 16100;
    const ded = Math.max(std, extraDeduction || 0);
    const taxable = Math.max(0, grossIncome - ded);
    const brackets = BRACKETS_2026[status] || BRACKETS_2026.single;

    let remaining = taxable;
    let prev = 0;
    let totalTax = 0;
    let marginal = 0.10;
    const breakdown = [];

    for (const b of brackets) {
      const span = b.max === Infinity ? remaining : Math.min(remaining, Math.max(0, b.max - prev));
      if (span > 0) {
        const tax = span * b.rate;
        totalTax += tax;
        marginal = b.rate;
        breakdown.push({ rate: b.rate, taxable: span, tax });
        remaining -= span;
      } else if (taxable === 0 && b.rate === 0.10) {
        breakdown.push({ rate: 0.10, taxable: 0, tax: 0 });
      }
      prev = b.max;
      if (remaining <= 0) break;
    }

    const effective = grossIncome > 0 ? totalTax / grossIncome : 0;
    return { std, ded, taxable, totalTax, effective, marginal, takeHome: Math.max(0, grossIncome - totalTax), breakdown };
  }

  window.TaxEngine = { calcFederalTax, STD_DEDUCTION_2026, BRACKETS_2026, money, pct };

  // ─── 1. Homepage Mini Estimator ─────────────────────────────────
  function initMiniCalc() {
    const incEl = document.getElementById('miniIncome');
    const stEl = document.getElementById('miniStatus');
    if (!incEl || !stEl) return;

    function update() {
      const income = Math.max(0, parseFloat(incEl.value) || 0);
      const status = stEl.value;
      const r = calcFederalTax(income, status, 0);
      const taxEl = document.getElementById('miniTaxOut');
      const effEl = document.getElementById('miniEffOut');
      const margEl = document.getElementById('miniMargOut');
      const stdEl = document.getElementById('miniStdOut');
      const netEl = document.getElementById('miniNetOut');
      if (taxEl) taxEl.textContent = money(r.totalTax);
      if (effEl) effEl.textContent = pct(r.effective);
      if (margEl) margEl.textContent = Math.round(r.marginal * 100) + '%';
      if (stdEl) stdEl.textContent = money(r.std);
      if (netEl) netEl.textContent = money(r.takeHome) + '/yr take-home (pre-FICA/state)';
    }
    incEl.addEventListener('input', update);
    stEl.addEventListener('change', update);
    update();
  }

  // ─── 2. Full Federal Tax Bracket Calculator (/tools#bracket) ────
  function initBracketCalc() {
    const incEl = document.getElementById('fcIncome');
    const stEl = document.getElementById('fcStatus');
    const preEl = document.getElementById('fcPreTax');
    const ageEl = document.getElementById('fcSenior');
    if (!incEl || !stEl) return;

    function update() {
      const gross = Math.max(0, parseFloat(incEl.value) || 0);
      const preTax = Math.max(0, parseFloat(preEl?.value) || 0);
      const status = stEl.value;
      const seniorBonus = ageEl && ageEl.checked ? (status === 'mfj' ? 1650 : 2050) : 0;
      const agi = Math.max(0, gross - preTax);
      const stdPlus = (STD_DEDUCTION_2026[status] || 16100) + seniorBonus;
      const r = calcFederalTax(agi, status, stdPlus);
      const fica = Math.min(gross, 184500) * 0.062 + gross * 0.0145;

      document.getElementById('fcTaxTotal').textContent = money(r.totalTax);
      document.getElementById('fcTaxable').textContent = money(r.taxable);
      document.getElementById('fcStd').textContent = money(stdPlus);
      document.getElementById('fcEff').textContent = pct(r.effective);
      document.getElementById('fcMarg').textContent = Math.round(r.marginal * 100) + '%';
      document.getElementById('fcTakeHome').textContent = money(Math.max(0, gross - preTax - r.totalTax - fica));
      document.getElementById('fcFicaNote').textContent = 'Est. Social Security + Medicare (FICA): ' + money(fica) + '/yr · Monthly net: ' + money(Math.max(0, (gross - preTax - r.totalTax - fica) / 12));

      const barsWrap = document.getElementById('fcBars');
      if (barsWrap) {
        const maxTax = Math.max(1, ...r.breakdown.map(b => b.tax));
        barsWrap.innerHTML = r.breakdown.map(b => `
          <div class="bracket-bar-row">
            <strong style="color:#FCD34D;">${Math.round(b.rate * 100)}%</strong>
            <div class="bracket-track"><div class="bracket-fill" style="width:${Math.max(4, (b.tax / maxTax) * 100).toFixed(1)}%"></div></div>
            <span style="text-align:right;font-variant-numeric:tabular-nums;color:#ECFDF5;">${money(b.tax)}</span>
          </div>
        `).join('');
      }
    }
    [incEl, stEl, preEl, ageEl].forEach(el => el && el.addEventListener('input', update));
    [stEl, ageEl].forEach(el => el && el.addEventListener('change', update));
    update();
  }

  // ─── 3. Standard vs Itemized Deduction Checker (/tools#deduction)
  function initDeductionCalc() {
    const stEl = document.getElementById('dedStatus');
    const magiEl = document.getElementById('dedMagi');
    const saltEl = document.getElementById('dedSalt');
    const mortEl = document.getElementById('dedMortgage');
    const charEl = document.getElementById('dedCharity');
    const medEl = document.getElementById('dedMedical');
    if (!stEl || !magiEl) return;

    function update() {
      const status = stEl.value;
      const magi = Math.max(0, parseFloat(magiEl.value) || 0);
      const rawSalt = Math.max(0, parseFloat(saltEl.value) || 0);
      const mort = Math.max(0, parseFloat(mortEl.value) || 0);
      const charity = Math.max(0, parseFloat(charEl.value) || 0);
      const med = Math.max(0, parseFloat(medEl.value) || 0);

      // 2026 OBBBA SALT cap ($40,400 single/mfj, $20,200 mfs; 30% phaseout above $505k/$252.5k; floor $10k/$5k)
      const isMfs = status === 'mfs';
      const baseCap = isMfs ? 20200 : 40400;
      const phaseStart = isMfs ? 252500 : 505000;
      const floor = isMfs ? 5000 : 10000;
      const saltCap = Math.max(floor, baseCap - Math.max(0, magi - phaseStart) * 0.30);
      const allowedSalt = Math.min(rawSalt, saltCap);
      const medDed = Math.max(0, med - magi * 0.075);
      const itemized = allowedSalt + mort + charity + medDed;
      const std = STD_DEDUCTION_2026[status] || 16100;
      const diff = itemized - std;

      document.getElementById('dedVerdict').textContent = diff > 0 ? 'Itemize Deductions' : 'Take Standard Deduction';
      document.getElementById('dedDiff').textContent = diff > 0
        ? `Itemizing saves an extra ${money(diff)} in deductions vs. Standard`
        : `Standard Deduction beats your itemized total by ${money(Math.abs(diff))}`;
      document.getElementById('dedStdOut').textContent = money(std);
      document.getElementById('dedItemOut').textContent = money(itemized);
      document.getElementById('dedSaltCapOut').textContent = money(saltCap);
      document.getElementById('dedMedOut').textContent = money(medDed);
    }
    [stEl, magiEl, saltEl, mortEl, charEl, medEl].forEach(el => {
      el && el.addEventListener('input', update);
      el && el.addEventListener('change', update);
    });
    update();
  }

  // ─── 4. Self-Employment (1099) Tax Estimator (/tools#se) ────────
  function initSeCalc() {
    const revEl = document.getElementById('seRevenue');
    const expEl = document.getElementById('seExpenses');
    const stEl = document.getElementById('seStatus');
    const w2El = document.getElementById('seW2');
    if (!revEl || !expEl) return;

    function update() {
      const rev = Math.max(0, parseFloat(revEl.value) || 0);
      const exp = Math.max(0, parseFloat(expEl.value) || 0);
      const w2 = Math.max(0, parseFloat(w2El?.value) || 0);
      const status = stEl ? stEl.value : 'single';
      const net = Math.max(0, rev - exp);
      const seBase = net * 0.9235;
      const ssRem = Math.max(0, 184500 - w2);
      const ssTax = Math.min(seBase, ssRem) * 0.124;
      const medTax = seBase * 0.029;
      const seTax = ssTax + medTax;
      const halfSeDed = seTax * 0.5;
      const estIncomeBase = Math.max(0, net - halfSeDed);
      const qbi = estIncomeBase * 0.20;
      const incResult = calcFederalTax(w2 + Math.max(0, estIncomeBase - qbi), status, 0);
      const w2Only = calcFederalTax(w2, status, 0);
      const incrementalFed = Math.max(0, incResult.totalTax - w2Only.totalTax);
      const totalDue = seTax + incrementalFed;

      document.getElementById('seTotalDue').textContent = money(totalDue);
      document.getElementById('seQuarterly').textContent = money(totalDue / 4);
      document.getElementById('seNet').textContent = money(net);
      document.getElementById('seSelfTax').textContent = money(seTax);
      document.getElementById('seHalfDed').textContent = money(halfSeDed);
      document.getElementById('seQbi').textContent = money(qbi);
    }
    [revEl, expEl, stEl, w2El].forEach(el => {
      el && el.addEventListener('input', update);
      el && el.addEventListener('change', update);
    });
    update();
  }

  // ─── 4b. Quarterly Estimated Tax Safe-Harbor (/tools#quarterly) ─
  function initQuarterlyCalc() {
    const totEl = document.getElementById('qtTotalTax');
    const whEl = document.getElementById('qtWithheld');
    const priEl = document.getElementById('qtPriorTax');
    const paidEl = document.getElementById('qtPaid');
    const hiEl = document.getElementById('qtHighIncome');
    if (!totEl || !whEl) return;

    function update() {
      const estTax = Math.max(0, parseFloat(totEl.value) || 0);
      const withheld = Math.max(0, parseFloat(whEl.value) || 0);
      const priorTax = Math.max(0, parseFloat(priEl?.value) || 0);
      const paid = Math.max(0, parseFloat(paidEl?.value) || 0);
      const mult = hiEl && hiEl.checked ? 1.10 : 1.00;
      const safeTarget = Math.min(estTax * 0.90, priorTax > 0 ? priorTax * mult : estTax * 0.90);
      const covered = withheld + paid;
      const remaining = Math.max(0, safeTarget - covered);
      const needTotal = Math.max(0, estTax - withheld);

      document.getElementById('qtRemaining').textContent = money(remaining);
      document.getElementById('qtSafeTarget').textContent = money(safeTarget);
      document.getElementById('qtPerQtr').textContent = money(needTotal / 4);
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
    [totEl, whEl, priEl, paidEl, hiEl].forEach(el => {
      el && el.addEventListener('input', update);
      el && el.addEventListener('change', update);
    });
    update();
  }

  // Copy Summary button for Federal Bracket Calculator
  function initCopySummary() {
    document.getElementById('copyBracketBtn')?.addEventListener('click', async () => {
      const text = [
        'Tax Clearance — 2026 Federal Tax Estimate',
        `Est. Federal Income Tax: ${document.getElementById('fcTaxTotal')?.textContent}`,
        `Effective Rate: ${document.getElementById('fcEff')?.textContent} | Marginal Bracket: ${document.getElementById('fcMarg')?.textContent}`,
        `Standard Deduction: ${document.getElementById('fcStd')?.textContent} | Taxable Income: ${document.getElementById('fcTaxable')?.textContent}`,
        `Take-Home Estimate: ${document.getElementById('fcTakeHome')?.textContent}/yr`,
        'Calculated at https://www.taxclearance.space/tools'
      ].join('\n');
      try {
        await navigator.clipboard.writeText(text);
        window.showToast && window.showToast('Tax summary copied!', 'success');
      } catch {
        window.showToast && window.showToast('Select and copy manually.', 'info');
      }
    });
  }

  // ─── 5. IRS Notice & Letter Decoder (/tools#notices) ────────────
  const IRS_NOTICES = [
    { code: 'CP2000', title: 'Proposed Changes to Your Tax Return', urgency: 'high', meaning: 'The IRS computers matched income reported by employers/brokers (W-2, 1099-B, 1099-NEC) and it did not match your return. This is NOT yet an audit or a bill.', action: 'Compare each line against your records. Reply within 30 days—agree, partially agree, or disagree with supporting documents.' },
    { code: 'CP14', title: 'Balance Due Notice', urgency: 'high', meaning: 'Your first official bill from the IRS showing taxes you owe plus any penalties and interest.', action: 'Pay in full, set up a payment plan on IRS.gov, or verify the amount against your filed return before the due date.' },
    { code: '5071C', title: 'Identity & Return Verification', urgency: 'high', meaning: 'The IRS paused processing your tax return to make sure you—not an identity thief—filed it. Your refund is held until verified.', action: 'Verify online using ID.me at IRS.gov/verifyreturn or call the toll-free number listed in your letter with a copy of the return.' },
    { code: 'CP05', title: 'Return Under Review', urgency: 'med', meaning: 'The IRS is verifying income, withholding, or refundable credits reported on your return. They do not need anything from you right now.', action: 'Wait up to 60 days. Check W-2/1099 numbers for errors; call only if the IRS asks or the review window passes.' },
    { code: 'CP504', title: 'Notice of Intent to Levy', urgency: 'high', meaning: 'Serious final-stage reminder that the IRS intends to seize your state tax refund or levy certain property if unpaid.', action: 'Act immediately: pay the balance, request an installment agreement, or consult an Enrolled Agent about penalty relief/CNC status.' },
    { code: 'LT11', title: 'Final Notice of Intent to Levy & Right to Hearing', urgency: 'high', meaning: 'Your statutory warning before the IRS can legally garnish wages or levy bank accounts. Includes your Collection Due Process (CDP) appeal rights.', action: 'You have 30 days to pay, set up resolution, or file Form 12153 to request a CDP hearing with IRS Appeals.' },
    { code: 'CP22A', title: 'Changes Made to Your Return (Audit/Math)', urgency: 'med', meaning: 'The IRS adjusted your return and says you owe additional tax based on an examination or matching update.', action: 'Review the explanation lines carefully. If incorrect, respond with proof; otherwise pay or arrange an installment plan.' },
    { code: 'CP12', title: 'Correction Found — Refund Adjusted', urgency: 'low', meaning: 'The IRS fixed a math error or credit calculation on your return and changed your refund amount.', action: 'Double-check their math. If you agree, no action needed. If you disagree, contact the IRS within 60 days.' },
    { code: 'CP501', title: 'Reminder — Unpaid Balance', urgency: 'med', meaning: 'A follow-up reminder that your federal tax account still shows an unpaid balance accruing interest and penalties.', action: 'Log into your IRS Online Account to pay or apply for an Online Payment Agreement to reduce further penalties.' },
    { code: 'CP2100', title: 'Backup Withholding ("B-Notice")', urgency: 'med', meaning: 'For businesses/payers: a contractor’s name and TIN on a 1099 did not match IRS records.', action: 'Send a W-9 solicitation ("B-Notice") to the vendor promptly to avoid backup withholding penalties.' }
  ];

  function initNoticeDecoder() {
    const grid = document.getElementById('noticeGrid');
    const search = document.getElementById('noticeSearch');
    if (!grid) return;

    function render(q) {
      const term = (q || '').trim().toLowerCase();
      const filtered = IRS_NOTICES.filter(n =>
        !term ||
        n.code.toLowerCase().includes(term) ||
        n.title.toLowerCase().includes(term) ||
        n.meaning.toLowerCase().includes(term)
      );
      if (filtered.length === 0) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p style="color:var(--ink-muted);">No matching notice found for "<strong>${term.replace(/[<>&"]/g,'')}</strong>". Try CP2000, 5071C, CP14, or LT11 — or <a href="/contact" style="color:var(--brand);font-weight:700;">ask our Enrolled Agent</a>.</p></div>`;
        return;
      }
      grid.innerHTML = filtered.map(n => `
        <div class="notice-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.55rem;">
            <span class="notice-code">${n.code}</span>
            <span class="urgency-pill urgency-${n.urgency}">${n.urgency === 'high' ? 'Action Needed' : n.urgency === 'med' ? 'Important' : 'Low Urgency'}</span>
          </div>
          <h3 style="font-size:0.98rem;font-weight:700;color:var(--ink);margin-bottom:0.4rem;">${n.title}</h3>
          <p style="font-size:0.84rem;color:var(--ink-muted);line-height:1.5;margin-bottom:0.65rem;">${n.meaning}</p>
          <div style="background:var(--surface-tint);border-radius:var(--radius-sm);padding:0.6rem 0.75rem;font-size:0.8rem;color:var(--brand-dark);line-height:1.45;">
            <strong>Next step:</strong> ${n.action}
          </div>
        </div>
      `).join('');
    }
    search && search.addEventListener('input', () => render(search.value));
    render('');
  }

  // ─── 6. Tool Tabs Switching ─────────────────────────────────────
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

  // ─── 7. Dynamic Deadlines List & .ics Export (/deadlines) ───────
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
      const statusHtml = days < 0
        ? `<span class="urgency-pill urgency-low">Passed</span>`
        : days === 0
          ? `<span class="urgency-pill urgency-high">Today!</span>`
          : `<span class="urgency-pill ${days <= 21 ? 'urgency-high' : 'urgency-med'}">${days} day${days === 1 ? '' : 's'} left</span>`;
      return `
        <div class="deadline-row ${isNext ? 'is-next' : ''}">
          <div class="dl-cal-box">
            <div class="dl-cal-month">${months[d.date.getMonth()]}</div>
            <div class="dl-cal-day">${d.date.getDate()}</div>
            <div class="dl-cal-year">${d.date.getFullYear()}</div>
          </div>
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
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-ics]').forEach(btn => {
      btn.addEventListener('click', () => {
        const d = items[parseInt(btn.dataset.ics, 10)];
        const y = d.date.getFullYear();
        const m = String(d.date.getMonth() + 1).padStart(2, '0');
        const day = String(d.date.getDate()).padStart(2, '0');
        const ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//TaxClearance//IRS Deadlines//EN',
          'BEGIN:VEVENT',
          `DTSTART;VALUE=DATE:${y}${m}${day}`,
          `SUMMARY:IRS Deadline: ${d.title}`,
          `DESCRIPTION:${d.desc} (via taxclearance.space)`,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');
        const blob = new Blob([ics], { type: 'text/calendar' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `irs-deadline-${y}-${m}-${day}.ics`;
        a.click();
        window.showToast && window.showToast('Added .ics reminder download!', 'success');
      });
    });
  }

  // ─── 8. Filing Readiness Checklist (/deadlines) ─────────────────
  function initChecklist() {
    const boxes = document.querySelectorAll('.prep-check');
    if (!boxes.length) return;
    const saved = JSON.parse(localStorage.getItem('tc_prep_checks') || '{}');
    boxes.forEach(cb => {
      if (saved[cb.id]) cb.checked = true;
      cb.addEventListener('change', () => {
        saved[cb.id] = cb.checked;
        localStorage.setItem('tc_prep_checks', JSON.stringify(saved));
        updateProgress();
      });
    });
    function updateProgress() {
      const done = [...boxes].filter(b => b.checked).length;
      const pctEl = document.getElementById('prepPct');
      const barEl = document.getElementById('prepBar');
      const pctVal = Math.round((done / boxes.length) * 100);
      if (pctEl) pctEl.textContent = `${done} of ${boxes.length} ready (${pctVal}%)`;
      if (barEl) barEl.style.width = pctVal + '%';
    }
    updateProgress();
  }

  initMiniCalc();
  initBracketCalc();
  initDeductionCalc();
  initSeCalc();
  initQuarterlyCalc();
  initCopySummary();
  initNoticeDecoder();
  initToolTabs();
  initDeadlinesPage();
  initChecklist();
  document.getElementById('resetChecklistBtn')?.addEventListener('click', () => {
    localStorage.removeItem('tc_prep_checks');
    document.querySelectorAll('.prep-check').forEach(cb => cb.checked = false);
    const pctEl = document.getElementById('prepPct');
    const barEl = document.getElementById('prepBar');
    if (pctEl) pctEl.textContent = `0 of ${document.querySelectorAll('.prep-check').length} ready (0%)`;
    if (barEl) barEl.style.width = '0%';
  });
})();
