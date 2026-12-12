
<script setup>
const { publishedProducts } = useProducts()

const featuredProducts = computed(() =>
  publishedProducts.value.slice(0, 4)
)

const categories = [
  {
    name: 'Cucina',
    description: 'Accessori per la cucina quotidiana',
    image: '/images/mug.jpg'
  },
  {
    name: 'Decorazione',
    description: 'Dettagli che rendono unica la tua casa',
    image: '/images/ceramic-vase.jpg'
  },
  {
    name: 'Organizzazione',
    description: 'Soluzioni pratiche per ogni spazio',
    image: '/images/storage-basket.jpg'
  }
]

function handleImageError(event) {
  const img = event.target

  if (!img.src.endsWith('/images/placeholder.svg')) {
    img.src = '/images/placeholder.svg'
  }
}

useSeoMeta({
  title: 'CasaDemo | Accessori per la casa e la cucina',
  description:
    'Scopri la collezione CasaDemo di accessori per la cucina, decorazione e organizzazione della casa.'
})
</script>

<template>
  <div class="container">

    <!-- Hero section -->
    <section class="hero">

      <div class="hero-content">

        <span class="eyebrow">
          DESIGN PER LA TUA CASA
        </span>

        <h1>La bellezza delle piccole cose.</h1>

        <p>
          Scopri accessori semplici, eleganti e funzionali
          per rendere ogni ambiente della tua casa speciale.
        </p>

        <NuxtLink
          to="/prodotti"
          class="primary-button"
        >
          Scopri i prodotti
        </NuxtLink>

      </div>

      <img
        src="/images/ceramic-vase.jpg"
        alt="Vaso decorativo CasaDemo"
        class="hero-image"
        @error="handleImageError"
      />

    </section>

    <!-- Categories -->
    <section class="home-section">

      <h2 class="section-title">
        Esplora le categorie
      </h2>

      <div class="category-grid">

        <NuxtLink
          v-for="category in categories"
          :key="category.name"
          :to="{
            path: '/prodotti',
            query: { category: category.name }
          }"
          class="category-card"
        >

          <img
            :src="category.image"
            :alt="category.name"
            loading="lazy"
            @error="handleImageError"
          />

          <div class="category-content">
            <h3>{{ category.name }}</h3>
            <p>{{ category.description }}</p>
          </div>

        </NuxtLink>

      </div>

    </section>

    <!-- Featured products -->
    <section class="home-section">

      <div class="section-heading">

        <h2 class="section-title">
          Prodotti in evidenza
        </h2>

        <NuxtLink
          to="/prodotti"
          class="view-all"
        >
          Vedi tutti →
        </NuxtLink>

      </div>

      <div class="product-grid">

        <ProductCard
          v-for="product in featuredProducts"
          :key="product.id"
          :product="product"
        />

      </div>

    </section>

    <!-- Brand introduction -->
    <section class="about-section">

      <h2>La nostra filosofia</h2>

      <p>
        CasaDemo nasce dall'idea di rendere la casa
        un luogo accogliente, organizzato e personale,
        attraverso oggetti dal design essenziale
        e dalla funzionalità quotidiana.
      </p>

    </section>

  </div>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  align-items: center;
  gap: 40px;
  padding: 48px;
  margin-top: 30px;
  background: #ede8df;
  border-radius: 16px;
}

.eyebrow {
  color: #8c7358;
  font-size: 12px;
  letter-spacing: 3px;
  font-weight: 700;
}

.hero h1 {
  font-size: clamp(32px, 5vw, 56px);
  margin: 16px 0;
  line-height: 1.15;
}

.hero p {
  color: #666666;
  font-size: 17px;
  max-width: 460px;
  margin-bottom: 24px;
}

.hero-image {
  width: 100%;
  height: 360px;
  object-fit: cover;
  border-radius: 12px;
}

.home-section {
  margin-top: 56px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.category-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e8e4de;
  transition: transform 0.2s;
}

.category-card:hover {
  transform: translateY(-4px);
}

.category-card img {
  width: 100%;
  height: 180px;
  object-fit: cover;
  display: block;
}

.category-content {
  padding: 20px;
}

.category-content h3 {
  margin: 0 0 8px;
}

.category-content p {
  margin: 0;
  color: #777777;
  font-size: 14px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.view-all {
  color: #283d32;
  font-size: 14px;
  font-weight: 600;
}

.about-section {
  text-align: center;
  background: #ede8df;
  margin-top: 56px;
  padding: 36px;
  border-radius: 12px;
}

.about-section p {
  max-width: 700px;
  margin: 0 auto;
  color: #666666;
}

@media (max-width: 768px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 24px;
    gap: 24px;
  }

  .hero-image {
    height: 260px;
  }

  .category-grid {
    grid-template-columns: 1fr;
  }

  .home-section {
    margin-top: 32px;
  }
}
</style>
