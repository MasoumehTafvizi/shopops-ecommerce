
<script setup>
const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const formattedPrice = computed(() => {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR'
  }).format(props.product.price)
})

const stockStatus = computed(() => {
  if (props.product.stock === 0) {
    return 'Esaurito'
  }

  if (props.product.stock <= 5) {
    return 'Disponibilità limitata'
  }

  return 'Disponibile'
})

const stockClass = computed(() => {
  if (props.product.stock === 0) {
    return 'out-of-stock'
  }

  if (props.product.stock <= 5) {
    return 'low-stock'
  }

  return 'in-stock'
})

function handleImageError(event) {
  const img = event.target

  if (!img.src.endsWith('/images/placeholder.svg')) {
    img.src = '/images/placeholder.svg'
  }
}
</script>

<template>
  <article class="product-card">

    <!-- Product photograph -->
    <NuxtLink :to="`/prodotti/${product.slug}`">
      <img
        class="product-image"
        :src="product.image || '/images/placeholder.svg'"
        :alt="product.imageAlt || product.name"
        loading="lazy"
        @error="handleImageError"
      />
    </NuxtLink>

    <!-- Product information -->
    <div class="product-content">

      <span class="product-category">
        {{ product.category }}
      </span>

      <h2 class="product-name">
        {{ product.name }}
      </h2>

      <p class="product-price">
        {{ formattedPrice }}
      </p>

      <p
        class="stock-status"
        :class="stockClass"
      >
        ● {{ stockStatus }}
      </p>

      <NuxtLink
        class="product-button"
        :to="`/prodotti/${product.slug}`"
      >
        Scopri di più
      </NuxtLink>

    </div>

  </article>
</template>

<style scoped>
.product-card {
  background: #ffffff;
  border: 1px solid #e8e4de;
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
}

.product-image {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  background: #f8f5f0;
}

.product-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.product-category {
  color: #777777;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.product-name {
  font-size: 18px;
  font-weight: 600;
  color: #283d32;
  margin: 10px 0;
}

.product-price {
  font-size: 22px;
  font-weight: 700;
  color: #333333;
  margin: 10px 0;
}

.stock-status {
  font-size: 13px;
  margin-bottom: 16px;
}

.in-stock {
  color: #27834b;
}

.low-stock {
  color: #c58a16;
}

.out-of-stock {
  color: #c0392b;
}

.product-button {
  display: block;
  text-align: center;
  background: #283d32;
  color: #ffffff;
  padding: 12px;
  border-radius: 6px;
  text-decoration: none;
  transition: background 0.2s;
  margin-top: auto;
}

.product-button:hover {
  background: #405b4c;
}
</style>
