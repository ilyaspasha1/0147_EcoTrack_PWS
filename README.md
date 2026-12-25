# EcoTrack REST API (`0147_EcoTrack_PWS`)

## Overview

EcoTrack REST API is a modular Node.js and Express.js backend designed for environmental tracking and reporting workflows. It uses PostgreSQL with Sequelize ORM for relational data persistence, Supabase Storage for file uploads, and is structured for serverless deployment on Vercel.

## Architecture

The project follows a layered, modular folder layout to keep HTTP routing, business logic, data access, validation, and documentation separated:

```text
0147_EcoTrack_PWS/
├── config/        # Database, Supabase, and environment configuration
├── models/        # Sequelize models and associations
├── controllers/   # HTTP request handlers and response formatting
├── routes/        # Express route definitions
├── middleware/    # Auth, validation, error handling, and upload middleware
├── services/      # Business logic and external service integrations
├── docs/          # API documentation and specifications
├── tests/         # Unit and integration tests (Jest & Supertest)
├── .env.example   # Environment variable template
├── .gitignore     # Git ignore rules
├── index.js       # Express app entry point (Vercel serverless-compatible)
└── package.json   # Project metadata, scripts, and dependencies
```

### Entry Point & Vercel Compatibility

`index.js` exports the configured Express instance (`module.exports = app`) so Vercel can invoke it directly as a serverless handler (and Supertest can import it cleanly in tests). The HTTP server only binds to `PORT` when the file is executed directly (`require.main === module`).

## Tech Stack

- **Runtime & Framework:** Node.js (CommonJS), Express.js (`^5`)
- **Database & ORM:** PostgreSQL (`pg`, `pg-hstore`), Sequelize ORM
- **Storage:** Supabase Storage (`@supabase/supabase-js`)
- **Authentication & Security:** JWT (`jsonwebtoken`), password hashing (`bcrypt`), CORS (`cors`)
- **Validation & File Uploads:** `express-validator`, `multer`
- **Configuration:** `dotenv`
- **Testing & Dev Tooling:** Jest, Supertest, Nodemon
- **Deployment:** Vercel (serverless functions)

## Environment Variables

Copy `.env.example` to `.env` and populate each value:

| Variable | Description |
| --- | --- |
| `PORT` | Local server port (defaults to `3000`) |
| `POSTGRES_URL` | PostgreSQL connection URI |
| `JWT_SECRET` | Secret key for signing access tokens |
| `JWT_REFRESH_SECRET` | Secret key for signing refresh tokens |
| `JWT_EXPIRES` | Access token lifetime (e.g., `15m`) |
| `JWT_REFRESH_EXPIRES` | Refresh token lifetime (e.g., `7d`) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only; never commit) |
| `SUPABASE_BUCKET` | Target Supabase Storage bucket name |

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

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   On Windows PowerShell:
   ```powershell
   Copy-Item .env.example .env
   ```
   Update `.env` with your PostgreSQL, JWT, and Supabase credentials.

4. **Run the server:**
   - Development (with auto-reload):
     ```bash
     npm run dev
     ```
   - Production / standard start:
     ```bash
     npm start
     ```

5. **Run tests:**
   ```bash
   npm test
   ```

## Health Check

Verify the server is running with:

```http
GET /
```

Expected `200 OK` JSON response:

```json
{
  "status": "ok",
  "service": "EcoTrack REST API",
  "message": "EcoTrack API is running",
  "timestamp": "2026-12-26T00:00:00.000Z"
}
```
