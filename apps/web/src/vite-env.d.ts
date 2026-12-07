/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_USE_MOCKS?: string;
  readonly VITE_HCAPTCHA_SITE_KEY?: string;
  readonly VITE_LIVE_CONTENT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
