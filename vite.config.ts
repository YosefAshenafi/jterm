/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// @ts-expect-error process is a nodejs global
const host = process.env.TAURI_DEV_HOST;

export default defineConfig(async () => ({
  plugins: [react()],

  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      ignored: ["**/src-tauri/**"],
    },
  },

  test: {
    environment: "jsdom",
    // Node 25+ ships its own localStorage global (undefined without
    // --localstorage-file), which hides the jsdom one. Turn it off in tests.
    // @ts-expect-error process is a nodejs global
    execArgv: Number(process.versions.node.split(".")[0]) >= 22 ? ["--no-experimental-webstorage"] : [],
  },
}));
