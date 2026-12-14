
import Papa from 'papaparse'

import {
  generateSlug,
  validateProduct
} from './productValidation'

import {
  parseAmazonPrice,
  validateAmazonListing
} from './amazonValidation'

// Columns supported by ShopOps.
export const csvFields = [
  'sku',
  'name',
  'slug',
  'category',
  'description',
  'price',
  'stock',
  'image',
  'imageAlt',
  'status',
  'seoTitle',
  'seoDescription',
  'amazonTitle',
  'amazonPrice',
  'amazonStatus',
  'fulfillmentMethod',
  'asin'
]

// These columns must exist in the CSV.
export const requiredCsvFields = [
  'sku',
  'name',
  'category',
  'price',
  'stock'
]

// Clean text values.
function clean(value) {
  return String(value ?? '').trim()
}

// Convert price without silently correcting it.
function parsePrice(value) {
  const raw = clean(value).replace(',', '.')

  if (!/^-?\d+(\.\d{1,2})?$/.test(raw)) {
    return NaN
  }

  return Number(raw)
}

// Stock must be a whole number.
function parseStock(value) {
  const raw = clean(value)

  if (!/^-?\d+$/.test(raw)) {
    return NaN
  }

  return Number(raw)
}

// Read the CSV text.
export function parseProductCsv(csvText) {
  const result = Papa.parse(
    csvText.replace(/^\uFEFF/, ''),
    {
      header: false,
      skipEmptyLines: 'greedy',
      dynamicTyping: false
    }
  )

  if (result.errors.length) {
    throw new Error(
      result.errors
        .map(error => error.message)
        .join('; ')
    )
  }

  if (!result.data.length) {
    throw new Error('The CSV file is empty.')
  }

  const [headerRow, ...dataRows] = result.data

  const headers = headerRow.map(clean)

  // Detect duplicate or empty column names.
  if (
    headers.some(header => !header) ||
    new Set(headers).size !== headers.length
  ) {
    throw new Error(
      'The CSV contains empty or duplicate column names.'
    )
  }

  const missingFields = requiredCsvFields.filter(
    field => !headers.includes(field)
  )

  if (missingFields.length) {
    throw new Error(
      `Missing required columns: ${missingFields.join(', ')}`
    )
  }

  if (!dataRows.length) {
    throw new Error(
      'The CSV contains no product records.'
    )
  }

  return dataRows.map((values, index) => ({
    rowNumber: index + 1,

    malformed: values.length !== headers.length,

    values: Object.fromEntries(
      headers.map((header, columnIndex) => [
        header,
        values[columnIndex] ?? ''
      ])
    )
  }))
}

// Convert a CSV row into a product object.
function normalizeProduct(row) {
  const name = clean(row.name)

  return {
    sku: clean(row.sku).toUpperCase(),

    name,

    slug:
      clean(row.slug) ||
      generateSlug(name),

    category: clean(row.category),

    description: clean(row.description),

    price: parsePrice(row.price),

    stock: parseStock(row.stock),

    image:
      clean(row.image) ||
      '/images/placeholder.svg',

    imageAlt: clean(row.imageAlt),

    status:
      clean(row.status).toLowerCase() ||
      'draft',

    seoTitle: clean(row.seoTitle),

    seoDescription: clean(row.seoDescription),

    amazonTitle: clean(row.amazonTitle),

    amazonPrice: parseAmazonPrice(
      row.amazonPrice
    ),

    amazonStatus:
      clean(row.amazonStatus).toLowerCase() ||
      'draft',

    fulfillmentMethod:
      clean(row.fulfillmentMethod).toUpperCase(),

    asin: clean(row.asin).toUpperCase()
  }
}

// Validate all imported rows.
export function validateCsvRows(
  rows,
  existingProducts
) {
  const usedSkus = new Set(
    existingProducts.map(
      product => clean(product.sku).toUpperCase()
    )
  )

  const usedSlugs = new Set(
    existingProducts.map(
      product => clean(product.slug)
    )
  )

  return rows.map(row => {
    const product = normalizeProduct(row.values)

    // Reuse the existing product validation.
    const errors = validateProduct(product)

    if (
      product.sku &&
      usedSkus.has(product.sku)
    ) {
      errors.sku =
        'Duplicate SKU in catalogue or CSV.'
    }

    if (
      product.slug &&
      usedSlugs.has(product.slug)
    ) {
      errors.slug =
        'Duplicate slug in catalogue or CSV.'
    }

    if (!Number.isSafeInteger(product.stock)) {
      errors.stock =
        'Stock must be a valid whole number.'
    }

    if (row.malformed) {
      errors.columns =
        'Incorrect number of columns.'
    }

    // Only allow local product image paths.
    if (
      !/^\/images\/[^/\\?#]+\.(jpg|jpeg|png|webp|svg)$/i
        .test(product.image)
    ) {
      errors.image =
        'Use a valid local path inside /images/.'
    }

    // Validate optional Amazon information.
    if (
      !['draft', 'ready'].includes(
        product.amazonStatus
      )
    ) {
      errors.amazonStatus =
        'Amazon status must be draft or ready.'
    }

    const amazonErrors = validateAmazonListing(
      product,
      product.amazonStatus === 'ready'
    )

    Object.assign(errors, amazonErrors)

    const valid =
      Object.keys(errors).length === 0

    // Reserve SKU and slug only for valid rows.
    if (valid) {
      usedSkus.add(product.sku)
      usedSlugs.add(product.slug)
    }

    return {
      rowNumber: row.rowNumber,
      product,
      valid,
      errors: Object.values(errors)
    }
  })
}

// Generate CSV from product objects.
export function createProductCsv(products) {
  return Papa.unparse(
    {
      fields: csvFields,

      data: products.map(product =>
        csvFields.map(
          field => product[field] ?? ''
        )
      )
    },
    {
      delimiter: ',',
      escapeFormulae: true
    }
  )
}

// Download a CSV file in the browser.
export function downloadCsv(csv, filename) {
  const blob = new Blob(
    ['\uFEFF', csv],
    {
      type: 'text/csv;charset=utf-8;'
    }
  )

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = filename

  document.body.appendChild(link)

  link.click()
  link.remove()

  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}

// Generate a downloadable CSV template.
export function createCsvTemplate() {
  const examples = [
    {
      sku: 'CAS-014',
      name: 'Tazza in ceramica blu',
      slug: 'tazza-in-ceramica-blu',
      category: 'Cucina',
      description: 'Tazza blu da 350 ml.',
      price: 14.90,
      stock: 20,
      image: '/images/placeholder.svg',
      imageAlt: '',
      status: 'published',
      amazonStatus: 'draft'
    },
    {
      sku: 'CAS-015',
      name: 'Vassoio in bambù',
      slug: 'vassoio-in-bambu',
      category: 'Cucina',
      description: 'Vassoio per la cucina.',
      price: 22.90,
      stock: 15,
      image: '/images/placeholder.svg',
      imageAlt: '',
      status: 'draft',
      amazonStatus: 'draft'
    }
  ]

  return createProductCsv(examples)
}
