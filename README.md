# Product Inventory Management System (InvenTrack)

A full-stack Product Inventory Management Web Application built with **React**, **Material UI (MUI)**, **Node.js**, **Express.js**, and **PostgreSQL**.

Developed and verified locally first, with separate production deployment templates prepared for **Vercel** (frontend), **Render** (backend), and **Supabase PostgreSQL** (database).

---

## 1. Project Overview

InvenTrack enables operations and inventory teams to bulk-import product spreadsheets via CSV, validate records strictly on the backend, remove duplicate SKUs automatically, safely skip already-stored SKUs without overwriting existing data, monitor key stock KPIs in real time, search/filter/sort inventory with server-side pagination, highlight low-stock items, and export filtered inventory back to CSV.

---

## 2. Features

- **Database-Driven Dashboard KPIs**: Total Products, Total Categories, Total Stock Quantity, and Low Stock Products (`stock_qty < 10`).
- **Bulk CSV Upload**:
  - Drag-and-drop and click-to-browse file selection.
  - Client-side and server-side validation (`.csv` only, 5 MB limit, required headers, binary check, unclosed quote check).
  - Real-time upload progress bar and reset action.
  - Automatic whitespace trimming and row-by-row validation.
  - Case-insensitive duplicate SKU removal within the uploaded file (first valid occurrence kept).
  - Transactional check against existing PostgreSQL SKUs (skipped safely — never overwritten or deleted).
  - Detailed summary showing Total Rows, Valid Rows, Invalid Rows, Duplicates Removed, Existing Skipped, and Inserted records, plus expandable row error details.
  - Built-in sample CSV template download.
- **Responsive Product Table**:
  - Server-side pagination (`10`, `25`, `50`, `100` rows/page) and allowlisted column sorting.
  - Columns: Product ID, Product Name, SKU, Category, Stock Quantity, Stock Status, Created Date.
  - Low-stock highlighting for products with quantity below `10` (amber warning tint) and out-of-stock highlighting for `0` (red tint).
  - Loading skeletons, empty states, error states with retry, and horizontal scrolling on mobile.
- **Debounced Search & Combined Filtering**:
  - Case-insensitive partial search across `product_name` and `sku`.
  - Dynamic category filter populated from PostgreSQL (`All Categories` + database categories).
  - Stock status filter (`All Stock Levels`, `In Stock (10+)`, `Low Stock (< 10)`, `Out of Stock (0)`).
- **Filtered CSV Export**:
  - Exports only the currently filtered inventory to `inventory-export.csv` with UTF-8 BOM and spreadsheet formula-injection protection.
- **Security & Reliability**:
  - Parameterized SQL queries & PostgreSQL connection pooling.
  - Helmet security headers, strict CORS allowlist, Express Rate Limit, Multer memory storage, centralized non-leaking error handler.
  - Database credentials kept strictly in `server/.env` (never exposed to the frontend).
- **Responsive SaaS UI**:
  - Clean white/light theme with blue primary accent (`#2563EB`), subtle shadows, rounded cards, and MUI Icons.
  - Permanent sidebar on desktop; responsive drawer menu on tablet and mobile.

---

## 3. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, Material UI (MUI v6), MUI Icons, React Router DOM 7, Axios, CSS |
| **Backend** | Node.js (18+), Express 4, Multer, `csv-parser`, `pg`, `dotenv`, Helmet, CORS, Express Rate Limit |
| **Database** | PostgreSQL 14+ (local PostgreSQL or Supabase PostgreSQL) |
| **Tooling** | `concurrently`, `nodemon` |

---

## 4. Folder Structure

```text
product-inventory/
│
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── layout/          # AppLayout, Sidebar, TopBar
│   │   │   ├── dashboard/       # StatsCards
│   │   │   ├── inventory/       # CsvUploadCard, InventoryToolbar, ProductTable, InventorySection
│   │   │   └── common/          # PageHeader, EmptyState, ErrorAlert, NotificationSnackbar
│   │   ├── pages/               # DashboardPage, InventoryPage, UploadPage
│   │   ├── services/            # api.js, productService.js
│   │   ├── hooks/               # useDebounce, useProducts, useStats, useCategories
│   │   ├── utils/               # constants.js, formatters.js
│   │   ├── theme/               # theme.js
│   │   ├── styles/              # global.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   ├── .env.production.example
│   └── package.json
│
├── server/
│   ├── config/                  # env.js, db.js
│   ├── controllers/             # healthController.js, productController.js
│   ├── routes/                  # index.js, healthRoutes.js, productRoutes.js
│   ├── middleware/              # upload.js, rateLimiter.js, errorHandler.js
│   ├── services/                # productService.js
│   ├── utils/                   # AppError.js, csvParser.js, csvExporter.js
│   ├── validators/              # productValidator.js
│   ├── database/                # initDb.js
│   ├── tests/                   # testApi.js
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   ├── .env.production.example
│   └── package.json
│
├── database/
│   └── schema.sql
│
├── .gitignore
├── DEPLOYMENT.md
├── README.md
└── package.json
```

---

## 5. Prerequisites

- **Node.js** `v18.0.0` or higher (tested with `v22.15.0`)
- **npm** `v9+`
- **PostgreSQL 14+** installed locally **or** a **Supabase PostgreSQL** database connection string

> **Windows PowerShell Note:** If running `npm` prints `running scripts is disabled on this system`, use `npm.cmd` instead (for example `npm.cmd run dev`).

---

## 6. Installation Instructions

From the project root directory:

```bash
npm run install:all
```

This installs dependencies for the root workspace (`concurrently`), `server/`, and `client/`.

---

## 7. Local Environment Configuration

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env`:

```bash
cp server/.env.example server/.env
```

On Windows PowerShell:

```powershell
Copy-Item server\.env.example server\.env
```

Fill in your values:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/product_inventory
CLIENT_URL=http://localhost:5173
MAX_UPLOAD_SIZE_MB=5
```

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env`:

```bash
cp client/.env.example client/.env
```

On Windows PowerShell:

```powershell
Copy-Item client\.env.example client\.env
```

Default value:

```env
VITE_API_URL=http://localhost:5000/api
```

> **Security:** Never commit `.env` files, database passwords, or Supabase service-role keys. All `.env` files are excluded by `.gitignore`.

---

## 8. PostgreSQL Setup

### Option A: Local PostgreSQL

1. Make sure the PostgreSQL service is running.
2. Create the database:
   ```sql
   CREATE DATABASE product_inventory;
   ```
   Or via CLI:
   ```bash
   createdb -U postgres product_inventory
   ```
3. Set `DATABASE_URL` in `server/.env`:
   ```env
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/product_inventory
   ```

### Option B: Supabase PostgreSQL (via backend only)

1. In your Supabase project dashboard, open **Project Settings → Database → Connection string**.
2. Copy the **URI** connection string (Session or Transaction Pooler works great).
3. Replace `[YOUR-PASSWORD]` with your database password.
4. Paste it into `server/.env` as `DATABASE_URL`. SSL is automatically enabled for non-localhost hosts (you can also set `DB_SSL=true`).
5. Never put this URL or any Supabase service-role key in `client/.env` or React code.

---

## 9. Database Schema Setup

Run the included Node initializer (uses `server/.env` and `database/schema.sql`):

```bash
npm run db:init
```

Or run `database/schema.sql` directly with `psql` or the Supabase SQL Editor:

```bash
psql "postgresql://postgres:your_password@localhost:5432/product_inventory" -f database/schema.sql
```

This creates the `products` table with:
- `id BIGSERIAL PRIMARY KEY`
- `product_name VARCHAR(255) NOT NULL`
- `sku VARCHAR(100) NOT NULL UNIQUE` (plus case-insensitive unique index on `LOWER(sku)`)
- `category VARCHAR(150) NOT NULL`
- `stock_qty INTEGER NOT NULL CHECK (stock_qty >= 0)`
- `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
- `updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP` (auto-updated by trigger)
- Indexes on `LOWER(sku)`, `category`, `LOWER(category)`, `stock_qty`, partial low-stock index (`stock_qty < 10`), `created_at DESC`, and `LOWER(product_name)`.

---

## 10. How to Run Frontend and Backend Locally

Start both servers together from the project root:

```bash
npm run dev
```

Expected local URLs:

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Health Check:** http://localhost:5000/api/health

You can also run them separately in two terminals:

```bash
# Terminal 1 — Backend
npm run dev:server

# Terminal 2 — Frontend
npm run dev:client
```

---

## 11. Root Development Commands

| Command | Description |
| --- | --- |
| `npm install` | Install root tool dependencies (`concurrently`) |
| `npm run install:all` | Install dependencies for root, `server/`, and `client/` |
| `npm run dev` | Start backend (`:5000`) and frontend (`:5173`) concurrently |
| `npm run dev:server` | Start backend with `nodemon` |
| `npm run dev:client` | Start Vite frontend dev server |
| `npm run db:init` | Execute `database/schema.sql` against `server/.env` `DATABASE_URL` |
| `npm run test:api` | Run automated API & CSV validation tests against `http://localhost:5000` |
| `npm run build` | Build frontend production bundle to `client/dist/` |
| `npm start` | Start backend server in Node (production command) |

---

## 12. API Documentation

Base URL (local): `http://localhost:5000/api`

### `GET /api/health`
Checks API availability and live PostgreSQL connectivity.
- `200 OK`: healthy & connected to PostgreSQL.
- `503 Service Unavailable`: database unreachable or not configured.

### `POST /api/products/upload`
Uploads and processes a CSV file (`multipart/form-data`, field name: `file`).
- Validates file extension (`.csv`), MIME type, size limit (`5 MB`), UTF-8 text integrity, balanced quotes, and required columns.
- Returns `200 OK` with processing summary:
```json
{
  "success": true,
  "message": "Successfully imported 2 products.",
  "summary": {
    "totalRows": 3,
    "validRows": 3,
    "invalidRows": 0,
    "duplicatesRemoved": 1,
    "existingSkipped": 0,
    "insertedCount": 2,
    "errors": [],
    "errorsTruncated": false,
    "skippedSkus": []
  }
}
```

### `GET /api/products`
Retrieves paginated inventory with optional search, filtering, and sorting.
Query params:
- `page` (default `1`)
- `limit` (default `10`, max `100`)
- `search` (case-insensitive partial match on `product_name` or `sku`)
- `category` (exact case-insensitive match; omit or `all` for all categories)
- `stockStatus` (`all`, `in_stock`, `low`, `out_of_stock`)
- `sortBy` (`id`, `product_name`, `sku`, `category`, `stock_qty`, `created_at`)
- `sortOrder` (`asc` or `desc`, default `desc`)

### `GET /api/products/categories`
Returns sorted distinct categories from PostgreSQL.

### `GET /api/products/stats`
Returns live dashboard metrics: `totalProducts`, `totalCategories`, `totalStockQuantity`, `lowStockProducts`, `outOfStockProducts`, `lowStockThreshold`.

### `GET /api/products/export`
Accepts the same filter/sort parameters (`search`, `category`, `stockStatus`, `sortBy`, `sortOrder`) and returns a downloadable `inventory-export.csv` file matching the filtered records.

---

## 13. CSV File Format

Expected header row (case-insensitive):

```csv
product_name,sku,category,stock_qty
Wireless Mouse,SKU-1001,Electronics,45
Steel Bottle,SKU-2040,Kitchen,6
Wireless Mouse,SKU-1001,Electronics,45
```

Validation rules per row:
- `product_name`: required, non-blank, max 255 characters
- `sku`: required, non-blank, max 100 characters
- `category`: required, non-blank, max 150 characters
- `stock_qty`: required, whole integer `>= 0` (rejects negative numbers, decimals, and text)
- No unexpected extra columns or unclosed quotes

---

## 14. Duplicate Handling Logic

1. Every uploaded row is trimmed and validated.
2. Invalid rows are rejected and logged in `summary.errors` (up to 50 detailed entries returned).
3. Valid rows are deduplicated in memory by `sku.toLowerCase()`. The **first valid occurrence** is kept; subsequent duplicates increment `duplicatesRemoved`.
4. Inside a PostgreSQL transaction (`BEGIN ... COMMIT / ROLLBACK`), candidate SKUs are checked against existing rows using `LOWER(sku) = ANY($1::text[])`. Existing matches are skipped and counted in `existingSkipped`.
5. Only brand-new products are batch-inserted using `ON CONFLICT DO NOTHING` (backed by both `UNIQUE(sku)` and the `LOWER(sku)` unique index), preventing overwrites, deletions, or race-condition duplicates.

---

## 15. Testing Instructions

1. Ensure PostgreSQL is running, `server/.env` is configured, and `npm run db:init` has been executed.
2. Start the backend (`npm run dev:server` or `npm run dev`).
3. Run the automated API test suite:
   ```bash
   npm run test:api
   ```
   This tests health check, empty file, wrong file type, missing columns, malformed CSV, invalid rows, valid CSV with trimming and internal duplicates, existing DB SKU skipping, case-insensitive search, category filtering, pagination, categories endpoint, stats endpoint, and filtered CSV export — then deletes only its own uniquely tagged test SKUs.
4. Build the frontend production bundle to verify there are no compilation or bundling errors:
   ```bash
   npm run build
   ```

---

## 16. Common Errors and Troubleshooting

- **`running scripts is disabled on this system` (Windows PowerShell):** Use `npm.cmd` instead of `npm` (e.g., `npm.cmd run dev`).
- **Database badge shows `Database Offline` or `/api/health` returns `503`:**
  - Confirm PostgreSQL service is running.
  - Check `DATABASE_URL` in `server/.env`.
  - For Supabase, confirm SSL is enabled (`DB_SSL=true`) and your password is URL-encoded if it contains special characters (`@`, `:`, `#`, `%`).
- **Relation `"products"` does not exist (`42P01`):** Run `npm run db:init` or execute `database/schema.sql`.
- **Port `5000` or `5173` already in use:** Stop the existing process using that port or update `PORT` in `server/.env` (and matching `VITE_API_URL` in `client/.env`).
- **CORS error in browser console:** Ensure `CLIENT_URL` in `server/.env` matches the exact frontend origin (e.g. `http://localhost:5173` with no trailing slash).

---

## 17. Cloud Deployment Guide

Cloud deployment has **not** been executed yet. Once local verification is complete, follow the step-by-step guide in [DEPLOYMENT.md](./DEPLOYMENT.md) to deploy:
- **Database:** Supabase PostgreSQL
- **Backend:** Render Web Service
- **Frontend:** Vercel
- **Repository:** Public GitHub

---

## 18. Future Improvements

- Add inline product edit/create/delete modals with audit history.
- Role-based authentication (Admin vs. Viewer) for multi-user teams.
- Export formats including Excel (`.xlsx`).
- Low-stock email/webhook alerts when items drop below configurable per-product thresholds.
- Async background import queue for very large CSV files (50,000+ rows).
- Automated CI workflow (GitHub Actions) running ESLint, API integration tests, and Vite build checks.
