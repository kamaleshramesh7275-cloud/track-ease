# TRACK EASE

**Smart Inventory Management and Trend Prediction**

TRACK EASE is a full-stack inventory management and demand forecasting platform built with **React 19**, **Vite**, **Tailwind CSS v4**, **Node.js / Express v5**, **MongoDB**, **Socket.IO**, and **Google Gemini AI**.

## Features

- **Real-Time Inventory Tracking**: Live stock updates, SKU search, and automatic low-stock/out-of-stock alerts pushed via Socket.IO.
- **Trend Prediction & AI Insights**: Statistical burn-rate and stockout forecasting (`forecastMath.js`) enriched with Gemini AI (`@google/genai`) restock recommendations.
- **Role-Based Access Control (RBAC)**: JWT + HTTP-only cookie authentication with `admin`, `manager`, and `staff` roles.
- **Security & Observability**: `helmet`, `cors`, `express-rate-limit` (plus dedicated AI rate limiter), `zod` schema validation, and `winston` logging.
- **Cloud Media Uploads**: `multer` + `cloudinary` support for product images.
- **Containerized & Deploy-Ready**: Multi-stage `Dockerfile`, `docker-compose.yml` (with MongoDB 7 healthchecks), `render.yaml`, and `frontend/vercel.json`.

## Project Structure

```text
track ease/
├── backend/          # Express v5 API, Mongoose models, Socket.IO, Jest + Supertest
├── frontend/         # React 19 + Vite + Tailwind CSS v4 SPA + Postman collection
├── Dockerfile        # Multi-stage node:22-alpine production image
├── docker-compose.yml
└── render.yaml
```

## Getting Started

### 1. Backend

```powershell
cd backend
cp .env.example .env
npm install
npm run dev
```

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

### 3. Run Tests

```powershell
cd backend
npm test
```

### 4. Run with Docker Compose

```powershell
docker compose up --build
```
