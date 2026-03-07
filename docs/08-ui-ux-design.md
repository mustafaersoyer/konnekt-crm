# Konnekt — UI/UX Design System

## 1. Design Philosophy

Konnekt follows a **"Warm Premium"** design direction — combining the human warmth of modern CRM tools like Attio and Folk with the polished, premium quality of Stripe and Vercel dashboards.

### Core Principles

| Principle | Description |
|-----------|-------------|
| **Clarity** | Every element has a purpose. No decorative clutter. Information hierarchy is immediately obvious. |
| **Warmth** | Soft tones, rounded corners, and subtle color accents make the interface feel approachable — not cold or clinical. Users spend hours in a CRM; it should feel comfortable. |
| **Density-aware** | Balanced data density — enough information visible without scrolling, but never overwhelming. Tables, lists, and detail pages are optimized for scan-ability. |
| **Keyboard-first** | Power users navigate entirely by keyboard. Command palette (Cmd+K), vim-style table navigation (J/K), shortcuts for every action. Mouse is supported but never required. |
| **Consistency** | Same patterns everywhere. A form in Contacts works identically to a form in Deals. Learn once, use everywhere. |

### Design References

| Reference | What We Take |
|-----------|-------------|
| Attio | Warm neutral tones, entity color coding, avatar-centric contact views |
| Stripe Dashboard | Typography hierarchy, dark mode quality, card-based KPI layout, polished micro-interactions |
| Linear | Command palette, keyboard shortcuts, sidebar navigation, minimal chrome |
| Vercel | Subtle shadows, clean data tables, monochrome base with accent pops |
| HubSpot | Balanced data density, breadcrumb navigation, settings page layout |

---

## 2. Color System

### 2.1 Neutral Palette (Warm Gray)

Not pure gray — every shade has a subtle warm undertone (yellowish/beige tint). This prevents the "cold spreadsheet" feeling common in data-heavy apps.

**Light Mode:**

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#FAFAF8` | Page background |
| `--surface` | `#FFFFFF` | Card, dialog, dropdown backgrounds |
| `--muted` | `#F5F5F0` | Secondary backgrounds, table header, hover |
| `--border` | `#E8E5DF` | Borders, dividers |
| `--border-subtle` | `#F0EDE8` | Very subtle separators |
| `--text-primary` | `#1C1917` | Headings, primary text |
| `--text-secondary` | `#57534E` | Body text, descriptions |
| `--text-tertiary` | `#A8A29E` | Placeholder, disabled, metadata |

**Dark Mode:**

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#171412` | Page background (warm dark, not pure black) |
| `--surface` | `#1F1B18` | Card, dialog backgrounds |
| `--muted` | `#292524` | Secondary backgrounds, hover |
| `--border` | `#3D3835` | Borders, dividers |
| `--border-subtle` | `#2E2A27` | Subtle separators |
| `--text-primary` | `#FAFAF8` | Headings, primary text |
| `--text-secondary` | `#A8A29E` | Body text, descriptions |
| `--text-tertiary` | `#78716C` | Placeholder, disabled |

### 2.2 Accent Color (Rich Blue)

Primary action color used for buttons, links, focus rings, and active states. Rich Blue conveys trust, reliability, and professionalism — the universal signal for confidence and credibility in a CRM product.

| Token | Value | Usage |
|-------|-------|-------|
| `--primary` | `#2563EB` | Primary buttons, active nav items |
| `--primary-hover` | `#1D4ED8` | Button hover |
| `--primary-light` | `#EFF6FF` | Light: primary badge bg, selected row |
| `--primary-muted` | `rgba(37,99,235,0.07)` | Subtle tint for hover, active row |
| `--ring` | `#2563EB / 30%` | Focus ring (semi-transparent) |

### 2.3 Entity Colors

Each CRM domain has a fixed color. Used in sidebar icons, badges, tags, and entity type indicators.

| Entity | Color | Hex | Usage Example |
|--------|-------|-----|---------------|
| Contacts | Blue | `#3B82F6` | Contact avatar fallback ring, tag |
| Companies | Teal | `#14B8A6` | Company icon, badge |
| Deals | Violet | `#8B5CF6` | Pipeline stage headers, deal value badge |
| Tasks | Amber | `#F59E0B` | Task priority indicator, overdue badge |
| Tickets | Orange | `#F97316` | Ticket status badge, priority ring |
| Automations | Pink | `#EC4899` | Automation active indicator |
| Analytics | Cyan | `#06B6D4` | Chart accent, metric highlight |

Entity colors are used at **low opacity** (10-15%) for backgrounds and **full opacity** for icons and small indicators. Never as large solid fills.

### 2.4 Semantic Colors

| Purpose | Light | Dark | Usage |
|---------|-------|------|-------|
| Success | `#22C55E` | `#4ADE80` | Won deal, task complete, success toast |
| Warning | `#F59E0B` | `#FBBF24` | Overdue task, approaching SLA |
| Error | `#EF4444` | `#F87171` | Validation error, lost deal, failed job |
| Info | `#3B82F6` | `#60A5FA` | Info toast, help text |

---

## 3. Typography

### 3.1 Font Families

| Type | Font | Fallback | Usage |
|------|------|----------|-------|
| Sans-serif | Inter | `system-ui, -apple-system, sans-serif` | All UI text |
| Monospace | JetBrains Mono | `ui-monospace, monospace` | API keys, code, IDs |

Inter is chosen for its excellent readability at small sizes, wide weight range, and tabular numbers feature (important for aligning numbers in tables and KPI cards).

### 3.2 Type Scale

| Name | Size | Line Height | Weight | Usage |
|------|------|-------------|--------|-------|
| `xs` | 11px | 16px | 400 | Metadata, timestamps, table footer |
| `sm` | 13px | 18px | 400 | Table cells, secondary text, form labels |
| `base` | 14px | 20px | 400 | Body text, descriptions, form inputs |
| `lg` | 16px | 24px | 500 | Card titles, section headers |
| `xl` | 18px | 28px | 600 | Page titles |
| `2xl` | 24px | 32px | 600 | Dashboard page title |
| `3xl` | 30px | 36px | 700 | KPI numbers (large metric display) |

**Note:** Base font size is 14px, not 16px. This is intentional — CRM interfaces need to show more data in less space. 14px with Inter is highly readable.

### 3.3 Weight Usage

| Weight | Name | Usage |
|--------|------|-------|
| 400 | Regular | Body text, table cells, form inputs |
| 500 | Medium | Labels, nav items, card titles, badges |
| 600 | Semibold | Page titles, section headers, column headers |
| 700 | Bold | KPI metric numbers only |

---

## 4. Spacing & Density

### 4.1 Spacing Scale (4px grid)

| Token | Value | Usage |
|-------|-------|-------|
| `spacing-1` | 4px | Inline element gap, icon-text gap |
| `spacing-2` | 8px | Between related elements, compact padding |
| `spacing-3` | 12px | Form field gap, list item padding |
| `spacing-4` | 16px | Card padding, section gap |
| `spacing-6` | 24px | Page padding (desktop), between sections |
| `spacing-8` | 32px | Major section separation |
| `spacing-12` | 48px | Page top margin |
| `spacing-16` | 64px | Extra large gaps (rare) |

### 4.2 Density Targets

| Element | Height/Size | Notes |
|---------|-------------|-------|
| Table row | 44px | Comfortable for click targets, allows avatar + text |
| Table header | 40px | Slightly shorter than rows |
| Button (default) | 36px | Standard button height |
| Button (sm) | 32px | Compact contexts (table actions, toolbars) |
| Input field | 36px | Same as button for alignment |
| Sidebar nav item | 36px | Icon + text, comfortable spacing |
| Command palette | 40px per item | Easy to scan quickly |
| Kanban card | ~100px | Value + contact + days in stage |
| KPI card | ~120px | Number + label + trend |

### 4.3 Layout Dimensions

| Element | Value |
|---------|-------|
| Sidebar width (expanded) | 240px |
| Sidebar width (collapsed) | 64px |
| Page max content width | Fluid (no max-width) |
| Detail page sidebar | 320px |
| Dialog width (sm) | 400px |
| Dialog width (md) | 560px |
| Dialog width (lg) | 720px |
| Page padding (desktop) | 24px |
| Page padding (mobile) | 16px |

---

## 5. Component Design Language

### 5.1 Border Radius

| Context | Radius | Elements |
|---------|--------|----------|
| Small | 6px | Buttons, inputs, badges, tags |
| Medium | 8px | Cards, dropdowns, tooltips |
| Large | 12px | Dialogs, modals, popovers |
| Full | 9999px | Avatars, pill badges, toggle |

### 5.2 Shadows

Shadows use warm tones (not pure black) for a softer appearance.

| Level | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | `0 1px 2px rgba(28, 25, 23, 0.05)` | Cards, elevated surfaces |
| `shadow-md` | `0 4px 12px rgba(28, 25, 23, 0.08)` | Dropdowns, popovers |
| `shadow-lg` | `0 12px 32px rgba(28, 25, 23, 0.12)` | Dialogs, modals, command palette |

In dark mode, shadows are replaced with subtle border emphasis since shadows are less visible on dark backgrounds.

### 5.3 Buttons

| Variant | Style | Usage |
|---------|-------|-------|
| Primary | Solid blue bg, white text | Main action: "Save", "Create" |
| Secondary | Subtle border, transparent bg | Secondary action: "Cancel", "Filter" |
| Ghost | No border, no bg, hover bg | Tertiary action: icon buttons, nav items |
| Destructive | Red bg or red text (ghost) | Delete, remove, revoke |
| Link | Text only, underline on hover | Inline text actions |

All buttons include a focus-visible ring, disabled state (50% opacity, no pointer events), and a loading state (spinner replacing text).

### 5.4 Inputs

- Height: 36px
- Border: 1px solid `--border`
- Background: `--surface`
- Focus: 2px ring in `--ring` color, border changes to `--primary`
- Error: red border + error message below (13px, red)
- Disabled: reduced opacity, `not-allowed` cursor
- Placeholder: `--text-tertiary` color

### 5.5 Badges & Tags

| Type | Style | Usage |
|------|-------|-------|
| Status badge | Dot + text, subtle bg | Deal stage, ticket status, task status |
| Entity tag | Rounded pill, entity color bg (10%), entity color text | Contact tags, category labels |
| Count badge | Small circle, primary bg, white text | Notification count, unread items |

### 5.6 Avatars

- Sizes: 24px (inline/table), 32px (list), 40px (card), 64px (detail header)
- Shape: Full circle
- Fallback: initials on entity-colored background
- Group: Overlapping stack with +N indicator

---

## 6. Layout System

### 6.1 App Shell

```
┌──────────────────────────────────────────────────────┐
│ ┌──────────┐ ┌─────────────────────────────────────┐ │
│ │          │ │ Header                              │ │
│ │          │ │ Breadcrumb · Page Title · Actions   │ │
│ │ Sidebar  │ ├─────────────────────────────────────┤ │
│ │          │ │                                     │ │
│ │ Logo     │ │ Main Content                        │ │
│ │ Nav      │ │                                     │ │
│ │ items    │ │ (Tables, forms, kanban, dashboard)  │ │
│ │          │ │                                     │ │
│ │          │ │                                     │ │
│ │ ──────── │ │                                     │ │
│ │ Workspace│ │                                     │ │
│ │ User     │ │                                     │ │
│ └──────────┘ └─────────────────────────────────────┘ │
└──────────────────────────────────────────────────────┘
```

### 6.2 Sidebar

- **Top:** Logo (collapsed: icon only)
- **Middle:** Navigation items with icons + labels. Active item has blue left border + subtle background.
- **Divider:** Between main nav and settings/admin
- **Bottom:** Workspace switcher dropdown + user avatar with dropdown (profile, logout)
- **Collapse:** Toggle button at the bottom. Collapsed shows icons only with tooltips.

### 6.3 Header

- Left: Breadcrumb trail (e.g., `Contacts / John Doe`)
- Right: Action buttons for the current page (e.g., "New Contact", "Import")
- No separate page title element — the last breadcrumb item serves as the page title (bold weight)

### 6.4 Responsive Behavior

| Breakpoint | Behavior |
|------------|----------|
| `>= 1024px` | Sidebar expanded, full layout |
| `768px - 1023px` | Sidebar collapsed (icon-only), expandable on hover |
| `< 768px` | Sidebar hidden, hamburger menu opens drawer overlay |

Detail page right sidebar stacks below the main content on screens < 1024px.

---

## 7. Navigation Patterns

### 7.1 Primary Navigation (Sidebar)

```
Dashboard          (LayoutDashboard icon)
─────────
Contacts           (Users icon)
Companies          (Building2 icon)
Deals              (TrendingUp icon)
Tasks              (CheckSquare icon)
Tickets            (LifeBuoy icon)
─────────
Automations        (Zap icon)
─────────
Settings           (Settings icon)
```

Each nav item shows an unread/pending count badge when relevant (e.g., overdue tasks, open tickets).

### 7.2 Command Palette (Cmd+K)

Full-screen overlay with search input. Sections:

| Section | Examples |
|---------|----------|
| Recent | Recently viewed contacts, deals, tickets |
| Navigation | "Go to Contacts", "Go to Settings" |
| Actions | "Create Contact", "Create Deal", "Import CSV" |
| Search Results | Matching contacts, companies, deals (real-time) |

### 7.3 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd+K` | Open command palette |
| `N` | Create new (context-aware: new contact on contacts page) |
| `/` | Focus search input |
| `J` / `K` | Navigate table rows down/up |
| `Enter` | Open selected item |
| `Escape` | Close dialog/palette, deselect |
| `Cmd+S` | Save form |
| `?` | Show keyboard shortcuts help |

---

## 8. Data Display Patterns

### 8.1 DataTable

The primary data display component. Used for contacts, companies, tasks, tickets.

```
┌─────────────────────────────────────────────────────────┐
│ Filter bar: [Search...] [Status ▾] [Owner ▾] [+ Filter] │
├────┬──────────┬───────────┬─────────┬──────┬────────────┤
│ ☐  │ Name ↕   │ Email     │ Company │ Tags │ Created    │
├────┼──────────┼───────────┼─────────┼──────┼────────────┤
│ ☐  │ ●J. Doe  │ j@ex.com  │ Acme    │ VIP  │ 2 days ago │
│ ☐  │ ●J. Smith│ js@ex.com │ Corp    │      │ 1 week ago │
│    │          │           │         │      │            │
├────┴──────────┴───────────┴─────────┴──────┴────────────┤
│ Showing 1-50 of 1,250            [◀ 1 2 3 ... 25 ▶]    │
└─────────────────────────────────────────────────────────┘
```

Features:
- Sortable columns (click header to toggle asc/desc)
- Column visibility toggle (settings icon in header)
- Resizable columns (drag column border)
- Row hover: subtle background change + row action icons appear (edit, delete)
- Checkbox column for bulk selection
- Bulk actions toolbar appears when items selected (tag, assign, delete, export)
- Empty state: illustration + "No contacts yet" + CTA button
- Loading state: skeleton rows (shimmer animation)

### 8.2 Kanban Board (Deal Pipeline)

```
┌─────────────────────────────────────────────────────────┐
│ Pipeline: [Sales Pipeline ▾]     Total: €125,000        │
├──────────┬──────────┬──────────┬──────────┬─────────────┤
│ Lead     │ Qualified│ Proposal │ Negotiat.│ Won         │
│ €15,000  │ €35,000  │ €45,000  │ €30,000  │ €125,000   │
│ 5 deals  │ 3 deals  │ 4 deals  │ 2 deals  │ 8 deals    │
├──────────┼──────────┼──────────┼──────────┼─────────────┤
│┌────────┐│┌────────┐│          │          │             │
││Acme    ││├Deal B  ││          │          │             │
││€5,000  │││€12,000 ││          │          │             │
││J. Doe  │││J.Smith ││          │          │             │
││12 days │││3 days  ││          │          │             │
│└────────┘│└────────┘│          │          │             │
│┌────────┐│          │          │          │             │
││Deal C  ││          │          │          │             │
││€3,500  ││          │          │          │             │
│└────────┘│          │          │          │             │
└──────────┴──────────┴──────────┴──────────┴─────────────┘
```

- Stage columns: header shows stage name + total value + deal count
- Deal cards: company name, deal value, contact name, days in current stage
- Drag & drop between stages (dnd-kit)
- Card hover: subtle elevation increase
- Dragging card: slight scale up (1.02) + deeper shadow
- Column headers use a subtle color bar (stage color or entity color)

### 8.3 Detail Page Layout

Used for contact detail, deal detail, ticket detail, etc.

```
┌─────────────────────────────────────────────────────────┐
│ ← Back to Contacts                                      │
├─────────────────────────────────┬───────────────────────┤
│                                 │                       │
│  ●  John Doe                    │ Company               │
│     CTO at Acme Inc             │ ● Acme Inc            │
│     john@acme.com · +49 170...  │                       │
│     [Edit] [Delete] [...]       │ Deals (2)             │
│                                 │ ● Enterprise Plan €5K │
│  ┌────────────────────────────┐ │ ● Support Pkg    €2K  │
│  │ Overview │Activities│Deals │ │                       │
│  ├────────────────────────────┤ │ Tags                  │
│  │                            │ │ [VIP] [Enterprise]    │
│  │  Activity timeline here    │ │                       │
│  │                            │ │ Owner                 │
│  │  ● Note added — 2h ago    │ │ ● Sarah K.            │
│  │  ● Email sent — 1d ago    │ │                       │
│  │  ● Call logged — 3d ago   │ │ Created               │
│  │                            │ │ Jan 15, 2026          │
│  └────────────────────────────┘ │                       │
└─────────────────────────────────┴───────────────────────┘
```

- Left area (fluid): main content with tabbed sections
- Right sidebar (320px fixed): linked entities, metadata, quick info
- Right sidebar collapses below main content on mobile/tablet
- Tab bar: Overview, Activities, Deals, Tickets, Notes (varies by entity type)

### 8.4 KPI Cards (Dashboard)

```
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ Total        │ │ Open Deals   │ │ Revenue      │ │ Open Tickets │
│ Contacts     │ │              │ │ (Won)        │ │              │
│              │ │              │ │              │ │              │
│ 1,247        │ │ 23           │ │ €125,400     │ │ 8            │
│ ↑ 12% ▴▴▴▴  │ │ ↑ 3 new ▴▴▴ │ │ ↑ 18% ▴▴▴▴▴ │ │ ↓ 2 less ▾▾ │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

- Large number (3xl, bold)
- Label above the number (sm, secondary text)
- Trend indicator below: arrow + percentage/count + sparkline mini chart
- Trend color: green (positive), red (negative), gray (neutral)

---

## 9. Form Patterns

### 9.1 Form Layout

- Labels above inputs (not inline/floating — better for scan-ability)
- Full-width inputs inside dialog/card containers
- Related fields grouped with a section title and subtle divider
- Required fields: no asterisk — instead, optional fields are marked "(optional)"
- Standard dialog form has max 2 columns on desktop, 1 on mobile

### 9.2 Field Types

| Type | Component | Notes |
|------|-----------|-------|
| Text | Input | Standard single-line input |
| Long text | Textarea or Tiptap editor | Notes, descriptions |
| Select | Combobox (searchable dropdown) | Status, owner, pipeline |
| Multi-select | Tag input with combobox | Tags, categories |
| Date | Date picker (popover calendar) | Due date, close date |
| Number | Input with type="number" | Deal value, phone |
| Toggle | Switch | Boolean fields, enable/disable |
| File | Dropzone + file list | Avatars, attachments |

### 9.3 Validation

- Validate on blur (not on every keystroke — too aggressive)
- Show error message below the field in red, 13px
- Scroll to first error on submit
- Disable submit button while form is submitting (show spinner)
- On success: close dialog + show success toast + invalidate relevant React Query cache

### 9.4 Dialog (Modal) Forms

- Used for: create/edit contact, create deal, create task, etc.
- Header: title + close (X) button
- Body: form fields
- Footer: Cancel (secondary) + Submit (primary) — right-aligned
- Close on Escape key, close on backdrop click
- Focus trap inside dialog (tab stays within)

---

## 10. Animation & Micro-interactions

### 10.1 Timing

| Speed | Duration | Easing | Usage |
|-------|----------|--------|-------|
| Fast | 150ms | `ease-out` | Hover effects, button feedback, tooltips |
| Normal | 200ms | `ease-in-out` | Dropdown open/close, tab switch, sidebar collapse |
| Slow | 300ms | `ease-in-out` | Dialog open/close, page transitions, command palette |

### 10.2 Specific Animations

| Element | Animation |
|---------|-----------|
| Dialog | Fade in + slight scale up (0.95 → 1.0) |
| Dropdown | Fade in + slide down (4px) |
| Toast | Slide in from right |
| Skeleton loading | Shimmer gradient sweep (left to right, infinite) |
| Kanban card drag | Scale to 1.02 + shadow-lg + slight rotation (1deg) |
| Sidebar collapse | Width transition 240px → 64px |
| Table row hover | Background color change (instant, no transition needed) |
| Button click | Subtle scale down (0.98) on `:active` |
| Page navigation | No transition (instant — speed is priority) |

### 10.3 Reduced Motion

When `prefers-reduced-motion: reduce` is active:
- All transitions set to 0ms
- Skeleton shimmer replaced with static gray
- Kanban drag has no scale/rotation, only shadow change
- Dialog opens instantly without animation

---

## 11. Accessibility

### 11.1 Standards

Target: **WCAG 2.1 Level AA** compliance.

### 11.2 Color & Contrast

- Minimum contrast ratio: 4.5:1 for normal text, 3:1 for large text (18px+ or 14px bold)
- Never rely on color alone to convey information — always pair with icons, text, or patterns
- Entity colors pass contrast checks against their respective backgrounds

### 11.3 Keyboard Navigation

- All interactive elements focusable via Tab
- Focus-visible ring (2px, `--ring` color) on all focusable elements
- Skip-to-content link (visible on focus) at the top of the page
- Escape closes any overlay (dialog, dropdown, command palette)
- Arrow keys navigate within menus, listboxes, and table rows

### 11.4 Screen Readers

- ARIA labels on all icon-only buttons (e.g., `aria-label="Delete contact"`)
- ARIA live regions for toast notifications and dynamic content updates
- Semantic HTML: `<nav>`, `<main>`, `<aside>`, `<header>`, proper heading hierarchy
- Table headers use `<th scope="col">` for column headers
- Form fields linked to labels via `htmlFor` / `id`

### 11.5 Other

- Touch targets minimum 44x44px on mobile
- Text resizable up to 200% without loss of functionality
- No content behind hover-only interactions (hover reveals are supplementary, not required)

---

## 12. Dark Mode

### 12.1 Strategy

Dark mode is a **first-class citizen**, not an afterthought.

- Base: warm dark gray (`#171412`), not pure black — reduces eye strain and matches the warm personality
- Surfaces: layered with progressively lighter warm grays (elevation = lightness)
- Shadows: replaced with subtle border emphasis (borders become slightly more visible in dark mode)
- Charts: adjusted color palette for visibility on dark backgrounds
- Images/avatars: no special treatment needed (they provide their own contrast)

### 12.2 Implementation

- Controlled via CSS variables — one variable change switches the entire theme
- User preference stored in localStorage, defaults to system preference (`prefers-color-scheme`)
- Toggle in user menu (sun/moon icon) with three states: Light, Dark, System
- No flash of wrong theme on page load (theme applied in `<head>` script before render)

### 12.3 Elevation in Dark Mode

| Layer | Background | Usage |
|-------|------------|-------|
| Base | `#171412` | Page background |
| Surface 1 | `#1F1B18` | Cards, sidebar |
| Surface 2 | `#292524` | Dropdowns, popovers, hover |
| Surface 3 | `#3D3835` | Active/selected elements |

---

## 13. Icon System

### 13.1 Library

Lucide React — consistent stroke-based icons, tree-shakeable, MIT licensed.

### 13.2 Sizes

| Context | Size | Stroke Width |
|---------|------|-------------|
| Inline (with text) | 16px | 1.5px |
| Nav item / button | 20px | 1.5px |
| Empty state | 48px | 1px |
| Feature illustration | 64px+ | 1px |

### 13.3 Usage Rules

- Icons accompany text — never standalone without a tooltip or ARIA label
- Sidebar nav items: icon + label (collapsed: icon only with tooltip)
- Table actions: icon-only buttons with tooltips (edit, delete, more)
- Status indicators: colored dot + text (not icon-only)

---

## 14. Key Page Compositions

### 14.1 Dashboard

```
┌─────────────────────────────────────────────────────┐
│ Dashboard                                           │
├──────────┬──────────┬──────────┬────────────────────┤
│ KPI:     │ KPI:     │ KPI:     │ KPI:               │
│ Contacts │ Open     │ Revenue  │ Open               │
│          │ Deals    │ (Won)    │ Tickets            │
├──────────┴────┬─────┴──────────┴────────────────────┤
│ Pipeline      │ Revenue Over Time                   │
│ Funnel        │ (Bar/line chart)                    │
│ (Chart)       │                                     │
├───────────────┼─────────────────────────────────────┤
│ Recent        │ Upcoming Tasks                      │
│ Activity Feed │ (Due today, overdue)                │
│               │                                     │
└───────────────┴─────────────────────────────────────┘
```

- Date range selector in the header (7d, 30d, 90d, 12m, custom)
- KPI cards: 4 across on desktop, 2x2 on tablet, stacked on mobile
- Charts: 2-column grid on desktop, stacked on mobile
- Bottom widgets: 2-column grid

### 14.2 List Page (Contacts, Tasks, Tickets)

```
┌─────────────────────────────────────────────────────┐
│ Contacts                          [Import] [+ New]  │
├─────────────────────────────────────────────────────┤
│ [🔍 Search contacts...] [Owner ▾] [Tags ▾] [More ▾]│
├─────────────────────────────────────────────────────┤
│ DataTable (as described in Section 8.1)             │
├─────────────────────────────────────────────────────┤
│ Showing 1-50 of 1,250         [Pagination controls] │
└─────────────────────────────────────────────────────┘
```

### 14.3 Settings Page

```
┌─────────────────────────────────────────────────────┐
│ Settings                                            │
├─────────────┬───────────────────────────────────────┤
│             │                                       │
│ General     │ Workspace Settings                    │
│ Members     │                                       │
│ Pipelines   │ [Form fields for selected section]    │
│ Custom      │                                       │
│   Fields    │                                       │
│ API Keys    │                                       │
│ Webhooks    │                                       │
│ Email/SMTP  │                                       │
│ ─────────── │                                       │
│ Danger Zone │                                       │
│             │                                       │
└─────────────┴───────────────────────────────────────┘
```

- Left sidebar navigation for settings sections
- Right content area: forms, tables, configuration panels
- Danger Zone at the bottom: red-tinted section for destructive actions (delete workspace, export data)

---

## 15. Enhanced Aesthetics — Premium Polish Guidelines

Konnekt aims for "premium SaaS" feel — not a generic admin panel. Every pixel should feel intentional.

### 15.1 Gradient & Glow Accents

- **Sidebar logo area**: Subtle gradient badge behind the logo icon — `linear-gradient(135deg, var(--primary), #60A5FA)`.
- **Active nav indicator**: Instead of a plain left border, use a rounded pill indicator with primary gradient fill (3px wide, vertically centered).
- **Primary buttons**: Add a subtle `box-shadow: 0 0 0 1px rgba(99,102,241,0.1), 0 1px 2px rgba(99,102,241,0.15)` for depth.
- **CTA buttons on empty states**: Slightly larger with a soft glow shadow to draw attention.

### 15.2 Sidebar Polish

- **Logo**: Gradient icon badge (rounded-lg, 32x32) + wordmark in semibold.
- **Workspace selector at bottom**: Show workspace name + avatar with a dropdown for switching.
- **User area**: User avatar (24px) + name + chevron, placed at the very bottom with a top border.
- **Nav items**: 40px height, 8px border-radius. Active item gets a translucent primary fill (`primary/8`) + left pill indicator.
- **Hover**: Subtle background transition (150ms), slight text color darkening.
- **Section labels**: Tiny uppercase labels ("MAIN", "TOOLS") above nav groups in `text-text-tertiary`, 10px, letter-spacing 0.08em.

### 15.3 DataTable Polish

- **Row height**: 52px for comfortable reading with avatar+subtitle layout.
- **Header**: Sticky, `bg-muted/60` with backdrop-blur for a frosted glass effect.
- **Row hover**: `bg-primary/[0.03]` — barely visible tint, not plain gray.
- **Row separator**: Use `border-border-subtle` (very faint), not `border-border`.
- **Avatar column**: 36px avatar with 2-line layout (name + title/email) for contact lists.
- **Action column**: Show edit/delete icon buttons on hover only (opacity 0 → 1 transition).
- **Rounded container**: `rounded-xl` (12px) instead of `rounded-lg` (8px).
- **Shadow**: `shadow-sm` on the table container for subtle elevation.
- **Count footer**: Light background bar showing "4 contacts" with a subtle separator.

### 15.4 Page Header Polish

- **Height**: 56px with comfortable spacing.
- **Breadcrumb**: Use `ChevronRight` (12px) separator icon instead of plain `/` text.
- **Page title**: The last breadcrumb item renders at `text-lg font-semibold` size.
- **Action buttons**: Right-aligned with consistent `gap-2`.

### 15.5 Card & Surface Polish

- **Card borders**: `border-border/60` (slightly transparent) for a softer feel.
- **Card shadow**: Always `shadow-sm` for subtle depth, even on bordered cards.
- **Hover on clickable cards**: `shadow-md` transition + slight border color change to `border-border`.
- **Empty states**: Centered vertically, icon in a 80x80 circle with `bg-muted`, subtitle text below, CTA button.

### 15.6 Dialog / Modal Polish

- **Backdrop**: `bg-black/30` + `backdrop-blur-md` (stronger blur).
- **Content**: `rounded-xl shadow-lg`, max-width 480px for forms. Enter animation: fade-in + scale from 0.96.
- **Close button (X)**: Top-right, ghost icon button, `text-text-tertiary hover:text-text-primary`.
- **Footer**: Right-aligned, cancel (ghost) + submit (primary with glow shadow).

### 15.7 Contact Avatar Polish

- **Ring**: Subtle 2px ring in entity color at 20% opacity around avatars in detail views.
- **Gradient fallback**: Instead of flat color, use a diagonal gradient from entity color to a lighter shade.
- **Size in tables**: 36px with `ring-2 ring-background` to create a "cutout" effect against the row.

### 15.8 Typography Refinements

- **Inter font**: Must be loaded via Google Fonts (`<link>` in `<head>`) or `next/font/google`.
- **Page titles**: `text-lg` (18px), `font-semibold`, `text-text-primary`.
- **Table headers**: `text-[11px]`, `uppercase`, `tracking-wider`, `font-semibold`, `text-text-tertiary`.
- **Metadata**: `text-xs` (12px) in `text-text-tertiary` with `tabular-nums` for dates/numbers.

### 15.9 Transitions & Micro-interactions

- **All interactive elements**: `transition-all duration-150 ease-out`.
- **Button press**: `active:scale-[0.98]` for tactile feedback.
- **Row hover**: `transition-colors duration-100`.
- **Dialog open**: `animate-in fade-in-0 zoom-in-[0.96] duration-200`.
- **Toast enter**: Slide from right with spring easing.
