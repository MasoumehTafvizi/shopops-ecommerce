# ShopOps — E-commerce Management Dashboard

ShopOps is a portfolio project designed to simulate the daily
e-commerce operations of a small Italian business selling products
through its own website and the Amazon marketplace.

The application combines CasaDemo, an Italian-language customer
storefront, with an English-language administration dashboard.

## Live Demo

- [Storefront](https://casademoitalia.vercel.app)
- [Admin Dashboard](https://casademoitalia.vercel.app/admin)

## Video Demonstration

Watch a short walkthrough of CasaDemo Italia.

https://github.com/user-attachments/assets/1b8af4d3-4250-4ff7-a5ec-254a8f1fb190

## Features

### Customer Storefront

- Responsive Italian-language storefront
- Product catalogue and detail pages
- Product search, filtering and sorting
- Stock availability indicators
- Dynamic product SEO metadata

### Administration Dashboard

- Operational KPIs and inventory statistics
- Product creation and editing
- Product publication and archiving
- Pricing and stock management
- Form validation
- Low-stock and out-of-stock alerts

### Amazon Marketplace

- Simulated Amazon listing management
- Website and Amazon price comparison
- FBA and FBM fulfillment options
- Listing readiness tracking

### SEO Management

- SEO title and meta description editing
- Image alt text management
- Metadata completeness scoring
- Simulated Google search result preview

### CSV Import and Export

- Bulk product import
- CSV validation
- Duplicate SKU detection
- Product catalogue export

## Technology Stack

- Vue.js 3
- Nuxt 4
- JavaScript
- Element Plus
- CSS
- JSON
- Browser localStorage
- Git and GitHub
- Vercel

## Screenshots

### Storefront

![Storefront](docs/screenshots/storefront.png)

### Admin Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Product Management

![Products](docs/screenshots/products.png)

### Amazon Marketplace

![Marketplace](docs/screenshots/marketplace.png)

### SEO Management

![SEO](docs/screenshots/seo.png)

### CSV Import and Export

![Import Export](docs/screenshots/import-export.png)

## Local Installation

### Prerequisites

- Node.js 24.x
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/MasoumehTafvizi/shopops-ecommerce.git
cd shopops-ecommerce
```

Use Node.js 24 and install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

Admin dashboard: http://localhost:3000/admin

## Production Build

```bash
npm run build
```

Generate the static website:

```bash
npm run generate
```

## Project Scope and Limitations

This application is a portfolio demonstration, not a production-ready
commercial platform.

- Product changes are stored locally in the browser.
- No backend database or authentication is implemented.
- Amazon marketplace integration is simulated.
- No real purchases or payments are processed.
- SEO scores represent metadata completeness, not Google rankings.
- A known transitive dependency vulnerability remains unresolved.

## Future Improvements

- Backend API and database integration
- Secure user authentication and authorization
- Amazon Selling Partner API integration
- Automated testing
- Order management
- Dependency security improvements

## Author

Masoumeh Tafvizi

GitHub: https://github.com/MasoumehTafvizi
