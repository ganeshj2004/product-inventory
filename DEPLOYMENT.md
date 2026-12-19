# Cloud Deployment Guide (Preparation Only)

> **Status:** Preparation only — **not deployed yet**. Complete local verification before following these steps.

This guide deploys the application across:
- **Repository:** Public GitHub
- **Database:** Supabase PostgreSQL
- **Backend:** Render (Web Service)
- **Frontend:** Vercel (Static/Vite SPA)

Local `.env` files are **never** overwritten or committed. Separate production templates are provided:
- `server/.env.production.example`
- `client/.env.production.example`

---

## Step 1: Prepare Public GitHub Repository

1. Verify `.gitignore` excludes all `.env`, `node_modules/`, and `client/dist/` files.
2. Confirm no credentials exist anywhere in source code:
   ```bash
   git status
   git grep -n "DATABASE_URL=" -- ':!*.example' ':!README.md' ':!DEPLOYMENT.md'
   ```
3. Initialize git and push to a public GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Product Inventory Management System"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

---

## Step 2: Provision Supabase PostgreSQL Database

1. Sign in to [Supabase](https://supabase.com/) and create a new project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Paste and run the full contents of `database/schema.sql`.
4. Confirm the `products` table and indexes are created under **Table Editor / Database → Indexes**.
5. Open **Project Settings → Database → Connection string → URI**.
   - Select **Session pooler** (recommended for IPv4 compatibility with Render free/starter instances).
   - Replace `[YOUR-PASSWORD]` with your database password (URL-encode special characters).
   - Keep this connection string strictly for Render backend environment variables — **never** expose it in Vercel/React.

---

## Step 3: Deploy Backend on Render

1. Sign in to [Render](https://render.com/) and click **New → Web Service**.
2. Connect your GitHub repository.
3. Configure the service:
   - **Root Directory:** `server`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add environment variables (mirroring `server/.env.production.example`):

| Key | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | `10000` (or leave Render's default) |
| `DATABASE_URL` | Your Supabase PostgreSQL URI |
| `DB_SSL` | `true` |
| `CLIENT_URL` | Your Vercel frontend URL (update right after Step 4, no trailing slash) |
| `MAX_UPLOAD_SIZE_MB` | `5` |

5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `200 OK` with `"connected": true`.

---

## Step 4: Deploy Frontend on Vercel

1. Sign in to [Vercel](https://vercel.com/) and click **Add New → Project**.
2. Import your GitHub repository.
3. Configure project settings:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add environment variable (mirroring `client/.env.production.example`):

| Key | Value |
| --- | --- |
| `VITE_API_URL` | `https://<your-render-service>.onrender.com/api` |

5. Deploy the frontend.
6. Verify SPA routing works on refreshes for `/inventory` and `/upload`. If you need an explicit rewrite rule later, add `client/vercel.json`:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```

---

## Step 5: Configure Production CORS

1. Copy your live Vercel URL (e.g., `https://inventrack-app.vercel.app` — **no trailing slash**).
2. In Render → your backend service → **Environment**, set:
   ```env
   CLIENT_URL=https://inventrack-app.vercel.app
   ```
   (Multiple origins are supported as a comma-separated list, e.g. `https://inventrack-app.vercel.app,https://custom-domain.com`.)
3. Save & trigger a manual redeploy if Render does not automatically restart.

---

## Step 6: Post-Deployment Verification Checklist

- [ ] `https://<backend>/api/health` returns HTTP `200` and `"connected": true`
- [ ] Frontend loads cleanly with **Database Connected** status pill
- [ ] Upload a valid CSV and confirm summary counts match
- [ ] Re-upload the same CSV and confirm existing SKUs are skipped safely
- [ ] Verify search, category filter, stock status filter, sorting, and pagination
- [ ] Confirm low-stock highlighting (`< 10`) and out-of-stock highlighting (`0`)
- [ ] Verify filtered export downloads `inventory-export.csv`
- [ ] Verify browser console has zero CORS or runtime errors
- [ ] Verify mobile responsiveness on phone viewport
