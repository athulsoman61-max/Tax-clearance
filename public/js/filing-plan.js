// ═══════════════════════════════════════════════════════════════════
// Tax Clearance — 6-Stage Persistent Filing Dashboard Controller
// Manages task status (To do / Complete / N/A + Undo), embedded refund
// estimator (with Box 1 vs Gross toggle + Schedule 1-A), neutral software
// chooser, printable/exportable prep summary, and Ask Tax Clearance drawer.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  const C = window.TaxCompanion;
  const bootEl = document.getElementById('fpBootstrap');
  if (!C || !bootEl) return;

  const BOOT = JSON.parse(bootEl.textContent || '{}');
  const esc = C.escHtml;
  const money = n => '$' + Math.round(n || 0).toLocaleString('en-US');

  let plan = C.loadPlan();
  let activeStage = 'documents';
  const hash = (window.location.hash || '').replace('#', '');
  const validStages = ['documents', 'situation', 'income_credits', 'estimate', 'software', 'review'];
  if (validStages.includes(hash)) activeStage = hash;
  else if (plan && validStages.includes(plan.lastStage)) activeStage = plan.lastStage;

  function ensurePlanOrEmpty() {
    const empty = document.getElementById('fpEmptyState');
    const content = document.getElementById('fpStageContent');
    if (!plan || !plan.onboardingDone) {
      if (empty) empty.style.display = 'block';
      if (content) content.style.display = 'none';
      return false;
    }
    if (empty) empty.style.display = 'none';
    if (content) content.style.display = 'block';
    return true;
  }

  function updateHeaderAndRail() {
    if (!plan) return;
    const prog = C.getProgress(plan);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('fpHeading', `Your ${plan.taxYear} Filing Plan`);
    set('fpAsstYear', String(plan.taxYear));
    set('fpPctLabel', `${prog.done} of ${prog.totalApplicable} applicable tasks${prog.na ? ` (${prog.na} N/A)` : ''}`);
    set('fpPctNum', `${prog.pct}%`);
    const bar = document.getElementById('fpPctBar');
    if (bar) bar.style.width = prog.pct + '%';

    const badge = document.getElementById('fpStatusBadge');
    if (badge) {
      badge.textContent = prog.isComplete ? 'Preparation checklist complete' : 'In progress';
      badge.className = 'cat-badge ' + (prog.isComplete ? '' : 'amber');
    }

    ['documents', 'situation', 'income_credits', 'review'].forEach(st => {
      const list = prog.stages[st] || [];
      let d = 0, app = 0;
      list.forEach(t => {
        const s = plan.tasks[t.id]?.status || 'todo';
        if (s === 'na') return;
        app++;
        if (s === 'done') d++;
      });
      set('cnt-' + st, `${d}/${app}`);
    });

    document.querySelectorAll('.fp-stage-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.stage === activeStage);
    });
    document.querySelectorAll('[data-mstage]').forEach(b => {
      b.classList.toggle('active', b.dataset.mstage === activeStage);
    });
  }

  function stageHeader(letter, title, subtitle) {
    return `
      <div class="fp-stage-header">
        <span class="cat-badge">Stage ${letter}</span>
        <h2>${esc(title)}</h2>
        <p>${esc(subtitle)}</p>
      </div>`;
  }

  function renderTaskList(stageKey, letter, title, subtitle, tasks) {
    const complexBanner = (stageKey === 'situation' || stageKey === 'income_credits') && C.isComplexSituation(plan.answers)
      ? `<div class="fp-callout amber"><strong>Complex return factors detected:</strong> Because your profile includes multi-state, business, rental, foreign accounts, or an IRS notice, consider reviewing key decisions with a licensed Enrolled Agent or CPA. <a href="/contact" style="color:var(--brand);font-weight:700;text-decoration:underline;">View consultation options →</a></div>`
      : '';

    const rows = tasks.map(t => {
      const status = plan.tasks[t.id]?.status || 'todo';
      const statusLabel = status === 'done' ? 'Complete' : status === 'na' ? 'Not applicable' : 'To do';
      return `
        <div class="fp-task-card is-${status}" id="task-${t.id}">
          <div class="fp-task-main">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;">
              <div>
                <strong class="fp-task-title">${esc(t.title)}</strong>
                <p class="fp-task-desc">${esc(t.desc)}</p>
              </div>
              <span class="fp-pill fp-pill-${status}">${statusLabel}</span>
            </div>
            <div class="fp-task-controls">
              <button type="button" class="btn btn-sm ${status === 'done' ? 'btn-primary' : 'btn-secondary'}" data-set-task="${t.id}" data-status="${status === 'done' ? 'todo' : 'done'}">
                ${status === 'done' ? '✓ Done' : 'Mark Complete'}
              </button>
              <button type="button" class="btn btn-sm btn-ghost" data-set-task="${t.id}" data-status="${status === 'na' ? 'todo' : 'na'}">
                ${status === 'na' ? 'Undo N/A' : 'Not Applicable'}
              </button>
              <button type="button" class="btn btn-sm btn-ghost" data-explain="${esc(t.title)}">Explain this</button>
              ${t.tool ? `<a href="${t.tool}" class="btn btn-sm btn-ghost" style="color:var(--brand);">${esc(t.toolLabel || 'Open Tool')} →</a>` : ''}
            </div>
            ${t.where ? `
            <details class="fp-where">
              <summary>Where do I find this?</summary>
              <p>${esc(t.where)} ${t.url ? `<a href="${t.url}" target="_blank" rel="noopener" style="color:var(--brand);font-weight:700;">${esc(t.urlLabel || 'Official IRS source')} ↗</a>` : ''} ${t.guide ? `· <a href="${t.guide}" style="color:var(--brand);font-weight:700;">Step-by-step guide →</a>` : ''}</p>
            </details>` : ''}
          </div>
        </div>`;
    }).join('');

    const idx = validStages.indexOf(stageKey);
    const prevBtn = idx > 0 ? `<button type="button" class="btn btn-secondary" data-go-stage="${validStages[idx - 1]}">← Back</button>` : '<span></span>';
    const nextBtn = idx < validStages.length - 1 ? `<button type="button" class="btn btn-primary" data-go-stage="${validStages[idx + 1]}">Next Stage →</button>` : '';
    const undoBtn = plan.undoStack && plan.undoStack.length
      ? `<button type="button" class="btn btn-ghost btn-sm" id="fpUndoBtn">↶ Undo last change</button>`
      : '';

    return `
      ${stageHeader(letter, title, subtitle)}
      ${complexBanner}
      <div class="fp-task-list">${rows}</div>
      <div class="fp-stage-footer">
        <div style="display:flex;gap:0.5rem;align-items:center;">${prevBtn}${undoBtn}</div>
        ${nextBtn}
      </div>`;
  }

  function renderEstimateStage() {
    const yr = Number(plan.taxYear) === 2027 ? 2027 : 2026;
    const defStatus = plan.answers.filingStatus === 'not_sure' ? 'single' : (plan.answers.filingStatus || 'single');
    return `
      ${stageHeader('D', `Estimate ${yr} Federal Refund or Balance Due`, 'Runs 100% locally in your browser. Formula: (Total Payments + Refundable Credits) − Total Tax.')}
      <div class="calc-shell">
        <div class="card">
          <div class="form-row">
            <div class="form-group">
              <label class="field-label" for="dpStatus">Filing Status</label>
              <select id="dpStatus" class="field-select">
                <option value="single" ${defStatus === 'single' ? 'selected' : ''}>Single</option>
                <option value="mfj" ${defStatus === 'mfj' ? 'selected' : ''}>Married Filing Jointly</option>
                <option value="qss" ${defStatus === 'qss' ? 'selected' : ''}>Qualifying Surviving Spouse</option>
                <option value="hoh" ${defStatus === 'hoh' ? 'selected' : ''}>Head of Household</option>
                <option value="mfs" ${defStatus === 'mfs' ? 'selected' : ''}>Married Filing Separately</option>
              </select>
            </div>
            <div class="form-group">
              <label class="field-label" for="dpBasis">Income Input Basis</label>
              <select id="dpBasis" class="field-select">
                <option value="gross">Gross pay (before pre-tax)</option>
                <option value="box1" selected>W-2 Box 1 (pre-tax already removed)</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="field-label" for="dpIncome">Annual Federal Income ($)</label>
              <input type="number" id="dpIncome" class="field-input tabular" value="72000" min="0" step="500">
            </div>
            <div class="form-group">
              <label class="field-label" for="dpPreTax">Payroll Pre-Tax 401(k)/HSA ($)</label>
              <input type="number" id="dpPreTax" class="field-input tabular" value="0" min="0" step="500" disabled style="opacity:0.55;">
            </div>
          </div>
          <p id="dpBasisHint" style="font-size:0.76rem;color:var(--ink-muted);margin:-0.45rem 0 0.75rem;">W-2 Box 1 already excludes pre-tax 401(k)/HSA — we do NOT subtract them again.</p>
          <div class="form-row">
            <div class="form-group">
              <label class="field-label" for="dpWithheld">Payments &amp; Withholding (Box 2 + Est.)</label>
              <input type="number" id="dpWithheld" class="field-input tabular" value="8500" min="0" step="250">
            </div>
            <div class="form-group">
              <label class="field-label" for="dpKids">Qualifying Children (&lt;17)</label>
              <input type="number" id="dpKids" class="field-input tabular" value="0" min="0" max="10" step="1">
            </div>
          </div>
          <div class="form-group">
            <label class="field-label" for="dpS1a">Schedule 1-A Below-AGI Deductions (Tips/OT/Car Loan/Senior)</label>
            <input type="number" id="dpS1a" class="field-input tabular" value="0" min="0" step="250">
          </div>
        </div>
        <div class="result-panel">
          <div class="result-label" id="dpOutLabel">Estimated ${yr} Federal Refund</div>
          <div class="result-hero-num" id="dpOutNum">$0</div>
          <div class="result-sub" id="dpOutSub">Estimate only — not an IRS guarantee</div>
          <div class="result-stats">
            <div class="result-stat-box"><strong id="dpTaxBefore">$0</strong><span>Tax Before Credits</span></div>
            <div class="result-stat-box"><strong id="dpCtc">$0</strong><span>Est. Child Tax Credit</span></div>
            <div class="result-stat-box"><strong id="dpNetTax">$0</strong><span>Total Tax After Credits</span></div>
            <div class="result-stat-box"><strong id="dpPayments">$0</strong><span>Payments + Ref. Credits</span></div>
          </div>
          <p style="font-size:0.72rem;color:#99D5CD;margin-top:0.9rem;">Excludes state taxes, FICA, SE tax, capital gains &amp; EITC. Last verified ${esc(BOOT.rulesMeta.lastVerifiedIso || '2026-12-26')}. Need deeper calculators? <a href="/tools" style="color:#FCD34D;text-decoration:underline;">Open all 7 tools →</a></p>
        </div>
      </div>
      <div class="fp-stage-footer">
        <button type="button" class="btn btn-secondary" data-go-stage="income_credits">← Back</button>
        <button type="button" class="btn btn-primary" data-go-stage="software">Next: Software Chooser →</button>
      </div>`;
  }

  function wireEstimateEvents() {
    const incEl = document.getElementById('dpIncome');
    if (!incEl) return;
    function calc() {
      const yr = Number(plan.taxYear) === 2027 ? 2027 : 2026;
      const R = (BOOT.taxRules && BOOT.taxRules[yr]) || BOOT.taxRules[2026];
      const status = document.getElementById('dpStatus').value;
      const basis = document.getElementById('dpBasis').value;
      const rawInc = Math.max(0, parseFloat(incEl.value) || 0);
      const preTaxEl = document.getElementById('dpPreTax');
      preTaxEl.disabled = basis === 'box1';
      preTaxEl.style.opacity = basis === 'box1' ? '0.55' : '1';
      document.getElementById('dpBasisHint').textContent = basis === 'box1'
        ? 'W-2 Box 1 already excludes pre-tax 401(k)/HSA — we do NOT subtract them again.'
        : 'Gross pay mode: subtracting pre-tax 401(k)/HSA once to estimate AGI.';
      const preTax = basis === 'box1' ? 0 : Math.max(0, parseFloat(preTaxEl.value) || 0);
      const withheld = Math.max(0, parseFloat(document.getElementById('dpWithheld').value) || 0);
      const kids = Math.max(0, Math.floor(parseFloat(document.getElementById('dpKids').value) || 0));
      const s1a = status === 'mfs' ? 0 : Math.max(0, parseFloat(document.getElementById('dpS1a').value) || 0);

      const agi = Math.max(0, rawInc - preTax);
      const std = R.standardDeduction[status] || R.standardDeduction.single;
      const taxable = Math.max(0, agi - std - s1a);

      let rem = taxable, prev = 0, rawTax = 0;
      for (const b of (R.brackets[status] || R.brackets.single)) {
        const cap = b.max === null ? Infinity : b.max;
        const span = cap === Infinity ? rem : Math.min(rem, Math.max(0, cap - prev));
        if (span > 0) { rawTax += span * b.rate; rem -= span; }
        prev = cap;
        if (rem <= 0) break;
      }

      const ctcThr = R.childTaxCredit.phaseoutStart[status] || 200000;
      const totalCtc = Math.max(0, kids * R.childTaxCredit.maxPerChild - (agi > ctcThr ? Math.ceil((agi - ctcThr) / 1000) * 50 : 0));
      const nonRefCtc = Math.min(rawTax, totalCtc);
      const refCap = Math.min(totalCtc - nonRefCtc, kids * R.childTaxCredit.refundableMax);
      const refCtc = agi > R.childTaxCredit.minEarnedIncome ? Math.min(refCap, (agi - R.childTaxCredit.minEarnedIncome) * 0.15) : 0;

      const taxAfterNonRef = Math.max(0, rawTax - nonRefCtc);
      const totalPayAndRef = withheld + refCtc;
      const balance = totalPayAndRef - taxAfterNonRef; // Positive = refund, Negative = owed

      const lbl = document.getElementById('dpOutLabel');
      const num = document.getElementById('dpOutNum');
      const sub = document.getElementById('dpOutSub');
      if (balance >= 0) {
        lbl.textContent = `Estimated ${yr} Federal Refund`;
        num.textContent = money(balance);
        num.style.color = '#6EE7B7';
        sub.textContent = '(Payments + Refundable Credits) − Total Tax';
      } else {
        lbl.textContent = `Estimated ${yr} Balance Due`;
        num.textContent = money(Math.abs(balance));
        num.style.color = '#FCD34D';
        sub.textContent = 'Estimated amount owed by April 15 (check safe harbor)';
      }
      document.getElementById('dpTaxBefore').textContent = money(rawTax);
      document.getElementById('dpCtc').textContent = money(totalCtc);
      document.getElementById('dpNetTax').textContent = money(taxAfterNonRef);
      document.getElementById('dpPayments').textContent = money(totalPayAndRef);
    }
    ['dpStatus', 'dpBasis', 'dpIncome', 'dpPreTax', 'dpWithheld', 'dpKids', 'dpS1a'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); }
    });
    calc();
  }

  function renderSoftwareStage() {
    const sw = BOOT.software || [];
    const agiBand = plan.answers.agiBand || 'unsure';
    const multi = plan.answers.stateComplexity === 'multi';
    const needsComplex = (plan.answers.incomeSources || []).some(x => ['1099', 'business', 'invest', 'rental'].includes(x));
    const cards = sw.map(s => {
      const selected = plan.selectedSoftwareId === s.id;
      const notes = [];
      if (s.id === 'irs_free_file' && agiBand === 'over95') notes.push('AGI over $95,000 limit');
      if (needsComplex && !s.supportsComplex) notes.push('Simple returns only — likely paid upgrade');
      if (multi && !s.multiState) notes.push('No multi-state support');
      return `
        <div class="card fp-sw-card ${selected ? 'is-selected' : ''}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;">
            <div>
              <span class="cat-badge" style="font-size:0.66rem;margin-bottom:0.3rem;">${esc(s.type)}</span>
              <h3 style="font-size:1.05rem;font-weight:800;color:var(--ink);">${esc(s.name)}</h3>
            </div>
            <div style="text-align:right;font-size:0.8rem;">
              <div style="font-weight:800;color:var(--emerald);">Fed: ${esc(s.federalCost)}</div>
              <div style="color:var(--ink-muted);">State: ${esc(s.stateCost)}</div>
            </div>
          </div>
          <p style="font-size:0.83rem;color:var(--ink-body);margin:0.55rem 0;"><strong>Eligibility:</strong> ${esc(s.eligibility)}<br><strong>Forms:</strong> ${esc(s.forms)}</p>
          ${notes.length ? `<div class="fp-callout amber" style="margin:0.5rem 0;padding:0.45rem 0.7rem;font-size:0.76rem;">Heads-up: ${esc(notes.join(' · '))}</div>` : ''}
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;margin-top:0.75rem;">
            <button type="button" class="btn btn-sm ${selected ? 'btn-primary' : 'btn-secondary'}" data-select-sw="${s.id}">
              ${selected ? '✓ Chosen for My Plan' : 'Choose for My Plan'}
            </button>
            <a href="${s.url}" target="_blank" rel="noopener" class="btn btn-sm btn-ghost" style="color:var(--brand);">Visit Official Site ↗</a>
          </div>
        </div>`;
    }).join('');

    return `
      ${stageHeader('E', 'Neutral Filing Software Chooser', 'Zero sponsored rankings. Last verified ' + (BOOT.rulesMeta.lastVerified || 'December 26, 2026') + '. Always verify final checkout pricing directly with the provider.')}
      <div class="fp-callout"><strong>Status Reminder:</strong> IRS Direct File is discontinued for this season. VITA (~$70,244 benchmark) is free volunteer help, though local site rules apply and eligibility is not guaranteed.</div>
      <div class="fp-sw-grid">${cards}</div>
      <div class="fp-stage-footer">
        <button type="button" class="btn btn-secondary" data-go-stage="estimate">← Back</button>
        <button type="button" class="btn btn-primary" data-go-stage="review">Next: Review &amp; Ready →</button>
      </div>`;
  }

  function renderProCard() {
    const pro = BOOT.pro || { enabled: false, priceSeason: 19, billingLabel: 'One payment per tax season. No automatic renewal.' };
    return `
      <div class="card fp-pro-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.75rem;flex-wrap:wrap;">
          <div>
            <span class="cat-badge amber">Optional Upgrade · ${pro.enabled ? 'Available' : 'Coming Soon (Sandbox Preview)'}</span>
            <h3 style="font-size:1.15rem;font-weight:800;color:var(--ink);margin-top:0.35rem;">Want extra help before you file?</h3>
            <p style="font-size:0.84rem;color:var(--ink-muted);margin-top:0.2rem;">Core tools, calculators, checklist, and IRS-sourced Q&amp;A stay <strong>free forever</strong>.</p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:1.75rem;font-weight:800;color:var(--brand);line-height:1;">$${pro.priceSeason}</div>
            <div style="font-size:0.72rem;color:var(--ink-subtle);">per tax season</div>
          </div>
        </div>
        <div class="fp-pro-compare">
          <div>
            <strong style="font-size:0.8rem;color:var(--ink);">Free (Included Now)</strong>
            <ul>
              <li>Personalized 6-stage checklist</li>
              <li>All 7 federal calculators</li>
              <li>Neutral software comparison</li>
              <li>IRS-sourced Ask Tax Clearance</li>
            </ul>
          </div>
          <div>
            <strong style="font-size:0.8rem;color:var(--brand);">Season Pass ($${pro.priceSeason} one-time)</strong>
            <ul>
              <li>Multi-year archive &amp; sync (planned)</li>
              <li>Printable full packet builder (planned)</li>
              <li>Deadline email/SMS reminders (planned)</li>
              <li>Priority document-gap review tools (planned)</li>
            </ul>
          </div>
        </div>
        <p style="font-size:0.76rem;color:var(--ink-subtle);margin:0.7rem 0;">${esc(pro.billingLabel)} No live payments are active on this preview.</p>
        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
          ${pro.enabled
            ? `<button type="button" class="btn btn-primary btn-sm" id="fpProPreviewBtn">Start Sandbox Upgrade ($${pro.priceSeason}/season)</button>`
            : `<button type="button" class="btn btn-secondary btn-sm" id="fpProPreviewBtn">Join Waitlist / Preview ($${pro.priceSeason}/season)</button>`}
        </div>
        <div id="fpProFeedback" style="margin-top:0.65rem;font-size:0.82rem;display:none;"></div>
      </div>`;
  }

  function renderReviewStage(prog) {
    const baseHtml = renderTaskList(
      'review',
      'F',
      'Review & Ready-to-File Checklist',
      'Complete these final checks before submitting your return inside your chosen tax software.',
      prog.stages.review
    );
    const chosenSw = (BOOT.software || []).find(s => s.id === plan.selectedSoftwareId);
    const statusBox = `
      <div class="card" style="margin-top:1.25rem;border-left:4px solid ${prog.isComplete ? 'var(--emerald)' : 'var(--amber-fill)'};">
        <strong style="font-size:1rem;color:var(--ink);">${prog.isComplete ? 'Preparation checklist complete' : 'Checklist still in progress'}</strong>
        <p style="font-size:0.84rem;color:var(--ink-body);margin-top:0.35rem;line-height:1.5;">
          <strong>Important:</strong> “Preparation checklist complete” means you organized your documents and reviewed common errors. It does <strong>NOT</strong> mean your tax return has been filed or accepted by the IRS — Tax Clearance cannot transmit or verify IRS returns.
        </p>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.9rem;">
          <button type="button" class="btn btn-primary btn-sm" id="fpExportBtn">↓ Export Prep Summary (.txt)</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">🖨 Print Summary</button>
          ${chosenSw
            ? `<a href="${chosenSw.url}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Open ${esc(chosenSw.name)} ↗</a>`
            : `<a href="https://www.irs.gov/e-file-do-your-taxes-for-free" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Visit IRS.gov E-File ↗</a>`}
        </div>
      </div>`;
    return baseHtml + statusBox + renderProCard();
  }

  function renderStage() {
    if (!ensurePlanOrEmpty()) return;
    updateHeaderAndRail();
    const prog = C.getProgress(plan);
    const container = document.getElementById('fpStageContent');
    if (!container) return;

    if (activeStage === 'documents') {
      container.innerHTML = renderTaskList('documents', 'A', 'Gather Your Documents', 'Check off each document as you collect it — or mark Not Applicable so it never blocks progress.', prog.stages.documents);
    } else if (activeStage === 'situation') {
      container.innerHTML = renderTaskList('situation', 'B', 'Review Personal Filing Situation', 'Verify filing status, state rules, and identity-protection PIN needs before entering numbers.', prog.stages.situation);
    } else if (activeStage === 'income_credits') {
      container.innerHTML = renderTaskList('income_credits', 'C', 'Review Income, Deductions & Credits', 'Double-check W-2 Box 1 vs. gross, Schedule 1-A below-AGI deductions, and applicable tax credits.', prog.stages.income_credits);
    } else if (activeStage === 'estimate') {
      container.innerHTML = renderEstimateStage();
      wireEstimateEvents();
    } else if (activeStage === 'software') {
      container.innerHTML = renderSoftwareStage();
    } else if (activeStage === 'review') {
      container.innerHTML = renderReviewStage(prog);
    }

    container.querySelectorAll('[data-set-task]').forEach(btn => {
      btn.addEventListener('click', () => {
        C.setTaskStatus(plan, btn.dataset.setTask, btn.dataset.status);
        renderStage();
      });
    });
    container.querySelectorAll('[data-go-stage]').forEach(btn => {
      btn.addEventListener('click', () => switchStage(btn.dataset.goStage));
    });
    container.querySelectorAll('[data-explain]').forEach(btn => {
      btn.addEventListener('click', () => {
        openAssistant();
        const input = document.getElementById('fpAsstInput');
        if (input) {
          input.value = `Explain: ${btn.dataset.explain}`;
          document.getElementById('fpAsstForm')?.dispatchEvent(new Event('submit', { cancelable: true }));
        }
      });
    });
    container.querySelectorAll('[data-select-sw]').forEach(btn => {
      btn.addEventListener('click', () => {
        plan.selectedSoftwareId = btn.dataset.selectSw;
        C.savePlan(plan);
        C.trackEvent('software_link_click', btn.dataset.selectSw);
        renderStage();
      });
    });
    document.getElementById('fpUndoBtn')?.addEventListener('click', () => {
      C.undoLastTask(plan);
      renderStage();
    });
    document.getElementById('fpExportBtn')?.addEventListener('click', exportSummary);
    document.getElementById('fpProPreviewBtn')?.addEventListener('click', handleProPreview);
  }

  function switchStage(stage) {
    if (!validStages.includes(stage)) return;
    activeStage = stage;
    if (plan) { plan.lastStage = stage; C.savePlan(plan); }
    history.replaceState(null, '', '#' + stage);
    renderStage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function exportSummary() {
    if (!plan) return;
    const prog = C.getProgress(plan);
    const chosenSw = (BOOT.software || []).find(s => s.id === plan.selectedSoftwareId);
    const lines = [
      `TAX CLEARANCE — ${plan.taxYear} FILING PREPARATION SUMMARY`,
      `Status: ${prog.isComplete ? 'Preparation checklist complete (NOT filed/accepted by IRS)' : 'In progress'}`,
      `Progress: ${prog.done}/${prog.totalApplicable} applicable tasks complete (${prog.pct}%), ${prog.na} N/A`,
      `Filing Status: ${(C.STATUS_META[plan.answers.filingStatus] || {}).label || plan.answers.filingStatus}`,
      `Chosen Software: ${chosenSw ? chosenSw.name + ' (' + chosenSw.url + ')' : 'Not selected yet'}`,
      `Last Verified Tax Rules: ${BOOT.rulesMeta.lastVerifiedIso || '2026-12-26'}`,
      '',
      '--- CHECKLIST ---'
    ];
    ['documents', 'situation', 'income_credits', 'review'].forEach(st => {
      lines.push('', `[${st.toUpperCase()}]`);
      (prog.stages[st] || []).forEach(t => {
        const s = plan.tasks[t.id]?.status || 'todo';
        const mark = s === 'done' ? '[x]' : s === 'na' ? '[N/A]' : '[ ]';
        lines.push(`${mark} ${t.title}`);
      });
    });
    lines.push('', 'Disclaimer: Independent educational checklist from taxclearance.space. Does not transmit or verify IRS returns.');
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tax-clearance-${plan.taxYear}-prep-summary.txt`;
    a.click();
    C.trackEvent('summary_export', String(plan.taxYear));
  }

  async function handleProPreview() {
    C.trackEvent('pro_preview', BOOT.pro?.enabled ? 'sandbox' : 'waitlist');
    const fb = document.getElementById('fpProFeedback');
    if (!fb) return;
    fb.style.display = 'block';
    try {
      const r = await fetch('/api/pro/checkout-stub', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planYear: plan.taxYear })
      });
      const data = await r.json();
      fb.innerHTML = `<div class="fp-callout" style="margin:0;">${esc(data.message || 'Season Pass billing is currently disabled in sandbox mode.')}</div>`;
    } catch {
      fb.innerHTML = `<div class="fp-callout" style="margin:0;">Season Pass billing is not yet active. All core filing tools remain free.</div>`;
    }
  }

  // ─── Ask Tax Clearance Assistant Drawer ────────────────────────────
  function openAssistant() {
    document.getElementById('fpAssistantPanel')?.classList.add('is-open');
  }
  function closeAssistant() {
    document.getElementById('fpAssistantPanel')?.classList.remove('is-open');
  }

  function appendMsg(html, who) {
    const body = document.getElementById('fpAsstMessages');
    if (!body) return null;
    const div = document.createElement('div');
    div.className = 'fp-msg ' + who;
    div.innerHTML = html;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
    return div;
  }

  async function submitQuestion(qText) {
    const q = String(qText || '').trim();
    if (!q) return;
    appendMsg(esc(q), 'user');
    const pending = appendMsg('Checking verified IRS sources…', 'bot');
    C.trackEvent('assistant_ask', plan ? String(plan.taxYear) : '2026');
    try {
      const r = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, taxYear: plan ? plan.taxYear : 2026 })
      });
      const data = await r.json();
      const cites = (data.citations || []).map(c =>
        `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)} (${esc(c.taxYear || '')}) ↗</a>`
      ).join('');
      const links = (data.relatedLinks || []).map(l =>
        `<a href="${esc(l.url)}" class="search-chip" style="font-size:0.7rem;">${esc(l.label)} →</a>`
      ).join('');
      const fbId = 'fb_' + Date.now();
      pending.innerHTML = `
        <div style="font-weight:700;color:var(--ink);margin-bottom:0.25rem;">${esc(data.title || 'IRS-Sourced Answer')}</div>
        <p>${esc(data.answer || '')}</p>
        ${data.details ? `<p style="font-size:0.78rem;color:var(--ink-muted);margin-top:0.35rem;">${esc(data.details)}</p>` : ''}
        ${cites ? `<div class="fp-msg-cites"><strong>Sources:</strong> ${cites}</div>` : ''}
        ${links ? `<div style="display:flex;gap:0.35rem;flex-wrap:wrap;margin-top:0.45rem;">${links}</div>` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.45rem;font-size:0.68rem;color:var(--ink-subtle);">
          <span>Mode: ${esc(data.mode || 'retrieval_only')} · TY ${esc(data.taxYear || '2026')}</span>
          <span id="${fbId}"><button type="button" class="fp-fb-btn" data-helpful="1">Helpful</button> · <button type="button" class="fp-fb-btn" data-helpful="0">Not helpful</button></span>
        </div>`;
      pending.querySelectorAll('.fp-fb-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          fetch('/api/ask/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ matchedId: data.matchedId || data.code || 'unknown', helpful: btn.dataset.helpful === '1' })
          }).catch(() => {});
          const wrap = document.getElementById(fbId);
          if (wrap) wrap.textContent = 'Thanks for feedback!';
        });
      });
    } catch {
      pending.textContent = 'Could not reach the assistant right now. Try again shortly or browse /tools and /file-your-own-taxes.';
    }
  }

  // Global wiring
  document.querySelectorAll('.fp-stage-btn').forEach(b => b.addEventListener('click', () => switchStage(b.dataset.stage)));
  document.querySelectorAll('[data-mstage]').forEach(b => b.addEventListener('click', () => switchStage(b.dataset.mstage)));
  document.getElementById('fpAskToggleBtn')?.addEventListener('click', () => {
    document.getElementById('fpAssistantPanel')?.classList.toggle('is-open');
  });
  document.getElementById('fpMobileAskBtn')?.addEventListener('click', openAssistant);
  document.getElementById('fpAsstCloseBtn')?.addEventListener('click', closeAssistant);

  document.getElementById('fpUpNextBtn')?.addEventListener('click', () => {
    if (!plan) return;
    const prog = C.getProgress(plan);
    if (!prog.upNext) return switchStage('review');
    for (const st of ['documents', 'situation', 'income_credits', 'review']) {
      if ((prog.stages[st] || []).some(t => t.id === prog.upNext.id)) {
        switchStage(st);
        setTimeout(() => document.getElementById('task-' + prog.upNext.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
        break;
      }
    }
  });

  document.getElementById('fpResetBtn')?.addEventListener('click', () => {
    if (!confirm('Reset your saved filing plan on this device? All checked items will be cleared.')) return;
    C.clearPlan();
    plan = null;
    ensurePlanOrEmpty();
  });

  document.getElementById('fpLoadDefaultBtn')?.addEventListener('click', () => {
    plan = C.defaultPlan();
    plan.onboardingDone = true;
    C.savePlan(plan);
    C.trackEvent('plan_start', 'starter');
    renderStage();
  });

  document.getElementById('fpAsstForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const inp = document.getElementById('fpAsstInput');
    if (!inp) return;
    const val = inp.value;
    inp.value = '';
    submitQuestion(val);
  });
  document.querySelectorAll('[data-ask-chip]').forEach(chip => {
    chip.addEventListener('click', () => submitQuestion(chip.dataset.askChip));
  });

  if (plan && plan.onboardingDone) C.trackEvent('plan_resume', String(plan.taxYear));
  renderStage();
})();
