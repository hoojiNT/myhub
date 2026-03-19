import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxthub/core',
    '@nuxt/eslint',
    '@nuxtjs/color-mode',
    '@vite-pwa/nuxt',
    '@vueuse/nuxt'
  ],

  devtools: { enabled: true },

  future: { compatibilityVersion: 4 },
  compatibilityDate: '2025-03-01',

  // Tailwind v4 via Vite plugin
  vite: {
    plugins: [tailwindcss()]
  },

  css: ['~/assets/css/main.css'],

  // NuxtHub bindings — D1, KV, R2, AI
  hub: {
    database: true,
    kv: true,
    blob: true,
    ai: true
  },

  // Dark/light mode
  colorMode: {
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
    storageKey: 'myhub-color-mode'
  },

  // PWA
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'MyHub',
      short_name: 'MyHub',
      description: 'Personal news hub & developer tools',
      theme_color: '#0f172a',
      background_color: '#ffffff',
      display: 'standalone',
      scope: '/',
      start_url: '/',
      icons: [
        { src: '/icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icons/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
      ]
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
      runtimeCaching: [
        {
          urlPattern: /\/api\/news\/articles/,
          handler: 'NetworkFirst',
          options: {
            cacheName: 'news-api',
            expiration: { maxEntries: 100, maxAgeSeconds: 600 }
          }
        }
      ]
    },
    devOptions: {
      enabled: false
    }
  },

  // Route rules
  routeRules: {
    '/': { redirect: '/news' },
    '/tools/**': { ssr: false },
    '/api/news/articles': { cache: { maxAge: 60, staleMaxAge: 300 } },
    '/api/news/sources': { cache: { maxAge: 300 } }
  },

  // Nitro — Cloudflare Pages preset + scheduled tasks
  nitro: {
    preset: 'cloudflare-pages',
    experimental: {
      tasks: true
    },
    scheduledTasks: {
      '*/10 * * * *': ['news:fetch']
    }
  },

  // Components: disable path prefix so layout/AppHeader.vue is <AppHeader> not <LayoutAppHeader>
  components: {
    dirs: [{ path: '~/components', pathPrefix: false }]
  },

  // Auto-import shared utils
  imports: {
    dirs: ['shared/utils']
  },

  runtimeConfig: {
    anthropicApiKey: '',
    public: {
      appName: 'MyHub'
    }
  },

  eslint: {
    config: {
      stylistic: {
        quotes: 'single',
        commaDangle: 'never'
      }
    }
  },

  typescript: {
    strict: true
  }
})
