import { motion } from 'framer-motion';
import { Banner } from '@/components/Banner';
import { Footer } from '@/components/Footer';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: 'easeOut' as const },
};

type Integrante = {
  folio: string;
  name: string;
  area: string;
  detail?: string;
  /** Ruta de la foto. Si falta, se muestra el placeholder con iniciales. */
  photo?: string;
};

const lead: Integrante = {
  folio: '01',
  name: 'Camila Rojas Contardo',
  area: 'Dirección y arte',
  detail: 'Responsable del proyecto · Artesana · Dirección de Arte',
};

const equipo: Integrante[] = [
  {
    folio: '02',
    name: 'Isabel Margarita Zambelli Matta',
    area: 'Curaduría',
    detail:
      'Curaduría de la obra y relato de la Cartografía Artística Digital',
  },
  {
    folio: '03',
    name: 'Camila Moraga',
    area: 'Diseño y comunicación',
    detail:
      'Calisma · Diseño imagen y piezas gráficas, Cartografía Artística Digital y comunicaciones',
  },
  {
    folio: '04',
    name: 'Natalia Lozano',
    area: 'Diseño y comunicación',
    detail:
      'Calisma · Diseño imagen y piezas gráficas, Cartografía Artística Digital y comunicaciones',
  },
  {
    folio: '05',
    name: 'Alfredo Méndez',
    area: 'Fotografía',
  },
  {
    folio: '06',
    name: 'Alex Daniel Barril Saldivia',
    area: 'Gestión y participación',
    detail: 'Gestor de participación y comunicaciones',
  },
  {
    folio: '07',
    name: 'Alejandro Cofré',
    area: 'Desarrollo web y soporte',
  },
  {
    folio: '08',
    name: 'Sebastián Peña',
    area: 'Desarrollo web y soporte',
  },
];

const getInitials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

const Retrato = ({ integrante }: { integrante: Integrante }) => (
  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-muted">
    {integrante.photo ? (
      <img
        src={integrante.photo}
        alt={integrante.name}
        className="h-full w-full object-cover"
      />
    ) : (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-purple-medium/30 to-brand-mustard/20">
        <span className="font-display text-5xl font-bold text-foreground/25 sm:text-6xl">
          {getInitials(integrante.name)}
        </span>
      </div>
    )}
    <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2 py-0.5 text-[10px] font-semibold tracking-widest text-foreground/60 backdrop-blur-sm">
      {integrante.folio}
    </span>
  </div>
);

const IntegranteCard = ({
  integrante,
  featured = false,
  index = 0,
}: {
  integrante: Integrante;
  featured?: boolean;
  index?: number;
}) => (
  <motion.article
    {...fadeUp}
    transition={{ ...fadeUp.transition, delay: index * 0.05 }}
  >
    <Retrato integrante={integrante} />
    <h3
      className={`font-display mt-4 font-semibold text-foreground ${
        featured ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'
      }`}
    >
      {integrante.name}
    </h3>
    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">
      {integrante.area}
    </p>
    {integrante.detail ? (
      <p
        className={`mt-2 leading-relaxed text-foreground/70 ${
          featured ? 'text-base' : 'text-sm'
        }`}
      >
        {integrante.detail}
      </p>
    ) : null}
  </motion.article>
);

export default function Equipo() {
  return (
    <div className="min-h-screen bg-background">
      <Banner />
      <main id="main-content">
        {/* Portada */}
        <section className="container mx-auto px-4 pb-16 pt-28 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-red"
              >
                Quiénes somos
              </motion.span>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="font-display mt-3 text-4xl font-semibold text-foreground sm:text-6xl"
              >
                Un equipo interdisciplinario
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-4 max-w-xl text-lg text-foreground/70"
              >
                Unido por la pasión de tejer redes y honrar historias.
              </motion.p>
            </div>
            <IntegranteCard integrante={lead} featured />
          </div>
        </section>

        {/* Spread del equipo */}
        <section className="container mx-auto px-4 pb-24 sm:px-6 lg:px-8">
          <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {equipo.map((integrante, index) => (
              <div
                key={integrante.name}
                className={
                  index % 3 === 1
                    ? 'lg:mt-12'
                    : index % 3 === 2
                      ? 'lg:mt-6'
                      : ''
                }
              >
                <IntegranteCard integrante={integrante} index={index} />
              </div>
            ))}
          </div>
        </section>

        {/* Crédito institucional */}
        <section className="bg-brand-purple-dark py-16 text-white sm:py-20">
          <div className="container mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-mustard-light">
              Proyecto financiado por
            </p>
            <p className="mt-3 text-base leading-relaxed text-white/80 sm:text-lg">
              Fondo Nacional de Desarrollo Cultural y las Artes, ámbito nacional
              de financiamiento, Convocatoria 2025, del Ministerio de las
              Culturas, las Artes y el Patrimonio. Gobierno de Chile.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
