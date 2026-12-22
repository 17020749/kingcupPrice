import type { CatalogData } from '~/types/product';

// Catalog starts empty. Categories and products are created from the admin panel.
export const fallbackCatalog: CatalogData = {
  schemaVersion: 2,
  categories: [],
  products: [],
  updatedAt: '',
};
