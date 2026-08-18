# RESQNET

**AI-Powered Flood Prediction, Impact Mapping and Intelligent Emergency Response Network**

## Current purpose

RESQNET is an internal Smart India Hackathon (SIH) project. It is being built as an
AI-assisted **decision-support and coordination platform** for flood response —
helping citizens find safety information and helping responders coordinate rescue
efforts. It is **not** a production system, and it does not claim to predict floods
perfectly. Predictions and risk layers are intended as decision support, not
guarantees.

> **Status: early frontend scaffolding.** This repository currently contains the
> frontend architecture and foundations only. No backend, AI/GIS service, or real
> disaster data is connected yet. See [Limitations](#limitations) below.

## Current frontend architecture

- **React 19** + **Vite** + **TypeScript** (strict mode)
- **Tailwind CSS v4** (CSS-based `@theme` design tokens in `src/index.css`)
- **React Router** for client-side routing and role-aware route guarding
- **Zustand** for global state (auth, disaster data, SOS, map)
- **Axios** for HTTP, with a centralized client and interceptor architecture
- **Leaflet / React-Leaflet** (installed; map rendering not yet implemented)
- **Lucide React** for icons

## Planned core features

These are **planned or in progress**, not implemented yet:

1. **SOS levels** — citizen-triggered emergency alerts with severity
   (`LEVEL_1` Assistance → `LEVEL_4` Life Threatening), location, people count,
   and medical/evacuation flags.
2. **Emergency medical information** — first-aid and emergency guidance sourced
   *only* from verified sources (e.g. WHO, NDMA, Red Cross), each entry carrying
   its source name, source URL, and last-verified date. RESQNET does not
   generate or invent medical content.
3. **Affected areas + shelters + safe-route navigation** — an interactive
   disaster map showing flood-risk zones, affected areas, shelters/hospitals,
   blocked roads, and a route to the nearest safe shelter.
4. **Citizen and rescue-team authentication** — separate login and registration
   flows for `CITIZEN` and `RESCUE_TEAM`, with Team Number verification for rescue accounts.
5. **Citizen and rescue-team login** — two account types (`CITIZEN`,
   `RESCUE_TEAM`) with role-appropriate dashboards.
6. **Central disaster dashboard** — current status, risk level, the map, nearest
   shelter, safe route, and SOS access in one place, with the map as the
   eventual visual centerpiece.

## Architecture (intended, end-to-end)

```text
Frontend (this repo)
   ↓  REST over HTTPS
Node/Express Backend
   ↓
MongoDB

AI/GIS Service
   ↓
Python/FastAPI
```

**None of the backend, database, or AI/GIS service exist yet.** The frontend is
built against this contract (see `src/api/`) so integration is a matter of
pointing `VITE_API_BASE_URL` at a real backend, not rewriting the frontend.

## Folder structure

```text
client/src/
├── components/
│   ├── common/     Reusable UI primitives (Button, Card, Modal, Badge, Loader, ErrorMessage, EmptyState)
│   ├── layout/      Navbar, Sidebar, Layout shell
│   ├── auth/        ProtectedRoute (role route gating)
│   ├── map/         Disaster map skeleton (DisasterMap, RiskLayer, AffectedAreaLayer, ShelterMarker, UserLocationMarker, RouteButton)
│   ├── sos/         SOS feature placeholders
│   ├── medical/     Medical info feature placeholders
│   ├── shelter/     Shelter feature placeholders
│   └── rescue/      Rescue-team feature placeholders
├── pages/           One placeholder page per route
├── store/           Zustand stores: authStore, disasterStore, sosStore, mapStore
├── api/             Axios client + one file per resource (authApi, disasterApi, sosApi, shelterApi, medicalApi)
├── types/           Modular TypeScript types (api, user, map, disaster, shelter, sos, medical)
├── utils/           env.ts (typed env access), constants.ts (labels, defaults)
├── data/mock/       Placeholder data for frontend-only development
└── routes/          Centralized route path constants
```

## Mock data

`src/data/mock/` provides small, clearly-labeled placeholder datasets (disaster
risk zones, shelters, affected areas) so the frontend can be developed and demoed
before the backend and AI/GIS service exist. The `USE_MOCK_DATA` flag
(`src/data/mock/index.ts`, driven by `VITE_USE_MOCK_DATA`) lets stores switch
from mock data to real API calls without rewriting components. No medical
content is included in mock data.

## Local setup

**Prerequisites:** Node.js 18+ and npm.

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The dev server runs at `http://localhost:5173`.

## Environment variables

| Variable             | Description                                     | Default                     |
| --------------------- | ------------------------------------------------ | ---------------------------- |
| `VITE_API_BASE_URL`   | Base URL of the (future) backend API              | `http://localhost:5000/api`  |
| `VITE_USE_MOCK_DATA`  | `"true"` to use mock data instead of API calls    | `true`                       |

Never commit a real `.env` file or real secrets — only `.env.example` is tracked.

## Running the frontend

```bash
npm run dev      # start dev server
npm run build    # type-check (tsc -b) and produce a production build
npm run preview  # preview the production build locally
npm run lint      # run oxlint
```

## Git workflow

- `main` holds working code only.
- Feature work happens on branches per milestone/feature (e.g. `feature/sos-ui`).
- `.gitignore` excludes `node_modules`, `dist`, and all `.env*` files except
  `.env.example`.

## Security considerations

- **Frontend role checks (`ProtectedRoute`) are UX/navigation only.** They
  prevent showing the wrong screen; they are not a security boundary.
- **All real authorization is enforced server-side**, once the backend exists.
  The frontend must never be trusted for access-control decisions.
- **No secrets are committed to Git.** API keys and backend URLs are supplied
  via environment variables, never hardcoded.
- **Citizen location data is sensitive.** Location will only be sent to the
  backend when a citizen action requires it (e.g. sending an SOS or requesting
  a route) — never collected or transmitted silently.
- **All input validation happens server-side.** Frontend forms may add basic
  UX validation later, but the backend is the source of truth.

## Responsible AI

RESQNET is a **decision-support platform**. It is designed to assist citizens
and responders with information — it does not replace official disaster
management authorities, emergency services, or human judgment in a crisis. Any
AI-generated risk assessment will be presented as an aid to decision-making,
not a certainty.

## Limitations

This repository is **frontend scaffolding only**:

- No backend (Node/Express) exists yet — API calls will fail until one is built.
- No real disaster, flood-risk, or satellite data is integrated; the map and
  risk layers use small placeholder datasets.
- Real routing / safe-route calculation is not implemented.
- No verified medical content has been populated yet.
- Authentication uses the Express/Prisma backend with separate Citizen and Rescue Team login/registration flows.
- The AI/GIS service (Python/FastAPI) does not exist yet.

## Roadmap

```text
Authentication
→ Disaster Map
→ SOS
→ Shelters
→ Routing
→ Medical Information
→ Rescue Dashboard
→ Backend Integration
→ Realtime
→ AI/GIS integration
```

## SIH context

RESQNET is being developed as an internal project for Smart India Hackathon,
by a student team, with the explicit goal of a maintainable, incrementally
delivered codebase rather than a one-shot demo build.
