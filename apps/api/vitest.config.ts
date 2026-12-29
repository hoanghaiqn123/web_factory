import { join } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Unit tests run in Node, which has no "cloudflare:workers". Preview.integration.test.ts uses a real Worker.
  resolve: { alias: { "cloudflare:workers": join(import.meta.dirname, "test/stubs/CloudflareWorkers.ts") } },
});
