import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Instagram, Menu, Share2, X } from 'lucide-react';
import { useClickOutside } from '@/hooks/useClickOutside';
import { useMobile } from '@/hooks/useMobile';
import { ShareMenu } from '@/components/ShareMenu';
import { BloggerIcon } from '@/components/icons/BloggerIcon';
import {
  containerLinksVariants,
  itemLinkVariants,
} from '@/components/navbarMotion';
import logo from '@/assets/img/cuchaforas_logo_rojo.svg';

const navigation = [
  { name: 'Inicio', href: '/' },
  { name: 'El Proyecto', href: '/proyecto/' },
  { name: 'El Proceso', href: '/proceso/' },
  { name: 'Las Creadoras', href: '/creadoras/' },
  { name: 'Quiénes Somos', href: '/equipo/' },
  { name: 'Contacto', href: '/contacto/' },
];

interface NavbarProps {
  onMenuStateChange?: (isOpen: boolean) => void;
}

export const Navbar = ({ onMenuStateChange }: NavbarProps = {}) => {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [socialOpen, setSocialOpen] = useState<boolean>(false);
  const location = useLocation();
  const isMobile = useMobile(431);

  useEffect(() => {
    onMenuStateChange?.(menuOpen || socialOpen);
  }, [menuOpen, socialOpen, onMenuStateChange]);
  const textVariants = {
    initial: {
      opacity: 0,
      x: 20,
    },
    hover: {
      opacity: 1,
      x: 0,
      color: '#c4c4c4',
      transition: { duration: 0.3, ease: 'easeOut' as const },
    },
  } as const;

  const iconVariants = {
    initial: {
      color: '#FFFFFF',
    },
    hover: {
      color: '#c4c4c4', // Color más claro en hover
      transition: { duration: 0.2 },
    },
  } as const;

  const menuRef = useRef<HTMLDivElement>(null);
  const socialRef = useRef<HTMLDivElement>(null);
  const shareTriggerRef = useRef<HTMLButtonElement>(null);

  const closeSocial = useCallback(() => {
    setSocialOpen(false);
    window.requestAnimationFrame(() => shareTriggerRef.current?.focus());
  }, []);

  // Usamos el hook pasando la ref y la acción
  useClickOutside(menuRef, () => setMenuOpen(false));
  useClickOutside(socialRef, closeSocial);

  useEffect(() => {
    if (!menuOpen && !socialOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (socialOpen) {
        closeSocial();
      } else {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, socialOpen, closeSocial]);

  return (
    <div className=" min-w-screen h-20 flex justify-end z-50 p-5">
      <div
        className={`absolute flex flex-col items-end gap-6 z-[50] ${isMobile ? 'top-10 right-8' : 'top-10 right-10'}`}
      >
        {/* Botón de Menú */}
        <motion.button
          className={` flex items-center ${menuOpen || socialOpen ? 'hidden' : 'block'}`}
          initial="initial"
          whileHover="hover"
          onClick={() => {
            setMenuOpen(true);
          }}
        >
          <motion.span
            variants={textVariants}
            className="text-white pr-2 pointer-events-none absolute right-8 whitespace-nowrap"
          >
            Menú
          </motion.span>
          <motion.div variants={iconVariants}>
            <Menu size={30} />
          </motion.div>
        </motion.button>

        {/* Botón de Compartir */}
        <motion.button
          ref={shareTriggerRef}
          type="button"
          className={`flex items-center ${menuOpen || socialOpen ? 'hidden' : 'block'}`}
          initial="initial"
          whileHover="hover"
          onClick={() => {
            setSocialOpen(true);
          }}
          aria-haspopup="dialog"
          aria-expanded={socialOpen}
          aria-controls="share-panel"
        >
          <motion.span
            variants={textVariants}
            className="text-white pr-2 pointer-events-none absolute right-8 whitespace-nowrap"
          >
            Compartir
          </motion.span>
          <motion.div variants={iconVariants}>
            <Share2 size={30} />
          </motion.div>
        </motion.button>
      </div>

      {/* Menu Desplegable */}

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            initial={{ right: -500 }}
            animate={{ right: 0 }}
            exit={{ right: -500 }}
            transition={{
              duration: 0.6,
            }}
            className={`fixed top-0 right-0 z-[60] flex min-h-screen w-96 flex-col ${
              isMobile ? 'bg-black' : 'bg-black/50'
            } shadow-2xl overflow-y-auto`}
          >
            <div className="relative w-full mb-5">
              <button
                type="button"
                aria-label="Cerrar menú"
                className="absolute top-4 right-4"
                onClick={() => setMenuOpen(false)}
              >
                <X
                  size={32}
                  className="text-white hover:text-brand-mustard transition-colors duration-300"
                />
              </button>
            </div>

            <motion.div
              className="flex justify-center p-6"
              initial={{ y: -200 }}
              animate={{ y: 0 }}
              transition={{
                duration: 0.9,
                ease: 'easeOut',
              }}
            >
              <img
                src={logo}
                alt="Logo Cucháforas"
                className="w-20 h-20 rounded-full"
              />
            </motion.div>

            <motion.div
              className="px-4 py-4 space-y-1"
              variants={containerLinksVariants}
              initial="hidden"
              animate="visible"
            >
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <motion.div key={item.name} variants={itemLinkVariants}>
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex gap-5 items-center justify-end px-4 py-3 text-base font-medium rounded-md transition-colors ${
                        isActive
                          ? 'bg-white/10 text-white'
                          : 'text-white hover:bg-white/10 hover:text-white/70'
                      }`}
                    >
                      {item.name}

                      <div className="bg-brand-purple-dark w-3 h-3 rounded-full"></div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 1.4, ease: 'easeOut' }}
              className="mt-auto flex flex-col items-center gap-3 pb-8 pt-10"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/40">
                Síguenos
              </p>
              <div className="flex items-center gap-4">
                <a
                  href="https://www.instagram.com/proyectocuchaforas/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram de Cucháforas"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-brand-mustard hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-mustard"
                >
                  <Instagram className="h-5 w-5" />
                </a>
                <a
                  href="https://cuchaforasbitacora.blogspot.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Blog de Cucháforas"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-brand-mustard hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-mustard"
                >
                  <BloggerIcon className="h-5 w-5" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Panel de compartir */}

      <AnimatePresence>
        {socialOpen && (
          <motion.div
            ref={socialRef}
            id="share-panel"
            role="dialog"
            aria-label="Compartir"
            initial={{ right: -500 }}
            animate={{ right: 0 }}
            exit={{ right: -500 }}
            transition={{
              duration: 0.6,
            }}
            className={`fixed top-0 right-0 z-[60] min-h-screen w-72 overflow-y-auto shadow-2xl sm:w-80 ${
              isMobile ? 'bg-black' : 'bg-black/85 backdrop-blur-md'
            }`}
          >
            <ShareMenu onClose={closeSocial} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
