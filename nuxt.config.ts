export default defineNuxtConfig({
  compatibilityDate: '2026-11-20',
  devtools: { enabled: false },
  runtimeConfig: {
    adminPassword: '',
    adminSessionSecret: '',
  },
  routeRules: {
    // Cache the product homepage for 24 hours; admin writes trigger on-demand revalidation.
    '/': { isr: 86_400 },
  },
  nitro: {
    vercel: {
      config: {
        // Required by Vercel for x-prerender-revalidate requests.
        bypassToken: process.env.VERCEL_BYPASS_TOKEN,
      },
    },
  },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      htmlAttrs: { lang: 'vi' },
      title: 'Kingcup Price — Báo giá sản phẩm',
      meta: [
        {
          name: 'description',
          content: 'Tra cứu sản phẩm và chuẩn bị danh sách yêu cầu báo giá cùng Kingcup Price.',
        },
        { name: 'theme-color', content: '#f5f7f2' },
      ],
    },
  },
});
