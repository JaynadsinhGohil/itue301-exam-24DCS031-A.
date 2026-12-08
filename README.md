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

   Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET`
   with a long, random value. Do not commit `backend\.env`.

2. In one terminal, install and start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

   The API listens on `http://localhost:5000`. `GET /api/health` is available
   for a basic health check.

3. In a second terminal, configure and start the frontend:

   ```powershell
   Copy-Item frontend\.env.example frontend\.env
   cd frontend
   npm install
   npm run dev
   ```

   Open the Vite URL printed in the terminal (typically
   `http://localhost:5173`). Ensure `VITE_API_URL` in `frontend\.env` points
   to the running Express API (`http://localhost:5000` by default).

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

## Frontend Bundle Performance (`React.lazy` on `AgentPanel`)

| Build | Main JS Bundle | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading | `200.05 kB` (`64.89 kB` gzip) | None (bundled into main chunk) |
| After lazy loading (`React.lazy` + `Suspense`) | `200.92 kB` (`65.33 kB` gzip) | `0.56 kB` (`0.33 kB` gzip) — `AgentPanel-CRHFtS5o.js` |

## Database Error Mapping (Task 4)

- `ValidationError` → `400`: `{"success":false,"message":"Customer name is required","errors":["Customer name is required"]}`
- Duplicate key (`11000`) → `409`: `{"success":false,"message":"An account with that email already exists"}`
- Invalid ObjectId (`CastError`) → `400`: `{"success":false,"message":"Invalid _id ID"}`
