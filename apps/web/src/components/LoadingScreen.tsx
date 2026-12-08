import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import logoLettersRaw from '@/assets/img/cuchaforas_logo_letters.svg?raw';

/**
 * Frases del umbral: fragmentos exactos del proyecto.
 * Se muestran una vez por sesión, antes de dibujar el logo.
 */
const PHRASES = [
  '¿Cómo se crea cuando el tiempo está tomado por el cuidado?',
  'Mujeres artesanas/artistas a cargo de espacios de crianza y cuidado.',
  'Una Cartografía Artística Digital donde se destaca el oficio y los procesos creativos.',
];

const PHRASE_MS = 3500;
const FADE_MS = 700;
const INTRO_COMPLETE_EVENT = 'cuchaforas:intro-complete';

const markIntroComplete = () => {
  sessionStorage.setItem('intro_complete', 'true');
  window.dispatchEvent(new Event(INTRO_COMPLETE_EVENT));
};

type Rect = { left: number; top: number; width: number; height: number };

export const LoadingScreen = () => {
  const [initialSeen] = useState(
    () =>
      typeof window !== 'undefined' &&
      sessionStorage.getItem('hasVisited') === 'true'
  );
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<'phrases' | 'logo' | 'fading'>('phrases');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [logoVisible, setLogoVisible] = useState(false);
  const [logoRect, setLogoRect] = useState<Rect | null>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => {
    if (initialSeen) {
      markIntroComplete();
      return;
    }

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    sessionStorage.setItem('hasVisited', 'true');

    if (reduceMotion) {
      markIntroComplete();
      return;
    }

    setVisible(true);
  }, [initialSeen]);

  // Frases primero. Al terminar, medimos el logo real del home.
  useEffect(() => {
    if (!visible || phase !== 'phrases') return;

    setPhraseIndex(0);

    PHRASES.forEach((_, index) => {
      if (index === 0) return;
      timers.current.push(
        window.setTimeout(() => setPhraseIndex(index), index * PHRASE_MS)
      );
    });

    timers.current.push(
      window.setTimeout(() => {
        const el = document.getElementById('home-logo');
        const rect = el?.getBoundingClientRect();

        if (rect) {
          setLogoRect({
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          });
        } else {
          const width = Math.min(360, window.innerWidth * 0.8);
          const height = width / 2.079;
          setLogoRect({
            left: (window.innerWidth - width) / 2,
            top: (window.innerHeight - height) / 2,
            width,
            height,
          });
        }

        setLogoVisible(true);
        setPhase('logo');
      }, PHRASES.length * PHRASE_MS)
    );

    return clearTimers;
  }, [visible, phase]);

  // Dibujo del logo: se posiciona exactamente sobre el logo real del home.
  useEffect(() => {
    if (!visible || phase !== 'logo' || !logoVisible) return;

    const container = logoRef.current;
    if (!container) return;

    const svg = container.querySelector('svg');
    if (!svg) return;

    const paths = Array.from(svg.querySelectorAll('path')) as SVGPathElement[];
    const letters = paths.filter((path) =>
      (path.getAttribute('style') || '').includes('fill:#fff')
    );

    if (letters.length === 0) {
      setPhase('fading');
      return;
    }

    // Escala real (px por unidad de path) para dejar el trazo fino.
    const ctm = letters[0].getScreenCTM();
    const scale = ctm
      ? Math.sqrt(ctm.a * ctm.a + ctm.b * ctm.b)
      : 1;
    const strokeWidth = scale > 0 ? 1.5 / scale : 1.5;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setPhase('fading'),
      });

      letters.forEach((path, index) => {
        const length = path.getTotalLength();

        path.style.fill = 'transparent';
        path.style.stroke = '#ffffff';
        path.style.strokeWidth = `${strokeWidth}`;
        path.style.strokeLinecap = 'round';
        path.style.strokeLinejoin = 'round';
        path.style.strokeDasharray = `${length}`;
        path.style.strokeDashoffset = `${length}`;
        path.style.strokeOpacity = '1';

        tl.to(
          path,
          { strokeDashoffset: 0, duration: 0.75, ease: 'power2.inOut' },
          index * 0.08
        );
      });

      const drawEnd = Math.max(0.75, (letters.length - 1) * 0.08 + 0.75);

      tl.to(
        letters,
        { fill: '#ffffff', duration: 0.5, ease: 'power2.out' },
        drawEnd - 0.1
      );
      tl.to(
        letters,
        { strokeOpacity: 0, duration: 0.3, ease: 'power1.out' },
        drawEnd + 0.4
      );
    }, container);

    return () => ctx.revert();
  }, [visible, phase, logoVisible, logoRect]);

  // Fade final
  useEffect(() => {
    if (phase !== 'fading') return;
    const timer = window.setTimeout(() => {
      setVisible(false);
      markIntroComplete();
    }, FADE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const skip = () => {
    clearTimers();
    setPhase('fading');
  };

  if (!visible) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#0a0a0a] px-6"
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

      {logoVisible ? (
        <div
          ref={logoRef}
          className="[&>svg]:h-full [&>svg]:w-full"
          style={{
            position: 'fixed',
            left: logoRect?.left ?? 0,
            top: logoRect?.top ?? 0,
            width: logoRect?.width ?? 0,
            height: logoRect?.height ?? 0,
          }}
          dangerouslySetInnerHTML={{ __html: logoLettersRaw }}
        />
      ) : (
        <div className="relative flex min-h-[220px] w-full max-w-2xl items-center justify-center text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={`phrase-${phraseIndex}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="font-display text-xl leading-relaxed text-white/85 sm:text-3xl"
            >
              {PHRASES[phraseIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
};
