// Vite sets `import.meta.env` at build time; this is the type side of the one
// flag the app reads. `DEV` is true under `npm run dev` and in tests, false in
// a build.
interface ImportMetaEnv {
  readonly DEV: boolean
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Media files imported by the app; Vite turns each into its served URL. */
declare module "*.webm" {
  const src: string
  export default src
}
declare module "*.mp4" {
  const src: string
  export default src
}
declare module "*.jpg" {
  const src: string
  export default src
}
declare module "*.mp3" {
  const src: string
  export default src
}
