# Apna Bazaar — E-Commerce College Project

A simple full-stack e-commerce application built with React, Vite, Bootstrap 5, Express, MongoDB and Mongoose. It covers the requirements in Assignment 2: E-Commerce Backend API.

## Features
- Customer registration and login with bcrypt password hashing and JWT authentication.
- Seeded Admin demo login and basic role-based access.
- Product listing, search, category and price filters.
- Admin product create, update and delete.
- Customer cart with quantity updates and removal.
- Server-side order total calculation, stock checks and inventory reduction.
- Customer order history and Admin order status updates.

## Requirements
Install Node.js (LTS) and MongoDB Community Server, or use a MongoDB Atlas connection string.

## Setup
1. Open the project folder (`Apna Bazaar`) in VS Code.
2. Start MongoDB locally if you are using the local database.
3. In `backend`, copy `.env.example` to `.env`. Keep the local MongoDB URI or paste your Atlas URI. Set a long random `JWT_SECRET`.
4. Open a terminal in `backend` and run `npm install`.
5. Run `npm run seed` once to create the Admin account and sample products.
6. Run `npm run dev` in the backend terminal.
7. Open a second terminal in `frontend`, copy `.env.example` to `.env`, run `npm install`, then `npm run dev`.
8. Open the local URL printed by Vite (normally http://localhost:5173).

## Demo Admin
- Email: `admin@apnabazaar.com`
- Password: `Admin@123`

The seed script creates this account only if it does not already exist. Change the demo password if you use this project beyond classroom demonstration.

## API endpoints
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register customer |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Login | Current user |
| GET | `/api/products` | Public | List/search/filter products |
| GET | `/api/products/:id` | Public | Product details |
| POST | `/api/products` | Admin | Add product |
| PUT | `/api/products/:id` | Admin | Edit product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| GET | `/api/cart` | Login | View cart |
| POST | `/api/cart` | Login | Add item |
| PUT | `/api/cart/:productId` | Login | Change quantity |
| DELETE | `/api/cart/:productId` | Login | Remove item |
| POST | `/api/orders` | Login | Place order |
| GET | `/api/orders/my-orders` | Customer | Own order history |
| GET | `/api/orders` | Admin | All orders |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |

## Deployment (MongoDB Atlas + Render + Vercel)
1. **MongoDB Atlas:** Create a free M0 cluster, add a DB user, allow network access (`0.0.0.0/0`), and copy the connection string with database name `/apna_bazaar`.
2. **Backend (Render Web Service):**
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables: `MONGO_URI` and `JWT_SECRET`
   - On first startup, the server automatically seeds the demo admin and sample products if they do not already exist.
3. **Frontend (Vercel):**
   - Root Directory: `frontend`
   - Framework Preset: `Vite` (`npm run build`, output `dist`)
   - Environment Variable: `VITE_API_URL=https://<your-render-backend>.onrender.com/api`
   - `frontend/vercel.json` and `frontend/public/_redirects` are included for React Router SPA page refreshes.

## Notes
- All product and order data is stored in MongoDB.
- Cart totals are calculated from current database product prices. The server checks stock before order placement.
- This is a college assignment implementation, not a payment-enabled production store. Order placement does not collect payment.
- Product photos use remote Unsplash image URLs and need an internet connection to display.
