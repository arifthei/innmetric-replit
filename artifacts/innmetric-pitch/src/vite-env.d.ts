/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Same-origin path of the programme API. Defaults to `/api`. */
  readonly VITE_DEMO_API_BASE?: string;
  /** Local development only: enable the explicitly labelled earlier-model workspace. */
  readonly VITE_ENABLE_LEGACY_WORKSPACE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
