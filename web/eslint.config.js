import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

const ALLOWED_LOCAL_OR_SVG_URL =
  '^https?:\\/\\/(127\\.0\\.0\\.1|localhost|www\\.w3\\.org\\/2000\\/svg)(?:[:\\/]|$)';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', '.artifacts/**', '.eyecheck/**', 'public/vendor/**', 'public/js/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['server/**/*.mjs'],
    languageOptions: {
      globals: {
        Buffer: 'readonly',
        clearTimeout: 'readonly',
        console: 'readonly',
        process: 'readonly',
        setTimeout: 'readonly',
        URL: 'readonly',
      },
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'no-restricted-properties': [
        'error',
        { property: 'innerHTML', message: 'innerHTML is forbidden in web/src' },
        { property: 'outerHTML', message: 'outerHTML is forbidden in web/src' },
        {
          object: 'document',
          property: 'write',
          message: 'document.write is forbidden in web/src',
        },
        {
          object: 'document',
          property: 'writeln',
          message: 'document.writeln is forbidden in web/src',
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message: 'dangerouslySetInnerHTML is forbidden in web/src',
        },
        {
          selector: 'CallExpression[callee.property.name="insertAdjacentHTML"]',
          message: 'insertAdjacentHTML is forbidden in web/src',
        },
        {
          selector: `Literal[value=/https?:\\/\\//i]:not(Literal[value=/${ALLOWED_LOCAL_OR_SVG_URL}/i])`,
          message:
            'External http(s) URLs are forbidden in web/src (only /api/*, localhost, 127.0.0.1, or SVG xmlns allowed)',
        },
        {
          selector: `TemplateElement[value.raw=/https?:\\/\\//i]:not(TemplateElement[value.raw=/${ALLOWED_LOCAL_OR_SVG_URL}/i])`,
          message:
            'External http(s) URLs in template literals are forbidden in web/src',
        },
      ],
    },
  },
);
