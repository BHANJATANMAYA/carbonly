/**
 * Google Analytics 4 tracking service (via gtag.js dynamic loading).
 * Safe wrapper that degrades to console logging if the measurement ID is missing.
 */

declare global {
  interface Window {
    dataLayer: any[];
    gtag?: (...args: any[]) => void;
  }
}

/**
 * Dynamically loads the gtag.js script and initializes GA4.
 */
export function initGA(): void {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId) {
    console.log('[GA4] Measurement ID not found. Running in mock/development mode.');
    return;
  }

  // Prevent multiple injections
  if (window.gtag) {
    return;
  }

  try {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };

    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      page_path: window.location.pathname,
      send_page_view: false, // Page views tracked manually in router/effect
    });
  } catch (error) {
    console.error('Failed to initialize Google Analytics:', error);
  }
}

/**
 * Tracks page view events
 */
export function logPageView(pagePath: string): void {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  console.log(`[GA4 PageView]: ${pagePath}`);
  
  if (window.gtag && measurementId) {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      send_to: measurementId,
    });
  }
}

/**
 * Tracks custom events (e.g. calculator_complete, goal_created, AI query)
 */
export function logCustomEvent(name: string, params: Record<string, any> = {}): void {
  console.log(`[GA4 Event] ${name}:`, params);
  
  if (window.gtag) {
    window.gtag('event', name, params);
  }
}
