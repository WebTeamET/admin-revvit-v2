import js from '@eslint/js'
import globals from 'globals'
import pluginReactConfig from 'eslint-plugin-react/configs/recommended.js'
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended'

// Flat ESLint config for admin-revvit (migrated from the legacy .eslintrc.json,
// preserving its rules 1:1). Style issues are WARNINGS; the architecture rules
// (no-restricted-imports) are ERRORS — they enforce:
//   • axios / socket.io-client / firebase must go through the src/lib/* wrappers
//   • endpoint calls live in a feature's api/ module, not in components/pages
//   • a feature may import its own internals + any feature's api/, never another
//     feature's internals
// Mirrors the flat-config style used by app-revvit/eslint.config.mjs.
//
// Note: the CRA production build lints separately via package.json "eslintConfig"
// (eslint-config-react-app); that path is intentionally left as-is.

const PRETTIER_OPTIONS = {
  singleQuote: true,
  semi: false,
  tabWidth: 2,
  trailingComma: 'all',
  jsxSingleQuote: true,
  endOfLine: 'auto',
}

// Direct-dependency wrappers every layer must go through.
const wrapperPaths = [
  {
    name: 'axios',
    message: "Import { axiosInterceptorInstance } from 'api' instead.",
  },
  {
    name: 'socket.io-client',
    message: "Import { createSocket } from 'lib/socket' instead.",
  },
]
const firebasePattern = {
  group: ['firebase', 'firebase/*', '!lib/firebase'],
  message: "Import from 'lib/firebase' instead.",
}
// The shared HTTP client lives in src/api/. Restrict it by EXACT specifier
// (not a glob) so feature api/ modules — features/<name>/api/<name>Api — are
// not accidentally matched.
const API_ENDPOINT_MESSAGE =
  'Endpoint calls belong in a feature api/ module (features/<name>/api/<name>Api.js).'
const apiClientPaths = [
  { name: 'api', message: API_ENDPOINT_MESSAGE },
  { name: 'api/client', message: API_ENDPOINT_MESSAGE },
  { name: 'api/authClient', message: API_ENDPOINT_MESSAGE },
]

// A feature may import its own internals and any feature's api/, but never
// another feature's internals.
const crossFeaturePattern = (feature) => ({
  group: [
    'features/**',
    `!features/${feature}`,
    `!features/${feature}/**`,
    '!features/*',
    '!features/*/api',
    '!features/*/api/**',
  ],
  message:
    "Features must not import from other features' internals. Cross-feature imports are allowed only from a feature's api/ modules.",
})

const FEATURES = [
  'vehicles',
  'users',
  'inventory',
  'settings',
  'announcements',
  'notifications',
  'reports',
  'dashboard',
  'auth',
  'support',
]

const featureConfig = (feature) => ({
  files: [`src/features/${feature}/**`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths: [...wrapperPaths, ...apiClientPaths],
        patterns: [firebasePattern, crossFeaturePattern(feature)],
      },
    ],
  },
})

export default [
  { ignores: ['build/**', 'node_modules/**', 'public/**'] },
  js.configs.recommended,
  eslintPluginPrettierRecommended,
  // Root-level CommonJS config files (tailwind.config.js, etc.) run under Node,
  // not the browser bundle — they need module/require, not the src globals.
  {
    files: ['*.config.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { ...globals.node },
    },
  },
  { ...pluginReactConfig, files: ['src/**/*.{js,jsx}'] },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.es2021,
        ...globals.node,
        process: 'readonly',
      },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: 'detect' } },
    rules: {
      'prettier/prettier': ['warn', PRETTIER_OPTIONS],
      'react/react-in-jsx-scope': 'off',
      // Global baseline: wrappers + api-layer rule (feature blocks below refine it).
      'no-restricted-imports': [
        'error',
        {
          paths: [...wrapperPaths, ...apiClientPaths],
          patterns: [firebasePattern],
        },
      ],
    },
  },
  // The wrapper layer itself is exempt from the import restrictions.
  {
    files: ['src/lib/**', 'src/api/**'],
    rules: { 'no-restricted-imports': 'off' },
  },
  // Per-feature cross-import restrictions.
  ...FEATURES.map(featureConfig),
  // Feature api/ modules: wrappers enforced, but they may import across features.
  {
    files: ['src/features/*/api/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: wrapperPaths, patterns: [firebasePattern] },
      ],
    },
  },
]
