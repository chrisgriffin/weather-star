import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"
import { analytics } from "./app/analytics.ts"

export default defineConfig({
  // Relative, so the built page finds its files at any address: the Pages
  // project path today, a custom domain later.
  base: "./",
  // GA_MEASUREMENT_ID is set for Netlify's production builds only (netlify.toml).
  plugins: [react(), analytics(process.env.GA_MEASUREMENT_ID)],
  test: {
    environment: "jsdom",
    include: [
      "app/**/*.test.{ts,tsx}",
      "components/**/*.test.tsx",
      "test-utils/**/*.test.ts",
    ],
    globalSetup: ["./vitest.global-setup.ts"],
    setupFiles: ["./vitest.setup.ts"],
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
})
