import { execFileSync } from "node:child_process"

// tokens/css/tokens.css is generated and gitignored, and several tests read
// it, so every vitest run builds it first: a bare `npx vitest run` passes on a
// fresh checkout as well as `npm test` does (#127).
export default function buildTokens() {
  execFileSync(process.execPath, ["tokens/scripts/build-css.mjs"], {
    stdio: "inherit",
  })
}
