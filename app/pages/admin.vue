<script setup lang="ts">
import { computed } from 'vue';
import type { CatalogData } from '~/types/product';
import { fallbackCatalog } from '~/data/products';

const { data: catalog } = await useFetch<CatalogData>('/api/catalog', {
  key: 'kingcup-admin-catalog',
  default: () => fallbackCatalog,
});

const products = computed(() => catalog.value?.products ?? []);
const categories = computed(() => [
  { id: 'all', label: 'Tất cả khoản vay', description: 'Tất cả sản phẩm' },
  ...(catalog.value?.categories ?? []),
]);
const runtimeConfig = useRuntimeConfig();
const environment = computed(() => String(runtimeConfig.public.appEnvironment || 'development'));

function onCatalogSaved(next: CatalogData) {
  catalog.value = next;
}

useHead({ title: 'Quản trị dữ liệu | Tài Chính Chọn Lọc' });
</script>

<template>
  <main class="admin-page">
    <div class="admin-page-shell">
      <header class="admin-page-heading">
        <a class="admin-page-back" href="/">← Về trang chủ</a>
        <div>
          <span class="admin-page-kicker">FINANCE DIRECTORY / WORKSPACE</span>
          <h1>Khu vực quản trị</h1>
          <p>Quản lý danh mục, thông tin khoản vay và hình ảnh đối tác.</p>
        </div>
        <span class="admin-environment">Môi trường: {{ environment }}</span>
      </header>
      <AdminPanel :products="products" :categories="categories" @saved="onCatalogSaved" />
    </div>
  </main>
</template>
