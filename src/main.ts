import '@fontsource-variable/inter/wght.css'
import '@/assets/main.css'
import '@/assets/shopping.css'

import ui from '@nuxt/ui/vue-plugin'
import { VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'

createApp(App)
  .use(createPinia())
  .use(router)
  .use(VueQueryPlugin, {
    queryClientConfig: {
      defaultOptions: {
        queries: {
          staleTime: 60_000,
          retry: false,
        },
      },
    },
  })
  .use(ui)
  .mount('#app')
