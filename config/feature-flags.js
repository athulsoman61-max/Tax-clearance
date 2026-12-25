/**
 * config/feature-flags.js
 * Central disabled-by-default flags for monetization, analytics, and IRS automation.
 * Set corresponding environment variables in production only after provider approval.
 */

function boolFlag(val, fallback = false) {
  if (val === undefined || val === null || val === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(val).trim().toLowerCase());
}

function getFeatureFlags(settings = {}) {
  const adsEnabled = boolFlag(process.env.ENABLE_ADS, false) && !!process.env.ADSENSE_PUBLISHER_ID;
  const affiliatesEnabled = boolFlag(process.env.ENABLE_AFFILIATES, false);
  const proEnabled = boolFlag(process.env.ENABLE_PRO_SUBSCRIPTION, false);
  const proPriceMonthly = Number(process.env.PRO_PRICE_MONTHLY || 10);

  return {
    ads: {
      enabled: adsEnabled,
      publisherId: process.env.ADSENSE_PUBLISHER_ID || ''
    },
    affiliates: {
      enabled: affiliatesEnabled
    },
    pro: {
      enabled: proEnabled,
      priceMonthly: Number.isFinite(proPriceMonthly) && proPriceMonthly > 0 ? proPriceMonthly : 10,
      billingMode: process.env.BILLING_MODE || 'sandbox'
    },
    irsSync: {
      enabled: boolFlag(process.env.IRS_SYNC_ENABLED, false),
      // Auto-publish validated official IRS updates when all verification checks pass.
      // Ambiguous or failed items are NEVER published and are logged as validation_failed.
      autoPublish: boolFlag(process.env.IRS_AUTO_PUBLISH, true),
      intervalHours: Math.max(1, Math.min(24, Number(process.env.IRS_SYNC_INTERVAL_HOURS || 6)))
    },
    analytics: {
      gaId: process.env.GA_MEASUREMENT_ID || settings.google_analytics_id || '',
      gscVerification: process.env.GSC_VERIFICATION || '0MT_rBdOISOCy88ZH0N9PsBhiZn0-9jsD2xgKVsy9PM',
      plausibleDomain: process.env.PLAUSIBLE_DOMAIN || ''
    },
    brand: {
      contactEmail: process.env.BRAND_CONTACT_EMAIL || 'hello@taxclearance.space',
      siteName: settings.site_name || 'Tax Clearance'
    }
  };
}

module.exports = { getFeatureFlags, boolFlag };
