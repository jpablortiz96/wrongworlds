import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "html"],
      include: [
        "src/core/**/*.ts",
        "src/scenarios/**/*.ts",
        "src/experience/adapters/**/*.ts",
        "src/experience/immersive/webgl-support.ts",
      ],
      exclude: ["src/**/*.test.ts", "src/**/types.ts"],
    },
  },
});
