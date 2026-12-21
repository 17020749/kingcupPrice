import { computed, ref } from 'vue';
import { fallbackCatalog } from '~/data/products';
import type { CatalogData } from '~/types/product';

export async function useProductCatalog() {
  const { data: catalog, refresh } = await useFetch<CatalogData>('/api/catalog', {
    key: 'kingcup-finance-catalog',
    default: () => fallbackCatalog,
  });
  const query = ref('');
  const category = ref('all');
  const sort = ref('featured');

  const normalise = (value: string) => value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLocaleLowerCase('vi-VN');

  const categories = computed(() => [
    { id: 'all', label: 'Tất cả khoản vay', description: 'Tất cả sản phẩm đang hiển thị' },
    ...(catalog.value?.categories ?? []),
  ]);
  const products = computed(() => (catalog.value?.products ?? []).filter(p => p.isActive));
  const filtered = computed(() => {
    let rows = products.value.filter(p => {
      const inCategory = category.value === 'all' || p.categoryId === category.value;
      const text = [p.name, p.provider, p.category, p.productType, p.description].join(' ');
      return inCategory && (!query.value || normalise(text).includes(normalise(query.value.trim())));
    });
    if (sort.value === 'az') rows = [...rows].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    if (sort.value === 'featured') rows = [...rows].sort((a, b) => Number(b.featured) - Number(a.featured));
    return rows;
  });
  function setCatalog(next: CatalogData) { catalog.value = next; }
  return { products, categories, query, category, sort, filtered, refresh, setCatalog };
}
