# B2B E-commerce Platform - Design Specification

**Client:** Nael Mattar
**Platform Type:** Web-Based B2B E-commerce
**Date:** 2026-03-26
**Version:** v1.0

---

## 1. Overview

A web-based B2B e-commerce platform where Vendors sell products/services to Buyers, managed by an Admin. The platform supports Arabic and English (with RTL), quote-based pricing, bulk ordering, product variants, business verification, and commission-based revenue.

### Three Roles:
- **Buyer** — Procures products for their company
- **Vendor** — Manages product catalog, responds to quotes, processes orders
- **Admin** — Oversees platform, verifies businesses, manages commissions

---

## 2. Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React.js 18 (Vite) |
| Backend | Node.js + Express.js |
| Database | PostgreSQL (Sequelize ORM) |
| Authentication | Custom JWT (bcrypt + refresh tokens) |
| File Storage | AWS S3 |
| Styling | Tailwind CSS (RTL support) |
| i18n | react-i18next |
| Forms | React Hook Form + Yup |
| Charts | Recharts |
| Tables | React Table |
| HTTP Client | Axios |
| Monorepo | npm workspaces |
| Payment | Deferred to Phase 5 |
| Deployment | Local development first, cloud later |

---

## 3. Architecture

### Monorepo Monolith Structure:

```
b2b-ecommerce/
├── client/                    → React.js Frontend (Vite)
│   ├── public/
│   │   └── locales/
│   │       ├── en/
│   │       └── ar/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── admin/
│   │   │   ├── vendor/
│   │   │   └── buyer/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── i18n/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   ├── vendorController.js
│   │   └── buyerController.js
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── utils/
│   ├── migrations/
│   ├── seeders/
│   └── app.js
│
├── shared/
│   ├── constants.js
│   └── validators.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 4. Database Schema (PostgreSQL)

### users
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| first_name | VARCHAR | |
| last_name | VARCHAR | |
| email | VARCHAR | Unique |
| password | VARCHAR | Hashed (bcrypt) |
| role | ENUM | 'buyer', 'vendor', 'admin' |
| status | ENUM | 'pending', 'approved', 'rejected', 'suspended' |
| language | VARCHAR | 'en' or 'ar', default 'en' |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### business_profiles
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| user_id | UUID | FK → users |
| company_name | VARCHAR | |
| company_name_ar | VARCHAR | Arabic name |
| industry | VARCHAR | |
| business_address | TEXT | |
| contact_phone | VARCHAR | |
| business_license_url | VARCHAR | S3 link |
| certificates_urls | JSON | Array of S3 links |
| verification_status | ENUM | 'pending', 'verified', 'rejected' |
| rejection_reason | TEXT | Nullable |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### delivery_addresses
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| user_id | UUID | FK → users |
| label | VARCHAR | e.g. "Warehouse", "Office" |
| address | TEXT | |
| city | VARCHAR | |
| country | VARCHAR | |
| is_default | BOOLEAN | |

### categories
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| name | VARCHAR | English |
| name_ar | VARCHAR | Arabic |
| parent_id | UUID | FK → categories (nesting) |
| image_url | VARCHAR | |

### products
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| vendor_id | UUID | FK → users |
| category_id | UUID | FK → categories |
| name | VARCHAR | English |
| name_ar | VARCHAR | Arabic |
| description | TEXT | |
| description_ar | TEXT | |
| base_price | DECIMAL | Starting price |
| min_order_qty | INTEGER | Minimum order |
| status | ENUM | 'draft', 'active', 'inactive' |
| specifications | JSON | Technical details |
| images | JSON | Array of S3 URLs |
| created_at | TIMESTAMP | |

### product_variants
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| product_id | UUID | FK → products |
| sku | VARCHAR | Unique |
| attributes | JSON | {size, color, material, etc.} |
| price | DECIMAL | Variant-specific price |
| stock | INTEGER | |
| min_order_qty | INTEGER | Variant-level minimum |
| images | JSON | Variant-specific images |

### bulk_pricing_tiers
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| product_id | UUID | FK → products (nullable) |
| variant_id | UUID | FK → product_variants (nullable) |
| min_qty | INTEGER | Minimum quantity for tier |
| max_qty | INTEGER | Nullable (unlimited) |
| price | DECIMAL | Price at this tier |

### quotes
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| buyer_id | UUID | FK → users |
| vendor_id | UUID | FK → users |
| status | ENUM | 'requested', 'responded', 'accepted', 'rejected', 'expired' |
| notes | TEXT | Buyer's requirements |
| total_amount | DECIMAL | Vendor's quoted total |
| valid_until | DATE | Quote expiry |
| created_at | TIMESTAMP | |

### quote_items
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| quote_id | UUID | FK → quotes |
| product_id | UUID | FK → products |
| variant_id | UUID | FK → product_variants (nullable) |
| quantity | INTEGER | |
| unit_price | DECIMAL | Quoted price |

### orders
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| po_number | VARCHAR | Auto-generated PO number |
| buyer_id | UUID | FK → users |
| vendor_id | UUID | FK → users |
| quote_id | UUID | FK → quotes (nullable) |
| status | ENUM | 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled' |
| delivery_address_id | UUID | FK → delivery_addresses |
| subtotal | DECIMAL | |
| tax_amount | DECIMAL | |
| total_amount | DECIMAL | |
| payment_terms | VARCHAR | e.g. "Net 30" |
| notes | TEXT | |
| created_at | TIMESTAMP | |

### order_items
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| order_id | UUID | FK → orders |
| product_id | UUID | FK → products |
| variant_id | UUID | FK → product_variants (nullable) |
| quantity | INTEGER | |
| unit_price | DECIMAL | |
| total_price | DECIMAL | |

### invoices
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| invoice_number | VARCHAR | Auto-generated |
| order_id | UUID | FK → orders |
| vendor_id | UUID | FK → users |
| buyer_id | UUID | FK → users |
| status | ENUM | 'draft', 'sent', 'paid', 'overdue' |
| due_date | DATE | |
| subtotal | DECIMAL | |
| tax_amount | DECIMAL | |
| total_amount | DECIMAL | |
| created_at | TIMESTAMP | |

### commissions
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| order_id | UUID | FK → orders |
| vendor_id | UUID | FK → users |
| commission_rate | DECIMAL | Percentage |
| commission_amount | DECIMAL | Calculated |
| status | ENUM | 'pending', 'collected' |

### messages
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| sender_id | UUID | FK → users |
| receiver_id | UUID | FK → users |
| order_id | UUID | FK → orders (nullable) |
| content | TEXT | |
| is_read | BOOLEAN | |
| created_at | TIMESTAMP | |

### notifications
| Column | Type | Notes |
|--------|------|-------|
| id | UUID | Primary key |
| user_id | UUID | FK → users |
| type | VARCHAR | e.g. 'order_update', 'quote_received' |
| title | VARCHAR | |
| message | TEXT | |
| is_read | BOOLEAN | |
| created_at | TIMESTAMP | |

### Key Relationships:
- User → Business Profile (1:1)
- User → Delivery Addresses (1:Many)
- Vendor → Products (1:Many)
- Product → Variants (1:Many)
- Product/Variant → Bulk Pricing Tiers (1:Many)
- Buyer ↔ Vendor through Quotes & Orders
- Order → Invoice (1:1)
- Order → Commission (1:1)

---

## 5. API Routes

### Auth Routes (`/api/auth`)
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/register` | Business registration (buyer/vendor) |
| POST | `/login` | Login → JWT token |
| POST | `/logout` | Invalidate token |
| GET | `/me` | Get current user profile |
| POST | `/forgot-password` | Send reset email |
| POST | `/reset-password` | Reset with token |
| POST | `/refresh-token` | Refresh access token |

### Admin Routes (`/api/admin`) — admin role only
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/dashboard` | Platform stats & metrics |
| GET | `/verifications` | Pending business verifications |
| PUT | `/verifications/:id` | Approve/reject a business |
| GET | `/users` | All users with filters |
| PUT | `/users/:id/status` | Suspend/activate user |
| GET | `/orders` | All platform orders |
| GET | `/transactions` | Transactions overview |
| GET | `/disputes` | Disputes list |
| PUT | `/disputes/:id` | Resolve dispute |
| GET | `/commissions` | Commission overview |
| PUT | `/commissions/config` | Set commission rates |
| GET | `/analytics` | Business reports |
| GET | `/categories` | List categories |
| POST | `/categories` | Create category |
| PUT | `/categories/:id` | Update category |
| DELETE | `/categories/:id` | Delete category |

### Vendor Routes (`/api/vendor`) — vendor role only
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/profile` | Vendor business profile |
| PUT | `/profile` | Update business profile |
| GET | `/products` | Vendor's products |
| POST | `/products` | Add product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |
| POST | `/products/:id/variants` | Add variant |
| PUT | `/variants/:id` | Update variant |
| DELETE | `/variants/:id` | Delete variant |
| POST | `/products/:id/bulk-pricing` | Set bulk pricing |
| GET | `/quotes` | Received quotes |
| PUT | `/quotes/:id` | Respond to quote |
| GET | `/orders` | Vendor's orders |
| PUT | `/orders/:id/status` | Update order status |
| POST | `/orders/:id/invoice` | Generate invoice |
| GET | `/invoices` | Vendor's invoices |
| GET | `/analytics` | Sales stats |
| GET | `/inventory` | Stock overview |

### Buyer Routes (`/api/buyer`) — buyer role only
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/profile` | Buyer business profile |
| PUT | `/profile` | Update profile |
| GET | `/addresses` | Delivery addresses |
| POST | `/addresses` | Add address |
| PUT | `/addresses/:id` | Update address |
| DELETE | `/addresses/:id` | Delete address |
| POST | `/quotes` | Request a quote |
| GET | `/quotes` | Buyer's quotes |
| GET | `/quotes/compare` | Compare vendor quotes |
| GET | `/cart` | View cart |
| POST | `/cart` | Add to cart |
| PUT | `/cart/:id` | Update cart item |
| DELETE | `/cart/:id` | Remove from cart |
| POST | `/orders` | Place order (PO) |
| GET | `/orders` | Buyer's orders |
| GET | `/orders/:id` | Order detail |
| GET | `/invoices` | Buyer's invoices |
| GET | `/history` | Purchase history |

### Public Routes (`/api/public`)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/products` | Browse with filters |
| GET | `/products/:id` | Product detail |
| GET | `/categories` | All categories |
| GET | `/vendors/:id` | Vendor public profile |

### Common Routes (`/api`) — authenticated
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/messages` | User's messages |
| POST | `/messages` | Send message |
| GET | `/notifications` | Notifications |
| PUT | `/notifications/:id/read` | Mark as read |
| POST | `/upload` | File upload to S3 |

---

## 6. Authentication & Authorization

### Registration Flow:
1. User fills registration form
2. Validate input (Yup)
3. Hash password (bcrypt, 12 rounds)
4. Create user (status: 'pending')
5. Create business_profile (verification_status: 'pending')
6. Upload documents to S3
7. Send email: "Registration received, pending verification"
8. Admin gets notification
9. Admin reviews → Approve/Reject
10. User notified of outcome

### Login Flow:
1. Validate email + password
2. Check user status === 'approved'
3. Compare password (bcrypt)
4. Generate JWT access token (7 day expiry)
5. Generate refresh token (30 day, stored in DB)
6. Return tokens + user data

### Security:
- bcrypt for passwords (12 salt rounds)
- Access token: 7 days, refresh token: 30 days
- Role-based middleware: `authorize('admin')`, `authorize('vendor')`, etc.
- Admin is pre-seeded — no public admin registration

---

## 7. Frontend Architecture

### Libraries:
| Library | Purpose |
|---------|---------|
| React 18 | UI framework |
| Vite | Build tool |
| React Router v6 | Routing |
| Axios | HTTP client |
| react-i18next | i18n (EN/AR) |
| React Context API | Global state |
| React Hook Form | Forms |
| Yup | Validation |
| react-hot-toast | Toasts |
| Tailwind CSS | Styling + RTL |
| Recharts | Charts |
| React Table | Data tables |
| dayjs | Dates |
| react-dropzone | File uploads |

### RTL Strategy:
- Tailwind CSS `rtl:` prefix for directional styles
- HTML `dir="rtl"` toggle based on language
- Translation files in `/public/locales/en/` and `/public/locales/ar/`
- Language switcher in navbar
- No hardcoded strings

### Layouts:
- **AuthLayout** — Login/Register (minimal, centered)
- **AdminLayout** — Sidebar + topbar (admin panel)
- **VendorLayout** — Sidebar + topbar (vendor portal)
- **BuyerLayout** — Navbar + content (marketplace)

### Route Structure:
- `/` — Landing / redirect based on role
- `/login`, `/register`, `/register/verify`
- `/admin/*` — Admin panel routes
- `/vendor/*` — Vendor portal routes
- `/buyer/*` — Buyer portal routes
- `/messages` — Common messaging

---

## 8. Development Phases

### Phase 1: Foundation + Auth + Admin
- Project setup (monorepo, Vite, Express, PostgreSQL, Sequelize)
- i18n + RTL setup
- Database migrations (users, business_profiles, categories, notifications)
- Auth system (register, login, JWT, refresh, role middleware)
- Admin dashboard, business verification, user management
- Category management (CRUD, EN/AR)
- Email notifications (Nodemailer)
- File upload to S3

### Phase 2: Vendor Portal
- Vendor dashboard
- Business profile management
- Product CRUD with images, specifications
- Product variants with individual pricing/stock
- Bulk pricing tiers
- Inventory & stock management
- Vendor analytics

### Phase 3: Buyer Portal + Marketplace
- Public product browsing with filters, search, pagination
- Product detail with variants, bulk pricing
- Buyer dashboard, profile, delivery addresses
- Quote request & comparison system
- Shopping cart with bulk quantities
- Order placement with PO generation
- Order tracking

### Phase 4: Transactions & Communication
- Invoice generation & management
- Commission system for admin
- Buyer-vendor messaging
- In-app notifications
- Dispute system

### Phase 5: Polish & Payment (Future)
- Payment gateway integration (Stripe/Tamara)
- Advanced analytics
- Performance optimization
- Security audit
- Deployment setup
