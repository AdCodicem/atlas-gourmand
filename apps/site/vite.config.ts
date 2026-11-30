import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

// The workspace packages (@atlas-gourmand/tokens, @atlas-gourmand/ui) are TypeScript and CSS
// Modules sources: Vite compiles them like the app's own files.
export default defineConfig({
  plugins: [reactRouter()],
});
