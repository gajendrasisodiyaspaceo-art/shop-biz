# Phase 1: Foundation + Auth + Admin — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set up the monorepo project with React frontend, Node/Express backend, PostgreSQL database, i18n/RTL support, authentication system, and complete admin panel.

**Architecture:** Monorepo monolith with npm workspaces. React 18 (Vite) frontend with Tailwind CSS and react-i18next. Node.js/Express backend with Sequelize ORM on PostgreSQL. Custom JWT auth with refresh tokens and role-based access control.

**Tech Stack:** React 18, Vite, Tailwind CSS, react-i18next, Node.js, Express.js, Sequelize, PostgreSQL, JWT, bcrypt, AWS S3, Nodemailer, Yup, Axios

---

## File Structure

### Root
- `package.json` — npm workspaces root
- `.gitignore` — Node, env, build artifacts
- `.env.example` — environment variable template

### `shared/`
- `shared/constants.js` — roles, statuses, enums
- `shared/validators.js` — Yup schemas for auth, profile, category

### `server/`
- `server/package.json` — backend dependencies
- `server/app.js` — Express app entry, middleware, routes
- `server/config/database.js` — Sequelize PostgreSQL connection
- `server/config/s3.js` — AWS S3 client setup
- `server/models/index.js` — Sequelize model loader + associations
- `server/models/User.js` — User model
- `server/models/BusinessProfile.js` — Business profile model
- `server/models/Category.js` — Category model (nested)
- `server/models/Notification.js` — Notification model
- `server/middleware/auth.js` — JWT verify middleware
- `server/middleware/authorize.js` — Role-based access middleware
- `server/middleware/validate.js` — Yup validation middleware
- `server/middleware/upload.js` — Multer + S3 upload middleware
- `server/routes/authRoutes.js` — Auth endpoints
- `server/routes/adminRoutes.js` — Admin endpoints
- `server/controllers/authController.js` — Auth logic
- `server/controllers/adminController.js` — Admin logic
- `server/utils/jwt.js` — Token generation/verification helpers
- `server/utils/email.js` — Nodemailer email helper
- `server/seeders/adminSeed.js` — Seed admin user
- `server/migrations/` — Sequelize migration files

### `client/`
- `client/package.json` — frontend dependencies
- `client/vite.config.js` — Vite config with proxy
- `client/tailwind.config.js` — Tailwind + RTL config
- `client/postcss.config.js` — PostCSS config
- `client/index.html` — HTML entry
- `client/src/main.jsx` — React entry
- `client/src/App.jsx` — Router + context providers
- `client/src/i18n/index.js` — i18next setup
- `client/src/styles/index.css` — Tailwind imports + globals
- `client/src/context/AuthContext.jsx` — Auth state + provider
- `client/src/context/LanguageContext.jsx` — Language + RTL provider
- `client/src/services/api.js` — Axios instance with interceptors
- `client/src/services/authService.js` — Auth API calls
- `client/src/services/adminService.js` — Admin API calls
- `client/src/components/ProtectedRoute.jsx` — Route guard
- `client/src/components/LanguageSwitcher.jsx` — EN/AR toggle
- `client/src/components/Sidebar.jsx` — Admin sidebar nav
- `client/src/components/TopBar.jsx` — Top navigation bar
- `client/src/layouts/AuthLayout.jsx` — Login/register layout
- `client/src/layouts/AdminLayout.jsx` — Admin panel layout
- `client/src/pages/auth/LoginPage.jsx` — Login form
- `client/src/pages/auth/RegisterPage.jsx` — Registration form
- `client/src/pages/auth/VerificationPending.jsx` — Waiting screen
- `client/src/pages/admin/DashboardPage.jsx` — Admin dashboard
- `client/src/pages/admin/VerificationsPage.jsx` — Business approvals
- `client/src/pages/admin/UsersPage.jsx` — User management
- `client/src/pages/admin/CategoriesPage.jsx` — Category CRUD
- `client/public/locales/en/common.json` — English translations
- `client/public/locales/ar/common.json` — Arabic translations

---

## Task 1: Project Setup — Monorepo + Dependencies

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `server/package.json`
- Create: `client/package.json`

- [ ] **Step 1: Initialize root package.json with workspaces**

```json
{
  "name": "b2b-ecommerce",
  "version": "1.0.0",
  "private": true,
  "workspaces": ["client", "server", "shared"],
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "npm run dev --workspace=server",
    "dev:client": "npm run dev --workspace=client"
  },
  "devDependencies": {
    "concurrently": "^9.1.2"
  }
}
```

- [ ] **Step 2: Create .gitignore**

```
node_modules/
dist/
.env
*.log
.DS_Store
```

- [ ] **Step 3: Create .env.example**

```
# Server
PORT=5000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=b2b_ecommerce
DB_USER=postgres
DB_PASSWORD=postgres

# JWT
JWT_SECRET=your-jwt-secret-here
JWT_REFRESH_SECRET=your-refresh-secret-here
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# AWS S3
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=b2b-ecommerce-uploads

# Email (Nodemailer)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=noreply@b2b-ecommerce.com

# Client
VITE_API_URL=http://localhost:5000/api
```

- [ ] **Step 4: Create server/package.json**

```json
{
  "name": "server",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "nodemon app.js",
    "start": "node app.js",
    "db:migrate": "npx sequelize-cli db:migrate",
    "db:seed": "node seeders/adminSeed.js"
  },
  "dependencies": {
    "express": "^4.21.2",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "sequelize": "^6.37.5",
    "pg": "^8.13.1",
    "pg-hstore": "^2.3.4",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "yup": "^1.6.1",
    "multer": "^1.4.5-lts.1",
    "@aws-sdk/client-s3": "^3.750.0",
    "multer-s3": "^3.0.1",
    "nodemailer": "^6.9.16",
    "uuid": "^11.1.0",
    "helmet": "^8.0.0",
    "morgan": "^1.10.0"
  },
  "devDependencies": {
    "nodemon": "^3.1.9",
    "sequelize-cli": "^6.6.2"
  }
}
```

- [ ] **Step 5: Create client/package.json**

```json
{
  "name": "client",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.28.2",
    "axios": "^1.7.9",
    "react-i18next": "^15.4.1",
    "i18next": "^24.2.2",
    "i18next-http-backend": "^3.0.2",
    "i18next-browser-languagedetector": "^8.0.4",
    "react-hook-form": "^7.54.2",
    "@hookform/resolvers": "^3.10.0",
    "yup": "^1.6.1",
    "react-hot-toast": "^2.5.2",
    "recharts": "^2.15.1",
    "@tanstack/react-table": "^8.21.2",
    "dayjs": "^1.11.13",
    "react-dropzone": "^14.3.8",
    "react-icons": "^5.4.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^6.1.0",
    "tailwindcss": "^3.4.17",
    "postcss": "^8.5.1",
    "autoprefixer": "^10.4.20"
  }
}
```

- [ ] **Step 6: Create shared/package.json**

```json
{
  "name": "shared",
  "version": "1.0.0",
  "private": true
}
```

- [ ] **Step 7: Install dependencies**

Run: `cd /Users/sotsys380/Documents/Projects/B2B\ E-Commerce && npm install`
Expected: All workspaces install successfully

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: initialize monorepo with client, server, shared workspaces"
```

---

## Task 2: Shared Constants + Validators

**Files:**
- Create: `shared/constants.js`
- Create: `shared/validators.js`

- [ ] **Step 1: Create shared/constants.js**

```javascript
const ROLES = {
  BUYER: 'buyer',
  VENDOR: 'vendor',
  ADMIN: 'admin',
};

const USER_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
};

const VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

const PRODUCT_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

const QUOTE_STATUS = {
  REQUESTED: 'requested',
  RESPONDED: 'responded',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
};

const INVOICE_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
  OVERDUE: 'overdue',
};

const COMMISSION_STATUS = {
  PENDING: 'pending',
  COLLECTED: 'collected',
};

module.exports = {
  ROLES,
  USER_STATUS,
  VERIFICATION_STATUS,
  PRODUCT_STATUS,
  ORDER_STATUS,
  QUOTE_STATUS,
  INVOICE_STATUS,
  COMMISSION_STATUS,
};
```

- [ ] **Step 2: Create shared/validators.js**

```javascript
const yup = require('yup');
const { ROLES } = require('./constants');

const registerSchema = yup.object({
  firstName: yup.string().required('First name is required').trim(),
  lastName: yup.string().required('Last name is required').trim(),
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required').min(8, 'Password must be at least 8 characters'),
  role: yup.string().oneOf([ROLES.BUYER, ROLES.VENDOR], 'Role must be buyer or vendor').required('Role is required'),
  companyName: yup.string().required('Company name is required').trim(),
  companyNameAr: yup.string().trim(),
  industry: yup.string().required('Industry is required').trim(),
  businessAddress: yup.string().required('Business address is required').trim(),
  contactPhone: yup.string().required('Contact phone is required').trim(),
});

const loginSchema = yup.object({
  email: yup.string().email('Invalid email').required('Email is required').lowercase().trim(),
  password: yup.string().required('Password is required'),
});

const categorySchema = yup.object({
  name: yup.string().required('Category name is required').trim(),
  nameAr: yup.string().required('Arabic name is required').trim(),
  parentId: yup.string().uuid().nullable(),
});

const updateUserStatusSchema = yup.object({
  status: yup.string().oneOf(['approved', 'rejected', 'suspended']).required('Status is required'),
  rejectionReason: yup.string().when('status', {
    is: 'rejected',
    then: (schema) => schema.required('Rejection reason is required'),
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  categorySchema,
  updateUserStatusSchema,
};
```

- [ ] **Step 3: Commit**

```bash
git add shared/
git commit -m "feat: add shared constants and Yup validation schemas"
```

---

## Task 3: Backend Setup — Express + PostgreSQL + Sequelize

**Files:**
- Create: `server/config/database.js`
- Create: `server/app.js`
- Create: `server/models/index.js`

- [ ] **Step 1: Create server/config/database.js**

```javascript
require('dotenv').config({ path: '../.env.example' });

module.exports = {
  development: {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'b2b_ecommerce',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false,
  },
};
```

- [ ] **Step 2: Create server/models/index.js**

```javascript
const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
  }
);

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Models will be added here as they are created
// db.User = require('./User')(sequelize, Sequelize);

module.exports = db;
```

- [ ] **Step 3: Create server/app.js**

```javascript
require('dotenv').config({ path: '../.env.example' });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const db = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes will be added here
// app.use('/api/auth', require('./routes/authRoutes'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

// Start server
db.sequelize.authenticate()
  .then(() => {
    console.log('Database connected successfully');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
  });

module.exports = app;
```

- [ ] **Step 4: Create PostgreSQL database**

Run: `createdb b2b_ecommerce`
Expected: Database created (no output means success)

- [ ] **Step 5: Test server starts**

Run: `cd server && npm run dev`
Expected: "Database connected successfully" and "Server running on port 5000"

- [ ] **Step 6: Commit**

```bash
git add server/
git commit -m "feat: setup Express server with PostgreSQL connection"
```

---

## Task 4: Database Models — User, BusinessProfile, Category, Notification

**Files:**
- Create: `server/models/User.js`
- Create: `server/models/BusinessProfile.js`
- Create: `server/models/Category.js`
- Create: `server/models/Notification.js`
- Modify: `server/models/index.js`

- [ ] **Step 1: Create server/models/User.js**

```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    firstName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'first_name',
    },
    lastName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'last_name',
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('buyer', 'vendor', 'admin'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'suspended'),
      defaultValue: 'pending',
    },
    language: {
      type: DataTypes.STRING(5),
      defaultValue: 'en',
    },
    refreshToken: {
      type: DataTypes.TEXT,
      field: 'refresh_token',
    },
  }, {
    tableName: 'users',
    underscored: true,
    timestamps: true,
  });

  return User;
};
```

- [ ] **Step 2: Create server/models/BusinessProfile.js**

```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BusinessProfile = sequelize.define('BusinessProfile', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    companyName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'company_name',
    },
    companyNameAr: {
      type: DataTypes.STRING,
      field: 'company_name_ar',
    },
    industry: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    businessAddress: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'business_address',
    },
    contactPhone: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'contact_phone',
    },
    businessLicenseUrl: {
      type: DataTypes.STRING,
      field: 'business_license_url',
    },
    certificatesUrls: {
      type: DataTypes.JSON,
      defaultValue: [],
      field: 'certificates_urls',
    },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'verified', 'rejected'),
      defaultValue: 'pending',
      field: 'verification_status',
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      field: 'rejection_reason',
    },
  }, {
    tableName: 'business_profiles',
    underscored: true,
    timestamps: true,
  });

  return BusinessProfile;
};
```

- [ ] **Step 3: Create server/models/Category.js**

```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define('Category', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nameAr: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'name_ar',
    },
    parentId: {
      type: DataTypes.UUID,
      field: 'parent_id',
    },
    imageUrl: {
      type: DataTypes.STRING,
      field: 'image_url',
    },
  }, {
    tableName: 'categories',
    underscored: true,
    timestamps: true,
  });

  return Category;
};
```

- [ ] **Step 4: Create server/models/Notification.js**

```javascript
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Notification = sequelize.define('Notification', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_read',
    },
  }, {
    tableName: 'notifications',
    underscored: true,
    timestamps: true,
  });

  return Notification;
};
```

- [ ] **Step 5: Update server/models/index.js with all models and associations**

```javascript
const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
  }
);

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Load models
db.User = require('./User')(sequelize);
db.BusinessProfile = require('./BusinessProfile')(sequelize);
db.Category = require('./Category')(sequelize);
db.Notification = require('./Notification')(sequelize);

// Associations
db.User.hasOne(db.BusinessProfile, { foreignKey: 'userId', as: 'businessProfile' });
db.BusinessProfile.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

db.User.hasMany(db.Notification, { foreignKey: 'userId', as: 'notifications' });
db.Notification.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

db.Category.hasMany(db.Category, { foreignKey: 'parentId', as: 'children' });
db.Category.belongsTo(db.Category, { foreignKey: 'parentId', as: 'parent' });

module.exports = db;
```

- [ ] **Step 6: Sync database and test**

Add to `server/app.js` before `app.listen` — change `db.sequelize.authenticate()` block to:

```javascript
db.sequelize.sync({ alter: true })
  .then(() => {
    console.log('Database synced successfully');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database sync failed:', err.message);
  });
```

Run: `cd server && npm run dev`
Expected: "Database synced successfully" — tables created in PostgreSQL

- [ ] **Step 7: Commit**

```bash
git add server/models/
git commit -m "feat: add User, BusinessProfile, Category, Notification models with associations"
```

---

## Task 5: JWT Utilities + Auth Middleware

**Files:**
- Create: `server/utils/jwt.js`
- Create: `server/middleware/auth.js`
- Create: `server/middleware/authorize.js`
- Create: `server/middleware/validate.js`

- [ ] **Step 1: Create server/utils/jwt.js**

```javascript
const jwt = require('jsonwebtoken');

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
```

- [ ] **Step 2: Create server/middleware/auth.js**

```javascript
const { verifyAccessToken } = require('../utils/jwt');
const db = require('../models');

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Access token required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const user = await db.User.findByPk(decoded.id, {
      attributes: { exclude: ['password', 'refreshToken'] },
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    if (user.status !== 'approved') {
      return res.status(403).json({ success: false, message: 'Account not approved' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

module.exports = auth;
```

- [ ] **Step 3: Create server/middleware/authorize.js**

```javascript
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not authorized for this action' });
    }
    next();
  };
};

module.exports = authorize;
```

- [ ] **Step 4: Create server/middleware/validate.js**

```javascript
const validate = (schema) => {
  return async (req, res, next) => {
    try {
      const validated = await schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
      });
      req.body = validated;
      next();
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.inner.map((e) => ({
          field: e.path,
          message: e.message,
        })),
      });
    }
  };
};

module.exports = validate;
```

- [ ] **Step 5: Commit**

```bash
git add server/utils/ server/middleware/
git commit -m "feat: add JWT utils, auth, authorize, and validate middleware"
```

---

## Task 6: Email Utility + S3 Upload Middleware

**Files:**
- Create: `server/utils/email.js`
- Create: `server/config/s3.js`
- Create: `server/middleware/upload.js`

- [ ] **Step 1: Create server/utils/email.js**

```javascript
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    return true;
  } catch (error) {
    console.error('Email send failed:', error.message);
    return false;
  }
};

const sendVerificationPendingEmail = async (email, companyName) => {
  return sendEmail({
    to: email,
    subject: 'Registration Received - Pending Verification',
    html: `
      <h2>Welcome to B2B E-commerce Platform</h2>
      <p>Dear ${companyName},</p>
      <p>Your business registration has been received and is currently under review.</p>
      <p>You will be notified once your account has been verified by our admin team.</p>
      <p>Thank you for your patience.</p>
    `,
  });
};

const sendAccountApprovedEmail = async (email, companyName) => {
  return sendEmail({
    to: email,
    subject: 'Account Approved - Welcome!',
    html: `
      <h2>Account Approved</h2>
      <p>Dear ${companyName},</p>
      <p>Your business account has been verified and approved. You can now log in to the platform.</p>
      <p>Welcome aboard!</p>
    `,
  });
};

const sendAccountRejectedEmail = async (email, companyName, reason) => {
  return sendEmail({
    to: email,
    subject: 'Account Verification - Action Required',
    html: `
      <h2>Verification Update</h2>
      <p>Dear ${companyName},</p>
      <p>Unfortunately, your business account verification was not successful.</p>
      <p><strong>Reason:</strong> ${reason}</p>
      <p>Please review and resubmit your documents.</p>
    `,
  });
};

module.exports = {
  sendEmail,
  sendVerificationPendingEmail,
  sendAccountApprovedEmail,
  sendAccountRejectedEmail,
};
```

- [ ] **Step 2: Create server/config/s3.js**

```javascript
const { S3Client } = require('@aws-sdk/client-s3');

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

module.exports = { s3Client };
```

- [ ] **Step 3: Create server/middleware/upload.js**

```javascript
const multer = require('multer');
const multerS3 = require('multer-s3');
const { s3Client } = require('../config/s3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const upload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket: process.env.AWS_S3_BUCKET,
    metadata: (req, file, cb) => {
      cb(null, { fieldName: file.fieldname });
    },
    key: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const key = `uploads/${req.user?.id || 'anonymous'}/${uuidv4()}${ext}`;
      cb(null, key);
    },
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'), false);
    }
  },
});

module.exports = upload;
```

- [ ] **Step 4: Commit**

```bash
git add server/utils/email.js server/config/s3.js server/middleware/upload.js
git commit -m "feat: add email utility, S3 config, and file upload middleware"
```

---

## Task 7: Auth Controller + Routes

**Files:**
- Create: `server/controllers/authController.js`
- Create: `server/routes/authRoutes.js`
- Modify: `server/app.js`

- [ ] **Step 1: Create server/controllers/authController.js**

```javascript
const bcrypt = require('bcryptjs');
const db = require('../models');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { sendVerificationPendingEmail } = require('../utils/email');

const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role, companyName, companyNameAr, industry, businessAddress, contactPhone } = req.body;

    const existingUser = await db.User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await db.User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role,
      status: 'pending',
    });

    await db.BusinessProfile.create({
      userId: user.id,
      companyName,
      companyNameAr: companyNameAr || null,
      industry,
      businessAddress,
      contactPhone,
      verificationStatus: 'pending',
    });

    // Notify all admins
    const admins = await db.User.findAll({ where: { role: 'admin' } });
    for (const admin of admins) {
      await db.Notification.create({
        userId: admin.id,
        type: 'verification_pending',
        title: 'New Business Verification',
        message: `${companyName} (${role}) has registered and is pending verification.`,
      });
    }

    await sendVerificationPendingEmail(email, companyName);

    res.status(201).json({
      success: true,
      message: 'Registration successful. Pending admin verification.',
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await db.User.findOne({
      where: { email },
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.status === 'pending') {
      return res.status(403).json({ success: false, message: 'Account pending verification' });
    }

    if (user.status === 'rejected') {
      return res.status(403).json({ success: false, message: 'Account has been rejected' });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({ success: false, message: 'Account has been suspended' });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await user.update({ refreshToken });

    res.json({
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          status: user.status,
          language: user.language,
          businessProfile: user.businessProfile,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await db.User.findByPk(req.user.id, {
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      return res.status(400).json({ success: false, message: 'Refresh token required' });
    }

    const decoded = verifyRefreshToken(token);
    const user = await db.User.findByPk(decoded.id);

    if (!user || user.refreshToken !== token) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user);

    res.json({ success: true, data: { accessToken } });
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
};

const logout = async (req, res, next) => {
  try {
    await db.User.update({ refreshToken: null }, { where: { id: req.user.id } });
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, refreshToken, logout };
```

- [ ] **Step 2: Create server/routes/authRoutes.js**

```javascript
const express = require('express');
const router = express.Router();
const { register, login, getMe, refreshToken, logout } = require('../controllers/authController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../../shared/validators');

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', auth, getMe);
router.post('/refresh-token', refreshToken);
router.post('/logout', auth, logout);

module.exports = router;
```

- [ ] **Step 3: Update server/app.js — add auth routes**

Add after the health check route:

```javascript
// Routes
app.use('/api/auth', require('./routes/authRoutes'));
```

- [ ] **Step 4: Commit**

```bash
git add server/controllers/authController.js server/routes/authRoutes.js server/app.js
git commit -m "feat: add auth controller with register, login, logout, refresh token"
```

---

## Task 8: Admin Seed + Admin Controller + Routes

**Files:**
- Create: `server/seeders/adminSeed.js`
- Create: `server/controllers/adminController.js`
- Create: `server/routes/adminRoutes.js`
- Modify: `server/app.js`

- [ ] **Step 1: Create server/seeders/adminSeed.js**

```javascript
require('dotenv').config({ path: '../../.env.example' });
const bcrypt = require('bcryptjs');
const db = require('../models');

const seedAdmin = async () => {
  try {
    await db.sequelize.sync();

    const existingAdmin = await db.User.findOne({ where: { role: 'admin' } });
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('Admin@123', 12);

    await db.User.create({
      firstName: 'Platform',
      lastName: 'Admin',
      email: 'admin@b2b-ecommerce.com',
      password: hashedPassword,
      role: 'admin',
      status: 'approved',
      language: 'en',
    });

    console.log('Admin user created successfully');
    console.log('Email: admin@b2b-ecommerce.com');
    console.log('Password: Admin@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
```

- [ ] **Step 2: Create server/controllers/adminController.js**

```javascript
const { Op } = require('sequelize');
const db = require('../models');
const { sendAccountApprovedEmail, sendAccountRejectedEmail } = require('../utils/email');

const getDashboard = async (req, res, next) => {
  try {
    const [totalBuyers, totalVendors, pendingVerifications, totalCategories] = await Promise.all([
      db.User.count({ where: { role: 'buyer' } }),
      db.User.count({ where: { role: 'vendor' } }),
      db.BusinessProfile.count({ where: { verificationStatus: 'pending' } }),
      db.Category.count(),
    ]);

    res.json({
      success: true,
      data: {
        totalBuyers,
        totalVendors,
        pendingVerifications,
        totalCategories,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getVerifications = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { rows, count } = await db.BusinessProfile.findAndCountAll({
      where: { verificationStatus: status },
      include: [{
        model: db.User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email', 'role', 'status', 'createdAt'],
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'ASC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateVerification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    const profile = await db.BusinessProfile.findByPk(id, {
      include: [{ model: db.User, as: 'user' }],
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Business profile not found' });
    }

    if (status === 'approved') {
      await profile.update({ verificationStatus: 'verified' });
      await profile.user.update({ status: 'approved' });
      await sendAccountApprovedEmail(profile.user.email, profile.companyName);
      await db.Notification.create({
        userId: profile.userId,
        type: 'account_approved',
        title: 'Account Approved',
        message: 'Your business account has been verified and approved.',
      });
    } else if (status === 'rejected') {
      await profile.update({
        verificationStatus: 'rejected',
        rejectionReason: rejectionReason || 'Documents not sufficient',
      });
      await profile.user.update({ status: 'rejected' });
      await sendAccountRejectedEmail(profile.user.email, profile.companyName, rejectionReason);
      await db.Notification.create({
        userId: profile.userId,
        type: 'account_rejected',
        title: 'Account Rejected',
        message: `Your account was rejected. Reason: ${rejectionReason}`,
      });
    }

    res.json({ success: true, message: `Business ${status} successfully` });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { role: { [Op.ne]: 'admin' } };

    if (role) where.role = role;
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await db.User.findAndCountAll({
      where,
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const user = await db.User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot modify admin account' });
    }

    await user.update({ status });

    await db.Notification.create({
      userId: user.id,
      type: 'account_status_change',
      title: 'Account Status Updated',
      message: `Your account status has been changed to: ${status}`,
    });

    res.json({ success: true, message: `User status updated to ${status}` });
  } catch (error) {
    next(error);
  }
};

// Category CRUD
const getCategories = async (req, res, next) => {
  try {
    const categories = await db.Category.findAll({
      where: { parentId: null },
      include: [{
        model: db.Category,
        as: 'children',
        include: [{ model: db.Category, as: 'children' }],
      }],
      order: [['name', 'ASC']],
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, nameAr, parentId } = req.body;

    if (parentId) {
      const parent = await db.Category.findByPk(parentId);
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Parent category not found' });
      }
    }

    const category = await db.Category.create({ name, nameAr, parentId: parentId || null });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, nameAr, parentId } = req.body;

    const category = await db.Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await category.update({ name, nameAr, parentId });
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await db.Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const children = await db.Category.count({ where: { parentId: id } });
    if (children > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete category with subcategories' });
    }

    await category.destroy();
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

// Notifications
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await db.Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: 20,
    });

    res.json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
};

const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.Notification.update({ isRead: true }, { where: { id, userId: req.user.id } });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboard,
  getVerifications,
  updateVerification,
  getUsers,
  updateUserStatus,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getNotifications,
  markNotificationRead,
};
```

- [ ] **Step 3: Create server/routes/adminRoutes.js**

```javascript
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { categorySchema, updateUserStatusSchema } = require('../../shared/validators');
const {
  getDashboard,
  getVerifications,
  updateVerification,
  getUsers,
  updateUserStatus,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getNotifications,
  markNotificationRead,
} = require('../controllers/adminController');

// All admin routes require auth + admin role
router.use(auth, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/verifications', getVerifications);
router.put('/verifications/:id', updateVerification);
router.get('/users', getUsers);
router.put('/users/:id/status', validate(updateUserStatusSchema), updateUserStatus);
router.get('/categories', getCategories);
router.post('/categories', validate(categorySchema), createCategory);
router.put('/categories/:id', validate(categorySchema), updateCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationRead);

module.exports = router;
```

- [ ] **Step 4: Update server/app.js — add admin routes**

Add after auth routes:

```javascript
app.use('/api/admin', require('./routes/adminRoutes'));
```

- [ ] **Step 5: Seed admin user**

Run: `cd server && node seeders/adminSeed.js`
Expected: "Admin user created successfully"

- [ ] **Step 6: Commit**

```bash
git add server/seeders/ server/controllers/adminController.js server/routes/adminRoutes.js server/app.js
git commit -m "feat: add admin controller, routes, and seed admin user"
```

---

## Task 9: Frontend Setup — Vite + Tailwind + i18n

**Files:**
- Create: `client/index.html`
- Create: `client/vite.config.js`
- Create: `client/tailwind.config.js`
- Create: `client/postcss.config.js`
- Create: `client/src/main.jsx`
- Create: `client/src/styles/index.css`
- Create: `client/src/i18n/index.js`
- Create: `client/public/locales/en/common.json`
- Create: `client/public/locales/ar/common.json`

- [ ] **Step 1: Create client/index.html**

```html
<!DOCTYPE html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>B2B E-commerce Platform</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Create client/vite.config.js**

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
```

- [ ] **Step 3: Create client/tailwind.config.js**

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 4: Create client/postcss.config.js**

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 5: Create client/src/styles/index.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

[dir="rtl"] {
  text-align: right;
}

body {
  @apply bg-gray-50 text-gray-900;
}
```

- [ ] **Step 6: Create client/src/i18n/index.js**

```javascript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'ar'],
    ns: ['common'],
    defaultNS: 'common',
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
```

- [ ] **Step 7: Create client/public/locales/en/common.json**

```json
{
  "app": {
    "name": "B2B E-commerce Platform",
    "loading": "Loading..."
  },
  "nav": {
    "dashboard": "Dashboard",
    "users": "Users",
    "verifications": "Verifications",
    "categories": "Categories",
    "orders": "Orders",
    "commissions": "Commissions",
    "analytics": "Analytics",
    "notifications": "Notifications",
    "logout": "Logout",
    "language": "Language"
  },
  "auth": {
    "login": "Login",
    "register": "Register",
    "email": "Email",
    "password": "Password",
    "firstName": "First Name",
    "lastName": "Last Name",
    "companyName": "Company Name",
    "companyNameAr": "Company Name (Arabic)",
    "industry": "Industry",
    "businessAddress": "Business Address",
    "contactPhone": "Contact Phone",
    "role": "Register As",
    "buyer": "Buyer",
    "vendor": "Vendor",
    "loginTitle": "Sign in to your account",
    "registerTitle": "Register your business",
    "noAccount": "Don't have an account?",
    "hasAccount": "Already have an account?",
    "verificationPending": "Your account is under review. You'll be notified once verified."
  },
  "admin": {
    "dashboard": "Admin Dashboard",
    "totalBuyers": "Total Buyers",
    "totalVendors": "Total Vendors",
    "pendingVerifications": "Pending Verifications",
    "totalCategories": "Total Categories",
    "verifications": "Business Verifications",
    "approve": "Approve",
    "reject": "Reject",
    "rejectionReason": "Rejection Reason",
    "userManagement": "User Management",
    "suspend": "Suspend",
    "activate": "Activate",
    "categoryManagement": "Category Management",
    "addCategory": "Add Category",
    "editCategory": "Edit Category",
    "categoryName": "Category Name",
    "categoryNameAr": "Category Name (Arabic)",
    "parentCategory": "Parent Category",
    "noParent": "No Parent (Top Level)",
    "delete": "Delete",
    "save": "Save",
    "cancel": "Cancel",
    "search": "Search...",
    "status": "Status",
    "actions": "Actions",
    "company": "Company",
    "name": "Name"
  },
  "status": {
    "pending": "Pending",
    "approved": "Approved",
    "rejected": "Rejected",
    "suspended": "Suspended",
    "verified": "Verified"
  },
  "common": {
    "loading": "Loading...",
    "error": "Something went wrong",
    "success": "Success",
    "confirm": "Are you sure?",
    "yes": "Yes",
    "no": "No",
    "noData": "No data found"
  }
}
```

- [ ] **Step 8: Create client/public/locales/ar/common.json**

```json
{
  "app": {
    "name": "منصة التجارة الإلكترونية B2B",
    "loading": "جاري التحميل..."
  },
  "nav": {
    "dashboard": "لوحة التحكم",
    "users": "المستخدمون",
    "verifications": "التحققات",
    "categories": "الفئات",
    "orders": "الطلبات",
    "commissions": "العمولات",
    "analytics": "التحليلات",
    "notifications": "الإشعارات",
    "logout": "تسجيل الخروج",
    "language": "اللغة"
  },
  "auth": {
    "login": "تسجيل الدخول",
    "register": "تسجيل",
    "email": "البريد الإلكتروني",
    "password": "كلمة المرور",
    "firstName": "الاسم الأول",
    "lastName": "الاسم الأخير",
    "companyName": "اسم الشركة",
    "companyNameAr": "اسم الشركة (بالعربية)",
    "industry": "الصناعة",
    "businessAddress": "عنوان العمل",
    "contactPhone": "هاتف التواصل",
    "role": "التسجيل كـ",
    "buyer": "مشتري",
    "vendor": "بائع",
    "loginTitle": "تسجيل الدخول إلى حسابك",
    "registerTitle": "سجل عملك",
    "noAccount": "ليس لديك حساب؟",
    "hasAccount": "لديك حساب بالفعل؟",
    "verificationPending": "حسابك قيد المراجعة. سيتم إخطارك بمجرد التحقق."
  },
  "admin": {
    "dashboard": "لوحة تحكم المدير",
    "totalBuyers": "إجمالي المشترين",
    "totalVendors": "إجمالي البائعين",
    "pendingVerifications": "التحققات المعلقة",
    "totalCategories": "إجمالي الفئات",
    "verifications": "تحققات الأعمال",
    "approve": "موافقة",
    "reject": "رفض",
    "rejectionReason": "سبب الرفض",
    "userManagement": "إدارة المستخدمين",
    "suspend": "تعليق",
    "activate": "تفعيل",
    "categoryManagement": "إدارة الفئات",
    "addCategory": "إضافة فئة",
    "editCategory": "تعديل الفئة",
    "categoryName": "اسم الفئة",
    "categoryNameAr": "اسم الفئة (بالعربية)",
    "parentCategory": "الفئة الرئيسية",
    "noParent": "بدون رئيسية (مستوى أعلى)",
    "delete": "حذف",
    "save": "حفظ",
    "cancel": "إلغاء",
    "search": "بحث...",
    "status": "الحالة",
    "actions": "الإجراءات",
    "company": "الشركة",
    "name": "الاسم"
  },
  "status": {
    "pending": "قيد الانتظار",
    "approved": "موافق عليه",
    "rejected": "مرفوض",
    "suspended": "معلق",
    "verified": "تم التحقق"
  },
  "common": {
    "loading": "جاري التحميل...",
    "error": "حدث خطأ ما",
    "success": "نجاح",
    "confirm": "هل أنت متأكد؟",
    "yes": "نعم",
    "no": "لا",
    "noData": "لا توجد بيانات"
  }
}
```

- [ ] **Step 9: Create client/src/main.jsx**

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';
import './i18n';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 10: Create placeholder client/src/App.jsx**

```jsx
import { useTranslation } from 'react-i18next';

function App() {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-center min-h-screen">
      <h1 className="text-3xl font-bold text-primary-600">{t('app.name')}</h1>
    </div>
  );
}

export default App;
```

- [ ] **Step 11: Test frontend starts**

Run: `cd client && npm run dev`
Expected: Vite dev server on http://localhost:3000, shows "B2B E-commerce Platform"

- [ ] **Step 12: Commit**

```bash
git add client/
git commit -m "feat: setup React frontend with Vite, Tailwind CSS, and i18n"
```

---

## Task 10: Auth Context + API Service + Protected Routes

**Files:**
- Create: `client/src/services/api.js`
- Create: `client/src/services/authService.js`
- Create: `client/src/context/AuthContext.jsx`
- Create: `client/src/context/LanguageContext.jsx`
- Create: `client/src/components/ProtectedRoute.jsx`
- Create: `client/src/components/LanguageSwitcher.jsx`

- [ ] **Step 1: Create client/src/services/api.js**

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post('/api/auth/refresh-token', { refreshToken });
        localStorage.setItem('accessToken', data.data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(originalRequest);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```

- [ ] **Step 2: Create client/src/services/authService.js**

```javascript
import api from './api';

export const loginApi = (data) => api.post('/auth/login', data);
export const registerApi = (data) => api.post('/auth/register', data);
export const getMeApi = () => api.get('/auth/me');
export const logoutApi = () => api.post('/auth/logout');
```

- [ ] **Step 3: Create client/src/context/AuthContext.jsx**

```jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { getMeApi, loginApi, logoutApi } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      getMeApi()
        .then(({ data }) => setUser(data.data))
        .catch(() => {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credentials) => {
    const { data } = await loginApi(credentials);
    localStorage.setItem('accessToken', data.data.accessToken);
    localStorage.setItem('refreshToken', data.data.refreshToken);
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = async () => {
    try {
      await logoutApi();
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
```

- [ ] **Step 4: Create client/src/context/LanguageContext.jsx**

```jsx
import { createContext, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const { i18n } = useTranslation();

  useEffect(() => {
    const dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', i18n.language);
  }, [i18n.language]);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
  };

  return (
    <LanguageContext.Provider value={{ language: i18n.language, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
```

- [ ] **Step 5: Create client/src/components/ProtectedRoute.jsx**

```jsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;

  return <Outlet />;
}
```

- [ ] **Step 6: Create client/src/components/LanguageSwitcher.jsx**

```jsx
import { useLanguage } from '../context/LanguageContext';

export default function LanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 transition"
    >
      {language === 'en' ? 'العربية' : 'English'}
    </button>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add client/src/services/ client/src/context/ client/src/components/
git commit -m "feat: add auth context, API service, language context, protected routes"
```

---

## Task 11: Auth Pages — Login + Register + Verification Pending

**Files:**
- Create: `client/src/layouts/AuthLayout.jsx`
- Create: `client/src/pages/auth/LoginPage.jsx`
- Create: `client/src/pages/auth/RegisterPage.jsx`
- Create: `client/src/pages/auth/VerificationPending.jsx`

- [ ] **Step 1: Create client/src/layouts/AuthLayout.jsx**

```jsx
import { Outlet } from 'react-router-dom';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useTranslation } from 'react-i18next';

export default function AuthLayout() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex justify-between items-center p-4">
        <h1 className="text-xl font-bold text-primary-600">{t('app.name')}</h1>
        <LanguageSwitcher />
      </div>
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create client/src/pages/auth/LoginPage.jsx**

```jsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { loginSchema } from '../../../../shared/validators';

export default function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await login(data);
      toast.success(t('common.success'));
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'vendor') navigate('/vendor/dashboard');
      else navigate('/buyer/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center mb-6">{t('auth.loginTitle')}</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.email')}</label>
          <input
            type="email"
            {...register('email')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.password')}</label>
          <input
            type="password"
            {...register('password')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 transition"
        >
          {loading ? t('common.loading') : t('auth.login')}
        </button>
      </form>
      <p className="text-center mt-4 text-sm text-gray-600">
        {t('auth.noAccount')} <Link to="/register" className="text-primary-600 hover:underline">{t('auth.register')}</Link>
      </p>
    </div>
  );
}
```

- [ ] **Step 3: Create client/src/pages/auth/RegisterPage.jsx**

```jsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { registerApi } from '../../services/authService';
import { registerSchema } from '../../../../shared/validators';

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: { role: 'buyer' },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerApi(data);
      toast.success('Registration successful!');
      navigate('/verification-pending');
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center mb-6">{t('auth.registerTitle')}</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.firstName')}</label>
            <input {...register('firstName')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
            {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.lastName')}</label>
            <input {...register('lastName')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
            {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.email')}</label>
          <input type="email" {...register('email')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.password')}</label>
          <input type="password" {...register('password')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
          {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.role')}</label>
          <select {...register('role')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500">
            <option value="buyer">{t('auth.buyer')}</option>
            <option value="vendor">{t('auth.vendor')}</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.companyName')}</label>
          <input {...register('companyName')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
          {errors.companyName && <p className="text-red-500 text-sm mt-1">{errors.companyName.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.companyNameAr')}</label>
          <input dir="rtl" {...register('companyNameAr')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.industry')}</label>
          <input {...register('industry')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
          {errors.industry && <p className="text-red-500 text-sm mt-1">{errors.industry.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.businessAddress')}</label>
          <textarea {...register('businessAddress')} rows="2" className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
          {errors.businessAddress && <p className="text-red-500 text-sm mt-1">{errors.businessAddress.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('auth.contactPhone')}</label>
          <input {...register('contactPhone')} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500" />
          {errors.contactPhone && <p className="text-red-500 text-sm mt-1">{errors.contactPhone.message}</p>}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50 transition"
        >
          {loading ? t('common.loading') : t('auth.register')}
        </button>
      </form>
      <p className="text-center mt-4 text-sm text-gray-600">
        {t('auth.hasAccount')} <Link to="/login" className="text-primary-600 hover:underline">{t('auth.login')}</Link>
      </p>
    </div>
  );
}
```

- [ ] **Step 4: Create client/src/pages/auth/VerificationPending.jsx**

```jsx
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function VerificationPending() {
  const { t } = useTranslation();

  return (
    <div className="bg-white p-8 rounded-lg shadow-md text-center">
      <div className="text-6xl mb-4">&#9203;</div>
      <h2 className="text-2xl font-bold mb-4">{t('auth.verificationPending')}</h2>
      <Link to="/login" className="text-primary-600 hover:underline">{t('auth.login')}</Link>
    </div>
  );
}
```

- [ ] **Step 5: Commit**

```bash
git add client/src/layouts/ client/src/pages/auth/
git commit -m "feat: add auth pages - login, register, verification pending"
```

---

## Task 12: Admin Layout + Dashboard + Pages

**Files:**
- Create: `client/src/components/Sidebar.jsx`
- Create: `client/src/components/TopBar.jsx`
- Create: `client/src/layouts/AdminLayout.jsx`
- Create: `client/src/services/adminService.js`
- Create: `client/src/pages/admin/DashboardPage.jsx`
- Create: `client/src/pages/admin/VerificationsPage.jsx`
- Create: `client/src/pages/admin/UsersPage.jsx`
- Create: `client/src/pages/admin/CategoriesPage.jsx`

- [ ] **Step 1: Create client/src/services/adminService.js**

```javascript
import api from './api';

export const getDashboardApi = () => api.get('/admin/dashboard');
export const getVerificationsApi = (params) => api.get('/admin/verifications', { params });
export const updateVerificationApi = (id, data) => api.put(`/admin/verifications/${id}`, data);
export const getUsersApi = (params) => api.get('/admin/users', { params });
export const updateUserStatusApi = (id, data) => api.put(`/admin/users/${id}/status`, data);
export const getCategoriesApi = () => api.get('/admin/categories');
export const createCategoryApi = (data) => api.post('/admin/categories', data);
export const updateCategoryApi = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteCategoryApi = (id) => api.delete(`/admin/categories/${id}`);
export const getNotificationsApi = () => api.get('/admin/notifications');
export const markNotificationReadApi = (id) => api.put(`/admin/notifications/${id}/read`);
```

- [ ] **Step 2: Create client/src/components/Sidebar.jsx**

```jsx
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const adminLinks = [
  { to: '/admin/dashboard', key: 'nav.dashboard' },
  { to: '/admin/verifications', key: 'nav.verifications' },
  { to: '/admin/users', key: 'nav.users' },
  { to: '/admin/categories', key: 'nav.categories' },
];

export default function Sidebar({ links = adminLinks }) {
  const { t } = useTranslation();

  return (
    <aside className="w-64 bg-white border-e border-gray-200 min-h-screen p-4">
      <h2 className="text-xl font-bold text-primary-600 mb-6">{t('app.name')}</h2>
      <nav className="space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `block px-4 py-2 rounded-md text-sm transition ${
                isActive
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            {t(link.key)}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
```

- [ ] **Step 3: Create client/src/components/TopBar.jsx**

```jsx
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';

export default function TopBar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
      <div className="text-sm text-gray-600">
        {user?.firstName} {user?.lastName} ({user?.role})
      </div>
      <div className="flex items-center gap-3">
        <LanguageSwitcher />
        <button
          onClick={handleLogout}
          className="px-3 py-1 text-sm text-red-600 border border-red-300 rounded-md hover:bg-red-50 transition"
        >
          {t('nav.logout')}
        </button>
      </div>
    </header>
  );
}
```

- [ ] **Step 4: Create client/src/layouts/AdminLayout.jsx**

```jsx
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <TopBar />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create client/src/pages/admin/DashboardPage.jsx**

```jsx
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getDashboardApi } from '../../services/adminService';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardApi()
      .then(({ data }) => setStats(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  const cards = [
    { label: t('admin.totalBuyers'), value: stats?.totalBuyers || 0, color: 'bg-blue-500' },
    { label: t('admin.totalVendors'), value: stats?.totalVendors || 0, color: 'bg-green-500' },
    { label: t('admin.pendingVerifications'), value: stats?.pendingVerifications || 0, color: 'bg-yellow-500' },
    { label: t('admin.totalCategories'), value: stats?.totalCategories || 0, color: 'bg-purple-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t('admin.dashboard')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-lg shadow p-6">
            <div className={`w-12 h-12 ${card.color} rounded-lg mb-4 flex items-center justify-center text-white text-xl font-bold`}>
              {card.value}
            </div>
            <p className="text-gray-600 text-sm">{card.label}</p>
            <p className="text-2xl font-bold mt-1">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Create client/src/pages/admin/VerificationsPage.jsx**

```jsx
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getVerificationsApi, updateVerificationApi } from '../../services/adminService';

export default function VerificationsPage() {
  const { t } = useTranslation();
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rejectionModal, setRejectionModal] = useState({ open: false, id: null });
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchVerifications = () => {
    setLoading(true);
    getVerificationsApi({ status: 'pending' })
      .then(({ data }) => setVerifications(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchVerifications(); }, []);

  const handleApprove = async (id) => {
    try {
      await updateVerificationApi(id, { status: 'approved' });
      toast.success('Business approved');
      fetchVerifications();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleReject = async () => {
    try {
      await updateVerificationApi(rejectionModal.id, { status: 'rejected', rejectionReason });
      toast.success('Business rejected');
      setRejectionModal({ open: false, id: null });
      setRejectionReason('');
      fetchVerifications();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t('admin.verifications')}</h1>
      {verifications.length === 0 ? (
        <p className="text-gray-500">{t('common.noData')}</p>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.company')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.role')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.email')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.industry')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {verifications.map((v) => (
                <tr key={v.id}>
                  <td className="px-6 py-4 text-sm">{v.companyName}</td>
                  <td className="px-6 py-4 text-sm capitalize">{v.user?.role}</td>
                  <td className="px-6 py-4 text-sm">{v.user?.email}</td>
                  <td className="px-6 py-4 text-sm">{v.industry}</td>
                  <td className="px-6 py-4 text-sm space-x-2 rtl:space-x-reverse">
                    <button onClick={() => handleApprove(v.id)} className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700">{t('admin.approve')}</button>
                    <button onClick={() => setRejectionModal({ open: true, id: v.id })} className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700">{t('admin.reject')}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {rejectionModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-bold mb-4">{t('admin.rejectionReason')}</h3>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setRejectionModal({ open: false, id: null })} className="px-4 py-2 border rounded-md">{t('admin.cancel')}</button>
              <button onClick={handleReject} className="px-4 py-2 bg-red-600 text-white rounded-md">{t('admin.reject')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 7: Create client/src/pages/admin/UsersPage.jsx**

```jsx
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getUsersApi, updateUserStatusApi } from '../../services/adminService';

export default function UsersPage() {
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', status: '', search: '' });

  const fetchUsers = () => {
    setLoading(true);
    const params = {};
    if (filters.role) params.role = filters.role;
    if (filters.status) params.status = filters.status;
    if (filters.search) params.search = filters.search;
    getUsersApi(params)
      .then(({ data }) => setUsers(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [filters.role, filters.status]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateUserStatusApi(id, { status });
      toast.success(`User ${status}`);
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{t('admin.userManagement')}</h1>
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder={t('admin.search')}
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
          className="px-3 py-2 border border-gray-300 rounded-md"
        />
        <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} className="px-3 py-2 border border-gray-300 rounded-md">
          <option value="">All Roles</option>
          <option value="buyer">{t('auth.buyer')}</option>
          <option value="vendor">{t('auth.vendor')}</option>
        </select>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="px-3 py-2 border border-gray-300 rounded-md">
          <option value="">All Status</option>
          <option value="pending">{t('status.pending')}</option>
          <option value="approved">{t('status.approved')}</option>
          <option value="suspended">{t('status.suspended')}</option>
          <option value="rejected">{t('status.rejected')}</option>
        </select>
      </div>

      {loading ? (
        <div className="text-center py-10">{t('common.loading')}</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.name')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.email')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('auth.role')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.company')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.status')}</th>
                <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-6 py-4 text-sm">{u.firstName} {u.lastName}</td>
                  <td className="px-6 py-4 text-sm">{u.email}</td>
                  <td className="px-6 py-4 text-sm capitalize">{u.role}</td>
                  <td className="px-6 py-4 text-sm">{u.businessProfile?.companyName}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded text-xs ${
                      u.status === 'approved' ? 'bg-green-100 text-green-700' :
                      u.status === 'suspended' ? 'bg-red-100 text-red-700' :
                      u.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>{t(`status.${u.status}`)}</span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-2 rtl:space-x-reverse">
                    {u.status === 'approved' && (
                      <button onClick={() => handleStatusChange(u.id, 'suspended')} className="px-3 py-1 bg-red-600 text-white rounded text-xs">{t('admin.suspend')}</button>
                    )}
                    {u.status === 'suspended' && (
                      <button onClick={() => handleStatusChange(u.id, 'approved')} className="px-3 py-1 bg-green-600 text-white rounded text-xs">{t('admin.activate')}</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 8: Create client/src/pages/admin/CategoriesPage.jsx**

```jsx
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { getCategoriesApi, createCategoryApi, updateCategoryApi, deleteCategoryApi } from '../../services/adminService';

export default function CategoriesPage() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, editing: null });
  const [form, setForm] = useState({ name: '', nameAr: '', parentId: '' });

  const fetchCategories = () => {
    setLoading(true);
    getCategoriesApi()
      .then(({ data }) => setCategories(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchCategories(); }, []);

  const openAdd = () => {
    setForm({ name: '', nameAr: '', parentId: '' });
    setModal({ open: true, editing: null });
  };

  const openEdit = (cat) => {
    setForm({ name: cat.name, nameAr: cat.nameAr, parentId: cat.parentId || '' });
    setModal({ open: true, editing: cat.id });
  };

  const handleSave = async () => {
    try {
      const data = { name: form.name, nameAr: form.nameAr, parentId: form.parentId || null };
      if (modal.editing) {
        await updateCategoryApi(modal.editing, data);
        toast.success('Category updated');
      } else {
        await createCategoryApi(data);
        toast.success('Category created');
      }
      setModal({ open: false, editing: null });
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('common.confirm'))) return;
    try {
      await deleteCategoryApi(id);
      toast.success('Category deleted');
      fetchCategories();
    } catch (error) {
      toast.error(error.response?.data?.message || t('common.error'));
    }
  };

  const flatCategories = [];
  const flatten = (cats, depth = 0) => {
    cats.forEach((cat) => {
      flatCategories.push({ ...cat, depth });
      if (cat.children?.length) flatten(cat.children, depth + 1);
    });
  };
  flatten(categories);

  if (loading) return <div className="text-center py-10">{t('common.loading')}</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{t('admin.categoryManagement')}</h1>
        <button onClick={openAdd} className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">{t('admin.addCategory')}</button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.categoryName')}</th>
              <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.categoryNameAr')}</th>
              <th className="px-6 py-3 text-start text-sm font-medium text-gray-500">{t('admin.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {flatCategories.map((cat) => (
              <tr key={cat.id}>
                <td className="px-6 py-4 text-sm">
                  <span style={{ paddingInlineStart: `${cat.depth * 24}px` }}>
                    {cat.depth > 0 && '└ '}{cat.name}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm" dir="rtl">{cat.nameAr}</td>
                <td className="px-6 py-4 text-sm space-x-2 rtl:space-x-reverse">
                  <button onClick={() => openEdit(cat)} className="px-3 py-1 bg-primary-600 text-white rounded text-xs">{t('admin.editCategory')}</button>
                  <button onClick={() => handleDelete(cat.id)} className="px-3 py-1 bg-red-600 text-white rounded text-xs">{t('admin.delete')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-bold mb-4">{modal.editing ? t('admin.editCategory') : t('admin.addCategory')}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.categoryName')}</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.categoryNameAr')}</label>
                <input dir="rtl" value={form.nameAr} onChange={(e) => setForm({ ...form, nameAr: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('admin.parentCategory')}</label>
                <select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-md">
                  <option value="">{t('admin.noParent')}</option>
                  {flatCategories.filter((c) => c.id !== modal.editing).map((c) => (
                    <option key={c.id} value={c.id}>{'—'.repeat(c.depth)} {c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setModal({ open: false, editing: null })} className="px-4 py-2 border rounded-md">{t('admin.cancel')}</button>
              <button onClick={handleSave} className="px-4 py-2 bg-primary-600 text-white rounded-md">{t('admin.save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 9: Commit**

```bash
git add client/src/
git commit -m "feat: add admin layout, dashboard, verifications, users, and categories pages"
```

---

## Task 13: App Router — Wire Everything Together

**Files:**
- Modify: `client/src/App.jsx`

- [ ] **Step 1: Update client/src/App.jsx with full routing**

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import AuthLayout from './layouts/AuthLayout';
import AdminLayout from './layouts/AdminLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerificationPending from './pages/auth/VerificationPending';
import DashboardPage from './pages/admin/DashboardPage';
import VerificationsPage from './pages/admin/VerificationsPage';
import UsersPage from './pages/admin/UsersPage';
import CategoriesPage from './pages/admin/CategoriesPage';

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'vendor') return <Navigate to="/vendor/dashboard" />;
  return <Navigate to="/buyer/dashboard" />;
}

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <Toaster position="top-right" />
          <Routes>
            <Route path="/" element={<RootRedirect />} />

            {/* Auth Routes */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verification-pending" element={<VerificationPending />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin/dashboard" element={<DashboardPage />} />
                <Route path="/admin/verifications" element={<VerificationsPage />} />
                <Route path="/admin/users" element={<UsersPage />} />
                <Route path="/admin/categories" element={<CategoriesPage />} />
              </Route>
            </Route>

            {/* Placeholder for future vendor/buyer routes */}
            <Route path="/vendor/*" element={<div className="p-10 text-center">Vendor Portal - Coming in Phase 2</div>} />
            <Route path="/buyer/*" element={<div className="p-10 text-center">Buyer Portal - Coming in Phase 3</div>} />

            {/* 404 */}
            <Route path="*" element={<div className="p-10 text-center text-xl">404 - Page Not Found</div>} />
          </Routes>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
```

- [ ] **Step 2: Test full flow**

1. Run backend: `cd server && npm run dev`
2. Run frontend: `cd client && npm run dev`
3. Open http://localhost:3000 → should redirect to /login
4. Login with admin@b2b-ecommerce.com / Admin@123 → admin dashboard
5. Check verifications, users, categories pages
6. Toggle language EN/AR → RTL should work

- [ ] **Step 3: Commit**

```bash
git add client/src/App.jsx
git commit -m "feat: wire up full routing - auth, admin panel, protected routes"
```

---

## Task 14: Final Verification + Cleanup

- [ ] **Step 1: Verify .env.example is complete and copy to .env**

Run: `cp .env.example .env`
Then update `.env` with actual local values (DB credentials etc.)

- [ ] **Step 2: Update server/app.js to use .env instead of .env.example**

Change the dotenv line in `server/app.js`:
```javascript
require('dotenv').config({ path: '../.env' });
```

Same in `server/config/database.js`:
```javascript
require('dotenv').config({ path: '../.env' });
```

Same in `server/seeders/adminSeed.js`:
```javascript
require('dotenv').config({ path: '../../.env' });
```

- [ ] **Step 3: Full integration test**

1. `createdb b2b_ecommerce` (if not done)
2. `cd server && npm run dev` → DB syncs, server runs
3. `cd server && node seeders/adminSeed.js` → admin seeded
4. `cd client && npm run dev` → frontend runs
5. Register a buyer → verification pending screen
6. Login as admin → see verification → approve buyer
7. Login as approved buyer → redirects to buyer placeholder
8. Test Arabic language toggle → RTL layout works
9. Categories CRUD → create, edit, delete works

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: finalize Phase 1 - foundation, auth, and admin panel complete"
```
