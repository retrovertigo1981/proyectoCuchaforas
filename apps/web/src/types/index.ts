export interface ArtesanaAcfBase {
  email: string;
  region: string;
  comuna: string;
  telefono: string;
  disciplina: string;
  historia_y_vivencia: string;
  motivacion_participacion: string;
  imagen_de_perfil: string;
  imagenes_trabajo_1: string;
  imagenes_trabajo_2: string;
}

export interface ArtesanaApi {
  id: number;
  slug?: string;
  slug_history?: string[];
  date?: string;
  modified?: string;
  title: {
    rendered: string;
  };
  acf: ArtesanaAcfBase;
}

export interface CompleteArtesanaData {
  id: string;
  slug?: string;
  modified?: string;
  nombre: string;
  email: string;
  region: string;
  comuna: string;
  telefono: string;
  disciplina: string;
  historia: string;
  motivacion: string;
  imagenPerfil: string;
  imagenesTrabajo: string[];
}
