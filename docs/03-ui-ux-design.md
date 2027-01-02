# UI/UX design

Status: current, 2 January 2027. Replaces every earlier UI/UX, UI kit and UI batch document (archived in `docs/archive/`). Where any other file disagrees with this one, this one wins.

## 1. Direction

**Fable, in lilac.** Fusio is a marketplace where money, deadlines and trust decide everything, so it should feel calm, exact and a little warm, the way a well-made paperback feels. Editorial confidence, not dashboard noise.

- **Product:** local creators find paid campaigns from verified brands and agencies in their own city, and everyone follows the same 8 steps to payment.
- **Character:** calm, confident, warm.
- **World:** a city notebook. Lilac paper, plum ink.
- **Moments:** the pay figure (large, tight display type), the 8-step thread.
- **Signature:** the **thread**, eight short segments showing where a collaboration stands. It appears only where a collaboration has a status (Work, applicants, pipeline), never as decoration.

### What makes it premium

1. Generous space. Mobile page gutter 20, card padding 20 to 24, section gap 32 to 40.
2. Big, tight display type with mixed weight: `Quick connections. **Real collaborations.**`
3. Borderless white cards on lilac ground with 24 radius. Depth comes from the ground and card contrast, not shadows. Shadows only on things that float (tab bar, sheets, menus, pins).
4. Colour blocks, not colour sprinkles. A full plum block or a lilac wash block carries a whole section. Chrome stays quiet.
5. Pill buttons and chips, 16 radius inputs, 16 radius icon tiles.
6. One primary action per screen.

## 2. Standards followed

| Area | Standard | What it means here |
| --- | --- | --- |
| Accessibility | WCAG 2.2 AA | 4.5:1 text, 3:1 UI edges and focus, 24px min target (we use 48), focus never hidden by sticky bars, no drag-only actions, accessible auth (paste allowed, no puzzles) |
| Mobile patterns | Apple HIG and Material 3 | Bottom tab bar for top-level destinations, push screens with back, bottom sheets for filters and short tasks, large titles, safe areas |
| Usability | Nielsen's 10 heuristics | Visible status (thread, inline status), user control (undo, withdraw, cancel with reason), error prevention (confirm destructive actions) |
| Forms | Baymard and GOV.UK | One column, labels above fields, inline validation on blur, errors say how to fix, correct input types and `autocomplete`, never clear input on error |
| Content | GOV.UK style | Sentence case, plain words, no exclamation marks, numbers as numerals, ₹ with Indian grouping (₹1,00,000) |
| Performance | Core Web Vitals | LCP under 2.5s on 4G, CLS under 0.1, skeletons that match final layout, no layout-shifting banners |
| Motion | Reduced motion respected | 160ms feedback, 240ms sheets, one easing curve, nothing loops |

## 3. Colour

Light theme only. Values live only in `packages/ui/src/tokens.css`.

| Token | Value | Role |
| --- | --- | --- |
| `--text` | `#332741` plum ink | All primary text |
| `--text-2` | `#524862` | Secondary text (7.8:1 on ground) |
| `--text-muted` | `#6A5F76` | Meta and captions (5.4:1 ground, 4.7:1 wash) |
| `--primary` | `#3D3548` | Primary button fill, active tab, plum blocks (white text 11.6:1) |
| `--violet` | `#7D5EA3` | Links on white or ground, focus ring, selection. Never text on wash |
| `--background` | `#F6F3F8` lilac ground | Page |
| `--surface` | `#FFFFFF` | Cards, sheets, bars |
| `--primary-soft` | `#E9E0F1` lilac wash | Selected states, tint blocks, icon tiles |
| `--border` | `#E2D7EC` | Hairlines and dividers |
| `--border-strong` | `#8E7FA0` | Input edges (3.3:1) |
| `--blush` | `#F3E2D8` | Brand side only |
| `--sage` / `--success` | `#DCE8DC` / `#3F6B4A` | Verified, paid, success only |
| `--tan` / `--warning` | `#ECD9AC` / `#7A5A14` | Warning (fill + icon) and dummy (dashed outline + "Dummy") only |
| `--danger` | `#B4463C` | Errors, rejected, destructive |

## 4. Type

- **Plus Jakarta Sans** for display and titles, **Inter** for everything else.
- Display: 40 mobile / 64 desktop, line-height 1.02, tracking -0.035em, mixed 400 and 700.
- Page title: 30 mobile / 36 desktop, weight 700, tracking -0.03em.
- Section title: 20, weight 700. Card title: 17, weight 600.
- Body 16 mobile / 15 desktop. Secondary 14. Meta 13. Nothing under 12.
- Money always Jakarta 700 with tabular figures.

## 5. Layout

### Phone (below 768)

- Top app bar 56: context on the left (logo on tab roots, back button on pushed screens), bell and avatar on the right.
- Large page title in content, then content. Gutter 20.
- **Floating tab bar** for signed-in roles: inset 12, height 68, radius 34, white, soft shadow. The active tab widens into a plum pill with a white icon and label; other tabs show the icon only and keep their label for screen readers (owner's choice, 2 January 2027). It hides on scroll down and returns on scroll up.
- Pushed screens (campaign, applicant, invoice) hide the tab bar and get a sticky bottom action bar.
- Visitors get no tab bar.

| Role | Tabs (centre is the main job) |
| --- | --- |
| Creator | Home · Circles · **Discover** · Work · Me |
| Creator in PR mode | Home · PR · **Discover** · Work · Me |
| Brand | Home · Campaigns · **New** · Applicants · More |
| Agency | Home · Campaigns · **New** · Applicants · More |
| Admin | Home · Approvals · **Users** · Reports · More |

"More" and the avatar open the account sheet with every other destination.

### Desktop (1024 and up)

- Visitors and creators: top header 72 (logo, four links, search, bell, avatar, one CTA), content max 1200.
- Brand, agency and admin: white sidebar 272 with grouped navigation (rows 40, groups 24 apart), content max 1200.
- Creator/PR switch: segmented control in the header (approved PR only) and at the top of Me. A "PR mode" chip shows while PR is on.

## 6. Components

All in `packages/ui` and the global classes in `packages/ui/src/components.css`. Screens never define their own colours, radii or buttons.

- **Button:** pill. `primary` plum, `secondary` white with border, `soft` wash, `ghost`, `danger`. Heights 52 (mobile main), 48, 40 (small).
- **Card:** white, radius 24, padding 20 to 24, no border. `card-tint` uses wash, `card-plum` uses primary with white text.
- **List group:** iOS-style inset list in a card. Rows 56 to 64 with icon, title, subtitle, trailing value and chevron.
- **Icon tile:** 48 square, radius 16, tinted (wash default, blush for brand, sage for verified).
- **Badge:** radius 8, 24 tall. Tones: paid/verified (sage), barter (wash), brand (blush), warning (tan), dummy (dashed tan), danger, neutral.
- **Chip:** pill, 40 tall, selected = plum.
- **Field:** label above, 52 tall, radius 16, border-strong, violet focus ring, error text below with icon.
- **Sheet:** bottom sheet on phone (radius 28 top, grabber), centred dialog on desktop (max 520).
- **Thread:** 8 segments: done plum, current violet, upcoming border.
- **Stat:** label, figure, comparison ("+9 vs last week"). No sparklines.
- **Empty state:** icon tile, title, one sentence, one action.
- **Skeleton:** same shape as the loaded layout.

## 7. States on every screen

Loading (skeleton), empty (what it is and the one action), error (what happened and Try again), offline (top banner, cached data marked), permission (why and what unlocks it), pending approval (banner with next step). Dummy data always carries the dashed tan "Dummy" badge and is never deleted.

## 8. Campaign flow and status language

The 8 steps and their labels are fixed and shared by every role:

1 Posted · 2 Applied · 3 Selected · 4 Terms accepted · 5 Draft approved · 6 Posted live · 7 Verified · 8 Paid

Exits: Rejected (cannot reapply), Withdrawn, Closed, Cancelled (can reapply). Each card shows the thread and one sentence saying who acts next.

## 9. Visitor home

Headline, one line and Browse campaigns, with a "Join or log in" panel (I'm a creator, I'm a brand, I'm an agency) beside it on desktop and below it on phone. While Google is the only sign-in, picking one shows the Google button in the panel itself; with email sign-up on, each opens the sign-up page. No map. Then three compact open campaigns (business, city, pay, title, work, last date; Dummy badge; no Save), a plum block for brands and agencies, and questions and answers. Circles is reached from the desktop header and the footer. No "How it works" section.

## Log-in

While Google is the only sign-in, /login and /signup show the same card: "Continue to Fusio", then Creator, Brand or Agency (none preselected unless chosen on the home page); the Google button appears after the choice. An existing account goes to its own side whatever is picked. With email sign-up on, they stay separate forms.
