// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import security from 'eslint-plugin-security';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['eslint.config.mjs', 'dist/**', 'node_modules/**', 'coverage/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  // Security plugin configuration
  security.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      ecmaVersion: 5,
      sourceType: 'module',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      // TypeScript rules
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',

      // Security rules - Enhanced configuration
      'security/detect-object-injection': 'warn', // Warns about potential object injection
      'security/detect-non-literal-regexp': 'warn', // Detects dynamically constructed regexes
      'security/detect-non-literal-require': 'error', // Prevents dynamic requires
      'security/detect-non-literal-fs-filename': 'warn', // Warns about dynamic file paths
      'security/detect-eval-with-expression': 'error', // Blocks eval usage
      'security/detect-pseudoRandomBytes': 'warn', // Warns about weak random generation
      'security/detect-possible-timing-attacks': 'warn', // Detects potential timing attacks
      'security/detect-unsafe-regex': 'error', // Blocks ReDoS vulnerable regexes
      'security/detect-buffer-noassert': 'error', // Prevents unsafe buffer operations
      'security/detect-child-process': 'warn', // Warns about child process usage
      'security/detect-disable-mustache-escape': 'error', // Prevents XSS in templates
      'security/detect-no-csrf-before-method-override': 'error', // CSRF protection
    },
  },
);
