/* eslint-disable react-refresh/only-export-components */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { dehydrate } from '@tanstack/react-query';
import App from './App';
import { createQueryClient } from '@/lib/queryClient';
import { renderHead } from '@/seo/head';
import {
  NOT_FOUND_META,
  buildArtesanaMeta,
  buildArtesanasMeta,
  getStaticMeta,
  normalizePath,
  type SeoMeta,
} from '@/seo/meta';
import { SITE_URL } from '@/seo/site';
import {
  fetchArtesanasRawStrict,
  transformArtesanasFromApi,
  transformCompleteArtesanaFromApi,
} from '@/utils/artesanasApi';
import type { ArtesanaApi } from '@/types';

export { SITE_URL };

const STATIC_ROUTES = [
  '/',
  '/proyecto',
  '/proceso',
  '/creadoras',
  '/equipo',
  '/contacto',
];

const DETAIL_PATTERN = /^\/creadoras\/([^/]+)$/;

let rawListPromise: Promise<ArtesanaApi[]> | null = null;

const loadRawList = () => {
  if (!rawListPromise) {
    rawListPromise = fetchArtesanasRawStrict();
  }

  return rawListPromise;
};

export interface PrerenderRoute {
  path: string;
  lastmod?: string;
  id?: string;
  slug?: string;
  slugHistory?: string[];
}

/** Rutas generadas en cada build: páginas fijas + fichas vigentes en la API. */
export const getPrerenderRoutes = async (): Promise<PrerenderRoute[]> => {
  const raw = await loadRawList();

  return [
    ...STATIC_ROUTES.map((path) => ({ path })),
    ...raw.map((artesana) => {
      const slug = artesana.slug || artesana.id.toString();

      return {
        path: `/creadoras/${slug}`,
        lastmod: artesana.modified,
        id: artesana.id.toString(),
        slug,
        slugHistory: artesana.slug_history ?? [],
      };
    }),
  ];
};

export interface RenderResult {
  html: string;
  state: unknown;
  head: string;
  meta: SeoMeta;
}

export async function render(url: string): Promise<RenderResult> {
  const pathname = normalizePath(
    new URL(url, 'http://localhost').pathname
  );
  const queryClient = createQueryClient();
  const detailMatch = pathname.match(DETAIL_PATTERN);
  let meta: SeoMeta = NOT_FOUND_META;

  if (pathname === '/creadoras' || detailMatch) {
    const raw = await loadRawList();
    const list = transformArtesanasFromApi(raw);
    queryClient.setQueryData(['artesanas'], list);

    if (pathname === '/creadoras') {
      meta = buildArtesanasMeta(list);
    }

    if (detailMatch) {
      const identifier = decodeURIComponent(detailMatch[1]);
      const rawMatch = raw.find(
        (artesana) =>
          artesana.slug === identifier ||
          artesana.id.toString() === identifier
      );

      if (rawMatch) {
        const complete = transformCompleteArtesanaFromApi(rawMatch);
        queryClient.setQueryData(['artesana', identifier], complete);
        meta = buildArtesanaMeta(complete, identifier);
      }
    }
  } else {
    meta = getStaticMeta(pathname) ?? NOT_FOUND_META;
  }

  const html = renderToString(
    <StaticRouter location={pathname}>
      <App queryClient={queryClient} />
    </StaticRouter>
  );

  return {
    html,
    state: dehydrate(queryClient),
    head: renderHead(meta),
    meta,
  };
}
