import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import vue from 'eslint-plugin-vue'
import prettier from 'eslint-config-prettier/flat'

export default defineConfigWithVueTs(
  { ignores: ['dist/**', 'auto-imports.d.ts', 'components.d.ts'] },
  vue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  prettier,
)
