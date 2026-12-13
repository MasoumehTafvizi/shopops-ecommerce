
export const categories = [
  'Cucina',
  'Decorazione',
  'Organizzazione'
]

export const productStatuses = [
  'draft',
  'published',
  'archived'
]

export function generateSlug(name = '') {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getStockStatus(stock) {
  if (stock === 0) {
    return {
      label: 'Out of stock',
      type: 'danger'
    }
  }

  if (stock <= 5) {
    return {
      label: 'Low stock',
      type: 'warning'
    }
  }

  return {
    label: 'In stock',
    type: 'success'
  }
}

export function validateProduct(product, products = []) {
  const errors = {}

  // Product name
  if (!product.name?.trim()) {
    errors.name = 'Product name is required.'
  }

  // SKU
  if (!product.sku?.trim()) {
    errors.sku = 'SKU is required.'
  } else if (
    products.some(p =>
      p.id !== product.id &&
      p.sku.trim().toUpperCase() ===
        product.sku.trim().toUpperCase()
    )
  ) {
    errors.sku = 'This SKU already exists.'
  }

  // Slug
  if (!product.slug?.trim()) {
    errors.slug = 'Product slug is required.'
  } else if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug)
  ) {
    errors.slug = 'Use lowercase letters, numbers and hyphens.'
  } else if (
    products.some(p =>
      p.id !== product.id &&
      p.slug === product.slug
    )
  ) {
    errors.slug = 'This slug already exists.'
  }

  // Category
  if (!categories.includes(product.category)) {
    errors.category = 'Please select a valid category.'
  }

  // Price
  if (
    typeof product.price !== 'number' ||
    !Number.isFinite(product.price) ||
    product.price < 0
  ) {
    errors.price = 'Enter a valid non-negative price.'
  }

  // Inventory
  if (
    !Number.isInteger(product.stock) ||
    product.stock < 0
  ) {
    errors.stock = 'Stock must be a non-negative integer.'
  }

  // Publication status
  if (!productStatuses.includes(product.status)) {
    errors.status = 'Please select a valid status.'
  }

  return errors
}
