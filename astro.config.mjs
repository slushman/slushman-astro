import { defineConfig } from "astro/config";
import tailwind from "@astrojs/tailwind";
import sitemap from "@astrojs/sitemap";
import mdx from "@astrojs/mdx";

// https://astro.build/config
export default defineConfig({
  site: "https://www.slushman.com",
  // Old offer pages. Only the Local Visibility Plan has its own page now.
  redirects: {
    "/services/get-found/google-business-profile": "/services/get-found/local-visibility-plan/",
    "/services/get-chosen/missed-call-text-back": "/services/get-chosen/",
    "/services/get-found/online-advertising": "/services/get-found/",
    "/services/get-found/content-marketing": "/services/get-found/",
    "/services/get-chosen/website-design": "/services/get-chosen/",
    "/services/get-chosen/website-maintenance": "/services/get-chosen/",
    "/services/get-chosen/ai-receptionist": "/services/get-chosen/",
    "/services/get-them-back/loyalty-program": "/services/get-them-back/",
    "/services/get-them-back/win-back-old-leads": "/services/get-them-back/",
  },
  integrations: [
    mdx(),
    sitemap(),
    tailwind({
      applyBaseStyles: false,
    }),
  ],
  markdown: {
    shikiConfig: {
      // High contrast theme: every token color passes WCAG AAA (7:1) on its background.
      theme: "github-dark-high-contrast",
      transformers: [
        {
          // The scrolling element is the <code>, so it needs to be keyboard focusable (WCAG 2.1.1).
          code(node) {
            node.properties.tabindex = 0;
          },
        },
      ],
    },
  },
  build: {
    inlineStylesheets: "auto",
  },
  vite: {
    build: {
      cssMinify: "lightningcss",
    },
  },
});
