
<script setup>
import {
  DataAnalysis,
  Goods,
  ShoppingBag,
  Search,
  Document,
  Link
} from '@element-plus/icons-vue'

const route = useRoute()

const menuItems = [
  {
    label: 'Dashboard',
    path: '/admin',
    icon: DataAnalysis
  },
  {
    label: 'Products',
    path: '/admin/products',
    icon: Goods
  },
  {
    label: 'Marketplace',
    path: '/admin/marketplace',
    icon: ShoppingBag
  },
  {
    label: 'SEO Management',
    path: '/admin/seo',
    icon: Search
  },
  {
    label: 'Import / Export',
    path: '/admin/import-export',
    icon: Document
  }
]
</script>

<template>
  <div class="sidebar">

    <!-- Brand -->
    <div class="sidebar-brand">
      <h2>Shop<span>Ops</span></h2>
      <p>E-commerce Management</p>
    </div>

    <p class="menu-heading">MANAGEMENT</p>

    <!-- Navigation menu -->
    <el-menu
      :default-active="route.path"
      router
      class="sidebar-menu"
    >

      <el-menu-item
        v-for="item in menuItems"
        :key="item.path"
        :index="item.path"
      >

        <el-icon>
          <component :is="item.icon" />
        </el-icon>

        <span>{{ item.label }}</span>

      </el-menu-item>

    </el-menu>

    <!-- Return to storefront -->
    <div class="store-link-container">

      <NuxtLink to="/" class="store-link">

        <el-icon>
          <Link />
        </el-icon>

        View Storefront

      </NuxtLink>

    </div>

    <!-- Sidebar footer -->
    <div class="sidebar-footer">
      <strong>CasaDemo</strong>
      <p>Portfolio Demo</p>
    </div>

  </div>
</template>

<style scoped>
.sidebar {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  background: #233449;
  color: #ffffff;
}

.sidebar-brand {
  padding: 28px 24px;
}

.sidebar-brand h2 {
  color: #ffffff;
  font-size: 30px;
  margin: 0;
  letter-spacing: -1px;
}

.sidebar-brand h2 span {
  color: #bc9976;
}

.sidebar-brand p {
  color: #a7b6c8;
  font-size: 12px;
  margin: 4px 0 0;
}

.menu-heading {
  color: #91a2b7;
  font-size: 11px;
  letter-spacing: 1.5px;
  padding: 0 24px;
  margin-bottom: 12px;
}

.sidebar-menu {
  border-right: none;
  background: transparent;

  --el-menu-bg-color: transparent;
  --el-menu-text-color: #dce4ef;
  --el-menu-hover-bg-color: #354a61;
  --el-menu-active-color: #ffffff;
}

.sidebar-menu :deep(.el-menu-item) {
  height: 48px;
  margin: 5px 12px;
  border-radius: 7px;
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background: #40566e;
  font-weight: 600;
}

.store-link-container {
  border-top: 1px solid #405064;
  margin: 24px 20px;
  padding-top: 20px;
}

.store-link {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #dce4ef;
  font-size: 14px;
}

.store-link:hover {
  color: #ffffff;
}

.sidebar-footer {
  margin-top: auto;
  padding: 24px;
  color: #a7b6c8;
  font-size: 13px;
}

.sidebar-footer p {
  margin: 4px 0;
}

@media (max-width: 768px) {
  .sidebar-brand {
    padding: 18px 20px;
  }

  .sidebar-footer {
    display: none;
  }

  .store-link-container {
    margin: 12px 20px;
    padding-top: 12px;
  }
}
</style>

