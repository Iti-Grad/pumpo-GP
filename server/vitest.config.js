import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        include: ["tests/**/*.test.js"],
        clearMocks: true,
        mockReset: true,
        restoreMocks: true,
        coverage: {
            provider: "v8",
            include: ["controllers/**", "services/**", "routes/**", "utils/**", "middleware/**"],
        },
    },
});
