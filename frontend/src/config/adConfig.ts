/// <reference types="vite/client" />

export type AdProvider = 'none' | 'adsterra' | 'monetag' | 'adsense' | 'custom';

export interface AdPlacementConfig {
  /** Adsterra 32-char zone key for iframe banner (e.g. from Adsterra -> Add Unit -> Banner 728x90 / 320x50) */
  adsterraBannerKey?: string;
  /** Adsterra desktop banner key (728x90) and mobile key (320x50) */
  adsterraMobileKey?: string;
  /** Adsterra invoke host (default: www.highperformanceformat.com) */
  adsterraHost?: string;
  /** Google AdSense slot ID */
  adsenseSlotId?: string;
  /** Custom 3rd-party HTML/script snippet (Monetag, HilltopAds, Adsterra Native, etc.) */
  customHtml?: string;
}

/**
 * Central 3rd-Party Ad Monetization Configuration.
 * You can configure these either via Netlify Environment Variables (VITE_AD_*)
 * or by pasting your own publisher keys directly below.
 */
export const AD_CONFIG = {
  enabled:
    (import.meta.env.VITE_ADS_ENABLED ?? 'true') !== 'false',
  provider: (import.meta.env.VITE_AD_PROVIDER || 'none') as AdProvider,

  // Google AdSense (e.g. ca-pub-1234567890123456)
  adsenseClient: import.meta.env.VITE_ADSENSE_CLIENT || '',

  // Adsterra default host (check your Adsterra dashboard snippet if different)
  adsterraHost:
    import.meta.env.VITE_ADSTERRA_HOST || 'www.highperformanceformat.com',

  placements: {
    'landing-mid': {
      adsterraBannerKey: import.meta.env.VITE_ADSTERRA_LANDING_MID_KEY || '',
      adsterraMobileKey: import.meta.env.VITE_ADSTERRA_MOBILE_KEY || '',
      adsenseSlotId: import.meta.env.VITE_ADSENSE_LANDING_MID_SLOT || '',
      customHtml: import.meta.env.VITE_CUSTOM_AD_LANDING_MID || ''
    },
    'landing-footer': {
      adsterraBannerKey: import.meta.env.VITE_ADSTERRA_LANDING_FOOTER_KEY || '',
      adsterraMobileKey: import.meta.env.VITE_ADSTERRA_MOBILE_KEY || '',
      adsenseSlotId: import.meta.env.VITE_ADSENSE_LANDING_FOOTER_SLOT || '',
      customHtml: import.meta.env.VITE_CUSTOM_AD_LANDING_FOOTER || ''
    },
    'portal-footer': {
      adsterraBannerKey: import.meta.env.VITE_ADSTERRA_PORTAL_KEY || '',
      adsterraMobileKey: import.meta.env.VITE_ADSTERRA_MOBILE_KEY || '',
      adsenseSlotId: import.meta.env.VITE_ADSENSE_PORTAL_SLOT || '',
      customHtml: import.meta.env.VITE_CUSTOM_AD_PORTAL || ''
    }
  } satisfies Record<'landing-mid' | 'landing-footer' | 'portal-footer', AdPlacementConfig>
};

export type AdPlacementKey = keyof typeof AD_CONFIG.placements;
