# Easy Shopping – Full-Stack E-Commerce Web Application
## Semester V Full Stack Development (FSD) Project & Viva Voce Guide

---

## 1. Executive Summary & Project Abstract

**Easy Shopping** is a full-stack, multi-role e-commerce web platform engineered using the MERN stack (MongoDB, Express.js, React, Node.js). The application was developed strictly in adherence to an official Figma master design system, implementing a complete interconnected order lifecycle without external third-party dashboard dependencies.

### Key Highlights:
- **Design Token Fidelity**: Uses Figma design tokens including Deep Navy Slate (`#2C3A4B`), Warm Gold (`#C9953A`), Alabaster (`#FBF8F2`), and Playfair Display + Syne typography.
- **4 Sovereign Roles**: Dedicated workflows for **Customer**, **Seller (Merchant Atelier)**, **Warehouse Staff (Sortation & Fulfillment Hub)**, and **Admin (Executive Telemetry)**.
- **Synchronized Order Lifecycle**: A state machine that connects all 4 portals in real-time:
  $$\text{Placed} \longrightarrow \text{Confirmed} \longrightarrow \text{Handed to Warehouse} \longrightarrow \text{Received} \longrightarrow \text{Packed} \longrightarrow \text{Dispatched} \longrightarrow \text{Out for Delivery} \longrightarrow \text{Delivered}$$
- **Atomic Inventory Controls**: Stock is decremented on checkout, preventing overselling or inventory inconsistencies.
- **Automated AWB & Linehaul Dispatch**: Generates automated tracking numbers and courier rider assignments upon dispatch from the sortation hub.
- **Dual-Engine Storage Architecture**: Native Mongoose ODM for MongoDB Atlas with automatic DNS SRV resolution, backed by a resilient embedded JSON store fallback ensuring 100% offline operability.

---

## 2. System Architecture

```
                                  EASY SHOPPING ARCHITECTURE
                                  
  ┌─────────────────────────────────────────────────────────────────────────────────┐
  │                            FRONTEND (REACT 19 SPA)                              │
  │  ┌───────────────┐   ┌────────────────┐   ┌────────────────┐   ┌─────────────┐  │
  │  │   Customer    │   │     Seller     │   │   Warehouse    │   │    Admin    │  │
  │  │  Storefront   │   │ Merchant Studio│   │ Sortation Hub  │   │  Telemetry  │  │
  │  └───────┬───────┘   └────────┬───────┘   └────────┬───────┘   └──────┬──────┘  │
  │          │                    │                    │                  │         │
  │          └────────────────────┼────────────────────┴──────────────────┘         │
  │                               ▼                                                 │
  │                   Axios API Client + JWT Interceptor                            │
  │                   Polling Engine (3s - 5s active refresh)                       │
  └───────────────────────────────┬─────────────────────────────────────────────────┘
                                  │ HTTP / REST APIs (Port 5000)
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────────────────┐
  │                           BACKEND (EXPRESS 5 & NODE.JS)                         │
  │  ┌───────────────────────────────────────────────────────────────────────────┐  │
  │  │                   JWT Protect & RBAC Authorize Middleware                 │  │
  │  └───────────────────────────────────────────────────────────────────────────┘  │
  │  ┌────────────────┬────────────────┬────────────────┬────────────────────────┐  │
  │  │  Auth Router   │ Product Router │  Order Router  │    Warehouse Router    │  │
  │  └────────────────┴────────────────┴────────────────┴────────────────────────┘  │
  │                               │                                                 │
  │                               ▼                                                 │
  │                  Business Logic & State Machine Engine                          │
  │        (Stock Decrement | Status Enums | AWB Generator | Return Approvals)      │
  └───────────────────────────────┬─────────────────────────────────────────────────┘
                                  │
                 ┌────────────────┴────────────────┐
                 ▼                                 ▼
   ┌───────────────────────────┐     ┌───────────────────────────┐
   │    PRIMARY: MONGOOSE      │     │  RESILIENT FALLBACK STORE │
   │   MongoDB Atlas Cloud     │     │   Embedded JSON Storage   │
   │   (Public DNS Resolver)   │     │      (server/data/)       │
   └───────────────────────────┘     └───────────────────────────┘
```

---

## 3. Step-by-Step Live Demonstration Script (For the Examiner)

When demonstrating the project during your practical examination or viva, follow this 5-minute walkthrough:

### Step 1: Show the Public Storefront
1. Open `http://localhost:3000`.
2. Point out the **Playfair Display** serif headers, **Warm Gold** accents, and **Deep Navy Slate** buttons matching Figma.
3. Show the **Search**, **Category Filters** (*Skincare*, *Electronics*, *Fashion*), and sort options.
4. Click on a product (e.g. *Clarify Mist*), adjust quantity, and click **Add to Bag**. Show the slide-over **Cart Drawer**.

### Step 2: Customer Checkout & Order Placement
1. Click **Checkout**.
2. Click the **"👤 Quick Demo: Customer"** button on the Login page (or sign in with `customer@easyshopping.com` / `Customer@123`).
3. Fill in address details, choose **UPI**, and click **Authorize & Place Order**.
4. Show that the order number (e.g. `#ES-45273`) is generated, stock is decremented, and the **Milestone Tracker** shows `Placed`.

### Step 3: Seller Accepts & Hands Over Parcel
1. Open a new incognito window or log out, then log in as Seller (`seller@easyshopping.com` / `Seller@123`).
2. Show the **Seller Atelier Studio** KPI cards, revenue graph, and recent orders.
3. Navigate to **Orders**: Find the customer's order.
4. Click **"Confirm Order"** $\to$ Status advances to `Confirmed`.
5. Click **"Transfer to Warehouse"** $\to$ Status advances to `Handed to Warehouse`.

### Step 4: Warehouse Staff Receives, Packs, and Dispatches
1. Log in as Warehouse Staff (`warehouse@easyshopping.com` / `Warehouse@123`).
2. Show the **BLR-04 Central Sortation Hub** with the 6 operational KPI counters.
3. Click **"Receive & Verify"** $\to$ Barcode is logged, status moves to `Received`.
4. Click **"Mark Packed"** $\to$ Quality check verified, status moves to `Packed`.
5. Click **"Assign Linehaul & Dispatch"**:
   - Select courier: *BlueDart Express*
   - Assign rider: *Manoj Kumar (Rider #304)*
   - Click **Confirm Dispatch** $\to$ System generates automated **AWB Tracking ID** (e.g., `AWB-321825735`).
6. Advance delivery to **"Out for Delivery"** and then **"Mark Delivered"**.

### Step 5: Real-Time Customer Verification
1. Switch back to the Customer window on the **Order History** page.
2. Show the examiner that **without any manual browser refresh**, the timeline stepped forward live to `Dispatched` (with courier & AWB) and then `Delivered` via active polling!

### Step 6: Admin Executive Telemetry
1. Log in as Admin (`admin@easyshopping.com` / `Admin@123`).
2. Show the platform telemetry: Total GMV (Gross Merchandise Volume), total orders, active merchants, regional hub matrix (Bangalore, Mumbai, Delhi), and user active/suspended toggle controls.

---

## 4. Top Viva Voce Questions & Model Answers

### Q1: How did you implement Authentication and Role-Based Access Control (RBAC)?
> **Answer**:
> Authentication is built using JSON Web Tokens (JWT) and Bcrypt.js password hashing (cost factor 10). When a user logs in, the backend signs a 7-day token containing the user's ID, email, and role.
> For authorization, we built two Express middleware functions:
> 1. `protect`: Extracts and verifies the Bearer token from the `Authorization` header.
> 2. `authorize(...roles)`: Checks if `req.user.role` matches the required permission set. If an unauthorized role attempts access (e.g., a customer requesting `/api/admin/users`), the server blocks the request with `403 Forbidden`. On the frontend, React Router wraps sensitive routes with a `<ProtectedRoute allowedRoles={[...]}>` component.

---

### Q2: How did you prevent race conditions and overselling in inventory management?
> **Answer**:
> In [`orderController.js`](file:///c:/HSC/SEM V/FSD/easy_shopping/server/src/controllers/orderController.js), checkout execution is transactional:
> 1. Prior to creating the order, every line item is validated against current database stock.
> 2. If `item.quantity > product.stock`, the transaction immediately aborts with `400 Bad Request` and an explicit error message (`"Insufficient inventory for..."`).
> 3. Only if all items have sufficient availability is the stock decremented atomically using `Math.max(0, product.stock - qty)`.
> 4. Additionally, purchase-time product pricing is permanently locked into the order document to prevent future price mutations from affecting historical accounting.

---

### Q3: How do the 4 dashboards synchronize order updates in real-time without WebSockets?
> **Answer**:
> To ensure high resilience, low infrastructure overhead, and compatibility with standard cloud hosting, we implemented **active client polling**:
> - Customer Order History: Polls `/api/orders/my-orders` every **4 seconds**.
> - Warehouse Sortation Hub: Polls `/api/warehouse/orders` every **3 seconds**.
> - Seller Atelier Studio: Polls `/api/orders/seller/orders` every **4 seconds**.
> - Admin Telemetry: Polls `/api/admin/telemetry` every **5 seconds**.
> Each polling interval is managed using React `useEffect` with cleanup functions on unmount to prevent memory leaks.

---

### Q4: How did you solve the MongoDB Atlas DNS SRV connection error on Windows?
> **Answer**:
> When using connection strings with the `mongodb+srv://` protocol, Node.js uses its internal `dns` module (c-ares) to resolve SRV records (`_mongodb._tcp...`). On Windows machines, local router DNS servers or ISP resolvers frequently block or refuse SRV record queries, triggering `querySrv ECONNREFUSED`.
> We solved this in [`server/src/config/db.js`](file:///c:/HSC/SEM V/FSD/easy_shopping/server/src/config/db.js) by programmatically directing Node's DNS resolver to Google Public DNS (`8.8.8.8`, `8.8.4.4`) and Cloudflare (`1.1.1.1`) before connecting via Mongoose:
> ```javascript
> import dns from 'dns';
> dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
> ```
> This successfully resolves the replica set shards without requiring manual Windows network adapter reconfigurations.

---

### Q5: What is your database architecture?
> **Answer**:
> We implemented a **Dual-Engine Repository Architecture**:
> - **Primary Layer**: Formal Mongoose schemas ([`User`](file:///c:/HSC/SEM V/FSD/easy_shopping/server/src/models/User.js), [`Product`](file:///c:/HSC/SEM V/FSD/easy_shopping/server/src/models/Product.js), [`Order`](file:///c:/HSC/SEM V/FSD/easy_shopping/server/src/models/Order.js), [`Return`](file:///c:/HSC/SEM V/FSD/easy_shopping/server/src/models/Return.js)) connecting to MongoDB Atlas with schema validation, indexes, and type constraints.
> - **Resilient Storage Layer**: A JSON file-based store ([`storage.js`](file:///c:/HSC/SEM V/FSD/easy_shopping/server/src/config/storage.js)) that automatically activates if internet connectivity drops or Atlas is temporarily unreachable. This guarantees that evaluation, automated testing, and offline presentations never crash due to network drops.

---

## 5. Verification Commands Reference

```powershell
# 1. Run Backend Controller & Schema Tests (13 tests)
npm run test:server

# 2. Run End-to-End Interconnected Lifecycle Journey (14 steps)
npm run test:e2e

# 3. Run Comprehensive Edge-Case QA Suite (30 tests)
npm run test:qa

# 4. Production Webpack Build
npm run build
```

