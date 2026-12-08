# ITUE301 full-stack starter

## Stack

- Frontend: React and Vite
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

- `POST /api/auth/register` — create an account; requires a valid email and a
  password of at least 8 characters.
- `POST /api/auth/login` — authenticate and receive a one-hour JWT.
- `GET /api/auth/me` — return the authenticated user's profile. Send the token
  as `Authorization: Bearer <token>`; successful profiles are cached for 60
  seconds.
- `GET /api/health` — API health check.

Auth events are emitted for successful registration and login and logged
without exposing email addresses or passwords.
