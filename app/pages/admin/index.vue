
<script setup>
import {
  Box,
  Goods,
  Warning,
  ShoppingBag
} from '@element-plus/icons-vue'

// Use the administration layout.
definePageMeta({
  layout: 'admin'
})

useSeoMeta({
  title: 'Dashboard | ShopOps'
})

// Retrieve shared product data.
const { products } = useProducts()

// Dashboard statistics.
const totalProducts = computed(() =>
  products.value.length
)

const publishedCount = computed(() =>
  products.value.filter(
    product => product.status === 'published'
  ).length
)

const lowStockProducts = computed(() =>
  products.value.filter(
    product => product.stock > 0 && product.stock <= 5
  )
)

const lowStockCount = computed(() =>
  lowStockProducts.value.length
)

const amazonReadyCount = computed(() =>
  products.value.filter(
    product => product.amazonStatus === 'ready'
  ).length
)

const outOfStockCount = computed(() =>
  products.value.filter(
    product => product.stock === 0
  ).length
)

const inStockCount = computed(() =>
  products.value.filter(
    product => product.stock > 5
  ).length
)

// Dashboard cards.
const stats = computed(() => [
  {
    label: 'Total Products',
    value: totalProducts.value,
    icon: Box,
    color: '#476fbd',
    background: '#edf2fc'
  },
  {
    label: 'Published Products',
    value: publishedCount.value,
    icon: Goods,
    color: '#27834b',
    background: '#eaf6ee'
  },
  {
    label: 'Low Stock',
    value: lowStockCount.value,
    icon: Warning,
    color: '#c58a16',
    background: '#fdf5e5'
  },
  {
    label: 'Amazon Ready',
    value: amazonReadyCount.value,
    icon: ShoppingBag,
    color: '#8959ad',
    background: '#f3edf9'
  }
])

function calculatePercentage(count) {
  if (!totalProducts.value) return 0

  return Math.round(
    (count / totalProducts.value) * 100
  )
}

const inventoryOverview = computed(() => [
  {
    label: 'In stock',
    count: inStockCount.value,
    color: '#409a74'
  },
  {
    label: 'Low stock',
    count: lowStockCount.value,
    color: '#d6a049'
  },
  {
    label: 'Out of stock',
    count: outOfStockCount.value,
    color: '#d45f5f'
  }
])

// Product count by category.
const categoryOverview = computed(() => {
  const counts = {}

  for (const product of products.value) {
    counts[product.category] =
      (counts[product.category] || 0) + 1
  }

  return Object.entries(counts).map(
    ([name, count]) => ({
      name,
      count
    })
  )
})
</script>

<template>
  <div class="dashboard">

    <!-- Page heading -->
    <div class="dashboard-heading">

      <h1>Dashboard</h1>

      <p>
        Overview of your e-commerce operations
      </p>

    </div>

    <!-- Statistics cards -->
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

          <div class="stat-information">

            <span class="stat-label">
              {{ stat.label }}
            </span>

            <strong class="stat-value">
              {{ stat.value }}
            </strong>

          </div>

        </div>

      </el-card>

    </div>

    <!-- Overview panels -->
    <div class="overview-grid">

      <!-- Inventory overview -->
      <el-card shadow="never">

        <template #header>
          <strong>Inventory Overview</strong>
        </template>

        <div
          v-for="item in inventoryOverview"
          :key="item.label"
          class="overview-row"
        >

          <div class="overview-label">

            <span>{{ item.label }}</span>

            <strong>{{ item.count }} products</strong>

          </div>

          <el-progress
            :percentage="calculatePercentage(item.count)"
            :color="item.color"
            :stroke-width="10"
            :show-text="false"
          />

        </div>

      </el-card>

      <!-- Categories overview -->
      <el-card shadow="never">

        <template #header>
          <strong>Products by Category</strong>
        </template>

        <div
          v-for="category in categoryOverview"
          :key="category.name"
          class="overview-row"
        >

          <div class="overview-label">

            <span>{{ category.name }}</span>

            <strong>{{ category.count }} products</strong>

          </div>

          <el-progress
            :percentage="calculatePercentage(category.count)"
            color="#547ca8"
            :stroke-width="10"
            :show-text="false"
          />

        </div>

      </el-card>

    </div>

    <!-- Low stock alerts -->
    <el-card
      shadow="never"
      class="alerts-card"
    >

      <template #header>

        <div class="card-header">

          <strong>Low-Stock Alerts</strong>

          <el-tag type="warning">
            {{ lowStockCount }} products
          </el-tag>

        </div>

      </template>

      <el-table
        :data="lowStockProducts"
        style="width: 100%"
        stripe
        empty-text="No low-stock products"
      >

        <el-table-column
          prop="sku"
          label="SKU"
          min-width="100"
        />

        <el-table-column
          prop="name"
          label="Product"
          min-width="200"
        />

        <el-table-column
          prop="category"
          label="Category"
          min-width="130"
        />

        <el-table-column
          prop="stock"
          label="Stock"
          min-width="75"
        />

        <el-table-column
          label="Status"
          min-width="110"
        >

          <template #default>
            <el-tag type="warning">
              Low stock
            </el-tag>
          </template>

        </el-table-column>

      </el-table>

      <div class="card-actions">

        <NuxtLink to="/admin/products">

          <el-button type="primary" plain>
            Manage Products
          </el-button>

        </NuxtLink>

      </div>

    </el-card>

    <!-- Quick actions -->
    <el-card shadow="never">

      <template #header>
        <strong>Quick Actions</strong>
      </template>

      <div class="quick-actions">

        <NuxtLink to="/admin/products">
          <el-button type="primary">
            Manage Products
          </el-button>
        </NuxtLink>

        <NuxtLink to="/admin/marketplace">
          <el-button>
            Amazon Marketplace
          </el-button>
        </NuxtLink>

        <NuxtLink to="/admin/seo">
          <el-button>
            SEO Management
          </el-button>
        </NuxtLink>

        <NuxtLink to="/admin/import-export">
          <el-button>
            Import Products
          </el-button>
        </NuxtLink>

      </div>

    </el-card>

  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.dashboard-heading h1 {
  font-size: 30px;
  color: #233449;
  margin: 0 0 6px;
}

.dashboard-heading p {
  color: #8492a6;
  margin: 0;
  font-size: 14px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(
    4, minmax(0, 1fr)
  );
  gap: 20px;
}

.stat-card {
  border-radius: 10px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 15px;
}

.stat-icon {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
}

.stat-information {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  color: #8492a6;
  font-size: 13px;
}

.stat-value {
  color: #233449;
  font-size: 28px;
  line-height: 1.2;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(
    2, minmax(0, 1fr)
  );
  gap: 20px;
}

.overview-row {
  margin-bottom: 24px;
}

.overview-row:last-child {
  margin-bottom: 0;
}

.overview-label {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
  color: #526579;
  font-size: 14px;
}

.overview-label strong {
  color: #233449;
  font-size: 13px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.card-actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.dashboard :deep(.el-card) {
  border-radius: 10px;
}

.dashboard :deep(.el-card__header) {
  color: #233449;
  font-size: 15px;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(
      2, minmax(0, 1fr)
    );
  }
}

@media (max-width: 768px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
