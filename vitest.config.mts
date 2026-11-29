import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.js'],
          environment: 'node',
        },
      },
      {
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.js'],
          environment: 'node',
        },
      },
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      reportsDirectory: 'coverage',
      include: [
        'src/domain/**/*.js',
        'src/application/**/*.js',
        'src/interface-adapters/**/*.js',
        'src/frameworks/**/*.js',
      ],
      // The ports hold only JSDoc typedefs: they have no executable code, so
      // counting them would report a false 0% and dilute the real denominators.
      exclude: ['src/application/ports/**'],
      thresholds: {
        statements: 70,
        branches: 60,
        functions: 75,
        lines: 70,
      },
    },
  },
})
