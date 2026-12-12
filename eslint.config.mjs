import nextConfig from 'eslint-config-next';
import tseslint from 'typescript-eslint';

const config = [
  {
    ignores: ['node_modules/**', '.next/**', 'out/**', 'coverage/**'],
  },
  ...nextConfig,
  {
    plugins: {
      '@typescript-eslint': tseslint.plugin,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'import/no-anonymous-default-export': 'off',
    },
  },
];

export default config;
