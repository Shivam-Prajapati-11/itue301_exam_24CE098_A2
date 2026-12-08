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

## Bundle Size Comparison (Task 2)

| Build Mode | Main JS Bundle | Gzip Size | Separate AgentPanel Chunk |
| --- | --- | --- | --- |
| Before Lazy Loading (Task 1 baseline) | 172.35 kB | 55.85 kB | None (bundled in main) |
| After `React.lazy` + `Suspense` (Task 2) | 176.41 kB | 57.28 kB | `AgentPanel-MPj20L2E.js` (0.35 kB / 0.25 kB gzip) |

*Note: The Task 2 build also includes `services/api.js` and live API integration code added alongside lazy loading; `AgentPanel` is split into its own chunk so it downloads only when `/agent` is opened.*
