export default defineNuxtConfig({
  compatibilityDate: '2026-11-20',
  devtools: { enabled: false },
  runtimeConfig: {
    adminPassword: '',
    adminSessionSecret: '',
    public: { appEnvironment: process.env.VERCEL_ENV || 'development' },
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
