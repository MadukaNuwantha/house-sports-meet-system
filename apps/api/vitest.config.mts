import { defineConfig } from "vitest/config";
// esbuild (used by vitest) drops decorator metadata, so providers are injected with explicit @Inject.
export default defineConfig({ test: { include: ["test/**/*.test.ts"] } });
