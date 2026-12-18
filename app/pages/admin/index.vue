<script setup>
import {
  Box,
  Goods,
  Warning,
  ShoppingBag,
  Search,
  Document,
  CircleClose,
  Upload,
  ArrowRight
} from '@element-plus/icons-vue'

import {
  auditProductSeo,
  getSeoColor
} from '~/utils/seoValidation'

import {
  getStockStatus
} from '~/utils/productValidation'

definePageMeta({
  layout: 'admin'
})

useSeoMeta({
  title: 'Dashboard | ShopOps'
})

// SHARED PRODUCT CATALOGUE

const { products } = useProducts()

// PRODUCT STATISTICS

const totalProducts = computed(() =>
  products.value.length
)

const publishedCount = computed(() =>
  products.value.filter(
    p => p.status === 'published'
  ).length
)

const draftCount = computed(() =>
  products.value.filter(
    p => p.status === 'draft'
  ).length
)

const archivedCount = computed(() =>
  products.value.filter(
    p => p.status === 'archived'
  ).length
)

// INVENTORY STATISTICS

const inStockCount = computed(() =>
  products.value.filter(
    p => p.stock > 5
  ).length
)

const lowStockCount = computed(() =>
  products.value.filter(
    p => p.stock > 0 && p.stock <= 5
  ).length
)

const outOfStockCount = computed(() =>
  products.value.filter(
    p => p.stock === 0
  ).length
)

const inventoryAlerts = computed(() =>
  products.value
    .filter(p => p.stock <= 5)
    .sort((a, b) => a.stock - b.stock)
)

// AMAZON STATISTICS

const amazonReadyCount = computed(() =>
  products.value.filter(
    p => p.amazonStatus === 'ready'
  ).length
)

const amazonDraftCount = computed(() =>
  totalProducts.value - amazonReadyCount.value
)

// SEO STATISTICS

const seoAudits = computed(() =>
  products.value.map(product =>
    auditProductSeo(product)
  )
)

const seoCompleteCount = computed(() =>
  seoAudits.value.filter(
    audit => audit.status === 'complete'
  ).length
)

const seoAttentionCount = computed(() =>
  totalProducts.value - seoCompleteCount.value
)

const averageSeoScore = computed(() => {
  if (!totalProducts.value) return 0

  const passedChecks = seoAudits.value.reduce(
    (sum, audit) => sum + audit.passedChecks,
    0
  )

  return Math.round(
    passedChecks / (totalProducts.value * 3) * 100
  )
})

// PERCENTAGE CALCULATION

function calculatePercentage(count) {
  if (!totalProducts.value) return 0

  return Math.round(
    count / totalProducts.value * 100
  )
}

// MAIN KPI CARDS

const stats = computed(() => [
  {
    label: 'Total Products',
    value: totalProducts.value,
    icon: Box,
    color: '#476fbd',
    background: '#edf2fc',
    path: '/admin/products'
  },
  {
    label: 'Published Products',
    value: publishedCount.value,
    icon: Goods,
    color: '#27834b',
    background: '#eaf6ee',
    path: '/admin/products'
  },
  {
    label: 'Low Stock',
    value: lowStockCount.value,
    icon: Warning,
    color: '#c58a16',
    background: '#fdf5e5',
    path: '/admin/products'
  },
  {
    label: 'Out of Stock',
    value: outOfStockCount.value,
    icon: CircleClose,
    color: '#c0392b',
    background: '#fcebec',
    path: '/admin/products'
  },
  {
    label: 'Amazon Ready',
    value: amazonReadyCount.value,
    icon: ShoppingBag,
    color: '#8959ad',
    background: '#f3edf9',
    path: '/admin/marketplace'
  },
  {
    label: 'SEO Needs Attention',
    value: seoAttentionCount.value,
    icon: Search,
    color: '#c58a16',
    background: '#fdf5e5',
    path: '/admin/seo'
  }
])

// INVENTORY OVERVIEW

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

// PUBLICATION OVERVIEW

const publicationOverview = computed(() => [
  {
    label: 'Published',
    count: publishedCount.value,
    color: '#409a74'
  },
  {
    label: 'Draft',
    count: draftCount.value,
    color: '#d6a049'
  },
  {
    label: 'Archived',
    count: archivedCount.value,
    color: '#909399'
  }
])

// CATEGORY OVERVIEW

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

// TASKS REQUIRING ATTENTION

const tasks = computed(() => [
  {
    label: 'Products requiring stock replenishment',
    description: 'Low-stock and out-of-stock products',
    count: inventoryAlerts.value.length,
    icon: Warning,
    path: '/admin/products'
  },
  {
    label: 'Amazon listings to prepare',
    description: 'Listings not yet marked as ready',
    count: amazonDraftCount.value,
    icon: ShoppingBag,
    path: '/admin/marketplace'
  },
  {
    label: 'Products needing SEO improvements',
    description: 'Incomplete or unsuitable metadata',
    count: seoAttentionCount.value,
    icon: Search,
    path: '/admin/seo'
  },
  {
    label: 'Draft products to review',
    description: 'Products not yet published',
    count: draftCount.value,
    icon: Document,
    path: '/admin/products'
  }
])

// QUICK NAVIGATION

const quickActions = [
  {
    label: 'Manage Products',
    description: 'Catalogue, pricing and inventory',
    icon: Goods,
    path: '/admin/products'
  },
  {
    label: 'Amazon Marketplace',
    description: 'Prepare marketplace listings',
    icon: ShoppingBag,
    path: '/admin/marketplace'
  },
  {
    label: 'SEO Management',
    description: 'Optimize product metadata',
    icon: Search,
    path: '/admin/seo'
  },
  {
    label: 'Import / Export',
    description: 'Bulk catalogue operations',
    icon: Upload,
    path: '/admin/import-export'
  }
]
</script>

<template>
  <div class="dashboard">

    <!-- PAGE HEADER -->

    <div class="dashboard-heading">

      <div>
        <h1>Dashboard</h1>

        <p>
          Overview of your e-commerce operations
        </p>
      </div>

      <NuxtLink
        to="/"
        class="storefront-link"
      >
        View Storefront →
      </NuxtLink>

    </div>

    <!-- MAIN STATISTICS -->

    <div class="stats-grid">

      <NuxtLink
        v-for="stat in stats"
        :key="stat.label"
        :to="stat.path"
        class="stat-link"
      >

        <el-card
          shadow="hover"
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

              <strong
                class="stat-value"
                :style="{ color: stat.color }"
              >
                {{ stat.value }}
              </strong>

            </div>

          </div>

        </el-card>

      </NuxtLink>

    </div>

    <!-- INVENTORY AND PUBLICATION -->

    <div class="overview-grid">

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
            <strong>
              {{ item.count }} {{ item.count === 1 ? 'product' : 'products' }}
            </strong>
          </div>

          <el-progress
            :percentage="calculatePercentage(item.count)"
            :color="item.color"
            :stroke-width="10"
            :show-text="false"
          />

        </div>

      </el-card>

      <el-card shadow="never">

        <template #header>
          <strong>Publication Overview</strong>
        </template>

        <div
          v-for="item in publicationOverview"
          :key="item.label"
          class="overview-row"
        >

          <div class="overview-label">
            <span>{{ item.label }}</span>
            <strong>
              {{ item.count }} {{ item.count === 1 ? 'product' : 'products' }}
            </strong>
          </div>

          <el-progress
            :percentage="calculatePercentage(item.count)"
            :color="item.color"
            :stroke-width="10"
            :show-text="false"
          />

        </div>

      </el-card>

    </div>

    <!-- AMAZON AND SEO OVERVIEW -->

    <div class="overview-grid">

      <!-- AMAZON -->

      <el-card shadow="never">

        <template #header>
          <div class="card-header">
            <strong>Amazon Marketplace</strong>

            <NuxtLink
              to="/admin/marketplace"
              class="section-link"
            >
              Manage
            </NuxtLink>
          </div>
        </template>

        <div class="channel-overview">

          <div class="progress-container">

            <el-progress
              type="circle"
              :percentage="calculatePercentage(amazonReadyCount)"
              :width="115"
              :stroke-width="10"
              color="#409a74"
            />

            <span class="progress-caption">
              Listings ready
            </span>

          </div>

          <div class="channel-details">

            <div class="channel-row">

              <span>
                <i class="legend-dot green"></i>
                Ready
              </span>

              <strong>
                {{ amazonReadyCount }}
              </strong>

            </div>

            <div class="channel-row">

              <span>
                <i class="legend-dot orange"></i>
                Draft / Not ready
              </span>

              <strong>
                {{ amazonDraftCount }}
              </strong>

            </div>

            <p class="channel-note">
              Internal listing preparation.
              No live Amazon synchronization.
            </p>

          </div>

        </div>

      </el-card>

      <!-- SEO -->

      <el-card shadow="never">

        <template #header>
          <div class="card-header">

            <strong>SEO Overview</strong>

            <NuxtLink
              to="/admin/seo"
              class="section-link"
            >
              Manage
            </NuxtLink>

          </div>
        </template>

        <div class="channel-overview">

          <div class="progress-container">

            <el-progress
              type="circle"
              :percentage="averageSeoScore"
              :width="115"
              :stroke-width="10"
              :color="getSeoColor(averageSeoScore)"
            />

            <span class="progress-caption">
              Average completeness
            </span>

          </div>

          <div class="channel-details">

            <div class="channel-row">

              <span>
                <i class="legend-dot green"></i>
                SEO complete
              </span>

              <strong>
                {{ seoCompleteCount }}
              </strong>

            </div>

            <div class="channel-row">

              <span>
                <i class="legend-dot orange"></i>
                Needs attention
              </span>

              <strong>
                {{ seoAttentionCount }}
              </strong>

            </div>

            <p class="channel-note">
              Metadata completeness,
              not Google ranking performance.
            </p>

          </div>

        </div>

      </el-card>

    </div>

    <!-- TASKS REQUIRING ATTENTION -->

    <el-card shadow="never">

      <template #header>

        <strong>Tasks Requiring Attention</strong>

      </template>

      <div class="task-list">

        <NuxtLink
          v-for="task in tasks"
          :key="task.label"
          :to="task.path"
          class="task-item"
        >

          <div class="task-icon">

            <el-icon :size="21">
              <component :is="task.icon" />
            </el-icon>

          </div>

          <div class="task-information">

            <strong>{{ task.label }}</strong>

            <span>{{ task.description }}</span>

          </div>

          <el-tag
            :type="task.count > 0
              ? 'warning'
              : 'success'"
          >
            {{ task.count }}
          </el-tag>

          <el-icon class="task-arrow">
            <ArrowRight />
          </el-icon>

        </NuxtLink>

      </div>

    </el-card>

    <!-- PRODUCTS BY CATEGORY -->

    <el-card shadow="never">

      <template #header>
        <strong>Products by Category</strong>
      </template>

      <el-empty
        v-if="!categoryOverview.length"
        description="No products available"
        :image-size="70"
      />

      <div
        v-for="category in categoryOverview"
        :key="category.name"
        class="overview-row"
      >

        <div class="overview-label">

          <span>{{ category.name }}</span>

          <strong>
            {{ category.count }} {{ category.count === 1 ? 'product' : 'products' }}
          </strong>

        </div>

        <el-progress
          :percentage="calculatePercentage(category.count)"
          color="#547ca8"
          :stroke-width="10"
          :show-text="false"
        />

      </div>

    </el-card>

    <!-- INVENTORY ALERTS -->

    <el-card shadow="never">

      <template #header>

        <div class="card-header">

          <strong>Inventory Alerts</strong>

          <el-tag
            :type="inventoryAlerts.length
              ? 'warning'
              : 'success'"
          >
            {{ inventoryAlerts.length }} {{ inventoryAlerts.length === 1 ? 'product' : 'products' }}
          </el-tag>

        </div>

      </template>

      <p class="section-description">
        Products with five or fewer units in stock.
        Out-of-stock products are displayed first.
      </p>

      <el-table
        :data="inventoryAlerts"
        row-key="id"
        stripe
        max-height="350"
        style="width: 100%"
        empty-text="No inventory alerts"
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
          min-width="130"
        >

          <template #default="{ row }">

            <el-tag
              :type="getStockStatus(row.stock).type"
              size="small"
            >
              {{ getStockStatus(row.stock).label }}
            </el-tag>

          </template>

        </el-table-column>

      </el-table>

      <div class="card-actions">

        <NuxtLink
          to="/admin/products"
          class="section-link"
        >
          Manage Inventory →
        </NuxtLink>

      </div>

    </el-card>

    <!-- QUICK ACTIONS -->

    <el-card shadow="never">

      <template #header>
        <strong>Quick Actions</strong>
      </template>

      <div class="quick-actions-grid">

        <NuxtLink
          v-for="action in quickActions"
          :key="action.path"
          :to="action.path"
          class="quick-action"
        >

          <el-icon :size="26">
            <component :is="action.icon" />
          </el-icon>

          <strong>{{ action.label }}</strong>

          <span>{{ action.description }}</span>

        </NuxtLink>

      </div>

    </el-card>

    <!-- DEMO INFORMATION -->

    <p class="dashboard-footer">
      ShopOps · CasaDemo Portfolio Project ·
      Statistics are calculated from the local product catalogue.
    </p>

  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* PAGE HEADER */

.dashboard-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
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

.storefront-link {
  color: #409eff;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
}

/* KPI CARDS */

.stats-grid {
  display: grid;
  grid-template-columns:
    repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.stat-link {
  display: block;
  text-decoration: none;
  min-width: 0;
}

.stat-card {
  height: 100%;
  box-sizing: border-box;
  transition: transform 0.2s ease;
}

.stat-link:hover .stat-card {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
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
  gap: 6px;
}

.stat-label {
  color: #8492a6;
  font-size: 13px;
}

.stat-value {
  font-size: 30px;
  line-height: 1.2;
}

/* GENERAL CARDS */

.dashboard :deep(.el-card) {
  border-radius: 10px;
  min-width: 0;
}

.dashboard :deep(.el-card__header) {
  color: #233449;
  font-size: 15px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.section-link {
  color: #409eff;
  font-size: 13px;
  text-decoration: none;
}

.section-description {
  color: #8492a6;
  font-size: 13px;
  line-height: 1.5;
  margin: 0 0 16px;
}

/* OVERVIEW PANELS */

.overview-grid {
  display: grid;
  grid-template-columns:
    repeat(2, minmax(0, 1fr));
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

/* AMAZON AND SEO */

.channel-overview {
  display: flex;
  align-items: center;
  gap: 24px;
}

.progress-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.progress-caption {
  font-size: 12px;
  color: #8492a6;
  text-align: center;
}

.channel-details {
  flex: 1;
  min-width: 0;
}

.channel-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  color: #526579;
  font-size: 13px;
  margin-bottom: 14px;
}

.channel-row strong {
  color: #233449;
  font-size: 16px;
}

.legend-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 6px;
}

.green {
  background: #409a74;
}

.orange {
  background: #d6a049;
}

.channel-note {
  color: #8492a6;
  font-size: 12px;
  line-height: 1.6;
  margin: 12px 0 0;
}

/* TASKS */

.task-list {
  display: flex;
  flex-direction: column;
}

.task-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 8px;
  border-bottom: 1px solid #ebeef5;
  text-decoration: none;
  color: #233449;
  transition: background 0.2s;
}

.task-item:hover {
  background: #f4f6f9;
}

.task-item:last-child {
  border-bottom: none;
}

.task-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  background: #edf2fc;
  color: #547ca8;
  border-radius: 8px;
  flex-shrink: 0;
}

.task-information {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
  min-width: 0;
}

.task-information strong {
  font-size: 14px;
}

.task-information span {
  font-size: 12px;
  color: #8492a6;
}

.task-arrow {
  color: #8492a6;
}

/* INVENTORY */

.card-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

/* QUICK ACTIONS */

.quick-actions-grid {
  display: grid;
  grid-template-columns:
    repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.quick-action {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 18px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  text-decoration: none;
  color: #233449;
  transition: background 0.2s;
}

.quick-action:hover {
  background: #edf2fc;
  border-color: #409eff;
}

.quick-action .el-icon {
  color: #547ca8;
}

.quick-action strong {
  font-size: 14px;
}

.quick-action span {
  color: #8492a6;
  font-size: 12px;
  line-height: 1.5;
}

/* FOOTER */

.dashboard-footer {
  color: #8492a6;
  font-size: 12px;
  text-align: center;
  line-height: 1.5;
  margin: 0;
}

/* KEYBOARD ACCESSIBILITY */

.dashboard a:focus-visible {
  outline: 2px solid #409eff;
  outline-offset: 3px;
  border-radius: 6px;
}

/* RESPONSIVE DESIGN */

@media (max-width: 1200px) {
  .stats-grid,
  .quick-actions-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .channel-overview {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-width: 900px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .stats-grid,
  .quick-actions-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .dashboard-heading h1 {
    font-size: 24px;
  }

  .task-item {
    gap: 10px;
  }

  .task-icon {
    width: 34px;
    height: 34px;
  }

  .task-arrow {
    display: none;
  }

  .dashboard {
    gap: 16px;
  }
}
</style>
