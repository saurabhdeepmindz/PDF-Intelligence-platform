/** Jest settings for the back end. Tests sit beside the code as *.spec.ts (Standard section 10). */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/apps', '<rootDir>/libs'],
  testRegex: '.*\\.spec\\.ts$',
  moduleNameMapper: {
    '^@pdf/security$': '<rootDir>/libs/security/src/index.ts',
    '^@pdf/identity$': '<rootDir>/libs/identity/src/index.ts',
    '^@pdf/audit-analytics$': '<rootDir>/libs/audit-analytics/src/index.ts',
    '^@pdf/common$': '<rootDir>/libs/common/src/index.ts',
  },
  transform: { '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.json' }] },
};
