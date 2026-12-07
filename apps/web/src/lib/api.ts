/**
 * Configuración del cliente HTTP del CMS.
 *
 * `VITE_API_URL` apunta al namespace `cuchaforas/v1`. Si no se define, se usa
 * el dominio real como respaldo para no romper producción por una variable
 * de entorno faltante.
 */
const DEFAULT_API_URL =
  'https://api.proyectocuchaforas.cl/wp-json/cuchaforas/v1';

export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ?? DEFAULT_API_URL;

/** Construye una URL del namespace sin duplicar barras. */
export const apiUrl = (path: string): string =>
  `${API_BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
