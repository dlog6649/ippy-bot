import js from '@eslint/js'
import importPlugin from 'eslint-plugin-import'
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  {
    ignores: ['node_modules', 'dist', 'build', 'coverage', 'old-files'],
  },
  {
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      eslintPluginPrettierRecommended,
    ],
    files: ['**/*.{ts,js}'],
    languageOptions: {
      ecmaVersion: 2020,
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      import: importPlugin,
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unsafe-function-type': 'off',

      curly: ['error', 'all'],
      'no-case-declarations': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'SwitchCase > :statement:not(BlockStatement)',
          message: 'Switch cases must contain only a block statement.',
        },
      ],

      // 모듈 경로 잘못된 거 잡기
      'import/order': [
        'error',
        {
          groups: [
            'builtin', // node 내장 모듈 (fs, path 등)
            'external', // npm 패키지 (discord.js, lodash 등)
            'internal', // 절대경로 alias (@src/* 등)
            'parent', // ../foo
            'sibling', // ./foo
            'index', // ./ 또는 파일명 없는 index
            'object', // import * as Foo from 'foo'
            'type', // import type { Foo } from 'bar'
          ],
          pathGroups: [
            {
              pattern: 'discord.js',
              group: 'external',
              position: 'before',
            },
            {
              pattern: '@src/**',
              group: 'internal',
              position: 'after',
            },
          ],
          pathGroupsExcludedImportTypes: ['discord.js'],
          'newlines-between': 'always', // 그룹 사이에 한 줄 띄우기
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],
    },
  },
)
