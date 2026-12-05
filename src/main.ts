import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import './style.css'
import App from './App.vue'

const vuetify = createVuetify({
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  theme: {
    defaultTheme: 'despencasa',
    themes: {
      despencasa: {
        dark: false,
        colors: {
          primary: '#356b52',
          secondary: '#d9a441',
          background: '#f6f5f0',
          surface: '#ffffff',
          error: '#b84b42',
        },
      },
    },
  },
})

createApp(App).use(vuetify).mount('#app')
