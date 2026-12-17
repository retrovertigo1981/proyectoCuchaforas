import { describe, it, expect } from 'vitest';
import {
  NOT_FOUND_META,
  buildArtesanaMeta,
  buildArtesanasMeta,
  clampText,
  getMetaForPath,
  getStaticMeta,
} from '@/seo/meta';
import { renderHead, serializeJsonLd } from '@/seo/head';
import { SITE_URL, absoluteUrl } from '@/seo/site';

describe('SEO meta', () => {
  it('builds canonical URLs with a trailing slash on internal routes', () => {
    expect(absoluteUrl('/')).toBe(`${SITE_URL}/`);
    expect(absoluteUrl('/proyecto')).toBe(`${SITE_URL}/proyecto/`);
    expect(absoluteUrl('/creadoras/rosa-painequeo')).toBe(
      `${SITE_URL}/creadoras/rosa-painequeo/`
    );
  });

  it('truncates long descriptions on a word boundary', () => {
    const result = clampText('palabra '.repeat(50), 40);
    expect(result.length).toBeLessThanOrEqual(41);
    expect(result.endsWith('…')).toBe(true);
  });

  it('returns unique metadata for each static route', () => {
    const paths = ['/', '/proyecto', '/proceso', '/creadoras', '/equipo', '/contacto'];
    const titles = paths.map((path) => getStaticMeta(path)?.title);
    const canonicalPaths = paths.map((path) => getMetaForPath(path).path);

    expect(new Set(titles).size).toBe(paths.length);
    expect(new Set(canonicalPaths).size).toBe(paths.length);
    expect(getStaticMeta('/no-existe')).toBeNull();
  });

  it('builds artisan profile metadata with Person JSON-LD and canonical slug URL', () => {
    const meta = buildArtesanaMeta(
      {
        nombre: 'Rosa Painequeo',
        disciplina: 'Textil',
        region: 'Región de La Araucanía',
        comuna: 'Temuco',
        historia: 'Historia extensa de Rosa sobre su oficio textil y la crianza.',
        imagenPerfil: 'https://api.test/rosa.jpg',
        slug: 'rosa-painequeo',
        modified: '2026-12-03T21:00:00+00:00',
      },
      'rosa-painequeo'
    );

    expect(meta.title).toBe('Rosa Painequeo — Textil | Cucháforas');
    expect(meta.path).toBe('/creadoras/rosa-painequeo');
    expect(meta.image).toBe('https://api.test/rosa.jpg');
    expect(meta.type).toBe('profile');

    const head = renderHead(meta);
    expect(head).toContain(
      `<link rel="canonical" href="${SITE_URL}/creadoras/rosa-painequeo/" />`
    );
    expect(head).toContain('rel="canonical"');
    expect(head).toContain('<title>Rosa Painequeo — Textil | Cucháforas</title>');

    const jsonLd = JSON.parse(serializeJsonLd(meta));
    const types = jsonLd['@graph'].map(
      (node: { '@type': string }) => node['@type']
    );
    expect(types).toContain('Organization');
    expect(types).toContain('WebSite');
    expect(types).toContain('ProfilePage');
    expect(types).toContain('BreadcrumbList');

    const profile = jsonLd['@graph'].find(
      (node: { '@type': string }) => node['@type'] === 'ProfilePage'
    );
    expect(profile.mainEntity.name).toBe('Rosa Painequeo');
    expect(profile.mainEntity.jobTitle).toBe('Textil');
  });

  it('includes an ItemList on the artesanas collection page', () => {
    const meta = buildArtesanasMeta([
      { nombre: 'Rosa Painequeo', slug: 'rosa-painequeo' },
      { nombre: 'Ana Demo', slug: 'ana-demo' },
    ]);

    const jsonLd = JSON.parse(serializeJsonLd(meta));
    const collection = jsonLd['@graph'].find(
      (node: { '@type': string }) => node['@type'] === 'CollectionPage'
    );

    expect(collection.mainEntity.numberOfItems).toBe(2);
    expect(collection.mainEntity.itemListElement[0].url).toBe(
      `${SITE_URL}/creadoras/rosa-painequeo/`
    );
  });

  it('marks the 404 page as noindex and escapes head values', () => {
    const head = renderHead({
      ...NOT_FOUND_META,
      title: 'Título con "comillas" & <etiquetas>',
    });

    expect(head).toContain('name="robots" content="noindex, follow"');
    expect(head).toContain('&quot;comillas&quot; &amp; &lt;etiquetas&gt;');
  });
});
