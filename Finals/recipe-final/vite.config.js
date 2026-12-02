import process from "node:process";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Reads .env.local on YOUR computer. The "" means "load every variable,
  // not just VITE_ ones", so UNSPLASH_KEY is available here but is never
  // sent to the browser.
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        // Any request the app makes to /unsplash/... is forwarded by the Vite
        // dev server to https://api.unsplash.com/..., with the key added here.
        "/unsplash": {
          target: "https://api.unsplash.com",
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/unsplash/, ""),
          headers: {
            Authorization: `Client-ID ${env.UNSPLASH_KEY}`,
          },
        },
      },
    },
  };
});
