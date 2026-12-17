import { defineConfig } from "vitest/config";

// Unit tests for the plain-TS core; kept apart from vite.config.ts so the
// Cloudflare plugin does not start a worker runtime for tests.
export default defineConfig({
  test: { include: ["shared/**/*.test.ts"] },
});
