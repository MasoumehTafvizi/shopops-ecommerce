
<script setup>
import {
  categories,
  productStatuses,
  generateSlug,
  validateProduct,
  getStockStatus
} from '~/utils/productValidation'


const props = defineProps({
  product: {
    type: Object,
    default: null
  },
  products: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['save', 'cancel'])

// Default values for a new product.
const defaultProduct = {
  sku: '',
  name: '',
  slug: '',
  category: 'Cucina',
  description: '',
  price: 0,
  stock: 0,
  image: '/images/placeholder.svg',
  imageAlt: '',
  status: 'draft',
  seoTitle: '',
  seoDescription: '',
  amazonTitle: '',
  amazonPrice: null,
  amazonStatus: 'draft',
  fulfillmentMethod: '',
  asin: ''
}

// Create a separate copy to avoid changing
// the original product before clicking Save.
const form = reactive({
  ...defaultProduct,
  ...(props.product || {})
})

const errors = ref({})

const config = useRuntimeConfig()

const imageOptions = config.public.productImages

const stockStatus = computed(() => {
  const raw = String(form.stock ?? '').trim()
  const stock = Number(raw)

  if (
    raw === '' ||
    !/^\d+$/.test(raw) ||
    !Number.isInteger(stock)
  ) {
    return {
      label: 'Invalid stock quantity',
      type: 'danger'
    }
  }

  return getStockStatus(stock)
})

function createSlug() {
  form.slug = generateSlug(form.name)
  delete errors.value.slug
}

function handleImageError(event) {
  const img = event.target

  if (!img.src.endsWith('/images/placeholder.svg')) {
    img.src = '/images/placeholder.svg'
  }
}


function handleSubmit() {
  const rawPrice = String(form.price ?? '')
    .trim()
    .replace(',', '.')

  const rawStock = String(form.stock ?? '').trim()

  const product = {
    ...form,
    name: form.name.trim(),
    sku: form.sku.trim().toUpperCase(),
    slug: form.slug.trim() || generateSlug(form.name),
    description: form.description.trim(),
    imageAlt: form.imageAlt.trim(),

    price: /^-?\d+(\.\d{1,2})?$/.test(rawPrice)
      ? Number(rawPrice)
      : NaN,

    stock: /^-?\d+$/.test(rawStock)
      ? Number(rawStock)
      : NaN
  }

  errors.value = validateProduct(
    product,
    props.products
  )

  if (Object.keys(errors.value).length > 0) {
    return
  }

  emit('save', product)
}

</script>

<template>
  <el-form
    :model="form"
    label-position="top"
    @submit.prevent="handleSubmit"
  >

    <!-- GENERAL INFORMATION -->

    <h3 class="form-section-title">
      General Information
    </h3>

    <el-form-item
      label="Product Name"
      required
      :error="errors.name"
    >
      <el-input
        v-model="form.name"
        placeholder="Enter product name"
      />
    </el-form-item>

    <div class="form-grid">

      <el-form-item
        label="SKU"
        required
        :error="errors.sku"
      >
        <el-input
          v-model="form.sku"
          placeholder="CAS-013"
        />
      </el-form-item>

      <el-form-item
        label="Category"
        required
        :error="errors.category"
      >
        <el-select v-model="form.category">

          <el-option
            v-for="category in categories"
            :key="category"
            :label="category"
            :value="category"
          />

        </el-select>
      </el-form-item>

    </div>

    <el-form-item
      label="Product Slug"
      required
      :error="errors.slug"
    >

      <div class="slug-row">

        <el-input
          v-model="form.slug"
          placeholder="product-name"
        />

        <el-button @click="createSlug">
          Generate
        </el-button>

      </div>

      <p class="field-help">
        URL: /prodotti/{{ form.slug || 'product-name' }}
      </p>

    </el-form-item>

    <el-form-item label="Description">
      <el-input
        v-model="form.description"
        type="textarea"
        :rows="4"
        placeholder="Enter product description"
      />
    </el-form-item>

    <!-- PRICE AND INVENTORY -->

    <el-divider />

    <h3 class="form-section-title">
      Pricing and Inventory
    </h3>

    <div class="form-grid">

      <el-form-item
        label="Price (€)"
        required
        :error="errors.price"
      >
        <el-input
          v-model="form.price"
          inputmode="decimal"
          placeholder="Enter price"
        />
      </el-form-item>

      <el-form-item
        label="Stock Quantity"
        required
        :error="errors.stock"
      >
        <el-input
        v-model="form.stock"
        inputmode="numeric"
        placeholder="Enter stock quantity"
      />
      </el-form-item>

    </div>

    <div class="stock-preview">

      <span>Inventory status:</span>

      <el-tag :type="stockStatus.type">
        {{ stockStatus.label }}
      </el-tag>

    </div>

    <el-form-item
      label="Publication Status"
      required
      :error="errors.status"
    >

      <el-select v-model="form.status">

        <el-option
          v-for="status in productStatuses"
          :key="status"
          :label="status.charAt(0).toUpperCase() + status.slice(1)"
          :value="status"
        />

      </el-select>

      <p class="field-help">
        Only published products appear on the storefront.
      </p>

    </el-form-item>

    <!-- PRODUCT IMAGE -->

    <el-divider />

    <h3 class="form-section-title">
      Product Image
    </h3>

    <div class="image-section">

      <img
        :key="form.image"
        :src="form.image || '/images/placeholder.svg'"
        :alt="form.imageAlt || form.name || 'Product preview'"
        class="image-preview"
        @error="handleImageError"
      />

      <el-form-item
        label="Select an Image"
        class="image-field"
      >

        <el-select v-model="form.image">

          <el-option
            v-for="image in imageOptions"
            :key="image"
            :label="image.split('/').pop()"
            :value="image"
          />

        </el-select>

      </el-form-item>

    </div>

    <el-form-item label="Image Alt Text">
      <el-input
        v-model="form.imageAlt"
        placeholder="Describe the product photograph"
      />
    </el-form-item>

    <p class="field-help">
      Descriptive alt text improves accessibility
      and supports image SEO.
    </p>

    <!-- FORM ACTIONS -->

    <el-divider />

    <el-alert
      v-if="Object.keys(errors).length"
      title="Please correct the highlighted fields."
      type="error"
      :closable="false"
      show-icon
      class="validation-alert"
    />

    <div class="form-actions">

      <el-button @click="emit('cancel')">
        Cancel
      </el-button>

      <el-button
        type="primary"
        native-type="submit"
      >
        Save Product
      </el-button>

    </div>

  </el-form>
</template>

<style scoped>
.form-section-title {
  color: #233449;
  font-size: 16px;
  margin: 0 0 20px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.slug-row {
  display: flex;
  width: 100%;
  gap: 10px;
}

.field-help {
  width: 100%;
  color: #8492a6;
  font-size: 12px;
  line-height: 1.5;
  margin: 6px 0;
  overflow-wrap: anywhere;
}

.stock-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  font-size: 14px;
}

.image-section {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 16px;
}

.image-preview {
  width: 110px;
  height: 110px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.image-field {
  flex: 1;
  min-width: 0;
}

.validation-alert {
  margin-bottom: 16px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.el-select,
.el-input-number {
  width: 100%;
}

@media (max-width: 600px) {
  .form-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .image-section {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
