import type { SeoMeta } from './meta';
import {
  DEFAULT_ROBOTS,
  SITE_NAME,
  absoluteImage,
  absoluteUrl,
} from './site';

const escapeText = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escapeAttr = (value: string): string =>
  escapeText(value).replace(/"/g, '&quot;');

export const serializeJsonLd = (meta: SeoMeta): string => {
  if (!meta.jsonLd?.length) {
    return '';
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': meta.jsonLd,
  }).replace(/</g, '\\u003c');
};

/**
 * Construye el bloque de metadatos para el `<head>` de una página.
 * Se usa en el prerender; el cliente actualiza los mismos tags con <Seo />.
 */
export const renderHead = (meta: SeoMeta): string => {
  const canonical = absoluteUrl(meta.path);
  const image = absoluteImage(meta.image);
  const imageAlt = meta.imageAlt ?? meta.title;
  const robots = meta.robots ?? DEFAULT_ROBOTS;
  const type = meta.type ?? 'website';

  const tags = [
    `<title>${escapeText(meta.title)}</title>`,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="robots" content="${escapeAttr(robots)}" />`,
    `<link rel="canonical" href="${escapeAttr(canonical)}" />`,
    `<meta property="og:type" content="${escapeAttr(type)}" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`,
    `<meta property="og:locale" content="es_CL" />`,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`,
    `<meta property="og:url" content="${escapeAttr(canonical)}" />`,
    `<meta property="og:image" content="${escapeAttr(image)}" />`,
    `<meta property="og:image:alt" content="${escapeAttr(imageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeAttr(imageAlt)}" />`,
  ];

  const jsonLd = serializeJsonLd(meta);
  if (jsonLd) {
    tags.push(
      `<script type="application/ld+json" id="seo-jsonld">${jsonLd}</script>`
    );
  }

  return tags.join('\n    ');
};
