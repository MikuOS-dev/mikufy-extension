module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.js'],
  setupFiles: ['<rootDir>/tests/setup.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/newtab/newtab.js', '!src/popup/popup.js', '!src/options/options.js'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov']
};
