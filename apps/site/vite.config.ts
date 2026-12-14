import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

// The workspace packages (@atlas-gourmand/tokens, @atlas-gourmand/ui) are TypeScript and CSS
// Modules sources: Vite compiles them like the app's own files.
export default defineConfig({
  plugins: [reactRouter()],
  build: {
    // A font is never inlined into the CSS as a data: URI, however small its subset: the content
    // security policy loads faces from the site only (`font-src 'self'`), and a subset the page
    // doesn't use costs nothing as a file.
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
  },
});
