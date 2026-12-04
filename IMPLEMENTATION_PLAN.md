# VoltDrive — Implementation Plan

Plan for finishing the app described in `ev-commerce-feature-based-architecture.md`, based on what the
two codebases contain as of 2026-12-03.

## Status (2026-12-03)

Phases 0–8 are implemented on the backend, with 40 integration tests (`./mvnw test`, H2). Every frontend feature can
now switch from mocks to the backend one at a time with `VITE_MOCKED_FEATURES` (see the frontend README).
Phase 9 is partly done: login, sign-up and checkout rate limits, Vitest unit tests (`npm test`), and the docs.

How the build differs from this plan:
- Tests use H2 in PostgreSQL mode, not Testcontainers (Docker wasn't available). Flyway is still deferred (`ddl-auto=update`; `SchemaFixups` drops stale enum check constraints).
- The store chat uses its own `ChatSession` table (guests allowed, no transcripts stored), not the PDF-chat conversation tables.
- Analytics has no conversion rate (no visit tracking yet).
- Payments use the simulator until a provider is chosen (`PAYMENT_SIMULATOR_ENABLED`).

Still open: Settings (needs a decision on what it holds), Playwright end-to-end tests, the Vercel `/api` rewrite
(needs the backend URL), Flyway, and the decisions in section 5.

## 1. Where things stand (at planning time)

**Frontend (`voltdrive-ev-parts/`)** — mostly built. Almost every feature in the architecture doc
exists as working pages, hooks, and API modules, but they run against **MSW mocks**
(`VITE_ENABLE_MOCKS=true`, handlers in `src/mocks/handlers/`), not the Spring backend.

| Area | Frontend status |
|---|---|
| Auth, layouts, route guards | Done |
| Home, catalog, product details, shortlist/compare | Done |
| Cart, checkout, payment dialog, my orders | Done (mocked) |
| Account/profile | Done (mocked) |
| Service booking, my appointments, reschedule | Done (mocked) |
| Chatbot | Done (mocked rules engine in `src/mocks/chatbot/engine.ts`) |
| Admin dashboard, users, products, orders, appointments | Done (mocked) |
| Admin **analytics** | Placeholder page |
| Admin **settings** | Placeholder page |
| Tests | None |

**Backend (Spring Boot, `src/main/java/com/app/ecom/`)** — early. What exists:

| Endpoint | Status |
|---|---|
| `POST /api/auth/register`, `/login`, `/refresh`, `/logout`, `GET /api/auth/me` | Done, refresh token in an HttpOnly cookie |
| `GET /api/products`, `GET /api/products/{id}` | Done |
| `GET /api/admin/users`, `PATCH /api/admin/users/{id}/role` | Done |
| `/api/ai/*` (PDF upload + RAG chat, pgvector) | Done, but not the chatbot contract the UI uses |

The backend already returns raw bodies, not the `ApiResponse` wrapper, so it matches the frontend's
style. Keep doing that.

**So the remaining work is mostly backend:** implement the contract the MSW handlers define, then turn
mocks off one feature at a time.

## 2. Gaps to close before feature work

1. **The MSW handlers are the API spec.** Every request/response type is in each feature's
   `types/*.types.ts`, and the behavior (validation, status codes, pricing) is in `src/mocks/`. Build
   each Spring endpoint to match. Where the backend needs a different shape, change the frontend types
   and the mock together.
2. **Error shape.** The frontend expects `{ message, code?, fieldErrors? }` (`shared/types/api.types.ts`).
   `GlobalExceptionHandler` returns `ApiResponse.error(...)`, which has `message` but no `fieldErrors`,
   and does not handle `MethodArgumentNotValidException`. Add one `ApiError` record and handlers for
   validation (400 with `fieldErrors`), 401, 403, 404, 409 (conflicts: stock, slot taken, bad status
   transition).
3. **Pagination shape.** The frontend uses `Paginated<T> = { items, page, pageSize, total }`. The
   backend `PageResponse` uses `content / pageNumber / totalElements` and is 0-based. Pick one (use the
   frontend shape, 1-based `page`) and use it on every list endpoint.
4. **Per-feature mock switch.** Today mocks are all on or all off. Add `VITE_MOCKED_FEATURES`
   (e.g. `cart,orders,service`) and register only those handler groups in `src/mocks/handlers/index.ts`.
   Unmocked requests already pass through (`onUnhandledFrame: 'bypass'`). This lets each phase below go
   live on its own.
5. **Dev proxy.** `vite.config.ts` has no proxy. Add `server.proxy['/api'] → http://localhost:8080`
   so requests are same-origin and the refresh cookie works without CORS changes.
6. **Production routing.** `vercel.json` sends everything to `index.html`. Add a rewrite for
   `/api/(.*)` to the deployed backend before the SPA fallback, or set `VITE_API_BASE_URL` and enable
   CORS with credentials on the backend.
7. **Update the architecture doc.** It describes a *vehicle* store (`/vehicles`, `VehicleCard`); the
   app sells *EV parts* (`/products`, `ProductCard`). It also leaves out endpoints the UI uses: cart
   items and promo codes, payments, appointment reschedule, `service-types`, `admin/dashboard`,
   `auth/forgot-password`, and the shortlist feature.

## 3. Phases

Each phase is done when its feature is removed from `VITE_MOCKED_FEATURES` and the pages work
against Spring, with backend tests passing.

### Phase 0: Foundations (gaps 1–6 above)
- `ApiError` + exception handlers, `Paginated<T>` DTO, per-feature mock switch, Vite proxy.
- Testcontainers (Postgres + pgvector) for backend integration tests.
- Flyway migrations, if the schema is still created by `ddl-auto`. Every phase below adds tables.

### Phase 1: Auth, catalog, admin users go live
- Check `AuthResponse`/`UserResponse` against `features/auth/types` (`user`, `accessToken`, `role`, `phone`, `createdAt`).
- Check catalog query params against `catalog-params.ts` and the response against `ProductListResponse`.
- Add `GET /api/admin/users/{id}` and `PATCH /api/admin/users/{id}/status`.
- Add an `audit_log` table and write to it on role and status changes. Later phases reuse it.
- `POST /api/auth/forgot-password`: always return 200 so it doesn't reveal which emails exist. Sending the email can wait.
- Turn off mocks: `auth`, `catalog`, `admin-users`.

### Phase 2: Account and admin products
- `GET/PATCH /api/users/me`.
- `GET/POST /api/admin/products`, `GET/PATCH/DELETE /api/admin/products/{id}`. Delete archives the product (sets a status); it never deletes the row, because orders reference it.
- Server-side validation that matches `product-admin.schema.ts`.
- Image upload: a multipart endpoint with type and size checks, storing to local disk now and S3 (or similar) later.
- Turn off mocks: `account`, `admin-products`.

### Phase 3: Cart
- `cart` and `cart_line` tables, one cart per user.
- `GET /api/cart`, `POST /api/cart/items`, `PATCH/DELETE /api/cart/items/{lineId}`, `PUT/DELETE /api/cart/promo`.
- A `PricingService` ported from `src/mocks/pricing.ts` (subtotal, discount, tax, delivery). The server's totals are the real ones.
- Decide about guest carts: either require login (simplest) or merge a guest cart when the user logs in.
- Turn off mocks: `cart`.

### Phase 4: Orders and payments
- `orders`, `order_line` (copies of price and name at purchase time), `order_status_history`.
- Payment status and fulfillment status are separate enums. Allowed status changes are defined in one state machine on the server.
- `POST /api/orders`: re-price the cart, check and reserve stock in one transaction (`SELECT … FOR UPDATE` or an optimistic version column), then create a payment session.
- `POST /api/payments/{sessionId}/simulate` and `POST /api/orders/{id}/payment` keep the current simulated flow. A real provider (Razorpay or Stripe) comes later, with its **webhook** deciding when an order is paid.
- `GET /api/orders/{id}` and `GET /api/users/me/orders`: a user can only read their own orders.
- Turn off mocks: `orders`.

### Phase 5: Admin orders and dashboard
- `GET /api/admin/orders` (filters: order number, customer, date, payment status, fulfillment status), `GET /api/admin/orders/{id}`, and `PATCH /api/admin/orders/{id}/status` (only changes the state machine allows, written to the audit log).
- `GET /api/admin/dashboard`: totals computed with SQL queries, matching `dashboard.types.ts`.
- Turn off mocks: `admin-orders`, `admin-dashboard`.

### Phase 6: Service booking
- `service_type`, `service_center` (opening hours, number of bays), `appointment`.
- `GET /api/service-types`, `GET /api/service-centers`, and `GET /api/service-centers/{id}/slots?date=` (computed from hours, bays, and existing bookings).
- `POST /api/appointments` must make double booking impossible in the database: a unique constraint on `(center_id, slot_start, bay_no)`, or a per-slot count updated under a row lock. Return 409 if the slot was taken, and the UI refetches the slots.
- `GET /api/appointments/me`, `PATCH …/cancel`, `PATCH …/reschedule`, with the cutoff rules enforced on the server.
- `GET /api/admin/appointments` and `PATCH /api/admin/appointments/{id}/status`. Consider adding a `SERVICE_STAFF` role, which the route table already expects.
- Turn off mocks: `service`, `admin-appointments`.

### Phase 7: Chatbot
- Implement `POST /api/chat/sessions` and `POST /api/chat/sessions/{id}/messages` on top of the existing `Conversation`, `ChatMessage`, and `AiService`.
- The response must use the message and block types in `features/chatbot/types/chat.types.ts`, which `ChatBlocks.tsx` renders (product cards, suggestions, and so on).
- Step 1: FAQ and product questions. Index the product catalog and policy documents into pgvector next to the PDF pipeline.
- Step 2: tools the model can call: product search, order status, and slot lookup. Order and appointment tools only work for signed-in users and only return that user's data.
- Keep model keys on the server, rate-limit the endpoint, show text only, and never render HTML from the model. Offer a "talk to a human" fallback.
- Turn off mocks: `chat`. The MSW setup is now unused in production and can stay as a development option.

### Phase 8: Analytics and settings (new on both sides)
- Backend: `GET /api/admin/analytics/overview|revenue|products|customers?from=&to=&category=`, computed by SQL, with metric definitions documented in one place.
- Frontend: replace `AnalyticsPage` with `RevenueTrendChart`, `OrderMetrics`, `CustomerGrowthChart`, and `ProductPerformanceTable`, keeping the date range in the URL.
- Settings: decide what admins can actually configure (tax rate, delivery fee, promo codes, store info) before building it. Otherwise remove the page from the nav.

### Phase 9: Hardening
- Tests:
  - backend: integration tests per controller, plus focused tests for pricing, the order state machine, and slot booking under concurrent requests;
  - frontend: Vitest + Testing Library, reusing the MSW handlers;
  - end to end: Playwright for login → cart → checkout and for booking a service.
- Rate-limit login, checkout, booking, and chat.
- Review access: every `/api/admin/**` endpoint requires the right role, and every `/me` or `{id}` endpoint checks who owns the record.
- Structured logs, error monitoring on both sides, an accessibility pass, and a bundle-size check (admin routes are already lazy-loaded).
- Replace the template `README.md` with setup, environment variables, and how to switch mocks on and off.

## 4. Suggested order and size

| Phase | Main work | Rough size |
|---|---|---|
| 0 Foundations | both sides | S |
| 1 Auth/catalog/users | backend | S |
| 2 Account + admin products | backend | M |
| 3 Cart | backend | M |
| 4 Orders + payments | backend | L |
| 5 Admin orders + dashboard | backend | M |
| 6 Service booking | backend | L |
| 7 Chatbot | backend | L |
| 8 Analytics + settings | both sides | M |
| 9 Hardening | both sides | M, ongoing |

Phases 2 and 6 don't depend on 3–5 and can run in parallel if two people are working.

## 5. Decisions needed

1. Should a guest be able to keep a cart, or does adding to cart require login?
2. Which payment provider, and when does the simulated flow get replaced?
3. Should there be a separate `SERVICE_STAFF` role, or do admins handle appointments?
4. Do the backend and frontend stay in one repository (the frontend currently has its own `.git` inside the backend repo), or become two repositories / a monorepo?
5. What goes on the Settings page, if anything?
