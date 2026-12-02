# Easy Shopping

A full-stack MERN e-commerce application that connects a customer storefront with seller operations and warehouse fulfillment.

![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)
![Express](https://img.shields.io/badge/Express-REST_API-000000?logo=express)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=nodedotjs)
![JavaScript](https://img.shields.io/badge/JavaScript-ESM-F7DF1E?logo=javascript)

## Table of contents

- [Project overview](#project-overview)
- [Key features](#key-features)
- [Screenshots and UI preview](#screenshots-and-ui-preview)
- [Technology stack](#technology-stack)
- [System architecture](#system-architecture)
- [Application workflow](#application-workflow)
- [Project folder structure](#project-folder-structure)
- [Installation and setup](#installation-and-setup)
- [Environment variables](#environment-variables)
- [API documentation](#api-documentation)
- [Database design](#database-design)
- [Authentication and security](#authentication-and-security)
- [Analytics and statistics](#analytics-and-statistics)
- [Future enhancements](#future-enhancements)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)
- [Author](#author)

## Project overview

Easy Shopping connects product discovery and checkout with the work required to fulfill an order. Its React storefront and role dashboards share an Express API and MongoDB database. Customers follow a single order record through seller confirmation, warehouse handoff, and delivery. Sellers manage listings and stock, warehouse staff handle fulfillment, and administrators oversee platform activity.

## Key features

| Module | Implemented capabilities |
| --- | --- |
| Customer | Register and sign in, use Google when configured, search and filter products, open product details, manage a shopping bag, place orders, track delivery, cancel eligible orders, and request returns for delivered items. |
| Seller | Register and sign in as a seller, create and edit listings, archive products, adjust stock, confirm orders, hand orders over to the warehouse, review returns, and view seller-scoped analytics. |
| Warehouse staff | Receive and pack orders, record the courier, delivery agent and tracking reference, dispatch orders, advance delivery status, and adjust inventory. |
| Admin | View platform telemetry and orders, list users and toggle account status, pause or resume checkout, and export the simulated payment ledger as CSV. |

Checkout supports **simulated UPI, card, and cash on delivery**. The bag and checkout show estimated delivery if ordered today. New orders save an estimate seven calendar days after placement for tracking and order emails.

## Screenshots and UI preview

The repository includes the [Figma design file](Assets/Easy%20Shopping%20Design.fig) and [design notes](Assets/design.md). These labelled placeholders describe views for future runtime screenshots.

| Preview | Caption |
| --- | --- |
| **Placeholder — Customer storefront** | Department photography, catalogue search, and product cards. |
| **Placeholder — Cart and tracking** | Delivery estimate in the bag and status after checkout. |
| **Placeholder — Seller dashboard** | Inventory, incoming orders, and seller-scoped sales. |
| **Placeholder — Warehouse dashboard** | Receiving, packing, dispatch, and delivery controls. |
| **Placeholder — Admin dashboard** | Platform telemetry, account management, and audit export. |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, React Router, Axios, Recharts, Lucide, CSS |
| Backend | Node.js, Express, JavaScript ES modules |
| Database | MongoDB, Mongoose |
| Authentication and security | bcryptjs, jsonwebtoken, cookie-parser, Helmet, CORS, express-rate-limit |
| External integrations | Google OAuth via google-auth-library, SMTP via Nodemailer, Pexels product photography |
| Development and testing | npm, Create React App, React Testing Library, Node.js test runner, Playwright Core, SMTP Server |

## System architecture

The browser calls REST endpoints with the session cookie. Express controllers and services apply role and ownership rules. Mongoose persists data in MongoDB, and a worker processes queued email notifications.

```mermaid
flowchart LR
    C["Customer"] --> UI["React storefront and dashboards"]
    S["Seller"] --> UI
    W["Warehouse staff"] --> UI
    A["Admin"] --> UI
    UI -->|"REST API and session cookie"| API["Node.js and Express"]
    API -->|"Mongoose queries and transactions"| DB[("MongoDB")]
    API <-->|"OAuth"| G["Google"]
    DB -->|"Queued notifications"| N["Notification worker"]
    N --> SMTP["SMTP provider"]
    UI --> P["Pexels image CDN"]
```

## Application workflow

```mermaid
flowchart TD
    Checkout["Customer checks out"] --> Placed["Placed · stock reserved and payment recorded"]
    Placed --> Confirmed["Confirmed · seller accepts"]
    Confirmed --> Handoff["Handed to Warehouse"]
    Handoff --> Received["Received · warehouse intake"]
    Received --> Packed["Packed · ready for dispatch"]
    Packed --> Dispatch["Dispatched · courier, agent and tracking reference recorded"]
    Dispatch --> OFD["Out for Delivery"]
    OFD --> Delivered["Delivered"]
    Placed --> Cancelled["Cancelled · reserved stock restored"]
    Confirmed --> Cancelled
    Delivered --> Return["Customer may request an item return"]
    Return --> Review["Seller approves or rejects the request"]
```

For multi-seller orders, all participating sellers complete each seller step before the status advances. Checkout commits the order, stock changes, payment, applicable bag update, and initial notification together. Later transitions record the previous status, new status, timestamp, and actor. The SMTP worker looks up the current email address of the account that placed the order.

## Project folder structure

```text
.
├── Assets/                       Figma source and project notes
├── public/
│   ├── assets/                   Shared visual assets
│   ├── products/                 Local product images
│   └── index.html
├── server/
│   ├── package.json              Backend entry-point scripts
│   ├── server.js                 Database startup and HTTP listener
│   ├── migrate.js                Legacy migration entry point
│   ├── seed-catalogue.js         Catalogue seed entry point
│   ├── src/
│   │   ├── app.js                Express configuration and route mounts
│   │   ├── config/               Database setup and constants
│   │   ├── controllers/          Request handling and analytics
│   │   ├── middleware/           Authentication and role checks
│   │   ├── models/               Mongoose schemas
│   │   ├── routes/               REST endpoints
│   │   ├── seed/                 Migration and catalogue definitions
│   │   └── services/             Orders, inventory, email and Google login
│   └── test/                     API integration and browser tests
├── src/
│   ├── App.js                    Frontend routes
│   ├── App.test.js               Frontend component tests
│   ├── components/               Shared storefront and dashboard UI
│   ├── config/                   UI settings and delivery policy
│   ├── context/                  Authentication and shopping bag state
│   ├── pages/                    Public, auth and role-specific pages
│   └── services/                 HTTP and presentation helpers
├── package.json                  Shared dependencies and commands
├── package-lock.json
└── README.md
```

Legacy snapshots in `server/data/` are Git-ignored and may be absent in a fresh clone.

## Installation and setup

1. Install **Node.js 22.12 or later**, npm, and Git. Use MongoDB Atlas, a replica set, or a sharded cluster. Checkout and fulfillment require transaction support.
2. Clone the repository using its clone URL. In PowerShell:

   ```powershell
   $repoUrl = Read-Host 'Paste the repository clone URL'
   git clone $repoUrl easy-shopping
   Set-Location easy-shopping
   npm ci
   ```

   The root install supplies both frontend and backend dependencies.

3. Configure the two local files under [Environment variables](#environment-variables). Give the database account permission to read and write the application database and initialize indexes. For Atlas, allow network access from the backend machine.
4. Start the backend in the project root. Wait for **MongoDB connected** and **api_listening**.

   ```powershell
   npm run server
   ```

5. Start the frontend in a second terminal from the project root.

   ```powershell
   npm run dev
   ```

6. Open the [storefront](http://localhost:3000), [API health](http://localhost:5000/api/health), or [database readiness](http://localhost:5000/api/health/db). Public registration supports customer and seller accounts. Warehouse and admin users require the corresponding roles in MongoDB. Local demo shortcuts require matching demo accounts and `ENABLE_DEMO_ACCOUNTS=true`.

To import existing records, place your legacy JSON snapshots in `server/data/` and run `npm run migrate`. A fresh clone can start with an empty database. Add products through the seller dashboard, or register an active seller, set `CATALOGUE_SELLER_ID` to that account's MongoDB ID, and run `npm run seed:catalogue`.

## Environment variables

Use these templates directly in the local files. Replace placeholders before running the app.

**Root `.env`**

```dotenv
REACT_APP_API_URL=/api
```

**`server/.env`**

```dotenv
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_random_secret_of_at_least_32_characters
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:5000

# Optional Google sign-in
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Optional SMTP
EMAIL_HOST=
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=
EMAIL_SUPPORT=
```

| Setting | Behavior |
| --- | --- |
| `MONGODB_DB_NAME` | Explicitly selects the database. With no override, the server uses the URI database or defaults to `easy_shopping`. |
| `MONGODB_DNS_SERVERS` | Optional comma-separated DNS resolvers for SRV lookups. |
| `FRONTEND_URL`, `CLIENT_URL` | Frontend origin for credentialed CORS and redirects. `CLIENT_URL` is the fallback alias. |
| `BACKEND_URL` | Public base URL for Google callbacks and mailbox-verification links. |
| Google credentials | Enable customer sign-in. Register `http://localhost:5000/api/auth/social/google/callback` for the default local setup. |
| SMTP settings | `EMAIL_HOST` and `EMAIL_FROM` enable email. Provide authentication if required by the server. Port 465 uses implicit TLS. Other ports require STARTTLS by default unless `EMAIL_REQUIRE_TLS=false`. |
| `CATALOGUE_SELLER_ID` | Active seller that owns products created by the seed. |
| `ENABLE_DEMO_ACCOUNTS` | Enables legacy demo sign-in for loopback clients outside production. |
| `NODE_ENV`, `TRUST_PROXY` | Production uses Secure cookies and requires HTTPS for browser sessions. Set `TRUST_PROXY=1` when exactly one trusted proxy sits in front of Express. |

The relative API URL works with the local React development proxy. For deployment, serve the React build and forward `/api` to Express on the same origin, or use a same-site HTTPS API origin with credentialed CORS configured. Keep provider credentials and JWT secrets on the backend.

## API documentation

Paths are relative to the backend origin. Protected endpoints accept a session cookie or a bearer JWT. The API checks roles and resource ownership where applicable.

### Authentication and health

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/health` | API liveness | Public |
| GET | `/api/health/db` | MongoDB readiness | Public |
| POST | `/api/auth/register` | Register a customer or seller | Public |
| POST | `/api/auth/login` | Sign in with email and password | Public |
| POST | `/api/auth/logout` | Clear the browser session cookie | Public |
| GET | `/api/auth/me` | Retrieve the signed-in profile | Signed in |
| PATCH | `/api/auth/me` | Update contact and delivery details | Signed in |
| POST | `/api/auth/password/forgot` | Request a reset email | Public, SMTP required |
| POST | `/api/auth/password/reset` | Reset a password | Valid reset token |
| GET | `/api/auth/social/providers` | List enabled social providers | Public |
| GET | `/api/auth/social/google` | Start Google OAuth | Public, Google configured |
| GET | `/api/auth/social/google/callback` | Complete Google OAuth | Valid OAuth state and code |
| GET | `/api/auth/social/verify-email` | Complete mailbox verification | Valid browser-bound token |
| GET | `/api/auth/demo-accounts` | List demo accounts | Local development when enabled |

### Products and shopping bag

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/products` | Search, filter, sort, and paginate the catalogue | Public |
| GET | `/api/products/:id` | View a product | Public |
| GET | `/api/products/seller/my-products` | List the signed-in account's products | Seller or admin |
| POST | `/api/products` | Create a product | Seller or admin |
| PATCH | `/api/products/:id` | Update a product or stock | Owning seller or admin |
| DELETE | `/api/products/:id` | Archive a product | Owning seller or admin |
| GET | `/api/cart` | Read the account bag | Customer or admin |
| PUT | `/api/cart` | Save a bag using its revision | Customer or admin |
| POST | `/api/cart/import` | Import guest or legacy bag items | Customer or admin |

### Orders and seller operations

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| POST | `/api/orders/checkout` | Reserve stock and create an order and simulated payment | Customer or admin |
| GET | `/api/orders/my-orders` | List the signed-in account's orders | Customer or admin |
| GET | `/api/orders/:id` | Read an order by ID or order number | Customer owner, participating seller, warehouse, or admin |
| PATCH | `/api/orders/:id/cancel` | Cancel an eligible order before handoff | Customer owner or admin |
| POST | `/api/orders/returns` | Request a return for a delivered item | Order owner with customer or admin role |
| GET | `/api/orders/returns` | List accessible return requests | Customer, seller, or admin |
| PATCH | `/api/orders/returns/:id` | Approve or reject an eligible return | Owning seller or admin |
| GET | `/api/orders/seller/orders` | List the signed-in seller account's orders | Seller or admin |
| GET | `/api/orders/seller/analytics` | View seller-scoped analytics | Seller or admin |
| PATCH | `/api/orders/:id/confirm` | Confirm an order | Participating seller or admin |
| PATCH | `/api/orders/:id/handover` | Hand over a confirmed order | Participating seller or admin |

### Warehouse

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/warehouse/orders` | View fulfillment queues and counts | Warehouse or admin |
| PATCH | `/api/warehouse/orders/:id/receive` | Receive a handed-over order | Warehouse or admin |
| PATCH | `/api/warehouse/orders/:id/pack` | Pack a received order | Warehouse or admin |
| PATCH | `/api/warehouse/orders/:id/dispatch` | Assign delivery details and dispatch | Warehouse or admin |
| PATCH | `/api/warehouse/orders/:id/advance-delivery` | Advance to out for delivery or delivered | Warehouse or admin |
| GET | `/api/warehouse/inventory` | Find and page through inventory | Warehouse or admin |
| PATCH | `/api/warehouse/inventory/:id` | Apply a stock adjustment | Warehouse or admin |

### Admin and payments

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/admin/telemetry` | View platform-wide metrics | Admin |
| GET | `/api/admin/users` | List users | Admin |
| GET | `/api/admin/orders` | List platform orders | Admin |
| PATCH | `/api/admin/users/:id/toggle-status` | Suspend or reactivate a user | Admin |
| PATCH | `/api/admin/checkout-control` | Pause or resume checkout | Admin |
| GET | `/api/admin/payment-audit` | Export the simulated payment ledger as CSV | Admin |

Checkout creates simulated payment records. Return decisions are recorded in the application and never transfer funds.

## Database design

| Collection | Important data |
| --- | --- |
| `users` | Unique email, optional password hash, role, active status, Google subject, and session version |
| `products` | Seller ID, SKU, pricing, image metadata, stock, low-stock threshold, and archive status |
| `carts` | Account ID, product quantities, and revision |
| `orders` | Customer ID, embedded line-item snapshots, totals, shipping address, delivery details, and status history |
| `returns` | Order, product, customer and seller IDs, reason, and review status |
| `payments` | Unique order ID, simulated method, amount, and status |
| `inventory` | Product and actor IDs, optional order ID, stock delta, and reason |
| `notifications` | Order ID, status, send state, and retry information |
| `checkoutcontrols` | Platform checkout pause state |
| `socialverifications` | Hashed verification tokens, identity data, and expiration |

```mermaid
erDiagram
    USERS ||--o{ PRODUCTS : lists
    USERS ||--o| CARTS : owns
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : embeds
    PRODUCTS ||--o{ ORDER_ITEMS : referenced_by
    ORDERS ||--o| PAYMENTS : records
    ORDERS ||--o{ RETURNS : receives
    ORDERS ||--o{ NOTIFICATIONS : queues
    PRODUCTS ||--o{ INVENTORY : tracks
    ORDERS o|--o{ INVENTORY : causes
```

`ORDER_ITEMS` represents embedded snapshots inside `orders`. These preserve item price, quantity, and product and seller references at purchase time. Order history queries are scoped by identity and role. Current stock lives on the product, and stock movements are recorded in the inventory ledger.

## Authentication and security

- Email/password authentication uses bcrypt hashes. Protected endpoints verify signed JWTs and load the current user to check role, active status, and session version. Browser session cookies use HTTP-only and SameSite=Lax settings, with Secure cookies in production.
- Google sign-in uses signed state, PKCE, a nonce, and server-side ID token verification. New social accounts receive the customer role. Existing customers sign in to their account before linking Google. Some Google addresses require additional mailbox verification using a short-lived browser-bound link.
- Password recovery uses expiring, single-use reset tokens and invalidates existing sessions on successful reset.
- Express uses Helmet, credentialed CORS for the configured frontend origin, origin checks, authentication rate limits, and request validation. Checkout validates stock and calculates totals on the server. The API returns structured errors and gives unexpected failures a generic response.
- The notification queue enforces uniqueness by order and status. Temporary SMTP failures can retry. SMTP acceptance is recorded separately from uncertain sends and does not establish inbox delivery.

## Analytics and statistics

The seller query matches orders by embedded seller ID and filters matching orders to that seller's items. MongoDB aggregation facets calculate customer and status counts, revenue trends, and product demand. A separate product aggregation computes availability and low-stock totals. [Analytics controller](server/src/controllers/analyticsController.js)

- **Seller revenue** sums delivered line-item price multiplied by quantity and excludes shipping and tax.
- **Platform delivered value** uses delivered order totals. Revenue periods use creation dates in the `Asia/Kolkata` time zone.
- **Best sellers** are ranked by units in delivered orders. Other metrics include pending, delivered, and cancelled orders, distinct customers, and inventory by category.

## Future enhancements

Possible extensions include a live payment gateway with verified webhooks and refund reconciliation, carrier integrations for automatic tracking updates, and additional tools for provisioning and auditing staff accounts.

## Testing

From the repository root:

```powershell
npm test -- --watchAll=false --runInBand
npm run test:server
```

For the browser suite, install Chrome, Edge, or Chromium. Set `CHROMIUM_PATH` if the executable is not discovered automatically. Build with a relative API URL so the isolated server can serve the frontend and API together.

```powershell
$env:REACT_APP_API_URL='/api'
npm run build
npm run test:browser
```

The backend and browser suites use temporary MongoDB databases and require permission to create and drop them. The backend suite covers authentication, migration, inventory, checkout, fulfillment, returns, and SMTP through a local test server. Its migration cases require the original local fixtures under `server/data/`. Live Google account sign-in and inbox delivery require separate provider-side checks.

## Contributing

1. Create a topic branch and keep the change focused.
2. Run the relevant tests and update documentation for changes to routes, workflow, or environment settings.
3. Describe the change and its verification in the pull request. Include screenshots for visible UI changes.
4. Keep local environment files, provider credential exports, and customer data out of commits.

## License

This project currently has no specified open-source license.

## Author

hemasaicbca
