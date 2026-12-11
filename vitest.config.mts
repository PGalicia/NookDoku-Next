import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'next/image': fileURLToPath(new URL('./src/test/nextImageMock.tsx', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/types/**'],
      // Keep the game logic covered while it is refactored.
      thresholds: {
        'src/lib/**': { lines: 100, branches: 95 },
        // Lower until the unused client-side API fetch (villagersSlice) and the unused
        // updatePlayerScore/updateCurrentGameMaxScore reducers are removed; then raise to 95/90.
        'src/redux/features/**': { lines: 85, branches: 80 },
        'src/utilities/**': { lines: 100, branches: 100 },
      },
    },
  },
})
