
<script setup>
import {
  Upload,
  Download,
  Document,
  Check,
  Warning,
  RefreshLeft
} from '@element-plus/icons-vue'

import { ElMessage } from 'element-plus'

import {
  parseProductCsv,
  validateCsvRows,
  createProductCsv,
  createCsvTemplate,
  downloadCsv
} from '~/utils/csvUtils'

definePageMeta({
  layout: 'admin'
})

useSeoMeta({
  title: 'Import / Export | ShopOps'
})

// Shared product catalogue.
const {
  products,
  importProducts
} = useProducts()

// File upload state.
const fileInput = ref(null)
const fileName = ref('')
const rawRows = ref([])
const fileError = ref('')
const isReading = ref(false)
const importSummary = ref('')

// Upload limits for the demo.
const maxFileSize = 2 * 1024 * 1024
const maxRows = 500

// Validate the CSV against the current catalogue.
const previewRows = computed(() =>
  validateCsvRows(
    rawRows.value,
    products.value
  )
)

// Import statistics.
const totalRows = computed(() =>
  previewRows.value.length
)

const validRows = computed(() =>
  previewRows.value.filter(row => row.valid)
)

const invalidRows = computed(() =>
  previewRows.value.filter(row => !row.valid)
)

// Preview filter.
const previewFilter = ref('all')

const filteredPreview = computed(() => {
  if (previewFilter.value === 'valid') {
    return validRows.value
  }

  if (previewFilter.value === 'invalid') {
    return invalidRows.value
  }

  return previewRows.value
})

// Read the selected CSV file.
async function handleFileChange(event) {
  const file = event.target.files?.[0]

  rawRows.value = []
  fileError.value = ''
  importSummary.value = ''
  previewFilter.value = 'all'

  if (!file) {
    fileName.value = ''
    return
  }

  fileName.value = file.name

  if (!file.name.toLowerCase().endsWith('.csv')) {
    fileError.value = 'Please select a CSV file.'
    return
  }

  if (file.size > maxFileSize) {
    fileError.value =
      'The maximum allowed file size is 2 MB.'
    return
  }

  isReading.value = true

  try {
    const text = await file.text()

    const rows = parseProductCsv(text)

    if (rows.length > maxRows) {
      throw new Error(
        'A maximum of 500 products can be imported at once.'
      )
    }

    rawRows.value = rows

    ElMessage.success(
      'CSV file loaded. Review the validation results.'
    )

  } catch (error) {
    console.error(error)

    fileError.value =
      error.message || 'Unable to read the CSV file.'

  } finally {
    isReading.value = false
  }
}

// Clear the current preview.
function clearPreview() {
  fileName.value = ''
  rawRows.value = []
  fileError.value = ''
  previewFilter.value = 'all'

  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

// Import only the valid products.
function handleImport() {
  if (!validRows.value.length) {
    ElMessage.warning(
      'There are no valid products to import.'
    )

    return
  }

  const newProducts = validRows.value.map(
    row => row.product
  )

  const skippedCount = invalidRows.value.length

  try {
    const importedCount = importProducts(
      newProducts
    )

    importSummary.value =
      `${importedCount} products imported successfully. ` +
      `${skippedCount} invalid records skipped.`

    clearPreview()

    ElMessage.success(
      `${importedCount} products imported successfully.`
    )

  } catch (error) {
    console.error(error)

    ElMessage.error(
      'Unable to import products. Check browser storage.'
    )
  }
}

// Download the CSV template.
function handleTemplateDownload() {
  downloadCsv(
    createCsvTemplate(),
    'shopops-product-template.csv'
  )

  ElMessage.success('CSV template downloaded.')
}

// Export the current catalogue.
function handleExport() {
  const csv = createProductCsv(
    products.value
  )

  const date = new Date()
    .toISOString()
    .slice(0, 10)

  downloadCsv(
    csv,
    `shopops-products-${date}.csv`
  )

  ElMessage.success(
    `${products.value.length} products exported.`
  )
}

// Display prices in Italian currency format.
function formatPrice(price) {
  if (!Number.isFinite(price)) {
    return 'Invalid'
  }

  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR'
  }).format(price)
}

function formatStock(stock) {
  return Number.isFinite(stock)
    ? stock
    : 'Invalid'
}

function publicationType(status) {
  if (status === 'published') return 'success'
  if (status === 'draft') return 'warning'

  return 'info'
}
</script>

<template>
  <div class="import-export-page">

    <!-- PAGE HEADER -->

    <div class="page-heading">

      <h1>Import / Export</h1>

      <p>
        Manage your product catalogue in bulk
        using CSV files.
      </p>

    </div>

    <el-alert
      title="Safe Product Import"
      description="Existing products are never overwritten. Invalid records and duplicate SKUs are rejected before importing."
      type="info"
      :closable="false"
      show-icon
    />

    <!-- IMPORT AND EXPORT CARDS -->

    <div class="operations-grid">

      <!-- IMPORT CARD -->

      <el-card
        shadow="never"
        class="operation-card"
      >

        <template #header>

          <div class="card-heading">

            <el-icon :size="22" color="#409eff">
              <Upload />
            </el-icon>

            <strong>Import Products</strong>

          </div>

        </template>

        <p class="card-description">
          Upload a CSV file containing new products.
          Review the validation results before importing.
        </p>

        <div class="upload-area">

          <el-icon
            :size="44"
            color="#8492a6"
          >
            <Document />
          </el-icon>

          <label
            for="csv-file"
            class="upload-label"
          >
            Select a CSV file
          </label>

          <input
            id="csv-file"
            ref="fileInput"
            name="csv-file"
            type="file"
            accept=".csv,text/csv"
            :disabled="isReading"
            class="file-input"
            @change="handleFileChange"
          />

          <p class="upload-help">
            CSV format · Maximum 2 MB · 500 products
          </p>

        </div>

        <div
          v-if="fileName"
          class="selected-file"
        >

          <el-icon>
            <Document />
          </el-icon>

          <span>{{ fileName }}</span>

        </div>

        <p v-if="isReading">
          Reading CSV file...
        </p>

        <el-alert
          v-if="fileError"
          :title="fileError"
          type="error"
          :closable="false"
          show-icon
          class="file-error"
        />

        <el-button
          :icon="Download"
          class="template-button"
          @click="handleTemplateDownload"
        >
          Download CSV Template
        </el-button>

      </el-card>

      <!-- EXPORT CARD -->

      <el-card
        shadow="never"
        class="operation-card"
      >

        <template #header>

          <div class="card-heading">

            <el-icon :size="22" color="#27834b">
              <Download />
            </el-icon>

            <strong>Export Products</strong>

          </div>

        </template>

        <p class="card-description">
          Download your complete product catalogue,
          including inventory, pricing, SEO and
          Amazon listing information.
        </p>

        <div class="export-summary">

          <span>Products available for export</span>

          <strong>{{ products.length }}</strong>

          <el-tag type="info" effect="plain">
            All publication statuses
          </el-tag>

        </div>

        <div class="export-details">

          <p>Included in the export:</p>

          <div
            v-for="item in [
              'Product names, SKUs and categories',
              'Prices and inventory quantities',
              'Publication status and image paths',
              'SEO titles and meta descriptions',
              'Amazon listing information'
            ]"
            :key="item"
            class="export-item"
          >

            <el-icon color="#27834b">
              <Check />
            </el-icon>

            <span>{{ item }}</span>

          </div>

        </div>

        <el-button
          type="success"
          :icon="Download"
          :disabled="!products.length"
          @click="handleExport"
        >
          Export Catalogue
        </el-button>

      </el-card>

    </div>

    <!-- SUCCESSFUL IMPORT MESSAGE -->

    <el-alert
      v-if="importSummary"
      :title="importSummary"
      type="success"
      show-icon
      @close="importSummary = ''"
    />

    <!-- IMPORT PREVIEW -->

    <el-card
      v-if="totalRows"
      shadow="never"
      class="preview-card"
    >

      <template #header>

        <div class="card-heading">

          <el-icon :size="22">
            <Document />
          </el-icon>

          <strong>Import Preview</strong>

        </div>

      </template>

      <p class="card-description">
        Review the validation results below.
        Only valid records will be added to your catalogue.
      </p>

      <!-- VALIDATION STATISTICS -->

      <div class="stats-grid">

        <div class="summary-box">

          <span>Total Records</span>

          <strong class="total-value">
            {{ totalRows }}
          </strong>

        </div>

        <div class="summary-box">

          <span>Valid Records</span>

          <strong class="valid-value">
            {{ validRows.length }}
          </strong>

        </div>

        <div class="summary-box">

          <span>Invalid Records</span>

          <strong class="invalid-value">
            {{ invalidRows.length }}
          </strong>

        </div>

      </div>

      <el-alert
        v-if="invalidRows.length"
        title="Some records require attention"
        description="Invalid rows will be skipped. Correct the original CSV and upload it again if you want to import those products."
        type="warning"
        :closable="false"
        show-icon
        class="validation-notice"
      />

      <!-- PREVIEW FILTER -->

      <el-form label-position="top">

        <el-form-item
          label="Validation Status"
          class="preview-filter"
        >

          <el-select
            v-model="previewFilter"
            name="csv-preview-status"
            placeholder="All Records"
          >

            <el-option
              label="All Records"
              value="all"
            />

            <el-option
              label="Valid Records"
              value="valid"
            />

            <el-option
              label="Invalid Records"
              value="invalid"
            />

          </el-select>

        </el-form-item>

      </el-form>

      <!-- PREVIEW TABLE -->

      <el-table
        :data="filteredPreview"
        row-key="rowNumber"
        stripe
        max-height="450"
        style="width: 100%"
        empty-text="No matching records"
      >

        <el-table-column
          prop="rowNumber"
          label="Record"
          width="80"
        />

        <el-table-column
          prop="product.sku"
          label="SKU"
          min-width="110"
        />

        <el-table-column
          prop="product.name"
          label="Product"
          min-width="190"
        />

        <el-table-column
          prop="product.category"
          label="Category"
          min-width="125"
        />

        <el-table-column
          label="Price"
          width="100"
        >

          <template #default="{ row }">
            {{ formatPrice(row.product.price) }}
          </template>

        </el-table-column>

        <el-table-column
          label="Stock"
          width="80"
        >

          <template #default="{ row }">
            {{ formatStock(row.product.stock) }}
          </template>

        </el-table-column>

        <el-table-column
          label="Publication"
          min-width="110"
        >

          <template #default="{ row }">

            <el-tag
              :type="publicationType(row.product.status)"
              size="small"
            >
              {{ row.product.status }}
            </el-tag>

          </template>

        </el-table-column>

        <!-- VALIDATION RESULT -->

        <el-table-column
          label="Validation"
          min-width="230"
        >

          <template #default="{ row }">

            <el-tag
              v-if="row.valid"
              type="success"
            >
              Valid
            </el-tag>

            <div
              v-else
              class="validation-errors"
            >

              <el-tag type="danger">
                Invalid
              </el-tag>

              <span
                v-for="(error, index) in row.errors"
                :key="index"
                class="error-message"
              >
                {{ error }}
              </span>

            </div>

          </template>

        </el-table-column>

      </el-table>

      <!-- IMPORT ACTIONS -->

      <div class="import-actions">

        <span class="import-count">
          {{ validRows.length }} products ready to import
        </span>

        <div class="action-buttons">

          <el-button
            :icon="RefreshLeft"
            @click="clearPreview"
          >
            Clear
          </el-button>

          <el-button
            type="primary"
            :icon="Upload"
            :disabled="!validRows.length"
            @click="handleImport"
          >
            Import {{ validRows.length }} Valid Products
          </el-button>

        </div>

      </div>

    </el-card>

    <!-- CSV INSTRUCTIONS -->

    <el-card
      shadow="never"
      class="instructions-card"
    >

      <template #header>

        <div class="card-heading">

          <el-icon color="#8492a6">
            <Warning />
          </el-icon>

          <strong>CSV Format Guidelines</strong>

        </div>

      </template>

      <p>
        Required columns:
      </p>

      <div class="required-columns">

        <el-tag
          v-for="field in [
            'sku',
            'name',
            'category',
            'price',
            'stock'
          ]"
          :key="field"
          effect="plain"
        >
          {{ field }}
        </el-tag>

      </div>

      <ul class="guidelines">

        <li>
          Each product must have a unique SKU and slug.
        </li>

        <li>
          Categories must be Cucina, Decorazione
          or Organizzazione.
        </li>

        <li>
          Prices must be non-negative numbers
          with up to two decimal places.
        </li>

        <li>
          Stock must be a non-negative whole number.
        </li>

        <li>
          Products without a publication status
          are imported as drafts.
        </li>

        <li>
          Missing image paths use the default placeholder.
          Image files themselves are not uploaded.
        </li>

        <li>
          Existing products are not overwritten.
        </li>

      </ul>

      <NuxtLink
        to="/admin/products"
        class="products-link"
      >
        Go to Product Management →
      </NuxtLink>

    </el-card>

  </div>
</template>

<style scoped>
.import-export-page {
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

/* OPERATION CARDS */

.operations-grid {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
  gap: 24px;
}

.operation-card,
.preview-card,
.instructions-card {
  border-radius: 10px;
  min-width: 0;
}

.card-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #233449;
}

.card-description {
  color: #8492a6;
  font-size: 14px;
  line-height: 1.6;
  margin: 0 0 20px;
}

/* FILE UPLOAD */

.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 28px 16px;
  border: 2px dashed #dcdfe6;
  border-radius: 8px;
  background: #fafbfd;
  text-align: center;
}

.upload-label {
  color: #233449;
  font-size: 15px;
  font-weight: 600;
}

.file-input {
  width: 100%;
  max-width: 300px;
  color: #526579;
  font-size: 13px;
}

.file-input::file-selector-button {
  background: #409eff;
  color: #ffffff;
  border: none;
  padding: 10px 14px;
  border-radius: 5px;
  margin-right: 10px;
  cursor: pointer;
}

.upload-help {
  font-size: 12px;
  color: #8492a6;
  margin: 0;
}

.selected-file {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  color: #526579;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.file-error {
  margin-top: 16px;
}

.template-button {
  margin-top: 20px;
}

/* EXPORT */

.export-summary {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 24px;
  background: #f4f6f9;
  border-radius: 8px;
}

.export-summary span {
  color: #526579;
  font-size: 13px;
}

.export-summary strong {
  color: #233449;
  font-size: 38px;
  line-height: 1.2;
}

.export-details {
  margin: 20px 0;
}

.export-details p {
  font-size: 14px;
  font-weight: 600;
  color: #233449;
}

.export-item {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #526579;
  font-size: 13px;
  margin-bottom: 10px;
}

/* VALIDATION PREVIEW */

.stats-grid {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.summary-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 20px;
  background: #f4f6f9;
  border-radius: 8px;
}

.summary-box span {
  font-size: 13px;
  color: #8492a6;
}

.summary-box strong {
  font-size: 30px;
  line-height: 1.2;
}

.total-value {
  color: #233449;
}

.valid-value {
  color: #27834b;
}

.invalid-value {
  color: #c0392b;
}

.validation-notice {
  margin-bottom: 20px;
}

.preview-filter {
  max-width: 230px;
  margin-bottom: 20px;
}

.preview-filter .el-select {
  width: 100%;
}

.validation-errors {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
}

.error-message {
  color: #c0392b;
  font-size: 12px;
  line-height: 1.5;
}

/* IMPORT ACTIONS */

.import-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 24px;
}

.import-count {
  color: #8492a6;
  font-size: 13px;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.action-buttons .el-button {
  margin: 0;
}

/* CSV INSTRUCTIONS */

.required-columns {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.guidelines {
  color: #526579;
  font-size: 14px;
  line-height: 1.8;
  padding-left: 20px;
}

.products-link {
  color: #409eff;
  font-size: 14px;
}

/* RESPONSIVE DESIGN */

@media (max-width: 1100px) {
  .operations-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .page-heading h1 {
    font-size: 24px;
  }

  .action-buttons {
    width: 100%;
  }

  .action-buttons .el-button {
    width: 100%;
  }

  .preview-filter {
    max-width: 100%;
  }
}
</style>
