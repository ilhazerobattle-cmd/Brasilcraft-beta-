/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BRASILCRAFT_FLAVOR?: 'pc' | 'mobile' | 'auto';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
