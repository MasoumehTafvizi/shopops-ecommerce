
export const seoLimits = {
  title: {
    min: 30,
    max: 60
  },
  description: {
    min: 70,
    max: 160
  }
}

// Check the length of an SEO field.
export function checkLength(value, min, max) {
  const text = String(value ?? '').trim()
  const length = text.length

  if (length === 0) {
    return {
      valid: false,
      status: 'Missing',
      type: 'danger',
      length,
      message: 'This field is missing.'
    }
  }

  if (length < min) {
    return {
      valid: false,
      status: 'Too short',
      type: 'warning',
      length,
      message: `Recommended minimum: ${min} characters.`
    }
  }

  if (length > max) {
    return {
      valid: false,
      status: 'Too long',
      type: 'warning',
      length,
      message: `Recommended maximum: ${max} characters.`
    }
  }

  return {
    valid: true,
    status: 'Good',
    type: 'success',
    length,
    message: 'Within the recommended length.'
  }
}

// Audit a single product.
export function auditProductSeo(product) {
  const title = checkLength(
    product.seoTitle,
    seoLimits.title.min,
    seoLimits.title.max
  )

  const description = checkLength(
    product.seoDescription,
    seoLimits.description.min,
    seoLimits.description.max
  )

  const altText = String(
    product.imageAlt ?? ''
  ).trim()

  const alt = {
    valid: altText.length > 0,
    status: altText ? 'Present' : 'Missing',
    type: altText ? 'success' : 'danger',
    length: altText.length,
    message: altText
      ? 'Image alt text is present.'
      : 'Add descriptive image alt text.'
  }

  const checks = [title, description, alt]

  const passedChecks = checks.filter(
    check => check.valid
  ).length

  const score = Math.round(
    passedChecks / checks.length * 100
  )

  const hasMissing = checks.some(
    check => check.status === 'Missing'
  )

  const issues = []

  if (!title.valid) {
    issues.push(`SEO title: ${title.status}`)
  }

  if (!description.valid) {
    issues.push(
      `Meta description: ${description.status}`
    )
  }

  if (!alt.valid) {
    issues.push('Image alt text: Missing')
  }

  return {
    title,
    description,
    alt,
    score,
    passedChecks,
    issues,
    status: score === 100
      ? 'complete'
      : hasMissing
        ? 'missing'
        : 'needs-review'
  }
}

// Overall SEO status for the table.
export function getSeoStatus(audit) {
  if (audit.status === 'complete') {
    return {
      label: 'Complete',
      type: 'success'
    }
  }

  if (audit.status === 'missing') {
    return {
      label: 'Missing Fields',
      type: 'danger'
    }
  }

  return {
    label: 'Needs Review',
    type: 'warning'
  }
}

// Progress bar color.
export function getSeoColor(score) {
  if (score === 100) return '#27834b'
  if (score >= 67) return '#e6a23c'

  return '#f56c6c'
}
