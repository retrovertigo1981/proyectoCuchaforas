import { useRef } from 'react';
import { Link } from 'react-router';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Banner } from '@/components/Banner';
import { Footer } from '@/components/Footer';
import { Seo } from '@/components/Seo';
import { getMetaForPath } from '@/seo/meta';
import artesanaCuchaforas from '@/assets/img/artesana-cuchaforas.png';
import cucharasMadera from '@/assets/img/cucharas-madera.png';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.7, ease: 'easeOut' as const },
};

const bioCamila = [
  'Camila Rojas Contardo (Berlín, 1978) es una artesana y artista multidisciplinaria con más de veinte años de trayectoria dedicada a la exploración matérica entre la cerámica, la orfebrería y la talla en madera.',
  'Inició su camino en el metal en el año 2000 con la joyería de autor y en 2015 consolidó su taller de cerámica, profundizando su formación durante estos dos últimos años (2025-2026) en el laboratorio cerámico anual de Verónica Córdoba (Rocas Raras). En los últimos años ha incorporado la talla en madera nativa y la técnica japonesa del Yakisugi, desplazando el objeto doméstico —como el anillo, el florero o la cuchara— hacia una dimensión escultórica. Paralelamente, vincula el oficio con los libros tras dirigir por más de una década Quilombo Ediciones.',
  'Reconocida por el Estado en el Registro Nacional de Artesanía, obtuvo dos FONDART Nacional (2024 y 2025) por sus series Luto, floreros de la impermanencia y Cucháforas. Actualmente, su obra Vulva integra la muestra de pequeño formato cerámico Paisaje en la Sala Rocas Raras (Córdoba, Argentina). Vive, crea e imparte clases en su taller en Olmué, Chile.',
];

type Bloque = { type: 'p' | 'quote'; text: string };

type Paso = {
  num: string;
  title: string;
  blocks: Bloque[];
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
    /** Proporción para reservar el espacio antes de que cargue la imagen. */
    ratio: string;
    /** Ancho acotado para que la imagen no compita con el texto. */
    frame: string;
  };
};

const pasos: Paso[] = [
  {
    num: '01',
    title: 'Introducción',
    blocks: [
      {
        type: 'p',
        text: 'La artesanía se presenta en mí como una mezcla de oficios. Se entrelaza con otros oficios aprendidos para encontrar soluciones mixtas o profundizar búsquedas de formas y volúmenes que me habitan y necesitan salir de mí.',
      },
      {
        type: 'p',
        text: 'Aprendí primero joyería hace más de veinte años, por lo mismo mi hacer está ligado profundamente a la joya como sentido final. Y lo digo desde lo construcción de una pieza, no desde el sentido de la joya como arquetipo último de belleza. Tal vez ahora, estrictamente, no hago joyas, –objetos portables para otros–, pero trabajo mis objetos de cerámica y madera como si lo fueran, porque así aprendí a construir una pieza, entonces sí terminan siendo un objeto único, una joya.',
      },
    ],
    image: {
      src: artesanaCuchaforas,
      alt: 'Mezcla de oficios',
      width: 610,
      height: 812,
      ratio: 'aspect-[3/4]',
      frame: 'max-w-[18rem] sm:max-w-xs',
    },
  },
  {
    num: '02',
    title: 'Tallado',
    blocks: [
      {
        type: 'p',
        text: 'En el intento de explicar los procesos de Cuchaforas, diría que el tallado de maderas también nace desde la joyería y se complementa con el hacer cerámico. Empecé con pequeñas piezas para portar y –suspendida en el tiempo de la Pandemia–, tallé mis primeras cucharas ocupando también la lógica de la joyería, pero no era suficiente. Así fui entendiendo que tallar es el arte del sacado, de devastar. Mientras en joyería se construye el volumen, en el tallado se desmembra para dar sentido a las formas.',
      },
      {
        type: 'quote',
        text: 'En cerámica sumo, en el tallado resto.',
      },
      {
        type: 'p',
        text: 'Mi mano se endurece para guiar la gubia, para sostener el cuchillo. Resto pedacitos a veces ínfimos, lonjas de madera que nadie ve, viruta que cae al piso, restos que sumadas conforman al final una cuchara, un objeto. Es un ejercicio profundamente lento para mí, me aquieto para tallar o tal vez es el tallado el que me aquieta. No puedo apurarme porque me corto, o porque la pieza curiosamente frágil, se rompe. El tallado demanda presencia, o un transe, tal vez.',
      },
    ],
    image: {
      src: cucharasMadera,
      alt: 'Tallado de madera',
      width: 815,
      height: 651,
      ratio: 'aspect-[5/4]',
      frame: 'max-w-sm sm:max-w-md',
    },
  },
  {
    num: '03',
    title: 'Creación',
    blocks: [
      {
        type: 'p',
        text: 'Cuando comenzó el dolor en las manos, dejé de hacer tallado tradicional. Ahora ocupo maquinas para facilitar ciertos procesos de corte. Al comienzo pensaba que los dioses del tallado estarían muy decepcionados de mí, pero aprendí a cuidar mis manos y cada una trabaja como puede y como quiere. También dejé de creer en dioses y empecé a creer en la madera.',
      },
      {
        type: 'p',
        text: 'En la tabla lisa dibujo casi sin pensar la forma de la cuchara que se acomode más al espacio que tengo, ninguna tabla es igual a otra, ninguna cuchara es igual a la otra. Una vez dibujadas trabajo en el espacio cóncavo de las cucharas con gubias curvas especiales para este tipo de formas. La sierra huincha la uso para delimitar la forma de la cuchara que anteriormente fue dibujada. Cuando ya está cortada, comienza el tallado con cuchillos, quizá siempre con el mismo cuchillo. El gesto se acomoda a la mano y el cuchillo al gesto. Cada herramienta demanda un movimiento particular, quizá por eso siempre termina siendo el mismo cuchillo. Busco primero encontrar, tallar, sacar, descubrir las curvas de la cuchara y cuando las encuentro y las delimito, solo las profundizo hasta que la mano sienta que es una cuchara.',
      },
      {
        type: 'quote',
        text: 'No es la vista la que determina si es una cuchara o no, es la mano, mis dedos me guían.',
      },
    ],
    image: {
      src: '/proceso_creacion.webp',
      alt: 'Cucharas talladas en madera',
      width: 1600,
      height: 1067,
      ratio: 'aspect-[3/2]',
      frame: 'max-w-md sm:max-w-lg',
    },
  },
  {
    num: '04',
    title: 'Lijado',
    blocks: [
      {
        type: 'p',
        text: 'Luego lijo, le quito todas las huellas y los surcos que las herramientas anteriormente dejaron. Me esmero en ello, como si no quisiera que descubran cómo la hice. A veces me gusta que los surcos se vean, pero para este proyecto me importó más intencionar la veta de la madera que el movimiento de las manos.',
      },
      {
        type: 'p',
        text: 'Podría lijar con una máquina, lo sé, pero no es lo mismo, la lija a mano es también una manera de moldear la pieza. Cuando no quedan surcos ni rastro de herramienta alguna, paso a la lija fina. Luego a la más fina y a la más fina.',
      },
    ],
    image: {
      src: '/proceso_lijado.webp',
      alt: 'Detalle de cucharas de madera',
      width: 1600,
      height: 1067,
      ratio: 'aspect-[3/2]',
      frame: 'max-w-md sm:max-w-lg',
    },
  },
  {
    num: '05',
    title: 'Yakisugi',
    blocks: [
      {
        type: 'p',
        text: 'Una vez terminadas, las quemo, como el recuerdo del fuego transformador en todas nosotras. Uso una técnica japonesa que se llama Yakisugi, esta técnica es utilizada para proteger la madera de distintos factores. Para mí, este último acto artesanal es la gran metáfora.',
      },
      {
        type: 'quote',
        text: 'Con el Yakisugi queda expuesta la veta, la que nos recuerda los años y los caminos de cada una de las mujeres a las que serán entregadas estas cucharas. Pero también es fuego transformador para cada una y es un gesto de protección hacia ellas y sus haceres.',
      },
    ],
    image: {
      src: '/proceso_yakisugi.webp',
      alt: 'Cucharas terminadas con la técnica Yakisugi',
      width: 1600,
      height: 1067,
      ratio: 'aspect-[3/2]',
      frame: 'max-w-md sm:max-w-lg',
    },
  },
  {
    num: '06',
    title: 'Cerámica bruñida',
    blocks: [
      {
        type: 'p',
        text: 'Las cucharas de cerámica nacen de la imposibilidad de seguir tallando. En medio del proceso de realización de este proyecto mi mano resintió el gesto repetitivo, al principio fue un dolor tolerable, después mi mano derecha estaba tan inflamada que no pude seguir tallando. Esta pausa, doctor incluido, significó paralizar el proyecto por seis meses, para luego volver a empezar y volver al mismo dolor. Flexibilidad, me repetía Isabel. ¿Por qué me resistía tanto a dejar la madera? Cambia de materialidad, me respondía Isabel. Se parece tanto a la maternidad, este proyecto.',
      },
      {
        type: 'p',
        text: 'Volví a la cerámica como quien busca un refugio y lo encontré. No me duele hacer cerámica. Al comienzo me pareció que duplicar el gesto de la talla en la cerámica era la mejor manera de unificar el lenguaje con la madera, pero pronto la cerámica fue encontrando sus propias maneras, su propia forma de ser cuchara. El bruñido pareció también la manera natural de hacer las terminaciones, pero el gesto repetitivo me hacía volver el dolor inicial, entonces todas las cucharas que salieron después están desprovistas de historias, de formas, de repeticiones, de intentar que se parecieran a las de madera. Las cucharas finales pudieron ser las más libres, las más chuecas, las más desordenadas, igual que mi maternidad.',
      },
    ],
    image: {
      src: '/ceramica-brunida-procesos.jpeg',
      alt: 'Cucharas de cerámica bruñida',
      width: 1152,
      height: 1600,
      ratio: 'aspect-[3/4]',
      frame: 'max-w-[18rem] sm:max-w-xs',
    },
  },
];

const PAGE_META = getMetaForPath('/proceso');

export default function Proceso() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start start', 'end end'],
  });
  const spine = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    mass: 0.4,
  });

  return (
    <div className="min-h-screen bg-background">
      <Seo meta={PAGE_META} />
      <Banner />
      <main id="main-content" className="pt-20 sm:pt-24">
        {/* Cabecera */}
        <section className="container mx-auto px-4 pb-12 pt-10 text-center sm:px-6 sm:pb-16 lg:px-8">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-red"
          >
            El proceso
          </motion.span>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mx-auto mt-8 max-w-3xl space-y-4 text-left text-base leading-relaxed text-foreground/70 sm:text-lg"
          >
            {bioCamila.map((parrafo) => (
              <p key={parrafo}>{parrafo}</p>
            ))}
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-display mt-10 text-4xl font-semibold text-foreground sm:text-6xl"
          >
            Seis momentos del taller
          </motion.h1>
        </section>

        {/* Línea de tiempo */}
        <section className="pb-24">
          <div
            ref={timelineRef}
            className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8"
          >
            {/* Riel y relleno */}
            <div
              className="absolute bottom-0 left-7 top-0 w-px bg-border"
              aria-hidden="true"
            />
            <motion.div
              style={{ scaleY: spine }}
              className="absolute bottom-0 left-7 top-0 w-px origin-top bg-brand-red"
              aria-hidden="true"
            />

            <div className="space-y-16 sm:space-y-24">
              {pasos.map((paso) => (
                <motion.article
                  key={paso.num}
                  {...fadeUp}
                  className="relative pl-16 sm:pl-20"
                >
                  <span
                    className="absolute left-[21px] top-1.5 h-3.5 w-3.5 rounded-full bg-brand-red ring-4 ring-background"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-red">
                    {paso.num} · {paso.title}
                  </span>

                  <div className="mt-4 space-y-4">
                    {paso.blocks.map((bloque, index) =>
                      bloque.type === 'quote' ? (
                        <blockquote
                          key={index}
                          className="font-display border-l-4 border-brand-red pl-4 text-xl italic leading-relaxed text-foreground/90 sm:text-2xl"
                        >
                          {bloque.text}
                        </blockquote>
                      ) : (
                        <p
                          key={index}
                          className="text-lg leading-relaxed text-foreground/80"
                        >
                          {bloque.text}
                        </p>
                      )
                    )}
                  </div>

                  <figure className={`mt-7 w-full ${paso.image.frame}`}>
                    <img
                      src={paso.image.src}
                      alt={paso.image.alt}
                      width={paso.image.width}
                      height={paso.image.height}
                      loading="lazy"
                      decoding="async"
                      className={`w-full rounded-lg object-cover ${paso.image.ratio}`}
                    />
                  </figure>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Herramientas (palabras exactas del texto) */}
        <section className="border-y border-border bg-muted/30 py-6">
          <p className="container mx-auto px-4 text-center text-sm uppercase tracking-[0.3em] text-foreground/50 sm:px-6 lg:px-8">
            gubias curvas · sierra huincha · cuchillo · lija · fuego
          </p>
        </section>

        {/* Cierre */}
        <section className="container mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <motion.blockquote
            {...fadeUp}
            className="font-display text-2xl leading-snug text-foreground sm:text-4xl"
          >
            “Para mí, este último acto artesanal es la gran metáfora.”
          </motion.blockquote>
          <motion.div {...fadeUp} className="mt-10">
            <Link
              to="/creadoras/"
              className="inline-flex items-center gap-2 rounded-full bg-foreground px-8 py-4 font-semibold text-background transition-opacity hover:opacity-90"
            >
              Explorar la Cartografía →
            </Link>
          </motion.div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
