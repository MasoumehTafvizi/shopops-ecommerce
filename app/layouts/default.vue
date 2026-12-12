<template>
  <div class="store-layout">

    <!-- Navigation bar -->
    <header class="navbar">
      <div class="container nav-content">

        <NuxtLink to="/" class="logo">
          Casa<span>Demo</span>
        </NuxtLink>

        <nav class="nav-links" aria-label="Menu principale">
          <NuxtLink to="/">Home</NuxtLink>

          <NuxtLink to="/prodotti">
            Prodotti
          </NuxtLink>

          <NuxtLink
            to="/admin"
            class="admin-link"
          >
            Admin Demo
          </NuxtLink>
        </nav>

      </div>
    </header>

    <!-- Current page -->
    <main class="page-content">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">

        <h2>CasaDemo</h2>

        <p>Accessori per la casa e la cucina</p>

        <p class="footer-note">
          Progetto dimostrativo di ShopOps.
          Nessun acquisto reale disponibile.
        </p>

      </div>
    </footer>

  </div>
</template>

<style scoped>
.store-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.navbar {
  background: white;
  border-bottom: 1px solid #e8e4de;
}

.nav-content {
  min-height: 76px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.logo {
  font-size: 30px;
  font-weight: 700;
  color: #283d32;
  letter-spacing: -1px;
}

.logo span {
  color: #bc9976;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 28px;
}

.nav-links a:hover {
  color: #bc9976;
}

.nav-links .router-link-exact-active {
  font-weight: 700;
  color: #283d32;
}

.nav-links .admin-link {
  background: #283d32;
  color: white;
  padding: 9px 16px;
  border-radius: 6px;
  font-size: 14px;
}

.page-content {
  flex: 1;
}

.footer {
  margin-top: 60px;
  padding: 40px 0;
  background: #283d32;
  color: white;
  text-align: center;
}

.footer h2 {
  color: white;
  margin: 0;
}

.footer-note {
  font-size: 13px;
  color: #d5ded6;
}

@media (max-width: 600px) {
  .nav-content {
    flex-direction: column;
    padding-top: 16px;
    padding-bottom: 16px;
  }

  .nav-links {
    gap: 18px;
    font-size: 14px;
  }
}
</style>
