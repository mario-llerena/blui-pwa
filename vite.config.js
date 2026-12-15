import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// BASE_PATH: "/" en AWS Amplify o CloudFront; "/blui-pwa/" en GitHub Pages.
export default defineConfig({
  base: process.env.BASE_PATH || "/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/*.png"],
      manifest: {
        name: "blui. Portal del paciente",
        short_name: "blui.",
        description: "Tus citas, resultados, recetas y pagos en un solo lugar.",
        lang: "es-PE",
        theme_color: "#0070F3",
        background_color: "#EBF5FF",
        display: "standalone",
        orientation: "portrait",
        start_url: ".",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,woff2}"],
        runtimeCaching: [
          { // Datos de la API: red primero, caché si no hay conexión (modo offline real)
            urlPattern: ({ url }) => url.pathname.startsWith("/api/") || url.port === "4000",
            handler: "NetworkFirst",
            options: { cacheName: "blui-api", networkTimeoutSeconds: 4, expiration: { maxEntries: 100, maxAgeSeconds: 86400 } },
          },
        ],
      },
    }),
  ],
});
