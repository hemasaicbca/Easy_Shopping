# EASY SHOPPING
## Product Requirements Document (PRD)

**Document Version:** 1.0  
**Project Type:** Full-Stack E-Commerce Web Application  
**Project Name:** Easy Shopping  
**Document Status:** Initial Product Specification  
**Platform:** Web Application

---

# 1. Product Overview

## 1.1 Introduction

Easy Shopping is a full-stack e-commerce web application designed to provide a seamless online shopping experience while integrating product management, inventory management, order processing, warehouse operations, and business analytics into a unified platform.

The platform connects customers, sellers, and warehouse staff through a centralized backend and database.

Unlike a basic e-commerce website, Easy Shopping incorporates the complete order lifecycle, from product discovery and purchase to warehouse processing, dispatch, and delivery-status updates.

## 1.2 Product Vision

To develop a centralized, user-friendly e-commerce platform that simplifies online shopping for customers while providing sellers and warehouse personnel with efficient tools to manage products, inventory, orders, and fulfilment operations.

## 1.3 Objectives

- Provide a seamless product browsing and purchasing experience.
- Enable sellers to manage products, pricing, and inventory.
- Centralize order processing and warehouse operations.
- Provide real-time or regularly refreshed order-status information.
- Offer sellers meaningful business analytics.
- Maintain secure authentication and role-based access.
- Establish a scalable architecture that supports interconnected operations.

# 2. Target Users and Roles

Easy Shopping supports three primary user roles.

## 2.1 Customer

Customers interact with the public storefront to discover products, make purchases, and track their orders.

Primary responsibilities:
- Browse and search products.
- Explore product categories.
- View product details and pricing.
- Add products to the shopping cart.
- Manage cart quantities.
- Complete checkout.
- Make mock payments.
- View order history.
- Track order progress.
- Submit return/refund requests.

## 2.2 Seller

Sellers manage their product catalogue, inventory, orders, and business performance.

Primary responsibilities:
- Access the seller dashboard.
- Add, edit, and delete products.
- Manage product pricing and stock.
- View incoming orders containing their products.
- Process and confirm orders.
- Prepare orders for warehouse handover.
- View sales analytics.
- Review customer return/refund requests.

## 2.3 Warehouse Staff

Warehouse personnel manage the physical fulfilment process after sellers hand over orders.

Primary responsibilities:
- View incoming orders from sellers.
- Receive and verify products.
- Update order receipt status.
- Manage packing operations.
- Mark orders as ready for dispatch.
- Assign delivery agents.
- Update dispatch and delivery statuses.
- Monitor warehouse inventory and order fulfilment.

**Important:** The application does not include a separate delivery-staff dashboard. Delivery-agent assignment and delivery-status management are handled through the warehouse module.

# 3. Product Scope and Features

## 3.1 Public Storefront

The public homepage is the first screen users encounter.

Features:
- Amazon-inspired e-commerce homepage layout.
- Branded navigation bar.
- Product search functionality.
- Product category navigation.
- Promotional banners.
- Featured and trending products.
- Product cards with images, prices, and ratings where available.
- Product detail pages.
- Shopping cart access.
- Sign-in option.

The homepage must be accessible without authentication. Authentication is initiated when the user selects Sign In.

## 3.2 Authentication and Authorization

The application must provide secure authentication and role-based access.

Features:
- Customer and seller account authentication.
- Warehouse staff authentication.
- Registration and login.
- Google OAuth integration.
- JWT-based authentication.
- Password hashing.
- Role-based authorization.
- Protected dashboard routes.
- Logout functionality.
- Session/token validation.

After successful authentication, users must be redirected to the dashboard corresponding to their assigned role.

## 3.3 Customer Module

### Product Discovery
- Browse available products.
- Search products by name.
- Filter by category and relevant attributes.
- View product descriptions, images, prices, and stock availability.

### Shopping Cart
- Add products to cart.
- Increase or decrease quantities.
- Remove products.
- Calculate subtotal and total.
- Validate available stock before checkout.

### Checkout
- Review cart contents.
- View order summary.
- Select an available mock payment method.
- Confirm purchase.

### Payment
The application will use simulated payment processing.

Supported examples:
- Mock UPI.
- Mock card payment.
- Mock cash-on-delivery status, if enabled.

No actual financial transactions will occur.

### Orders and Tracking
- View previous orders.
- View individual order details.
- Track order progress.
- View payment status.
- View fulfilment and delivery status.

### Returns and Refund Requests
- Submit return/refund requests.
- Select a reason.
- View request status.
- Receive updates on request processing.

## 3.4 Seller Module

### Seller Dashboard

The dashboard provides an overview of business performance.

Key metrics:
- Total sales.
- Total orders.
- Total products.
- Available inventory.
- Low-stock products.
- Revenue trends.
- Best-selling products.

### Product Management
- Create products.
- Upload product images.
- Edit product information.
- Update pricing.
- Delete products.
- Assign categories.
- Manage product availability.

### Inventory Management
- View stock quantities.
- Update inventory.
- Identify low-stock products.
- Monitor stock changes.
- Automatically decrease inventory following successful orders.

### Order Management
- View incoming orders.
- View order details.
- Confirm or process orders.
- Update seller-side processing status.
- Prepare orders for warehouse handover.
- View order fulfilment progress.

### Analytics
- Revenue overview.
- Sales over time.
- Orders over time.
- Top-selling products.
- Product performance.
- Inventory insights.

### Return Management
- View customer return/refund requests.
- Review request details.
- Approve or reject requests where applicable.
- Update request status.

## 3.5 Warehouse Module

The warehouse module manages the fulfilment stage of the order lifecycle.

### Incoming Orders
- View orders handed over by sellers.
- View order details and quantities.
- Verify received products.
- Record receipt status.

### Packing Management
- View received orders.
- Update packing status.
- Mark orders as packed.
- Prepare orders for dispatch.

### Dispatch Management
- View orders ready for dispatch.
- Assign delivery agents.
- Record dispatch information.
- Update dispatch status.

### Delivery Tracking
- Update delivery progress.
- Mark orders as out for delivery.
- Mark orders as delivered.
- Maintain order-status history.

### Warehouse Inventory
- Monitor received stock.
- Track warehouse stock movement where applicable.
- View inventory and fulfilment records.

# 4. Order Lifecycle

The order lifecycle is a central feature of Easy Shopping.

A single order record must be shared across customer, seller, and warehouse modules.

The expected workflow is:

1. Customer browses products.
2. Customer adds products to cart.
3. Customer proceeds to checkout.
4. Backend validates product availability and stock.
5. Customer completes mock payment.
6. Backend creates the order and associated order items.
7. Product inventory is updated.
8. Seller receives the order.
9. Seller confirms and processes the order.
10. Seller hands over the order to the warehouse.
11. Warehouse receives and verifies the products.
12. Warehouse packs the order.
13. Warehouse assigns a delivery agent.
14. Order is dispatched.
15. Delivery status is updated.
16. Customer views the final delivered status.

The application must maintain a consistent order-status history throughout this process.

# 5. Functional Requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | Public homepage access | Must |
| FR-02 | User registration and login | Must |
| FR-03 | Role-based authentication | Must |
| FR-04 | Product browsing and search | Must |
| FR-05 | Product category filtering | Must |
| FR-06 | Shopping cart management | Must |
| FR-07 | Checkout functionality | Must |
| FR-08 | Mock payment processing | Must |
| FR-09 | Order creation and management | Must |
| FR-10 | Seller product management | Must |
| FR-11 | Inventory management | Must |
| FR-12 | Seller analytics dashboard | Must |
| FR-13 | Warehouse order processing | Must |
| FR-14 | Packing and dispatch management | Must |
| FR-15 | Delivery-agent assignment | Must |
| FR-16 | Order-status tracking | Must |
| FR-17 | Return/refund requests | Should |
| FR-18 | Google OAuth authentication | Should |
| FR-19 | Low-stock indicators | Should |

# 6. Non-Functional Requirements

## 6.1 Performance
- Pages should load efficiently.
- API responses should be optimized.
- Product search should return results quickly.
- Dashboard analytics should handle aggregated data efficiently.

## 6.2 Security
- Passwords must be securely hashed.
- JWT authentication must be implemented.
- Protected endpoints must validate authorization.
- Users must only access data permitted by their roles.
- Sensitive information must not be exposed in API responses.

## 6.3 Scalability
- Modular backend architecture.
- Reusable frontend components.
- Efficient database queries.
- Ability to accommodate additional products and users.

## 6.4 Reliability
- Validate all incoming requests.
- Prevent orders from exceeding available inventory.
- Maintain consistent order records.
- Handle payment and order-creation failures safely.
- Prevent unauthorized modifications.

## 6.5 Usability
- Responsive interface.
- Consistent navigation.
- Clear feedback and error messages.
- Simple role-specific dashboards.
- Accessible interface elements.

# 7. Technical Requirements

## 7.1 Proposed Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Styling | CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| Authentication | JWT |
| Password Security | bcrypt |
| API Communication | REST APIs |
| HTTP Client | Axios |
| OAuth | Google OAuth |
| Development Tools | VS Code, Git, GitHub |

## 7.2 System Architecture

The application follows a client-server architecture.

**Frontend Layer**
- React-based user interface.
- Customer storefront.
- Seller dashboard.
- Warehouse dashboard.

**Backend Layer**
- Express.js REST API.
- Authentication middleware.
- Role authorization.
- Product and inventory services.
- Cart and order services.
- Payment simulation.
- Warehouse fulfilment services.
- Analytics services.

**Database Layer**
- MongoDB.
- Centralized application data.
- Relationships represented through document references.
- Order and status-history records.

## 7.3 Application Communication

The frontend communicates with the backend using HTTP requests through REST APIs.

The backend validates requests, executes business logic, interacts with MongoDB, and returns appropriate responses.

Order-status updates should be reflected across all relevant dashboards through API refresh or an appropriate real-time communication mechanism.

# 8. Database Requirements

The proposed database collections include:

| Collection | Purpose |
|---|---|
| Users | Customer, seller and warehouse accounts |
| Products | Product catalogue |
| Categories | Product classification |
| Carts | Customer shopping carts |
| Orders | Central order records |
| OrderItems | Products and quantities within orders |
| Payments | Mock payment records |
| Inventory | Stock and inventory records |
| WarehouseRecords | Receipt, packing and dispatch records |
| OrderStatusHistory | Historical order-status changes |
| ReturnRequests | Customer return/refund requests |

Important data relationships:
- A seller can own multiple products.
- A customer can create multiple orders.
- An order contains multiple order items.
- Each order item references its respective product and seller.
- Warehouse records reference the relevant order.
- Order-status history references the order.
- Return requests reference the relevant order or order item.

# 9. UI/UX and Design Requirements

## 9.1 Design Direction

Easy Shopping will follow a modern, premium, minimal e-commerce design language.

The interface should combine the familiarity of established e-commerce platforms with a refined visual identity.

## 9.2 Brand Identity

**Application Name:** Easy Shopping

**Logo:** Wordmark with a modern shopping-related symbol.

**Primary Colour Palette:**

| Design Element | Colour | Hex |
|---|---|---|
| Primary | Deep Blue-Grey | #2C3A4B |
| Secondary | Warm Gold | #C9953A |
| Tertiary | Muted Blue-Grey | #8A98A7 |
| Background | Warm Off-White | #FBF8F2 |
| Logo Accent | Light Blue | #DCEEFF |

**Typography:** Playfair Display as the primary brand typography.

## 9.3 Interface Requirements

- Consistent navigation across the application.
- Distinct layouts for different user roles.
- Clear visual hierarchy.
- Consistent buttons, forms, and cards.
- Responsive desktop and mobile layouts.
- Meaningful empty states.
- Loading indicators.
- Success and error notifications.
- Confirmation dialogs for destructive actions.

## 9.4 Required Screens

### Public and Customer
- Homepage.
- Product listing.
- Product details.
- Search results.
- Shopping cart.
- Checkout.
- Mock payment.
- Order confirmation.
- Order history.
- Order tracking.
- Return/refund request.
- Customer profile.

### Authentication
- Sign-in.
- Registration.
- Google sign-in.
- Role selection where applicable.

### Seller
- Seller dashboard.
- Product listing.
- Add product.
- Edit product.
- Inventory management.
- Orders.
- Order details.
- Analytics.
- Return requests.

### Warehouse
- Warehouse dashboard.
- Incoming orders.
- Order receipt.
- Packing management.
- Dispatch management.
- Delivery-agent assignment.
- Delivery-status management.
- Warehouse inventory.

# 10. Business Rules and Constraints

1. Every user must have an authorized role.
2. Customers cannot access seller or warehouse dashboards.
3. Sellers can manage only their own products and relevant orders.
4. Warehouse staff can manage fulfilment operations.
5. Inventory must be validated before order creation.
6. Product stock must not become negative.
7. Order totals must be calculated on the backend.
8. Mock payment must not initiate real transactions.
9. An order must maintain a consistent status across all modules.
10. Every important order-status change should be recorded.
11. A multi-seller order must correctly identify the seller associated with each order item.
12. Return/refund requests must be linked to the relevant purchase.

# 11. Out of Scope

The following functionalities are excluded from the current project scope:

- Real payment gateway integration.
- Actual banking transactions.
- Coupon and promotional-code application.
- Add/manage multiple delivery addresses.
- Separate delivery-agent dashboard.
- GPS-based live delivery tracking.
- AI-powered recommendations.
- Advanced personalization.
- Third-party logistics integration.

# 12. Acceptance Criteria

The application will be considered functionally complete when the following conditions are satisfied:

- Users can access the public storefront without signing in.
- Authentication redirects users to their correct dashboards.
- Customers can browse, search, and purchase products.
- Customers can complete checkout using mock payments.
- Orders are successfully stored in the database.
- Inventory updates after successful order placement.
- Sellers can manage their products and inventory.
- Sellers can access relevant order information.
- Sellers can view sales analytics.
- Warehouse staff can receive and process orders.
- Warehouse staff can update packing and dispatch statuses.
- Delivery-agent assignment can be recorded.
- Customers can track order progress.
- Return/refund requests can be submitted and managed.
- Unauthorized users cannot access restricted functionality.
- All three modules operate using shared backend services and centralized data.

# 13. Future Enhancements

Potential future improvements include:

- Integration with real payment gateways.
- Advanced inventory forecasting.
- Email and SMS notifications.
- Product recommendation systems.
- Advanced sales reporting.
- Real-time notifications through WebSockets.
- Logistics API integration.
- Mobile application support.

These enhancements are not required for the initial project release.

# 14. Success Metrics

The project will be evaluated using the following indicators:

- Successful customer registration and login.
- Successful end-to-end order placement.
- Accurate inventory updates.
- Consistent order-status synchronization.
- Successful seller product management.
- Accurate seller analytics.
- Successful warehouse fulfilment workflow.
- Proper role-based access control.
- Responsive and usable interface.

# 15. Conclusion

Easy Shopping aims to demonstrate a complete full-stack e-commerce ecosystem rather than a standalone online shopping interface.

By connecting customers, sellers, and warehouse staff through a centralized application, the platform demonstrates how product discovery, purchasing, inventory management, order processing, fulfilment, and analytics work together.

The project emphasizes modular development, secure authentication, database consistency, role-based authorization, and interconnected business workflows.

The initial release will focus on delivering a functional end-to-end e-commerce experience with simulated payment processing and integrated warehouse operations.
