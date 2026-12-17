import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://127.0.0.1:3117", reducedMotion: "reduce" },
  globalSetup: "./tests/start.ts",
  workers: 2,
  timeout: 90000,
});
