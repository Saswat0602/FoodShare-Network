module.exports = {
  root: true,
  extends: [
    '@react-native',
    '@typescript-eslint/recommended',
  ],
  plugins: ['@typescript-eslint'],
  rules: {
    // Custom rule to prevent repetitive if statements for URL parameters
    'no-restricted-syntax': [
      'error',
      {
        selector: 'IfStatement[test.operator="!="][test.right.value="undefined"] > ExpressionStatement > CallExpression[callee.property.name="append"]',
        message: 'Use ParamBuilder utility instead of repetitive if statements for URL parameters. See utils/paramBuilder.ts for examples.'
      }
    ],
    // Prevent multiple consecutive if statements with params.append
    'no-consecutive-if-params-append': [
      'error',
      {
        message: 'Multiple consecutive if statements with params.append detected. Use ParamBuilder utility instead.'
      }
    ],
    // Enforce consistent parameter building
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    'prefer-const': 'error',
    'no-var': 'error',
    'object-shorthand': 'error',
    'prefer-template': 'error',
  },
  overrides: [
    {
      files: ['**/services/**/*.ts'],
      rules: {
        // Stricter rules for service files
        'no-console': 'warn',
        '@typescript-eslint/no-explicit-any': 'error',
      }
    }
  ]
};
