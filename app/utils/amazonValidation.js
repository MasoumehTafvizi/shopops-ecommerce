export const fulfillmentMethods = [
  'FBA',
  'FBM'
]

export const amazonStatuses = [
  'draft',
  'ready'
]

// Convert a price into a number.
// Supports both 14.90 and 14,90.
export function parseAmazonPrice(value) {
  const raw = String(value ?? '')
    .trim()
    .replace(',', '.')

  if (raw === '') {
    return null
  }

  if (!/^-?\d+(\.\d{1,2})?$/.test(raw)) {
    return NaN
  }

  return Number(raw)
}

// Validate the Amazon listing.
export function validateAmazonListing(
  listing,
  requireReady = false
) {
  const errors = {}

  const price = parseAmazonPrice(
    listing.amazonPrice
  )

  const title = String(
    listing.amazonTitle ?? ''
  ).trim()

  const asin = String(
    listing.asin ?? ''
  ).trim().toUpperCase()

  // Amazon title
  if (requireReady && !title) {
    errors.amazonTitle =
      'Amazon product title is required.'
  }

  // Amazon price
  if (price === null) {
    if (requireReady) {
      errors.amazonPrice =
        'Amazon price is required.'
    }
  } else if (
    !Number.isFinite(price) ||
    price <= 0
  ) {
    errors.amazonPrice =
      'Enter a valid price greater than zero.'
  }

  // Fulfillment method
  if (
    requireReady &&
    !fulfillmentMethods.includes(
      listing.fulfillmentMethod
    )
  ) {
    errors.fulfillmentMethod =
      'Select FBA or FBM.'
  } else if (
    listing.fulfillmentMethod &&
    !fulfillmentMethods.includes(
      listing.fulfillmentMethod
    )
  ) {
    errors.fulfillmentMethod =
      'Invalid fulfillment method.'
  }

  // ASIN format
  if (
    asin &&
    !/^[A-Z0-9]{10}$/.test(asin)
  ) {
    errors.asin =
      'ASIN must contain 10 letters or numbers.'
  }

  // SKU
  if (
    requireReady &&
    !String(listing.sku ?? '').trim()
  ) {
    errors.sku =
      'A product SKU is required.'
  }

  return errors
}

// Calculate the difference between
// the Amazon and website prices.
export function getPriceDifference(product) {
  const amazonPrice = parseAmazonPrice(
    product.amazonPrice
  )

  if (
    amazonPrice === null ||
    !Number.isFinite(amazonPrice) ||
    !Number.isFinite(product.price)
  ) {
    return null
  }

  return Math.round(
    (amazonPrice - product.price) * 100
  ) / 100
}
