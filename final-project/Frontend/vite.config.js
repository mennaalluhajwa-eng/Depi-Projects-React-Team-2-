import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig({
  plugins: [react(), viteStaticCopy({
    targets: ["cmaps", "standard_fonts", "wasm", "iccs"].map((dir) => ({
      src: `node_modules/pdfjs-dist/${dir}`,
      dest: "pdf-assets",
    })),
  })],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  server: { port: 5173 },
});
