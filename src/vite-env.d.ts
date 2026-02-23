/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GAME_SERVER: string;
  readonly VITE_GAME_CLIENT: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
