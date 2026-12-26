// How the DTCG source becomes CSS. tokens/scripts/build-css.mjs hands Terrazzo
// the merged document and writes what the plugin emits to tokens/css/.
//
//   tokens/css/tokens.css   :root                 every token, light colors
//                           [data-theme="dark"]   dark colors
//
// A semantic token is `--ws-<id>`; a primitive is `--ws-primitive-<id>` only
// so build-css.mjs can find it, inline it and drop it. Primitives never ship.
// The prefix is one constant, in tokens/scripts/source.mjs.
import { RECOMMENDED_CONFIG } from "@terrazzo/parser"
import css from "@terrazzo/plugin-css"

import { PREFIX, PRIMITIVE_IDS, semantics } from "./tokens/scripts/source.mjs"

// The broadcast looks the same in both themes, so its colors have one value;
// every other semantic color has one per theme. tokens.test.mjs holds both.
const FIXED_COLORS = ["broadcast"]
const THEMED_COLORS = Object.keys(semantics.color)
  .filter(group => !FIXED_COLORS.includes(group))
  .map(group => `color.${group}.**`)
const variableName = token =>
  `--${PREFIX}-${PRIMITIVE_IDS.has(token.id) ? "primitive-" : ""}${token.id.replaceAll(".", "-")}`

/** @type {import("@terrazzo/parser").Config} */
export default {
  outDir: "./tokens/css/",
  lint: {
    rules: {
      ...RECOMMENDED_CONFIG,
      "core/consistent-naming": "error",
      "core/colorspace": ["error", { colorSpace: "srgb" }],
      "core/required-modes": [
        "error",
        { matches: [{ match: THEMED_COLORS, modes: ["light", "dark"] }] },
      ],
    },
  },
  plugins: [
    css({
      filename: "tokens.css",
      baseSelector: ":root",
      variableName,
      modeSelectors: [
        {
          mode: "dark",
          tokens: THEMED_COLORS,
          selectors: ['[data-theme="dark"]'],
        },
      ],
    }),
  ],
}
