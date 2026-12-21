import { getCatalog } from '../utils/catalog-store';

export default defineEventHandler(async (event) => {
  // The homepage is cached with Vercel ISR. Keep this data endpoint uncached so
  // each page generation reads the current catalog source.
  setHeader(event, 'Cache-Control', 'private, no-store');

  try {
    return await getCatalog();
  } catch (error) {
    console.error('[catalog] Failed to load catalog:', error);
    throw createError({
      statusCode: 503,
      statusMessage: 'Chưa đọc được dữ liệu từ Vercel Blob. Hãy kiểm tra kết nối Blob Store với môi trường Production hoặc Preview.',
    });
  }
});
