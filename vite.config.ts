import { reactRouter } from "@react-router/dev/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tailwindcss(),
    reactRouter(),
    tsconfigPaths(),
  ],
  // Pre-bundle client deps up front so Vite never re-optimises mid-session
  // (which loads a second copy of React and breaks hooks in dev).
  optimizeDeps: {
    include: ["lucide-react", "leaflet"],
  },
});
