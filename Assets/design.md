# Easy Shopping --- Design System & UI/UX Specification

> **Document:** `design.md`\
> **Product:** Easy Shopping\
> **Type:** Full-stack e-commerce web application\
> **Design direction:** Premium editorial commerce --- refined, warm,
> minimal, trustworthy, and production-ready.

------------------------------------------------------------------------

## 1. Product Overview

Easy Shopping is a multi-role e-commerce platform connecting customers,
sellers, warehouse staff, and administrators through one integrated
system.

The interface should feel like a polished retail product rather than a
college-project prototype. Use clear information hierarchy, consistent
spacing, meaningful empty states, realistic product content, and
purposeful interactions. Every screen should use the same design system
while adapting its navigation and information density to the active
role.

### Primary user roles

  -----------------------------------------------------------------------
  Role                                Main responsibility
  ----------------------------------- -----------------------------------
  Customer                            Discover products, manage a cart,
                                      place orders, track purchases, and
                                      request returns/refunds.

  Seller                              Manage products and inventory,
                                      process seller-side orders, and
                                      review sales analytics.

  Warehouse Staff                     Receive orders, process and pack
                                      items, prepare dispatch, assign
                                      delivery agents where applicable,
                                      and update delivery status.

  Admin                               Oversee platform activity and
                                      manage customers, sellers,
                                      products, and orders.
  -----------------------------------------------------------------------

There is **no separate Delivery Staff dashboard**. Delivery-related
assignment and status coordination are handled through the Warehouse
Staff workflow.

------------------------------------------------------------------------

## 2. Visual Direction

### Design principles

1.  **Premium, not flashy:** Use restrained gold accents, generous
    whitespace, and confident typography.
2.  **Editorial typography:** Playfair Display gives the brand and major
    headings a distinctive identity; Syne keeps interface text crisp and
    contemporary.
3.  **Warm minimalism:** The warm off-white background should dominate.
    Avoid large areas of pure black or saturated colors.
4.  **Clarity before decoration:** Actions, prices, stock levels, order
    states, and form errors must be immediately understandable.
5.  **Consistent role experiences:** Customer, Seller, Warehouse, and
    Admin screens should share the same visual language.
6.  **Realistic commerce content:** Use believable product names,
    descriptions, prices, ratings, stock counts, and order statuses.

### Overall look

-   Warm ivory page backgrounds.
-   Deep blue-grey navigation, headings, and primary surfaces.
-   Muted gold for selected calls to action and important highlights.
-   Slate-grey borders and secondary controls.
-   Subtle shadows, thin dividers, medium corner radii, and restrained
    transitions.
-   Product photography should be clean, high-quality, consistently
    cropped, and visually dominant on customer-facing screens.

Avoid excessive gradients, glassmorphism, neon colors, cartoon
illustrations, oversized rounded cards, and unnecessary decorative
icons.

------------------------------------------------------------------------

## 3. Brand Identity

### Wordmark

-   Brand name: **Easy Shopping**
-   Render the logo as a **text wordmark**, not as an image.
-   Typeface: Playfair Display.
-   Color: `#DCEEFF` when placed on the dark primary navigation/header
    surface.
-   Use title case: `Easy Shopping`.
-   Keep the wordmark simple; do not add an unrelated icon or symbol.
-   On light backgrounds, use the primary brand color `#2C3A4B` for
    legibility.

### Brand personality

Refined · Dependable · Effortless · Modern · Approachable.

------------------------------------------------------------------------

## 4. Color System

Use these official brand colors consistently. Do not substitute a
different palette.

  -----------------------------------------------------------------------
  Token                   Hex                     Intended use
  ----------------------- ----------------------- -----------------------
  Primary                 `#2C3A4B`               Main navigation,
                                                  headings, primary
                                                  buttons, dark panels,
                                                  key text

  Secondary               `#C9953A`               Select calls to action,
                                                  active highlights,
                                                  premium accents

  Tertiary                `#8A98A7`               Button strokes,
                                                  secondary borders,
                                                  muted controls,
                                                  supporting UI

  Background              `#FBF8F2`               Main page background
                                                  and warm surfaces

  Wordmark                `#DCEEFF`               Logo wordmark on dark
                                                  surfaces
  -----------------------------------------------------------------------

### Supporting neutrals

Use supporting neutrals only to complete the interface; the five
official colors above remain the brand foundation.

-   Surface: `#FFFFFF`
-   Soft surface: `#F4F0E8`
-   Main text: `#26313D`
-   Secondary text: `#687481`
-   Subtle border: `#E4E0D8`
-   Disabled surface: `#ECEAE5`

### Semantic status colors

Status colors may be used sparingly and must always be paired with a
readable text label or icon.

-   Success: muted green.
-   Warning: muted amber.
-   Error: muted red.
-   Information: muted blue.

Do not use semantic colors as replacements for the brand palette.

### Color usage rules

-   Primary buttons: primary background with a light label, or secondary
    gold for a key purchase action.
-   Secondary buttons: light/transparent background with tertiary
    outline and primary text.
-   Destructive actions: semantic error treatment, with a confirmation
    step for irreversible actions.
-   Gold is an accent, not a page background. Do not make every button
    gold.
-   Maintain accessible contrast, especially for small text and disabled
    controls.

------------------------------------------------------------------------

## 5. Typography

### Font families

-   **Display / brand / major headings:** `Playfair Display`
-   **Interface / body / labels / buttons / data:** `Syne`

Provide sensible sans-serif fallbacks if the fonts cannot load.

### Type hierarchy

  Style                 Typeface                Suggested size Weight
  --------------------- ------------------ ------------------- --------
  Wordmark              Playfair Display             28--34 px 600
  Hero heading          Playfair Display     44--60 px desktop 600
  Page heading          Playfair Display             32--40 px 600
  Section heading       Playfair Display             24--28 px 600
  Card heading          Syne                         16--20 px 600
  Body                  Syne                         14--16 px 400
  Supporting text       Syne                         12--14 px 400
  Button / navigation   Syne                         13--15 px 600
  Data / table          Syne                         13--14 px 500

Use responsive scaling on smaller screens. Avoid using Playfair Display
for long paragraphs, tables, or dense dashboard data.

------------------------------------------------------------------------

## 6. Layout, Spacing & Shape

### Grid and page layout

-   Use a consistent centered content container with a maximum width
    around 1440 px.
-   Desktop pages should use a clear 12-column grid where appropriate.
-   Customer-facing pages should prioritize product imagery and browsing
    space.
-   Operational dashboards should prioritize readable tables, filters,
    metrics, and task status.
-   Keep consistent page gutters and align headings, cards, and content
    edges.

### Spacing scale

Use a predictable 4 px-based spacing scale:
`4, 8, 12, 16, 24, 32, 40, 48, 64`.

-   Small control gaps: 8--12 px.
-   Card padding: 20--24 px.
-   Section spacing: 32--48 px.
-   Major page section spacing: 48--64 px.

### Shape and elevation

-   Inputs and compact controls: 6--8 px radius.
-   Cards and panels: 10--14 px radius.
-   Modal/dialog: 14--18 px radius.
-   Use subtle shadows only where elevation clarifies hierarchy.
-   Prefer borders and background contrast over heavy shadows.

------------------------------------------------------------------------

## 7. Shared Components

Create reusable components and variants rather than styling each screen
independently.

### Navigation

-   Customer: brand wordmark, search, category links, account, wishlist
    if implemented, and cart.
-   Dashboard roles: persistent sidebar with role-specific navigation,
    top bar, page title, notifications where implemented, and profile
    menu.
-   Mobile: collapsible navigation or drawer with an obvious open/close
    control.
-   Clearly indicate the current route and active navigation item.

### Buttons

Variants: - Primary - Secondary / outlined - Gold accent - Text /
ghost - Destructive - Icon-only

Every button needs hover, focus-visible, active, disabled, and loading
states. Use concise action labels such as **Add to Cart**, **Place
Order**, **Save Changes**, and **Mark as Packed**.

### Forms

-   Persistent labels above fields.
-   Helpful placeholder text; never use placeholders as the only labels.
-   Inline validation and clear error messages.
-   Required-field indicators.
-   Disabled and loading states.
-   Password visibility toggle on authentication forms.
-   Clear success feedback after save or submit.

### Cards

Use consistent card padding, radius, border, and heading hierarchy.
Avoid nesting cards inside cards without a clear reason.

### Tables

-   Clear column labels and aligned values.
-   Sortable columns only where useful.
-   Search and filters above the table.
-   Status badges with text labels.
-   Pagination for long datasets.
-   Responsive overflow or a mobile list treatment.

### Feedback and overlays

Provide: - Toast notifications for successful lightweight actions. -
Inline alerts for form and workflow errors. - Confirmation dialogs for
destructive or consequential actions. - Empty states with a short
explanation and a relevant next action. - Skeleton/loading states for
asynchronous content.

### Icons

Use a consistent simple line-icon family. Keep icons secondary to text
and provide accessible labels for icon-only controls.

------------------------------------------------------------------------

## 8. Customer Experience & Screens

Customer screens should feel like a premium online store. Product
discovery, pricing, and the purchase path must remain obvious.

### 8.1 Authentication

**Login** - Split-screen composition inspired by the supplied login
layout reference. - Left: deep primary-color informational/brand panel
with wordmark, concise brand message, and restrained visual treatment. -
Right: clean light login card with email/username, password, show/hide
password, remember option if supported, forgot-password link if
implemented, and sign-in action. - Include a clear route to
registration. - Keep the form compact and vertically balanced.

**Registration** - Name, email, password, confirm password, and any
required account fields. - Password guidance and inline validation. -
Clear link back to login.

### 8.2 Customer home / dashboard

-   Strong editorial hero heading and a concise shopping message.
-   Search field with a prominent position.
-   Category navigation and curated product collections.
-   Product sections such as Featured, New Arrivals, Best Sellers, or
    Recommended.
-   Product cards with image, title, price, rating/review information
    when available, and a clear add-to-cart action.
-   Avoid inventing personalization if recommendation logic is not
    implemented.

### 8.3 Search and category listing

-   Search query visible and editable.
-   Category title and short description.
-   Filters relevant to the available product data (for example price,
    category, rating, or availability).
-   Sort options such as featured, price low-to-high, and price
    high-to-low.
-   Responsive product grid.
-   Empty state when no products match.

### 8.4 Product details

-   Large product image/gallery.
-   Product title, price, rating if available, stock/availability, and
    description.
-   Variant selection only when the product data supports variants.
-   Quantity selector with sensible limits.
-   Add to Cart action and clear feedback.
-   Related products only when relevant data exists.

### 8.5 Cart

-   Product thumbnail, name, selected variant if applicable, unit price,
    quantity, and line total.
-   Quantity update and remove actions.
-   Order subtotal and final amount summary.
-   Clear continue-shopping and proceed-to-checkout actions.
-   Empty-cart state with a route back to shopping.

### 8.6 Checkout and payment

-   Order summary and item breakdown.
-   Customer/contact and order information required by the implemented
    data model.
-   Payment method selection using **mock payment data**.
-   Clearly label simulated payment behavior; do not imply a real
    payment gateway is connected.
-   Place Order action with loading and error states.
-   Do not add address creation, address selection, or address
    management flows.

### 8.7 Order confirmation

-   Clear success state and order reference.
-   Ordered items and amount summary.
-   Links to view order details and continue shopping.
-   Do not expose internal implementation data.

### 8.8 Orders and tracking

-   Order list with date, order reference, total, and current status.
-   Order detail view with item summary and status timeline.
-   Status labels should be understandable to customers.
-   Show delivery progress only when status data is available.

### 8.9 Returns and refunds

-   Return/refund request entry point from an eligible order.
-   Select item(s), provide reason, and submit request.
-   Show request status and relevant updates.
-   Include clear eligibility or policy messaging where defined.
-   Do not create a coupon workflow.

### 8.10 Customer profile

-   Basic account details and profile editing.
-   Relevant order/return history shortcuts.
-   Do not add address book or address-management screens.

------------------------------------------------------------------------

## 9. Seller Dashboard & Screens

Seller screens should be data-focused, efficient, and easy to scan. Use
a persistent sidebar and a consistent dashboard header.

### 9.1 Seller overview

-   Sales summary and order metrics.
-   Revenue and order trends only when backed by actual or clearly
    identified mock data.
-   Low-stock or inventory attention panel.
-   Recent orders.
-   Product performance summary.
-   Date-range filters where useful.

### 9.2 Inventory

-   Product table with image, name, SKU/identifier if available,
    category, price, stock, and status.
-   Search, category filters, and sorting.
-   Low-stock indicators.
-   Clear add, edit, and deactivate actions.

### 9.3 Add / edit product

-   Product name, description, category, price, stock quantity, and
    image upload.
-   Validate required fields and numeric values.
-   Preview product information where practical.
-   Save and cancel actions with confirmation/feedback.

### 9.4 Seller orders

-   Orders containing the seller's products.
-   Order reference, date, items, quantities, and fulfillment status.
-   Clear status transitions based on the implemented workflow.
-   Do not show unrelated customer or seller data.

### 9.5 Returns

-   Return/refund requests relevant to the seller.
-   Requested items, reason, date, and status.
-   Review/decision actions only where seller permissions allow them.
-   Keep the status history visible.

------------------------------------------------------------------------

## 10. Warehouse Staff Dashboard & Screens

Warehouse screens are operational. Optimize for speed, accuracy, and
clear task progression.

### 10.1 Warehouse overview

-   Incoming orders awaiting warehouse action.
-   Orders being processed.
-   Packing queue.
-   Ready-for-dispatch count.
-   Recently updated shipments or delivery statuses.

### 10.2 Incoming orders

-   Order reference, item summary, quantities, received time, and
    current status.
-   Search and filters by status/date.
-   Open an order to inspect fulfillment details.

### 10.3 Order processing

-   Confirm items and quantities.
-   Show clear processing status.
-   Prevent accidental duplicate or invalid status transitions.
-   Display validation or stock discrepancies prominently.

### 10.4 Packing

-   Packing checklist and item quantities.
-   Mark items/order as packed only after required checks.
-   Record packing completion and timestamp where supported.

### 10.5 Dispatch readiness

-   List packed orders ready for dispatch.
-   Delivery-agent assignment may be handled here if included in the
    implementation.
-   Provide a clear dispatch-ready state and dispatch action.
-   Do not create a separate Delivery Staff dashboard.

### 10.6 Delivery-status tracking

-   Update and display delivery status through the warehouse workflow as
    appropriate.
-   Use a consistent status timeline.
-   Clearly distinguish packed, dispatched, in transit, delivered, and
    exception states when those states exist in the application.

------------------------------------------------------------------------

## 11. Admin Dashboard & Screens

Admin screens should provide platform-wide visibility and controlled
management actions.

### 11.1 Admin overview

-   Total customers, sellers, products, and orders.
-   Order/revenue summaries when supported by available data.
-   Recent platform activity.
-   Pending issues or records requiring attention.

### 11.2 Customer management

-   Customer list, search, account details, and account status.
-   Restrict sensitive personal information to what the admin role
    genuinely needs.

### 11.3 Seller management

-   Seller list, profile/business details, and account status.
-   Approval or activation actions only if supported by the project
    requirements.

### 11.4 Product management

-   Platform product list.
-   Search, category/status filters, and product visibility controls.
-   Clear audit-friendly confirmation for consequential changes.

### 11.5 Order monitoring

-   Platform-wide order list.
-   Filter by order status, date, customer, or seller where supported.
-   Order details and fulfillment timeline.
-   Admin monitoring should not silently bypass role-specific workflow
    rules.

------------------------------------------------------------------------

## 12. Responsive Behavior

Design desktop-first for dashboard efficiency while ensuring the full
application remains usable on tablets and mobile devices.

### Desktop

-   Full customer navigation.
-   Multi-column product grids.
-   Persistent dashboard sidebar.
-   Full data tables and metric cards.

### Tablet

-   Reduced product grid columns.
-   Sidebar collapses or becomes a drawer.
-   Tables may scroll horizontally or switch to compact rows.
-   Preserve touch-friendly controls.

### Mobile

-   Compact header with menu, search access, and cart.
-   Single- or two-column product grid depending on available width.
-   Dashboard navigation in a drawer.
-   Convert dense tables into stacked cards where practical.
-   Keep primary actions reachable and avoid horizontal page overflow.
-   Forms should use full-width fields and comfortable touch targets.

------------------------------------------------------------------------

## 13. Interaction & Motion

-   Use short, subtle transitions for hover, focus, menus, dialogs, and
    state changes.
-   Avoid animations that delay shopping or operational tasks.
-   Product cards may have a restrained image hover treatment.
-   Buttons should provide immediate pressed/loading feedback.
-   Add-to-cart should update the cart count and provide clear
    confirmation.
-   Checkout should prevent duplicate submissions while processing.
-   Workflow status changes should update the visible state after
    successful server confirmation.
-   Respect reduced-motion preferences.

------------------------------------------------------------------------

## 14. Accessibility & Usability

-   Maintain readable contrast for text and controls.
-   Use semantic headings and landmarks.
-   All interactive controls must be keyboard accessible.
-   Provide visible focus indicators.
-   Associate form labels and validation messages with their inputs.
-   Do not communicate status through color alone.
-   Use descriptive alt text for meaningful product images.
-   Ensure dialogs have clear titles, focus handling, and dismissal
    behavior.
-   Use sufficiently large touch targets.
-   Keep language direct and avoid unexplained technical terms in
    customer-facing screens.

------------------------------------------------------------------------

## 15. Data Integrity & UI States

The design must reflect the actual application state rather than
presenting decorative or misleading information.

For every data-driven screen, account for: - Initial loading. - Empty
data. - Successful data load. - Search/filter with no matches. -
Validation errors. - Server/network errors. - Permission denied. -
Successful create/update/delete. - Disabled or unavailable actions.

Use realistic mock data during development, but visually distinguish
simulated payment and sample analytics from real integrations. Never
show a successful order, payment, dispatch, or refund before the
corresponding application operation succeeds.

------------------------------------------------------------------------

## 16. Project Scope Constraints

The following constraints are intentional and must be respected
throughout the design:

-   No coupon application or coupon-management feature.
-   No address selection, address creation, or address-management
    screens.
-   Payment methods use mock/simulated data; do not present a real
    payment gateway as integrated.
-   Returns and refunds are part of the customer and relevant
    operational workflows.
-   No separate Delivery Staff dashboard.
-   Warehouse Staff handles order receipt, processing, packing, dispatch
    readiness, delivery-agent assignment where applicable, and
    delivery-status tracking.
-   Keep all role dashboards connected to the same underlying order,
    product, inventory, and user workflows.

Do not add unrelated features merely to fill space or increase the
number of screens.

------------------------------------------------------------------------

## 17. Quality Checklist

Before considering a screen complete, verify:

-   [ ] It follows the official Easy Shopping palette.
-   [ ] Playfair Display and Syne are used consistently.
-   [ ] The wordmark is text, not an image.
-   [ ] Layout spacing, alignment, and component styles are consistent.
-   [ ] The primary action is visually obvious.
-   [ ] Loading, empty, error, success, and disabled states are
    considered.
-   [ ] Responsive behavior is defined.
-   [ ] Forms have labels and useful validation.
-   [ ] Tables and status indicators are readable.
-   [ ] Role permissions and project scope are respected.
-   [ ] No coupon or address-management flow has been introduced.
-   [ ] Payment is clearly represented as mock/simulated.
-   [ ] No separate Delivery Staff dashboard has been created.
-   [ ] All displayed data and status changes correspond to the
    implemented workflow.

------------------------------------------------------------------------

## 18. Implementation Guidance

Treat this document as the shared source of truth for the frontend
design. Build reusable design tokens and components before implementing
individual screens.

Suggested token names:

``` css
:root {
  --color-primary: #2C3A4B;
  --color-secondary: #C9953A;
  --color-tertiary: #8A98A7;
  --color-background: #FBF8F2;
  --color-wordmark: #DCEEFF;

  --font-display: "Playfair Display", Georgia, serif;
  --font-ui: "Syne", sans-serif;

  --color-surface: #FFFFFF;
  --color-text: #26313D;
  --color-text-muted: #687481;
  --color-border: #E4E0D8;

  --radius-control: 8px;
  --radius-card: 12px;
  --radius-dialog: 16px;
}
```

Use these tokens consistently across customer pages and all role
dashboards. If a design decision conflicts with a project scope
constraint, the scope constraint takes priority.
