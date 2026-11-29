/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly NEXT_PUBLIC_SUPABASE_URL?: string;
  readonly NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_COLLEGE_NAME?: string;
  readonly VITE_LIBRARY_NAME?: string;
  readonly VITE_LIBRARY_HOURS?: string;
  readonly VITE_LIBRARY_LOCATION?: string;
  readonly VITE_LIBRARY_EMAIL?: string;
  readonly VITE_LIBRARY_PHONE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
