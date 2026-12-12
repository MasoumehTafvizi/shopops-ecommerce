
<script setup>
const route = useRoute()

const {
  publishedProducts,
  initialized
} = useProducts()

const product = computed(() =>
  publishedProducts.value.find(
    item => item.slug === route.params.slug
  )
)

const formattedPrice = computed(() => {
  if (!product.value) return ''

  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR'
  }).format(product.value.price)
})

const stockStatus = computed(() => {
  if (!product.value) return ''

  if (product.value.stock === 0) {
    return 'Esaurito'
  }

  if (product.value.stock <= 5) {
    return 'Disponibilità limitata'
  }

  return 'Disponibile'
})

const stockClass = computed(() => {
  if (!product.value) return ''

  if (product.value.stock === 0) {
    return 'out-of-stock'
  }

  if (product.value.stock <= 5) {
    return 'low-stock'
  }

  return 'in-stock'
})

const relatedProducts = computed(() => {
  if (!product.value) return []

  return publishedProducts.value
    .filter(item =>
      item.category === product.value.category &&
      item.id !== product.value.id
    )
    .slice(0, 3)
})

function handleImageError(event) {
  const img = event.target

  if (!img.src.endsWith('/images/placeholder.svg')) {
    img.src = '/images/placeholder.svg'
  }
}

// Dynamic SEO metadata.
useSeoMeta({
  title: () =>
    product.value?.seoTitle ||
    (product.value
      ? `${product.value.name} | CasaDemo`
      : 'Prodotto non trovato | CasaDemo'),

  description: () =>
    product.value?.seoDescription ||
    product.value?.description ||
    '',

  ogTitle: () => product.value?.name || 'CasaDemo',

  ogDescription: () =>
    product.value?.seoDescription ||
    product.value?.description ||
    '',

  ogImage: () =>
    product.value?.image || '/images/placeholder.svg'
})
</script>

<template>
  <div class="container detail-container">

    <!-- Product found -->
    <div v-if="product">

      <!-- Breadcrumb navigation -->
      <nav class="breadcrumb">
        <NuxtLink to="/">Home</NuxtLink>

        <span> / </span>

        <NuxtLink to="/prodotti">
          Prodotti
        </NuxtLink>

        <span> / {{ product.name }}</span>
      </nav>

      <!-- Product detail -->
      <section class="product-detail">

        <div class="image-container">

          <img
            :key="product.image"
            :src="product.image || '/images/placeholder.svg'"
            :alt="product.imageAlt || product.name"
            class="detail-image"
            @error="handleImageError"
          />

        </div>

        <div class="product-info">

          <span class="category-label">
            {{ product.category }}
          </span>

          <h1>{{ product.name }}</h1>

          <p class="price">
            {{ formattedPrice }}
          </p>

          <p
            class="stock-status"
            :class="stockClass"
          >
            ● {{ stockStatus }}
          </p>

          <p class="description">
            {{ product.description }}
          </p>

          <div class="product-specifications">

            <div class="spec-row">
              <strong>Codice prodotto</strong>
              <span>{{ product.sku }}</span>
            </div>

            <div class="spec-row">
              <strong>Categoria</strong>
              <span>{{ product.category }}</span>
            </div>

            <div class="spec-row">
              <strong>Disponibilità</strong>
              <span>{{ product.stock }} unità</span>
            </div>

          </div>

          <p class="demo-note">
            Prodotto dimostrativo.
            Gli acquisti online non sono disponibili.
          </p>

          <NuxtLink
            to="/prodotti"
            class="primary-button"
          >
            ← Torna ai prodotti
          </NuxtLink>

        </div>

      </section>

      <!-- Related products -->
      <section
        v-if="relatedProducts.length"
        class="related-section"
      >

        <h2 class="section-title">
          Potrebbe interessarti anche
        </h2>

        <div class="product-grid">

          <ProductCard
            v-for="item in relatedProducts"
            :key="item.id"
            :product="item"
          />

        </div>

      </section>

    </div>

    <!-- Wait for browser-local products -->
    <div v-else-if="!initialized" class="not-found">
      <p>Caricamento prodotto...</p>
    </div>

    <!-- Product not found -->
    <div v-else class="not-found">

      <h1>Prodotto non trovato</h1>

      <p>
        Il prodotto non è disponibile oppure
        non fa più parte del nostro catalogo.
      </p>

      <NuxtLink
        to="/prodotti"
        class="primary-button"
      >
        Torna al catalogo
      </NuxtLink>

    </div>

  </div>
</template>

<style scoped>
.detail-container {
  padding-top: 30px;
}

.breadcrumb {
  color: #777777;
  font-size: 14px;
  margin-bottom: 24px;
}

.breadcrumb a:hover {
  text-decoration: underline;
}

.product-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  padding: 32px;
  background: white;
  border-radius: 16px;
  border: 1px solid #e8e4de;
}

.image-container {
  display: flex;
  align-items: flex-start;
}

.detail-image {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 12px;
  background: #f8f5f0;
}

.category-label {
  color: #8c7358;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 2px;
}

.product-info h1 {
  font-size: 36px;
  margin: 14px 0;
}

.price {
  font-size: 32px;
  font-weight: 700;
  color: #283d32;
  margin: 12px 0;
}

.stock-status {
  font-size: 14px;
  font-weight: 600;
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

.description {
  color: #666666;
  line-height: 1.8;
}

.product-specifications {
  margin: 24px 0;
}

.spec-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-bottom: 1px solid #eeeeee;
  font-size: 14px;
}

.spec-row span {
  color: #777777;
}

.demo-note {
  color: #777777;
  background: #f8f5f0;
  padding: 12px;
  border-radius: 6px;
  font-size: 13px;
  margin-bottom: 24px;
}

.related-section {
  margin-top: 48px;
}

.not-found {
  padding: 60px 20px;
  text-align: center;
}

@media (max-width: 768px) {
  .product-detail {
    grid-template-columns: 1fr;
    gap: 24px;
    padding: 20px;
  }

  .product-info h1 {
    font-size: 28px;
  }
}
</style>
