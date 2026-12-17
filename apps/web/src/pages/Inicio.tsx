import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Link, useNavigate } from 'react-router';
import { useRef, useState, useCallback, useEffect } from 'react';
import { Howl } from 'howler';
import { Volume2, VolumeX } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Seo } from '@/components/Seo';
import { getMetaForPath } from '@/seo/meta';
import { useMobile } from '@/hooks/useMobile';
import logoLetters from '@/assets/img/cuchaforas_logo_letters.svg';

const AUDIO_SRC = '/sonidos/Voz_cuchaforas.mp3';
const INVITE_TIMEOUT_MS = 10000;
const PAGE_META = getMetaForPath('/');

const Inicio = () => {
  const navigate = useNavigate();
  const isMobile = useMobile(431);
  const welcomeSoundRef = useRef<Howl | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioLoaded, setAudioLoaded] = useState(false);
  const [anyMenuOpen, setAnyMenuOpen] = useState(false);

  const prefersReducedMotion = useReducedMotion();
  const [hintVisible, setHintVisible] = useState(true);
  const [showInvite, setShowInvite] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      sessionStorage.getItem('audio_interacted') !== 'true' &&
      sessionStorage.getItem('audio_invite_dismissed') !== 'true'
    );
  });
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('intro_complete') === 'true';
  });

  const hideTimerRef = useRef<number | null>(null);
  const remainingRef = useRef(INVITE_TIMEOUT_MS);
  const startedAtRef = useRef(0);

  const hasInteractedRef = useRef(
    typeof window !== 'undefined' &&
      sessionStorage.getItem('audio_interacted') === 'true'
  );

  const inviteReady =
    showInvite &&
    hintVisible &&
    introDone &&
    audioLoaded &&
    !isPlaying &&
    !anyMenuOpen &&
    !hasInteractedRef.current;

  const iconTextVariants = {
    initial: {
      opacity: 0,
      x: 20,
    },
    hover: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.3, ease: 'easeOut' as const },
    },
  } as const;

  const iconVariants = {
    initial: {
      color: '#FFFFFF',
    },
    hover: {
      color: '#c4c4c4',
      transition: { duration: 0.2 },
    },
  } as const;

  const initAudio = useCallback(() => {
    if (welcomeSoundRef.current) return;

    welcomeSoundRef.current = new Howl({
      src: [AUDIO_SRC],
      volume: 0.5,
      preload: true,
      html5: true,
      autoplay: false,
      loop: true,
      onload: () => {
        setAudioLoaded(true);
      },
      onloaderror: (_id, error) => {
        console.error('Error cargando audio:', error);
      },
      onplay: () => {
        setIsPlaying(true);
      },
      onpause: () => {
        setIsPlaying(false);
      },
      onend: () => {
        setIsPlaying(false);
      },
    });
  }, []);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const dismissInvite = useCallback(() => {
    clearHideTimer();
    setShowInvite(false);
    setHintVisible(false);
    sessionStorage.setItem('audio_invite_dismissed', 'true');
  }, [clearHideTimer]);

  const startHideTimer = useCallback(
    (ms: number) => {
      clearHideTimer();
      startedAtRef.current = Date.now();
      hideTimerRef.current = window.setTimeout(() => {
        hideTimerRef.current = null;
        dismissInvite();
      }, ms);
    },
    [clearHideTimer, dismissInvite]
  );

  const toggleAudio = useCallback(() => {
    initAudio();

    if (!welcomeSoundRef.current) return;

    hasInteractedRef.current = true;
    sessionStorage.setItem('audio_interacted', 'true');
    clearHideTimer();
    setShowInvite(false);
    setHintVisible(false);

    if (welcomeSoundRef.current.playing()) {
      welcomeSoundRef.current.pause();
      setIsPlaying(false);
    } else {
      welcomeSoundRef.current.play();
      setIsPlaying(true);
    }
  }, [initAudio, clearHideTimer]);

  const pauseInvite = useCallback(() => {
    if (!inviteReady) return;
    remainingRef.current = Math.max(
      0,
      remainingRef.current - (Date.now() - startedAtRef.current)
    );
    clearHideTimer();
  }, [inviteReady, clearHideTimer]);

  const resumeInvite = useCallback(() => {
    if (!inviteReady) return;
    if (remainingRef.current <= 0) {
      dismissInvite();
      return;
    }
    startHideTimer(remainingRef.current);
  }, [inviteReady, startHideTimer, dismissInvite]);

  useEffect(() => {
    initAudio();
  }, [initAudio]);

  useEffect(() => {
    if (introDone) return;

    const handleIntroComplete = () => setIntroDone(true);
    window.addEventListener('cuchaforas:intro-complete', handleIntroComplete);

    // Cubre el caso en que el intro ya terminó antes de montar este listener.
    const fallback = window.setTimeout(() => {
      if (localStorage.getItem('intro_complete') === 'true') {
        setIntroDone(true);
      }
    }, 300);

    return () => {
      window.removeEventListener('cuchaforas:intro-complete', handleIntroComplete);
      window.clearTimeout(fallback);
    };
  }, [introDone]);

  useEffect(() => {
    if (!inviteReady) return;
    startHideTimer(remainingRef.current);
    return clearHideTimer;
  }, [inviteReady, startHideTimer, clearHideTimer]);

  useEffect(() => {
    return () => {
      if (welcomeSoundRef.current) {
        welcomeSoundRef.current.pause();
        welcomeSoundRef.current.unload();
        welcomeSoundRef.current = null;
      }
    };
  }, []);

  return (
    <div
      id="main-content"
      className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-[#0a0a0a]"
    >
      <Seo meta={PAGE_META} />
      <LoadingScreen />
      <motion.img
        src="/cuchaforas_home_image.webp"
        alt=""
        aria-hidden="true"
        initial={{ scale: 1 }}
        animate={{ scale: 1.5 }}
        transition={{
          duration: 40,
          ease: 'linear',
          repeat: Infinity,
          repeatType: 'reverse',
        }}
        className="absolute inset-0 h-full w-full object-cover brightness-[0.6]"
      />
      <Navbar onMenuStateChange={setAnyMenuOpen} />

      <motion.button
        type="button"
        className={`group absolute flex items-center ${anyMenuOpen ? 'hidden' : ''} ${isMobile ? 'top-36 right-8' : 'top-[150px] right-10'} z-40 before:absolute before:-inset-3 before:content-['']`}
        initial="initial"
        whileHover="hover"
        onClick={toggleAudio}
        onMouseEnter={pauseInvite}
        onMouseLeave={resumeInvite}
        onFocus={pauseInvite}
        onBlur={resumeInvite}
        onKeyDown={(event) => {
          if (event.key === 'Escape') dismissInvite();
        }}
        aria-label={isPlaying ? 'Silenciar audio' : 'Activar sonido'}
        aria-pressed={isPlaying}
      >
        <AnimatePresence>
          {inviteReady && (
            <motion.span
              key="audio-invite"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                transition: { duration: prefersReducedMotion ? 0 : 0.25 },
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.6, delay: 0.9, ease: 'easeOut' }
              }
              className="pointer-events-auto absolute right-8 top-1/2 -translate-y-1/2 whitespace-nowrap pr-2 text-right font-display text-sm text-white/85 [text-shadow:0_1px_8px_rgba(0,0,0,0.65)]"
            >
              <span className="group-hover:hidden">Escucha la bienvenida</span>
              <span className="hidden text-white group-hover:inline">
                Activar sonido
              </span>
            </motion.span>
          )}
        </AnimatePresence>

        {!inviteReady && (
          <motion.span
            variants={iconTextVariants}
            className="pointer-events-none absolute right-8 whitespace-nowrap pr-2 text-white"
          >
            {isPlaying ? 'Silenciar' : 'Activar sonido'}
          </motion.span>
        )}

        {inviteReady && prefersReducedMotion === false && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <motion.span
              aria-hidden="true"
              className="block h-14 w-14 rounded-full border border-brand-mustard-light"
              initial={{ opacity: 0.45, scale: 0.85 }}
              animate={{ opacity: [0.45, 0], scale: [0.85, 1.55] }}
              transition={{
                duration: 2.2,
                repeat: 1,
                repeatDelay: 0.25,
                ease: 'easeOut',
              }}
            />
          </span>
        )}

        <motion.div variants={iconVariants}>
          {isPlaying ? <Volume2 size={30} /> : <VolumeX size={30} />}
        </motion.div>
      </motion.button>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-4 pt-14">
        <img
          id="home-logo"
          src={logoLetters}
          alt="Logo Cucháforas"
          className="mx-auto mb-3"
          style={{
            width: 'clamp(180px, min(34vw, 44vh), 440px)',
          }}
        />

        <h1 className="mb-3 max-w-md text-center font-display text-sm font-normal leading-relaxed text-white/80 sm:text-base">
          Cartografía artística de mujeres que crean y crían en Chile.
        </h1>

        <p className="sr-only">
          Cucháforas es una cartografía artística digital que reúne historias,
          obras y oficios de mujeres artesanas de Chile que crean y crían.
        </p>

        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/creadoras/')}
          className="relative group"
        >
          <div
            className="relative flex items-center justify-center rounded-full border-2 border-brand-mustard-light px-4 py-2 text-center font-display text-sm font-bold text-background shadow-2xl transition-colors hover:bg-brand-mustard-light sm:text-base"
            style={{
              width: 'clamp(120px, 19vh, 164px)',
              height: 'clamp(120px, 19vh, 164px)',
            }}
          >
            <span>Explorar la Cartografía</span>
          </div>
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-4"
        >
          <Link
            to="/proyecto/"
            className="group inline-flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/75 transition-colors hover:text-white sm:text-sm"
          >
            Conoce el proyecto
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default Inicio;
