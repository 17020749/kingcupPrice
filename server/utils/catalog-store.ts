import { get, head, put } from '@vercel/blob';
import type { CatalogData, Product, ProductCategory } from '../../app/types/product';
import { createPreviewCatalog } from '../data/preview/catalog';

function getDeploymentEnvironment(): 'production' | 'preview' | 'development' {
  const value = process.env.VERCEL_ENV;
  return value === 'production' ? 'production' : value === 'preview' ? 'preview' : 'development';
}

function getCatalogPath(): string {
  const environment = getDeploymentEnvironment();
  // Keep the existing production object path unchanged for backward compatibility.
  return environment === 'production' ? 'data/catalog.json' : `data/${environment}/catalog.json`;
}
type PublicBlobOptions = { access: 'public' };
type PrivateBlobOptions = { access: 'private'; storeId: string; useCache?: false };
type CatalogBlobOptions = PublicBlobOptions | PrivateBlobOptions;

function getPrivateCatalogStoreId(): string | null {
  const environment = getDeploymentEnvironment();
  const configured = environment === 'preview'
    ? process.env.BLOB_CATALOG_PREVIEW_STORE_ID || process.env.BLOB_CATALOG_STORE_ID
    : environment === 'development'
      ? process.env.BLOB_CATALOG_DEV_STORE_ID || process.env.BLOB_CATALOG_PREVIEW_STORE_ID || process.env.BLOB_CATALOG_STORE_ID
      : process.env.BLOB_CATALOG_STORE_ID;
  return configured?.trim() || null;
}
function getCatalogBlobOptions(): CatalogBlobOptions {
  const storeId = getPrivateCatalogStoreId();
  return storeId ? { access: 'private', storeId, useCache: false } : { access: 'public' };
}
function makeDefaultCatalog(): CatalogData {
  return { schemaVersion: 2, categories: [], products: [], updatedAt: new Date().toISOString() };
}

function makeInitialCatalog(): CatalogData {
  return getDeploymentEnvironment() === 'production' ? makeDefaultCatalog() : createPreviewCatalog();
}
function isBlobNotFound(error: any): boolean { return error?.name === 'BlobNotFoundError' || error?.statusCode === 404; }
async function readCatalogFromBlob(options: CatalogBlobOptions): Promise<CatalogData | null> {
  try {
    const result = await get(getCatalogPath(), options);
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    return normaliseCatalog(await new Response(result.stream).json());
  } catch (error) { if (isBlobNotFound(error)) return null; throw error; }
}
async function writeCatalogToBlob(catalog: CatalogData, etag?: string): Promise<void> {
  const options = getCatalogBlobOptions();
  await put(getCatalogPath(), JSON.stringify(catalog), {
    access: options.access, ...(options.access === 'private' ? { storeId: options.storeId } : {}),
    addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json; charset=utf-8',
    cacheControlMaxAge: 60, ...(etag ? { ifMatch: etag } : {}),
  });
}
function cleanList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string').map(x => x.trim().slice(0, 250)).filter(Boolean).slice(0, 12) : [];
}

export function normaliseCatalog(input: unknown): CatalogData {
  if (!input || typeof input !== 'object') throw new Error('Dữ liệu catalog không hợp lệ.');
  const source = input as { schemaVersion?: unknown; categories?: unknown; products?: unknown };

  // One-time clean start: old catalog versions contained demo/legacy products and fixed categories.
  // They are intentionally discarded so the admin can create a fresh category tree.
  if (source.schemaVersion !== 2) return makeDefaultCatalog();

  if (!Array.isArray(source.categories) || source.categories.length > 100) throw new Error('Danh sách danh mục không hợp lệ hoặc vượt quá 100 danh mục.');
  if (!Array.isArray(source.products) || source.products.length > 500) throw new Error('Danh sách sản phẩm không hợp lệ hoặc vượt quá 500 sản phẩm.');

  const safeCategories: ProductCategory[] = [];
  const categoryMap = new Map<string, string>();
  for (const raw of source.categories as any[]) {
    if (!raw || typeof raw !== 'object') throw new Error('Danh mục không hợp lệ.');
    const id = String(raw.id ?? '').trim().toLowerCase().slice(0, 40);
    const label = String(raw.label ?? '').trim().slice(0, 80);
    if (!id || id === 'all' || !/^[a-z0-9][a-z0-9-]{0,39}$/.test(id) || !label) throw new Error('Danh mục cần ID dạng slug hợp lệ và tên danh mục.');
    if (categoryMap.has(id)) throw new Error('ID danh mục bị trùng.');
    const category: ProductCategory = {
      id, label,
      ...(typeof raw.description === 'string' && raw.description.trim() ? { description: raw.description.trim().slice(0, 200) } : {}),
      ...(typeof raw.icon === 'string' && raw.icon.trim() ? { icon: raw.icon.trim().slice(0, 12) } : {}),
    };
    safeCategories.push(category);
    categoryMap.set(id, label);
  }

  const ids = new Set<string>(), skus = new Set<string>();
  const safeProducts: Product[] = (source.products as any[]).map((raw: any) => {
    if (!raw || typeof raw !== 'object') throw new Error('Sản phẩm không hợp lệ.');
    const id = String(raw.id ?? '').trim().slice(0, 80);
    const name = String(raw.name ?? '').trim().slice(0, 140);
    const provider = String(raw.provider ?? '').trim().slice(0, 100);
    const sku = String(raw.sku ?? id).trim().slice(0, 60);
    const categoryId = String(raw.categoryId ?? '').trim().toLowerCase().slice(0, 40);
    if (!id || !name || !provider || !sku || !categoryMap.has(categoryId)) {
      throw new Error('Mỗi sản phẩm cần ID, tên, đơn vị cung cấp và danh mục đang tồn tại.');
    }
    if (ids.has(id) || skus.has(sku.toLowerCase())) throw new Error('ID hoặc mã sản phẩm bị trùng.');
    ids.add(id); skus.add(sku.toLowerCase());
    const safeUrl = (value: unknown): string | undefined => {
      if (typeof value !== 'string' || !value.trim()) return undefined;
      try { const url = new URL(value); return url.protocol === 'https:' ? url.toString().slice(0, 2000) : undefined; }
      catch { return undefined; }
    };
    const affiliateUrl = safeUrl(raw.affiliateUrl);
    return {
      id, sku, name, categoryId, category: categoryMap.get(categoryId)!, provider,
      productType: String(raw.productType ?? '').trim().slice(0, 100),
      description: String(raw.description ?? '').trim().slice(0, 500),
      content: String(raw.content ?? '').trim().slice(0, 3000),
      amountInfo: String(raw.amountInfo ?? 'Thông tin tại đối tác').trim().slice(0, 160),
      rateInfo: String(raw.rateInfo ?? 'Kiểm tra tại đơn vị cung cấp').trim().slice(0, 160),
      firstLoanAmount: String(raw.firstLoanAmount ?? raw.amountInfo ?? 'Xem tại đối tác').trim().slice(0, 100),
      maxLoanAmount: String(raw.maxLoanAmount ?? 'Xem tại đối tác').trim().slice(0, 100),
      ageRange: String(raw.ageRange ?? 'Theo điều kiện đối tác').trim().slice(0, 100),
      termInfo: String(raw.termInfo ?? 'Theo điều khoản đối tác').trim().slice(0, 160),
      eligibility: String(raw.eligibility ?? 'Xem điều kiện tại đối tác').trim().slice(0, 250),
      affiliateUrl: affiliateUrl ?? '',
      ...(safeUrl(raw.officialUrl) ? { officialUrl: safeUrl(raw.officialUrl) } : {}),
      ...(safeUrl(raw.logoUrl) ? { logoUrl: safeUrl(raw.logoUrl) } : {}),
      ...(typeof raw.badge === 'string' && raw.badge.trim() ? { badge: raw.badge.trim().slice(0, 40) } : {}),
      pros: cleanList(raw.pros), cons: cleanList(raw.cons),
      featured: raw.featured === true, isActive: raw.isActive === true,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
    };
  });

  return { schemaVersion: 2, categories: safeCategories, products: safeProducts, updatedAt: new Date().toISOString() };
}

export async function getCatalog(): Promise<CatalogData> {
  const privateStoreId = getPrivateCatalogStoreId();
  if (!privateStoreId) {
    const existing = await readCatalogFromBlob({ access: 'public' });
    if (existing) return existing;
    const initial = makeInitialCatalog(); await writeCatalogToBlob(initial); return initial;
  }
  const privateOptions: PrivateBlobOptions = { access: 'private', storeId: privateStoreId, useCache: false };
  const existing = await readCatalogFromBlob(privateOptions);
  if (existing) return existing;
  const legacy = await readCatalogFromBlob({ access: 'public' });
  // Do not migrate old product data. Start with an empty catalog instead.
  const initial = legacy?.schemaVersion === 2 ? legacy : makeInitialCatalog();
  await writeCatalogToBlob(initial);
  console.info('[catalog] Initialized clean catalog in private Blob.');
  return initial;
}

export async function saveCatalog(input: unknown): Promise<CatalogData> {
  // The admin API sends only editable fields; stamp the current schema on every save.
  const payload = input && typeof input === 'object' ? { ...(input as Record<string, unknown>), schemaVersion: 2 } : input;
  const next = normaliseCatalog(payload), storeId = getPrivateCatalogStoreId();
  try {
    const current = storeId ? await head(getCatalogPath(), { storeId }) : await head(getCatalogPath());
    await writeCatalogToBlob(next, current.etag);
  } catch (error: any) {
    if (isBlobNotFound(error)) await writeCatalogToBlob(next);
    else if (error?.name === 'BlobPreconditionFailedError') throw createError({ statusCode: 409, statusMessage: 'Dữ liệu vừa thay đổi ở nơi khác. Hãy tải lại rồi thử lại.' });
    else throw error;
  }
  return next;
}
