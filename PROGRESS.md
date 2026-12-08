# SwiftParcel Progress Tracker

**Student:** 24CE098 | **Subject:** ITUE301 (Set A)

## Task Completion Status

| Task | Title | Status | Verification |
| --- | --- | --- | --- |
| Task 1 | React Component Architecture, Routing & State | Completed | Verified (`vite build` passed; baseline JS: 172.35 kB / 55.85 kB gzip) |
| Task 2 | API Consumption, Lazy Loading & Measured Performance | Completed | Verified (`vite build` split `AgentPanel-MPj20L2E.js` chunk; live API verification pending Task 3/4 backend) |
| Task 3 | Express REST API, Middleware & JWT Authentication | Completed | Verified (all 8 endpoints, JWT/RBAC, 400/401/403/404/409) |
| Task 4 | MongoDB, Mongoose, Validation & Business Rules | Completed | Verified (Customer/Hub/Parcel collections, seed, charge, transitions) |
| Task 5 | Caching, Event-Driven Processing & Scaling | Completed | Verified (`X-Cache: MISS/HIT`, invalidation, `POST` 201 in 17ms before `[NOTIFY] done`) |

## Task 1 Checklist
- [x] Vite React frontend initialized under `frontend/`
- [x] `AuthContext` (`customer`, `token`, `role`, `login()`, `logout()`)
- [x] `NavBar` using React Router `Link`
- [x] `ProtectedRoute` redirecting unauthenticated users to `/` and non-agent `/agent` attempts to `/my-parcels`
- [x] `ParcelCard` presentational component with 6 props + `onCancel`, status colour-map pill badge, `EXPRESS` tag, conditional `Cancel` button
- [x] `LoginPage`, `BookParcelPage` (derived estimated charge), `MyParcelsPage`, `AgentPanel`
- [x] Routes `/`, `/book`, `/my-parcels`, `/agent`

## Screenshots Status
- [ ] 1. MyParcelsPage showing ParcelCards, status badges, and status filter
- [ ] 2. Postman POST /api/v1/parcels returning HTTP 201
- [ ] 3. Postman HTTP 400 or 409 from Task 4
- [ ] 4. Build output showing separate AgentPanel chunk
- [ ] 5. DevTools Network tab under Slow 3G showing AgentPanel chunk
- [ ] 6. Postman headers showing X-Cache: MISS and HIT
- [ ] 7. Terminal logs showing POST response before [NOTIFY] done
- [ ] 8. MongoDB Compass/Atlas showing saved Parcel document

## Pending Features
- Finalize: capture genuine screenshots (Postman, DevTools Slow 3G, Compass) and generate `24CE098_SetA_Report.pdf`.

## Known Issues
- None yet.

## Git Commits
- `feat: implement React components and routing` (Task 1, `d7502dc`)
- `perf: connect frontend APIs and lazy-load AgentPanel` (Task 2, `7cb28a5`)
- `feat: implement Express API, Mongoose schemas, and parcel business rules` (Tasks 3 & 4, `2b9023a`)
- `perf: add hub caching, async notifications, and scaling analysis` (Task 5)
