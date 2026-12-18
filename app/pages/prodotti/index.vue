
<script setup>
const { publishedProducts } = useProducts()

const route = useRoute()

const search = ref('')
const selectedCategory = ref('')
const sortBy = ref('default')
const onlyAvailable = ref(false)

const categories = [
  'Cucina',
  'Decorazione',
  'Organizzazione'
]

// Read the category selected from the homepage.
watch(
  () => route.query.category,
  category => {
    selectedCategory.value =
      categories.includes(category) ? category : ''
  },
  { immediate: true }
)

const filteredProducts = computed(() => {
  let result = [...publishedProducts.value]

  const keyword = search.value.trim().toLowerCase()

  // Search by name or SKU.
  if (keyword) {
    result = result.filter(product =>
      product.name.toLowerCase().includes(keyword) ||
      product.sku.toLowerCase().includes(keyword)
    )
  }

  // Filter by category.
  if (selectedCategory.value) {
    result = result.filter(product =>
      product.category === selectedCategory.value
    )
  }

  // Filter available products.
  if (onlyAvailable.value) {
    result = result.filter(product => product.stock > 0)
  }

  // Sort products.
  if (sortBy.value === 'price-asc') {
    result.sort((a, b) => a.price - b.price)
  }

  if (sortBy.value === 'price-desc') {
    result.sort((a, b) => b.price - a.price)
  }

  if (sortBy.value === 'name') {
    result.sort((a, b) =>
      a.name.localeCompare(b.name, 'it')
    )
  }

  return result
})

function resetFilters() {
  search.value = ''
  selectedCategory.value = ''
  sortBy.value = 'default'
  onlyAvailable.value = false
}

useSeoMeta({
  title: 'Tutti i prodotti | CasaDemo',
  description:
    'Esplora tutti gli accessori CasaDemo per cucina, decorazione e organizzazione della casa.'
})
</script>

<template>
  <div class="container catalogue">

    <!-- Page heading -->
    <section class="page-heading">

      <NuxtLink to="/" class="breadcrumb">
        Home
      </NuxtLink>

      <span class="breadcrumb"> / Prodotti</span>

      <h1>I nostri prodotti</h1>

      <p>
        Scopri la nostra collezione di accessori per la casa.
      </p>

    </section>

    <!-- Filters -->
    <section class="filters">

      <div class="filter-field">
        <label for="search">Cerca</label>

        <input
          id="search"
          v-model="search"
          type="search"
          placeholder="Nome prodotto o SKU..."
        />
      </div>

      <div class="filter-field">
        <label for="category">Categoria</label>

        <select
          id="category"
          v-model="selectedCategory"
        >

          <option value="">
            Tutte le categorie
          </option>

          <option
            v-for="category in categories"
            :key="category"
            :value="category"
          >
            {{ category }}
          </option>

        </select>
      </div>

      <div class="filter-field">
        <label for="sort">Ordina per</label>

        <select id="sort" v-model="sortBy">
          <option value="default">Predefinito</option>

          <option value="price-asc">
            Prezzo crescente
          </option>

          <option value="price-desc">
            Prezzo decrescente
          </option>

          <option value="name">Nome A-Z</option>
        </select>
      </div>

      <label class="availability-filter">
        <input
          v-model="onlyAvailable"
          type="checkbox"
        />

        Solo disponibili
      </label>

    </section>

    <!-- Results information -->
    <div class="results-bar">

      <p>
        {{ filteredProducts.length }}
        {{ filteredProducts.length === 1
          ? 'prodotto trovato'
          : 'prodotti trovati' }}
      </p>

      <button
        class="reset-button"
        @click="resetFilters"
      >
        Reset filtri
      </button>

    </div>

    <!-- Product grid -->
    <div
      v-if="filteredProducts.length"
      class="product-grid"
    >

      <ProductCard
        v-for="product in filteredProducts"
        :key="product.id"
        :product="product"
      />

    </div>

    <!-- No results -->
    <div v-else class="empty-state">

      <h2>Nessun prodotto trovato</h2>

      <p>Prova a modificare i filtri di ricerca.</p>

      <button
        class="primary-button"
        @click="resetFilters"
      >
        Mostra tutti i prodotti
      </button>

    </div>

  </div>
</template>

<style scoped>
.catalogue {
  padding-top: 32px;
}

.breadcrumb {
  color: #777777;
  font-size: 14px;
}

.page-heading h1 {
  font-size: 40px;
  margin-bottom: 8px;
}

.page-heading p {
  color: #777777;
  margin-top: 0;
}

.filters {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 18px;
  padding: 24px;
  margin: 30px 0 16px;
  background: white;
  border: 1px solid #e8e4de;
  border-radius: 12px;
}

.filter-field {
  flex: 1;
  min-width: 180px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-field label {
  font-size: 14px;
  font-weight: 600;
  color: #283d32;
}

.filter-field input,
.filter-field select {
  width: 100%;
  min-height: 42px;
  border: 1px solid #dddddd;
  padding: 10px 12px;
  border-radius: 6px;
  background: white;
  color: #333333;
}

.filter-field input:focus,
.filter-field select:focus {
  outline: 2px solid #bc9976;
  outline-offset: 1px;
}

.availability-filter {
  display: flex;
  gap: 8px;
  align-items: center;
  min-height: 42px;
  font-size: 14px;
}

.availability-filter input {
  accent-color: #283d32;
}

.results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #777777;
  margin-bottom: 20px;
  font-size: 14px;
}

.reset-button {
  background: transparent;
  border: none;
  color: #283d32;
  text-decoration: underline;
}

.empty-state {
  padding: 60px 20px;
  background: white;
  text-align: center;
  border-radius: 12px;
}

@media (max-width: 600px) {
  .page-heading h1 {
    font-size: 30px;
  }

  .filters {
    flex-direction: column;
    align-items: stretch;
    padding: 16px;
  }
}
#category,
#sort {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;

  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23758078' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 18px;

  padding-right: 44px;
  cursor: pointer;
}
#search,
#category,
#sort {
  height: 46px;
  box-sizing: border-box;
}
</style>
