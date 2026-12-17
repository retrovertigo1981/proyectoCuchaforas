import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import type { QueryClient } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import { Routes, Route } from 'react-router';
import Inicio from '@/pages/Inicio';
import Proyecto from '@/pages/Proyecto';
import Proceso from '@/pages/Proceso';
import Artesanas from '@/pages/Artesanas';
import ArtesanaDetailPage from '@/pages/ArtesanaDetailPage';
import Equipo from '@/pages/Equipo';
import Contacto from '@/pages/Contacto';
import NotFound from '@/pages/NotFound';

interface AppProps {
  queryClient: QueryClient;
}

const App = ({ queryClient }: AppProps) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg focus:outline-none"
      >
        Saltar al contenido principal
      </a>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/proyecto" element={<Proyecto />} />
        <Route path="/proceso" element={<Proceso />} />
        <Route path="/creadoras" element={<Artesanas />} />
        <Route path="/creadoras/:slug" element={<ArtesanaDetailPage />} />
        <Route path="/equipo" element={<Equipo />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
