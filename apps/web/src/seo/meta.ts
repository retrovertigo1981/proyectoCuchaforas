import {
  DEFAULT_OG_IMAGE_ALT,
  DEFAULT_ROBOTS,
  SITE_NAME,
  SITE_URL,
  SOCIAL_PROFILES,
  absoluteImage,
  absoluteUrl,
} from './site';

export type JsonLdNode = Record<string, unknown>;

export interface SeoMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'profile' | 'article';
  robots?: string;
  jsonLd?: JsonLdNode[];
}

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export const normalizePath = (path: string): string => {
  if (!path || path === '/') {
    return '/';
  }

  const withLeading = path.startsWith('/') ? path : `/${path}`;
  return withLeading.replace(/\/+$/, '');
};

export const clampText = (text: string, max = 158): string => {
  const clean = text.replace(/\s+/g, ' ').trim();

  if (clean.length <= max) {
    return clean;
  }

  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const base = lastSpace > 60 ? cut.slice(0, lastSpace) : cut;

  return `${base.trim()}…`;
};

const baseGraph = (): JsonLdNode[] => [
  {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: ['Proyecto Cucháforas', 'Cuchaforas'],
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/favicon.png`,
    image: `${SITE_URL}/og-image.jpg`,
    sameAs: SOCIAL_PROFILES,
  },
  {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: ['Proyecto Cucháforas', 'Cuchaforas'],
    url: `${SITE_URL}/`,
    inLanguage: 'es-CL',
    publisher: { '@id': ORG_ID },
  },
];

const withBreadcrumbs = (
  items: { name: string; path: string }[]
): JsonLdNode => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

interface StaticMetaConfig {
  path: string;
  title: string;
  description: string;
  type?: 'website' | 'profile' | 'article';
  pageType?: string;
  crumbs?: { name: string; path: string }[];
}

const buildStaticMeta = (config: StaticMetaConfig): SeoMeta => {
  const path = normalizePath(config.path);
  const url = absoluteUrl(path);
  const nodes: JsonLdNode[] = [...baseGraph()];

  if (config.pageType) {
    nodes.push({
      '@type': config.pageType,
      '@id': `${url}#webpage`,
      url,
      name: config.title,
      description: config.description,
      inLanguage: 'es-CL',
      isPartOf: { '@id': WEBSITE_ID },
    });
  }

  if (config.crumbs) {
    nodes.push(withBreadcrumbs(config.crumbs));
  }

  return {
    title: config.title,
    description: config.description,
    path,
    image: undefined,
    imageAlt: DEFAULT_OG_IMAGE_ALT,
    type: config.type ?? 'website',
    robots: DEFAULT_ROBOTS,
    jsonLd: nodes,
  };
};

const homeMeta = buildStaticMeta({
  path: '/',
  title: `${SITE_NAME} — Cartografía artística de mujeres que crean y crían en Chile`,
  description:
    'Cucháforas es una cartografía artística digital que reúne historias, obras y oficios de mujeres artesanas de Chile que crean y crían.',
  pageType: 'WebPage',
});

const proyectoMeta = buildStaticMeta({
  path: '/proyecto',
  title: `El Proyecto: arte, crianza y cuidado — ${SITE_NAME}`,
  description:
    'Conoce el proyecto Cucháforas: una investigación artística sobre la cuchara como símbolo, la crianza, el cuidado y las materialidades de la madera y la cerámica.',
  pageType: 'AboutPage',
  crumbs: [
    { name: 'Inicio', path: '/' },
    { name: 'El Proyecto', path: '/proyecto' },
  ],
});

const procesoMeta = buildStaticMeta({
  path: '/proceso',
  title: `El Proceso: seis momentos del taller — ${SITE_NAME}`,
  description:
    'La biografía de Camila Rojas Contardo y las seis etapas del taller: introducción, tallado, creación, lijado, Yakisugi y cerámica bruñida.',
  pageType: 'WebPage',
  crumbs: [
    { name: 'Inicio', path: '/' },
    { name: 'El Proceso', path: '/proceso' },
  ],
});

const equipoMeta = buildStaticMeta({
  path: '/equipo',
  title: `Equipo del proyecto — ${SITE_NAME}`,
  description:
    'Conoce al equipo interdisciplinario que hace posible Cucháforas, proyecto financiado por Fondart 2025.',
  pageType: 'WebPage',
  crumbs: [
    { name: 'Inicio', path: '/' },
    { name: 'Equipo', path: '/equipo' },
  ],
});

const contactoMeta = buildStaticMeta({
  path: '/contacto',
  title: `Contacto — ${SITE_NAME}`,
  description:
    'Escríbenos para colaborar con Cucháforas o recomendar artesanas que deberían formar parte de la cartografía.',
  pageType: 'ContactPage',
  crumbs: [
    { name: 'Inicio', path: '/' },
    { name: 'Contacto', path: '/contacto' },
  ],
});

export interface SeoArtesanaListItem {
  nombre: string;
  slug?: string;
  id?: string;
  disciplina?: string;
  region?: string | null;
}

export const buildArtesanasMeta = (
  artesanas: SeoArtesanaListItem[] = []
): SeoMeta => {
  const config = {
    path: '/creadoras',
    title: `Artesanas y creadoras de Chile — ${SITE_NAME}`,
    description:
      'Explora la cartografía artística de Cucháforas: artesanas y creadoras de Chile, sus oficios, territorios e historias de crianza y cuidado.',
    pageType: 'CollectionPage',
    crumbs: [
      { name: 'Inicio', path: '/' },
      { name: 'Creadoras', path: '/creadoras' },
    ],
  };
  const meta = buildStaticMeta(config);
  const path = normalizePath(config.path);
  const url = absoluteUrl(path);
  const itemListElement = artesanas
    .filter((artesana) => artesana.slug || artesana.id)
    .map((artesana, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: artesana.nombre,
      url: absoluteUrl(
        `/creadoras/${artesana.slug || artesana.id || ''}`
      ),
    }));

  const nodes = (meta.jsonLd ?? []).map((node) =>
    node['@id'] === `${url}#webpage`
      ? {
          ...node,
          '@type': 'CollectionPage',
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: itemListElement.length,
            itemListElement,
          },
        }
      : node
  );

  return { ...meta, jsonLd: nodes };
};

export interface SeoArtesanaInput {
  nombre: string;
  disciplina?: string;
  region?: string;
  comuna?: string;
  historia?: string;
  motivacion?: string;
  imagenPerfil?: string;
  imagenesTrabajo?: string[];
  slug?: string;
  modified?: string;
}

export const buildArtesanaMeta = (
  data: SeoArtesanaInput,
  identifier?: string
): SeoMeta => {
  const slug = data.slug || identifier || '';
  const path = `/creadoras/${slug}`;
  const url = absoluteUrl(path);
  const disciplina = data.disciplina || 'Artesana';
  const title = `${data.nombre} — ${disciplina} | ${SITE_NAME}`;
  const description = clampText(
    data.historia ||
      data.motivacion ||
      `${data.nombre}, ${disciplina} de ${data.comuna || data.region || 'Chile'}, forma parte de la cartografía Cucháforas.`
  );
  const image = absoluteImage(
    data.imagenPerfil || data.imagenesTrabajo?.[0] || undefined
  );
  const imageAlt = `${data.nombre} — ${disciplina}`;
  const homeLocationName = [data.comuna, data.region]
    .filter(Boolean)
    .join(', ');

  const person: JsonLdNode = {
    '@type': 'Person',
    '@id': `${url}#person`,
    name: data.nombre,
    url,
    image,
    description: data.historia || data.motivacion || undefined,
    jobTitle: data.disciplina || undefined,
    knowsAbout: data.disciplina || undefined,
    homeLocation: homeLocationName
      ? { '@type': 'Place', name: homeLocationName }
      : undefined,
  };

  const profilePage: JsonLdNode = {
    '@type': 'ProfilePage',
    '@id': `${url}#profile`,
    url,
    name: title,
    description,
    inLanguage: 'es-CL',
    isPartOf: { '@id': WEBSITE_ID },
    ...(data.modified ? { dateModified: data.modified } : {}),
    mainEntity: person,
  };

  return {
    title,
    description,
    path,
    image,
    imageAlt,
    type: 'profile',
    robots: DEFAULT_ROBOTS,
    jsonLd: [
      ...baseGraph(),
      profilePage,
      withBreadcrumbs([
        { name: 'Inicio', path: '/' },
        { name: 'Creadoras', path: '/creadoras' },
        { name: data.nombre, path },
      ]),
    ],
  };
};

export const NOT_FOUND_META: SeoMeta = {
  title: `Página no encontrada — ${SITE_NAME}`,
  description: 'La página que buscas no existe o fue movida.',
  path: '/404',
  imageAlt: DEFAULT_OG_IMAGE_ALT,
  type: 'website',
  robots: 'noindex, follow',
  jsonLd: baseGraph(),
};

export const getStaticMeta = (path: string): SeoMeta | null => {
  const normalized = normalizePath(path);
  const map: Record<string, SeoMeta> = {
    '/': homeMeta,
    '/proyecto': proyectoMeta,
    '/proceso': procesoMeta,
    '/creadoras': buildArtesanasMeta(),
    '/equipo': equipoMeta,
    '/contacto': contactoMeta,
  };

  return map[normalized] ?? null;
};

export const getMetaForPath = (
  path: string,
  context?: { artesanas?: SeoArtesanaListItem[] }
): SeoMeta => {
  const normalized = normalizePath(path);

  if (normalized === '/creadoras') {
    return buildArtesanasMeta(context?.artesanas);
  }

  return getStaticMeta(normalized) ?? NOT_FOUND_META;
};
