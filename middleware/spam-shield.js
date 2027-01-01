/**
 * middleware/spam-shield.js
 * Lightweight, privacy-safe anti-spam protection for public Contact & Comment forms.
 * Zero external API calls, zero CAPTCHAs, zero impact on real human taxpayers.
 */

function isSpamSubmission(body, { minElapsedMs = 1500, isComment = false } = {}) {
  if (!body || typeof body !== 'object') return { spam: true, reason: 'invalid_body' };

  // 1. Honeypot field (humans never see or fill it)
  if (body.website_url && String(body.website_url).trim().length > 0) {
    return { spam: true, reason: 'honeypot' };
  }

  // 2. Minimum form dwell time (blocks instant script POSTs)
  if (body.form_ts) {
    const ts = Number(body.form_ts);
    if (Number.isFinite(ts) && ts > 0) {
      const elapsed = Date.now() - ts;
      if (elapsed >= 0 && elapsed < minElapsedMs) {
        return { spam: true, reason: 'too_fast' };
      }
    }
  }

  const text = `${body.name || ''} ${body.message || body.content || ''}`;
  const urls = text.match(/https?:\/\/\S+/gi) || [];

  // 3. Excessive URLs (phishing / SEO link spam)
  if (urls.length >= (isComment ? 2 : 3)) {
    return { spam: true, reason: 'too_many_links' };
  }

  // 4. Obvious certificate/IT phishing lures seen in real Dec 2026 leads
  if (/\b(it security team|security certificate update|update your ssl|crypto recovery|forex|whatsapp me|telegram @|casino|viagra)\b/i.test(text) && urls.length >= 1) {
    return { spam: true, reason: 'phishing_pattern' };
  }

  // 5. High share of non-Latin Cyrillic/Georgian script in English-only U.S. tax contact form
  const nonTargetScript = text.match(/[\u0400-\u04FF\u10A0-\u10FF]/g) || [];
  if (nonTargetScript.length >= 8) {
    return { spam: true, reason: 'foreign_script_spam' };
  }

  // 6. Common comment-bot generic link drop
  if (isComment && urls.length >= 1 && text.length < 180) {
    return { spam: true, reason: 'comment_link_drop' };
  }

  return { spam: false, reason: '' };
}

module.exports = { isSpamSubmission };
