# SwiftParcel — ITUE301 Full-Stack Exam Project

## Stack

- Frontend: React, Vite, and React Router
- Backend: Express.js on Node.js
- Database: MongoDB with Mongoose
- Authentication: bcrypt password hashing and JSON Web Tokens
- Profile caching: node-cache
- Auth lifecycle notifications: Node.js `events`

## Requirements

- Node.js 18 or newer
- MongoDB running locally or a MongoDB connection URI

## Run locally

1. Configure the API environment:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```

   Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_SECRET`
   with a long, random value. Do not commit `backend\.env`.

2. In one terminal, install and start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

   The API listens on `http://localhost:5000`. `GET /api/health` is available
   for a basic health check.

3. In a second terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

   Open the Vite URL printed in the terminal (typically
   `http://localhost:5173`).

## API routes

- `POST /api/v1/auth/register` — register a customer account (`role` is always forced to `customer`); requires a valid email and a password of at least 8 characters.
- `POST /api/v1/auth/login` — authenticate and receive a one-hour JWT containing `id` and `role`.
- `GET /api/v1/auth/me` — return the authenticated user's profile (cached for 60 seconds).
- `GET /api/v1/hubs` — list hubs.
- `PATCH /api/v1/hubs/:id` — toggle `isOperational` for a hub (`agent` role required).
- `POST /api/v1/parcels` — book a parcel (`customer` role required, validated by `validateParcel`).
- `GET /api/v1/parcels/my` — list the logged-in customer's parcels (`customer` role required).
- `PATCH /api/v1/parcels/:id/cancel` — cancel the logged-in owner's booked parcel (`403` if not the owner).
- `PATCH /api/v1/parcels/:id/status` — advance parcel status (`booked` → `in-transit` → `out-for-delivery` → `delivered`, `agent` role required).
- `GET /api/health` — API health check.

## Richardson Maturity Model

**Level 2**

The API exposes distinct resource-oriented URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and pairs them with proper HTTP methods (`GET`, `POST`, `PATCH`) and semantically accurate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not include HATEOAS hypermedia links (`_links`) in responses, which are required for Level 3.
