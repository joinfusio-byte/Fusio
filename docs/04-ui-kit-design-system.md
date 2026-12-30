# UI Kit and Design System

> **Superseded in part (31 December 2026):** colours, type, shapes and navigation now follow the Lilac Peach design rules in `CLAUDE.md`, `packages/ui/src/tokens.css` and `ui-reset/PLAN.md`. Where this file differs, those win.

## 1. Purpose

The Fusio UI kit is the single source of truth for every visual element in the web app, PWA and future mobile app.

It must be created and approved before product screens are built. Its purpose is consistency across:

- Creator experience
- Agency/brand experience
- Admin experience
- Desktop, tablet and mobile
- Light and dark themes
- Future Play Store app

Rule: **No screen may invent a new style when a UI-kit token or component already exists.** If an element is missing, add it to the kit first, document it, then use it.

## 2. Deliverable

The visual Fusio UI Kit v1.1 is an interactive design-system reference containing foundations, components, domain patterns, states, accessibility rules, responsive desktop/tablet/mobile previews and copyable tokens. It adds the useful missing components identified in `12-uikit-reference-gap-analysis.md`; Dropbar/mega menu, dotted Leader and Parallax are intentionally excluded unless a future approved screen needs them.

In the codebase, the kit should live in:

```text
packages/ui/
  src/
    tokens/
    primitives/
    components/
    patterns/
    domain/
    icons/
    themes/
```

Expose a development showcase at `/ui-kit`. (Removed in UI reset 5c-5.)

## 3. Foundations

### Brand

- Logo lockups
- App icon
- Clear-space and minimum-size rules
- Light/dark logo variants
- Gradient usage
- Incorrect-use examples

### Colour

- Brand palette and ramps
- Semantic tokens
- Status colours
- Chart colours
- Light and dark themes
- Contrast guidance
- Copy-hex/token actions in the visual kit

Core brand colours:

```css
--brand-cobalt: #2B4BFF;
--brand-lime: #D8FF3E;
--brand-ink: #18122B;
--brand-green: #12B76A;
--brand-lavender: #FAF9FF;
```

Components should use semantic tokens such as:

```css
--background
--surface
--surface-muted
--text
--text-muted
--border
--primary
--primary-foreground
--accent
--success
--warning
--danger
--information
--focus-ring
```

### Typography

- Display
- H1–H6
- Body large/body/body small
- Label
- Caption
- Button text
- Numeric/stat text
- Link styles

Fonts:

- Plus Jakarta Sans for headings
- Inter for body/UI

### Spacing and layout

- 4px base spacing scale
- Page padding by breakpoint
- Card padding
- Form spacing
- Grid columns and gutters
- Container widths
- Mobile, tablet and desktop breakpoints
- Safe-area handling for mobile/PWA

### Shape and elevation

- Border widths
- Radius scale
- Shadows/elevation
- Dividers
- Focus rings
- Overlay scrims

### Iconography

- Lucide icon set
- Standard sizes: 16, 20, 24 and 32px
- Stroke weight
- Icon-only button labelling
- Filled/selected state rules
- Do not use emoji as UI icons

### Motion

- Duration scale
- Easing
- Page/component transitions
- Loading shimmer
- Success feedback
- Reduced-motion behaviour

## 4. Component inventory

### Actions

- Primary button
- Secondary button
- Outline button
- Ghost button
- Destructive button
- Icon button
- Floating action button
- Text link
- Button group
- Split button where needed

### Forms

- Text input
- Textarea
- Search input
- Password input
- Phone input
- OTP input
- Currency input
- Number input/stepper
- Date and time inputs
- Select
- Multi-select
- Combobox/autocomplete
- Checkbox
- Radio group
- Switch/toggle
- Slider/range
- File/image/video upload
- Rich-text/message composer
- Tag input
- Form label, help text and error text
- Fieldset and form section

### Identity and labels

- Avatar sizes
- Avatar group
- Verified badge
- Role badge
- Status badge
- Chip/filter chip
- Tag
- Rating stars
- Profile strength meter

### Navigation

- Desktop sidebar
- Desktop topbar
- Mobile header
- Mobile bottom navigation
- Tabs
- Segmented control
- Breadcrumbs
- Pagination
- Stepper
- Accordion
- Footer
- Drawer navigation

### Data display

- Card
- List row
- Table
- Kanban column/card
- Calendar
- Timeline
- Stat card
- Chart containers and legends
- Progress bar/ring
- Application-status tracker
- Empty state
- Skeleton loader

### Overlays and feedback

- Modal/dialog
- Drawer
- Bottom sheet
- Dropdown menu
- Context menu
- Popover
- Tooltip
- Toast
- Alert/banner
- Inline validation
- Confirmation dialog
- Loading overlay

### Media

- Image tile
- Responsive image rules
- Cover media and overlay variants
- Video player and portfolio tile
- Gallery and lightbox
- Carousel, slider and slideshow
- Dot, slide and thumbnail navigation
- Media upload preview
- Aspect-ratio rules

### Additional v1.1 patterns

- Article/prose and multi-column text
- Navbar dropdown/dropnav and standalone icon navigation
- Animated filterable grid
- Placeholder/drop-zone variants
- Campaign countdown
- Map/image marker and map/search-results/filter-bar patterns
- Print styles for invoices, briefs and reports
- Scrollspy, smooth scroll and back-to-top
- Sortable drag-and-drop for kanban, portfolio and ordered lists
- Responsive visibility utilities
- Line, donut and sparkline charts
- Date-range picker
- Combobox, autocomplete and tag input
- Admin verification queue
- Reports, disputes and blocking flows
- Audit-log table
- Settings/profile editing
- Team invites and role-permission matrix
- Polls and community member management
- Billing payment methods, invoices and subscription management

## 5. Domain components

The kit must include reusable marketplace patterns:

- Campaign card
- Campaign summary/pay panel
- Campaign requirements list
- Creator card
- Creator profile header
- Creator rate card
- Creator comparison card
- Agency card
- Agency pipeline stage
- Application card
- Application-status tracker
- Deliverable submission/approval card
- Payment-status card
- Community post
- Community comment/reply
- Community composer
- Notification item
- Verification panel
- Review card
- Pricing plan card
- Onboarding step
- Auth panel

## 6. Required states

Every applicable component must define:

- Default
- Hover
- Active/pressed
- Focus-visible
- Selected
- Disabled
- Loading
- Success
- Warning
- Error
- Empty
- Skeleton

Forms additionally require:

- Placeholder
- Filled
- Read-only
- Validation error
- Helper text
- Character count where relevant

## 7. Responsive behaviour

Each component should document:

- Mobile behaviour
- Tablet behaviour
- Desktop behaviour
- Minimum/maximum width
- Text truncation/wrapping
- Sticky behaviour
- Touch target size

Navigation changes by breakpoint, but component identity, colours, spacing and states remain consistent.

## 8. Accessibility rules

- WCAG AA contrast
- Visible focus ring
- Keyboard operation
- Screen-reader labels
- Semantic HTML
- Minimum 44px mobile touch targets (48px on the campaign page and apply sheet, as approved for Page 5)
- Error identification in text
- Status not communicated by colour alone
- Reduced-motion support
- Accessible modal focus trapping and return focus

## 9. Token implementation

Provide copyable CSS variables and Tailwind theme tokens using identical names.

Example structure:

```css
:root {
  --background: #FAF9FF;
  --surface: #FFFFFF;
  --text: #18122B;
  --text-muted: #6B7280;
  --border: #E7E2F5;
  --primary: #2B4BFF;
  --primary-foreground: #FFFFFF;
  --accent: #D8FF3E;
  --success: #087443;
  --warning: #B45309;
  --danger: #DC2626;
}
```

Dark theme overrides semantic tokens rather than requiring component-level colour changes.

Accessible shades (brand hexes stay decorative): success #087443, warning #B45309, primary fill #2B4BFF in both themes, ink text on coral.

## 10. Consistency checklist

Before merging any screen, verify:

1. Colours come from semantic tokens.
2. Typography uses the defined scale.
3. Spacing uses the spacing scale.
4. Buttons/inputs/cards are UI-kit components.
5. Icons use the approved set and sizes.
6. Loading, empty, error and disabled states exist.
7. Mobile, tablet and desktop layouts are checked.
8. Light and dark themes are checked.
9. Keyboard focus and labels are present.
10. No one-off style was introduced without updating the kit.

## 11. Governance

- UI-kit changes require visual review.
- Breaking component changes must update all usages.
- Deprecated components must be marked before removal.
- New domain patterns should be added only after reuse is expected or consistency requires it.
- Screenshots of desktop/mobile and light/dark states should accompany major UI changes.

## Implementation status (27 December 2026)
In code: Button, Badge, Field, Card, ThemeToggle, AppShell (creator), Textarea, Select, Checkbox, Radio, Switch, OtpInput, Alert, EmptyState, Skeleton, StatusTracker, ConfirmDialog (native controls, basic variants). Everything else in section 4 is not built yet.

## Contrast adjustments (27 December 2026)

In the dark theme, violet text uses #8FA6FF and primary buttons use #2B4BFF. The light Closed badge uses #554B78 text. These are in the app's `kit.css`; the HTML kit still shows the earlier colours.

## Step 4c (27 December 2026)
StatusTracker, EmptyState, Skeleton and ConfirmDialog in `packages/ui` now use the class names in `apps/web/app/(app)/kit.css`, so that file must be loaded with them. Screens also use the kit's notification item, chips, segmented control and error alert. Other older `packages/ui` components still use Tailwind styles. Not built until a screen needs them: toast, field-level error messages (likely step 5).

## Themed controls and compact sizing (30 December 2026, not yet tested)

Use these instead of the browser's own controls. Code: `packages/ui/src/controls.tsx`; styles: `apps/web/app/(app)/kit.css`.

| Component | Use for | Notes |
|---|---|---|
| `Select` | Any list of choices | Arrow keys, Home, End, first letter, Escape. `name` sends the value with a form. |
| `DateField` | Dates (yyyy-mm-dd) | Arrow keys move by day and week. `min` and `required` supported. |
| `NumberField` | Numbers | Number keyboard, no spinner; `min`, `max`, `decimal`. |
| `FileButton` | Photo uploads | The device's file chooser still opens. |
| `StarRating` | 1 to 5 ratings | Required radio group. |
| `FormGuard` | Form errors | One per layout; replaces the browser's bubbles. |
| Share sheet | Sharing a campaign | WhatsApp, Telegram, copy link. |
| Tick boxes | `input type="checkbox"` | Styled by kit.css; no component needed. |

Stays native: Google's sign-in button, the file chooser, the on-screen keyboard and password manager.

Sizing (after UIkit, which is not a dependency): controls 40px with a mouse and 44px on touch; gaps 8 to 15px; card padding 15px.

Patterns: long list cards show a summary with "Show more" (applicants). Long admin pages use tabs with a waiting count.
## Soft Pop surfaces and theme choice (31 December 2026, not tested)

- Light: page #F2F4FF, cards white. Dark: page #171321, cards #221D31, raised #2B253D, links #8FA6FF.
- Cards use a 24px radius. Headlines may mix regular and extrabold weight.
- Theme has three choices: Light, Dark, System. These values are in `pop.css`; the HTML kit does not show them yet.

## Current design (31 December 2026)

This replaces older statements above about colour, type, spacing, gradients and capitals. Rules: `.claude/skills/unslop/`.

| Role | Light | Dark |
| --- | --- | --- |
| Page | #F4F4F4 (signed-in shell) | #151515 |
| Card | #FFFFFF | #202020 |
| Text | #151515 | #F8F8F8 |
| Accent | #2B4BFF | #4C66FF |
| Signature | #D8FF3E | #D8FF3E |

- Titles 500, other weights up to 600, smallest text 12px.
- Spacing on a 4px grid; panels and cards up to 16px radius.
- One easing curve; cards do not lift on hover; icons at 1.5 stroke.

Adapted from unslop by Damir Sokolovsky (@heydamir), CC BY 4.0: https://github.com/heydamir/unslop
