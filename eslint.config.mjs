import antfu from '@antfu/eslint-config'

export default antfu({
  typescript: true,
  lessOpinionated: true,
  markdown: false,
  ignores: ['docs/**', 'out/**', 'public/**', 'src/generated/**', 'src/data/seed.json', '.superpowers/**'],
}, {
  rules: {
    // Angular resolves injected classes at runtime, so their imports cannot be type-only.
    'ts/consistent-type-imports': 'off',
    'style/max-statements-per-line': 'off',
    'node/prefer-global/process': 'off',
  },
})
