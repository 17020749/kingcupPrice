<script setup lang="ts">
import { computed, ref } from 'vue';
import type { CatalogData } from '~/types/product';

const catalog = await useProductCatalog();
const { categories, query, category, sort, filtered, products } = catalog;
const adminOpen = ref(false);
const activeCategory = computed(() => categories.value.find(c => c.id === category.value));
const featured = computed(() => products.value.filter(p => p.featured).slice(0, 3));
function onCatalogSaved(next: CatalogData) { catalog.setCatalog(next); }
function explore() { document.querySelector('#products')?.scrollIntoView({ behavior: 'smooth' }); }

useHead({
  title: 'Tài Chính Chọn Lọc | So sánh sản phẩm tài chính',
  meta: [
    { name: 'description', content: 'Khám phá và so sánh các sản phẩm vay tiêu dùng, ngân hàng, thẻ tín dụng, ví điện tử và giải pháp tài chính từ các đối tác.' },
    { name: 'theme-color', content: '#101c31' },
  ],
});
</script>

<template>
  <div id="top" class="finance-site">
    <header class="finance-header">
      <div class="finance-container finance-nav">
        <a class="finance-brand" href="#top" aria-label="Tài Chính Chọn Lọc">
          <span class="finance-brand-mark">F<span>.</span></span>
          <span><b>TÀI CHÍNH</b><small>CHỌN LỌC</small></span>
        </a>
        <nav class="finance-nav-links">
          <a href="#products">Sản phẩm</a><a href="#how">Cách hoạt động</a><a href="#knowledge">Kiến thức</a><a href="#about">Về chúng tôi</a>
        </nav>
        <a class="finance-nav-cta" href="#products">Khám phá sản phẩm <span>↗</span></a>
      </div>
    </header>

    <main>
      <section class="finance-hero">
        <div class="finance-container finance-hero-grid">
          <div class="finance-hero-copy">
            <div class="finance-eyebrow"><i></i> NỀN TẢNG THAM KHẢO TÀI CHÍNH</div>
            <h1>Hiểu rõ lựa chọn.<br><em>Chủ động tài chính.</em></h1>
            <p>Khám phá, tìm hiểu và so sánh các sản phẩm tài chính từ nhiều đối tác. Thông tin minh bạch giúp bạn cân nhắc trước khi đưa ra quyết định.</p>
            <form class="finance-search" @submit.prevent="explore">
              <span>⌕</span><input v-model="query" placeholder="Bạn đang tìm giải pháp tài chính nào?" aria-label="Tìm sản phẩm tài chính">
              <button type="submit">Tìm kiếm <b>→</b></button>
            </form>
            <div class="finance-trust"><span>✓ Thông tin tham khảo</span><span>✓ Nhiều nhóm sản phẩm</span><span>✓ Chủ động lựa chọn</span></div>
          </div>
          <div class="finance-hero-visual" aria-hidden="true">
            <div class="finance-glow"></div>
            <div class="finance-orbit orbit-one"></div><div class="finance-orbit orbit-two"></div>
            <div class="finance-hero-panel">
              <div class="finance-panel-head"><span>FINANCIAL OVERVIEW</span><i>● LIVE DIRECTORY</i></div>
              <div class="finance-panel-title"><div><small>KHÔNG GIAN LỰA CHỌN</small><h2>Giải pháp<br>phù hợp hơn.</h2></div><span>F.</span></div>
              <div class="finance-panel-stat"><div><small>NHÓM SẢN PHẨM</small><b>06</b></div><div><small>ĐỐI TÁC ĐA DẠNG</small><b>01 <i>+</i></b></div></div>
              <div class="finance-panel-line"><span>Khám phá có định hướng</span><b>↗</b></div>
            </div>
            <div class="finance-float finance-float-a"><span>◈</span><div><b>So sánh thông tin</b><small>Trước khi lựa chọn</small></div></div>
            <div class="finance-float finance-float-b"><span>✓</span><div><b>Minh bạch hơn</b><small>Điều khoản từ đối tác</small></div></div>
          </div>
        </div>
        <div class="finance-container finance-hero-foot"><span>01 / DISCOVER</span><i></i><span>FINANCIAL PRODUCTS DIRECTORY</span></div>
      </section>

      <section class="finance-category-section">
        <div class="finance-container">
          <div class="finance-section-intro"><div><span class="finance-kicker">EXPLORE BY NEED</span><h2>Khám phá theo nhu cầu</h2></div><p>Mỗi nhóm sản phẩm có đặc điểm và điều kiện riêng. Bắt đầu từ nhu cầu bạn quan tâm.</p></div>
          <div class="finance-category-grid">
            <button v-for="(item, index) in categories.filter(c => c.id !== 'all')" :key="item.id" class="finance-category-tile" :class="{ selected: category === item.id }" @click="category = item.id; explore()">
              <span class="finance-category-icon">{{ ['↗','▦','▤','◉','◇','＋'][index] }}</span><b>{{ item.label }}</b><small>{{ item.description }}</small><i>↗</i>
            </button>
          </div>
        </div>
      </section>

      <section id="products" class="finance-products-section">
        <div class="finance-container">
          <div class="finance-section-intro">
            <div><span class="finance-kicker">CURATED FINANCIAL PRODUCTS</span><h2>Sản phẩm tài chính</h2><p>{{ activeCategory?.description || 'Tổng hợp thông tin để bạn dễ dàng tìm hiểu và so sánh.' }}</p></div>
            <div class="finance-product-count"><b>{{ String(filtered.length).padStart(2, '0') }}</b><span>SẢN PHẨM<br>ĐANG HIỂN THỊ</span></div>
          </div>
          <div class="finance-toolbar">
            <div class="finance-tabs"><button v-for="item in categories" :key="item.id" :class="{ active: category === item.id }" @click="category = item.id">{{ item.label }}</button></div>
            <label>Sắp xếp <select v-model="sort"><option value="featured">Nổi bật</option><option value="az">Tên A–Z</option></select></label>
          </div>
          <div v-if="filtered.length" class="finance-product-grid">
            <ProductCard v-for="product in filtered" :key="product.id" :product="product"/>
          </div>
          <div v-else class="finance-empty"><b>Chưa có sản phẩm phù hợp</b><p>Thử từ khóa khác hoặc chọn một danh mục khác.</p><button @click="query = ''; category = 'all'">Xóa bộ lọc</button></div>
          <p class="finance-disclosure"><b>ⓘ</b><span>Chúng tôi là nền tảng cung cấp thông tin tham khảo, không trực tiếp cho vay, phát hành thẻ hoặc cung cấp dịch vụ tài chính. Một số liên kết trên website là liên kết tiếp thị liên kết; chúng tôi có thể nhận hoa hồng khi bạn truy cập hoặc đăng ký qua các liên kết này. Điều đó không thay thế việc bạn tự kiểm tra thông tin, chi phí và điều khoản tại đơn vị cung cấp.</span></p>
        </div>
      </section>

      <section id="how" class="finance-how-section">
        <div class="finance-container finance-how-grid">
          <div><span class="finance-kicker">A CLEARER WAY TO CHOOSE</span><h2>Tìm hiểu kỹ.<br><em>Lựa chọn chủ động.</em></h2><p>Website giúp bạn tiếp cận thông tin ban đầu. Quyết định sử dụng sản phẩm nên dựa trên nhu cầu, khả năng tài chính và điều khoản chính thức.</p></div>
          <div class="finance-steps">
            <article><b>01</b><span>⌕</span><div><h3>Khám phá</h3><p>Chọn nhóm sản phẩm phù hợp với nhu cầu của bạn.</p></div></article>
            <article><b>02</b><span>▤</span><div><h3>Đối chiếu thông tin</h3><p>Tìm hiểu hạn mức, lãi suất, phí và điều kiện áp dụng.</p></div></article>
            <article><b>03</b><span>↗</span><div><h3>Truy cập đối tác</h3><p>Đọc điều khoản chính thức và thực hiện đăng ký tại đơn vị cung cấp.</p></div></article>
          </div>
        </div>
      </section>

      <section id="knowledge" class="finance-knowledge-section">
        <div class="finance-container finance-knowledge">
          <div><span class="finance-kicker">FINANCIAL LITERACY</span><h2>Hiểu trước khi<br>đưa ra quyết định.</h2><p>Những thông tin cơ bản cần kiểm tra khi tìm hiểu một sản phẩm tài chính.</p></div>
          <div class="finance-knowledge-list">
            <article><span>01</span><div><b>Đọc kỹ lãi suất và tổng chi phí</b><small>Đừng chỉ nhìn vào hạn mức hoặc khoản thanh toán ban đầu.</small></div><i>↗</i></article>
            <article><span>02</span><div><b>Kiểm tra điều kiện và phí phát sinh</b><small>Đối chiếu điều kiện, phí dịch vụ, phí trễ hạn và các điều khoản liên quan.</small></div><i>↗</i></article>
            <article><span>03</span><div><b>Xác minh đơn vị cung cấp</b><small>Chỉ cung cấp thông tin cá nhân trên kênh chính thức và an toàn.</small></div><i>↗</i></article>
          </div>
        </div>
      </section>
    </main>

    <footer id="about" class="finance-footer">
      <div class="finance-container finance-footer-main">
        <a class="finance-brand finance-brand-light" href="#top"><span class="finance-brand-mark">F<span>.</span></span><span><b>TÀI CHÍNH</b><small>CHỌN LỌC</small></span></a>
        <p>Nền tảng tổng hợp thông tin và kết nối người dùng với các đơn vị cung cấp sản phẩm tài chính.</p>
        <a href="#top">Trở về đầu trang ↑</a>
      </div>
      <div class="finance-container finance-footer-bottom"><span>© 2026 Tài Chính Chọn Lọc</span><div><a href="#about">Chính sách bảo mật</a><a href="#about">Điều khoản sử dụng</a><a href="#about">Công bố affiliate</a></div><button class="finance-admin-trigger" @click="adminOpen = true">Quản trị</button></div>
    </footer>
    <AdminPanel :open="adminOpen" :products="catalog.products.value" :categories="categories" @close="adminOpen = false" @saved="onCatalogSaved"/>
  </div>
</template>
