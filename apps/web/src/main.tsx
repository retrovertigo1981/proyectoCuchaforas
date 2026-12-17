import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { hydrate, type DehydratedState } from '@tanstack/react-query';
import './index.css';
import App from './App.tsx';
import { createQueryClient } from '@/lib/queryClient';
import { ScrollToTop } from '@/components/ScrollToTop.tsx';
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals';

declare global {
  interface Window {
    __QUERY_STATE__?: DehydratedState;
    __PRERENDER_PATH__?: string;
  }
}

const normalizePath = (pathname: string): string => {
  const trimmed = pathname.replace(/\/+$/, '');
  return trimmed || '/';
};

const queryClient = createQueryClient();

if (typeof window !== 'undefined' && window.__QUERY_STATE__) {
  hydrate(queryClient, window.__QUERY_STATE__);
}

const container = document.getElementById('root')!;

const app = (
  <StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <App queryClient={queryClient} />
    </BrowserRouter>
  </StrictMode>
);

const prerenderedPath = window.__PRERENDER_PATH__;
const canHydrate =
  container.hasChildNodes() &&
  Boolean(prerenderedPath) &&
  normalizePath(prerenderedPath ?? '') === normalizePath(window.location.pathname);

if (canHydrate) {
  hydrateRoot(container, app);
} else {
  if (container.hasChildNodes()) {
    container.innerHTML = '';
  }
  createRoot(container).render(app);
}

if (import.meta.env.DEV) {
  onCLS(console.log);
  onINP(console.log);
  onFCP(console.log);
  onLCP(console.log);
  onTTFB(console.log);
}
