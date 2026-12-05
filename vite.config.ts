import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import vuetify from 'vite-plugin-vuetify'

export default defineConfig({
  base: '/despencasa/',
  plugins: [vue(), vuetify({ autoImport: true })],
})
