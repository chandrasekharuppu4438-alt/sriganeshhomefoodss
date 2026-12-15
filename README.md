# Sri Ganesh Home Foods — Premium MERN Stack E-Commerce Platform

Authentic homemade Andhra pickles (veg & non-veg), traditional snacks, and spice podis from **Koppuravuru, Andhra Pradesh**, organized into a clean **`frontend/`** and **`backend/`** MERN architecture.

## Folder Structure

```text
sri-ganesh-home-foods/
├── frontend/                  # React 18 + Vite + Tailwind CSS Storefront & Admin Portal
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/            # Product & brand photography
│   ├── src/
│   │   ├── api/               # Axios API client & endpoint wrappers
│   │   ├── components/        # Navbar, Footer, ProductCard, CartDrawer, QuickViewModal
│   │   ├── context/           # AuthContext, CartContext, ToastContext
│   │   ├── pages/             # Home, Shop, ProductDetail, Checkout, TrackOrder, Auth, Account, Admin
│   │   └── utils/             # Formatters & spice/status badge helpers
│   ├── index.html
│   ├── vite.config.js         # Proxies /api & /images -> http://localhost:5000
│   └── package.json
│
├── backend/                   # Node.js + Express + MongoDB (Mongoose) REST API
│   ├── config/                # MongoDB connection with local persistence fallback
│   ├── middleware/            # JWT auth & admin guards
│   ├── models/                # Mongoose schemas (Category, Product, User, Order, Review, Coupon, Inquiry)
│   ├── public/images/         # Static image assets served at /images
│   ├── routes/                # REST API route modules (/api/*)
│   ├── seed/                  # Initial Andhra catalog, coupons, reviews & sample orders
│   ├── services/              # Data repository layer
│   ├── .env
│   ├── server.js              # Express server entry point
│   └── package.json
│
├── package.json               # Root workspace scripts (runs frontend & backend concurrently)
├── .env.example
└── README.md
```

## Running in Dev Mode

```bash
npm run install:all
npm run dev
```

- **Frontend (React + Vite):** http://localhost:5173
- **Backend API (Express):** http://localhost:5000/api/health

## Demo Accounts & Sample Data

- **Kitchen Admin (`/admin`):** `admin@sriganeshhomefoods.in` / `Admin@123`
- **Customer (`/login`):** `ravi@example.com` / `Customer@123`
- **Sample Order IDs (`/track`):** `SGHF-2026-1001`, `SGHF-2026-1002`, `SGHF-2026-1003`
- **Promo Codes (`/checkout`):** `WELCOME10`, `FESTIVE100`, `ANDHRA15`
