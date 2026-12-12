
<script setup>
import products from '~/data/products.json'

const publishedProducts = computed(() =>
  products.filter(
    product => product.status === 'published'
  )
)
</script>

<template>
  <main class="store-container">
    <header class="store-header">
      <h1>CasaDemo</h1>
      <p>Accessori per la casa e la cucina</p>
    </header>

    <h2>I nostri prodotti</h2>

    <div class="product-grid">
      <ProductCard
        v-for="product in publishedProducts"
        :key="product.id"
        :product="product"
      />
    </div>
  </main>
</template>

<style scoped>
.store-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 24px;
  font-family: Arial, sans-serif;
}

.store-header {
  text-align: center;
  padding: 40px 20px;
  margin-bottom: 40px;
  background: #f8f5f0;
  border-radius: 12px;
}

.store-header h1 {
  font-size: 42px;
  color: #283d32;
  margin: 0;
}

.store-header p {
  color: #777777;
  font-size: 18px;
}

h2 {
  color: #283d32;
  margin-bottom: 24px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fill, minmax(240px, 1fr)
  );
  gap: 24px;
}
</style>
