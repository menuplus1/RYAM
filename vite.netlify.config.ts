import vinext from "vinext";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

// Netlify uses Nitro's adapter. Keep this configuration isolated from the
// Cloudflare/Sites build so the two platform plugins never share one build.
export default defineConfig({
  plugins: [vinext(), nitro()],
  resolve: {
    // Vite's multi-environment CSS resolver sees Tailwind's package import
    // before PostCSS expands it. Point that import at the package stylesheet.
    alias: {
      tailwindcss: fileURLToPath(
        new URL("./node_modules/tailwindcss/index.css", import.meta.url),
      ),
    },
  },
});
