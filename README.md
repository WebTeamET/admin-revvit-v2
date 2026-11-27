# Revvit Admin (`admin-revvit-v2`)

Admin portal for the **Revvit Vehicle Marketplace**, built with React 18, Vite 8, Tailwind CSS, TanStack React Query, and Zustand. The application manages vehicle inventory and auctions, dealers and users, onboarding/approval workflows, analytics and financial reporting, announcements, push notifications, and runtime platform configuration.

By default, the app runs in **Static Demo Mode** backed by an in-memory mock API and mock Socket.IO emitter, and switches to a live backend when `REACT_APP_STATIC_MODE=false`.

---

## Tech Stack

| Layer                      | Technologies                                                                                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core & Build**           | React 18 (`react`, `react-dom`), Vite 8 (`@vitejs/plugin-react`, custom `jsx-in-js` Oxc transform), `HashRouter` (`react-router-dom` v7)                                                  |
| **Server State & Caching** | TanStack React Query v5 (`@tanstack/react-query`)                                                                                                                                         |
| **Client State**           | Zustand v5 (`zustand`, `persist` middleware with `sessionStorage` TTL)                                                                                                                    |
| **Networking & Real-Time** | Axios (`axios`), Socket.IO Client (`socket.io-client`), Firebase Cloud Messaging (`firebase` v10 + service worker)                                                                        |
| **UI & Styling**           | Tailwind CSS v3, custom CSS layers (`src/styles/*`), `react-icons`, `react-data-table-component` v8, `react-select`, `react-datepicker`, `react-toastify`, `react-tippy`, `@fancyapps/ui` |
| **Forms & Rich Content**   | Formik + Yup, Quill v2 (`quill`), `dompurify`, `react-signature-canvas`                                                                                                                   |
| **Charts & Exports**       | Recharts v3 (`recharts`), `jspdf` + `jspdf-autotable`, vendored SheetJS (`vendor/xlsx-0.20.3.tgz`)                                                                                        |
| **Tooling & Quality**      | ESLint (flat config in `eslint.config.mjs`), Prettier, Husky, `lint-staged`                                                                                                               |

---

## Architecture Overview

```mermaid
flowchart TB
    Entry["src/index.js<br/>QueryProvider + App + ToastContainer"] --> Router["src/app/App.js<br/>HashRouter + Auth Guards"]
    Router -->|Unauthenticated| Login["PublicRoute -> /login"]
    Router -->|Authenticated| Layout["PrivateRoute -> DefaultLayout<br/>(Sidebar + Header + FCM Registration)"]

    Layout --> Features["src/features/* & src/pages/*"]
    Features --> Hooks["Shared Hooks<br/>(usePaginatedQuery, useOptions, useDebounce)"]
    Features --> Stores["Zustand Stores<br/>(authStore, vehicleStore, stepStore, *ListStore)"]
    Features --> FeatureAPI["Feature API Modules<br/>src/features/*/api/*Api.js"]

    FeatureAPI --> Clients["HTTP Clients<br/>src/api/client.js & authClient.js"]
    Layout & Features --> Socket["src/lib/socket.js"]
    Layout --> FCM["src/lib/firebase.js &<br/>public/firebase-messaging-sw.js"]

    Clients -->|REACT_APP_STATIC_MODE != 'false'| MockServer["src/api/mockServer.js<br/>(In-memory state from mockData.js)"]
    Clients -->|REACT_APP_STATIC_MODE == 'false'| LiveAPI["Live Backend<br/>REACT_APP_API_BASE_URL/api/v1/admin"]
    Socket -->|Static Mode| MockSocket["In-memory Socket Emitter"]
    Socket -->|Live Mode| LiveSocket["Socket.IO Server"]
```

### Architectural Boundaries (Enforced by ESLint)

`eslint.config.mjs` enforces strict layering rules via `no-restricted-imports`:

1. **Library Wrappers**: Components and feature code must import from internal wrappers rather than third-party packages directly:
   - Use `api` (`src/api/client.js` / `src/api/authClient.js`) instead of `axios`.
   - Use `lib/socket` instead of `socket.io-client`.
   - Use `lib/firebase` instead of `firebase/*`.
2. **API Isolation**: Direct imports of `api`, `api/client`, or `api/authClient` are restricted to `features/<name>/api/<name>Api.js`. Pages and UI components consume feature API modules rather than calling HTTP clients directly.
3. **Feature Isolation**: Each module under `src/features/<feature>/` may import its own internals and any other feature's `api/` module, but cannot import another feature's internal components, stores, or hooks.
4. **Absolute Path Aliases**: Both `jsconfig.json` (`baseUrl: "src"`) and `vite.config.mjs` map top-level `src/` subdirectories (`app`, `api`, `features`, `ui`, `components`, `hooks`, `lib`, `utils`, `constants`, `assets`, `styles`) as root import aliases.

---

## Directory Structure

```text
admin-revvit-v2/
├── public/
│   ├── firebase-messaging-sw.js   # FCM background push handler & notification click routing
│   ├── manifest.json / robots.txt
├── vendor/
│   └── xlsx-0.20.3.tgz            # Vendored XLSX package for spreadsheet exports
├── src/
│   ├── index.js                   # Root mount, QueryProvider, ToastContainer, global styles
│   ├── api/
│   │   ├── client.js              # Authenticated Axios client (Bearer token + 401 logout)
│   │   ├── authClient.js          # Unauthenticated /auth Axios client
│   │   ├── mockServer.js          # In-memory REST + mock socket handler for static mode
│   │   └── mockData.js            # Initial seed data for static demo mode
│   ├── app/
│   │   ├── App.js                 # Splash loader, HashRouter, PublicRoute / PrivateRoute
│   │   ├── layout/DefaultLayout.js# Shell (Sidebar, Header, scroll container, FCM token sync)
│   │   ├── pages/NotFoundPage.js  # 404 fallback
│   │   ├── providers/QueryProvider.js # React Query client configuration
│   │   └── router/
│   │       ├── index.js           # Lazy-loaded route definitions
│   │       └── guards/            # PrivateRoute & PublicRoute (cookie token check)
│   ├── features/                  # Domain-driven feature modules (api/, pages/, components/, store/, hooks/)
│   │   ├── announcements/         # Platform announcements CRUD
│   │   ├── auth/                  # Login & admin profile
│   │   ├── dashboard/             # Main admin dashboard (KPIs, revenue, charts, latest tables)
│   │   ├── notifications/         # Notification center & broadcast push notification sender
│   │   ├── reports/               # Tabular sales reports & XLSX export
│   │   ├── settings/              # Tax, terms, email templates, options, timeframes, fees,
│   │   │                          # maintenance mode, app version, and feature flags
│   │   ├── users/                 # Users, pending approvals, sellers/buyers, role switches,
│   │   │                          # share-inventory requests, user impersonation, multi-step onboarding
│   │   └── vehicles/              # Vehicle lifecycle queues, VIN decoder, 4-step add/edit wizard
│   ├── pages/                     # Extended analytics & reporting views (charts & exports)
│   │   ├── DealersGroupedByCode/  # Shared inventory dealer groups
│   │   ├── Home/views/            # Dashboard header with date range & CSV/PDF export actions
│   │   ├── User/Financials/       # Per-user Stripe financial breakdown
│   │   ├── sales-report/          # Sales analytics (monthly, weekly, region, makes, price segments)
│   │   ├── vehicle-report/        # Inventory analytics (age, mileage, fuel, year, model radar)
│   │   ├── top-sellers/           # Seller leaderboard, revenue share, avg days to sell
│   │   └── top-buyers/            # Buyer leaderboard, spending share, purchased makes
│   ├── components/                # Shared layout & domain-agnostic composite components
│   │   ├── Header/                # Top bar, notification bell dropdown, user menu & logout
│   │   ├── Sidebar/               # Collapsible navigation sidebar
│   │   ├── Custom/                # Announcement & signature confirmation modals
│   │   ├── SignatureComponent/    # Digital signature pad
│   │   ├── chart/                 # Recharts dashboard wrapper
│   │   └── filter-header/         # Analytics date range & export header
│   ├── ui/                        # Reusable UI primitives (Input, Select, Modal, Toast, etc.)
│   ├── hooks/                     # Shared hooks (usePaginatedQuery, useOptions, useDebounce, useScrollToTop)
│   ├── constants/                 # Query keys (queryKeys.js) and location options
│   ├── lib/                       # External service wrappers (firebase.js, socket.js)
│   ├── utils/                     # Cookies, restorable list store, expiring storage, exports, schemas
│   └── styles/                    # Base, typography, forms, buttons, auth, tables, component styles
├── vite.config.mjs                # Vite 8 config, JSX-in-.js transform, REACT_APP_ env prefix
├── eslint.config.mjs              # Flat ESLint + architectural boundary rules
└── tailwind.config.js             # Custom theme tokens and breakpoints
```

---

## Core Application Flows

### 1. Authentication & Session Flow

- **Route Guards**: `PrivateRoute` and `PublicRoute` (`src/app/router/guards/`) check the `Admintoken` cookie via `getToken()` (`src/utils/cookies.js`).
- **Static Demo Mode Auto-Auth**: When `REACT_APP_STATIC_MODE !== 'false'`, `getToken()` automatically provisions `demo-static-admin-token` unless the user explicitly logged out (`sessionStorage` flag `revvit_demo_logged_out`). The `/login` form also pre-populates demo credentials (`admin@revvit.ca` / `demo1234`).
- **Request & Expiry Handling**:
  - `axiosInterceptorInstance` (`src/api/client.js`) attaches `Authorization: Bearer <Admintoken>` to every request.
  - Any `401` response triggers `logoutUser()`, which disconnects the socket, removes `Admintoken`, and reloads the page.
- **Explicit Logout**: `DropdownUser` (`src/components/Header/DropdownUser.js`) unregisters the current browser's `deviceId` from push notifications (`notificationsApi.unregisterDevice`), calls `authApi.logout()`, clears `useAuthStore`, disconnects Socket.IO, clears `Admintoken`, and navigates to `/login`.
- **User Impersonation**: `loginAsUser` (`src/features/users/utils/loginAsUser.js`) requests an impersonation token for a user; in live mode it opens `${REACT_APP_APP_URL}/login?adminToken=...&token=...&role=...` in a new tab, while in static mode it displays an informational preview toast.

### 2. Static Mode vs. Live Backend Mode

Controlled by `REACT_APP_STATIC_MODE`:

- **Static Mode (default when unset or not `'false'`)**:
  - `client.js` uses a custom Axios `adapter` pointing to `handleMockRequest` (`src/api/mockServer.js`), and `authClient.js` delegates `POST` requests directly to `handleMockRequest`.
  - `mockServer.js` clones initial fixtures from `src/api/mockData.js` into in-memory state, supporting pagination, search, CRUD mutations, and simulated socket events.
  - `lib/socket.js` creates an in-memory event emitter wired to `mockServer.js`.
  - `lib/firebase.js` skips Firebase initialization and returns `'demo-static-fcm-token'`.
- **Live Mode (`REACT_APP_STATIC_MODE=false`)**:
  - HTTP requests target `${REACT_APP_API_BASE_URL}/api/v1/admin`.
  - Socket.IO connects to `REACT_APP_API_BASE_URL` with `{ token: getToken() }` auth handshake.
  - Firebase initializes and registers `/firebase-messaging-sw.js` for web push notifications.

### 3. Data Fetching, Caching & Restorable List State

- **React Query (`src/app/providers/QueryProvider.js`)**: Configured with `staleTime: 30_000`, `retry: 1`, and `refetchOnWindowFocus: false`. Cache keys are standardized in `src/constants/queryKeys.js`.
- **Reference Options (`src/hooks/useOptions.js`)**: Fetches grouped dropdown metadata (`country`, `province`, `fuelType`, `transmission`, `drivetrain`, `mileage`, `color`, etc.) once with `staleTime: Infinity`.
- **Paginated Tables & Back-Navigation Restoration (`src/hooks/usePaginatedQuery.js` + `src/utils/createRestorableListStore.js`)**:
  - Debounces search (`500ms`), preserves previous page data (`keepPreviousData`), and synchronizes search, page, page size, and sort order to an optional feature Zustand list store (`vehicleListStore`, `userListStore`, `announcementListStore`, `settingsListStore`).
  - Calling `armRestore(recordId)` before navigating to a detail/edit page captures page scroll (`[data-scroll-container="admin-main"]`) and table scroll offsets. On return within the 30-minute TTL (`RESTORE_TTL_MS`), it restores filters, scroll position, and smoothly scrolls to and highlights the previously selected row.

### 4. Multi-Step Domain Workflows

- **Vehicle Lifecycle & 4-Step Wizard**:
  - Inventory is segmented by status queues: `all`, `draft`, `parking`, `live`, `buy-it-now`, `scheduled`, `pending`, `closed`, and `sold`.
  - Adding or editing a vehicle (`VehicleAddPage` / `VehicleEditPage`) uses `useStepStore` (`src/features/vehicles/store/stepStore.js`) across 4 steps: **VIN Details** (decode & duplicate check) → **Vehicle Details** → **Vehicle Condition** → **Vehicle Images**.
  - Draft decoded VIN payload and wizard state persist in `useVehicleStore` (`src/features/vehicles/store/vehicleStore.js`) via `createExpiringStorage` (`sessionStorage`, 2-hour `DRAFT_TTL_MS`).
- **User Onboarding & Approvals**:
  - Supports user queues (`all`, `pending`, `seller`, `buyer`), **Role Switch Requests**, **Share Inventory Requests**, **Shared Inventories** (`DealersGroupedByCode`), dual-market toggles, and per-user Stripe **Financials**.
  - `UserAddPage` / `UserEditPage` step through **Personal Details** → **Dealer Details** → **Financial Details** (Buyer/Seller & Payment Contact).

### 5. Real-Time & Push Notifications

1. On entering `DefaultLayout`, `getFirebaseToken()` registers `/firebase-messaging-sw.js` (scope `/firebase-push-notification-scope`) and registers both the legacy token (`storeFcmToken`) and multi-device browser metadata (`registerDevice` with persistent `deviceId`).
2. `subscribeForegroundMessages` displays browser OS notifications while the tab is visible and navigates to `/notifications` on click; background pushes are handled by `public/firebase-messaging-sw.js`.
3. `DropdownNotification` and `NotificationListPage` subscribe to Socket.IO events (`notification_received`, `admin_all_notifications_read`, `admin_single_notifications_read`) to keep unread counts and notification feeds synchronized in real time.

### 6. Platform Controls & Reporting

- **Feature Flags (`/feature-flags`)**: Runtime feature toggles (e.g., `payment_contact`) fetched and mutated via React Query (`settingsApi.getFeatureFlags` / `toggleFeatureFlag`) with audit metadata (`updated_at`, `updated_by`).
- **System Config**: Offer & Launch-to-Buy timeframes, Default Buyer Fees, Tax configuration, Terms & Conditions, Email Templates (Quill editor), Options list management (with reordering), Maintenance mode banner/toggle, and App Version control.
- **Analytics & Exports**: Dashboard, Sales Reports (`/sales-report`, `/reports`), Car Reports (`/vehicle-report`), Top Sellers (`/top-sellers`), and Top Buyers (`/top-buyers`) powered by Recharts with CSV, PDF (`jsPDF` + `jspdf-autotable`), and Excel (`xlsx`) export support.

---

## Route Map

All routes below (except `/login`) are rendered inside `DefaultLayout` under `PrivateRoute`:

| Area                              | Routes                                                                                                                                                                                                                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Auth & Profile**                | `/login`, `/admin/profile`                                                                                                                                                                                                                                                                  |
| **Dashboard**                     | `/`                                                                                                                                                                                                                                                                                         |
| **Vehicles**                      | `/vehicle/all`, `/vehicle/draft`, `/vehicle/parking`, `/vehicle/live`, `/vehicle/buy-it-now`, `/vehicle/schedule`, `/vehicle/pending`, `/vehicle/closed`, `/vehicle/sold`, `/vehicle/add`, `/vehicle/edit/:userId/:id`, `/vehicle/view/:id`, `/vehicle/buy-it-now/view/:id`, `/vin/decoder` |
| **Users & Dealers**               | `/user/all`, `/user/pending`, `/user/seller`, `/user/buyer`, `/user/role-change-requests`, `/user/share-inventory-requests`, `/user/share-inventory-list`, `/user/add`, `/user/edit/:id`, `/user/view/:id`, `/user/financials/:id`                                                          |
| **Announcements & Notifications** | `/announcement/all`, `/announcement/create`, `/announcement/edit/:id`, `/announcement/view/:id`, `/notifications`, `/send-notification`                                                                                                                                                     |
| **Reports & Leaderboards**        | `/reports`, `/sales-report`, `/vehicle-report`, `/top-sellers`, `/top-buyers`                                                                                                                                                                                                               |
| **Settings & Operations**         | `/setting/offer-time`, `/setting/default-buyer-fee`, `/setting/tax/*`, `/setting/template/*`, `/setting/terms/*`, `/setting/options/*`, `/maintenance`, `/app-version`, `/feature-flags`                                                                                                    |

---

## Getting Started

### Prerequisites

- **Node.js**: `>=26.13.1` (as specified in `package.json` `engines`)
- **npm** (uses vendored `vendor/xlsx-0.20.3.tgz` resolved in `package-lock.json`)

### Installation & Local Development

```bash
npm install
npm run dev
```

- The Vite dev server runs on `http://localhost:3000` (using `HashRouter`, routes resolve as `http://localhost:3000/#/...`).
- By default, **Static Demo Mode** is enabled (`REACT_APP_STATIC_MODE !== 'false'`), so you can explore the full portal immediately without a running backend.

### Available Scripts

| Script                 | Description                                                                   |
| ---------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`          | Starts Vite dev server with `REACT_APP_ENV=development` on port `3000`        |
| `npm start`            | Starts Vite dev server on port `3000`                                         |
| `npm run build`        | Builds production bundle into `build/` (`base: './'`)                         |
| `npm run preview`      | Previews the production build locally                                         |
| `npm run lint`         | Runs ESLint across `src/**/*.{js,jsx}` (including import/architecture checks) |
| `npm run format`       | Formats `src/**/*.{js,css}` with Prettier                                     |
| `npm run check-format` | Checks Prettier formatting without modifying files                            |
| `npm run eslint-debug` | Prints resolved ESLint configuration                                          |

---

## Environment Variables

Vite is configured with `envPrefix: 'REACT_APP_'` (`vite.config.mjs`). Create a `.env` file when connecting to a live environment:

| Variable                 | Required              | Description                                                                       |
| ------------------------ | --------------------- | --------------------------------------------------------------------------------- |
| `REACT_APP_STATIC_MODE`  | No (default: enabled) | Set to `'false'` to disable mock server/socket and connect to the live backend    |
| `REACT_APP_API_BASE_URL` | In live mode          | Base URL of the backend API & Socket.IO server (API calls append `/api/v1/admin`) |
| `REACT_APP_APP_URL`      | In live mode          | Marketplace frontend URL used for admin "Login as User" impersonation redirects   |

