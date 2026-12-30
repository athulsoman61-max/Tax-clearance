/**
 * data/phase3-helpers.js
 * Shared accessible HTML builders for the 5 high-intent Tax Year 2026 / 2027 Filing Season guides.
 * Extends the existing Phase 2 design system (.tc-flow, .tc-takeaways, .tc-table-wrap, .tc-next-box)
 * with a Quick Answer box, clickable Contents (TOC), and responsive horizontal timeline/bar visuals.
 */

const { flowDiagram, node, arrow, branch, nextSteps } = require('./phase2-helpers');

const REVIEW_DATE_P3 = 'December 30, 2026';

function quickAnswer(headline, detail) {
  return `<div class="tc-quick-answer" role="note" aria-label="Quick answer">
  <div class="tc-qa-label">Quick Answer</div>
  <p class="tc-qa-head"><strong>${headline}</strong></p>
  <p class="tc-qa-detail">${detail}</p>
</div>`;
}

function toc(items) {
  return `<nav class="tc-toc" aria-label="Article contents">
  <div class="tc-toc-title">On This Page</div>
  <ol>${items.map(i => `<li><a href="#${i.id}">${i.label}</a></li>`).join('')}</ol>
</nav>`;
}

function takeawaysP3(items) {
  return `<div class="tc-takeaways">
  <div class="tc-takeaways-title">Key Takeaways · Tax Year 2026 (Filed in 2027)</div>
  <ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>
</div>`;
}

function timeline(title, stops) {
  return `<div class="tc-timeline" role="region" aria-label="${title}">
  <div class="tc-flow-title">${title}</div>
  <div class="tc-timeline-grid">
    ${stops.map(s => `<div class="tc-tl-stop ${s.tone ? 'tc-tl-' + s.tone : ''}">
      <span class="tc-tl-date">${s.date}</span>
      <strong>${s.label}</strong>
      <span>${s.detail}</span>
    </div>`).join('')}
  </div>
</div>`;
}

function editorialBoxP3(sources, scopeNote = 'Federal income tax rules only (Tax Year 2026 returns filed in 2027). State tax rules may differ.') {
  const items = sources.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.label} ↗</a></li>`).join('');
  return `<div class="guide-sources-box" style="margin-top:1.75rem;padding:1.1rem 1.25rem;background:#FAF9F6;border:1px solid #E5E3DC;border-radius:10px;font-size:0.86rem;line-height:1.55;">
  <p style="margin:0 0 0.4rem;font-weight:700;color:#0E2225;">Editorial Attribution &amp; Official IRS Sources</p>
  <p style="margin:0 0 0.6rem;color:#4B5E61;">By <strong>Tax Clearance Editorial</strong> · Published &amp; last reviewed: <strong>${REVIEW_DATE_P3}</strong> · ${scopeNote} Educational information only — not personalized tax, legal, or CPA advice. Tax Clearance is independent and not affiliated with or endorsed by the IRS.</p>
  <ul style="margin:0;padding-left:1.15rem;">${items}</ul>
</div>`;
}

module.exports = {
  REVIEW_DATE_P3,
  quickAnswer,
  toc,
  takeawaysP3,
  timeline,
  flowDiagram,
  node,
  arrow,
  branch,
  nextSteps,
  editorialBoxP3
};
