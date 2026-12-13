/**
 * Monetization / Entitlement configuration for Google Play Billing integration.
 *
 * When publishing to Google Play Store, connect `isProUnlocked` to your
 * RevenueCat / Google Play Billing entitlement (`waymark_pro_lifetime` or
 * `waymark_pro_annual`).
 *
 * Currently set to `true` by default in settings so every Premium feature
 * cloned from `been` can be tested out-of-the-box.
 */
export const FEATURE_GATES = {
  globe3D: { pro: true, sku: 'waymark_pro' },
  regionsDrilldown: { pro: true, sku: 'waymark_pro' },
  citiesLogbook: { pro: true, sku: 'waymark_pro' },
  airportsLogbook: { pro: true, sku: 'waymark_pro' },
  privateNotes: { pro: true, sku: 'waymark_pro' },
  wishlist: { pro: true, sku: 'waymark_pro' },
  multipleProfiles: { pro: true, sku: 'waymark_pro' },
  customPalettes: { pro: true, sku: 'waymark_pro' },
  timelineReplay: { pro: true, sku: 'waymark_pro' },
  shareCardsHd: { pro: true, sku: 'waymark_pro' },
  jsonBackup: { pro: false, sku: 'free' },
} as const;

export const APP_INFO = {
  name: 'Waymark',
  taglineEs: 'Tu Atlas Personal de Viajes',
  taglineEn: 'Your Personal Travel Atlas',
  packageId: 'app.waymark.travel',
  version: '1.0.0',
  unCountriesCount: 193,
};
