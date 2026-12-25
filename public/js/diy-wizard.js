// ═══════════════════════════════════════════════════════════════════
// Tax Clearance — 5-Screen Conversational Filing Readiness Wizard
// Privacy-first: ZERO SSNs, bank numbers, exact DOB, names, or documents.
// Saves locally so users can edit answers without losing completed tasks.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  const C = window.TaxCompanion;
  if (!C) return;

  // Show "Continue My Filing Plan" if a local session already exists
  const existing = C.loadPlan();
  const resumeBar = document.getElementById('resumePlanActions');
  const startNewBtn = document.getElementById('startNewPlanBtn');
  if (existing && existing.onboardingDone && resumeBar) {
    const p = C.getProgress(existing);
    resumeBar.style.display = 'flex';
    const meta = document.getElementById('resumePlanMeta');
    if (meta) meta.textContent = `${existing.taxYear} plan · ${p.done}/${p.totalApplicable} complete (${p.pct}%)`;
  }
  if (startNewBtn) {
    startNewBtn.addEventListener('click', () => {
      if (existing && existing.onboardingDone && !confirm('Start a fresh plan? This will clear your current saved checklist on this device.')) return;
      C.clearPlan();
      answers = C.defaultPlan().answers;
      step = 1;
      renderStep();
      document.getElementById('wizard')?.scrollIntoView({ behavior: 'smooth' });
      C.trackEvent('plan_start', 'fresh');
    });
  }

  const wizardRoot = document.getElementById('companionWizard');
  if (!wizardRoot) return;

  let step = 1;
  const totalSteps = 5;
  let answers = existing ? { ...C.defaultPlan().answers, ...existing.answers } : C.defaultPlan().answers;

  const esc = C.escHtml;

  function renderStep() {
    const pct = Math.round((step / totalSteps) * 100);
    const bar = document.getElementById('wizProgressBar');
    const lbl = document.getElementById('wizProgressLabel');
    if (bar) bar.style.width = pct + '%';
    if (lbl) lbl.textContent = `Step ${step} of ${totalSteps}`;

    let body = '';
    if (step === 1) {
      body = `
        <h3 class="wiz-step-title">Which tax year are you preparing for?</h3>
        <p class="wiz-step-sub">We separate tax-year rules so deductions, brackets, and 1099 thresholds stay accurate.</p>
        <div class="wiz-choice-grid">
          <button type="button" class="wiz-choice ${Number(answers.taxYear) === 2026 ? 'selected' : ''}" data-pick-year="2026">
            <strong>Tax Year 2026 <span class="cat-badge amber" style="margin-left:0.35rem;">Current Season</span></strong>
            <span>Filed Spring 2027 · Rev. Proc. 2025-32 · 1099-NEC $2,000 threshold · Schedule 1-A</span>
          </button>
          <button type="button" class="wiz-choice ${Number(answers.taxYear) === 2027 ? 'selected' : ''}" data-pick-year="2027">
            <strong>Tax Year 2027 <span class="cat-badge" style="margin-left:0.35rem;">Planning Ahead</span></strong>
            <span>Filed Spring 2028 · Rev. Proc. 2026-35 brackets &amp; standard deduction</span>
          </button>
        </div>`;
    } else if (step === 2) {
      body = `
        <h3 class="wiz-step-title">What is your likely filing status?</h3>
        <p class="wiz-step-sub">Not sure yet? Pick “Not Sure Yet” — we’ll add a quick verification step to your plan.</p>
        <div class="wiz-choice-grid">
          ${Object.entries(C.STATUS_META).map(([key, m]) => `
            <button type="button" class="wiz-choice ${answers.filingStatus === key ? 'selected' : ''}" data-pick-status="${key}">
              <strong>${esc(m.label)}</strong>
              <span>${esc(m.hint)}</span>
            </button>`).join('')}
        </div>`;
    } else if (step === 3) {
      const sel = new Set(answers.incomeSources || []);
      body = `
        <h3 class="wiz-step-title">What income types apply to you?</h3>
        <p class="wiz-step-sub">Select all that apply. No dollar amounts or employer names required.</p>
        <div class="wiz-choice-grid">
          ${C.INCOME_OPTIONS.map(o => `
            <button type="button" class="wiz-choice ${sel.has(o.id) ? 'selected' : ''}" data-toggle-inc="${o.id}">
              <strong>${sel.has(o.id) ? '✓ ' : ''}${esc(o.label)}</strong>
              <span>${esc(o.desc)}</span>
            </button>`).join('')}
        </div>`;
    } else if (step === 4) {
      const sel = new Set(answers.circumstances || []);
      body = `
        <h3 class="wiz-step-title">Any relevant life circumstances?</h3>
        <p class="wiz-step-sub">Optional — skip if none apply. Do NOT enter names, exact birthdates, addresses, SSNs, or bank details.</p>
        <div class="wiz-choice-grid">
          ${C.CIRCUMSTANCE_OPTIONS.map(o => `
            <button type="button" class="wiz-choice ${sel.has(o.id) ? 'selected' : ''}" data-toggle-circ="${o.id}">
              <strong>${sel.has(o.id) ? '✓ ' : ''}${esc(o.label)}</strong>
              <span>${esc(o.desc)}</span>
            </button>`).join('')}
        </div>`;
    } else if (step === 5) {
      body = `
        <h3 class="wiz-step-title">Approximate AGI range &amp; state complexity</h3>
        <p class="wiz-step-sub">Only used to check IRS Free File ($95,000 limit) and VITA/TCE options — never exact amounts.</p>
        <div class="form-row">
          <div class="form-group">
            <label class="field-label" for="cwAgi">Approximate Household AGI</label>
            <select id="cwAgi" class="field-select">
              <option value="under70" ${answers.agiBand === 'under70' ? 'selected' : ''}>$70,000 or less (VITA benchmark + Free File zone)</option>
              <option value="70to95" ${answers.agiBand === '70to95' ? 'selected' : ''}>$70,001 – $95,000 (IRS Free File zone)</option>
              <option value="over95" ${answers.agiBand === 'over95' ? 'selected' : ''}>Over $95,000</option>
              <option value="unsure" ${answers.agiBand === 'unsure' ? 'selected' : ''}>Not sure yet</option>
            </select>
          </div>
          <div class="form-group">
            <label class="field-label" for="cwState">State Tax Filing Complexity</label>
            <select id="cwState" class="field-select">
              <option value="single" ${answers.stateComplexity === 'single' ? 'selected' : ''}>One state only</option>
              <option value="none" ${answers.stateComplexity === 'none' ? 'selected' : ''}>No-income-tax state (e.g., TX, FL, WA)</option>
              <option value="multi" ${answers.stateComplexity === 'multi' ? 'selected' : ''}>Multiple states / moved mid-year</option>
            </select>
          </div>
        </div>
        ${buildPreviewBanner()}`;
    }

    const backDisabled = step === 1 ? 'disabled' : '';
    const nextLabel = step === totalSteps ? 'Open My Filing Plan →' : 'Continue →';
    const skipBtn = step === 4
      ? '<button type="button" class="btn btn-ghost btn-sm" id="wizSkipBtn">Skip step</button>'
      : '';

    wizardRoot.innerHTML = `
      <div class="wiz-body">${body}</div>
      <div class="wiz-nav-bar">
        <button type="button" class="btn btn-secondary" id="wizBackBtn" ${backDisabled}>← Back</button>
        <div style="display:flex;gap:0.5rem;align-items:center;">
          ${skipBtn}
          <button type="button" class="btn btn-primary" id="wizNextBtn">${nextLabel}</button>
        </div>
      </div>`;

    wizardRoot.querySelectorAll('[data-pick-year]').forEach(btn => {
      btn.addEventListener('click', () => {
        answers.taxYear = parseInt(btn.dataset.pickYear, 10);
        renderStep();
      });
    });
    wizardRoot.querySelectorAll('[data-pick-status]').forEach(btn => {
      btn.addEventListener('click', () => {
        answers.filingStatus = btn.dataset.pickStatus;
        renderStep();
      });
    });
    wizardRoot.querySelectorAll('[data-toggle-inc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleInc;
        const set = new Set(answers.incomeSources || []);
        if (id === 'none') {
          set.clear(); set.add('none');
        } else {
          set.delete('none');
          if (set.has(id)) set.delete(id); else set.add(id);
        }
        answers.incomeSources = set.size ? [...set] : ['none'];
        renderStep();
      });
    });
    wizardRoot.querySelectorAll('[data-toggle-circ]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleCirc;
        const set = new Set(answers.circumstances || []);
        if (set.has(id)) set.delete(id); else set.add(id);
        answers.circumstances = [...set];
        renderStep();
      });
    });
    document.getElementById('cwAgi')?.addEventListener('change', e => { answers.agiBand = e.target.value; });
    document.getElementById('cwState')?.addEventListener('change', e => { answers.stateComplexity = e.target.value; });

    document.getElementById('wizBackBtn')?.addEventListener('click', () => {
      if (step > 1) { step--; renderStep(); }
    });
    document.getElementById('wizSkipBtn')?.addEventListener('click', () => {
      answers.circumstances = [];
      step++;
      renderStep();
    });
    document.getElementById('wizNextBtn')?.addEventListener('click', () => {
      if (step < totalSteps) {
        step++;
        renderStep();
        return;
      }
      // Save plan while PRESERVING any previously completed tasks
      const current = C.loadPlan() || C.defaultPlan();
      current.taxYear = answers.taxYear;
      current.answers = { ...answers };
      current.onboardingDone = true;
      current.lastStage = current.lastStage || 'documents';
      C.savePlan(current);
      C.trackEvent('wizard_complete', answers.agiBand || 'unsure');
      window.location.href = '/my-filing-plan';
    });
  }

  function buildPreviewBanner() {
    const complex = C.isComplexSituation(answers);
    const stages = C.buildStageTasks(answers);
    const count = stages.documents.length + stages.situation.length + stages.income_credits.length + stages.review.length;
    return `
      <div style="background:var(--surface-tint);border:1px solid rgba(15,76,69,0.18);border-radius:var(--radius-md);padding:1rem;margin-top:0.75rem;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.35rem;">
          <strong style="color:var(--brand-dark);font-size:0.92rem;">Preview: Your ${answers.taxYear} Plan</strong>
          <span class="cat-badge ${complex ? 'amber' : ''}">${complex ? 'Complex Factors Detected' : 'DIY-Friendly Profile'}</span>
        </div>
        <p style="font-size:0.83rem;color:var(--ink-body);line-height:1.5;">
          <strong>${count} tailored tasks</strong> across 6 stages (${stages.documents.length} document checks, ${stages.situation.length} situation checks, ${stages.income_credits.length} income/credit reviews, estimator, software matcher &amp; ${stages.review.length} pre-filing checks).
          ${complex ? '<br><em>Because your answers include complex factors (multi-state, rental, business, or foreign accounts), your plan will also include guidance on when to consult a licensed EA/CPA.</em>' : ''}
        </p>
      </div>`;
  }

  renderStep();
  C.trackEvent('diy_hub_view', 'landing');
})();
