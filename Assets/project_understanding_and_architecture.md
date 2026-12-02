# Easy Shopping – Project Understanding & Architecture Specification

**Project Name:** Easy Shopping  
**Type:** Full-Stack Multi-Role E-Commerce Web Application  
**Target Roles:** Customer, Seller, Warehouse Staff, Admin  
**Status:** Approved Architecture & Phase 1 Blueprint  

---

## 1. Executive Summary

Easy Shopping is an interconnected full-stack e-commerce web platform engineered to deliver an editorial, premium shopping experience for customers while simultaneously connecting sellers, warehouse personnel, and administrators through a synchronized database and order state machine.

### Core Objectives
1. **Unified Order Lifecycle:** A single source of truth for orders transitioning through:
   `Placed` → `Confirmed` → `Handed to Warehouse` → `Received` → `Packed` → `Dispatched` → `Out for Delivery` → `Delivered`.
2. **Four Distinct Operational Roles:**
   - **Customer:** Discover products, search & filter, cart management, checkout with simulated payments, visual order timeline tracking, profile, and return/refund requests.
   - **Seller:** Dashboard metrics, product catalogue management (CRUD), inventory tracking, order confirmation, handover to warehouse, return reviews, and Recharts sales analytics.
   - **Warehouse Staff:** Incoming seller-handed orders, product verification, packing checklists, delivery agent assignment (e.g., BlueDart, Delhivery, SpeedPost), and real-time dispatch and delivery progression. *(Explicitly no separate delivery staff dashboard).*
   - **Platform Admin:** Executive hub telemetry, merchant ecosystem oversight, user account management across roles, platform-wide order monitoring and audit logs.
3. **Faithful Figma Design Implementation:** Strict alignment with the Easy Shopping Figma specifications:
   - Primary: `#2C3A4B` (Deep Blue-Grey)
   - Secondary: `#C9953A` (Warm Gold)
   - Tertiary: `#8A98A7` (Muted Blue-Grey)
   - Background: `#FBF8F2` (Warm Off-White)
   - Wordmark Accent: `#DCEEFF` (Light Blue)
   - Typography: `Playfair Display` (Brand & Headings) and `Syne` (Interface & Body)
   - Split-screen authentication layout (Navy brand panel left, clean card right).

---

## 2. Order Lifecycle & Status Progression

| Step | State | Triggered By | Action & Data Updates | Visibility |
|---|---|---|---|---|
| 1 | `Placed` | Customer | Order created upon checkout; stock decremented atomically; mock payment recorded | Customer, Seller, Admin |
| 2 | `Confirmed` | Seller | Seller accepts and confirms order items | Customer, Seller, Admin |
| 3 | `Handed to Warehouse` | Seller | Seller prepares order and marks ready for warehouse transfer | Customer, Seller, Warehouse, Admin |
| 4 | `Received` | Warehouse Staff | Warehouse receives parcel and verifies contents | Customer, Seller, Warehouse, Admin |
| 5 | `Packed` | Warehouse Staff | Items verified via packing checklist; marked packed | Customer, Seller, Warehouse, Admin |
| 6 | `Dispatched` | Warehouse Staff | Delivery agent assigned (Agent Name + Courier); marked dispatched | Customer, Seller, Warehouse, Admin |
| 7 | `Out for Delivery` | Warehouse Staff | Local distribution hub marks parcel out for delivery | Customer, Seller, Warehouse, Admin |
| 8 | `Delivered` | Warehouse Staff | Parcel marked delivered to customer destination | Customer, Seller, Warehouse, Admin |

*Any state transition automatically records timestamp, operator ID, and notes in the order's status history audit trail.*

---

## 3. Technology Stack

| Layer | Selected Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React.js (Vite) | Fast, responsive UI with modern JSX components |
| **Icons & Visuals** | Lucide Icons & Figma Assets | Clean line-icons + 28 custom vector icons and 77 product assets |
| **Typography** | Google Fonts: Playfair Display & Syne | Brand editorial luxury & crisp interface typography |
| **Styling** | Tailwind CSS + Custom Design Tokens | Modular styling with CSS variables adhering to `#2C3A4B`, `#C9953A`, `#FBF8F2` |
| **Analytics Visuals**| Recharts | Interactive revenue, order, and category distribution charts |
| **HTTP Client** | Axios | Centralized API client with JWT request/response interceptors |
| **Backend Runtime** | Node.js + Express.js | Modular REST API, controller/service architecture, validation |
| **Database** | MongoDB + Mongoose | Document database with relational references, indexes, and schemas |
| **Authentication** | JWT (JSON Web Tokens) + bcrypt | Secure password hashing, token verification, role-based route guards |
| **Synchronization** | Active Polling & Reactive Refresh | Guaranteed cross-dashboard updates every 3–5 seconds |

---

## 4. Application Architecture & Folder Structure

```text
easy_shopping/
├── Assets/                               # PRD, Design, TechStack & Architecture specs
│   ├── PRD.md
│   ├── design.md
│   ├── techstack.md
│   ├── Easy Shopping Design.fig
│   └── project_understanding_and_architecture.md
├── client/                               # Frontend React application
│   ├── public/
│   │   ├── assets/                       # Figma icons and SVGs
│   │   └── products/                     # Extracted product photography
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/                   # Navbar, Footer, Button, Input, Modal, Badge, Toast
│   │   │   ├── customer/                 # ProductCard, CartDrawer, OrderTimeline, RatingStars
│   │   │   ├── dashboard/                # Sidebar, Header, StatCard, DataTable, StatusSelect
│   │   │   └── charts/                   # Recharts wrappers
│   │   ├── context/                      # AuthContext, CartContext, NotificationContext
│   │   ├── hooks/                        # useAuth, useOrders, usePolling
│   │   ├── pages/
│   │   │   ├── auth/                     # Split-screen Login & Register
│   │   │   ├── public/                   # Home, ProductList, ProductDetail
│   │   │   ├── customer/                 # Cart, Checkout, OrderTracking, Profile
│   │   │   ├── seller/                   # SellerDashboard, ProductManage, Inventory, Orders
│   │   │   ├── warehouse/                # WarehouseDashboard, PackingQueue, DispatchHub
│   │   │   └── admin/                    # PlatformAdminDashboard, UserManage, OrderMonitor
│   │   ├── services/                     # Axios API clients
│   │   ├── styles/                       # Design tokens, variables & CSS
│   │   ├── App.jsx                       # Routing & ProtectedRoute wrappers
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── server/                               # Backend Node.js / Express application
│   ├── src/
│   │   ├── config/                       # DB connection & environment variables
│   │   ├── controllers/                  # Auth, Product, Cart, Order, Warehouse, Admin
│   │   ├── middleware/                   # JWT auth, Role authorization, error handling
│   │   ├── models/                       # User, Product, Category, Cart, Order, WarehouseRecord
│   │   ├── routes/                       # REST route definitions
│   │   ├── seed/                         # Initial demo database seeder
│   │   ├── services/                     # Business logic & atomic stock operations
│   │   └── app.js                        # Express server setup
│   ├── server.js                         # Server entry point
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## 5. Database Schemas (Mongoose)

### 5.1 Users Collection
- `name`: String (Required)
- `email`: String (Unique, Indexed)
- `password`: String (Hashed with bcrypt)
- `role`: Enum `['customer', 'seller', 'warehouse', 'admin']` (Default: `customer`)
- `phone`: String
- `address`: Object `{ street, city, state, postalCode, country }`
- `createdAt`, `updatedAt`: Timestamps

### 5.2 Products Collection
- `name`: String (Required, Indexed)
- `description`: String
- `price`: Number (Required, In INR ₹)
- `originalPrice`: Number (For discount tags)
- `category`: String (Indexed)
- `images`: Array of Strings (URLs/paths)
- `stock`: Number (Required, Min: 0)
- `lowStockThreshold`: Number (Default: 5)
- `seller`: ObjectId (Ref: `User`, Required)
- `rating`: Number (Default: 4.8)
- `numReviews`: Number (Default: 0)
- `featured`: Boolean (Default: false)
- `isAvailable`: Boolean (Default: true)
- `createdAt`, `updatedAt`: Timestamps

### 5.3 Orders Collection
- `customer`: ObjectId (Ref: `User`, Required)
- `items`: Array of:
  - `product`: ObjectId (Ref: `Product`, Required)
  - `name`: String
  - `price`: Number (Purchase-time locked price)
  - `quantity`: Number
  - `image`: String
  - `seller`: ObjectId (Ref: `User`)
- `shippingAddress`: Object `{ street, city, state, postalCode, phone }`
- `paymentMethod`: Enum `['UPI', 'Card', 'COD']`
- `paymentStatus`: Enum `['Pending', 'Completed', 'Failed']` (Simulated)
- `subtotal`: Number
- `tax`: Number
- `shippingFee`: Number
- `totalAmount`: Number (Required)
- `orderStatus`: Enum `['Placed', 'Confirmed', 'Handed to Warehouse', 'Received', 'Packed', 'Dispatched', 'Out for Delivery', 'Delivered', 'Cancelled']`
- `deliveryDetails`:
  - `agentName`: String
  - `courierCompany`: String
  - `trackingNumber`: String
  - `estimatedDelivery`: Date
- `statusHistory`: Array of `{ status, updatedBy: ObjectId, timestamp, note }`
- `createdAt`, `updatedAt`: Timestamps

### 5.4 ReturnRequests Collection
- `order`: ObjectId (Ref: `Order`, Required)
- `customer`: ObjectId (Ref: `User`, Required)
- `items`: Array of `{ product: ObjectId, reason: String }`
- `status`: Enum `['Pending', 'Approved', 'Rejected', 'Processed']`
- `refundAmount`: Number
- `createdAt`, `updatedAt`: Timestamps

---

## 6. Preconfigured Demo Accounts for Rapid Evaluation

| Role | Email | Password | Access Level |
|---|---|---|---|
| **Admin** | `admin@easyshopping.com` | `Admin@123` | Platform Governance, Hub Telemetry, Users & Orders |
| **Seller** | `seller@easyshopping.com` | `Seller@123` | Seller Dashboard, Product CRUD, Inventory, Orders |
| **Warehouse** | `warehouse@easyshopping.com` | `Warehouse@123` | Fulfillment Hub, Packing Queue, Dispatch Manifests |
| **Customer** | `customer@easyshopping.com` | `Customer@123` | Storefront, Cart, Checkout, Order Tracking |

---

## 7. Implementation Roadmap

- **Phase 1: Project Setup (IN PROGRESS)**
  - Establish monorepo structure with `server` and `client`.
  - Extract and copy all Figma vector assets and high-res product photos to `client/public/`.
  - Configure design tokens and styling system.
  - Set up Express backend with Mongoose connection, models, and comprehensive seeder.
- **Phase 2: Authentication & Shared Components**
  - Implement Split-Screen Login & Registration screens with role switcher.
  - Set up JWT session management and protected route components.
  - Create reusable UI component library (Navbars, Sidebars, Buttons, Modals, Status Badges).
- **Phase 3: Customer Storefront & Checkout Workflow**
  - Editorial homepage, product listing with filters, product detail page.
  - Cart drawer, simulated payment modal, and order placement logic.
  - Order history and visual milestone timeline tracker.
- **Phase 4: Seller & Warehouse Workspaces**
  - Seller product catalog management, stock editor, order confirmation, and sales analytics.
  - Warehouse fulfillment queue, packing confirmation, delivery agent assignment, and status progression.
- **Phase 5: Platform Admin & Interconnection**
  - Platform executive telemetry dashboard, user account management, platform order oversight.
  - End-to-end integration testing across all 4 dashboards.
- **Phase 6: Testing, Polish & Documentation**
  - Responsive verification across mobile, tablet, and desktop.
  - Final README documentation and execution guide.

