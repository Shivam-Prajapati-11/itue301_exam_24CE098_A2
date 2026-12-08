# SwiftParcel — Courier Booking & Tracking System

**Subject:** ITUE301 – Advanced Web Development Frameworks (Set A)  
**Student:** 24CE098

## Frontend Startup Instructions

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## Backend Startup Instructions

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start
```

Backend runs at `http://localhost:5000` (supports both `node server.js` and `npm start`).

## MongoDB Configuration & Seed

- Set `MONGO_URI` in `backend/.env` (default local: `mongodb://127.0.0.1:27017/swiftparcel`).
- Run `npm run seed` inside `backend/` to idempotently seed 3 hubs (2 operational, 1 non-operational) and a development agent account (`agent@swiftparcel.in` / `agent123`).

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/v1/auth/register` | Public | Register a customer (`role` forced to `customer`) |
| POST | `/api/v1/auth/login` | Public | Verify credentials and return JWT (1h expiry) |
| GET | `/api/v1/hubs` | Public | List hubs |
| PATCH | `/api/v1/hubs/:id` | Agent | Toggle hub `isOperational` |
| POST | `/api/v1/parcels` | Customer | Book parcel with server-side charge & `SP...` trackingId |
| GET | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels (newest first) |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner | Cancel own `booked` parcel (`403` for non-owners) |
| PATCH | `/api/v1/parcels/:id/status` | Agent | Advance parcel status (`booked -> in-transit -> out-for-delivery -> delivered`) |

## Richardson Maturity Model (Task 3)

**Level 2:** SwiftParcel exposes distinct resource URIs (`/hubs`, `/parcels`), uses standard HTTP verbs (`GET`, `POST`, `PATCH`) with appropriate status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), and does not implement HATEOAS hypermedia links (Level 3).

## Hub Cache Response-Time Evidence (Task 5)

Measured against `GET /api/v1/hubs` (verifying `X-Cache: MISS` after cache invalidation and `X-Cache: HIT` on subsequent requests):

| Reading | Cache MISS (ms) | Cache HIT (ms) |
| --- | --- | --- |
| 1 | 28.26 | 17.71 |
| 2 | 11.71 | 13.97 |
| 3 | 18.04 | 12.69 |
| **Average** | **19.34 ms** | **14.79 ms** |

*(Server-side `requestLogger` durations for the same requests: MISS `15 ms`, `7 ms`, `5 ms`; HIT `2 ms`, `0 ms`, `2 ms`.)*

**Interpretation:** Cached `HIT` responses are faster on average because they serve the hub list directly from in-memory `node-cache` without querying MongoDB, though local HTTP overhead can vary across individual requests.

## Scaling Analysis (Task 5)

With three backend instances behind a load balancer, `node-cache` creates separate process-local caches, causing inconsistent cached data and incomplete invalidation across instances. Replace it with a shared **Redis** cache so all instances read and invalidate the same `hubs:all` key. Similarly, in-process `EventEmitter` events are local to the originating instance and are lost if that process crashes. Replace it with a durable message broker (such as RabbitMQ or Kafka) and independent worker consumers. Externalizing both cache state and background job queues keeps the Express instances stateless and horizontally scalable.

## Bundle Size Comparison (Task 2)

| Build Mode | Main JS Bundle | Gzip Size | Separate AgentPanel Chunk |
| --- | --- | --- | --- |
| Before Lazy Loading (Task 1 baseline) | 172.35 kB | 55.85 kB | None (bundled in main) |
| After `React.lazy` + `Suspense` (Task 2) | 180.12 kB | 58.12 kB | `AgentPanel-BpxIbEKR.js` (0.35 kB / 0.25 kB gzip) |

*Note: The Task 2 build also includes `services/api.js` and live API integration code added alongside lazy loading; `AgentPanel` is split into its own chunk so it downloads only when `/agent` is opened.*
