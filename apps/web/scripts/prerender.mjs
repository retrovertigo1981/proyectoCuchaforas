import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const templatePath = path.join(distDir, 'index.html');
const serverEntryPath = path.join(root, 'dist-ssr', 'entry-server.js');

const escapeXml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const buildDocument = (template, result) => {
  const missing = [];

  if (!template.includes('<!--app:html-->')) missing.push('<!--app:html-->');
  if (!template.includes('<!--app:state-->')) missing.push('<!--app:state-->');
  if (!/<!--seo:start-->[\s\S]*?<!--seo:end-->/.test(template)) {
    missing.push('<!--seo:start--> ... <!--seo:end-->');
  }

  if (missing.length > 0) {
    throw new Error(
      `No se encontraron los marcadores de prerender en dist/index.html: ${missing.join(', ')}`
    );
  }

  const stateJson = JSON.stringify(result.state ?? {});
  const safeState = stateJson.replace(/</g, '\\u003c');
  const prerenderedPath = JSON.stringify(result.meta?.path ?? '/');

  return template
    .replace(
      /<!--seo:start-->[\s\S]*?<!--seo:end-->/,
      () => `<!--seo:start-->\n    ${result.head}\n    <!--seo:end-->`
    )
    .replace('<!--app:html-->', () => result.html)
    .replace(
      '<!--app:state-->',
      () =>
        `<script>window.__PRERENDER_PATH__=${prerenderedPath};window.__QUERY_STATE__=${safeState}</script>`
    );
};

const buildSitemap = (routes, siteUrl) => {
  const baseUrl = siteUrl.replace(/\/+$/, '');
  const urls = routes.map((route) => {
    const suffix =
      route.path === '/'
        ? '/'
        : `${route.path.replace(/\/+$/, '')}/`;
    const loc = `${baseUrl}${suffix}`;
    const lastmod = route.lastmod
      ? `\n    <lastmod>${escapeXml(route.lastmod)}</lastmod>`
      : '';

    return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmod}\n  </url>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
};

const buildRedirects = (routes) => {
  const seen = new Set();
  const entries = [];
  const add = (from, to) => {
    if (!from || from === to || seen.has(from)) return;
    seen.add(from);
    entries.push({ from, to, status: 301 });
  };

  for (const route of routes) {
    if (!route.id || !route.slug) continue;

    const to = `/creadoras/${route.slug}/`;
    add(`/creadoras/${route.id}`, to);

    for (const previousSlug of route.slugHistory ?? []) {
      add(`/creadoras/${previousSlug}`, to);
    }
  }

  return entries;
};

const buildHtaccessRedirects = (redirects) => {
  const lines = [
    '# Redirecciones 301 generadas por scripts/prerender.mjs (no editar a mano).',
    '# Copiar dentro del .htaccess de Hostinger o aplicar en hPanel.',
    '<IfModule mod_rewrite.c>',
    '  RewriteEngine On',
    '  RewriteCond %{HTTP_HOST} ^www\\.proyectocuchaforas\\.cl$ [NC]',
    '  RewriteRule ^ https://proyectocuchaforas.cl%{REQUEST_URI} [R=301,L]',
  ];

  for (const redirect of redirects) {
    const pattern = redirect.from.replace(/^\//, '').replace(/\/$/, '');
    lines.push(
      `  RewriteRule ^${pattern}/?$ ${redirect.to} [R=301,L]`
    );
  }

  lines.push('</IfModule>', '');
  return lines.join('\n');
};

const main = async () => {
  const template = await readFile(templatePath, 'utf8');
  const { render, getPrerenderRoutes, SITE_URL } = await import(
    pathToFileURL(serverEntryPath).href
  );

  const routes = await getPrerenderRoutes();
  const rendered = [];

  for (const route of routes) {
    const result = await render(route.path);
    const outFile =
      route.path === '/'
        ? templatePath
        : path.join(distDir, route.path.replace(/^\//, ''), 'index.html');

    await mkdir(path.dirname(outFile), { recursive: true });
    await writeFile(outFile, buildDocument(template, result), 'utf8');
    rendered.push({ path: route.path, outFile });
  }

  const notFound = await render('/404');
  await writeFile(
    path.join(distDir, '404.html'),
    buildDocument(template, notFound),
    'utf8'
  );

  await writeFile(
    path.join(distDir, 'sitemap.xml'),
    buildSitemap(routes, SITE_URL),
    'utf8'
  );

  const redirects = buildRedirects(routes);
  await writeFile(
    path.join(distDir, 'redirects.json'),
    `${JSON.stringify(redirects, null, 2)}\n`,
    'utf8'
  );
  await writeFile(
    path.join(distDir, 'htaccess-redirects.conf'),
    buildHtaccessRedirects(redirects),
    'utf8'
  );

  const staticCount = routes.filter((route) => !route.path.startsWith('/creadoras/')).length;
  const detailCount = routes.length - staticCount;

  console.log(
    `Prerender listo: ${rendered.length} rutas (${staticCount} páginas fijas, ${detailCount} fichas de artesanas) + 404.html + sitemap.xml + ${redirects.length} redirecciones` 
  );
};

main().catch((error) => {
  console.error('Error en el prerender SEO:', error);
  process.exit(1);
});
