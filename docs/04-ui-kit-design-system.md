# UI kit

Status: current, 2 January 2027. The component contract for every screen. Direction and rules: [03-ui-ux-design.md](./03-ui-ux-design.md).

## Where things live

| Layer | Path | Owns |
| --- | --- | --- |
| Tokens | `packages/ui/src/tokens.css` | Every colour, size, radius, shadow, duration. The only file allowed colour literals |
| Global primitives | `packages/ui/src/components.css`, `feedback.css`, `controls.css` | The classes below |
| React primitives | `packages/ui/src/index.tsx` (+ `forms.tsx`, `controls.tsx`, `feedback.tsx`, `motion.tsx`) | Button, Badge, Card, Field, PageHeader, Section, ListGroup, ListRow, Tile, Avatar, Stat, Thread, DummyBadge, Alert, EmptyState, Skeleton, ConfirmDialog, Select, DateField, Tabs |
| Icons | `packages/ui/src/icons.ts` | Phosphor only, imported from `@fusio/ui` |
| App frame | `apps/web/features/shell/` | Header, sidebar, tab bar, account sheet, navigation config (`nav.ts`) |
| Screens | `apps/web/features/<area>/` + thin route files in `apps/web/app/(app)/` | Layout only, built from the primitives |

Screen CSS may set layout (grid, gap, order, widths) using tokens. It never defines colours, radii, shadows, button or field looks.

## Page skeleton

```tsx
<div className="page">                       {/* gutters, max width, vertical rhythm */}
  <PageHeader title="Applicants" sub="Bridal shoot · 9 applied" actions={<Button>Export</Button>} />
  <Section title="Needs a decision" action={<Link href="...">See all</Link>}>
    ...
  </Section>
</div>
```

`page-narrow` for forms and reading pages (640 max).

## Classes

| Class | Use |
| --- | --- |
| `page`, `page-narrow`, `page-head`, `section`, `section-head` | Page structure |
| `col`, `col tight`, `row`, `row between`, `grid`, `g2`, `w3`, `scroll-x` | Layout helpers |
| `display`, `title`, `muted`, `text-2`, `small`, `num`, `money`, `link` | Text |
| `btn` + `btn-primary` / `btn-secondary` / `btn-soft` / `btn-ghost` / `btn-danger` / `btn-danger-soft` / `btn-light` / `btn-on-plum`; sizes `btn-lg` `btn-sm` `btn-xs`; `btn-block`, `btn-icon` | Buttons (pill) |
| `icon-btn` | 44px round icon button, optional `<b>` count |
| `card`, `card-tint`, `card-blush`, `card-sage`, `card-plum`, `card-line`, `card-flat`, `block-plum` | Surfaces |
| `tile` (+ `tile-blush` `tile-sage` `tile-tan` `tile-plum` `tile-ground`, `tile-sm` `tile-lg`) | Icon tiles |
| `avatar` (+ `sm` `lg` `xl`) | People and businesses |
| `list`, `list-title`, `list-row` (+ `has-tile`), `list-main`, `list-end` | Inset lists and menus |
| `badge` + `b-paid` `b-verified` `b-barter` `b-applied` `b-brand` `b-warn` `b-dummy` `b-danger` `b-rejected` `b-neutral` `b-closed` `b-plum` | Status |
| `chips`, `chips scroll`, `chip` (+ `on` / `aria-pressed`) | Filters |
| `tabs` / `seg` with buttons using `aria-pressed` or `.on` | Segmented control |
| `field`, `label`, `hint`, `input`, `err`, `form-grid` (`two`, `span`), `check`, `switch`, `option-card`, `upload`, `save-bar` | Forms |
| `alert` + `al-ok` `al-warn` `al-err` `al-brand` | Inline banners (icon, text, optional action) |
| `gate` | Signed-out or permission gate card |
| `stats`, `stat` (+ `plum`) | Figures |
| `thread`, `thread-l` | 8-step status (use `<Thread at={n} />`) |
| `kv` | Key-value facts grid |
| `table-wrap`, `table` | Desktop tables. On phones use `list` rows instead |
| `empty`, `skel`, `skel-grid`, `step-flow`, `modal` | Feedback |
| `sticky-bar` | Bottom action bar on pushed phone screens |
| `sheet`, `sheet-body`, `grab` | Native `<dialog>` bottom sheet (share, filters) |
| `msg`, `msg err` | Messages on screens not yet rebuilt; new screens use `Alert` |
| `camp`, `camp-grid` | Campaign card (`features/campaigns/card.tsx`) |

## Status to badge

| Status | Badge |
| --- | --- |
| Paid, Verified, Approved, Selected | `b-paid` / `b-verified` |
| Applied, Shortlisted, In review, Barter | `b-applied` / `b-barter` |
| Pending approval, Warning | `b-warn` |
| Rejected, Cancelled, Error | `b-rejected` |
| Withdrawn, Closed, Draft | `b-neutral` |
| Dummy data | `<DummyBadge />` (`isDummy(id)` from `apps/web/lib/dummy.ts`) |
| Brand | `b-brand` |

## Checklist for every screen

- One h1 (PageHeader), one primary button.
- Loading skeleton, empty state, error with Try again, permission or pending state.
- Phone first at 390 wide: no horizontal scroll, 48px targets, the tab bar never covers content.
- Desktop at 1440: content uses the width (grids, two columns, tables) instead of a stretched phone column.
- Labels above fields, errors under them, correct `type`, `inputMode` and `autoComplete`.
- No colour literals, no new radii or shadows, no emoji, sentence case, no exclamation marks.
- Dummy rows carry the Dummy badge.

## Shared behaviour added 2 January 2027
- `progress` is styled globally (plum on a border track). Do not set `accent-color` on it.
- A `summary` laid out with flex needs a chevron: `.p4-group` and `.wk-card details` have one in components.css.
- In a native dialog sheet, a `.sheet-head` placed first stays pinned while scrolling, on screens at least 360 by 700.
- Sheet scrollbars are inset from the rounded corners.
- Do not write `-webkit-backdrop-filter` by hand: the build adds it, and a hand-written one drops the standard property.

## Dates, money and form errors (2 January 2027)
- Use `apps/web/lib/format.ts`. Dates: "9 Jan 2027". Money: "₹3,000"; ranges "₹3,000 to ₹5,000". Relative words ("Today", "Due Sat") are allowed.
- Form errors name the field with its on-screen label.
