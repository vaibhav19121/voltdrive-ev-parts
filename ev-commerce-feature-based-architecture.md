# EV E-commerce Web App — Feature-Based React Folder Structure

A scalable frontend architecture for an electric-vehicle (EV) parts and accessories store with a customer storefront, admin panel, product and order management, user management, analytics, customer chatbot, and service appointment booking.

## 1. Recommended stack

| Area | Recommendation | Purpose |
|---|---|---|
| Framework | React + TypeScript + Vite | Fast SPA development with type safety |
| Routing | React Router | Public, customer, and admin routes |
| UI | Tailwind CSS + shadcn/ui | Accessible, composable UI components |
| Server state | TanStack Query | API fetching, caching, mutations, pagination |
| Client state | Zustand | Cart drawer, UI preferences, temporary client state |
| Forms | React Hook Form + Zod | Form state and validation |
| Charts | Recharts | Admin analytics dashboards |
| Tables | TanStack Table | Product, order, and user data tables |
| HTTP | Axios (or fetch wrapper) | Centralized API client |
| Icons | Lucide React | Consistent iconography |
| Date handling | date-fns | Appointment and order dates |

**Architecture principle:** organize code by business feature, not by file type alone. Keep feature-specific components, hooks, schemas, API functions, and types together. Put only genuinely shared code in `shared/`.

## 2. Proposed folder structure

```text
ev-commerce/
├── public/
│   ├── images/
│   ├── icons/
│   └── favicon.svg
│
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── router/
│   │   │   ├── index.tsx
│   │   │   ├── paths.ts
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── RoleRoute.tsx
│   │   ├── providers/
│   │   │   ├── QueryProvider.tsx
│   │   │   ├── ThemeProvider.tsx
│   │   │   └── AuthProvider.tsx
│   │   └── config/
│   │       ├── env.ts
│   │       └── constants.ts
│   │
│   ├── layouts/
│   │   ├── StoreLayout/
│   │   │   ├── StoreLayout.tsx
│   │   │   ├── StoreHeader.tsx
│   │   │   ├── StoreFooter.tsx
│   │   │   └── StoreNavigation.tsx
│   │   ├── AccountLayout/
│   │   │   └── AccountLayout.tsx
│   │   └── AdminLayout/
│   │       ├── AdminLayout.tsx
│   │       ├── AdminSidebar.tsx
│   │       ├── AdminHeader.tsx
│   │       └── AdminBreadcrumbs.tsx
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── api/auth.api.ts
│   │   │   ├── components/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── RegisterForm.tsx
│   │   │   │   └── ForgotPasswordForm.tsx
│   │   │   ├── hooks/useAuth.ts
│   │   │   ├── schemas/auth.schema.ts
│   │   │   ├── types/auth.types.ts
│   │   │   └── pages/
│   │   │       ├── LoginPage.tsx
│   │   │       └── RegisterPage.tsx
│   │   │
│   │   ├── home/
│   │   │   ├── components/
│   │   │   │   ├── HeroSection.tsx
│   │   │   │   ├── ProductRail.tsx
│   │   │   │   └── BenefitsSection.tsx
│   │   │   └── pages/HomePage.tsx
│   │   │
│   │   ├── catalog/
│   │   │   ├── api/catalog.api.ts
│   │   │   ├── components/
│   │   │   │   ├── ProductCard.tsx
│   │   │   │   ├── ProductGrid.tsx
│   │   │   │   ├── CatalogFilters.tsx
│   │   │   │   └── SortSelect.tsx
│   │   │   ├── hooks/useProducts.ts
│   │   │   ├── types/catalog.types.ts
│   │   │   └── pages/CatalogPage.tsx
│   │   │
│   │   ├── product-details/
│   │   │   ├── api/product-details.api.ts
│   │   │   ├── components/
│   │   │   │   ├── ProductGallery.tsx
│   │   │   │   ├── ProductSpecifications.tsx
│   │   │   │   ├── BatteryAndRange.tsx
│   │   │   │   ├── ChargingInformation.tsx
│   │   │   │   └── ProductOverview.tsx
│   │   │   ├── hooks/useProduct.ts
│   │   │   └── pages/ProductDetailsPage.tsx
│   │   │
│   │   ├── cart/
│   │   │   ├── components/CartItem.tsx
│   │   │   ├── components/CartSummary.tsx
│   │   │   ├── store/cart.store.ts
│   │   │   ├── types/cart.types.ts
│   │   │   └── pages/CartPage.tsx
│   │   │
│   │   ├── checkout/
│   │   │   ├── api/checkout.api.ts
│   │   │   ├── components/
│   │   │   │   ├── AddressForm.tsx
│   │   │   │   ├── PaymentMethod.tsx
│   │   │   │   └── CheckoutSummary.tsx
│   │   │   ├── schemas/checkout.schema.ts
│   │   │   └── pages/CheckoutPage.tsx
│   │   │
│   │   ├── orders/
│   │   │   ├── api/orders.api.ts
│   │   │   ├── components/
│   │   │   │   ├── OrderCard.tsx
│   │   │   │   ├── OrderStatus.tsx
│   │   │   │   └── OrderTimeline.tsx
│   │   │   ├── hooks/useOrders.ts
│   │   │   ├── types/order.types.ts
│   │   │   └── pages/
│   │   │       ├── MyOrdersPage.tsx
│   │   │       └── OrderDetailsPage.tsx
│   │   │
│   │   ├── account/
│   │   │   ├── api/account.api.ts
│   │   │   ├── components/ProfileForm.tsx
│   │   │   └── pages/AccountPage.tsx
│   │   │
│   │   ├── service-booking/
│   │   │   ├── api/service-booking.api.ts
│   │   │   ├── components/
│   │   │   │   ├── ServiceTypeSelector.tsx
│   │   │   │   ├── ServiceCenterSelector.tsx
│   │   │   │   ├── AppointmentCalendar.tsx
│   │   │   │   ├── TimeSlotPicker.tsx
│   │   │   │   └── BookingConfirmation.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useServiceCenters.ts
│   │   │   │   └── useAvailableSlots.ts
│   │   │   ├── schemas/appointment.schema.ts
│   │   │   ├── types/appointment.types.ts
│   │   │   └── pages/
│   │   │       ├── BookServicePage.tsx
│   │   │       └── MyAppointmentsPage.tsx
│   │   │
│   │   ├── chatbot/
│   │   │   ├── api/chatbot.api.ts
│   │   │   ├── components/
│   │   │   │   ├── ChatLauncher.tsx
│   │   │   │   ├── ChatWindow.tsx
│   │   │   │   ├── MessageList.tsx
│   │   │   │   ├── MessageBubble.tsx
│   │   │   │   ├── ChatInput.tsx
│   │   │   │   └── SuggestedQuestions.tsx
│   │   │   ├── hooks/useChat.ts
│   │   │   ├── types/chat.types.ts
│   │   │   └── store/chat.store.ts
│   │   │
│   │   └── admin/
│   │       ├── dashboard/
│   │       │   ├── api/dashboard.api.ts
│   │       │   ├── components/
│   │       │   │   ├── RevenueCard.tsx
│   │       │   │   ├── OrdersOverviewChart.tsx
│   │       │   │   ├── SalesByProductChart.tsx
│   │       │   │   └── RecentOrdersTable.tsx
│   │       │   └── pages/DashboardPage.tsx
│   │       │
│   │       ├── users/
│   │       │   ├── api/users.api.ts
│   │       │   ├── components/
│   │       │   │   ├── UsersTable.tsx
│   │       │   │   ├── UserDetailsSheet.tsx
│   │       │   │   └── UserStatusDialog.tsx
│   │       │   ├── hooks/useAdminUsers.ts
│   │       │   ├── types/user-admin.types.ts
│   │       │   └── pages/
│   │       │       ├── UsersPage.tsx
│   │       │       └── UserDetailsPage.tsx
│   │       │
│   │       ├── products/
│   │       │   ├── api/admin-products.api.ts
│   │       │   ├── components/
│   │       │   │   ├── ProductsTable.tsx
│   │       │   │   ├── ProductForm.tsx
│   │       │   │   ├── ProductImageUploader.tsx
│   │       │   │   └── ProductStatusBadge.tsx
│   │       │   ├── schemas/product-admin.schema.ts
│   │       │   └── pages/
│   │       │       ├── ProductsPage.tsx
│   │       │       ├── CreateProductPage.tsx
│   │       │       └── EditProductPage.tsx
│   │       │
│   │       ├── orders/
│   │       │   ├── api/admin-orders.api.ts
│   │       │   ├── components/
│   │       │   │   ├── OrdersTable.tsx
│   │       │   │   ├── OrderDetailsPanel.tsx
│   │       │   │   └── UpdateOrderStatusDialog.tsx
│   │       │   └── pages/
│   │       │       ├── OrdersPage.tsx
│   │       │       └── OrderDetailsPage.tsx
│   │       │
│   │       ├── appointments/
│   │       │   ├── api/admin-appointments.api.ts
│   │       │   ├── components/
│   │       │   │   ├── AppointmentsTable.tsx
│   │       │   │   └── AppointmentStatusDialog.tsx
│   │       │   └── pages/AppointmentsPage.tsx
│   │       │
│   │       ├── analytics/
│   │       │   ├── api/analytics.api.ts
│   │       │   ├── components/
│   │       │   │   ├── RevenueTrendChart.tsx
│   │       │   │   ├── OrderMetrics.tsx
│   │       │   │   ├── CustomerGrowthChart.tsx
│   │       │   │   └── ProductPerformanceTable.tsx
│   │       │   └── pages/AnalyticsPage.tsx
│   │       │
│   │       └── settings/
│   │           ├── api/admin-settings.api.ts
│   │           └── pages/SettingsPage.tsx
│   │
│   ├── shared/
│   │   ├── components/
│   │   │   ├── ui/                 # shadcn/ui components
│   │   │   ├── DataTable/
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorState.tsx
│   │   │   ├── LoadingState.tsx
│   │   │   └── PageHeader.tsx
│   │   ├── hooks/
│   │   │   ├── useDebounce.ts
│   │   │   └── useMediaQuery.ts
│   │   ├── lib/
│   │   │   ├── api-client.ts
│   │   │   ├── query-client.ts
│   │   │   ├── utils.ts             # shadcn cn() utility
│   │   │   └── formatters.ts
│   │   ├── types/
│   │   │   ├── api.types.ts
│   │   │   └── common.types.ts
│   │   └── constants/
│   │       └── query-keys.ts
│   │
│   ├── assets/
│   │   ├── images/
│   │   └── fonts/
│   │
│   └── styles/
│       └── globals.css
│
├── .env.example
├── components.json
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

> The tree shows representative files, not a requirement to create every file on day one. Add files when a feature needs them. Avoid empty folders and one-line wrapper files that add no value.

## 3. Route design

Suggested route map:

| Route | Access | Feature |
|---|---|---|
| `/` | Public | Home |
| `/products` | Public | Product catalogue (EV parts, chargers, batteries, accessories) |
| `/products/:productId` | Public | Product details |
| `/favorites`, `/compare` | Public | Shortlist and side-by-side comparison (stored in the browser) |
| `/login`, `/register`, `/forgot-password` | Guest | Authentication |
| `/cart`, `/checkout` | Customer | Purchase flow |
| `/account` | Customer | Profile |
| `/account/orders` | Customer | Customer order history |
| `/account/orders/:orderId` | Customer | Order details |
| `/service/book` | Customer | Book a service |
| `/account/appointments` | Customer | Appointment history |
| `/admin` | Admin | Dashboard |
| `/admin/users`, `/admin/users/:userId` | Admin | User management |
| `/admin/products`, `/admin/products/new`, `/admin/products/:productId/edit` | Admin | Product management |
| `/admin/orders`, `/admin/orders/:orderId` | Admin | Order management |
| `/admin/appointments` | Admin / service staff | Appointment management |
| `/admin/analytics` | Admin / analyst | Analytics |
| `/admin/settings` | Admin | Platform settings |

Keep route definitions in `app/router`. Use nested routes for layouts. Do not rely on hiding admin links as security: the backend must enforce authorization for every admin API.

## 4. shadcn/ui component mapping

Install shadcn/ui and add only the components actually used. Suggested mapping:

| UI need | shadcn/ui components |
|---|---|
| Navigation | `button`, `dropdown-menu`, `navigation-menu`, `sheet` |
| Admin shell | `sidebar`, `separator`, `breadcrumb`, `tooltip` |
| Forms | `input`, `textarea`, `select`, `checkbox`, `radio-group`, `switch`, `form`, `label` |
| Data management | `table`, `badge`, `tabs`, `pagination`, `command` |
| Feedback | `dialog`, `alert-dialog`, `sonner`, `skeleton`, `progress` |
| Filters | `popover`, `calendar`, `select`, `slider` |
| Analytics | `card`, `tabs`; render charts with Recharts |
| Chatbot | `sheet` or `popover`, `scroll-area`, `avatar`, `button`, `textarea` |

Use shadcn/ui primitives as the base and compose feature-level components such as `ProductCard`, `UsersTable`, and `AppointmentCalendar`. Do not put business logic into the shared `ui/` directory.

## 5. Feature responsibilities

### Storefront and catalog
- Browse EVs by category, price, range, battery capacity, and availability.
- Search, sort, and filter with URL query parameters so results can be shared.
- Show specifications such as range, battery capacity, charging time, motor power, warranty, and variants.
- Display availability and delivery estimates from the backend rather than hardcoding them.

### Cart and checkout
- Support cart quantity and variant changes.
- Recalculate price, taxes, discounts, delivery, and totals on the server.
- Treat client-side totals as display estimates only.
- Create an order only after the payment/order workflow is confirmed by the backend.

### Admin user management
- Search, filter, paginate, and inspect users.
- Support activate/deactivate and role assignment only for authorized administrators.
- Record administrative changes in an audit log.
- Avoid exposing password hashes, tokens, or other credentials in admin responses.

### Admin product management
- Create, edit, archive, and publish products.
- Manage EV variants, images, specifications, inventory, pricing, and warranty information.
- Validate product data with Zod on the client and again on the server.
- Use server-side pagination, sorting, and filtering for large catalogs.

### Admin order management
- Search orders by order number, customer, date, payment status, and fulfillment status.
- View line items, payment state, delivery details, and status history.
- Use explicit, validated status transitions; do not let the client set arbitrary order states.
- Keep payment status separate from fulfillment status.

### Analytics
- Start with revenue, order count, average order value, customer growth, repeat-customer rate and best-selling products. (Conversion rate needs storefront visit tracking, which isn't collected yet.)
- Add date-range and product/category filters.
- Define metrics centrally with the backend/data team so dashboard totals match operational reports.
- Use aggregated API endpoints; do not download every order to the browser and calculate company-wide metrics there.

### Chatbot
- Provide a floating launcher on customer-facing pages.
- Support FAQs, product discovery, product/specification questions, order-status lookup, and service-booking guidance.
- Require authentication before showing personal order or appointment information.
- The frontend should call a backend chatbot endpoint; keep LLM/API secrets on the server.
- Render messages as text by default. Sanitize any supported rich content and never execute model-generated HTML.
- Provide human-support escalation and a clear fallback when the assistant cannot answer.

### Service appointment booking
- Let customers enter their vehicle details, then select a service type, service center, date, and available time slot.
- Fetch available slots from the server and revalidate availability when the user confirms.
- Prevent double booking with a server-side atomic reservation/constraint.
- Show booking confirmation, cancellation/rescheduling rules, and appointment history.
- Admin/service staff can view bookings and update allowed statuses.

## 6. Data flow and coding conventions

A typical feature should follow this direction:

```text
Page
 └── Feature components
      └── Feature hooks (TanStack Query)
           └── Feature API module
                └── shared/lib/api-client.ts
                     └── Backend API
```

Example feature layout:

```text
features/products/
├── api/products.api.ts
├── components/
│   ├── ProductCard.tsx
│   └── ProductFilters.tsx
├── hooks/useProducts.ts
├── schemas/product.schema.ts
├── types/product.types.ts
└── pages/ProductsPage.tsx
```

Conventions:
1. Use named exports for components and functions.
2. Keep API request/response types near the feature that owns them.
3. Use TanStack Query for remote data; do not duplicate API data in Zustand.
4. Use Zustand only for client-owned state such as cart UI state or chatbot panel visibility.
5. Centralize query keys and invalidate affected queries after mutations.
6. Keep forms in feature components and schemas; validate on both client and server.
7. Keep shared components domain-agnostic. A generic `DataTable` belongs in `shared`; an `OrdersTable` belongs in `features/admin/orders`.
8. Prefer URL state for catalog filters, pagination, and shareable dashboard filters.
9. Use route-level lazy loading for admin and other large feature areas.
10. Add loading, empty, error, and permission-denied states to every data-driven page.

## 7. API contract (as built)

The Spring Boot backend in the repository root implements these. Swagger UI (`/swagger-ui.html`) has the payloads.
Conventions: JSON bodies without a wrapper; errors are `{message, code?, fieldErrors?}` with dotted field paths
(`specs.0.label`); lists are `{items, page, pageSize, total}` with 1-based pages; ids are strings; enums are lowercase
snake_case. `POST /api/orders` and `POST /api/appointments` accept an `Idempotency-Key` header.

```text
Auth
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh            (HttpOnly rotating refresh cookie)
POST   /api/auth/logout
POST   /api/auth/forgot-password    (always 200; no email sending yet)
GET    /api/auth/me

Catalog
GET    /api/products
GET    /api/products/:productId

Cart and checkout
GET    /api/cart
POST   /api/cart/items
PATCH  /api/cart/items/:lineId
DELETE /api/cart/items/:lineId
PUT    /api/cart/promo
DELETE /api/cart/promo
POST   /api/orders
GET    /api/orders/:orderId
POST   /api/orders/:orderId/payment          (retry payment)
POST   /api/payments/:sessionId/simulate     (development payment simulator)

Customer
GET    /api/users/me
PATCH  /api/users/me
GET    /api/users/me/orders

Admin dashboard
GET    /api/admin/dashboard

Admin users
GET    /api/admin/users
GET    /api/admin/users/:userId
PATCH  /api/admin/users/:userId/status
PATCH  /api/admin/users/:userId/role

Admin products
GET    /api/admin/products
POST   /api/admin/products
GET    /api/admin/products/:productId
PATCH  /api/admin/products/:productId
DELETE /api/admin/products/:productId        (drafts that were never ordered)

Admin orders
GET    /api/admin/orders
GET    /api/admin/orders/:orderId
PATCH  /api/admin/orders/:orderId/status

Analytics (admin, analyst; ?from&to&category&interval=day|week|month)
GET    /api/admin/analytics/overview
GET    /api/admin/analytics/revenue
GET    /api/admin/analytics/products
GET    /api/admin/analytics/customers

Service appointments
GET    /api/service-types
GET    /api/service-centers
GET    /api/service-centers/:centerId/slots
POST   /api/appointments
GET    /api/appointments/me
PATCH  /api/appointments/:appointmentId/cancel
PATCH  /api/appointments/:appointmentId/reschedule
GET    /api/admin/appointments                (admin, service staff)
PATCH  /api/admin/appointments/:appointmentId/status

Chatbot (guests allowed)
POST   /api/chat/sessions
POST   /api/chat/sessions/:sessionId/messages
POST   /api/chat/sessions/:sessionId/messages/stream   (server-sent events: start, delta*, message)
```

## 8. Security and production considerations

- Enforce authentication, roles, and permissions on the backend. Frontend route guards are a UX layer, not a security boundary.
- Prefer secure, HttpOnly, SameSite cookies for session/refresh-token handling where supported by the backend architecture. Do not store long-lived secrets in localStorage.
- Apply authorization checks to every admin endpoint and every user-specific order/appointment endpoint.
- Validate and normalize input on the server; rate-limit login, checkout, appointment, and chatbot endpoints.
- Use payment-provider webhooks as the source of truth for payment confirmation.
- Use an audit trail for role changes, product changes, order status changes, and appointment administration.
- Protect image uploads with file type/size validation and server-side storage rules.
- Add error monitoring, structured logging, and analytics privacy controls.
- Do not send personal data, access tokens, or payment details to the chatbot model unless strictly required and appropriately protected.

## 9. Suggested implementation order

1. **Foundation:** Vite, TypeScript, Tailwind, shadcn/ui, router, providers, API client, error handling.
2. **Authentication and layouts:** customer login/register, protected routes, admin role guard, storefront/admin shells.
3. **Catalog:** vehicle listing, filters, product details, responsive layouts.
4. **Commerce:** cart, checkout, payment integration, customer order history.
5. **Admin core:** dashboard overview, product CRUD, order management, user management.
6. **Service booking:** service centers, slot availability, booking, customer history, admin scheduling.
7. **Chatbot:** FAQ first, then authenticated order lookup and booking assistance through controlled backend tools.
8. **Analytics and hardening:** validated metrics, access review, tests, monitoring, performance, accessibility.

## 10. Keep the architecture maintainable

Do not create a generic abstraction for every component or API call. Extract shared code only after a real reuse pattern appears. Keep business rules in feature/domain modules and enforce critical rules on the backend. This structure is intended to grow with the product without turning `components/`, `hooks/`, or `services/` into unstructured dumping grounds.

