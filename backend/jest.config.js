/** Jest settings for the back end. Tests sit beside the code as *.spec.ts (Standard section 10). */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/apps', '<rootDir>/libs'],
  testRegex: '.*\\.spec\\.ts$',
  // The first connection to the test database can take longer than the 5 s default on a busy machine; a slow set-up must not fail a database suite.
  testTimeout: 30000,
  moduleNameMapper: {
    '^@pdf/security$': '<rootDir>/libs/security/src/index.ts',
    '^@pdf/identity$': '<rootDir>/libs/identity/src/index.ts',
    '^@pdf/audit-analytics$': '<rootDir>/libs/audit-analytics/src/index.ts',
    '^@pdf/admin-console-api$': '<rootDir>/libs/admin-console-api/src/index.ts',
    '^@pdf/plans-usage$': '<rootDir>/libs/plans-usage/src/index.ts',
    '^@pdf/developer$': '<rootDir>/libs/developer/src/index.ts',
    '^@pdf/documents$': '<rootDir>/libs/documents/src/index.ts',
    '^@pdf/publishing$': '<rootDir>/libs/publishing/src/index.ts',
    '^@pdf/feedback$': '<rootDir>/libs/feedback/src/index.ts',
    '^@pdf/common$': '<rootDir>/libs/common/src/index.ts',
    '^@pdf/db$': '<rootDir>/libs/db/src/index.ts',
    '^@pdf/tenancy$': '<rootDir>/libs/tenancy/src/index.ts',
  },
  // The address of the throwaway test database (docker-compose.test.yml); empty means the database tests are skipped.
  globals: { TEST_DATABASE_URL: process.env.TEST_DATABASE_URL || '' },
  transform: { '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.json' }] },
};
