
<script setup>
import { User } from '@element-plus/icons-vue'

useHead({
  htmlAttrs: {
    lang: 'en'
  }
})
</script>

<template>
  <el-container class="admin-layout">

    <!-- Sidebar -->
    <el-aside
      width="240px"
      class="admin-aside"
    >
      <AdminSidebar />
    </el-aside>

    <el-container class="admin-content">

      <!-- Header -->
      <el-header
        height="72px"
        class="admin-header"
      >

        <div class="header-left">
          <h3>Administration</h3>

          <span>
            CasaDemo Management System
          </span>
        </div>

        <div class="header-right">

          <el-tag type="info" effect="plain">
            Demo Mode
          </el-tag>

          <el-icon class="user-icon">
            <User />
          </el-icon>

          <span class="user-name">
            Administrator
          </span>

        </div>

      </el-header>

      <!-- Dynamic page content -->
      <el-main class="admin-main">
        <slot />
      </el-main>

    </el-container>

  </el-container>
</template>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background: #f4f6f9;
  align-items: stretch;
}

.admin-aside {
  background: #233449;
  flex-shrink: 0;
}

.admin-content {
  min-width: 0;
  flex-direction: column;
}

.admin-header {
  background: #ffffff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  gap: 16px;
}

.header-left h3 {
  color: #233449;
  font-size: 18px;
  margin: 0;
}

.header-left span {
  color: #8492a6;
  font-size: 12px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-icon {
  font-size: 22px;
  color: #526579;
}

.user-name {
  font-size: 14px;
  color: #526579;
}

.admin-main {
  width: 100%;
  min-width: 0;
  padding: 28px;
}

@media (max-width: 768px) {
  .admin-layout {
    flex-direction: column;
  }

  .admin-aside {
    width: 100% !important;
  }

  .admin-header {
    padding: 0 16px;
  }

  .admin-main {
    padding: 16px;
  }

  .user-name {
    display: none;
  }

  .header-left span {
    display: none;
  }
}
</style>
