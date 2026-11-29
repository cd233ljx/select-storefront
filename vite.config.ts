import { fileURLToPath, URL } from 'node:url'
import ui from '@nuxt/ui/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    vue(),
    ui({
      colorMode: false,
      icon: { clientBundle: { scan: { globInclude: ['src/**/*.{vue,ts}'] } } },
      ui: {
        colors: { neutral: 'stone' },
        modal: {
          variants: { overlay: { true: { overlay: 'bg-[#251718]/50 backdrop-blur-[2px]' } } },
        },
        slideover: {
          slots: { overlay: 'bg-[#251718]/50 backdrop-blur-[2px]' },
        },
      },
    }),
  ],
  build: {
    license: { fileName: 'bundle-licenses.md' },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
