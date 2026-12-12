
import initialProducts from '../data/products.json'

export function useProducts() {
  const products = useState(
    'products',
    () => JSON.parse(JSON.stringify(initialProducts))
  )

  const initialized = useState(
    'products-initialized',
    () => false
  )

  const publishedProducts = computed(() =>
    products.value.filter(
      product => product.status === 'published'
    )
  )

  function loadProducts() {
    if (!import.meta.client || initialized.value) return

    try {
      const saved = localStorage.getItem('shopops-products')

      if (saved) {
        const parsed = JSON.parse(saved)

        if (Array.isArray(parsed)) {
          products.value = parsed
        }
      }
    } catch (error) {
      console.error('Unable to load saved products:', error)
    } finally {
      initialized.value = true
    }
  }

  function saveProducts() {
    if (import.meta.client) {
      localStorage.setItem(
        'shopops-products',
        JSON.stringify(products.value)
      )
    }
  }

  function addProduct(product) {
    products.value.push({
      ...product,
      id: crypto.randomUUID()
    })

    saveProducts()
  }

  function updateProduct(id, updatedProduct) {
    const index = products.value.findIndex(
      product => product.id === id
    )

    if (index !== -1) {
      products.value[index] = {
        ...products.value[index],
        ...updatedProduct,
        id
      }

      saveProducts()
    }
  }

  function archiveProduct(id) {
    updateProduct(id, {
      status: 'archived'
    })
  }

  return {
    products,
    publishedProducts,
    initialized,
    loadProducts,
    addProduct,
    updateProduct,
    archiveProduct
  }
}
