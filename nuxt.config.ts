
import { defineNuxtConfig } from 'nuxt/config'
import { readdirSync } from 'node:fs'

const productImages = readdirSync(
  new URL('./public/images/', import.meta.url),
  { withFileTypes: true }
)
  .filter(file =>
    file.isFile() &&
    /\.(jpg|jpeg|png|webp|svg)$/i.test(file.name)
  )
  .map(file => `/images/${file.name}`)
  .sort()

export default defineNuxtConfig({
  modules: ['@element-plus/nuxt'],

  devtools: {
    enabled: false
  },

  runtimeConfig: {
    public: {
      productImages
    }
  }
})
