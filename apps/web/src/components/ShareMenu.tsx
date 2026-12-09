import { motion } from 'framer-motion';
import { Facebook, Instagram, Link2, Share2, X } from 'lucide-react';
import { toast } from 'sonner';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import {
  containerLinksVariants,
  itemLinkVariants,
} from '@/components/navbarMotion';

const SHARE_TEXT =
  'Cucháforas — Cartografía artística de mujeres que crean y crían en Chile.';
const FALLBACK_URL = 'https://proyectocuchaforas.cl';

const getCurrentUrl = () =>
  typeof window !== 'undefined' ? window.location.href : FALLBACK_URL;

interface ShareMenuProps {
  onClose: () => void;
}

const rowClassName =
  'group flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-mustard';

const iconClassName =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-brand-mustard group-hover:text-black';

export const ShareMenu = ({ onClose }: ShareMenuProps) => {
  const url = getCurrentUrl();
  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${url}`)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  const copyLink = async (description: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      toast('Enlace copiado', { description });
      onClose();
    } catch {
      toast('No se pudo copiar el enlace', {
        description: 'Copia la URL desde la barra del navegador.',
      });
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;

    try {
      await navigator.share({
        title: 'Cucháforas',
        text: SHARE_TEXT,
        url,
      });
      onClose();
    } catch (error) {
      if ((error as DOMException)?.name !== 'AbortError') {
        toast('No se pudo abrir el menú para compartir');
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col px-5 pb-8 pt-16 text-white">
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar compartir"
        autoFocus
        className="absolute right-4 top-4 rounded-full p-1 text-white/70 transition-colors hover:text-brand-mustard focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-mustard"
      >
        <X size={26} />
      </button>

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4, ease: 'easeOut' }}
      >
        <h2 className="font-display text-2xl font-semibold">Compartir</h2>
        <p className="mt-2 text-sm leading-relaxed text-white/60">
          Ayúdanos a difundir la Cartografía.
        </p>
      </motion.div>

      <motion.div
        className="mt-6 space-y-1.5"
        variants={containerLinksVariants}
        initial="hidden"
        animate="visible"
      >
        {canNativeShare && (
          <motion.div variants={itemLinkVariants} className="mb-3">
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-mustard-light px-4 py-3 text-sm font-semibold text-black transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-mustard"
            >
              <Share2 className="h-4 w-4" />
              Compartir desde el dispositivo
            </button>
          </motion.div>
        )}

        <motion.div variants={itemLinkVariants}>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className={rowClassName}
          >
            <span className={iconClassName}>
              <WhatsAppIcon className="h-5 w-5" />
            </span>
            <span className="font-display text-sm font-medium">WhatsApp</span>
          </a>
        </motion.div>

        <motion.div variants={itemLinkVariants}>
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className={rowClassName}
          >
            <span className={iconClassName}>
              <Facebook className="h-5 w-5" />
            </span>
            <span className="font-display text-sm font-medium">Facebook</span>
          </a>
        </motion.div>

        <motion.div variants={itemLinkVariants}>
          <button
            type="button"
            onClick={() =>
              copyLink('Pégalo en tu historia de Instagram.')
            }
            className={rowClassName}
          >
            <span className={iconClassName}>
              <Instagram className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="font-display block text-sm font-medium">
                Instagram
              </span>
              <span className="block text-[11px] leading-snug text-white/55">
                Copia el enlace para tu historia
              </span>
            </span>
          </button>
        </motion.div>

        <motion.div variants={itemLinkVariants}>
          <button
            type="button"
            onClick={() => copyLink('Compártelo donde quieras.')}
            className={rowClassName}
          >
            <span className={iconClassName}>
              <Link2 className="h-5 w-5" />
            </span>
            <span className="font-display text-sm font-medium">
              Copiar enlace
            </span>
          </button>
        </motion.div>
      </motion.div>

      <p className="mt-auto pt-8 text-[11px] leading-relaxed text-white/50">
        Instagram no permite compartir enlaces desde la web; el botón copia la
        URL para que la pegues en tu historia.
      </p>
    </div>
  );
};
