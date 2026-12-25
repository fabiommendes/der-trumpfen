import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // Caminhos relativos: o site funciona em qualquer subpasta.
  base: "./",
  plugins: [
    svelte(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      workbox: { globIgnores: ["**/*{greek,cyrillic,vietnamese}*"], globPatterns: ["**/*.{js,css,html,svg,png,woff2}"] },
      manifest: {
        name: "Der Trumpfen",
        short_name: "Trumpfen",
        description: "Placar e regras do Der Trumpfen",
        lang: "pt-BR",
        display: "standalone",
        background_color: "#1b3a94",
        theme_color: "#1b3a94",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
