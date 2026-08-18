# RESQNET Backend — Phase B1: Authentication Foundation

Node/Express backend implementing **only** the authentication flow the
existing frontend already expects. No SOS, shelters, disaster, medical,
routing, or GIS endpoints — those are explicitly out of scope for this phase.

## Stack

- **Express** (TypeScript, ESM/NodeNext)
- **PostgreSQL + Prisma** (`prisma/schema.prisma`)
- **JWT** (`jsonwebtoken`) for stateless auth
- **bcryptjs** for password hashing
- **zod** for request validation
- **vitest + supertest** for tests

## API contract (matches the existing frontend exactly)

Base path: `/api` (matches `VITE_API_BASE_URL=http://localhost:5000/api`
in `client/.env.example`). `GET /health` is the one exception and lives at
the root, not under `/api`.

| Method | Path                | Auth   | Notes                                      |
| ------ | ------------------- | ------ | ------------------------------------------- |
| GET    | `/health`            | none   | Process + DB status                         |
| POST   | `/api/auth/register` | none   | Always creates a `CITIZEN` account          |
| POST   | `/api/auth/register/rescue` | none | Creates a `RESCUE_TEAM` account with a unique Team Number |
| POST   | `/api/auth/login`          | none   | Citizen-compatible login contract |
| POST   | `/api/auth/login/citizen`  | none   | Citizen-only login |
| POST   | `/api/auth/login/rescue`   | none   | Rescue-only login; requires Team Number |
| GET    | `/api/me`             | Bearer | Used by `authStore.restoreSession()`        |
| POST   | `/api/auth/logout`   | none   | Stateless no-op (see below)                 |

### Success envelope (matches `BackendEnvelope<T>` in `client/src/types/api.types.ts`)

```json
{ "success": true, "data": { }, "requestId": "…", "timestamp": "…" }
```

### Error envelope

The frontend's Axios interceptor (`toApiError` in `client/src/api/apiClient.ts`)
reads `code` and `message` **directly off the response body**, not nested —
so error responses use a flat shape instead of the success envelope:

```json
{ "success": false, "code": "INVALID_CREDENTIALS", "message": "Invalid email or password.", "requestId": "…", "timestamp": "…" }
```

### Register / Login response body (`AuthResponse`)

```json
{
  "user": { "id": "…", "name": "…", "email": "…", "role": "CITIZEN", "phone": "…", "createdAt": "…" },
  "token": "eyJhbGciOi..."
}
```

## Role handling

Citizen registration and rescue-team registration are separate endpoints.

- `POST /api/auth/register` always creates `CITIZEN`.
- `POST /api/auth/register/rescue` always creates `RESCUE_TEAM` and requires a unique `teamNumber`.
- `POST /api/auth/login/citizen` only authenticates `CITIZEN` accounts.
- `POST /api/auth/login/rescue` only authenticates `RESCUE_TEAM` accounts and requires the stored Team Number to match.
- The Team Number is stored on the user record and is unique.
- There is no role selector in either registration form.

The existing `POST /api/auth/login` is retained as a citizen-compatible endpoint for backwards compatibility; the current UI uses the dedicated citizen/rescue login endpoints.

## Logout design

JWTs are stateless in this phase — there is no server-side session or
token blocklist. `POST /api/auth/logout` always returns success; it exists
so the frontend has a symmetric call to make, but the frontend already
does the actual logout work itself: `authStore.logout()` clears
`localStorage` and resets Zustand state regardless of what this endpoint
returns. This is a documented
choice, not a placeholder for missing revocation logic.

## Environment variables

See `.env.example`. Required: `DATABASE_URL`, `JWT_SECRET`,
No rescue registration code is required. Rescue self-registration uses a unique Team Number. Also:
`JWT_EXPIRES_IN` (default `7d`), `PORT` (default `5000`, must match
`VITE_API_BASE_URL`'s port), `CORS_ORIGIN` (default
`http://localhost:5173`, must match the Vite dev server origin).

## Local setup

```bash
cd server
npm install
cp .env.example .env
# point DATABASE_URL at a real Postgres instance, then:
npx prisma migrate dev --name init
npm run dev      # http://localhost:5000
```

```bash
npm run typecheck
npm test          # point DATABASE_URL at a disposable test DB first —
                   # tests truncate the users table between cases
npm run build
```

## Project structure

```text
server/
├── src/
│   ├── config/       env.ts (typed env access), prisma.ts (client singleton)
│   ├── middleware/    authenticate, requireRole, validate, errorHandler
│   ├── controllers/   authController — thin, delegates to services
│   ├── services/      authService — hashing, JWT issuance, Prisma queries
│   ├── routes/        authRoutes, healthRoutes, index (mounting)
│   ├── types/         auth.types.ts, express.d.ts (Request augmentation)
│   ├── utils/         AppError, responseEnvelope, validation (zod schemas)
│   ├── app.ts          Express app assembly
│   └── server.ts       entrypoint
├── prisma/schema.prisma
├── scripts/createRescueUser.ts   (dev-only RESCUE_TEAM provisioning)
├── tests/auth.test.ts
```

## Middleware reuse

`authenticate` verifies the JWT and attaches `req.auth = { sub, role }`.
`requireRole(role)` is a small factory built for later, role-gated routes
(SOS, rescue dashboard, etc. — not part of this phase) so those don't
duplicate the check. Only `authenticate` is actually wired to a route
(`GET /me`) in this phase, per the Phase B1 spec ("only authentication
infrastructure is required").

## Security notes

- Passwords hashed with bcrypt (cost factor 12), never stored or returned
  in plaintext.
- JWT payload carries only `{ sub, role }` — no email, name, or other PII.
- Login returns a generic "Invalid email or password" for both a wrong
  password and a nonexistent email — never reveals which.
- `passwordHash` is never included in any response (`toPublicUser` in
  `authService.ts` is the one place a Prisma `User` is turned into the
  wire `PublicUser` shape).
- CORS restricted to `CORS_ORIGIN`, not `*`.
- All error responses are JSON — `notFoundHandler` and `errorHandler`
  never let Express fall back to an HTML error page.
- Reminder from the client README, unchanged by this phase: **frontend
  role/route guards are UX only; this backend is the real authorization
  boundary.**

## Known limitations (Phase B1 scope)

- No token revocation/refresh — logout is client-side only.
- No email verification, password reset, or rate limiting yet.
- Rescue-team registration is self-service and requires a unique Team Number.
- No SOS, shelter, disaster, medical, routing, or GIS endpoints (by design
  — explicitly deferred to later phases per the roadmap in the client
  README).
