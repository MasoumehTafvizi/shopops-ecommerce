
<script setup>
import {
  Search,
  Edit,
  RefreshLeft,
  DataAnalysis,
  Check,
  Warning,
  Document
} from '@element-plus/icons-vue'

import { ElMessage } from 'element-plus'

import {
  seoLimits,
  auditProductSeo,
  getSeoStatus,
  getSeoColor
} from '~/utils/seoValidation'

definePageMeta({
  layout: 'admin'
})

useSeoMeta({
  title: 'SEO Management | ShopOps'
})

// Shared product catalogue.
const {
  products,
  updateProduct
} = useProducts()

// Search and filter state.
const search = ref('')
const selectedSeoStatus = ref('')
const selectedPublication = ref('')

// Pagination.
const currentPage = ref(1)
const pageSize = 8

// SEO editor state.
const dialogVisible = ref(false)
const editingProduct = ref(null)
const form = ref(null)

// Audit every product.
const auditedProducts = computed(() =>
  products.value.map(product => ({
    ...product,
    audit: auditProductSeo(product)
  }))
)

// Dashboard statistics.
const totalProducts = computed(() =>
  products.value.length
)

const completeCount = computed(() =>
  auditedProducts.value.filter(
    product => product.audit.status === 'complete'
  ).length
)

const needsAttentionCount = computed(() =>
  totalProducts.value - completeCount.value
)

const averageScore = computed(() => {
  if (!totalProducts.value) return 0

  const total = auditedProducts.value.reduce(
    (sum, product) =>
      sum + product.audit.passedChecks,
    0
  )

  return Math.round(
    total / (totalProducts.value * 3) * 100
  )
})

const stats = computed(() => [
  {
    label: 'Total Products',
    value: totalProducts.value,
    icon: Document,
    color: '#476fbd',
    background: '#edf2fc'
  },
  {
    label: 'SEO Complete',
    value: completeCount.value,
    icon: Check,
    color: '#27834b',
    background: '#eaf6ee'
  },
  {
    label: 'Needs Attention',
    value: needsAttentionCount.value,
    icon: Warning,
    color: '#c58a16',
    background: '#fdf5e5'
  },
  {
    label: 'Average Completeness',
    value: `${averageScore.value}%`,
    icon: DataAnalysis,
    color: '#8959ad',
    background: '#f3edf9'
  }
])

// Filter products.
const filteredProducts = computed(() => {
  const keyword = search.value
    .trim()
    .toLowerCase()

  return auditedProducts.value.filter(product => {
    const matchesSearch = [
      product.name,
      product.sku,
      product.seoTitle,
      product.seoDescription
    ].some(value =>
      String(value ?? '')
        .toLowerCase()
        .includes(keyword)
    )

    const matchesSeoStatus =
      !selectedSeoStatus.value ||
      product.audit.status === selectedSeoStatus.value

    const matchesPublication =
      !selectedPublication.value ||
      product.status === selectedPublication.value

    return (
      matchesSearch &&
      matchesSeoStatus &&
      matchesPublication
    )
  })
})

// Pagination.
const paginatedProducts = computed(() => {
  const start =
    (currentPage.value - 1) * pageSize

  return filteredProducts.value.slice(
    start,
    start + pageSize
  )
})

watch(
  [search, selectedSeoStatus, selectedPublication],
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
  selectedSeoStatus.value = ''
  selectedPublication.value = ''
  currentPage.value = 1
}

// Publication status.
function publicationType(status) {
  if (status === 'published') return 'success'
  if (status === 'draft') return 'warning'

  return 'info'
}

function capitalize(value) {
  const text = String(value ?? '')

  return text.charAt(0).toUpperCase() +
    text.slice(1)
}

// Image fallback.
function handleImageError(event) {
  const img = event.target

  if (!img.src.endsWith(
    '/images/placeholder.svg'
  )) {
    img.src = '/images/placeholder.svg'
  }
}

// Open the SEO editor.
function openEditDialog(product) {
  editingProduct.value = { ...product }

  form.value = {
    seoTitle: product.seoTitle || '',
    seoDescription: product.seoDescription || '',
    imageAlt: product.imageAlt || ''
  }

  dialogVisible.value = true
}

// Live audit while editing.
const liveAudit = computed(() =>
  auditProductSeo(form.value || {})
)

// Character counter progress.
function lengthPercentage(length, maximum) {
  return Math.min(
    100,
    Math.round(length / maximum * 100)
  )
}

function fieldColor(check) {
  if (check.valid) return '#27834b'

  return check.type === 'danger'
    ? '#f56c6c'
    : '#e6a23c'
}

// Use existing content as a starting point.
function useProductTitle() {
  if (!form.value || !editingProduct.value) {
    return
  }

  form.value.seoTitle =
    `${editingProduct.value.name} | CasaDemo`
}

function useProductDescription() {
  if (!form.value || !editingProduct.value) {
    return
  }

  form.value.seoDescription =
    editingProduct.value.description || ''
}

// Save only the SEO-related fields.
function saveSeo() {
  if (!form.value || !editingProduct.value) {
    return
  }

  try {
    updateProduct(
      editingProduct.value.id,
      {
        seoTitle: form.value.seoTitle.trim(),

        seoDescription:
          form.value.seoDescription.trim(),

        imageAlt: form.value.imageAlt.trim()
      }
    )

    ElMessage.success(
      'SEO information saved successfully.'
    )

    dialogVisible.value = false

  } catch (error) {
    console.error(error)

    ElMessage.error(
      'Unable to save SEO information.'
    )
  }
}
</script>

<template>
  <div class="seo-page">

    <!-- PAGE HEADER -->

    <div class="page-heading">

      <h1>SEO Management</h1>

      <p>
        Optimize product metadata and identify
        missing SEO information.
      </p>

    </div>

    <el-alert
      title="Product SEO Audit"
      description="Scores measure metadata completeness using ShopOps editing guidelines. They do not measure actual Google rankings."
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

    <!-- SEO AUDIT TABLE -->

    <el-card shadow="never" class="table-card">

      <!-- FILTERS -->

      <div class="filter-bar">

        <div class="filter-field">

          <label for="seo-search">
            Search
          </label>

          <el-input
            id="seo-search"
            v-model="search"
            placeholder="Search name or SKU..."
            :prefix-icon="Search"
            clearable
          />

        </div>

        <div class="filter-field">

          <label for="seo-status">
            SEO Status
          </label>

          <el-select
            id="seo-status"
            v-model="selectedSeoStatus"
            placeholder="All SEO Statuses"
          >

            <el-option
              label="All SEO Statuses"
              value=""
            />

            <el-option
              label="Complete"
              value="complete"
            />

            <el-option
              label="Missing Fields"
              value="missing"
            />

            <el-option
              label="Needs Review"
              value="needs-review"
            />

          </el-select>

        </div>

        <div class="filter-field">

          <label for="seo-publication">
            Publication Status
          </label>

          <el-select
            id="seo-publication"
            v-model="selectedPublication"
            placeholder="All Products"
          >

            <el-option
              label="All Products"
              value=""
            />

            <el-option
              label="Published"
              value="published"
            />

            <el-option
              label="Draft"
              value="draft"
            />

            <el-option
              label="Archived"
              value="archived"
            />

          </el-select>

        </div>

        <el-button
          :icon="RefreshLeft"
          class="reset-button"
          @click="resetFilters"
        >
          Reset
        </el-button>

      </div>

      <p class="results-count">
        {{ filteredProducts.length }}
        of {{ totalProducts }} products
      </p>

      <el-table
        :data="paginatedProducts"
        row-key="id"
        stripe
        style="width: 100%"
        empty-text="No products found"
      >

        <!-- IMAGE -->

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

        <!-- PRODUCT -->

        <el-table-column
          label="Product"
          min-width="200"
        >

          <template #default="{ row }">

            <div class="product-info">

              <strong>{{ row.name }}</strong>

              <span>{{ row.sku }}</span>

              <el-tag
                :type="publicationType(row.status)"
                size="small"
                effect="plain"
              >
                {{ capitalize(row.status) }}
              </el-tag>

            </div>

          </template>

        </el-table-column>

        <!-- SEO TITLE -->

        <el-table-column
          label="SEO Title"
          min-width="115"
        >

          <template #default="{ row }">

            <div class="audit-cell">

              <el-tag
                :type="row.audit.title.type"
                size="small"
              >
                {{ row.audit.title.status }}
              </el-tag>

              <span class="character-count">
                {{ row.audit.title.length }} chars
              </span>

            </div>

          </template>

        </el-table-column>

        <!-- META DESCRIPTION -->

        <el-table-column
          label="Meta Description"
          min-width="150"
        >

          <template #default="{ row }">

            <div class="audit-cell">

              <el-tag
                :type="row.audit.description.type"
                size="small"
              >
                {{ row.audit.description.status }}
              </el-tag>

              <span class="character-count">
                {{ row.audit.description.length }} chars
              </span>

            </div>

          </template>

        </el-table-column>

        <!-- ALT TEXT -->

        <el-table-column
          label="Alt Text"
          min-width="100"
        >

          <template #default="{ row }">

            <el-tag
              :type="row.audit.alt.type"
              size="small"
            >
              {{ row.audit.alt.status }}
            </el-tag>

          </template>

        </el-table-column>

        <!-- SEO SCORE -->

        <el-table-column
          label="SEO Score"
          min-width="125"
        >

          <template #default="{ row }">

            <div class="score-cell">

              <strong
                :style="{
                  color: getSeoColor(row.audit.score)
                }"
              >
                {{ row.audit.score }}%
              </strong>

              <el-progress
                :percentage="row.audit.score"
                :color="getSeoColor(row.audit.score)"
                :show-text="false"
                :stroke-width="7"
              />

            </div>

          </template>

        </el-table-column>

        <!-- OVERALL STATUS -->

        <el-table-column
          label="Status"
          min-width="130"
        >

          <template #default="{ row }">

            <el-tag
              :type="getSeoStatus(row.audit).type"
            >
              {{ getSeoStatus(row.audit).label }}
            </el-tag>

          </template>

        </el-table-column>

        <!-- ACTIONS -->

        <el-table-column
          label="Actions"
          min-width="110"
        >

          <template #default="{ row }">

            <el-button
              type="primary"
              :icon="Edit"
              link
              @click="openEditDialog(row)"
            >
              Edit SEO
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

    <!-- SEO EDITOR DIALOG -->

    <el-dialog
      v-model="dialogVisible"
      title="Edit Product SEO"
      width="min(760px, 94vw)"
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

          <div class="selected-information">

            <h3>{{ editingProduct.name }}</h3>

            <p>
              SKU: {{ editingProduct.sku }}
            </p>

            <p>
              Category: {{ editingProduct.category }}
            </p>

            <el-tag
              :type="publicationType(editingProduct.status)"
              size="small"
            >
              {{ capitalize(editingProduct.status) }}
            </el-tag>

          </div>

        </div>

        <el-form
          :model="form"
          label-position="top"
          @submit.prevent="saveSeo"
        >

          <!-- SEO TITLE -->

          <el-form-item label="SEO Title">

            <el-input
              v-model="form.seoTitle"
              placeholder="Enter an SEO-friendly title"
            />

            <div class="field-counter">

              <span>
                Recommended:
                {{ seoLimits.title.min }}–{{ seoLimits.title.max }}
                characters
              </span>

              <strong
                :style="{
                  color: fieldColor(liveAudit.title)
                }"
              >
                {{ liveAudit.title.length }}
                /
                {{ seoLimits.title.max }}
              </strong>

            </div>

            <el-progress
              class="field-progress"
              :percentage="lengthPercentage(
                liveAudit.title.length,
                seoLimits.title.max
              )"
              :color="fieldColor(liveAudit.title)"
              :show-text="false"
              :stroke-width="6"
            />

            <p
              class="field-message"
              :style="{
                color: fieldColor(liveAudit.title)
              }"
            >
              {{ liveAudit.title.message }}
            </p>

            <el-button
              type="primary"
              link
              @click="useProductTitle"
            >
              Use product name
            </el-button>

          </el-form-item>

          <!-- META DESCRIPTION -->

          <el-form-item label="Meta Description">

            <el-input
              v-model="form.seoDescription"
              type="textarea"
              :rows="4"
              placeholder="Write a descriptive search result summary"
            />

            <div class="field-counter">

              <span>
                Recommended:
                {{ seoLimits.description.min }}–{{ seoLimits.description.max }}
                characters
              </span>

              <strong
                :style="{
                  color: fieldColor(liveAudit.description)
                }"
              >
                {{ liveAudit.description.length }}
                /
                {{ seoLimits.description.max }}
              </strong>

            </div>

            <el-progress
              class="field-progress"
              :percentage="lengthPercentage(
                liveAudit.description.length,
                seoLimits.description.max
              )"
              :color="fieldColor(liveAudit.description)"
              :show-text="false"
              :stroke-width="6"
            />

            <p
              class="field-message"
              :style="{
                color: fieldColor(liveAudit.description)
              }"
            >
              {{ liveAudit.description.message }}
            </p>

            <el-button
              type="primary"
              link
              @click="useProductDescription"
            >
              Use product description
            </el-button>

          </el-form-item>

          <!-- IMAGE ALT TEXT -->

          <el-form-item label="Image Alt Text">

            <el-input
              v-model="form.imageAlt"
              placeholder="Describe the product photograph"
            />

            <p
              class="field-message"
              :style="{
                color: fieldColor(liveAudit.alt)
              }"
            >
              {{ liveAudit.alt.message }}
            </p>

            <p class="field-help">
              Describe what is visible in the image.
              Avoid unnecessary keyword repetition.
            </p>

          </el-form-item>

          <!-- PRODUCT URL -->

          <el-form-item label="Product URL">

            <el-input
              :model-value="`/prodotti/${editingProduct.slug}`"
              readonly
            />

            <p class="field-help">
              Product URLs can be modified in Product Management.
            </p>

          </el-form-item>

          <!-- SEO COMPLETENESS -->

          <el-divider />

          <div class="audit-summary">

            <div class="audit-heading">

              <h3>SEO Completeness</h3>

              <strong
                :style="{
                  color: getSeoColor(liveAudit.score)
                }"
              >
                {{ liveAudit.score }}%
              </strong>

            </div>

            <el-progress
              :percentage="liveAudit.score"
              :color="getSeoColor(liveAudit.score)"
              :show-text="false"
              :stroke-width="10"
            />

            <div class="checklist">

              <div
                v-for="check in [
                  {
                    label: 'SEO title within recommended length',
                    valid: liveAudit.title.valid
                  },
                  {
                    label: 'Meta description within recommended length',
                    valid: liveAudit.description.valid
                  },
                  {
                    label: 'Image alt text provided',
                    valid: liveAudit.alt.valid
                  }
                ]"
                :key="check.label"
                class="checklist-item"
              >

                <el-icon
                  :color="check.valid
                    ? '#27834b'
                    : '#e6a23c'"
                >

                  <component
                    :is="check.valid ? Check : Warning"
                  />

                </el-icon>

                <span>{{ check.label }}</span>

              </div>

            </div>

            <el-alert
              v-if="liveAudit.issues.length"
              title="SEO improvements recommended"
              :description="liveAudit.issues.join(' · ')"
              type="warning"
              :closable="false"
              show-icon
            />

          </div>

          <!-- LIVE GOOGLE SEARCH PREVIEW -->

          <SeoPreview
            :title="form.seoTitle"
            :description="form.seoDescription"
            :slug="editingProduct.slug"
            :product-name="editingProduct.name"
            :product-description="editingProduct.description"
          />

          <!-- FORM ACTIONS -->

          <div class="form-actions">

            <NuxtLink
              v-if="editingProduct.status === 'published'"
              :to="`/prodotti/${editingProduct.slug}`"
              target="_blank"
              class="view-product-link"
            >
              View Product Page
            </NuxtLink>

            <div class="save-actions">

              <el-button
                @click="dialogVisible = false"
              >
                Cancel
              </el-button>

              <el-button
                type="primary"
                native-type="submit"
              >
                Save SEO
              </el-button>

            </div>

          </div>

        </el-form>

      </div>

    </el-dialog>

  </div>
</template>

<style scoped>
.seo-page {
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

/* STATISTICS */

.stats-grid {
  display: grid;
  grid-template-columns:
    repeat(4, minmax(0, 1fr));
  gap: 20px;
}

.stat-card,
.table-card {
  border-radius: 10px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 14px;
}

.stat-icon {
  width: 48px;
  height: 48px;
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
  margin-bottom: 6px;
}

.stat-value {
  display: block;
  font-size: 28px;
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
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.filter-field label {
  font-size: 13px;
  font-weight: 600;
  color: #233449;
  line-height: 20px;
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
  align-items: flex-start;
  gap: 5px;
}

.product-info strong {
  color: #233449;
  font-size: 14px;
}

.product-info > span:not(.el-tag) {
  color: #8492a6;
  font-size: 12px;
}

.audit-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.character-count {
  color: #8492a6;
  font-size: 12px;
}

.score-cell {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  overflow-x: auto;
}

/* SEO EDITOR */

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

.selected-information h3 {
  color: #233449;
  margin: 0 0 8px;
  font-size: 17px;
}

.selected-information p {
  color: #8492a6;
  font-size: 13px;
  margin: 4px 0;
}

.field-counter {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  color: #8492a6;
  font-size: 12px;
  margin: 8px 0;
}

.field-progress {
  width: 100%;
}

.field-message {
  width: 100%;
  margin: 6px 0;
  font-size: 12px;
  line-height: 1.5;
}

.field-help {
  width: 100%;
  font-size: 12px;
  color: #8492a6;
  line-height: 1.5;
  margin: 4px 0;
}

/* SEO COMPLETENESS */

.audit-summary {
  margin-bottom: 24px;
}

.audit-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
}

.audit-heading h3 {
  color: #233449;
  font-size: 17px;
  margin: 0;
}

.audit-heading strong {
  font-size: 25px;
}

.checklist {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 20px 0;
}

.checklist-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #526579;
  font-size: 14px;
}

.checklist-item .el-icon {
  font-size: 18px;
}

/* FORM ACTIONS */

.form-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.save-actions {
  display: flex;
  gap: 10px;
  margin-left: auto;
}

.save-actions .el-button {
  margin: 0;
}

.view-product-link {
  color: #409eff;
  font-size: 13px;
}

/* RESPONSIVE DESIGN */

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .filter-bar {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .stats-grid,
  .filter-bar {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .reset-button {
    width: 100%;
  }

  .selected-image {
    width: 75px;
    height: 75px;
  }

  .page-heading h1 {
    font-size: 24px;
  }

  .field-counter {
    flex-wrap: wrap;
  }

  .save-actions {
    width: 100%;
  }

  .save-actions .el-button {
    flex: 1;
  }
}
</style>
