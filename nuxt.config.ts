export default defineNuxtConfig({
  compatibilityDate: '2026-11-20',
  devtools: { enabled: false },
  runtimeConfig: {
    adminPassword: '',
    adminSessionSecret: '',
    public: { appEnvironment: process.env.VERCEL_ENV || 'development' },
  },
  // Keep ISR on the homepage, but serialize async data into the HTML response.
  // Extracted payload JSON can be served from a separate static cache and become
  // stale independently from the ISR HTML, causing Vue hydration mismatches.
  experimental: {
    payloadExtraction: false,
  },
  routeRules: { '/': { isr: 604_800 } },
  nitro: { vercel: { config: { bypassToken: process.env.BYPASS_TOKEN } } },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      title: 'Tài Chính Chọn Lọc | So sánh sản phẩm tài chính',
      meta: [
        { name: 'description', content: 'Khám phá và so sánh các sản phẩm tài chính từ nhiều đối tác.' },
        { name: 'theme-color', content: '#101c31' },
      ],
    },
  },
});
