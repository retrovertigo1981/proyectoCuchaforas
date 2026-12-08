import { Link } from 'react-router';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Shapes, Sprout, SwatchBook } from 'lucide-react';
import { Banner } from '@/components/Banner';
import { Footer } from '@/components/Footer';

const fadeUp = {
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: 'easeOut' as const },
};

const conceptos = [
  { frase: 'trinchera y punto de partida', Icon: Sprout },
  { frase: 'laboratorio portátil', Icon: Shapes },
  { frase: 'dispositivo de experimentación', Icon: SwatchBook },
];

export default function Proyecto() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });

  return (
    <div className="min-h-screen bg-background">
      <Banner variant="overlay" />

      {/* Progreso de lectura */}
      <motion.div
        style={{ scaleX: progress }}
        className="fixed top-0 left-0 right-0 z-[60] h-1 origin-left bg-brand-mustard"
        aria-hidden="true"
      />

      {/* HERO */}
      <section className="relative flex min-h-[92vh] items-end overflow-hidden">
        <img
          src="/cuchaforas_home_image.webp"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />
        {/* Degradado radial suave arriba-derecha: legibilidad del menú sin franja */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at top right, rgba(0,0,0,0.55), transparent 55%)',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 container mx-auto px-4 pb-16 pt-32 sm:px-6 lg:px-8">
          <motion.p
            {...fadeUp}
            className="font-display mb-4 text-sm uppercase tracking-[0.3em] text-brand-mustard-light sm:text-base"
          >
            Proyecto Fondart · Ministerio de las Culturas
          </motion.p>
          <motion.h1
            {...fadeUp}
            className="font-display mb-4 text-5xl font-semibold leading-[0.95] text-white sm:text-7xl lg:text-8xl"
          >
            Cucháforas
          </motion.h1>
          <motion.p
            {...fadeUp}
            className="font-display max-w-2xl text-xl text-white/90 sm:text-2xl"
          >
            Sobre criar y crear en estos tiempos
          </motion.p>
          <motion.p {...fadeUp} className="mt-4 text-sm text-white/70">
            Artista Responsable: Camila Rojas Contardo
          </motion.p>
        </div>
      </section>

      {/* LEAD — párrafo 1 + párrafo 2 (literal) */}
      <section className="container mx-auto max-w-4xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <motion.blockquote
          {...fadeUp}
          className="font-display mb-10 text-3xl leading-tight text-foreground sm:text-4xl lg:text-5xl"
        >
          “¿Cómo se crea cuando el tiempo está tomado por el cuidado?”
        </motion.blockquote>
        <motion.div
          {...fadeUp}
          className="space-y-5 text-lg leading-relaxed text-foreground/80"
        >
          <p>
            En un contexto contemporáneo regido por la urgencia y la
            productividad serializada, conciliar el espacio de trabajo con la
            atención a otras vidas no es una mera dificultad doméstica:
            constituye una disputa afectiva, política y territorial sobre el
            derecho al tiempo y a la propia voz creadora.
          </p>
          <p>
            En el territorio denso de la crianza temprana —marcado por la
            repetición ineludible de labores esenciales, el pensamiento
            fragmentado y el deseo postergado del taller— Camila Rojas Contardo
            no aguarda una tregua ideal, sino que habita y horada las grietas de
            la rutina cotidiana.
          </p>
        </motion.div>
      </section>

      {/* GÉNESIS — párrafo 3 (literal) */}
      <section className="bg-muted/40 py-20 sm:py-28">
        <div className="container mx-auto grid items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <motion.div {...fadeUp} className="relative">
            <img
              src="/cuchafora_01.webp"
              alt="Cuchara tallada en madera"
              className="aspect-[4/5] w-full rounded-2xl object-cover shadow-xl"
            />
          </motion.div>
          <motion.div {...fadeUp} className="space-y-5">
            <span className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-red">
              01 · La génesis
            </span>
            <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">
              La cuchara como trinchera
            </h2>
            <p className="text-lg leading-relaxed text-foreground/80">
              La génesis de este cuerpo de obra, surge bajo la agudización del
              aislamiento pandémico, periodo en que el confinamiento y la
              precariedad de las redes de apoyo situaron lo doméstico en primer
              plano. Ante la imposición de lo inmediato, el utensilio cotidiano
              emergió como trinchera y punto de partida: la cuchara devino
              entonces en dispositivo de experimentación, un laboratorio
              portátil que trasladó la práctica artística al centro mismo de la
              supervivencia doméstica.
            </p>
          </motion.div>
        </div>

        {/* Tríptico tipográfico con fragmentos exactos del párrafo 3 */}
        <div className="container mx-auto mt-14 grid gap-10 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          {conceptos.map((concepto, index) => {
            const Icon = concepto.Icon;
            return (
              <motion.div
                key={concepto.frase}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: index * 0.1 }}
                className="group flex flex-col items-center text-center"
              >
                <Icon
                  className="h-7 w-7 text-brand-red transition-colors group-hover:text-brand-mustard sm:h-8 sm:w-8"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span
                  className="mt-4 h-px w-12 bg-border"
                  aria-hidden="true"
                />
                <p className="mt-4 font-display text-2xl leading-snug text-foreground sm:text-3xl">
                  {concepto.frase}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* TRAYECTORIA — párrafo 4 (literal) */}
      <section className="bg-brand-purple-dark py-20 text-white sm:py-28">
        <div className="container mx-auto grid items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <motion.div {...fadeUp} className="space-y-5">
            <span className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-mustard-light">
              02 · De la joya al objeto
            </span>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              La minuciosidad de la joya, a escala del objeto funcional
            </h2>
            <p className="text-lg leading-relaxed text-white/80">
              Formada inicialmente en la orfebrería y desplazada posteriormente
              hacia la cerámica y la talla en madera, la artista traslada la
              minuciosidad de la joya a la escala del objeto funcional. La talla
              directa y el acabado exhaustivo despojan al utensilio de su
              anonimato utilitario para dotarlo del carácter de pieza única, de
              reservorio sensible que custodia la temporalidad pausada del
              oficio.
            </p>
            <p className="text-lg leading-relaxed text-white/80">
              Cucháforas —neologismo que fusiona indisolublemente cuchara y
              metáfora— desborda así los márgenes de la artesanía tradicional
              para proponer un puente entre la memoria de los primeros años de
              crianza y la necesidad de articular redes de complicidad entre
              mujeres cuidadoras. Para ello, el proyecto desarrolla una
              Cartografía Artística Digital donde se destaca el oficio y los
              procesos creativos de mujeres artesanas/artistas a cargo de
              espacios de crianza y cuidado, presentes en diversos lugares.
            </p>
          </motion.div>
          <motion.div {...fadeUp}>
            <img
              src="/cuchafora_02.webp"
              alt="Tallado en madera"
              className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xl"
            />
          </motion.div>
        </div>
      </section>

      {/* NEOLOGISMO (fragmento exacto del párrafo 4) + CTA */}
      <section className="bg-gradient-to-br from-brand-mustard-light to-brand-mustard py-20 sm:py-28">
        <div className="container mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.p
            {...fadeUp}
            className="font-display mb-6 text-2xl text-foreground/80 sm:text-4xl"
          >
            cuchara <span className="text-brand-red">+</span> metáfora
          </motion.p>
          <motion.h2
            {...fadeUp}
            className="font-display mb-8 text-5xl font-bold tracking-tight text-foreground sm:text-7xl lg:text-8xl"
          >
            CUCHÁFORAS
          </motion.h2>
          <motion.p
            {...fadeUp}
            className="font-display mx-auto mb-10 max-w-2xl text-xl text-foreground/80 sm:text-2xl"
          >
            «neologismo que fusiona indisolublemente cuchara y metáfora»
          </motion.p>
          <motion.div {...fadeUp}>
            <Link
              to="/creadoras"
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-8 py-4 font-semibold text-background transition-opacity hover:opacity-90"
            >
              Explorar la Cartografía →
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 365 — párrafo 5 (literal) */}
      <section className="overflow-hidden bg-background py-20 sm:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="grid items-center gap-10 lg:grid-cols-[auto,1fr]"
          >
            <div className="font-display text-[8rem] font-bold leading-none text-brand-red/90 sm:text-[12rem]">
              365
            </div>
            <div className="max-w-2xl">
              <h2 className="font-display mb-4 text-3xl font-semibold text-foreground sm:text-4xl">
                Rehuir la lógica del rendimiento
              </h2>
              <p className="text-lg leading-relaxed text-foreground/80">
                El proyecto rehúye la lógica del rendimiento. Concebido en su
                origen bajo el imperativo de tallar 365 piezas —una por cada día
                del año consagrado al cuidado—, el proceso debió confrontar la
                resistencia física de la madera y las exigencias corporales de
                la herramienta manual sin mediación mecánica. Esta restricción
                material operó como un punto de inflexión conceptual y material:
                tensionar el mandato de justificar la labor creadora mediante
                cuotas cuantificables. Lejos de la acumulación numérica, el
                valor de la propuesta radica en la reivindicación del ritmo
                vital, la escucha del cuerpo y la dignidad del descanso como
                actos de resistencia frente a la pulsión productivista.
              </p>
            </div>
          </motion.div>

          <div className="mt-12 overflow-hidden border-y border-border py-4">
            <motion.div
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              className="flex gap-8 whitespace-nowrap font-display text-2xl text-foreground/30 sm:text-4xl"
            >
              <span>
                ritmo vital · escucha del cuerpo · dignidad del descanso ·{' '}
              </span>
              <span>
                ritmo vital · escucha del cuerpo · dignidad del descanso ·{' '}
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* MATERIALIDADES — párrafo 6 + párrafo 7 (literal) */}
      <section className="bg-muted/40 py-20 sm:py-28">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-12 text-center">
            <span className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-red">
              03 · Materialidades
            </span>
            <h2 className="font-display mt-3 text-3xl font-semibold text-foreground sm:text-4xl">
              De la madera a la cerámica
            </h2>
          </motion.div>

          <motion.p
            {...fadeUp}
            className="mx-auto mb-12 max-w-3xl text-center text-lg leading-relaxed text-foreground/80"
          >
            Asimismo, el proyecto profundiza en la investigación del oficio
            artesanal a través de un tránsito sensible de materialidades: el
            desplazamiento desde la madera hacia la cerámica. Ir de la madera
            —dura, tenaz y resistente— hacia la cerámica —blanda, plástica y
            generosa—, articulando piezas intermedias que las hacen dialogar e
            hibridarse, opera como una elocuente metáfora de la maternidad. Este
            puente material encarna una experiencia permanentemente desafiada
            por las expectativas y los límites, tanto en su dimensión física
            como simbólica, donde la rigidez de la estructura cede ante la
            maleabilidad del cuidado.
          </motion.p>

          <div className="grid gap-8 md:grid-cols-2">
            <motion.div
              {...fadeUp}
              className="overflow-hidden rounded-3xl border border-border bg-card"
            >
              <img
                src="/cuchafora_02.webp"
                alt="Madera tallada y yakisugi"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="p-8">
                <h3 className="font-display mb-3 text-2xl font-semibold text-foreground">
                  Madera · Yakisugi
                </h3>
                <p className="leading-relaxed text-foreground/80">
                  Como cierre del proceso, las piezas de madera se someten al
                  yakisugi, técnica tradicional japonesa de carbonización
                  superficial. En este gesto, el fuego opera no como elemento
                  destructor, sino como agente transmutador: sella la madera,
                  realza la geografía de sus vetas y revela las huellas de su
                  factura.
                </p>
              </div>
            </motion.div>

            <motion.div
              {...fadeUp}
              className="overflow-hidden rounded-3xl border border-border bg-card"
            >
              <img
                src="/cuchafora_03.webp"
                alt="Cerámica bruñida"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="p-8">
                <h3 className="font-display mb-3 text-2xl font-semibold text-foreground">
                  Cerámica · Bruñido
                </h3>
                <p className="leading-relaxed text-foreground/80">
                  Las piezas de cerámica, en tanto, se someten al bruñido,
                  técnica de pulido precolombino, transformando cada cuchara en
                  un talismán que abriga los saberes compartidos.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CIERRE — párrafo 8 (literal) + firma */}
      <section className="relative overflow-hidden py-24 sm:py-32">
        <img
          src="/bg_mapa_zoom_1.webp"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-background/80" />
        <div className="relative container mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <motion.blockquote
            {...fadeUp}
            className="font-display text-2xl leading-snug text-foreground sm:text-4xl"
          >
            “Lejos de presentarse como artefactos inertes, las piezas reunidas
            en Cucháforas son testimonios materiales de una coexistencia tensa y
            fecunda entre crianza y creación. Manifiestan que, en la aparente
            fragilidad del gesto de cuidar, reside también una potencia poética
            indestructible.”
          </motion.blockquote>
          <motion.p
            {...fadeUp}
            className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-foreground/60"
          >
            Isabel Zambelli M. — Curadora
          </motion.p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
