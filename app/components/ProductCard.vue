<script setup lang="ts">
import type { Product } from '~/types/product';
defineProps<{ product: Product }>();
function openPartner(url: string) {
  if (!url) return;
  window.open(url, '_blank', 'noopener,noreferrer');
}
</script>

<template>
  <article class="loan-card">
    <div class="loan-card-brand">
      <div class="loan-card-image">
        <img v-if="product.logoUrl" :src="product.logoUrl" :alt="product.provider" loading="lazy">
        <span v-else>{{ product.provider.slice(0, 1).toUpperCase() }}</span>
      </div>
      <div class="loan-card-heading">
        <small>{{ product.provider }}</small>
        <h3>{{ product.name }}</h3>
      </div>
      <span v-if="product.badge" class="loan-card-badge">{{ product.badge }}</span>
    </div>
    <div class="loan-card-amounts">
      <div><small>Khoản vay đầu tiên</small><strong>{{ product.firstLoanAmount || 'Xem tại đối tác' }}</strong></div>
      <div><small>Khoản vay tối đa</small><strong>{{ product.maxLoanAmount || 'Xem tại đối tác' }}</strong></div>
    </div>
    <div class="loan-card-meta">
      <span>Độ tuổi</span><b>{{ product.ageRange || 'Theo điều kiện đối tác' }}</b>
    </div>
    <p class="loan-card-note">{{ product.description }}</p>
    <button class="loan-card-cta" :disabled="!product.affiliateUrl" @click="openPartner(product.affiliateUrl)">
      {{ product.affiliateUrl ? 'VAY NGAY' : 'ĐANG CẬP NHẬT' }} <span>↗</span>
    </button>
    <small class="loan-card-disclaimer">Điều kiện, lãi suất và phê duyệt do đơn vị cung cấp quyết định.</small>
  </article>
</template>
