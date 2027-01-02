# Fusio UI reset: Batch 0 audit and plan

## Audit
- `apps/web`: Next.js 16, React 19, Tailwind 4. Screens use global class CSS in about 18 files (kit.css alone is 1043 lines), so styles leak across pages.
- 5 navigation systems: top bar, side menu, bottom nav, full-screen menu, account dropdown (plus create sheet).
- Cobalt/lime tokens: `packages/ui/src/tokens.css`, `ds.css`, `lp.css`, `themeColor`, manifests, icons, `offline.html`.
- Most pages are client-loaded. Icons are custom (`glyph.tsx`, `p3.tsx`), not Lucide.
- Brand and Agency share one record (`agencies.kind`) and `/agency/*`. PR is per campaign (`/pr/*`).
- PR sheet already has all 10 columns, CSV export, approval and commission. Restyle only.
- "Coimbatore" is hard-coded in several screens.

## Keep (not presentation)
`apps/api`, `packages/db`, `packages/types`, `apps/web/lib/*`, `proxy.ts`, `next.config.mjs`, `sw.js`, `register-sw.tsx`, `robots.ts`, `sitemap.ts`, `legal.ts`.
Logic inside UI files moves before deletion: `p6/model.ts` to `lib/`, plus data loading and submit handlers inside pages. URLs do not change.

## New structure
- `packages/ui`: `tokens.css` (only colour source), primitives (shadcn/ui), shells.
- `apps/web/features/<name>`: campaigns, deals, deliverables, profile, business, pr, circles, auth, admin.
- `apps/web/app`: route groups `(public)`, `(auth)`, `(creator)`, `(business)`, `(pr)`, `(admin)`, each with loading and error files.
- Shared form schemas come from `packages/types`.

## IA, mobile (floating pill: Home | Deals | + | Circles | Me)
| Role | Home | Deals | + sheet | Circles | Me |
|---|---|---|---|---|---|
| Creator | /home | /discover, segments Discover, Mine, Saved | Find, Applications, Send content | /circles, segments Circles, Campaign rooms | /profile: Passport, Media kit, Invoices, Instagram, Deliverables, Settings |
| Brand/Agency | /agency | /agency/campaigns (new): campaigns, applicants, deliverables | New campaign, Review applicants, Check content | /agency/community | /agency/me (new): business profile, team, settings |
| Guest | / | /discover | Join as creator, Post a campaign | /circles | /login |
| PR | /pr | no pill: shortlists and account only | | | |

Top bar: title, notifications, menu (grouped sheet).

## IA, desktop (creators and visitors: top header; business and admin: left sidebar)
- Creator: Home. **Deals**: Discover, My campaigns, Saved, Deliverables. **Community**: Circles, Campaign rooms. **Me**: Profile, Passport, Media kit, Invoices.
- Brand/Agency: Dashboard. **Campaigns**: All, New, Applicants, Deliverables. Community. **Business**: Team, Profile.
- PR: Shortlists. Admin: Overview, Users, Options.

## Replace and delete, by batch
Paths are under `apps/web/app` unless stated. Old files go when their replacement lands.

| Batch | Files |
|---|---|
| 1 | `(app)/`: layout, nav, menu, who, create-sheet, top-search, bell, theme-choice, glyph, hero, load, loading, error, page-skeleton.*, chrome.css, ds.css, soft.css; `components/ui/*`; `packages/ui/src/*`; `globals.css` |
| 2 | `(app)/`: home, discover, campaigns, my-campaigns, saved, deliverables, notifications, profile, kit/[code], p6, p7/p8 pieces, passport-view, creator-view, save, share, review, notices, photo and push controls; `card.tsx` |
| 3 | `(app)/`: agency, brand, pr, tools.css |
| 4 | `(app)/`: circles, communities, login, signup, forgot, reset, join, welcome, onboarding, auth-shell, auth.css, google, admin, terms, privacy, kit.css, p3.*, p4.css, role-switch; `page.tsx`, `start.tsx`, `intro.tsx`, `lp.css`, `not-found.tsx`, `logo.tsx`, `install.tsx`, `ui-kit/`; repo `ui-kit/` |
| 5 | Icons, splash, manifests, `offline.html`, docs, e2e selectors |

## Conflicts and proposed smallest fixes
1. `CLAUDE.md` design rules (cobalt/lime, weights 400-600, no greetings, 44px) contradict the new brief. Fix: replace that section in batch 1; the brief wins over `unslop`.
2. Deleting all UI at once would break the app for several batches. Fix: replace batch by batch. Old look remains on screens not yet rebuilt.
3. `e2e/` depends on current labels and layout, so it will fail until updated. Fix: update in batch 5.
4. `/circles` and `/communities` are separate features but the nav has one Circles tab. Fix: two segments under Circles.

Batch 1 adds dependencies (lucide-react, shadcn/ui helpers), so `pnpm install` will be needed.

Update (5c-6): icons are Phosphor, not Lucide, and the repo `ui-kit/` folder is deleted.
