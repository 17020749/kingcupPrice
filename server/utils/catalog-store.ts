import { get, head, put } from '@vercel/blob';
import { categories, sampleProducts } from '../../app/data/products';
import type { CatalogData, Product, ProductCategory, ProductVisual } from '../../app/types/product';

const CATALOG_PATH = 'data/catalog.json';
const VALID_VISUALS: ProductVisual[] = ['box', 'tape', 'film', 'pouch', 'bubble', 'bag'];

type PublicBlobOptions = { access: 'public' };
type PrivateBlobOptions = { access: 'private'; storeId: string; useCache?: false };
type CatalogBlobOptions = PublicBlobOptions | PrivateBlobOptions;

function getPrivateCatalogStoreId(): string | null {
  return process.env.BLOB_CATALOG_STORE_ID?.trim() || null;
}

function getCatalogBlobOptions(): CatalogBlobOptions {
  const storeId = getPrivateCatalogStoreId();
  return storeId
    ? { access: 'private', storeId, useCache: false }
    : { access: 'public' };
}

function makeDefaultCatalog(): CatalogData {
  return {
    categories: categories as ProductCategory[],
    products: sampleProducts.map((product) => ({ ...product })),
    updatedAt: new Date().toISOString(),
  };
}

function isBlobNotFound(error: any): boolean {
  return error?.name === 'BlobNotFoundError' || error?.statusCode === 404;
}

async function readCatalogFromBlob(options: CatalogBlobOptions): Promise<CatalogData | null> {
  try {
    const result = await get(CATALOG_PATH, options);
    if (!result || result.statusCode !== 200 || !result.stream) return null;

    const input = await new Response(result.stream).json();
    return normaliseCatalog(input);
  } catch (error) {
    if (isBlobNotFound(error)) return null;
    throw error;
  }
}

async function writeCatalogToBlob(catalog: CatalogData, etag?: string): Promise<void> {
  const options = getCatalogBlobOptions();
  await put(CATALOG_PATH, JSON.stringify(catalog), {
    access: options.access,
    ...(options.access === 'private' ? { storeId: options.storeId } : {}),
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json; charset=utf-8',
    cacheControlMaxAge: 60,
    ...(etag ? { ifMatch: etag } : {}),
  });
}

export function normaliseCatalog(input: unknown): CatalogData {
  if (!input || typeof input !== 'object') {
    throw new Error('Dữ liệu danh mục không hợp lệ.');
  }

  const source = input as { categories?: unknown; products?: unknown };
  if (!Array.isArray(source.products) || source.products.length > 500) {
    throw new Error('Danh sách sản phẩm không hợp lệ hoặc vượt quá 500 sản phẩm.');
  }

  const rawCategories = Array.isArray(source.categories) ? source.categories : categories;
  const safeCategories: ProductCategory[] = rawCategories
    .slice(0, 40)
    .filter((item: any) => item && typeof item.id === 'string' && typeof item.label === 'string')
    .map((item: any) => ({
      id: item.id.trim().slice(0, 40),
      label: item.label.trim().slice(0, 60),
    }))
    .filter((item: ProductCategory) => item.id && item.label);

  const categoryIds = new Set(safeCategories.map((item) => item.id));
  if (!safeCategories.length || categoryIds.size !== safeCategories.length) {
    throw new Error('Danh mục bị trống hoặc có ID trùng lặp.');
  }

  const categoryMap = new Map(safeCategories.map((item) => [item.id, item.label]));
  const productIds = new Set<string>();
  const productSkus = new Set<string>();

  const safeProducts: Product[] = source.products.map((item: any) => {
    if (!item || typeof item !== 'object') throw new Error('Một sản phẩm có dữ liệu không hợp lệ.');

    const id = String(item.id ?? '').trim().slice(0, 80);
    const name = String(item.name ?? '').trim().slice(0, 140);
    const sku = String(item.sku ?? '').trim().slice(0, 60);
    const categoryId = String(item.categoryId ?? '').trim().slice(0, 40);

    if (!id || !name || !sku) throw new Error('Mỗi sản phẩm cần có ID, tên và SKU.');
    if (productIds.has(id)) throw new Error('ID sản phẩm bị trùng: ' + id);
    if (productSkus.has(sku.toLowerCase())) throw new Error('SKU sản phẩm bị trùng: ' + sku);
    if (!categoryMap.has(categoryId)) throw new Error('Danh mục không tồn tại cho sản phẩm ' + name);

    productIds.add(id);
    productSkus.add(sku.toLowerCase());

    const price = Number(item.priceFrom);
    const minimum = Number(item.minOrder);
    const imageUrl = typeof item.imageUrl === 'string'
      && /^https:\/\/[a-z0-9.-]+\.blob\.vercel-storage\.com\//i.test(item.imageUrl)
      ? item.imageUrl.slice(0, 2000)
      : undefined;

    return {
      id,
      sku,
      name,
      categoryId,
      category: categoryMap.get(categoryId) ?? 'Khác',
      description: String(item.description ?? '').trim().slice(0, 400),
      priceFrom: Number.isFinite(price) ? Math.max(0, Math.floor(price)) : 0,
      unit: String(item.unit ?? 'cái').trim().slice(0, 24) || 'cái',
      minOrder: Number.isFinite(minimum) ? Math.max(1, Math.floor(minimum)) : 1,
      leadTime: String(item.leadTime ?? 'Liên hệ').trim().slice(0, 50),
      visual: VALID_VISUALS.includes(item.visual) ? item.visual : 'box',
      ...(typeof item.badge === 'string' && item.badge.trim()
        ? { badge: item.badge.trim().slice(0, 40) }
        : {}),
      ...(imageUrl ? { imageUrl } : {}),
    };
  });

  return {
    categories: safeCategories,
    products: safeProducts,
    updatedAt: new Date().toISOString(),
  };
}

export async function getCatalog(): Promise<CatalogData> {
  const privateStoreId = getPrivateCatalogStoreId();

  if (!privateStoreId) {
    // Backward-compatible mode until BLOB_CATALOG_STORE_ID is configured.
    const existing = await readCatalogFromBlob({ access: 'public' });
    if (existing) return existing;

    const initial = makeDefaultCatalog();
    await writeCatalogToBlob(initial);
    return initial;
  }

  const privateOptions: PrivateBlobOptions = {
    access: 'private',
    storeId: privateStoreId,
    useCache: false,
  };

  const existingPrivate = await readCatalogFromBlob(privateOptions);
  if (existingPrivate) return existingPrivate;

  // One-time migration: preserve the current catalog in the existing Public Blob
  // store when the new Private Blob store is empty.
  const legacyPublic = await readCatalogFromBlob({ access: 'public' });
  const initial = legacyPublic ?? makeDefaultCatalog();
  await writeCatalogToBlob(initial);

  console.info(
    legacyPublic
      ? '[catalog] Migrated data/catalog.json from the existing Public Blob store to the Private catalog store.'
      : '[catalog] Initialized data/catalog.json in the Private catalog store.',
  );

  return initial;
}

export async function saveCatalog(input: unknown): Promise<CatalogData> {
  const nextCatalog = normaliseCatalog(input);
  const privateStoreId = getPrivateCatalogStoreId();

  try {
    const currentBlob = await head(
      CATALOG_PATH,
      privateStoreId ? { access: 'private' as const, storeId: privateStoreId } : { access: 'public' as const },
    );
    await writeCatalogToBlob(nextCatalog, currentBlob.etag);
  } catch (error: any) {
    if (isBlobNotFound(error)) {
      await writeCatalogToBlob(nextCatalog);
    } else if (error?.name === 'BlobPreconditionFailedError') {
      throw createError({
        statusCode: 409,
        statusMessage: 'Dữ liệu vừa được thay đổi ở nơi khác. Hãy tải lại trang quản trị rồi thử lại.',
      });
    } else {
      throw error;
    }
  }

  return nextCatalog;
}
