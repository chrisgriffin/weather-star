// Vite sets `import.meta.env` at build time; this is the type side of the one
// flag the app reads. `DEV` is true under `npm run dev` and in tests, false in
// a build.
interface ImportMetaEnv {
  readonly DEV: boolean
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
