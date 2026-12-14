
<script setup>
const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  slug: {
    type: String,
    default: ''
  },
  productName: {
    type: String,
    default: ''
  },
  productDescription: {
    type: String,
    default: ''
  }
})

function truncate(text, maxLength) {
  const value = String(text ?? '').trim()

  return value.length > maxLength
    ? value.slice(0, maxLength - 1) + '…'
    : value
}

const previewTitle = computed(() =>
  truncate(
    props.title.trim() ||
    `${props.productName || 'Prodotto'} | CasaDemo`,
    60
  )
)

const previewDescription = computed(() =>
  truncate(
    props.description.trim() ||
    props.productDescription ||
    'Nessuna descrizione disponibile.',
    160
  )
)
</script>

<template>
  <div class="seo-preview">

    <div class="preview-heading">
      <strong>Google Search Preview</strong>

      <span>Simulation</span>
    </div>

    <div class="search-result">

      <div class="site-information">

        <div class="site-icon">
          C
        </div>

        <div class="site-details">

          <span class="site-name">
            CasaDemo
          </span>

          <span class="site-url">
            casademo.example › prodotti ›
            {{ slug || 'product-name' }}
          </span>

        </div>

      </div>

      <div class="result-title">
        {{ previewTitle }}
      </div>

      <p class="result-description">
        {{ previewDescription }}
      </p>

    </div>

    <p class="preview-note">
      This is an approximate search result preview.
      Google may display a different title or description.
      The demo website is not indexed.
    </p>

  </div>
</template>

<style scoped>
.seo-preview {
  background: #f4f6f9;
  border: 1px solid #e4e7ed;
  border-radius: 10px;
  padding: 18px;
}

.preview-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  color: #233449;
}

.preview-heading span {
  color: #8492a6;
  font-size: 11px;
}

.search-result {
  background: #ffffff;
  padding: 20px;
  border-radius: 8px;
  font-family: Arial, sans-serif;
}

.site-information {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.site-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #283d32;
  color: white;
  border-radius: 50%;
  font-weight: bold;
}

.site-details {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.site-name {
  font-size: 14px;
  color: #202124;
}

.site-url {
  font-size: 12px;
  color: #5f6368;
  overflow-wrap: anywhere;
}

.result-title {
  color: #1a0dab;
  font-size: 20px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.result-description {
  color: #4d5156;
  font-size: 14px;
  line-height: 1.6;
  margin: 6px 0 0;
  overflow-wrap: anywhere;
}

.preview-note {
  color: #8492a6;
  font-size: 12px;
  line-height: 1.5;
  margin: 12px 0 0;
}
</style>
