import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['server/pruebas/*.test.ts'],
    globalSetup: 'server/pruebas/postgres.ts',
    testTimeout: 20_000,
    hookTimeout: 40_000,
  },
});
