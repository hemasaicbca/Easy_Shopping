# Easy Shopping --- Technology Stack Documentation

**Project:** Easy Shopping\
**Project type:** Full-stack multi-role e-commerce web application\
**Document purpose:** Define the technologies, their responsibilities,
how they work together, and the implementation conventions for the
project.

------------------------------------------------------------------------

## 1. Technology Stack at a Glance

Easy Shopping follows the **MERN architecture**: MongoDB, Express.js,
React, and Node.js.

  -----------------------------------------------------------------------
  Layer                   Technology              Responsibility
  ----------------------- ----------------------- -----------------------
  Frontend                React.js                Customer storefront and
                                                  role-based dashboards

  Frontend language       JavaScript (ES6+)       Application logic and
                                                  component behaviour

  Backend runtime         Node.js                 Runs server-side
                                                  JavaScript

  Backend framework       Express.js              REST API routes,
                                                  middleware, and
                                                  business logic

  Database                MongoDB                 Stores users, products,
                                                  inventory, carts, and
                                                  orders

  Database modelling      Mongoose                Schemas, validation,
                                                  and database operations

  API communication       REST APIs               Connects the React
                                                  frontend to the backend

  HTTP client             Axios                   Sends requests from
                                                  React to the API

  Authentication          JWT                     Authenticates users and
                                                  supports protected
                                                  sessions

  Password security       bcrypt                  Hashes passwords before
                                                  storage

  Google sign-in          Google Identity         Supports Google-based
                          Services / OAuth        authentication

  Image storage           Cloudinary              Stores and serves
                                                  product images

  Analytics visualisation Recharts                Displays seller and
                                                  operational analytics

  Real-time updates       Polling initially;      Keeps order and status
                          Socket.IO if required   information current
  -----------------------------------------------------------------------

> The core stack is MERN. Polling and Socket.IO are alternative
> approaches for status updates; implement polling first unless the
> project requires immediate push-based updates. Hosting and deployment
> providers are intentionally left configurable.

------------------------------------------------------------------------

## 2. Frontend

### React.js

React is used to build the user interface as reusable components. The
application has a public shopping experience and protected role-specific
workspaces.

**Main frontend areas** - Public homepage, product discovery, search,
categories, and product details. - Customer account, cart, checkout,
order history, and return/refund requests. - Seller dashboard for
product listings, inventory, incoming orders, and analytics. - Warehouse
dashboard for received orders, packing, delivery assignment, dispatch,
and delivery progress.

**Implementation approach** - Build shared components such as
navigation, product cards, forms, tables, status badges, and modal
dialogs. - Keep role-specific pages separate while reusing common layout
and UI components. - Use responsive layouts so storefront and dashboards
work across desktop, tablet, and mobile screens. - Keep API calls and
data transformation separate from presentation components where
practical.

### JavaScript

JavaScript (ES6+) is the primary application language. Use modules,
async/await, destructuring, and clear reusable functions. Keep naming
consistent across frontend and backend.

### Styling

Implement the visual system defined in `design.md`: consistent colours,
typography, spacing, component states, and responsive behaviour. The
exact CSS strategy or styling framework should be selected during
implementation and used consistently; do not introduce a second styling
system without a clear need.

### Axios

Axios acts as the frontend HTTP client.

Typical responsibilities: - Send GET, POST, PUT/PATCH, and DELETE
requests to the backend. - Attach authentication credentials or tokens
according to the chosen session strategy. - Centralise the API base URL
and common request configuration. - Handle loading, success, and error
responses consistently.

------------------------------------------------------------------------

## 3. Backend

### Node.js

Node.js runs the server-side JavaScript application. It handles incoming
API requests, executes business rules, communicates with MongoDB, and
returns JSON responses.

### Express.js

Express provides the HTTP server and REST API structure.

**Backend responsibilities** - Authentication and role authorisation. -
Product and category management. - Cart operations and checkout
validation. - Order creation and status transitions. - Inventory
updates. - Warehouse processing and dispatch updates. - Seller analytics
aggregation. - Return/refund request handling.

**Suggested project structure**

``` text
server/
├── src/
│   ├── config/          # Database and environment configuration
│   ├── controllers/     # Request/response handling
│   ├── middleware/      # Authentication, roles, validation, errors
│   ├── models/          # Mongoose schemas
│   ├── routes/          # REST API route definitions
│   ├── services/        # Business logic and workflows
│   ├── utils/           # Shared helpers
│   └── app.js           # Express application setup
├── server.js            # Server entry point
└── .env                 # Local environment variables (never commit)
```

Controllers should remain focused on HTTP handling. Put multi-step
business operations in services so they can be reused and tested.

------------------------------------------------------------------------

## 4. Database

### MongoDB

MongoDB is the primary database. It stores application data as
documents, making it suitable for the project's evolving product, user,
and order records.

### Mongoose

Mongoose provides schema definitions, validation, references, and
convenient database queries.

**Core collections (proposed)**

  -----------------------------------------------------------------------
  Collection                          Purpose
  ----------------------------------- -----------------------------------
  `users`                             Customer, seller, and warehouse
                                      staff accounts; role and profile
                                      data

  `products`                          Product details, seller ownership,
                                      images, price, and availability

  `categories`                        Product category information

  `carts`                             Active customer carts and their
                                      items

  `orders`                            Order-level information, customer,
                                      totals, and overall status

  `orderitems`                        Products, quantities, and
                                      purchase-time prices within an
                                      order

  `inventory`                         Stock quantities and inventory
                                      changes, if maintained separately

  `returns`                           Customer return/refund requests and
                                      their processing status
  -----------------------------------------------------------------------

The final collection design should follow the approved ER/data model.
Some data, such as cart items or order items, may be embedded in parent
documents rather than stored as separate collections. Avoid maintaining
the same source of truth in multiple places.

**Important data rules** - Store monetary values as integer minor units
(for example, paise) or use a carefully defined decimal strategy; do not
rely on floating-point arithmetic for totals. - Store the item price
captured at purchase time in the order. Later product-price changes must
not rewrite historical orders. - Validate stock and calculate totals on
the server, not in the browser. - Use database transactions for checkout
operations when supported by the selected MongoDB deployment and
topology.

------------------------------------------------------------------------

## 5. Authentication and Authorisation

### JWT authentication

JSON Web Tokens (JWT) are used to represent an authenticated session.
After successful sign-in, the server issues a token and protected API
requests are authenticated using it.

**Recommended flow** 1. A user signs in using email/password or the
supported Google sign-in flow. 2. The backend verifies the credentials
or validates the Google identity response. 3. Passwords are compared
using bcrypt; plain-text passwords are never stored. 4. The backend
issues a signed JWT. 5. The client sends the session credential with
requests to protected endpoints. 6. Authentication middleware verifies
the token and identifies the user. 7. Role middleware checks whether
that user can access the requested resource.

For browser-based sessions, prefer an **HttpOnly, Secure, SameSite
cookie** for the JWT rather than storing a long-lived token in
localStorage. Configure CSRF protection as appropriate for the chosen
cookie and request setup. Use HTTPS in deployed environments and keep
signing secrets in environment variables.

### Role-based access control (RBAC)

The project has three operational roles:

  -----------------------------------------------------------------------
  Role                                Access
  ----------------------------------- -----------------------------------
  Customer                            Browse products, manage cart, place
                                      orders, view order history, request
                                      returns/refunds

  Seller                              Manage own products and inventory,
                                      process assigned orders, view
                                      seller analytics

  Warehouse Staff                     Receive seller handovers, pack
                                      orders, assign delivery, dispatch,
                                      and update delivery progress
  -----------------------------------------------------------------------

There is no separate delivery-staff dashboard. Warehouse staff handle
delivery assignment and dispatch tracking within the warehouse workflow.

The public homepage is accessible without signing in. Sign-in is
required only for protected account and dashboard actions. After
authentication, redirect the user to the appropriate role workspace.
Always enforce permissions on the backend; hiding a frontend button is
not security.

------------------------------------------------------------------------

## 6. API Architecture

The frontend and backend communicate through versionable REST endpoints.
Responses should use JSON and consistent status/error formats.

**Suggested endpoint groups**

  -----------------------------------------------------------------------
  Method and endpoint                 Purpose
  ----------------------------------- -----------------------------------
  `POST /api/auth/register`           Register an account

  `POST /api/auth/login`              Sign in

  `POST /api/auth/google`             Verify Google sign-in

  `POST /api/auth/logout`             End the session

  `GET /api/auth/me`                  Get the current authenticated user

  `GET /api/products`                 Browse/search products

  `GET /api/products/:id`             Get product details

  `POST /api/products`                Create a seller product

  `PATCH /api/products/:id`           Update an owned product

  `DELETE /api/products/:id`          Remove an owned product

  `GET /api/cart`                     Get the current customer's cart

  `POST /api/cart/items`              Add an item to cart

  `PATCH /api/cart/items/:itemId`     Change item quantity

  `DELETE /api/cart/items/:itemId`    Remove an item

  `POST /api/orders/checkout`         Validate cart and create an order

  `GET /api/orders`                   Get orders visible to the current
                                      role

  `GET /api/orders/:id`               Get an authorised order

  `PATCH /api/orders/:id/status`      Apply an allowed order-status
                                      transition

  `POST /api/orders/:id/returns`      Submit a return/refund request

  `GET /api/seller/analytics`         Get seller-specific analytics

  `GET /api/warehouse/orders`         Get orders requiring warehouse work
  -----------------------------------------------------------------------

These are proposed route names, not a claim that the endpoints already
exist. Finalise request bodies, response schemas, pagination, filtering,
and access rules during API implementation.

------------------------------------------------------------------------

## 7. Order and Inventory Workflow

The order lifecycle connects all three roles.

1.  **Customer:** Adds products to the cart and submits checkout.
2.  **Backend:** Rechecks product availability, calculates the
    authoritative total, creates the order, records purchase-time
    prices, and updates stock safely.
3.  **Seller:** Receives the order, confirms and prepares it, then marks
    it ready for warehouse handover.
4.  **Warehouse Staff:** Receives the order, packs it, assigns delivery,
    dispatches it, and updates delivery progress.
5.  **Customer:** Sees the shared order status and history in their
    account.

Use explicit, validated status transitions rather than allowing any role
to set any status. For example, a customer must not be able to mark an
order as dispatched or delivered.

### Payment handling

Payments are **mock/simulated** for this project. Store a payment method
or mock payment result and a clear payment status for demonstration. Do
not collect or store real card numbers, CVVs, banking passwords, or
other payment credentials. No live payment gateway is part of the
current scope.

### Excluded features

The current project scope excludes: - Coupon application. - Multiple
address selection or address management. - A separate delivery-staff
dashboard. - Real payment gateway integration.

------------------------------------------------------------------------

## 8. Image and Analytics Services

### Cloudinary

Cloudinary stores and delivers product images. The backend should
validate uploaded files, upload them to Cloudinary, and save the
returned secure image URL and relevant public identifier in MongoDB. Do
not store large image binaries directly in product documents.

Keep Cloudinary credentials in environment variables. Restrict upload
permissions and validate file type and size.

### Recharts

Recharts is used to visualise seller analytics, such as: - Sales over
time. - Order counts and status distribution. - Best-performing
products. - Inventory summaries.

Analytics should be calculated from authorised backend data. The seller
API must scope results to the authenticated seller so one seller cannot
view another seller's business data.

------------------------------------------------------------------------

## 9. Order Status Updates

Two approaches are possible:

**Initial approach --- polling** - The frontend periodically requests
updated order details. - Easier to implement and sufficient for a
student project demonstration. - Choose a sensible interval and stop
polling when the relevant page is inactive.

**Optional enhancement --- Socket.IO** - The backend pushes status
changes to connected clients. - Useful when customer, seller, and
warehouse screens need near-real-time updates. - Requires connection
authentication, room/access control, reconnect handling, and fallback
behaviour.

Start with polling. Add Socket.IO only if the required user experience
justifies the extra complexity.

------------------------------------------------------------------------

## 10. Security and Reliability Practices

-   Hash passwords with bcrypt; never log passwords or authentication
    secrets.
-   Validate and sanitise incoming data on the server.
-   Apply authentication and role/resource-level authorisation to
    protected routes.
-   Ensure sellers can modify only their own products and access only
    their own analytics and orders.
-   Recalculate prices, discounts (if ever introduced), and totals on
    the server.
-   Prevent overselling with safe stock checks and atomic/transactional
    updates.
-   Use environment variables for database URIs, JWT secrets, and
    Cloudinary credentials.
-   Configure CORS for the expected frontend origin.
-   Add rate limiting to authentication and other abuse-prone endpoints.
-   Use HTTPS in deployment and secure cookie settings.
-   Return useful error messages without exposing stack traces or
    secrets.
-   Keep audit-friendly order status history, including who made a
    change and when.

------------------------------------------------------------------------

## 11. Testing Strategy

  -----------------------------------------------------------------------
  Area                                What to test
  ----------------------------------- -----------------------------------
  Frontend components                 Forms, validation, navigation,
                                      loading and error states

  API routes                          Valid/invalid requests, response
                                      codes, and response structure

  Authentication                      Login, logout, invalid/expired
                                      token, protected routes

  Authorisation                       Customer, seller, and warehouse
                                      permissions

  Product/inventory                   Ownership checks, stock validation,
                                      quantity updates

  Checkout                            Correct totals, insufficient stock,
                                      duplicate submissions, consistent
                                      order creation

  Order workflow                      Allowed and rejected status
                                      transitions

  Analytics                           Seller-specific filtering and
                                      correct aggregations

  Responsive UI                       Main screens across mobile, tablet,
                                      and desktop sizes
  -----------------------------------------------------------------------

Suggested tools can be selected during implementation: a React test
runner such as Vitest, an API test tool such as Supertest, and
browser-level testing with Playwright. These are recommendations, not
confirmed dependencies.

------------------------------------------------------------------------

## 12. Environment Configuration

Keep secrets and environment-specific settings outside source code.

**Example backend `.env` keys**

``` env
PORT=5000
MONGODB_URI=mongodb_connection_string
JWT_SECRET=replace_with_a_strong_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

GOOGLE_CLIENT_ID=your_google_client_id
```

Use a separate environment file for local development, keep it out of
version control, and provide a `.env.example` containing placeholder
values only. Never commit real credentials.

------------------------------------------------------------------------

## 13. High-Level Architecture

``` text
                         EASY SHOPPING
                               |
             +-----------------+-----------------+
             |                                   |
       React Frontend                       Express API
             |                                   |
    +--------+---------+              +----------+----------+
    |        |         |              |          |          |
 Public   Customer   Seller/       Auth &     Business    Upload
 Storefront Account  Warehouse     RBAC        Services    Service
    |        |         |              |          |          |
    +--------+---------+--------------+----------+----------+
                                             |
                                  +----------+----------+
                                  |                     |
                               MongoDB              Cloudinary
                             (Mongoose)           (Product images)
                                  |
                         Aggregated API data
                                  |
                              Recharts
                         (Dashboard analytics)
```

------------------------------------------------------------------------

## 14. Implementation Order

1.  Initialise the React frontend and Node/Express backend.
2.  Configure MongoDB and create Mongoose models.
3.  Implement registration, login, Google sign-in verification, JWT
    sessions, and RBAC.
4.  Build public product browsing and seller product management.
5.  Implement cart operations and server-validated checkout with mock
    payment.
6.  Implement seller order processing and warehouse receipt, packing,
    assignment, and dispatch.
7.  Add customer order tracking and return/refund requests.
8.  Add Cloudinary image uploads and seller analytics.
9.  Add polling for order status updates.
10. Test role permissions, stock consistency, order transitions,
    responsive layouts, and error handling.
11. Configure deployment, production environment variables, HTTPS, and
    database access controls.

------------------------------------------------------------------------

## 15. Decisions to Confirm During Implementation

The following details are intentionally not fixed by this document: -
Exact React build tool and package versions. - CSS framework or styling
method. - Whether cart and order items are embedded or separate
collections. - Hosting provider and production deployment
architecture. - Whether Socket.IO is needed beyond polling. - Exact
testing libraries and CI workflow.

Record these decisions in the repository as they are finalised. Keep
this document, the PRD, and `design.md` aligned whenever scope or
implementation choices change.

------------------------------------------------------------------------

**Document status:** Technology baseline for implementation. Core MERN
stack and project workflows are defined; undecided implementation
details are marked for confirmation.
