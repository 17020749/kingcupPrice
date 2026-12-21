<script setup lang="ts">
import type { Product } from '~/types/product';
defineProps<{ product: Product }>();
function openPartner(url: string) {
  if (!url) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}
</script>

<template>
  <article class="finance-card">
    <div class="finance-card-top">
      <div class="finance-logo">
        <img v-if="product.logoUrl" :src="product.logoUrl" :alt="product.provider" loading="lazy">
        <span v-else>{{ product.provider.slice(0, 1).toUpperCase() }}</span>
      </div>
      <span v-if="product.badge" class="finance-badge">{{ product.badge }}</span>
      <span v-else class="finance-category">{{ product.category }}</span>
    </div>
    <div class="finance-provider">{{ product.provider }}</div>
    <h3>{{ product.name }}</h3>
    <p class="finance-summary">{{ product.description }}</p>
    <div class="finance-facts">
      <div><span>Hạn mức / giá trị</span><b>{{ product.amountInfo }}</b></div>
      <div><span>Lãi suất / chi phí</span><b>{{ product.rateInfo }}</b></div>
      <div><span>Kỳ hạn / điều khoản</span><b>{{ product.termInfo }}</b></div>
    </div>
    <div class="finance-card-bottom">
      <span>Thông tin có thể thay đổi theo chính sách đối tác.</span>
      <button :disabled="!product.affiliateUrl" @click="openPartner(product.affiliateUrl)">
        {{ product.affiliateUrl ? 'Xem tại đối tác' : 'Đang cập nhật' }} <span>↗</span>
      </button>
    </div>
  </article>
</template>
