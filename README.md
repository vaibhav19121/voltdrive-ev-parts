# VoltDrive EV Parts: storefront and admin

React 19 + TypeScript + Vite. TanStack Query for server state, Zustand for client state, shadcn/ui, Recharts.
The code is organised by feature (`src/features/*`). See `ev-commerce-feature-based-architecture.md` for the
architecture and `IMPLEMENTATION_PLAN.md` for the plan this code follows.

## Run

```bash
npm install
cp .env.example .env.local     # then edit as needed
npm run dev                    # http://localhost:5173
```

### Mocks or the real backend, feature by feature

The in-browser mock API (MSW, `src/mocks`) can answer some features while the Spring Boot backend answers the rest.
`VITE_MOCKED_FEATURES` decides which:

| Value | Effect |
| ----- | ------ |
| `all` | Everything mocked; no backend needed. Demo accounts are shown on the sign-in page (password `Password@123`). |
| `none` | Everything goes to the backend through the Vite proxy (`/api` → `VITE_API_PROXY_TARGET`, default `http://localhost:8080`). |
| `chat,admin-analytics` | Only those features are mocked. |

Feature names: `auth`, `catalog`, `cart`, `orders`, `account`, `service`, `chat`, `admin-dashboard`, `admin-users`,
`admin-products`, `admin-orders`, `admin-appointments`, `admin-analytics`.

When `auth` is real but another feature is mocked, the mock trusts the backend's JWT for identity (development only).
Mock data lives in `localStorage`; clear the site data to reset it.

The backend has no demo users. Sign up for a customer account, and set `ADMIN_EMAIL` / `ADMIN_PASSWORD` on the
backend to create the first admin (see `../RUN.md`).

## Scripts

| Command | What it does |
| ------- | ------------ |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Type-check and build to `dist/` |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest): URL params, formatting, mock switch |

## Deploying

`vercel.json` serves the SPA. Add a Vercel rewrite from `/api/*` to the backend's public URL and keep
`VITE_API_BASE_URL=/api`: the API then stays same-origin, so the `SameSite=Strict` refresh cookie works and no CORS
setup is needed. (Pointing `VITE_API_BASE_URL` at another origin would need CORS on the backend and a `SameSite=None`
cookie.)
