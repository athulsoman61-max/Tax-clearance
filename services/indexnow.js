/**
 * services/indexnow.js
 * Official IndexNow submission helper (https://www.indexnow.org/documentation).
 * - Uses canonical host www.taxclearance.space ONLY
 * - Strictly excludes private/admin/api/search/login routes
 * - Deduplicates URLs and enforces a per-URL cooldown so unchanged URLs aren't repeatedly pinged
 * - Safe retries with exponential backoff; respects HTTP 429 rate limits; never crashes callers
 */

const HOST = 'www.taxclearance.space';
const ORIGIN = `https://${HOST}`;
const DEFAULT_KEY = 'e4b91c7d82a64f0593c1e7b2d5a846f9';
const ENDPOINT = 'https://api.indexnow.org/IndexNow';
const COOLDOWN_MS = 60 * 60 * 1000; // 1 hour per URL
const DISALLOWED_RE = /^\/(admin|api|login|register|search|my-filing-plan|newsletter\/unsubscribe)(\/|$|\?)/i;

const recentPings = new Map(); // url -> timestamp

function getIndexNowConfig() {
  const key = (process.env.INDEXNOW_KEY || DEFAULT_KEY).trim();
  const explicitOff = ['0', 'false', 'no', 'off'].includes(String(process.env.INDEXNOW_ENABLED || '').trim().toLowerCase());
  const enabled = !explicitOff && process.env.NODE_ENV === 'production' && /^[a-z0-9-]{8,128}$/i.test(key);
  return {
    host: HOST,
    key,
    keyLocation: `${ORIGIN}/${key}.txt`,
    endpoint: ENDPOINT,
    enabled
  };
}

function normalizeAndFilterUrls(inputUrls, { force = false } = {}) {
  const now = Date.now();
  const seen = new Set();
  const out = [];
  for (const raw of (inputUrls || [])) {
    if (!raw) continue;
    let urlStr = String(raw).trim();
    if (urlStr.startsWith('/')) urlStr = ORIGIN + urlStr;
    let parsed;
    try { parsed = new URL(urlStr); } catch { continue; }
    if (parsed.protocol !== 'https:') continue;
    const normHost = parsed.hostname.toLowerCase();
    if (normHost !== HOST && normHost !== 'taxclearance.space') continue;
    if (DISALLOWED_RE.test(parsed.pathname)) continue;
    const canonical = `${ORIGIN}${parsed.pathname}${parsed.search ? '' : ''}`; // strip query params
    if (seen.has(canonical)) continue;
    const last = recentPings.get(canonical);
    if (!force && last && (now - last) < COOLDOWN_MS) continue;
    seen.add(canonical);
    out.push(canonical);
    if (out.length >= 10000) break;
  }
  return out;
}

async function submitIndexNow(urls, { force = false, dryRun = false } = {}) {
  const cfg = getIndexNowConfig();
  const urlList = normalizeAndFilterUrls(urls, { force });
  if (urlList.length === 0) {
    return { ok: true, skipped: true, reason: 'no_eligible_urls', submitted: 0 };
  }
  if (dryRun) {
    return { ok: true, dryRun: true, host: cfg.host, keyLocation: cfg.keyLocation, urlList, submitted: urlList.length };
  }
  if (!cfg.enabled) {
    return { ok: true, skipped: true, reason: 'disabled_non_production', submitted: 0, wouldSubmit: urlList };
  }

  const payload = JSON.stringify({
    host: cfg.host,
    key: cfg.key,
    keyLocation: cfg.keyLocation,
    urlList
  });

  const maxAttempts = 3;
  let lastError = '';
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(cfg.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: payload,
        signal: controller.signal
      });
      clearTimeout(timer);
      if (res.status === 200 || res.status === 202) {
        const ts = Date.now();
        urlList.forEach(u => recentPings.set(u, ts));
        return { ok: true, status: res.status, submitted: urlList.length, urlList, note: 'Accepted by IndexNow; acceptance is not proof of indexing or ranking.' };
      }
      if (res.status === 429) {
        // Respect rate limiting immediately without retrying in a tight loop
        return { ok: false, status: 429, error: 'rate_limited', submitted: 0 };
      }
      lastError = `HTTP ${res.status}`;
      if (res.status >= 400 && res.status < 500) {
        return { ok: false, status: res.status, error: lastError, submitted: 0 };
      }
    } catch (e) {
      clearTimeout(timer);
      lastError = e.message || 'network_error';
    }
    if (attempt < maxAttempts) {
      await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt - 1)));
    }
  }
  return { ok: false, error: lastError, submitted: 0 };
}

module.exports = { getIndexNowConfig, normalizeAndFilterUrls, submitIndexNow, DEFAULT_KEY, HOST, ENDPOINT };

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    const dryRun = args.includes('--dry-run');
    const force = args.includes('--force');
    const urls = args.filter(a => !a.startsWith('--'));
    const targets = urls.length ? urls : ['/tax-questions'];
    const res = await submitIndexNow(targets, { dryRun, force });
    console.log(JSON.stringify(res, null, 2));
  })().catch(e => { console.error(e); process.exit(1); });
}
