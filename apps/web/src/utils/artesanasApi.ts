import type { Artesana as BasicArtesanaType } from '@/data/artesanas';
import type { ArtesanaApi, CompleteArtesanaData } from '@/types/index';
import { apiUrl } from '@/lib/api';
import { createSeededRandom, hashString } from '@/lib/deterministic';

const mapRegionFromApi = (apiRegion: string): BasicArtesanaType['region'] => {
  const region = (apiRegion || '').toLowerCase();

  if (!region.trim()) {
    return null;
  }

  if (
    region.includes('arica') ||
    region.includes('tarapacá') ||
    region.includes('antofagasta') ||
    region.includes('atacama') ||
    region.includes('coquimbo') ||
    region.includes('valparaíso') ||
    region.includes('norte')
  ) {
    return 'Norte';
  }

  if (
    region.includes('metropolitana') ||
    region.includes('maule') ||
    region.includes('ñuble') ||
    region.includes('biobío') ||
    region.includes('araucanía') ||
    region.includes('centro')
  ) {
    return 'Central';
  }

  if (
    region.includes('los lagos') ||
    region.includes('los ríos') ||
    region.includes('aysén') ||
    region.includes('magallanes') ||
    region.includes('sur')
  ) {
    return 'Sur';
  }

  if (region.includes('internacional')) {
    return 'Internacional';
  }

  return 'Central';
};

/**
 * Posición estable en la cartografía, derivada del id.
 *
 * No se administra desde el CMS: la misma artesana cae siempre en el mismo
 * punto (visualmente aleatorio, pero reproducible).
 */
const positionFromId = (id: string) => {
  const random = createSeededRandom(hashString(`posicion:${id}`));
  return {
    x: random() * 100,
    y: random() * 100,
  };
};

const isUsableArtesana = (artesana: ArtesanaApi): boolean =>
  Boolean(artesana?.acf && artesana?.title?.rendered);

export const transformArtesanaFromApi = (
  apiArtesana: ArtesanaApi
): BasicArtesanaType => {
  const acf = apiArtesana.acf;

  const posicion = positionFromId(apiArtesana.id.toString());

  const imagenesTrabajo = [
    acf.imagenes_trabajo_1,
    acf.imagenes_trabajo_2,
  ].filter(Boolean) as string[];

  return {
    id: apiArtesana.id.toString(),
    slug: apiArtesana.slug || apiArtesana.id.toString(),
    modified: apiArtesana.modified,
    nombre: apiArtesana.title.rendered,
    disciplina: acf.disciplina as BasicArtesanaType['disciplina'],
    region: mapRegionFromApi(acf.region),
    biografia: acf.historia_y_vivencia || acf.motivacion_participacion || '',
    imagenUrl: acf.imagen_de_perfil || undefined,
    imagenesTrabajo: imagenesTrabajo.length > 0 ? imagenesTrabajo : undefined,
    posicion,
  };
};

export const transformArtesanasFromApi = (
  apiArtesanas: ArtesanaApi[]
): BasicArtesanaType[] => {
  return apiArtesanas
    .filter(isUsableArtesana)
    .map(transformArtesanaFromApi);
};

export const transformCompleteArtesanaFromApi = (
  apiArtesana: ArtesanaApi
): CompleteArtesanaData => {
  const acf = apiArtesana.acf;

  return {
    id: apiArtesana.id.toString(),
    slug: apiArtesana.slug || apiArtesana.id.toString(),
    modified: apiArtesana.modified,
    nombre: apiArtesana.title.rendered,
    email: acf.email,
    region: acf.region,
    comuna: acf.comuna,
    telefono: acf.telefono,
    disciplina: acf.disciplina,
    historia: acf.historia_y_vivencia,
    motivacion: acf.motivacion_participacion,
    imagenPerfil: acf.imagen_de_perfil,
    imagenesTrabajo: [
      acf.imagenes_trabajo_1,
      acf.imagenes_trabajo_2,
    ].filter(Boolean),
  };
};

/**
 * Recorre todas las páginas de `/artesanas`. Lanza error si la API falla,
 * para que el prerender no genere un sitio incompleto silenciosamente.
 */
const fetchAllArtesanasRaw = async (): Promise<ArtesanaApi[]> => {
  const allArtesanas: ArtesanaApi[] = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const response = await fetch(
      `${apiUrl('artesanas')}?page=${page}&per_page=${perPage}`
    );

    if (!response.ok) {
      if (response.status === 400 && page > 1) {
        break;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const totalPagesHeader = response.headers?.get?.('X-WP-TotalPages');
    const totalPages = totalPagesHeader ? Number(totalPagesHeader) : NaN;
    const apiArtesanas: ArtesanaApi[] = await response.json();

    if (apiArtesanas.length === 0) {
      break;
    }

    allArtesanas.push(...apiArtesanas);

    if (apiArtesanas.length < perPage) {
      break;
    }

    if (Number.isFinite(totalPages) && totalPages > 0 && page >= totalPages) {
      break;
    }

    page++;

    if (page > 10) break;
  }

  return allArtesanas;
};

export const fetchArtesanasRawStrict = async (): Promise<ArtesanaApi[]> => {
  return (await fetchAllArtesanasRaw()).filter(isUsableArtesana);
};

export const fetchArtesanasFromApi = async (): Promise<
  BasicArtesanaType[]
> => {
  try {
    return transformArtesanasFromApi(await fetchArtesanasRawStrict());
  } catch (error) {
    console.error('Error fetching artesanas from API:', error);
    return [];
  }
};

export const fetchArtesanasStrict = async (): Promise<BasicArtesanaType[]> => {
  return transformArtesanasFromApi(await fetchArtesanasRawStrict());
};

export const fetchArtesanaByIdFromApi = async (
  id: string
): Promise<BasicArtesanaType | null> => {
  try {
    const response = await fetch(apiUrl(`artesanas/${id}`));

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const apiArtesana: ArtesanaApi = await response.json();

    return transformArtesanaFromApi(apiArtesana);
  } catch (error) {
    console.error(`Error fetching artesana ${id} from API:`, error);
    return null;
  }
};

/**
 * Obtiene la ficha completa por slug (o por ID numérico como respaldo).
 * Si la API todavía no expone la ruta por slug, resuelve la artesana desde
 * el listado completo usando el campo `slug`.
 */
export const fetchCompleteArtesanaData = async (
  identifier: string
): Promise<CompleteArtesanaData | null> => {
  try {
    if (/^\d+$/.test(identifier)) {
      const response = await fetch(apiUrl(`artesanas/${identifier}`));

      if (!response.ok) {
        return null;
      }

      const apiArtesana: ArtesanaApi = await response.json();
      return isUsableArtesana(apiArtesana)
        ? transformCompleteArtesanaFromApi(apiArtesana)
        : null;
    }

    const raw = await fetchArtesanasRawStrict();
    const match = raw.find((artesana) => artesana.slug === identifier);

    if (match) {
      return transformCompleteArtesanaFromApi(match);
    }

    return null;
  } catch (error) {
    console.error(`Error fetching complete artesana data ${identifier}:`, error);
    return null;
  }
};
