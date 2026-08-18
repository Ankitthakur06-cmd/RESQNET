# RESQNET Final Project

This archive contains the complete RESQNET project with the requested citizen and rescue-team features.

## Structure
- `client/` — Vite/React frontend
- `server/` — Express/Prisma backend

## Run locally

### Server
```bash
cd server
npm ci
npx prisma generate
npm test
npm run typecheck
npm run build
```

### Client
```bash
cd client
npm ci
npm run build
npm run lint
```

The client uses the existing `.env.example` files for configuration. Do not copy `node_modules` between machines; run `npm ci` in each folder.

## Included requested features
- Existing teammate map UI and navigation route rendering
- Shelter data matching the map's shelter dataset
- Nearest-shelter dashboard panel and route status
- Disaster medical guide with source/provenance information
- Rescue-team dashboard integration
- Existing SOS/auth/Prisma functionality
