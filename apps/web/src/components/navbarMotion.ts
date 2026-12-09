export const containerLinksVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1, // Tiempo entre cada link
      delayChildren: 0.8, // Espera a que el panel lateral termine de entrar
    },
  },
} as const;

export const itemLinkVariants = {
  hidden: { x: 50, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'spring', // Cambiamos a resorte
      stiffness: 200, // Rigidez: cuánto "tira" el resorte
      damping: 7, // Amortiguación: cuánto tarda en detenerse (menos es más rebote)
      mass: 0.8, // Masa: lo hace sentir más ligero o pesado
    },
  },
} as const;
