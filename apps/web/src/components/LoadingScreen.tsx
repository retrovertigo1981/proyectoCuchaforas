import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import logoRojo from '@/assets/img/cuchaforas_logo_rojo.svg';

/**
 * Frases del umbral: fragmentos exactos del proyecto.
 * Se muestran una vez por sesión, después de la animación del logo.
 */
const PHRASES = [
  '¿Cómo se crea cuando el tiempo está tomado por el cuidado?',
  'Mujeres artesanas/artistas a cargo de espacios de crianza y cuidado.',
  'Una Cartografía Artística Digital donde se destaca el oficio y los procesos creativos.',
];

const LOGO_MS = 2200;
const PHRASE_MS = 3000;
const FADE_MS = 700;

export const LoadingScreen = () => {
  const [initialSeen] = useState(
    () =>
      typeof window !== 'undefined' &&
      sessionStorage.getItem('hasVisited') === 'true'
  );
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<'logo' | 'phrases' | 'fading'>('logo');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => {
    if (initialSeen) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    sessionStorage.setItem('hasVisited', 'true');

    if (reduceMotion) return;

    setVisible(true);

    timers.current.push(window.setTimeout(() => setPhase('phrases'), LOGO_MS));

    PHRASES.forEach((_, index) => {
      timers.current.push(
        window.setTimeout(
          () => setPhraseIndex(index),
          LOGO_MS + index * PHRASE_MS
        )
      );
    });

    timers.current.push(
      window.setTimeout(
        () => setPhase('fading'),
        LOGO_MS + PHRASES.length * PHRASE_MS
      )
    );

    return clearTimers;
    // initialSeen se captura una vez al montar.
  }, [initialSeen]);

  useEffect(() => {
    if (phase !== 'fading') return;
    const timer = window.setTimeout(() => setVisible(false), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const skip = () => {
    clearTimers();
    setPhase('fading');
  };

  if (!visible) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0a0a0a] px-6"
      animate={{ opacity: phase === 'fading' ? 0 : 1 }}
      transition={{ duration: FADE_MS / 1000 }}
    >
      <button
        type="button"
        onClick={skip}
        className="absolute right-6 top-6 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/40 transition-colors hover:text-white"
      >
        Saltar
      </button>

      <div className="relative flex min-h-[220px] w-full max-w-2xl items-center justify-center text-center">
        <AnimatePresence mode="wait">
          {phase === 'logo' ? (
            <motion.div
              key="logo"
              className="relative h-[150px] w-[150px] overflow-hidden rounded-full"
              initial={{ opacity: 0.3 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                className="absolute inset-0"
                initial={{ clipPath: 'inset(100% 0 0 0)' }}
                animate={{ clipPath: 'inset(0% 0 0 0)' }}
                transition={{
                  duration: (LOGO_MS - 200) / 1000,
                  ease: [0.25, 0.1, 0.25, 1],
                }}
              >
                <img
                  src={logoRojo}
                  alt="Cucháforas"
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </motion.div>
          ) : (
            <motion.p
              key={`phrase-${phraseIndex}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="font-display text-xl leading-relaxed text-white/85 sm:text-3xl"
            >
              {PHRASES[phraseIndex]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
