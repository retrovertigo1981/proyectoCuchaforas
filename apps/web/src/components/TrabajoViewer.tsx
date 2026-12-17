import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { IMAGEN_FALLBACK } from '@/utils/imageFallback';

interface TrabajoViewerProps {
  abierta: boolean;
  imagenes: string[];
  index: number;
  nombre: string;
  disciplina?: string;
  onClose: () => void;
}

/**
 * Visor de una obra a tamaño de pantalla.
 *
 * Deliberadamente mínimo: sin zoom, sin flechas ni miniaturas. Solo la imagen
 * sin recorte, el nombre de la pieza y un botón para cerrar.
 */
export const TrabajoViewer = ({
  abierta,
  imagenes,
  index,
  nombre,
  disciplina,
  onClose,
}: TrabajoViewerProps) => {
  const reduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  const imagen = imagenes[index];
  const numero = String(index + 1).padStart(2, '0');
  const pie = [`Pieza ${numero}`, disciplina].filter(Boolean).join(' · ');

  useEffect(() => {
    if (!abierta) {
      return;
    }

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflowAnterior;
      previouslyFocused.current?.focus();
    };
  }, [abierta, onClose]);

  if (!imagen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {abierta && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Trabajo ${index + 1} de ${nombre}`}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.15, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex flex-col overflow-hidden bg-background/95 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-6"
          >
            <p className="text-sm font-medium text-foreground">{pie}</p>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
            <motion.figure
              onClick={(event) => event.stopPropagation()}
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' }}
              className="flex max-h-full flex-col items-center"
            >
              <img
                src={imagen}
                alt={`Vista ampliada: Trabajo ${index + 1} de ${nombre}`}
                decoding="async"
                className="max-h-[80vh] max-w-full rounded-lg border border-border bg-card object-contain shadow-2xl"
                onError={(event) => {
                  event.currentTarget.src = IMAGEN_FALLBACK;
                }}
              />
              <figcaption className="mt-4 text-center text-sm text-muted-foreground">
                {nombre}
              </figcaption>
            </motion.figure>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
