# EcoTrack REST API (`0147_EcoTrack_PWS`)

[![CI](https://github.com/ilyaspasha1/0147_EcoTrack_PWS/actions/workflows/ci.yml/badge.svg)](https://github.com/ilyaspasha1/0147_EcoTrack_PWS/actions/workflows/ci.yml)

## Overview

EcoTrack REST API is a modular Node.js and Express.js backend for environmental issue reporting and tracking. Community users can register, submit reports (with location coordinates and photo evidence), and track progress, while administrators manage categories and review report statuses with full audit logging. It uses PostgreSQL (Sequelize ORM), Supabase Storage for photo uploads, Swagger UI for interactive API docs, and Vercel for serverless deployment.

## Architecture

```text
0147_EcoTrack_PWS/
├── config/
│   ├── database.js           # Sequelize PostgreSQL connection (SSL-aware)
│   ├── supabase.js           # Supabase Storage client & bucket config
│   └── seed.js               # Idempotent DB seed (categories + admin user)
├── models/
│   ├── User.js               # users table (community/admin, refresh_token)
│   ├── Category.js           # categories table
│   ├── Report.js             # reports table (status, coordinates, FKs)
│   ├── ReportImage.js        # report_images table (CASCADE delete)
│   ├── StatusLog.js          # status_logs table (admin review history)
│   └── index.js              # Model associations & central export
├── controllers/
│   ├── authController.js     # Register, login, refresh, logout, me
│   ├── categoryController.js # Category CRUD
│   ├── reportController.js   # Report CRUD, search, filtering, pagination
│   ├── statusLogController.js# Transactional status updates & log history
│   └── reportImageController.js # Image upload & deletion handlers
├── routes/
│   ├── authRoutes.js
│   ├── categoryRoutes.js
│   ├── reportRoutes.js
│   ├── statusLogRoutes.js
│   └── reportImageRoutes.js
├── middleware/
│   ├── authMiddleware.js     # JWT verification & RBAC authorizeRoles()
│   ├── uploadMiddleware.js   # Multer memoryStorage (JPEG/PNG/WebP, 5 MB, max 3)
│   ├── securityMiddleware.js # HTTP security headers & lazy-pruned rate limiter
│   ├── notFound.js           # 404 JSON catch-all for unmatched routes
│   └── errorHandler.js       # Centralized JSON error handler
├── services/
│   └── storageService.js     # Supabase Storage upload & delete helpers
├── docs/
│   ├── openapi.json          # OpenAPI 3.0.3 specification
│   ├── swagger.js            # Swagger UI mounted at /api-docs (CDN assets)
│   └── EcoTrack_API.postman_collection.json # Postman v2.1 collection
├── tests/
│   ├── health.test.js        # Health check, Swagger, 404 & security tests
│   ├── auth.test.js          # Auth validation & token guard tests
│   └── reports.test.js       # Categories, reports, status logs & upload tests
├── .github/workflows/
│   └── ci.yml                # GitHub Actions CI (Node 20.x & 22.x)
├── .env.example              # Environment variable template
├── .gitignore                # Git ignore rules
├── index.js                  # Express entry point (Vercel serverless-compatible)
├── vercel.json               # Vercel serverless routing config
└── package.json              # Metadata, scripts, and dependencies
```

## Tech Stack

- **Runtime & Framework:** Node.js (CommonJS), Express.js (`^5`)
- **Database & ORM:** PostgreSQL (`pg`, `pg-hstore`), Sequelize ORM (`^6`)
- **Storage:** Supabase Storage (`@supabase/supabase-js`)
- **Auth & Security:** JWT (`jsonwebtoken` access + rotating refresh tokens), `bcrypt`, CORS
- **Validation & Uploads:** `express-validator`, `multer` (memory storage)
- **API Documentation:** OpenAPI 3.0.3, `swagger-ui-express` (CDN assets for Vercel)
- **Testing & Dev Tooling:** Jest, Supertest, Nodemon
- **Deployment:** Vercel (`@vercel/node`)

## API Endpoints

| Method | Path | Auth / Role | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Health check returning service status & timestamp |
| `GET` | `/api-docs` | Public | Interactive Swagger UI documentation |
| `GET` | `/api-docs/openapi.json` | Public | Raw OpenAPI 3.0.3 JSON specification |
| `POST` | `/api/auth/register` | Public | Register a new `community` user |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue access & refresh tokens |
| `POST` | `/api/auth/refresh` | Public | Rotate refresh token and issue a new access token |
| `POST` | `/api/auth/logout` | Bearer JWT | Clear stored refresh token |
| `GET` | `/api/auth/me` | Bearer JWT | Retrieve authenticated user profile |
| `GET` | `/api/categories` | Public | List all categories |
| `GET` | `/api/categories/:id` | Public | Get a single category by ID |
| `POST` | `/api/categories` | Admin | Create a new category |
| `PUT` | `/api/categories/:id` | Admin | Update an existing category |
| `DELETE` | `/api/categories/:id` | Admin | Delete a category |
| `GET` | `/api/reports` | Public / Optional JWT | List reports with `?search=`, `?status=`, `?category_id=`, `?page=`, `?limit=`, and `?mine=true` (auth required for `mine=true`) |
| `POST` | `/api/reports` | Community / Admin | Create a report (`status` forced to `pending`) |
| `GET` | `/api/reports/:id` | Public | Get full report details, images, and status logs |
| `PUT` | `/api/reports/:id` | Owner (pending) / Admin | Update report details |
| `DELETE` | `/api/reports/:id` | Owner (pending) / Admin | Delete a report |
| `PATCH` | `/api/reports/:id/status` | Admin | Update report status & log history inside a transaction |
| `GET` | `/api/reports/:id/logs` | Bearer JWT | Get chronological status log history for a report |
| `POST` | `/api/reports/:id/images` | Owner / Admin | Upload up to 3 images (`images` field, JPEG/PNG/WebP, max 5 MB each) |
| `DELETE` | `/api/reports/:id/images/:imageId` | Owner / Admin | Delete an image from Supabase Storage and DB |

## Environment Variables Checklist

Copy `.env.example` to `.env` and configure all 9 keys:

- [ ] `PORT` — Local server port (defaults to `3000`)
- [ ] `POSTGRES_URL` — PostgreSQL connection string (SSL auto-enabled when `NODE_ENV=production` or URL includes `supabase`)
- [ ] `JWT_SECRET` — Secret key for signing access tokens
- [ ] `JWT_REFRESH_SECRET` — Secret key for signing refresh tokens
- [ ] `JWT_EXPIRES` — Access token lifetime (e.g., `15m`)
- [ ] `JWT_REFRESH_EXPIRES` — Refresh token lifetime (e.g., `7d`)
- [ ] `SUPABASE_URL` — Supabase project URL
- [ ] `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (server-side only; never commit)
- [ ] `SUPABASE_BUCKET` — Supabase Storage bucket name (e.g., `ecotrack-uploads`)

Optional seed & rate-limit variables:
- `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` — Override default admin credentials for `npm run seed` (defaults: `EcoTrack Admin`, `admin@ecotrack.local`, `Admin123!`)
- `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` — Override rate-limit window and request cap (defaults: `900000` ms / `120` requests per IP)

## Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ilyaspasha1/0147_EcoTrack_PWS.git
   cd 0147_EcoTrack_PWS
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create `.env`:**
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
   Populate all variables listed in the checklist above.

4. **Seed default data (optional, requires `POSTGRES_URL`):**
   ```bash
   npm run seed
   ```
   Idempotently inserts the 5 default categories (`Waste`, `Broken Dustbin`, `Broken Road`, `Illegal Dumping`, `Drainage Issue`) and one default `admin` user. It never runs automatically when `index.js` is imported.

5. **Start the server:**
   - Development (with auto-reload):
     ```bash
     npm run dev
     ```
   - Standard start:
     ```bash
     npm start
     ```

6. **Explore API docs:**
   - **Swagger UI:** `http://localhost:3000/api-docs` (raw spec at `/api-docs/openapi.json`)
   - **Postman v2.1 Collection:** Import [docs/EcoTrack_API.postman_collection.json](docs/EcoTrack_API.postman_collection.json) into Postman. It preconfigures `{{baseUrl}}`, `{{accessToken}}`, and `{{refreshToken}}` variables and saves tokens automatically on Login / Refresh.

## Security & Request Hygiene

- Disables `X-Powered-By` and sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `X-XSS-Protection: 0`, `Permissions-Policy`, and HSTS (`Strict-Transport-Security`) when `NODE_ENV=production`.
- Enforces `1mb` JSON/URL-encoded request payload limits and per-IP rate limiting (`120` requests / `15` minutes by default, returning `429` with `Retry-After`).
- Returns consistent `404` JSON (`{ status: 'error', message: 'Route not found' }`) for unmatched routes via `middleware/notFound.js`.

## Testing & CI

Run the Jest + Supertest suites:

```bash
npm test
```

The test suites (`tests/health.test.js`, `tests/auth.test.js`, `tests/reports.test.js`) cover the health check, Swagger endpoints, 404 handler, security/rate-limit headers, auth validation/token guards, RBAC, category/report/status-log guards, and Multer upload validation. They run cleanly **without** requiring a live `.env`, PostgreSQL database, or Supabase connection.

GitHub Actions ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs `npm ci` and `npm test` automatically on every push and pull request to `main` across Node.js `20.x` and `22.x`.

## Deployment (Vercel + Supabase)

1. **Configure Supabase:**
   - Create a Supabase project and copy the PostgreSQL connection string (`POSTGRES_URL`). Use the **Transaction Pooler** or **Session Pooler** URI for serverless connections; SSL is enabled automatically when `NODE_ENV=production` or the URL contains `supabase`.
   - In **Storage**, create a public bucket matching `SUPABASE_BUCKET` (e.g., `ecotrack-uploads`).
   - Copy your `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from **Project Settings → API**.

2. **Deploy to Vercel:**
   - Import the repository in Vercel (or run `vercel` via the Vercel CLI).
   - [vercel.json](vercel.json) automatically builds `index.js` with `@vercel/node` and routes `/(.*)` to the exported Express app.
   - Add all 9 environment variables from `.env.example` (plus `NODE_ENV=production`) under **Vercel Project Settings → Environment Variables**.
   - Deploy and verify:
     - `GET https://<your-app>.vercel.app/` returns `{ "status": "ok", ... }`
     - `GET https://<your-app>.vercel.app/api-docs` loads the interactive Swagger UI using CDN assets.
