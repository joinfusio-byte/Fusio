# UIkit Reference Gap Analysis

**Reference checked:** <https://getuikit.com/docs/accordion>  
**Checked:** 27 December 2026  
**Purpose:** Use the UIkit framework's Components list only as a completeness reference for the Fusio UI kit. Fusio should not copy UIkit's visual style, class names or implementation.

The UIkit sidebar lists **81 components** in one Components group.

## Summary

| Status | Count | Meaning |
| --- | ---: | --- |
| Covered | 41 | Fusio kit demonstrates the component or a direct equivalent with the same purpose |
| Equivalent | 13 | Covered through layout utilities, tokens or a differently named Fusio pattern |
| Partial | 12 | Related pattern exists, but the full component behaviour/example is incomplete |
| Missing | 15 | No adequate Fusio example yet |
| **Total** | **81** |  |

Fusio also contains components that UIkit does not provide as product patterns, including OTP/currency/date forms, mobile bottom navigation, kanban pipeline, charts, application-status tracker, campaign cards, creator comparison, rate cards, deliverable approval, payment status, auth/onboarding and pricing.

## Component-by-component comparison

| # | UIkit component | Fusio status | Notes |
| ---: | --- | --- | --- |
| 1 | Accordion | Covered | Accordion pattern included |
| 2 | Alert | Covered | Alerts and banners included |
| 3 | Align | Equivalent | Layout/alignment utilities and grid rules |
| 4 | Animation | Covered | Motion rules and transitions |
| 5 | Article | Partial | Typography exists; long-form article/prose pattern should be explicit |
| 6 | Background | Covered | Background and semantic surface tokens |
| 7 | Badge | Covered | Badges and status labels |
| 8 | Base | Covered | Base typography/reset/foundation rules |
| 9 | Breadcrumb | Covered | Breadcrumbs included |
| 10 | Button | Covered | Variants, sizes and states |
| 11 | Card | Covered | Cards and domain cards |
| 12 | Close | Covered | Close icon-button pattern |
| 13 | Column | Partial | Grid exists; multi-column text layout is not explicit |
| 14 | Comment | Covered | Community comment/reply |
| 15 | Container | Covered | Container and breakpoint rules |
| 16 | Countdown | Missing — useful | Add campaign-deadline countdown |
| 17 | Cover | Partial | Hero/portfolio media exists; full cover-media rules should be explicit |
| 18 | Description List | Equivalent | Detail rows and definition-style metadata |
| 19 | Divider | Covered | Dividers and borders |
| 20 | Dotnav | Missing — useful | Add carousel/gallery dot navigation |
| 21 | Drop | Equivalent | Popover/quick-view pattern |
| 22 | Dropbar | Missing — optional | Mega-menu/dropbar not currently needed |
| 23 | Dropdown | Covered | Dropdown menu |
| 24 | Dropnav | Partial | Navbar exists; full navbar dropdown pattern should be shown |
| 25 | Filter | Partial | Filter chips exist; animated/filterable grid behaviour is incomplete |
| 26 | Flex | Equivalent | Flex layout utilities/rules |
| 27 | Form | Covered | Extensive form controls and validation |
| 28 | Grid | Covered | Responsive grid |
| 29 | Heading | Covered | Heading scale |
| 30 | Height | Equivalent | Height/layout utilities |
| 31 | Icon | Covered | Icon set, sizes and stroke rules |
| 32 | Iconnav | Partial | Sidebar/bottom nav exist; standalone icon-nav pattern is not explicit |
| 33 | Image | Partial | Image tiles exist; responsive image/srcset rules should be explicit |
| 34 | Inverse | Covered | Light/dark and inverse surfaces |
| 35 | Label | Covered | Labels, chips and tags |
| 36 | Leader | Missing — optional | Dotted leader for price/detail lists |
| 37 | Lightbox | Missing — useful | Add portfolio/media lightbox |
| 38 | Link | Covered | Link styles and states |
| 39 | List | Covered | Lists and list rows |
| 40 | Margin | Equivalent | Spacing scale/utilities |
| 41 | Marker | Missing — useful | Add map/image marker for locations |
| 42 | Modal | Covered | Modal and confirmation dialog |
| 43 | Nav | Covered | Sidebar and navigation patterns |
| 44 | Navbar | Covered | Desktop topbar/navbar |
| 45 | Notification | Covered | Toasts and notification items |
| 46 | Off-canvas | Covered | Drawer pattern |
| 47 | Overlay | Partial | Hero/media overlays exist; overlay variants should be explicit |
| 48 | Padding | Equivalent | Spacing scale/utilities |
| 49 | Pagination | Covered | Pagination included |
| 50 | Parallax | Missing — optional | Not recommended as a core app pattern; respect reduced motion |
| 51 | Placeholder | Partial | Empty states exist; dashed placeholder/drop-zone variants should be explicit |
| 52 | Position | Equivalent | Positioning/layout rules |
| 53 | Print | Missing — useful | Add print styles for invoices, briefs and reports |
| 54 | Progress | Covered | Progress bars/ring and status tracker |
| 55 | Scroll | Partial | Smooth-scroll behaviour should be explicit |
| 56 | Scrollspy | Missing — useful | Add for long docs/settings/campaign pages |
| 57 | Search | Covered | Search input and discovery patterns |
| 58 | Section | Covered | Page sections and layout surfaces |
| 59 | Slidenav | Missing — useful | Add carousel previous/next controls |
| 60 | Slider | Missing — useful | Add content slider/carousel |
| 61 | Slideshow | Missing — useful | Add portfolio/campaign slideshow |
| 62 | Sortable | Missing — useful | Add drag-and-drop sorting for kanban/portfolio/order lists |
| 63 | Spinner | Covered | Loading spinner/loading states |
| 64 | Sticky | Covered | Sticky rails/actions/navigation |
| 65 | Subnav | Equivalent | Tabs and segmented controls |
| 66 | SVG | Covered | SVG/icon usage rules |
| 67 | Switcher | Equivalent | Tabs/segmented content switching |
| 68 | Tab | Covered | Tabs included |
| 69 | Table | Covered | Data/applicant tables |
| 70 | Text | Covered | Text styles and truncation |
| 71 | Thumbnav | Missing — useful | Add thumbnail navigation for galleries |
| 72 | Tile | Equivalent | Card/surface tiles |
| 73 | Toggle | Covered | Switches and disclosure toggles |
| 74 | Tooltip | Covered | Tooltip guidance/component |
| 75 | Totop | Missing — useful | Add back-to-top control |
| 76 | Transition | Covered | Motion/transition rules |
| 77 | Upload | Covered | File/media upload |
| 78 | Utility | Equivalent | Tokens and layout utilities |
| 79 | Video | Partial | Portfolio tiles exist; full video-player states are missing |
| 80 | Visibility | Partial | Responsive rules exist; visibility utilities should be explicit |
| 81 | Width | Equivalent | Width/container/grid utilities |

## Recommended UI Kit v1.1 additions

### Complete the partial components

- Article/prose
- Multi-column text
- Cover media
- Navbar dropdown/dropnav
- Animated filterable grid
- Icon navigation
- Responsive image rules
- Overlay variants
- Placeholder/drop-zone variants
- Smooth scroll
- Video player
- Responsive visibility utilities

### Add missing useful components

- Campaign countdown
- Carousel/slider/slideshow with dotnav, slidenav and thumbnav
- Lightbox/gallery
- Map/image marker
- Print styles
- Scrollspy
- Sortable/drag-and-drop
- Back-to-top

### Optional, only if a real screen needs them

- Dropbar/mega menu
- Leader dotted list
- Parallax

### Fusio-specific gaps not solved by UIkit

UIkit is a generic framework reference. Fusio still needs its own patterns for:

- Admin verification queue
- Reports, disputes and blocking
- Audit-log table
- Settings/profile editing
- Team invites and permission matrix
- Polls
- Community member management
- Map/search-results layouts
- Billing methods, invoices and subscription management
- Context menu
- Line/donut/sparkline charts
- Date-range picker
- Combobox/autocomplete/tag input
- Tablet preview

## Decision

Do not adopt UIkit as the implementation framework merely because it is the reference. Fusio's planned stack remains Next.js, React, TypeScript, Tailwind CSS, Radix/shadcn patterns and Lucide icons.

The useful additions and Fusio-specific patterns were implemented in **Fusio UI Kit v1.1** on 27 December 2026. The kit now has 24 sections, desktop/tablet/mobile previews, and an updated inventory/checklist. Dropbar/mega menu, dotted Leader and Parallax remain intentionally excluded unless a future approved screen needs them.

During production implementation, Claude Code must rebuild these patterns as typed reusable components in `packages/ui`, keep this analysis current, and update the Markdown documentation in the same change as the code.
