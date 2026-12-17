export const SITE_NAME = 'Cucháforas';

const DEFAULT_SITE_URL = 'https://proyectocuchaforas.cl';

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL
).replace(/\/+$/, '');

export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export const DEFAULT_OG_IMAGE_ALT =
  'Cucháforas: cartografía artística de mujeres que crean y crían en Chile';

export const DEFAULT_ROBOTS = 'index,follow,max-image-preview:large';

/** Redes y bitácora oficiales del proyecto, usadas en sameAs de JSON-LD. */
export const SOCIAL_PROFILES = [
  'https://www.instagram.com/proyectocuchaforas/',
  'https://cuchaforasbitacora.blogspot.com/',
];

export const absoluteUrl = (path: string): string => {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  const normalized = path.startsWith('/') ? path : `/${path}`;
  const withTrailingSlash =
    normalized === '/' || normalized.endsWith('/')
      ? normalized
      : `${normalized}/`;

  return `${SITE_URL}${withTrailingSlash}`;
};

export const absoluteImage = (image?: string): string => {
  if (!image) {
    return DEFAULT_OG_IMAGE;
  }

  if (/^https?:\/\//.test(image)) {
    return image;
  }

  return `${SITE_URL}${image.startsWith('/') ? '' : '/'}${image}`;
};
