/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PARENT_ORIGIN?: string;
  readonly VITE_COPILOT_RUNTIME_URL?: string;
  readonly VITE_COPILOT_PUBLIC_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}


