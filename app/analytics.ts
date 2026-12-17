import type { HtmlTagDescriptor, Plugin, PluginOption } from "vite"

// Google Analytics, in the production build only: netlify.toml sets
// GA_MEASUREMENT_ID for the production context alone (chrisgriffin.io's GA4
// property, so the app's visits sit beside the main site's, split by
// hostname), and vite.config.ts hands it here. With no ID, as in a deploy
// preview, `npm run dev` or a local build, the page carries no tag at all.

const MEASUREMENT_ID = /^G-[A-Z0-9]+$/

const ANALYTICS_PLUGIN = "weather-star:analytics"

/** Google's gtag.js snippet for one GA4 measurement ID, as head tags. */
export function gtagTags(id: string): HtmlTagDescriptor[] {
  // The ID is written into the page as is, so anything but a GA4 ID is refused.
  if (!MEASUREMENT_ID.test(id)) {
    throw new Error(`Not a GA4 measurement ID: ${JSON.stringify(id)}`)
  }
  return [
    {
      tag: "script",
      attrs: {
        async: true,
        src: `https://www.googletagmanager.com/gtag/js?id=${id}`,
      },
      injectTo: "head",
    },
    {
      tag: "script",
      children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${id}")`,
      injectTo: "head",
    },
  ]
}

/** Adds the gtag.js snippet to the page's head when given an ID. */
export function analytics(id: string | undefined): Plugin {
  return {
    name: ANALYTICS_PLUGIN,
    transformIndexHtml: () => (id ? gtagTags(id) : []),
  }
}

/**
 * Turns the plugin off wherever it sits in a plugin list, however nested, for
 * the Storybook (.storybook/main.ts), which reads vite.config.ts too.
 */
export function withoutAnalytics(plugin: PluginOption): PluginOption {
  if (Array.isArray(plugin)) return plugin.map(withoutAnalytics)
  return plugin && "name" in plugin && plugin.name === ANALYTICS_PLUGIN
    ? false
    : plugin
}
