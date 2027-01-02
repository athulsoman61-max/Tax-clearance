// ═══════════════════════════════════════════════════════════════════
// Tax Clearance — Universal Client JavaScript (v4)
// ═══════════════════════════════════════════════════════════════════
(function () {
  'use strict';

  // ─── Dynamic Federal Tax Deadlines ────────────────────────────────
  function buildDeadlines() {
    const now = new Date();
    const y = now.getFullYear();
    const list = [];
    for (const yr of [y, y + 1]) {
      list.push(
        { date: new Date(yr, 0, 15), title: `Q4 ${yr - 1} Estimated Tax Payment Due`, desc: `Final quarterly estimated federal tax payment for ${yr - 1} income (Form 1040-ES).`, who: 'Freelancers · 1099 · Self-Employed' },
        { date: new Date(yr, 1, 2), title: `W-2 & 1099-NEC Furnishing Deadline`, desc: `Employers and clients must send out W-2 and 1099-NEC forms for ${yr - 1}.`, who: 'Employees · Contractors · Businesses' },
        { date: new Date(yr, 2, 16), title: `S-Corp & Partnership Returns Due`, desc: `Forms 1120-S and 1065 (or Form 7004 extension) for calendar-year entities.`, who: 'S-Corps · Partnerships · Multi-Member LLCs' },
        { date: new Date(yr, 3, 15), title: `Federal Tax Day (${yr - 1} Form 1040)`, desc: `Individual federal income tax return filing & payment deadline, IRA/HSA contributions, and Q1 ${yr} estimated taxes.`, who: 'All U.S. Taxpayers' },
        { date: new Date(yr, 5, 15), title: `Q2 ${yr} Estimated Tax & Expat Deadline`, desc: `Second quarterly estimated payment due; automatic filing deadline for U.S. citizens living abroad.`, who: 'Self-Employed · U.S. Expats' },
        { date: new Date(yr, 8, 15), title: `Q3 ${yr} Estimated Tax & Extended Pass-Throughs`, desc: `Third quarterly estimated payment and extended S-Corp / Partnership returns.`, who: 'Self-Employed · S-Corps · Partnerships' },
        { date: new Date(yr, 9, 15), title: `Extended Form 1040 Filing Deadline`, desc: `Final deadline for individual returns filed on a 6-month automatic extension.`, who: 'Extension Filers' }
      );
    }
    list.sort((a, b) => a.date - b.date);
    return list;
  }

  const deadlineList = buildDeadlines();
  const todayMidnight = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  const nextDeadline = deadlineList.find(d => d.date >= todayMidnight) || deadlineList[0];
  window.TaxDeadlines = { list: deadlineList, next: nextDeadline };

  function renderDeadlineWidgets() {
    if (!nextDeadline) return;
    const days = Math.max(0, Math.ceil((nextDeadline.date - todayMidnight) / 86400000));
    const dateStr = nextDeadline.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const shortDate = nextDeadline.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const shortTitle = nextDeadline.title.length > 26 ? nextDeadline.title.replace(/Estimated Tax Payment Due/i, 'Est. Tax').replace(/Individual Tax Return/i, 'Tax Day') : nextDeadline.title;
    const tickerEl = document.getElementById('topTickerText');
    if (tickerEl) {
      tickerEl.innerHTML = `<strong>${escapeHtml(nextDeadline.title)}</strong> — ${dateStr} (${days === 0 ? 'Today!' : days + ' day' + (days === 1 ? '' : 's') + ' away'})`;
    }
    const tickerMob = document.getElementById('topTickerMobile');
    if (tickerMob) {
      tickerMob.innerHTML = `<strong>${escapeHtml(shortTitle)}</strong> · ${shortDate} (${days === 0 ? 'Today' : days + 'd'})`;
    }
    const sbDays = document.getElementById('sbDlDays');
    const sbTitle = document.getElementById('sbDlTitle');
    const sbDate = document.getElementById('sbDlDate');
    if (sbDays) sbDays.textContent = days;
    if (sbTitle) sbTitle.textContent = nextDeadline.title;
    if (sbDate) sbDate.textContent = `${dateStr} · ${nextDeadline.who}`;
  }
  renderDeadlineWidgets();

  // Shorten hero search placeholder cleanly on narrow viewports
  const heroSearch = document.getElementById('heroSearchInput');
  if (heroSearch && window.innerWidth <= 560) {
    heroSearch.placeholder = 'Search brackets, CP2000…';
  }

  // ─── Navbar Scroll Effect ─────────────────────────────────────────
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 16);
    }, { passive: true });
  }

  // ─── Mobile Menu Drawer ───────────────────────────────────────────
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = mobileMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    document.addEventListener('click', (e) => {
      if (mobileMenu.classList.contains('open') && !mobileMenu.contains(e.target) && !navToggle.contains(e.target)) {
        mobileMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  // ─── Search Overlay (Cmd+K) ───────────────────────────────────────
  const searchOverlay = document.getElementById('searchOverlay');
  const searchInput = document.getElementById('searchInput');
  const searchResultsLive = document.getElementById('searchResultsLive');

  function openSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => searchInput && searchInput.focus(), 60);
  }
  function closeSearch() {
    if (!searchOverlay) return;
    searchOverlay.classList.remove('open');
    document.body.style.overflow = '';
    if (searchResultsLive) searchResultsLive.style.display = 'none';
  }
  window.openTaxSearch = openSearch;

  document.getElementById('searchBtn')?.addEventListener('click', openSearch);
  document.getElementById('searchClose')?.addEventListener('click', closeSearch);
  searchOverlay?.addEventListener('click', (e) => { if (e.target === searchOverlay) closeSearch(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSearch();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    }
  });

  let searchTimer;
  searchInput?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const q = searchInput.value.trim();
    if (q.length < 2) {
      if (searchResultsLive) searchResultsLive.style.display = 'none';
      return;
    }
    searchTimer = setTimeout(async () => {
      try {
        const res = await fetch('/api/search?q=' + encodeURIComponent(q));
        const results = await res.json();
        if (!searchResultsLive) return;
        if (!results.length) {
          searchResultsLive.innerHTML = `<div style="padding:1.25rem;text-align:center;color:var(--ink-muted);font-size:0.88rem;">No direct matches for "<strong>${escapeHtml(q)}</strong>". Try <a href="/tools#notices" style="color:var(--brand);font-weight:700;">IRS Notice Decoder</a>.</div>`;
          searchResultsLive.style.display = 'block';
          return;
        }
        searchResultsLive.innerHTML = results.map(r => {
          const imgPath = r.featured_image ? ((r.featured_image.startsWith('/') || r.featured_image.startsWith('http')) ? r.featured_image : '/images/' + r.featured_image) : '';
          return `
            <a href="/article/${r.slug}" class="search-result-item">
              ${imgPath
                ? `<img src="${imgPath}" alt="${escapeHtml(r.title)}" class="search-result-img" loading="lazy" data-fallback-icon="📋">`
                : `<div class="search-result-img" style="display:flex;align-items:center;justify-content:center;font-size:1.2rem;">📋</div>`
              }
              <div>
                <div class="search-result-title">${escapeHtml(r.title)}</div>
                <div class="search-result-cat">${escapeHtml(r.category_name || 'Tax Guide')}</div>
              </div>
            </a>`;
        }).join('') + `<a href="/search?q=${encodeURIComponent(q)}" class="search-result-item" style="justify-content:center;color:var(--brand);font-weight:700;font-size:0.86rem;">See all results for "${escapeHtml(q)}" →</a>`;
        bindImageFallbacks(searchResultsLive);
        searchResultsLive.style.display = 'block';
      } catch (err) {
        console.error('Search error:', err);
      }
    }, 240);
  });

  // ─── Graceful Image Fallback (Zero Broken Icons) ──────────────────
  function bindImageFallbacks(root) {
    (root || document).querySelectorAll('img[data-fallback-icon]').forEach(img => {
      if (img.dataset.fbBound) return;
      img.dataset.fbBound = '1';
      function applyFallback() {
        const icon = img.dataset.fallbackIcon || '⚖️';
        const div = document.createElement('div');
        div.className = 'img-fallback-mode';
        div.style.width = '100%';
        div.style.height = '100%';
        div.style.minHeight = img.classList.contains('search-result-img') ? '42px' : '120px';
        div.style.fontSize = img.classList.contains('search-result-img') ? '1.1rem' : '2.2rem';
        div.innerHTML = `<span>${icon}</span>`;
        img.replaceWith(div);
      }
      img.addEventListener('error', applyFallback, { once: true });
      if (img.complete && img.naturalWidth === 0) applyFallback();
    });
  }
  bindImageFallbacks(document);

  // ─── Curiosity Flip Cards (Myth vs. Fact) ─────────────────────────
  document.querySelectorAll('.myth-card').forEach(card => {
    const toggle = () => card.classList.toggle('flipped');
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
  });

  // ─── Article Reading Progress Bar & Auto-TOC ──────────────────────
  const progressBar = document.getElementById('readingProgress');
  const articleContent = document.getElementById('articleContent');
  if (progressBar && articleContent) {
    window.addEventListener('scroll', () => {
      const rect = articleContent.getBoundingClientRect();
      const total = articleContent.offsetHeight - window.innerHeight * 0.5;
      const done = Math.min(Math.max(0, -rect.top + window.innerHeight * 0.25), Math.max(1, total));
      progressBar.style.width = Math.min(100, (done / Math.max(1, total)) * 100) + '%';
    }, { passive: true });
  }

  const tocList = document.getElementById('tocList');
  const tocWidget = document.getElementById('tocWidget');
  if (tocList && articleContent) {
    const headings = [...articleContent.querySelectorAll('h2, h3')];
    if (headings.length >= 2) {
      tocWidget.style.display = 'block';
      tocList.innerHTML = headings.map((h, i) => {
        if (!h.id) h.id = 'sec-' + i + '-' + (h.textContent || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32);
        return `<a href="#${h.id}" class="${h.tagName === 'H3' ? 'toc-h3' : ''}">${escapeHtml(h.textContent)}</a>`;
      }).join('');
    }
  }

  document.getElementById('copyArticleLink')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      window.showToast('Link copied to clipboard!', 'success');
    } catch {
      window.showToast('Copy the URL from your address bar.', 'info');
    }
  });

  // ─── Scroll Reveal ────────────────────────────────────────────────
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ─── Toast System ─────────────────────────────────────────────────
  window.showToast = function (msg, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(12px)';
      toast.style.transition = '0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3200);
  };

  // ─── Newsletter Signup ────────────────────────────────────────────
  async function submitNewsletter(form) {
    const fd = new FormData(form);
    try {
      const res = await fetch('/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fd).toString()
      });
      const data = await res.json();
      window.showToast(data.message || 'Subscribed!', data.success ? 'success' : 'error');
      if (data.success) {
        if (typeof window.gtag === 'function') {
          const src = form.getAttribute('data-lm-source') || 'web_form';
          window.gtag('event', 'lead_magnet_signup', { source: src });
        }
        form.reset();
      }
    } catch {
      window.showToast('Something went wrong. Please try again.', 'error');
    }
  }
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', (e) => { e.preventDefault(); submitNewsletter(form); });
  });

  // ─── Infinite Scroll (Homepage Feed) ──────────────────────────────
  let currentPage = 1;
  let isLoading = false;
  let feedHasMore = !!document.getElementById('loadMoreBtn');

  async function loadMoreArticles() {
    if (isLoading || !feedHasMore) return;
    isLoading = true;
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const spinner = document.getElementById('feedSpinner');
    if (loadMoreBtn) loadMoreBtn.style.display = 'none';
    if (spinner) spinner.style.display = 'block';

    try {
      currentPage++;
      const res = await fetch(`/api/articles?page=${currentPage}&per_page=10`);
      const data = await res.json();
      const feed = document.getElementById('articleFeed');
      if (feed && data.articles && data.articles.length > 0) {
        data.articles.forEach(a => {
          const card = buildArticleCard(a);
          feed.appendChild(card);
          bindImageFallbacks(card);
          revealObserver.observe(card);
        });
      }
      feedHasMore = data.hasMore;
      const container = document.getElementById('loadMoreContainer');
      if (!feedHasMore && container) {
        container.innerHTML = '<p style="color:var(--ink-muted);font-size:0.88rem;padding:1rem 0;">You\'ve browsed every guide! Try our <a href="/tools" style="color:var(--brand);font-weight:700;">Free 2026 Tax Tools</a>.</p>';
      } else {
        if (spinner) spinner.style.display = 'none';
        if (loadMoreBtn) loadMoreBtn.style.display = 'inline-flex';
      }
    } catch (err) {
      if (spinner) spinner.style.display = 'none';
      if (loadMoreBtn) loadMoreBtn.style.display = 'inline-flex';
      console.error('Load more error:', err);
    }
    isLoading = false;
  }

  document.getElementById('loadMoreBtn')?.addEventListener('click', loadMoreArticles);

  function buildArticleCard(a) {
    const article = document.createElement('article');
    article.className = 'article-card reveal';
    const dateStr = new Date(a.publish_date || a.created_at)
      .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const imgPath = a.featured_image ? ((a.featured_image.startsWith('/') || a.featured_image.startsWith('http')) ? a.featured_image : '/images/' + a.featured_image) : '';
    const color = a.category_color || '#0F4C45';
    article.innerHTML = `
      <a href="/article/${a.slug}" class="article-card-img-link">
        <div class="article-card-img">
          ${imgPath
            ? `<img src="${imgPath}" alt="${escapeHtml(a.title)}" loading="lazy" data-fallback-icon="${escapeHtml(a.category_icon || '📋')}">`
            : `<div class="article-card-placeholder">${escapeHtml(a.category_icon || '📋')}</div>`
          }
        </div>
      </a>
      <div class="article-card-body">
        <div class="article-card-meta">
          <a href="/category/${a.category_slug || 'irs-updates'}" class="article-card-cat" style="background:${color}18;color:${color};">
            ${escapeHtml(a.category_icon || '📌')} ${escapeHtml(a.category_name || 'Tax')}
          </a>
          <span>${dateStr}</span>
          <span>· ${a.reading_time || 5} min read</span>
        </div>
        <h2 class="article-card-title"><a href="/article/${a.slug}">${escapeHtml(a.title)}</a></h2>
        <p class="article-card-excerpt">${escapeHtml(a.excerpt || '')}</p>
        <div class="article-card-footer">
          <span>👁 ${(a.views || 0).toLocaleString()} views</span>
          <a href="/article/${a.slug}" class="read-more-btn">Read Guide →</a>
        </div>
      </div>
    `;
    return article;
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Privacy-safe GA4 engagement click events (zero PII, zero tax inputs, generic labels only)
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-tc-track]');
    if (!el || typeof window.gtag !== 'function') return;
    const action = el.getAttribute('data-tc-track');
    const placement = el.getAttribute('data-tc-placement') || 'unknown';
    const slug = el.getAttribute('data-tc-slug') || '';
    if (action === 'tax_questions_card' || action === 'tax_questions_hub') {
      window.gtag('event', 'tax_questions_click', { placement, guide_slug: slug || 'hub' });
    } else if (action === 'filing_plan_cta') {
      window.gtag('event', 'filing_plan_cta_click', { placement });
    }
  }, { passive: true });
})();
