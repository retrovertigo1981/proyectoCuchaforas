import { useEffect } from 'react';
import type { SeoMeta } from '@/seo/meta';
import { serializeJsonLd } from '@/seo/head';
import {
  DEFAULT_ROBOTS,
  SITE_NAME,
  absoluteImage,
  absoluteUrl,
} from '@/seo/site';

const ensureMeta = (
  attribute: 'name' | 'property',
  key: string,
  content: string
) => {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
};

const ensureCanonical = (href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }

  element.setAttribute('href', href);
};

/**
 * Actualiza el `<head>` del documento según la ruta actual.
 * En el prerender los mismos tags se generan con `renderHead()`.
 */
export const Seo = ({ meta }: { meta: SeoMeta }) => {
  const serialized = JSON.stringify(meta);

  useEffect(() => {
    const current = JSON.parse(serialized) as SeoMeta;
    const canonical = absoluteUrl(current.path);
    const image = absoluteImage(current.image);
    const imageAlt = current.imageAlt ?? current.title;

    document.title = current.title;
    ensureMeta('name', 'description', current.description);
    ensureMeta('name', 'robots', current.robots ?? DEFAULT_ROBOTS);
    ensureCanonical(canonical);

    ensureMeta('property', 'og:type', current.type ?? 'website');
    ensureMeta('property', 'og:site_name', SITE_NAME);
    ensureMeta('property', 'og:locale', 'es_CL');
    ensureMeta('property', 'og:title', current.title);
    ensureMeta('property', 'og:description', current.description);
    ensureMeta('property', 'og:url', canonical);
    ensureMeta('property', 'og:image', image);
    ensureMeta('property', 'og:image:alt', imageAlt);

    ensureMeta('name', 'twitter:card', 'summary_large_image');
    ensureMeta('name', 'twitter:title', current.title);
    ensureMeta('name', 'twitter:description', current.description);
    ensureMeta('name', 'twitter:image', image);
    ensureMeta('name', 'twitter:image:alt', imageAlt);

    const jsonLd = serializeJsonLd(current);
    const existing = document.getElementById('seo-jsonld');

    if (jsonLd) {
      const script =
        (existing as HTMLScriptElement | null) ??
        document.createElement('script');
      script.id = 'seo-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = jsonLd;

      if (!existing) {
        document.head.appendChild(script);
      }
    } else if (existing) {
      existing.remove();
    }
  }, [serialized]);

  return null;
};
