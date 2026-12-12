
<script setup>
const { loadProducts } = useProducts()

onMounted(() => {
  loadProducts()
})

useHead({
  htmlAttrs: {
    lang: 'it'
  },
  meta: [
    {
      name: 'robots',
      content: 'noindex, nofollow'
    }
  ]
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<style src="./assets/css/main.css"></style>
