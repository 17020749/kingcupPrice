<script setup lang="ts">
import { ref } from 'vue';
import type { CatalogData } from '~/types/product';

const catalog = await useProductCatalog();
const { categories, category, sort, filtered } = catalog;
const adminOpen = ref(false);
function onCatalogSaved(next: CatalogData) { catalog.setCatalog(next); }

useHead({
  title: 'Tài Chính Chọn Lọc | Tổng hợp sản phẩm vay',
  meta: [
    { name: 'description', content: 'Tổng hợp các chương trình vay online, vay tín chấp, vay thế chấp và vay ngân hàng. Xem thông tin và truy cập đơn vị cung cấp.' },
    { name: 'theme-color', content: '#123b3a' },
  ],
});
</script>

<template>
  <div id="top" class="finance-site loan-directory">
    <header class="finance-header">
      <div class="finance-container finance-nav">
        <a class="finance-brand" href="#top" aria-label="Tài Chính Chọn Lọc">
          <span class="finance-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 8.2h16v10.3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5V8.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 8.2 6.1 4.8h11.8L20 8.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.2 13.2h4.5" stroke="#B5D9CD" stroke-width="2" stroke-linecap="round"/><circle cx="14.1" cy="13.2" r="1.1" fill="#B5D9CD"/></svg></span>
          <span><b>TÀI CHÍNH</b><small>CHỌN LỌC</small></span>
        </a>
        <nav class="finance-nav-links">
          <a href="#products">Danh sách khoản vay</a>
          <a href="#disclosure">Thông tin affiliate</a>
        </nav>
        <a class="finance-nav-cta" href="#products">XEM KHOẢN VAY <span>↗</span></a>
      </div>
    </header>

    <main>
      <section class="loan-intro">
        <div class="finance-container loan-intro-inner">
          <div>
            <span class="finance-kicker">TỔNG HỢP SẢN PHẨM VAY</span>
            <h1>Chọn khoản vay.<br><em>Đăng ký trực tiếp.</em></h1>
            <p>Tham khảo thông tin các chương trình vay và truy cập website của đơn vị cung cấp để đăng ký.</p>
          </div>
          <div class="loan-intro-side"><b>{{ filtered.length.toString().padStart(2, '0') }}</b><span>CHƯƠNG TRÌNH<br>ĐANG HIỂN THỊ</span></div>
        </div>
      </section>

      <section id="products" class="loan-list-section">
        <div class="finance-container">
          <div class="loan-list-heading">
            <div><span class="finance-kicker">LOAN OFFERS</span><h2>Các khoản vay</h2></div>
            <label>Sắp xếp
              <select v-model="sort">
                <option value="featured">Nổi bật</option>
                <option value="az">Tên A–Z</option>
              </select>
            </label>
          </div>
          <div class="loan-filter-tabs">
            <button v-for="item in categories" :key="item.id" :class="{ active: category === item.id }" @click="category = item.id">{{ item.label }}</button>
          </div>
          <div v-if="filtered.length" class="loan-card-grid">
            <ProductCard v-for="product in filtered" :key="product.id" :product="product"/>
          </div>
          <div v-else class="finance-empty">
            <b>Chưa có khoản vay trong danh mục này</b>
            <p>Danh sách sẽ được cập nhật khi có chương trình phù hợp.</p>
            <button @click="category = 'all'">Xem tất cả khoản vay</button>
          </div>
          <p id="disclosure" class="finance-disclosure"><b>ⓘ</b><span>Website là nền tảng giới thiệu thông tin, không trực tiếp cho vay và không quyết định kết quả xét duyệt. Một số nút truy cập là liên kết affiliate; website có thể nhận hoa hồng nếu bạn đăng ký qua liên kết. Hãy kiểm tra lãi suất, tổng chi phí, điều kiện và chính sách bảo mật trên trang chính thức của đơn vị cung cấp trước khi gửi hồ sơ.</span></p>
        </div>
      </section>
    </main>

    <footer id="about" class="finance-footer">
      <div class="finance-container finance-footer-main">
        <a class="finance-brand finance-brand-light" href="#top"><span class="finance-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 8.2h16v10.3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5V8.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4 8.2 6.1 4.8h11.8L20 8.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.2 13.2h4.5" stroke="#B5D9CD" stroke-width="2" stroke-linecap="round"/><circle cx="14.1" cy="13.2" r="1.1" fill="#B5D9CD"/></svg></span><span><b>TÀI CHÍNH</b><small>CHỌN LỌC</small></span></a>
        <p>Tổng hợp thông tin các chương trình vay từ nhiều đơn vị cung cấp.</p>
        <a href="#top">Lên đầu trang ↑</a>
      </div>
      <div class="finance-container finance-footer-bottom">
        <span>© 2026 Tài Chính Chọn Lọc</span>
        <div><a href="#disclosure">Công bố affiliate</a><a href="#disclosure">Lưu ý sử dụng</a></div>
        <button class="finance-admin-trigger" @click="adminOpen = true">Quản trị</button>
      </div>
    </footer>
    <AdminPanel :open="adminOpen" :products="catalog.products.value" :categories="categories" @close="adminOpen = false" @saved="onCatalogSaved"/>
  </div>
</template>
