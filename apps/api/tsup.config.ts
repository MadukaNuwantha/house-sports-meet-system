import { defineConfig } from "tsup";

// Bundles the API and the workspace packages (@hss/*, which ship TypeScript source) into one file.
// esbuild does not emit decorator metadata, so every injected class uses an explicit @Inject(...).
export default defineConfig({
  entry: ["src/main.ts"],
  format: ["esm"],
  target: "node24",
  platform: "node",
  clean: true,
  sourcemap: true,
  noExternal: [/^@hss\//],
});
