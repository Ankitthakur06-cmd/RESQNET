import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: false,
    hookTimeout: 20000,
    testTimeout: 20000,
    fileParallelism: false, // shared live Postgres DB + per-file table truncation must not race across files
    exclude: ["**/node_modules/**", "**/dist/**"],
  },
});
