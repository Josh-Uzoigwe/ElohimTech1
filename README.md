# Elohimtech Gadgets E-Commerce Platform

A full-stack gadget e-commerce platform with real-time unit-level inventory tracking, unique 6-character physical unit tags, WhatsApp ordering, and verifiable digital receipts.

## Project Structure

```
ElohimTech1/
├── frontend/          # Next.js 16 + React 19 + TypeScript Storefront & Admin UI
│   └── src/
│       ├── app/       # Storefront, Catalog, Product Details, Receipt Verifier, Admin
│       ├── components/# Reusable UI Components
│       ├── context/   # Theme Context (Dark / Light with zero-FOUC SSR)
│       ├── lib/       # Typed Axios API Client & Interceptors
│       └── types/     # Shared TypeScript Domain Models
│
└── backend/           # Express + Mongoose + TypeScript REST API
    └── src/
        ├── config/    # Centralized Environment & Security Config
        ├── models/    # Mongoose Schemas & Indexes
        ├── middleware/# Auth, Rate Limiting, Security Headers & Error Handler
        ├── controllers/
        └── routes/
```

## Quick Start

### 1. Configure Environment Variables
Copy `.env.example` to `.env` (in `backend/`) and `.env.local` (in `frontend/`):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

### 2. Start Backend API
Ensure MongoDB is running locally (or set `MONGODB_URI` in `backend/.env`):
```bash
cd backend
npm install
npm run dev
```
API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Start Frontend App
```bash
cd frontend
npm install
npm run dev
```
Storefront runs on `http://localhost:3000`.

## Key Features

- **Product Catalog**: Browse Laptops, Phones, Tablets, and Accessories with search, brand, price, and live availability filters.
- **Physical Unit Tags**: Cryptographically generated 6-character alphanumeric tag per physical unit (`available`, `coming_soon`, `taken`).
- **Atomic Sale Confirmation**: Prevents double-selling concurrent units and automatically restocks units if an order is cancelled.
- **Digital Receipt Verification**: Customers can verify and print their receipt at `/receipt?id=RCP-XXXXXXXX`.
- **Admin Portal (`/admin`)**: Responsive dashboard for products, featured toggles, technical specs, unit tags, order lifecycle, and Cloudinary media uploads.
