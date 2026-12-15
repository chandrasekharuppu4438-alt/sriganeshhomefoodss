import { useEffect } from 'react';

const SITE_URL = 'https://sriganeshhomefoods.in';
const DEFAULT_TITLE =
  'Sri Ganesh Home Foods | Buy Authentic Homemade Andhra Pickles, Snacks & Podis Online';
const DEFAULT_DESC =
  'Order authentic homemade Andhra veg & non-veg pickles (Mango Avakaya, Gongura, Boneless Chicken, Mutton, Prawns), traditional snacks & Guntur spice podis crafted fresh in Koppuravuru, Andhra Pradesh.';
const DEFAULT_IMAGE = `${SITE_URL}/images/hero.jpg`;

function setMetaTag(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', url);
}

export function useSEO({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESC,
  keywords,
  path = '/',
  image = DEFAULT_IMAGE,
  noIndex = false,
  jsonLd = null,
} = {}) {
  useEffect(() => {
    const fullUrl = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    const fullImg = image.startsWith('http') ? image : `${SITE_URL}${image}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    if (keywords) setMetaTag('name', 'keywords', keywords);
    setMetaTag(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'
    );
    setCanonical(fullUrl);

    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', fullUrl);
    setMetaTag('property', 'og:image', fullImg);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', fullImg);

    const scriptId = 'sghf-dynamic-jsonld';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const dyn = document.getElementById(scriptId);
      if (dyn) dyn.remove();
    };
  }, [title, description, keywords, path, image, noIndex, JSON.stringify(jsonLd)]);
}
