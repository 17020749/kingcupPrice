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
    <div class="loan-card-visual">
      <img
        v-if="product.logoUrl"
        class="loan-card-product-image"
        :src="product.logoUrl"
        :alt="product.name"
        loading="lazy"
      >
      <div v-else class="loan-card-image-fallback" aria-hidden="true">
        {{ product.name.slice(0, 1).toUpperCase() }}
      </div>
      <span v-if="product.badge" class="loan-card-badge">{{ product.badge }}</span>
    </div>

    <div class="loan-card-brand">
      <div class="loan-card-heading">
        <h3>{{ product.name }}</h3>
      </div>
    </div>

    <p v-if="product.description" class="loan-card-description">{{ product.description }}</p>
    <div v-if="product.content" class="loan-card-content">{{ product.content }}</div>

    <div class="loan-card-amounts">
      <div>
        <small>Khoản giải ngân lần đầu</small>
        <strong>{{ product.firstLoanAmount || 'Theo đối tác' }}</strong>
      </div>
      <div>
        <small>Hạn mức tối đa</small>
        <strong>{{ product.maxLoanAmount || product.amountInfo || 'Theo đối tác' }}</strong>
      </div>
    </div>

    <div class="loan-card-meta">
      <span>Độ tuổi</span>
      <b>{{ product.ageRange || 'Theo điều kiện đối tác' }}</b>
    </div>
    <div v-if="product.rateInfo?.trim()" class="loan-card-meta">
      <span>Lãi suất / chi phí</span>
      <b>{{ product.rateInfo }}</b>
    </div>
    <div v-if="product.termInfo?.trim()" class="loan-card-meta">
      <span>Kỳ hạn</span>
      <b>{{ product.termInfo }}</b>
    </div>

    <p class="loan-card-note">Thông tin mang tính tham khảo và có thể thay đổi theo chính sách của đối tác.</p>

    <button class="loan-card-cta" :disabled="!product.affiliateUrl" @click="openPartner(product.affiliateUrl)">
      {{ product.affiliateUrl ? 'XEM CHI TIẾT' : 'ĐANG CẬP NHẬT' }} <span>↗</span>
    </button>
  </article>
</template>
