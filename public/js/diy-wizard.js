// ═══════════════════════════════════════════════════════════════════
// Tax Clearance — DIY Filing Readiness Wizard & Refund Estimator
// Privacy-first: ZERO SSNs, bank numbers, documents, or PII collected.
// All calculations run locally in the browser.
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  function trackEvent(name, context) {
    try {
      const payload = JSON.stringify({ event: name, context: context || '' });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/funnel-event', new Blob([payload], { type: 'application/json' }));
      } else {
        fetch('/api/funnel-event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
      }
    } catch {}
  }

  function money(n) { return '$' + Math.round(n || 0).toLocaleString('en-US'); }

  // ─── 1. Filing Readiness Wizard & Eligibility Checker ────────────
  function initWizard() {
    const form = document.getElementById('diyWizardForm');
    const out = document.getElementById('wizardOutput');
    if (!form || !out) return;

    function buildResult() {
      const status = document.getElementById('wizStatus').value;
      const agiBand = document.getElementById('wizAgi').value;
      const stateType = document.getElementById('wizState').value;
      const hasDeps = document.getElementById('wizDeps').checked;
      const isSenior = document.getElementById('wizSenior').checked;
      const checkedInc = [...form.querySelectorAll('input[name="wizInc"]:checked')].map(i => i.value);

      const docs = ['Photo ID & Social Security/ITIN cards for you (and spouse/dependents)', 'Prior-year Form 1040 (exact AGI needed to e-file)', 'Bank routing & account number (for direct deposit only)'];
      const forms = ['Form 1040 (Core Individual Return)'];
      const guides = [];
      let complex = false;

      if (checkedInc.includes('w2')) {
        docs.push('Form W-2 from every employer you worked for');
        guides.push({ title: 'How to File a W-2 Step-by-Step', url: '/diy/how-to-file-w2' });
      }
      if (checkedInc.includes('1099')) {
        docs.push('Forms 1099-NEC / 1099-K + business expense receipts & mileage log');
        forms.push('Schedule C (Business Profit/Loss)', 'Schedule SE (15.3% Self-Employment Tax)', 'Form 8995 (20% QBI Deduction)');
        guides.push({ title: 'Filing W-2 & 1099 Income Together', url: '/diy/w2-and-1099-together' });
      }
      if (checkedInc.includes('invest')) {
        docs.push('Forms 1099-INT, 1099-DIV, 1099-B & 1099-DA with cost basis');
        forms.push('Schedule B (Interest/Dividends)', 'Schedule D & Form 8949 (Capital Gains/Losses)');
        complex = complex || checkedInc.includes('rental');
      }
      if (checkedInc.includes('home')) {
        docs.push('Form 1098 (mortgage interest), property tax bills, charitable receipts');
        forms.push('Schedule A (Itemized Deductions — check $40,400 SALT cap)');
      }
      if (checkedInc.includes('retire')) {
        docs.push('Form 1099-R / SSA-1099 (retirement or Social Security distributions)');
      }
      if (checkedInc.includes('aca')) {
        docs.push('Form 1095-A (Healthcare.gov Marketplace coverage)');
        forms.push('Form 8962 (Premium Tax Credit reconciliation — required!)');
      }
      if (checkedInc.includes('rental') || checkedInc.includes('foreign')) {
        docs.push(checkedInc.includes('rental') ? 'Rental income/expense ledger & depreciation basis' : 'Foreign bank balances (FBAR/FATCA) & foreign tax paid');
        forms.push(checkedInc.includes('rental') ? 'Schedule E (Rental Real Estate)' : 'Form 1116 / Form 2555 / FBAR (FinCEN 114)');
        complex = true;
      }
      if (hasDeps) {
        docs.push('Dependent birthdates/SSNs & childcare provider EIN/total paid');
        forms.push('Schedule 8812 (Child Tax Credit up to $2,200/child)');
      }
      if (stateType === 'multi') complex = true;

      // Determine Free Filing Eligibility (2027 Season / Tax Year 2026 verified rules)
      const options = [];
      if (agiBand === 'under70') {
        options.push({ badge: 'Free Official', title: 'IRS Free File Guided Software ($0 fed)', desc: 'You appear under the $95,000 AGI threshold. Check partner age/state sub-rules on IRS.gov.', url: 'https://www.irs.gov/e-file-do-your-taxes-for-free' });
        options.push({ badge: 'Free In-Person', title: 'IRS VITA Volunteer Help ($0)', desc: 'Under the general ~$70,244 benchmark — free preparation by IRS-certified volunteers.', url: 'https://irs.treasury.gov/freetaxprep/' });
      } else if (agiBand === '70to95') {
        options.push({ badge: 'Free Official', title: 'IRS Free File Guided Software ($0 fed)', desc: 'Eligible for the 2027 filing season $95,000 AGI limit (check individual partner criteria).', url: 'https://www.irs.gov/e-file-do-your-taxes-for-free' });
      } else {
        options.push({ badge: 'Self-Guided', title: 'IRS Free File Fillable Forms ($0 fed)', desc: 'No income cap — electronic IRS forms only (no state filing, no interview guidance).', url: 'https://www.irs.gov/e-file-do-your-taxes-for-free' });
      }

      if (isSenior) {
        options.push({ badge: 'Age 60+ Free', title: 'IRS TCE / AARP Tax-Aide ($0)', desc: 'Prioritizes taxpayers 60+ with pension, Social Security, and retirement tax questions.', url: 'https://irs.treasury.gov/freetaxprep/' });
      }

      if (stateType === 'single' && !complex) {
        options.push({ badge: '$0 Fed + $0 State', title: 'Cash App Taxes', desc: 'Single-state returns including W-2, 1099-NEC, and stocks at $0 federal & $0 state.', url: 'https://cash.app/taxes' });
      }
      options.push({ badge: '$0 Fed / Low State', title: 'FreeTaxUSA', desc: '$0 federal for all major schedules (incl. 1099/rentals/multi-state) + flat $15.99/state (verify live fee).', url: 'https://www.freetaxusa.com/' });

      if (complex) {
        options.push({ badge: 'Consider a Pro', title: 'Licensed Enrolled Agent / CPA', desc: 'Multi-state, rental depreciation, or foreign accounts carry higher audit/penalty risk — a pro may pay for itself.', url: '/contact' });
      }

      // Always add core guides
      guides.push({ title: 'Form 1040 Filing Guide', url: '/diy/form-1040-filing-guide' });
      guides.push({ title: 'Common E-File Rejection Fixes', url: '/diy/common-e-file-rejection-reasons' });

      const statusNote = status === 'mfs'
        ? '<div class="alert-banner" style="background:var(--amber-light);color:#78350F;border:1px solid var(--amber-border);margin-bottom:1rem;"><strong>Heads-up:</strong> Married Filing Separately can limit credits (EITC, student loan interest, OBBBA tips/overtime deductions). Double-check before choosing MFS.</div>'
        : '';

      out.innerHTML = `
        ${statusNote}
        <div class="card" style="border-top:4px solid var(--brand);">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
            <div>
              <span class="cat-badge">${complex ? 'Moderate / Complex Return' : 'DIY-Friendly Return'}</span>
              <h3 style="font-size:1.3rem;font-weight:800;color:var(--ink);margin-top:0.35rem;">Your Personalized Filing Plan</h3>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">🖨 Print Plan</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1.15rem;margin-bottom:1.25rem;">
            <div style="background:var(--bg);border:1px solid var(--border);border-radius:var(--radius-md);padding:1rem;">
              <h4 style="font-size:0.82rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--brand);margin-bottom:0.6rem;">📋 Documents to Gather</h4>
              <ul style="font-size:0.85rem;color:var(--ink-body);display:flex;flex-direction:column;gap:0.4rem;">
                ${docs.map(d => `<li><label style="display:flex;gap:0.45rem;align-items:flex-start;cursor:pointer;"><input type="checkbox" style="margin-top:3px;accent-color:var(--brand);"><span>${d}</span></label></li>`).join('')}
              </ul>
            </div>
            <div style="background:var(--surface-tint);border:1px solid rgba(15,76,69,0.16);border-radius:var(--radius-md);padding:1rem;">
              <h4 style="font-size:0.82rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--brand);margin-bottom:0.6rem;">📄 Expected IRS Forms</h4>
              <ul style="font-size:0.85rem;color:var(--ink-body);display:flex;flex-direction:column;gap:0.35rem;list-style:disc;padding-left:1.1rem;">
                ${forms.map(f => `<li>${f}</li>`).join('')}
              </ul>
              <div style="margin-top:0.85rem;padding-top:0.75rem;border-top:1px solid rgba(15,76,69,0.14);font-size:0.8rem;">
                <strong>Next tool:</strong> <a href="#refund" style="color:var(--brand);font-weight:700;text-decoration:underline;">Estimate My Refund ↓</a>
              </div>
            </div>
          </div>

          <h4 style="font-size:0.86rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);margin-bottom:0.65rem;">Verified Filing Options for Your Profile (Note: IRS Direct File is discontinued)</h4>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0.75rem;margin-bottom:1.15rem;">
            ${options.map(o => `
              <a href="${o.url}" ${o.url.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} class="notice-card" style="padding:1rem;" data-track-sw="${o.title}">
                <span class="cat-badge amber" style="font-size:0.66rem;margin-bottom:0.35rem;">${o.badge}</span>
                <div style="font-weight:800;font-size:0.95rem;color:var(--ink);margin-bottom:0.25rem;">${o.title}</div>
                <p style="font-size:0.8rem;color:var(--ink-muted);line-height:1.45;">${o.desc}</p>
              </a>`).join('')}
          </div>

          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;padding-top:0.85rem;border-top:1px solid var(--border-subtle);font-size:0.82rem;">
            <strong style="color:var(--ink-muted);">Helpful Guides:</strong>
            ${guides.slice(0, 4).map(g => `<a href="${g.url}" class="search-chip">${g.title} →</a>`).join('')}
          </div>
        </div>
      `;
      out.style.display = 'block';
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      trackEvent('wizard_complete', agiBand);
      out.querySelectorAll('[data-track-sw]').forEach(el => {
        el.addEventListener('click', () => trackEvent('software_link_click', el.dataset.trackSw.slice(0, 40)));
      });
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      buildResult();
    });
  }

  // ─── 2. Interactive Federal Refund Estimator ─────────────────────
  function initRefundEstimator() {
    const incEl = document.getElementById('refIncome');
    if (!incEl) return;
    let ruleData = {
      2026: {
        standardDeduction: { single: 16100, mfj: 32200, hoh: 24150, mfs: 16100 },
        brackets: {
          single: [{ rate: 0.10, max: 12400 }, { rate: 0.12, max: 50400 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201775 }, { rate: 0.32, max: 256225 }, { rate: 0.35, max: 640600 }, { rate: 0.37, max: null }],
          mfj: [{ rate: 0.10, max: 24800 }, { rate: 0.12, max: 100800 }, { rate: 0.22, max: 211400 }, { rate: 0.24, max: 403550 }, { rate: 0.32, max: 512450 }, { rate: 0.35, max: 768700 }, { rate: 0.37, max: null }],
          hoh: [{ rate: 0.10, max: 17700 }, { rate: 0.12, max: 67450 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201750 }, { rate: 0.32, max: 256200 }, { rate: 0.35, max: 640600 }, { rate: 0.37, max: null }],
          mfs: [{ rate: 0.10, max: 12400 }, { rate: 0.12, max: 50400 }, { rate: 0.22, max: 105700 }, { rate: 0.24, max: 201775 }, { rate: 0.32, max: 256225 }, { rate: 0.35, max: 384350 }, { rate: 0.37, max: null }]
        },
        ctcMax: 2200,
        ctcPhaseout: { single: 200000, hoh: 200000, mfj: 400000, mfs: 200000 }
      }
    };

    fetch('/api/tax-rules').then(r => r.ok ? r.json() : null).then(d => {
      if (d && d[2026]) {
        ruleData = d;
        update();
      }
    }).catch(() => {});

    let tracked = false;
    function update() {
      const yr = parseInt(document.getElementById('refYear')?.value || '2026', 10);
      const R = ruleData[yr] || ruleData[2026];
      const status = document.getElementById('refStatus')?.value || 'single';
      const gross = Math.max(0, parseFloat(incEl.value) || 0);
      const withheld = Math.max(0, parseFloat(document.getElementById('refWithheld')?.value) || 0);
      const preTax = Math.max(0, parseFloat(document.getElementById('refPreTax')?.value) || 0);
      const kids = Math.max(0, Math.floor(parseFloat(document.getElementById('refKids')?.value) || 0));
      const bonusDed = Math.max(0, parseFloat(document.getElementById('refBonusDed')?.value) || 0);

      const agi = Math.max(0, gross - preTax - bonusDed);
      const std = R.standardDeduction[status] || 16100;
      const taxable = Math.max(0, agi - std);
      let rem = taxable, prev = 0, rawTax = 0;
      for (const b of (R.brackets[status] || R.brackets.single)) {
        const cap = b.max === null ? Infinity : b.max;
        const span = cap === Infinity ? rem : Math.min(rem, Math.max(0, cap - prev));
        if (span > 0) { rawTax += span * b.rate; rem -= span; }
        prev = cap;
        if (rem <= 0) break;
      }

      const ctcMax = (R.childTaxCredit ? R.childTaxCredit.maxPerChild : R.ctcMax) || 2200;
      const ctcThr = (R.childTaxCredit ? R.childTaxCredit.phaseoutStart[status] : R.ctcPhaseout[status]) || 200000;
      const ctc = Math.max(0, kids * ctcMax - (agi > ctcThr ? Math.ceil((agi - ctcThr) / 1000) * 50 : 0));
      const netTax = Math.max(0, rawTax - ctc);
      const diff = withheld - netTax; // positive = refund, negative = owe

      const labelEl = document.getElementById('refOutcomeLabel');
      const numEl = document.getElementById('refOutcomeNum');
      const subEl = document.getElementById('refOutcomeSub');
      if (diff >= 0) {
        labelEl.textContent = `Estimated ${yr} Federal Refund`;
        numEl.textContent = money(diff);
        numEl.style.color = '#6EE7B7';
        subEl.textContent = 'Estimated overpayment returned via direct deposit';
      } else {
        labelEl.textContent = `Estimated ${yr} Balance Due`;
        numEl.textContent = money(Math.abs(diff));
        numEl.style.color = '#FCD34D';
        subEl.textContent = 'Estimated amount owed by April 15 (check safe harbor)';
      }
      document.getElementById('refTaxBefore').textContent = money(rawTax);
      document.getElementById('refCreditsOut').textContent = money(ctc);
      document.getElementById('refNetTax').textContent = money(netTax);
      document.getElementById('refPaidOut').textContent = money(withheld);
      if (!tracked && gross !== 72000) { tracked = true; trackEvent('refund_est_used', String(yr)); }
    }

    ['refYear','refStatus','refIncome','refWithheld','refPreTax','refKids','refBonusDed'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener('input', update); el.addEventListener('change', update); }
    });
    update();
  }

  // ─── 3. Software Comparison Filters ──────────────────────────────
  function initSoftwareFilter() {
    const btns = document.querySelectorAll('[data-sw-filter]');
    const rows = document.querySelectorAll('[data-sw-row]');
    if (!btns.length) return;
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.swFilter;
        btns.forEach(b => b.classList.toggle('active', b === btn));
        rows.forEach(r => {
          const show =
            f === 'all' ||
            (f === 'complex' && r.dataset.complex === '1') ||
            (f === 'freestate' && r.dataset.freestate === '1') ||
            (f === 'multistate' && r.dataset.multistate === '1');
          r.style.display = show ? '' : 'none';
        });
        trackEvent('software_filter', f);
      });
    });
    document.querySelectorAll('[data-sw-link]').forEach(a => {
      a.addEventListener('click', () => trackEvent('software_link_click', a.dataset.swLink));
    });
  }

  // ─── 4. Pre-Filing Error Checklist (browser-saved) ───────────────
  function initErrorChecklist() {
    const boxes = document.querySelectorAll('.err-check');
    if (!boxes.length) return;
    const saved = JSON.parse(localStorage.getItem('tc_err_checks') || '{}');
    function update() {
      const done = [...boxes].filter(b => b.checked).length;
      const lbl = document.getElementById('errProgress');
      if (lbl) lbl.textContent = `${done} / ${boxes.length} verified`;
    }
    boxes.forEach(cb => {
      if (saved[cb.id]) cb.checked = true;
      cb.addEventListener('change', () => {
        saved[cb.id] = cb.checked;
        localStorage.setItem('tc_err_checks', JSON.stringify(saved));
        update();
      });
    });
    update();
  }

  if (document.getElementById('diyWizardForm')) trackEvent('diy_hub_view', 'hub');
  initWizard();
  initRefundEstimator();
  initSoftwareFilter();
  initErrorChecklist();
})();
