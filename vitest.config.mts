import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\/(.*)$/, replacement: resolve(root, "$1") },
      // "server-only" throws outside a React Server Components build; tests run server code directly.
      { find: /^server-only$/, replacement: resolve(root, "tests/server-only-stub.ts") },
    ],
  },
  test: { include: ["tests/**/*.test.ts"], environment: "node" },
});
