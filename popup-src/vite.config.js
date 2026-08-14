import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./", // extension pages load via chrome-extension://, so paths must be relative
  build: {
    outDir: "../extension/popup",
    emptyOutDir: true,
  },
});
