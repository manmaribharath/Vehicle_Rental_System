# Design Brief

**Objective**: Bike Rental Web Application with dark mode, neon accent colors, mobile-first design

**Category**: Productivity / CRUD (Inventory + Booking + Admin)

**Aesthetic**: Minimalist, high-contrast, tech-forward. Deep charcoal dark mode with vibrant neon green/orange accents. No gradients, minimal decoration. Information-dense but scannable.

**Tone**: Modern, utilitarian, anti-skeuomorphic. Direct and efficient UI that prioritizes action and clarity.

## Palette

| Token | OKLCH | Usage |
|-------|-------|-------|
| **Primary (Neon Green)** | 0.70 0.15 142 | Book/Checkout CTAs, active states, confirmations |
| **Accent (Neon Orange)** | 0.65 0.16 38 | Secondary actions, warnings, destructive states |
| **Background** | 0.12 0 0 | Page background, primary surface |
| **Card** | 0.16 0 0 | Bike listing cards, content containers |
| **Border** | 0.25 0 0 | Subtle dividers, input borders |
| **Foreground** | 0.92 0 0 | Primary text, maximum readability |
| **Muted** | 0.25 0 0 | Secondary text, disabled states |
| **Destructive** | 0.60 0.20 22 | Delete, cancel, error actions |

## Typography

| Role | Font | Scale | Usage |
|------|------|-------|-------|
| **Display** | GeneralSans | 24–32px (title), 18–20px (heading) | Page titles, section headers, card titles |
| **Body** | DMSans | 14–16px | Content, labels, navigation, forms |
| **Mono** | GeistMono | 12–14px | Code snippets, prices, admin data tables |

## Elevation & Depth

- **Background**: Deep flat surface (L: 0.12)
- **Card**: Slightly elevated (L: 0.16), 4px bottom border in border color
- **Input**: Sunken (L: 0.22), focuses to bright primary ring
- **Shadow**: Subtle (`shadow-sm` on cards, `shadow-elevated` for modals)

## Structural Zones

| Zone | Background | Border | Treatment |
|------|-----------|--------|-----------|
| **Header/Nav** | Card (0.16) | Bottom border in primary green | Sticky, 8px padding, logo + menu |
| **Main Content** | Background (0.12) | None | Grid layout for bike cards, 16px gap |
| **Sidebar/Admin** | Card (0.16) | Right border in border color | Sticky nav, 200px fixed width |
| **Footer** | Muted (0.25) | Top border in border color | Center-aligned, secondary text |
| **Modal/Overlay** | Popover (0.20) | Border in border color | Rounded corners (8px), `shadow-elevated` |

## Shape Language

- **Buttons**: 4px radius (minimal, utilitarian)
- **Cards**: 8px radius (soft but restrained)
- **Inputs**: 4px radius (form fields tight and efficient)
- **Icons**: 20×20px, 24×24px (geometric, crisp)

## Component Patterns

| Component | Style | Notes |
|-----------|-------|-------|
| **Primary Button** | Neon green bg, black text, 4px radius | All CTAs: Book, Checkout, Confirm |
| **Secondary Button** | Card bg, border, muted text, hover: bright accent | Cancel, Back, Secondary actions |
| **Accent Badge** | Orange bg (20% opacity), orange text, xs font | Warnings, stock alerts, action required |
| **Success Badge** | Green bg (20% opacity), green text | Booking confirmed, payment success |
| **Bike Card** | Card bg, 8px radius, 1px border | Image 200px, title + price + stock, hover: border-primary |
| **Input Field** | Input bg (0.22), border color, focus: primary ring | Form fields, search, delivery address |
| **Data Table** | Card bg, green header row, striped alt rows | Admin bookings, stock, bike models |

## Spacing & Rhythm

- **Gutters**: 16px (mobile), 24px (tablet), 32px (desktop)
- **Component spacing**: 8px (tight), 16px (standard), 24px (large)
- **Card padding**: 16px (lists), 20px (detail views)
- **Mobile breakpoints**: 320px (xs), 640px (sm), 768px (md), 1024px (lg)

## Motion

| Animation | Duration | Curve | Trigger |
|-----------|----------|-------|---------|
| **Fade In** | 400ms | ease-out | Page load, modal open |
| **Slide Up** | 400ms | ease-out | Form validation, notification |
| **Pulse Glow** | 2s infinite | ease-in-out | Active primary button, loading |
| **Transition Smooth** | 300ms | cubic-bezier(0.4, 0, 0.2, 1) | Hover, focus, state change |

## Signature Detail

Neon green bottom border on header/nav and primary interactive elements creates a "hot edge" visual accent. Used sparingly to guide eye to critical actions. Orange accent reserved for secondary/warning contexts creates a clear secondary CTA vocabulary.

## Constraints

- ✓ Dark mode only (no light mode)
- ✓ Mobile-first (min 320px, responsive to 1400px)
- ✓ No gradients (solid colors only)
- ✓ No skeuomorphism (flat, utilitarian)
- ✓ High contrast (WCAG AAA for all text on backgrounds)
- ✓ Information density prioritized for admin dashboard
- ✓ Minimal animations (performance on mobile)
