
<script setup>
import {
  Plus,
  Search,
  Edit,
  Delete,
  RefreshLeft
} from '@element-plus/icons-vue'

import {
  ElMessage,
  ElMessageBox
} from 'element-plus'

import {
  categories,
  productStatuses,
  getStockStatus
} from '~/utils/productValidation'

definePageMeta({
  layout: 'admin'
})

useSeoMeta({
  title: 'Product Management | ShopOps'
})

// Shared catalogue data and CRUD operations.
const {
  products,
  addProduct,
  updateProduct,
  archiveProduct
} = useProducts()

// Search and filter state.
const search = ref('')
const selectedCategory = ref('')
const selectedStatus = ref('')
const selectedStock = ref('')

// Pagination.
const currentPage = ref(1)
const pageSize = 8

// Dialog state.
const dialogVisible = ref(false)
const editingProduct = ref(null)
const formKey = ref(0)

// Summary statistics.
const totalProducts = computed(() =>
  products.value.length
)

const publishedCount = computed(() =>
  products.value.filter(
    p => p.status === 'published'
  ).length
)

const lowStockCount = computed(() =>
  products.value.filter(
    p => p.stock > 0 && p.stock <= 5
  ).length
)

const outOfStockCount = computed(() =>
  products.value.filter(
    p => p.stock === 0
  ).length
)

const stats = computed(() => [
  {
    label: 'Total Products',
    value: totalProducts.value,
    color: '#233449'
  },
  {
    label: 'Published',
    value: publishedCount.value,
    color: '#27834b'
  },
  {
    label: 'Low Stock',
    value: lowStockCount.value,
    color: '#c58a16'
  },
  {
    label: 'Out of Stock',
    value: outOfStockCount.value,
    color: '#c0392b'
  }
])

// Search and filtering.
const filteredProducts = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  return products.value.filter(product => {

    const matchesSearch =
      product.name.toLowerCase().includes(keyword) ||
      product.sku.toLowerCase().includes(keyword)

    const matchesCategory =
      !selectedCategory.value ||
      product.category === selectedCategory.value

    const matchesStatus =
      !selectedStatus.value ||
      product.status === selectedStatus.value

    let matchesStock = true

    if (selectedStock.value === 'in-stock') {
      matchesStock = product.stock > 5
    }

    if (selectedStock.value === 'low-stock') {
      matchesStock =
        product.stock > 0 && product.stock <= 5
    }

    if (selectedStock.value === 'out-of-stock') {
      matchesStock = product.stock === 0
    }

    return (
      matchesSearch &&
      matchesCategory &&
      matchesStatus &&
      matchesStock
    )
  })
})

// Display one page of filtered products.
const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * pageSize

  return filteredProducts.value.slice(
    start,
    start + pageSize
  )
})

// Return to page one when filters change.
watch(
  [search, selectedCategory, selectedStatus, selectedStock],
  () => {
    currentPage.value = 1
  }
)

// Avoid displaying a page that no longer exists.
watch(
  () => filteredProducts.value.length,
  total => {
    const maxPage = Math.max(
      1,
      Math.ceil(total / pageSize)
    )

    currentPage.value = Math.min(
      currentPage.value,
      maxPage
    )
  }
)

function resetFilters() {
  search.value = ''
  selectedCategory.value = ''
  selectedStatus.value = ''
  selectedStock.value = ''
  currentPage.value = 1
}

function formatPrice(price) {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR'
  }).format(price)
}

function getPublicationType(status) {
  if (status === 'published') return 'success'
  if (status === 'draft') return 'warning'

  return 'info'
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

function handleImageError(event) {
  const img = event.target

  if (!img.src.endsWith('/images/placeholder.svg')) {
    img.src = '/images/placeholder.svg'
  }
}

// CREATE
function openAddDialog() {
  editingProduct.value = null
  formKey.value++
  dialogVisible.value = true
}

// UPDATE
function openEditDialog(product) {
  editingProduct.value = { ...product }
  formKey.value++
  dialogVisible.value = true
}

function handleSave(product) {
  try {
    if (editingProduct.value) {

      updateProduct(
        editingProduct.value.id,
        product
      )

      ElMessage.success(
        'Product updated successfully.'
      )

    } else {

      addProduct(product)

      resetFilters()

      currentPage.value = Math.max(
        1,
        Math.ceil(products.value.length / pageSize)
      )

      ElMessage.success(
        'Product created successfully.'
      )
    }

    dialogVisible.value = false

  } catch (error) {
    console.error(error)

    ElMessage.error(
      'Unable to save product changes.'
    )
  }
}

// ARCHIVE
async function handleArchive(product) {
  try {
    await ElMessageBox.confirm(
      `Archive "${product.name}"? It will be hidden from the storefront.`,
      'Archive Product',
      {
        confirmButtonText: 'Archive',
        cancelButtonText: 'Cancel',
        type: 'warning'
      }
    )
  } catch {
    return
  }

  try {
    archiveProduct(product.id)

    ElMessage.success(
      'Product archived successfully.'
    )
  } catch (error) {
    console.error(error)
    ElMessage.error('Unable to save archive changes.')
  }
}

// RESTORE
async function handleRestore(product) {
  try {
    await ElMessageBox.confirm(
      `Restore "${product.name}" as a draft?`,
      'Restore Product',
      {
        confirmButtonText: 'Restore',
        cancelButtonText: 'Cancel',
        type: 'info'
      }
    )
  } catch {
    return
  }

  try {
    updateProduct(product.id, {
      status: 'draft'
    })

    ElMessage.success(
      'Product restored as a draft.'
    )
  } catch (error) {
    console.error(error)
    ElMessage.error('Unable to save restore changes.')
  }
}
</script>

<template>
  <div class="products-page">

    <!-- PAGE HEADER -->

    <div class="page-heading">

      <div>
        <h1>Product Management</h1>

        <p>
          Manage your product catalogue,
          pricing and inventory.
        </p>
      </div>

      <el-button
        type="primary"
        :icon="Plus"
        size="large"
        @click="openAddDialog"
      >
        Add Product
      </el-button>

    </div>

    <!-- SUMMARY STATISTICS -->

    <div class="stats-grid">

      <el-card
        v-for="stat in stats"
        :key="stat.label"
        shadow="never"
        class="summary-card"
      >

        <span class="stat-label">
          {{ stat.label }}
        </span>

        <strong
          class="stat-value"
          :style="{ color: stat.color }"
        >
          {{ stat.value }}
        </strong>

      </el-card>

    </div>

    <!-- PRODUCT TABLE AND FILTERS -->

    <el-card shadow="never" class="table-card">

    <el-form
      class="filter-bar"
      label-position="top"
      @submit.prevent
    >

      <!-- Search filter -->
      <el-form-item
        label="Search"
        class="filter-field search-field"
      >
        <el-input
          id="product-search"
          name="product-search"
          v-model="search"
          aria-label="Search products"
          placeholder="Search name or SKU..."
          :prefix-icon="Search"
          clearable
        />
      </el-form-item>

      <!-- Category filter -->
      <el-form-item
        label="Category"
        class="filter-field"
      >
        <el-select
          id="category-filter"
          name="category-filter"
          v-model="selectedCategory"
          aria-label="Category"
          placeholder="All Categories"
        >
          <el-option
            label="All Categories"
            value=""
          />

          <el-option
            v-for="category in categories"
            :key="category"
            :label="category"
            :value="category"
          />
        </el-select>
      </el-form-item>

      <!-- Publication status filter -->
      <el-form-item
        label="Publication Status"
        class="filter-field"
      >
        <el-select
          id="status-filter"
          name="status-filter"
          v-model="selectedStatus"
          aria-label="Publication Status"
          placeholder="All Statuses"
        >
          <el-option
            label="All Statuses"
            value=""
          />

          <el-option
            v-for="status in productStatuses"
            :key="status"
            :label="capitalize(status)"
            :value="status"
          />
        </el-select>
      </el-form-item>

      <!-- Inventory status filter -->
      <el-form-item
        label="Inventory Status"
        class="filter-field"
      >
        <el-select
          id="stock-filter"
          name="stock-filter"
          v-model="selectedStock"
          aria-label="Inventory Status"
          placeholder="All Stock Levels"
        >
          <el-option
            label="All Stock Levels"
            value=""
          />

          <el-option
            label="In Stock"
            value="in-stock"
          />

          <el-option
            label="Low Stock"
            value="low-stock"
          />

          <el-option
            label="Out of Stock"
            value="out-of-stock"
          />
        </el-select>
      </el-form-item>

      <!-- Reset filters -->
      <el-button
        :icon="RefreshLeft"
        class="reset-filter-button"
        @click="resetFilters"
      >
        Reset
      </el-button>

    </el-form>



      <!-- RESULTS COUNT -->

      <p class="results-count">
        {{ filteredProducts.length }}
        of {{ totalProducts }} products
      </p>

      <!-- PRODUCTS TABLE -->

      <el-table
        :data="paginatedProducts"
        row-key="id"
        stripe
        style="width: 100%"
        empty-text="No products found"
      >

        <!-- Image -->

        <el-table-column
          label="Image"
          width="85"
        >

          <template #default="{ row }">

            <img
              :key="row.image"
              :src="row.image || '/images/placeholder.svg'"
              :alt="row.imageAlt || row.name"
              class="product-thumbnail"
              @error="handleImageError"
            />

          </template>

        </el-table-column>

        <!-- Product information -->

        <el-table-column
          label="Product"
          min-width="200"
        >

          <template #default="{ row }">

            <div class="product-information">

              <strong>{{ row.name }}</strong>

              <span>{{ row.sku }}</span>

            </div>

          </template>

        </el-table-column>

        <el-table-column
          prop="category"
          label="Category"
          min-width="130"
        />

        <!-- Pricing -->

        <el-table-column
          label="Price"
          width="100"
        >

          <template #default="{ row }">
            {{ formatPrice(row.price) }}
          </template>

        </el-table-column>

        <!-- Inventory -->

        <el-table-column
          label="Stock"
          min-width="135"
        >

          <template #default="{ row }">

            <div class="stock-cell">

              <strong>
                {{ row.stock }} units
              </strong>

              <el-tag
                :type="getStockStatus(row.stock).type"
                size="small"
              >
                {{ getStockStatus(row.stock).label }}
              </el-tag>

            </div>

          </template>

        </el-table-column>

        <!-- Publication status -->

        <el-table-column
          label="Status"
          width="110"
        >

          <template #default="{ row }">

            <el-tag
              :type="getPublicationType(row.status)"
            >
              {{ capitalize(row.status) }}
            </el-tag>

          </template>

        </el-table-column>

        <!-- Actions -->

        <el-table-column
          label="Actions"
          min-width="160"
        >

          <template #default="{ row }">

            <div class="table-actions">

              <el-button
                type="primary"
                :icon="Edit"
                link
                @click="openEditDialog(row)"
              >
                Edit
              </el-button>

              <el-button
                v-if="row.status !== 'archived'"
                type="danger"
                :icon="Delete"
                link
                @click="handleArchive(row)"
              >
                Archive
              </el-button>

              <el-button
                v-else
                type="success"
                :icon="RefreshLeft"
                link
                @click="handleRestore(row)"
              >
                Restore
              </el-button>

            </div>

          </template>

        </el-table-column>

      </el-table>

      <!-- PAGINATION -->

      <div class="pagination-container">

        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="filteredProducts.length"
          layout="total, prev, pager, next"
          :pager-count="5"
          background
        />

      </div>

    </el-card>

    <!-- ADD / EDIT PRODUCT DIALOG -->

    <el-dialog
      v-model="dialogVisible"
      :title="editingProduct ? 'Edit Product' : 'Add New Product'"
      width="min(680px, 94vw)"
      :close-on-click-modal="false"
      destroy-on-close
    >

      <ProductForm
        v-if="dialogVisible"
        :key="formKey"
        :product="editingProduct"
        :products="products"
        @save="handleSave"
        @cancel="dialogVisible = false"
      />

    </el-dialog>

  </div>
</template>

<style scoped>
.products-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.page-heading h1 {
  font-size: 30px;
  color: #233449;
  margin: 0 0 6px;
}

.page-heading p {
  margin: 0;
  color: #8492a6;
  font-size: 14px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
}

.summary-card {
  border-radius: 10px;
}

.stat-label {
  display: block;
  color: #8492a6;
  font-size: 13px;
  margin-bottom: 8px;
}

.stat-value {
  display: block;
  font-size: 30px;
  line-height: 1.2;
}

.table-card {
  border-radius: 10px;
}


.filter-bar {
  display: grid;
  grid-template-columns:
    minmax(200px, 1.5fr)
    repeat(3, minmax(160px, 1fr))
    auto;
  align-items: end;
  gap: 16px;
  margin-bottom: 20px;
}

.filter-field {
  min-width: 0;
  width: 100%;
  margin-bottom: 0;
}

.filter-field :deep(.el-form-item__label) {
  font-size: 13px;
  font-weight: 600;
  color: #233449;
  line-height: 20px;
  margin-bottom: 8px;
}


.filter-field label {
  font-size: 13px;
  font-weight: 600;
  color: #233449;
  line-height: 20px;
}

.search-field {
  width: 100%;
  min-width: 0;
}

.filter-field .el-input,
.filter-field .el-select {
  width: 100%;
}

.reset-filter-button {
  align-self: end;
  height: 32px;
  margin: 0;
}


.search-input {
  flex: 1;
  min-width: 200px;
}

.filter-select {
  width: 155px;
}

.results-count {
  color: #8492a6;
  font-size: 13px;
  margin-bottom: 16px;
}

.product-thumbnail {
  display: block;
  width: 56px;
  height: 56px;
  object-fit: cover;
  border-radius: 7px;
  border: 1px solid #e4e7ed;
}

.product-information {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.product-information strong {
  color: #233449;
  font-size: 14px;
}

.product-information span {
  color: #8492a6;
  font-size: 12px;
}

.stock-cell {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 6px;
}

.table-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.table-actions .el-button {
  margin: 0;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  overflow-x: auto;
}


@media (max-width: 1200px) {
  .filter-bar {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .reset-filter-button {
    grid-column: 1 / -1;
    justify-self: end;
  }
}

@media (max-width: 600px) {
  .filter-bar {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .reset-filter-button {
    width: 100%;
  }
}



</style>
