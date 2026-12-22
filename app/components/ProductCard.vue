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
    <div class="loan-card-image">
      <img v-if="product.logoUrl" :src="product.logoUrl" :alt="product.name" loading="lazy">
      <span v-else aria-hidden="true">{{ product.name.slice(0, 1).toUpperCase() }}</span>
    </div>

    <div class="loan-card-body">
      <h3 class="loan-card-title">{{ product.name }}</h3>
      <p v-if="product.description" class="loan-card-description">{{ product.description }}</p>
      <div v-if="product.content" class="loan-card-content">{{ product.content }}</div>
    </div>

    <button class="loan-card-cta" :disabled="!product.affiliateUrl" @click="openPartner(product.affiliateUrl)">
      {{ product.affiliateUrl ? 'XEM CHI TIẾT' : 'ĐANG CẬP NHẬT' }} <span>↗</span>
    </button>
  </article>
</template>
