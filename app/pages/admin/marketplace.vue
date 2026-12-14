
<script setup>
import {
  Search,
  Edit,
  RefreshLeft,
  ShoppingBag,
  Check,
  Document
} from '@element-plus/icons-vue'

import { ElMessage } from 'element-plus'

import {
  parseAmazonPrice,
  validateAmazonListing,
  getPriceDifference
} from '~/utils/amazonValidation'

definePageMeta({
  layout: 'admin'
})

useSeoMeta({
  title: 'Amazon Marketplace | ShopOps'
})

// Shared product catalogue.
const {
  products,
  updateProduct
} = useProducts()

// Search and filter state.
const search = ref('')
const selectedStatus = ref('')
const selectedMethod = ref('')

// Pagination.
const currentPage = ref(1)
const pageSize = 8

// Listing editor.
const dialogVisible = ref(false)
const editingProduct = ref(null)
const form = ref(null)
const errors = ref({})

// Summary statistics.
const totalProducts = computed(() =>
  products.value.length
)

const readyCount = computed(() =>
  products.value.filter(
    p => p.amazonStatus === 'ready'
  ).length
)

const draftCount = computed(() =>
  products.value.filter(
    p => (p.amazonStatus || 'draft') === 'draft'
  ).length
)

const stats = computed(() => [
  {
    label: 'Total Products',
    value: totalProducts.value,
    icon: ShoppingBag,
    color: '#476fbd',
    background: '#edf2fc'
  },
  {
    label: 'Ready Listings',
    value: readyCount.value,
    icon: Check,
    color: '#27834b',
    background: '#eaf6ee'
  },
  {
    label: 'Draft Listings',
    value: draftCount.value,
    icon: Document,
    color: '#c58a16',
    background: '#fdf5e5'
  }
])

// Search and filter the marketplace catalogue.
const filteredProducts = computed(() => {
  const keyword = search.value
    .trim()
    .toLowerCase()

  return products.value.filter(product => {
    const matchesSearch = [
      product.name,
      product.sku,
      product.amazonTitle,
      product.asin
    ].some(value =>
      String(value ?? '')
        .toLowerCase()
        .includes(keyword)
    )

    const matchesStatus =
      !selectedStatus.value ||
      (product.amazonStatus || 'draft') ===
        selectedStatus.value

    const matchesMethod =
      !selectedMethod.value ||
      (selectedMethod.value === 'unassigned'
        ? !product.fulfillmentMethod
        : product.fulfillmentMethod ===
          selectedMethod.value)

    return (
      matchesSearch &&
      matchesStatus &&
      matchesMethod
    )
  })
})

const paginatedProducts = computed(() => {
  const start =
    (currentPage.value - 1) * pageSize

  return filteredProducts.value.slice(
    start,
    start + pageSize
  )
})

watch(
  [search, selectedStatus, selectedMethod],
  () => {
    currentPage.value = 1
  }
)

watch(
  () => filteredProducts.value.length,
  total => {
    currentPage.value = Math.min(
      currentPage.value,
      Math.max(1, Math.ceil(total / pageSize))
    )
  }
)

function resetFilters() {
  search.value = ''
  selectedStatus.value = ''
  selectedMethod.value = ''
  currentPage.value = 1
}

// Format prices using Italian currency notation.
function formatPrice(price) {
  if (
    price === null ||
    price === undefined ||
    !Number.isFinite(price)
  ) {
    return '—'
  }

  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR'
  }).format(price)
}

function formatDifference(value) {
  if (value === null) return '—'

  return (
    (value > 0 ? '+' : '') +
    formatPrice(value)
  )
}

function getListingStatus(product) {
  return product.amazonStatus === 'ready'
    ? 'Ready'
    : 'Draft'
}

function handleImageError(event) {
  const img = event.target

  if (!img.src.endsWith(
    '/images/placeholder.svg'
  )) {
    img.src = '/images/placeholder.svg'
  }
}

// Open the listing editor.
function openEditDialog(product) {
  editingProduct.value = { ...product }

  form.value = {
    sku: product.sku,
    amazonTitle: product.amazonTitle || '',
    amazonPrice: String(
      product.amazonPrice ?? ''
    ),
    fulfillmentMethod:
      product.fulfillmentMethod || '',
    asin: product.asin || ''
  }

  errors.value = {}
  dialogVisible.value = true
}

// Copy the website title.
function copyWebsiteTitle() {
  form.value.amazonTitle =
    editingProduct.value.name

  delete errors.value.amazonTitle
}

// Copy the website price.
function copyWebsitePrice() {
  form.value.amazonPrice = String(
    editingProduct.value.price
  )

  delete errors.value.amazonPrice
}

// Live price comparison inside the editor.
const priceDifference = computed(() => {
  if (!form.value || !editingProduct.value) {
    return null
  }

  return getPriceDifference({
    price: editingProduct.value.price,
    amazonPrice: form.value.amazonPrice
  })
})

// Live readiness validation.
const readinessErrors = computed(() => {
  if (!form.value) return {}

  return validateAmazonListing(
    form.value,
    true
  )
})

const readinessChecklist = computed(() => [
  {
    label: 'Amazon title provided',
    valid: !readinessErrors.value.amazonTitle
  },
  {
    label: 'Valid Amazon price',
    valid: !readinessErrors.value.amazonPrice
  },
  {
    label: 'Fulfillment method selected',
    valid:
      !readinessErrors.value.fulfillmentMethod
  },
  {
    label: 'SKU available',
    valid: !readinessErrors.value.sku
  },
  {
    label: 'ASIN format valid or left empty',
    valid: !readinessErrors.value.asin
  }
])

const completedChecks = computed(() =>
  readinessChecklist.value.filter(
    item => item.valid
  ).length
)

const readinessPercentage = computed(() =>
  Math.round(
    completedChecks.value /
    readinessChecklist.value.length * 100
  )
)

// Save only Amazon-related properties.
function saveListing(status) {
  if (!form.value || !editingProduct.value) {
    return
  }

  errors.value = validateAmazonListing(
    form.value,
    status === 'ready'
  )

  if (Object.keys(errors.value).length) {
    ElMessage.error(
      'Please correct the highlighted fields.'
    )

    return
  }

  const updatedFields = {
    amazonTitle: form.value.amazonTitle.trim(),

    amazonPrice: parseAmazonPrice(
      form.value.amazonPrice
    ),

    fulfillmentMethod:
      form.value.fulfillmentMethod,

    asin: form.value.asin
      .trim()
      .toUpperCase(),

    amazonStatus: status
  }

  try {
    updateProduct(
      editingProduct.value.id,
      updatedFields
    )

    ElMessage.success(
      status === 'ready'
        ? 'Listing marked as ready.'
        : 'Amazon draft saved successfully.'
    )

    dialogVisible.value = false

  } catch (error) {
    console.error(error)

    ElMessage.error(
      'Unable to save the Amazon listing.'
    )
  }
}
</script>

<template>
  <div class="marketplace-page">

    <!-- PAGE HEADING -->

    <div class="page-heading">
      <h1>Amazon Marketplace</h1>

      <p>
        Prepare and manage product listings
        for your Amazon sales channel.
      </p>
    </div>

    <!-- DEMO NOTICE -->

    <el-alert
      title="Amazon Listing Preparation — Demo Mode"
      description="Listings are stored locally. No data is submitted to Amazon Seller Central."
      type="info"
      :closable="false"
      show-icon
    />

    <!-- SUMMARY STATISTICS -->

    <div class="stats-grid">

      <el-card
        v-for="stat in stats"
        :key="stat.label"
        shadow="never"
        class="stat-card"
      >

        <div class="stat-content">

          <div
            class="stat-icon"
            :style="{
              color: stat.color,
              background: stat.background
            }"
          >
            <el-icon :size="26">
              <component :is="stat.icon" />
            </el-icon>
          </div>

          <div>
            <span class="stat-label">
              {{ stat.label }}
            </span>

            <strong
              class="stat-value"
              :style="{ color: stat.color }"
            >
              {{ stat.value }}
            </strong>
          </div>

        </div>

      </el-card>

    </div>

    <!-- MARKETPLACE TABLE -->

    <el-card shadow="never" class="table-card">

      <!-- FILTERS -->

      
      <el-form
        class="filter-bar"
        label-position="top"
        @submit.prevent
      >

        <!-- Search filter -->
        <el-form-item
          label="Search"
          class="filter-field"
        >
          <el-input
            id="marketplace-search"
            name="marketplace-search"
            v-model="search"
            aria-label="Search"
            placeholder="Search name, SKU or ASIN..."
            :prefix-icon="Search"
            clearable
          />
        </el-form-item>

        <!-- Listing status filter -->
        <el-form-item
          label="Listing Status"
          class="filter-field"
        >
          <el-select
            id="listing-status"
            name="listing-status"
            v-model="selectedStatus"
            aria-label="Listing Status"
            placeholder="All Statuses"
          >
            <el-option label="All Statuses" value="" />
            <el-option label="Ready" value="ready" />
            <el-option label="Draft" value="draft" />
          </el-select>
        </el-form-item>

        <!-- Fulfillment method filter -->
        <el-form-item
          label="Fulfillment Method"
          class="filter-field"
        >
          <el-select
            id="fulfillment-filter"
            name="fulfillment-filter"
            v-model="selectedMethod"
            aria-label="Fulfillment Method"
            placeholder="All Methods"
          >
            <el-option label="All Methods" value="" />
            <el-option label="FBA" value="FBA" />
            <el-option label="FBM" value="FBM" />
            <el-option
              label="Not Assigned"
              value="unassigned"
            />
          </el-select>
        </el-form-item>

        <!-- Reset filters -->
        <el-button
          :icon="RefreshLeft"
          class="reset-button"
          @click="resetFilters"
        >
          Reset
        </el-button>

      </el-form>


      <p class="results-count">
        {{ filteredProducts.length }}
        of {{ totalProducts }} products
      </p>

      <el-table
        :data="paginatedProducts"
        row-key="id"
        stripe
        style="width: 100%"
        empty-text="No listings found"
      >

        <!-- PRODUCT IMAGE -->

        <el-table-column
          label="Image"
          width="80"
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

        <!-- PRODUCT INFORMATION -->

        <el-table-column
          label="Product"
          min-width="200"
        >

          <template #default="{ row }">

            <div class="product-info">
              <strong>{{ row.name }}</strong>
              <span>{{ row.sku }}</span>
            </div>

          </template>

        </el-table-column>

        <!-- WEBSITE PRICE -->

        <el-table-column
          label="Website Price"
          width="125"
        >

          <template #default="{ row }">
            {{ formatPrice(row.price) }}
          </template>

        </el-table-column>

        <!-- AMAZON PRICE -->

        <el-table-column
          label="Amazon Price"
          width="125"
        >

          <template #default="{ row }">

            <strong>
              {{ formatPrice(row.amazonPrice) }}
            </strong>

          </template>

        </el-table-column>

        <!-- PRICE DIFFERENCE -->

        <el-table-column
          label="Difference"
          width="115"
        >

          <template #default="{ row }">

            <span class="price-difference">
              {{
                formatDifference(
                  getPriceDifference(row)
                )
              }}
            </span>

          </template>

        </el-table-column>

        <!-- INVENTORY -->

        <el-table-column
          prop="stock"
          label="Stock"
          width="75"
        />

        <!-- FULFILLMENT METHOD -->

        <el-table-column
          label="Method"
          width="100"
        >

          <template #default="{ row }">

            <el-tag
              v-if="row.fulfillmentMethod"
              :type="row.fulfillmentMethod === 'FBA'
                ? 'primary'
                : 'info'"
              effect="plain"
            >
              {{ row.fulfillmentMethod }}
            </el-tag>

            <span v-else class="muted">
              —
            </span>

          </template>

        </el-table-column>

        <!-- LISTING STATUS -->

        <el-table-column
          label="Status"
          width="100"
        >

          <template #default="{ row }">

            <el-tag
              :type="row.amazonStatus === 'ready'
                ? 'success'
                : 'warning'"
            >
              {{ getListingStatus(row) }}
            </el-tag>

          </template>

        </el-table-column>

        <!-- ACTIONS -->

        <el-table-column
          label="Actions"
          min-width="125"
        >

          <template #default="{ row }">

            <el-button
              type="primary"
              :icon="Edit"
              link
              @click="openEditDialog(row)"
            >
              Edit Listing
            </el-button>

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

    <!-- AMAZON LISTING EDITOR -->

    <el-dialog
      v-model="dialogVisible"
      title="Edit Amazon Listing"
      width="min(680px, 94vw)"
      :close-on-click-modal="false"
      destroy-on-close
    >

      <div v-if="editingProduct && form">

        <!-- SELECTED PRODUCT -->

        <div class="selected-product">

          <img
            :src="editingProduct.image || '/images/placeholder.svg'"
            :alt="editingProduct.name"
            class="selected-image"
            @error="handleImageError"
          />

          <div>

            <h3>{{ editingProduct.name }}</h3>

            <p>
              SKU: {{ editingProduct.sku }}
            </p>

            <p>
              Website inventory:
              {{ editingProduct.stock }} units
            </p>

            <el-tag
              :type="editingProduct.amazonStatus === 'ready'
                ? 'success'
                : 'warning'"
              size="small"
            >
              {{ getListingStatus(editingProduct) }}
            </el-tag>

          </div>

        </div>

        <el-form
          :model="form"
          label-position="top"
          @submit.prevent
        >

          <!-- AMAZON TITLE -->

          <el-form-item
            label="Amazon Product Title"
            :error="errors.amazonTitle"
          >

            <el-input
              v-model="form.amazonTitle"
              type="textarea"
              :rows="2"
              placeholder="Enter Amazon product title"
            />

            <el-button
              type="primary"
              link
              class="copy-button"
              @click="copyWebsiteTitle"
            >
              Copy website title
            </el-button>

          </el-form-item>

          <!-- PRICING -->

          <div class="form-grid">

            <el-form-item
              label="Website Price"
            >

              <el-input
                :model-value="formatPrice(editingProduct.price)"
                disabled
              />

            </el-form-item>

            <el-form-item
              label="Amazon Price (€)"
              :error="errors.amazonPrice"
            >

              <el-input
                v-model="form.amazonPrice"
                inputmode="decimal"
                placeholder="Enter Amazon price"
              />

              <el-button
                type="primary"
                link
                class="copy-button"
                @click="copyWebsitePrice"
              >
                Copy website price
              </el-button>

            </el-form-item>

          </div>

          <!-- PRICE COMPARISON -->

          <div class="comparison-box">

            <span>Price difference</span>

            <strong>
              {{ formatDifference(priceDifference) }}
            </strong>

          </div>

          <p class="field-help">
            Amazon price minus website price.
            This does not include fees or profit margins.
          </p>

          <!-- FULFILLMENT METHOD -->

          <el-form-item
            label="Fulfillment Method"
            :error="errors.fulfillmentMethod"
          >

            <el-select
              v-model="form.fulfillmentMethod"
              placeholder="Select fulfillment method"
              style="width: 100%"
            >

              <el-option
                label="Not assigned"
                value=""
              />

              <el-option
                label="FBA — Fulfillment by Amazon"
                value="FBA"
              />

              <el-option
                label="FBM — Fulfilled by Merchant"
                value="FBM"
              />

            </el-select>

          </el-form-item>

          <div
            v-if="form.fulfillmentMethod"
            class="method-description"
          >

            <p v-if="form.fulfillmentMethod === 'FBA'">
              Amazon handles order fulfillment,
              shipping and associated customer service.
            </p>

            <p v-else>
              The merchant is responsible for
              fulfilling and shipping customer orders.
            </p>

          </div>

          <!-- ASIN -->

          <el-form-item
            label="ASIN (Optional)"
            :error="errors.asin"
          >

            <el-input
              v-model="form.asin"
              placeholder="Enter an existing ASIN"
            />

            <p class="field-help">
              Leave empty if the product does not
              have a known Amazon catalogue identifier.
            </p>

          </el-form-item>

          <!-- READINESS CHECKLIST -->

          <el-divider />

          <h3 class="section-title-small">
            Listing Readiness
          </h3>

          <div class="readiness-header">

            <span>
              {{ completedChecks }}
              of {{ readinessChecklist.length }}
              checks passed
            </span>

            <strong>
              {{ readinessPercentage }}%
            </strong>

          </div>

          <el-progress
            :percentage="readinessPercentage"
            :show-text="false"
            :stroke-width="10"
            :color="readinessPercentage === 100
              ? '#27834b'
              : '#e6a23c'"
          />

          <div class="readiness-list">

            <div
              v-for="item in readinessChecklist"
              :key="item.label"
              class="readiness-item"
            >

              <span
                :class="item.valid
                  ? 'check-passed'
                  : 'check-failed'"
              >
                {{ item.valid ? '✓' : '○' }}
              </span>

              <span>{{ item.label }}</span>

            </div>

          </div>

          <el-alert
            v-if="Object.keys(errors).length"
            title="Please correct the highlighted fields."
            :description="Object.values(errors).join(' ')"
            type="error"
            :closable="false"
            show-icon
          />

          <p class="demo-note">
            Ready means the listing passes the
            ShopOps internal checklist.
            It is not published on Amazon.
          </p>

          <!-- FORM ACTIONS -->

          <div class="form-actions">

            <el-button
              @click="dialogVisible = false"
            >
              Cancel
            </el-button>

            <el-button
              @click="saveListing('draft')"
            >
              Save Draft
            </el-button>

            <el-button
              type="primary"
              :icon="Check"
              @click="saveListing('ready')"
            >
              Mark as Ready
            </el-button>

          </div>

        </el-form>

      </div>

    </el-dialog>

  </div>
</template>

<style scoped>
.marketplace-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.page-heading h1 {
  font-size: 30px;
  color: #233449;
  margin: 0 0 6px;
}

.page-heading p {
  color: #8492a6;
  font-size: 14px;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(
    3, minmax(0, 1fr)
  );
  gap: 20px;
}

.stat-card,
.table-card {
  border-radius: 10px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
}

.stat-label {
  display: block;
  color: #8492a6;
  font-size: 13px;
  margin-bottom: 5px;
}

.stat-value {
  display: block;
  font-size: 30px;
  line-height: 1.2;
}

/* FILTERS */

.filter-bar {
  display: grid;
  grid-template-columns:
    minmax(200px, 1.6fr)
    repeat(2, minmax(160px, 1fr))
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

.filter-field label {
  font-size: 13px;
  font-weight: 600;
  color: #233449;
  line-height: 20px;
}

.filter-field :deep(.el-form-item__label) {
  font-size: 13px;
  font-weight: 600;
  color: #233449;
  line-height: 20px;
  margin-bottom: 8px;
}

.filter-field .el-input,
.filter-field .el-select {
  width: 100%;
}

.reset-button {
  align-self: end;
  height: 32px;
  margin: 0;
}

.results-count {
  color: #8492a6;
  font-size: 13px;
  margin-bottom: 16px;
}

/* PRODUCT TABLE */

.product-thumbnail {
  display: block;
  width: 52px;
  height: 52px;
  object-fit: cover;
  border-radius: 7px;
  border: 1px solid #e4e7ed;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.product-info strong {
  color: #233449;
  font-size: 14px;
}

.product-info span,
.muted {
  font-size: 12px;
  color: #8492a6;
}

.price-difference {
  color: #526579;
  font-weight: 600;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  overflow-x: auto;
}

/* LISTING EDITOR */

.selected-product {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px;
  background: #f4f6f9;
  border-radius: 10px;
  margin-bottom: 24px;
}

.selected-image {
  width: 100px;
  height: 100px;
  object-fit: cover;
  flex-shrink: 0;
  border-radius: 8px;
}

.selected-product h3 {
  color: #233449;
  font-size: 17px;
  margin: 0 0 8px;
}

.selected-product p {
  color: #8492a6;
  font-size: 13px;
  margin: 4px 0;
}

.form-grid {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.copy-button {
  margin-top: 6px;
}

.comparison-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: #edf2fc;
  border-radius: 6px;
  color: #476fbd;
}

.field-help {
  width: 100%;
  color: #8492a6;
  font-size: 12px;
  line-height: 1.5;
  margin: 6px 0 16px;
}

.method-description {
  padding: 10px 14px;
  background: #f4f6f9;
  border-radius: 6px;
  margin-bottom: 20px;
}

.method-description p {
  color: #526579;
  font-size: 13px;
  margin: 0;
}

.section-title-small {
  color: #233449;
  font-size: 16px;
  margin: 0 0 18px;
}

.readiness-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: #526579;
  font-size: 13px;
}

.readiness-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 20px 0;
}

.readiness-item {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
}

.check-passed {
  color: #27834b;
  font-size: 18px;
  font-weight: bold;
}

.check-failed {
  color: #c58a16;
  font-size: 18px;
}

.demo-note {
  background: #f4f6f9;
  color: #8492a6;
  padding: 12px;
  font-size: 12px;
  border-radius: 6px;
  margin: 20px 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
}

.form-actions .el-button {
  margin: 0;
}

/* RESPONSIVE DESIGN */

@media (max-width: 1200px) {
  .filter-bar {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

@media (max-width: 600px) {
  .filter-bar,
  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-grid {
    gap: 0;
  }

  .reset-button {
    width: 100%;
  }

  .selected-image {
    width: 75px;
    height: 75px;
  }

  .form-actions {
    flex-direction: column;
  }

  .form-actions .el-button {
    width: 100%;
  }

  .page-heading h1 {
    font-size: 24px;
  }
}
</style>
