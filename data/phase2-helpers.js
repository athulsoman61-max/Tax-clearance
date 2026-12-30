/**
 * data/phase2-helpers.js
 * Shared accessible HTML builders for Phase 2 organic SEO guides.
 * Keeps diagrams responsive, color-coded (decision/action/caution), keyboard/screen-reader
 * accessible, and paired with textual equivalents below every flowchart.
 */

const REVIEW_DATE = 'December 28, 2026';

function takeaways(items) {
  return `<div class="tc-takeaways">
  <div class="tc-takeaways-title">Key Takeaways (Tax Year 2026 · 2027 Filing Season)</div>
  <ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>
</div>`;
}

function flowDiagram(title, stepsHtml, textAlt) {
  const inner = Array.isArray(stepsHtml) ? stepsHtml.join('\n') : String(stepsHtml || '');
  return `<div class="tc-flow" role="region" aria-label="${title}">
  <div class="tc-flow-title">${title}</div>
  <div class="tc-flow-stack">${inner}</div>
  <div class="tc-flow-text-alt"><strong>Text summary of this flowchart:</strong> ${textAlt}</div>
</div>`;
}

function node(kind, heading, detail) {
  const cls = kind === 'decision' ? 'tc-node-decision' : kind === 'caution' ? 'tc-node-caution' : 'tc-node-action';
  return `<div class="tc-flow-node ${cls}"><strong>${heading}</strong><span>${detail}</span></div>`;
}

function arrow() {
  return `<div class="tc-flow-arrow" aria-hidden="true">↓</div>`;
}

function branch(yesHeading, yesDetail, noHeading, noDetail, yesLabel = 'Yes', noLabel = 'No') {
  return `<div class="tc-flow-branch">
  <div class="tc-flow-node tc-node-action"><span class="tc-branch-label tc-lbl-yes">${yesLabel}</span><strong>${yesHeading}</strong><span>${yesDetail}</span></div>
  <div class="tc-flow-node tc-node-caution"><span class="tc-branch-label tc-lbl-no">${noLabel}</span><strong>${noHeading}</strong><span>${noDetail}</span></div>
</div>`;
}

function nextSteps(links) {
  return `<div class="tc-next-box">
  <h2 style="margin:0 0 0.45rem;font-size:1.12rem;border:none;padding:0;">What to Do Next</h2>
  <ul style="margin:0 0 0.75rem;padding-left:1.15rem;font-size:0.9rem;">
    ${links.map(l => `<li><a href="${l.url}"${l.external ? ' target="_blank" rel="noopener"' : ''} style="font-weight:700;color:#0F4C45;">${l.label}${l.external ? ' ↗' : ' →'}</a>${l.note ? ` — ${l.note}` : ''}</li>`).join('')}
  </ul>
  <a href="https://www.taxclearance.space/file-your-own-taxes" style="display:inline-block;background:#0F4C45;color:#fff;font-weight:700;font-size:0.86rem;padding:0.55rem 1rem;border-radius:999px;text-decoration:none;">Build your free filing plan →</a>
</div>`;
}

function editorialBox(sources, publishedLabel = 'Tax Year 2026 (2027 Filing Season)') {
  const items = sources.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.label} ↗</a></li>`).join('');
  return `<div class="guide-sources-box" style="margin-top:1.75rem;padding:1.1rem 1.25rem;background:#FAF9F6;border:1px solid #E5E3DC;border-radius:10px;font-size:0.86rem;line-height:1.55;">
  <p style="margin:0 0 0.4rem;font-weight:700;color:#0E2225;">Editorial Attribution &amp; Official IRS Sources</p>
  <p style="margin:0 0 0.6rem;color:#4B5E61;">By <strong>Tax Clearance Editorial</strong> · Substantively updated &amp; reviewed: ${REVIEW_DATE} · Applies to <strong>${publishedLabel}</strong>. Educational content only — not legal, CPA, or personalized tax advice. Tax Clearance is independent and not affiliated with the IRS.</p>
  <ul style="margin:0;padding-left:1.15rem;">${items}</ul>
</div>`;
}

module.exports = { REVIEW_DATE, takeaways, flowDiagram, node, arrow, branch, nextSteps, editorialBox };
