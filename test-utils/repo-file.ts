import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

/** The repo's root directory. */
export const root = join(dirname(fileURLToPath(import.meta.url)), "..")

/** Reads a file by its path from the repo's root, as text. */
export const read = (path: string) => readFileSync(join(root, path), "utf8")
