# B2B E-commerce Platform

A multi-role B2B e-commerce platform supporting admin, vendor, and buyer workflows. Features include product catalog management, quote requests and negotiation, order processing, invoicing, payment integration, real-time messaging, and commission-based analytics.

## Tech Stack

- **Frontend:** React 18 + Vite, TailwindCSS, i18next (English/Arabic)
- **Backend:** Node.js + Express, Sequelize ORM, PostgreSQL
- **Payments:** Stripe, Tamara (buy-now-pay-later)
- **Infrastructure:** Docker, Nginx, Docker Compose
- **Testing:** Jest, Supertest

## Prerequisites

- Node.js 20+
- PostgreSQL 15+
- npm 9+

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd shop-biz
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your database credentials, JWT secrets, and payment provider keys.

### 3. Create the database

```bash
createdb b2b_ecommerce
```

### 4. Install dependencies

```bash
npm install
```

This installs dependencies for all workspaces (client, server, shared).

### 5. Run database migrations

```bash
cd server && npm run db:migrate
```

### 6. Seed the admin user

```bash
cd server && npm run db:seed
```

### 7. Start development servers

```bash
npm run dev
```

This starts both the client (Vite dev server) and the backend (Express) concurrently.

- Client: http://localhost:5173
- Server: http://localhost:5001

## Docker

Run the full stack with Docker Compose:

```bash
docker-compose up --build
```

Services:
- **client** -- React app served via Nginx on port 80
- **server** -- Express API on port 5001
- **postgres** -- PostgreSQL 16 on port 5432

## Architecture

```
shop-biz/
  client/          # React + Vite frontend
  server/          # Express API backend
  shared/          # Shared validators and utilities
  docker-compose.yml
```

The project uses npm workspaces. The `shared/` package contains validation schemas and utility functions used by both client and server.

## API Overview

All API routes are prefixed with `/api`.

| Route Group       | Prefix             | Description                                      |
|-------------------|---------------------|--------------------------------------------------|
| Auth              | `/api/auth`         | Registration, login, token refresh, profile       |
| Admin             | `/api/admin`        | User management, platform settings, commissions   |
| Vendor            | `/api/vendor`       | Product catalog, order fulfillment, invoices       |
| Buyer             | `/api/buyer`        | Browsing, quotes, orders, delivery addresses       |
| Public            | `/api/public`       | Public product catalog and vendor listings          |
| Messages          | `/api/messages`     | Threaded messaging between buyers and vendors       |

## Testing

Run the server test suite:

```bash
cd server && npm test
```

Tests use a separate database (`<DB_NAME>_test`) that is recreated on each run.

## Environment Variables

Refer to `.env.example` for the full list of required environment variables, including:

- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` -- PostgreSQL connection
- `JWT_SECRET`, `JWT_REFRESH_SECRET` -- Authentication secrets
- `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` -- Token lifetimes
- `ALLOWED_ORIGINS` -- CORS allowed origins
- `COMMISSION_RATE` -- Platform commission percentage
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` -- Stripe integration
- `TAMARA_API_URL`, `TAMARA_API_TOKEN` -- Tamara integration

## License

MIT
