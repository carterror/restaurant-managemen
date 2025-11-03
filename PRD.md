# Planning Guide

A comprehensive restaurant management system that enables role-based inventory control, order management, and operational analytics for restaurants to optimize costs and streamline service.

**Experience Qualities**:
1. **Efficient** - The interface should minimize clicks and cognitive load, allowing staff to complete tasks quickly during busy service hours
2. **Professional** - Design should convey reliability and precision appropriate for business-critical operations
3. **Clear** - Visual hierarchy and organization must make it instantly obvious what actions are available and what information is being displayed

**Complexity Level**: Complex Application (advanced functionality, accounts)
- Multi-role authentication system with distinct workflows for Admin, Kitchen, and Waiter roles requires sophisticated state management and conditional rendering. The app manages interconnected data (products, recipes, inventory, orders, waste) with real-time updates across different user types.

## Essential Features

### Role-Based Authentication
- **Functionality**: Users login with access codes specific to their role (Admin, Kitchen, Waiter)
- **Purpose**: Ensures appropriate access control and displays role-specific interfaces
- **Trigger**: App launch or logout
- **Progression**: Login screen → Enter code → Validate role → Redirect to role dashboard
- **Success criteria**: Only authorized users access their designated modules; invalid codes show error messages

### Product & Recipe Management (Admin)
- **Functionality**: Create, edit, and delete products/ingredients and recipes with ingredient quantities
- **Purpose**: Centralize inventory control and cost calculation
- **Trigger**: Admin navigates to Products or Recipes section
- **Progression**: View list → Add/Edit button → Form with fields → Save → Update list with confirmation
- **Success criteria**: Products and recipes persist correctly; recipes calculate total cost from ingredients

### Inventory Tracking (Kitchen)
- **Functionality**: Record additional ingredient usage, waste, and real inventory updates
- **Purpose**: Maintain accurate stock levels beyond automated recipe deductions
- **Trigger**: Kitchen staff encounters waste or uses extra ingredients
- **Progression**: Select action type → Choose ingredient → Enter quantity and reason → Submit → Inventory updates
- **Success criteria**: All adjustments reflect in real-time inventory; waste reports are traceable

### Order Management (Waiter & Kitchen)
- **Functionality**: Waiters create orders; Kitchen views incoming orders and marks them complete
- **Purpose**: Streamline service flow from order to preparation
- **Trigger**: Customer places order (Waiter) or order enters system (Kitchen)
- **Progression**: Waiter: Select items → Review → Submit → Kitchen: View queue → Mark complete
- **Success criteria**: Orders appear instantly in kitchen view; inventory deducts automatically on order creation

### Sales & Returns (Waiter)
- **Functionality**: Record completed sales and handle returns/unfinished dishes
- **Purpose**: Track revenue and manage customer issues with inventory adjustments
- **Trigger**: Payment received or customer complaint
- **Progression**: Complete order → Record sale OR Select return reason → Adjust inventory → Confirm
- **Success criteria**: Sales tracked with timestamp; returns restore inventory and log reason

### Analytics Dashboard (Admin)
- **Functionality**: Visual reports on sales, costs, waste, and inventory levels
- **Purpose**: Enable data-driven decisions for purchasing and cost optimization
- **Trigger**: Admin accesses dashboard
- **Progression**: Load dashboard → View charts and metrics → Filter by date range
- **Success criteria**: Charts accurately reflect database totals; updates with new transactions

## Edge Case Handling

- **Insufficient Inventory**: Prevent order creation if stock is unavailable; show warning to waiter
- **Concurrent Access**: Handle multiple users editing same data with optimistic updates
- **Empty States**: Display helpful guidance when no products, recipes, or orders exist
- **Invalid Inputs**: Validate all forms for required fields, negative numbers, and data types
- **Network Issues**: Persist data locally using KV storage; show connection status
- **Role Mismatch**: Redirect users trying to access unauthorized sections

## Design Direction

The design should feel professional and efficient like modern POS systems (Toast, Square) with a clean, utilitarian aesthetic. Minimal decorative elements but strong visual hierarchy to support rapid task completion. The interface should feel trustworthy and precise rather than playful - this is business software where errors cost money.

## Color Selection

Triadic color scheme balancing professional neutrals with role-specific accent colors for instant visual role identification.

- **Primary Color**: Deep Navy Blue (oklch(0.35 0.08 250)) - Communicates professionalism, stability, and trust appropriate for financial/inventory data
- **Secondary Colors**: 
  - Warm Slate (oklch(0.45 0.02 260)) - Supporting backgrounds and less prominent actions
  - Soft Gray (oklch(0.85 0.01 260)) - Muted backgrounds for content areas
- **Accent Color**: Vibrant Orange (oklch(0.68 0.18 45)) - Attention-grabbing for CTAs, alerts, and active states
- **Foreground/Background Pairings**:
  - Background (White oklch(0.98 0 0)): Navy text (oklch(0.25 0.08 250)) - Ratio 10.5:1 ✓
  - Card (Light Gray oklch(0.97 0.01 260)): Navy text (oklch(0.25 0.08 250)) - Ratio 10.2:1 ✓
  - Primary (Deep Navy oklch(0.35 0.08 250)): White text (oklch(0.98 0 0)) - Ratio 8.9:1 ✓
  - Secondary (Warm Slate oklch(0.45 0.02 260)): White text (oklch(0.98 0 0)) - Ratio 6.1:1 ✓
  - Accent (Vibrant Orange oklch(0.68 0.18 45)): Navy text (oklch(0.25 0.08 250)) - Ratio 4.8:1 ✓
  - Muted (Soft Gray oklch(0.85 0.01 260)): Dark Gray text (oklch(0.40 0.02 260)) - Ratio 5.2:1 ✓

## Font Selection

Typefaces should prioritize legibility in fast-paced environments while maintaining a modern, professional appearance. Inter for UI elements ensures excellent readability at all sizes with its generous x-height and open letterforms.

- **Typographic Hierarchy**:
  - H1 (Page Titles): Inter Bold / 32px / -0.02em letter-spacing / 1.2 line-height
  - H2 (Section Headers): Inter SemiBold / 24px / -0.01em letter-spacing / 1.3 line-height
  - H3 (Card Titles): Inter Medium / 18px / 0 letter-spacing / 1.4 line-height
  - Body (Content): Inter Regular / 15px / 0 letter-spacing / 1.5 line-height
  - Small (Labels): Inter Medium / 13px / 0.01em letter-spacing / 1.4 line-height
  - Buttons: Inter SemiBold / 14px / 0.02em letter-spacing / 1

## Animations

Animations should be fast and functional, reinforcing user actions without delaying workflow. Prioritize instant feedback over decorative motion - this is a productivity tool where speed matters.

- **Purposeful Meaning**: Subtle transitions confirm actions (button press, form submission) while page transitions use quick slides to maintain spatial context
- **Hierarchy of Movement**: Critical feedback (order submitted, inventory updated) gets noticeable but brief animation (200ms); secondary elements (hover states, dropdowns) are nearly instant (100ms)

## Component Selection

- **Components**: 
  - Login: Card + Input + Button for role authentication
  - Navigation: Tabs for role switching, Sidebar for admin navigation
  - Product/Recipe Management: Table + Dialog for CRUD operations, Form + Input + Label + Select
  - Order Taking: Card grid + Badge + Button for menu items, Sheet for order summary
  - Kitchen Queue: Card + ScrollArea for order list, Progress indicators for status
  - Analytics: Card + Recharts for data visualization
  - Inventory Adjustments: Select + Input + Textarea for reason, RadioGroup for adjustment type
  - Returns: Dialog + RadioGroup for return reasons, Button for confirmation
  
- **Customizations**: 
  - Custom order card with large tap targets for quick menu selection
  - Custom kitchen order ticket design mimicking physical tickets
  - Role indicator badge in header with color coding
  
- **States**: 
  - Buttons: Default (solid), Hover (slight brighten), Active (scale 0.98), Disabled (opacity 0.5)
  - Inputs: Default (border-input), Focus (ring-2 ring-primary), Error (border-destructive), Success (border-green-500)
  - Cards: Default (border), Hover (shadow-md), Selected (border-primary ring-1)
  
- **Icon Selection**: 
  - @phosphor-icons/react: UserCircle (roles), Package (products), ForkKnife (recipes), ChartBar (analytics), ClipboardText (orders), Warning (waste), ArrowCounterClockwise (returns), Plus/Minus (adjustments)
  
- **Spacing**: 
  - Container padding: p-6 on desktop, p-4 on mobile
  - Card spacing: gap-4 for grids, gap-6 for major sections
  - Form fields: gap-4 vertical spacing
  - Buttons: px-6 py-2.5 for primary, px-4 py-2 for secondary
  
- **Mobile**: 
  - Stack navigation horizontally on desktop, collapse to bottom tabs on mobile
  - Table views convert to stacked cards on mobile (<768px)
  - Forms maintain single column throughout
  - Kitchen queue uses full viewport height on mobile with fixed header
  - Order taking menu uses 2-column grid on mobile, 4-column on desktop
