// Google Analytics 4 (GA4) + Meta Pixel Integration
// Configure VITE_GA4_ID (e.g. G-XXXXXXXXXX) and VITE_META_PIXEL_ID in Render Environment Variables

const GA4_ID = import.meta.env.VITE_GA4_ID || '';
const META_PIXEL_ID = import.meta.env.VITE_META_PIXEL_ID || '';

let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (GA4_ID) {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, { anonymize_ip: true });
  }

  if (META_PIXEL_ID) {
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }
}

export function trackPageView(path) {
  if (GA4_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'page_view', { page_path: path });
  }
  if (META_PIXEL_ID && typeof window.fbq === 'function') {
    window.fbq('track', 'PageView');
  }
}

export function trackAddToCart(product, variant, qty = 1) {
  const value = (variant?.price || 0) * qty;
  if (GA4_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'add_to_cart', {
      currency: 'INR',
      value,
      items: [{ item_id: product.slug, item_name: product.name, item_variant: variant?.size, price: variant?.price, quantity: qty }],
    });
  }
  if (META_PIXEL_ID && typeof window.fbq === 'function') {
    window.fbq('track', 'AddToCart', { content_name: product.name, value, currency: 'INR' });
  }
}

export function trackOrderRequest(order) {
  if (GA4_ID && typeof window.gtag === 'function') {
    window.gtag('event', 'begin_checkout', {
      currency: 'INR',
      value: order.totalAmount,
      transaction_id: order.requestRef,
    });
  }
  if (META_PIXEL_ID && typeof window.fbq === 'function') {
    window.fbq('track', 'InitiateCheckout', { value: order.totalAmount, currency: 'INR' });
  }
}
