// Sahibi: Akif (C) — yalnızca gerçek modelle ölçüm için (npx vitest run --config degerlendirme/vitest.config.mts)
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["degerlendirme/**/*.test.ts"],
    environment: "node",
    testTimeout: 20 * 60 * 1000,
  },
});
