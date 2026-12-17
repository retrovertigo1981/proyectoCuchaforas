import { motion } from 'framer-motion';
import { Banner } from '@/components/Banner';
import { Footer } from '@/components/Footer';
import { Seo } from '@/components/Seo';
import { getMetaForPath } from '@/seo/meta';

const PAGE_META = getMetaForPath('/equipo');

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
};

const lead: Integrante = {
  folio: '01',
  name: 'Camila Rojas',
  area: 'Dirección y arte',
  detail: 'Responsable del proyecto · Artesana · Dirección de Arte',
};

const equipo: Integrante[] = [
  {
    folio: '02',
    name: 'Isabel Zambelli',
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
    name: 'Alex Barril',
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

const ficha = [
  { label: 'Proyecto', value: 'Cucháforas' },
  { label: 'Formato', value: 'Cartografía artística digital' },
  { label: 'Territorio', value: 'Chile' },
  { label: 'Financiamiento', value: 'Fondart 2025' },
];

export default function Equipo() {
  return (
    <div className="min-h-screen bg-background">
      <Seo meta={PAGE_META} />
      <Banner />
      <main id="main-content">
        {/* Portada */}
        <section className="border-b border-border">
          <div className="container mx-auto grid gap-12 px-4 pb-16 pt-20 sm:px-6 sm:pt-28 lg:grid-cols-12 lg:gap-16 lg:px-8">
            <div className="lg:col-span-7">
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
                className="font-display mt-4 break-words text-4xl font-semibold leading-[1.02] text-foreground sm:text-6xl lg:text-7xl"
              >
                Un equipo interdisciplinario
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/70 sm:text-xl"
              >
                Unido por la pasión de tejer redes y honrar historias.
              </motion.p>
            </div>

            <motion.aside
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-5 lg:pt-2"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-foreground/50">
                Ficha del proyecto
              </p>
              <dl className="mt-4 border-y border-border">
                {ficha.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline justify-between gap-6 border-b border-border py-3 last:border-b-0"
                  >
                    <dt className="text-[11px] uppercase tracking-[0.18em] text-foreground/50">
                      {item.label}
                    </dt>
                    <dd className="text-right text-sm text-foreground/80">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </motion.aside>
          </div>
        </section>

        {/* Dirección */}
        <section className="border-b border-border bg-muted/30">
          <div className="container mx-auto px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
            <motion.div
              {...fadeUp}
              className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12"
            >
              <div className="lg:col-span-2">
                <span className="font-display block text-6xl leading-none text-brand-mustard-dark sm:text-7xl">
                  {lead.folio}
                </span>
                <span className="mt-3 block text-[10px] font-semibold uppercase tracking-[0.25em] text-foreground/50">
                  Dirección
                </span>
              </div>
              <div className="lg:col-span-6">
                <h2 className="font-display text-3xl font-semibold leading-tight text-foreground sm:text-5xl">
                  {lead.name}
                </h2>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">
                  {lead.area}
                </p>
              </div>
              <div className="lg:col-span-4">
                <p className="text-base leading-relaxed text-foreground/70">
                  {lead.detail}
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Índice del equipo */}
        <section className="container mx-auto px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <motion.div
            {...fadeUp}
            className="flex items-end justify-between gap-6 border-b border-foreground/20 pb-5"
          >
            <h2 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
              El equipo
            </h2>
            <p className="pb-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-foreground/50">
              Folios 02—08
            </p>
          </motion.div>

          <ol>
            {equipo.map((integrante, index) => (
              <motion.li
                key={integrante.name}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: index * 0.04 }}
                className="group border-b border-border"
              >
                <div className="grid grid-cols-[2rem_1fr] gap-x-4 gap-y-2 py-7 transition-colors group-hover:bg-muted/30 sm:-mx-4 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:rounded-sm sm:px-4">
                  <span className="font-display row-start-1 text-sm font-semibold text-brand-mustard-dark sm:col-span-1">
                    {integrante.folio}
                  </span>
                  <h3 className="font-display col-start-2 row-start-1 text-xl font-semibold text-foreground transition-colors group-hover:text-brand-red sm:col-span-5 sm:text-2xl">
                    {integrante.name}
                  </h3>
                  <p className="col-start-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-red sm:col-span-3">
                    {integrante.area}
                  </p>
                  {integrante.detail ? (
                    <p className="col-start-2 text-sm leading-relaxed text-foreground/60 sm:col-span-3">
                      {integrante.detail}
                    </p>
                  ) : (
                    <span
                      className="hidden sm:col-span-3 sm:block"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* Crédito institucional */}
        <section className="bg-brand-purple-dark py-20 text-white sm:py-24">
          <div className="container mx-auto grid gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-16 lg:px-8">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-mustard-light">
                Proyecto financiado por
              </p>
              <p className="font-display mt-4 text-4xl font-semibold sm:text-5xl">
                Fondart 2025
              </p>
            </div>
            <p className="text-base leading-relaxed text-white/75 lg:col-span-8 lg:pt-1 lg:text-lg">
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
