# Fusio Documentation

**Status:** deployed for testing, not ready for real users (see HANDOFF.md)  
**Last updated:** 31 December 2026  
**Product:** Hyperlocal influencer-marketing marketplace combined with a creator community  
**Initial market:** Coimbatore, India  
**Planned expansion:** Chennai, Bengaluru, Kochi and other Indian cities

Fusio connects influencers/content creators, PR and influencer-marketing agencies, and brands/local businesses. The product strategy is **marketplace first, community as the retention layer**.

## Documentation index

1. [Product Vision and Strategy](01-product-vision-and-strategy.md)
2. [Product Requirements Document](02-product-requirements-prd.md)
3. [UI/UX Design](03-ui-ux-design.md)
4. [UI Kit and Design System](04-ui-kit-design-system.md)
5. [Technical Architecture](05-technical-architecture.md)
6. [Database and Free Tier](06-database-and-free-tier.md)
7. [Data Model and API](07-data-model-and-api.md)
8. [Development Roadmap](08-development-roadmap.md)
9. [Claude Development Prompt](09-claude-development-prompt.md)
10. [Decisions and Open Questions](10-decisions-and-open-questions.md)
11. [MVP Backlog and Acceptance Criteria](11-mvp-backlog-and-acceptance-criteria.md)
12. [UIkit Reference Gap Analysis](12-uikit-reference-gap-analysis.md)
13. [Services and accounts](13-services-and-accounts.md)
14. [Security review](14-security-review.md)
15. [Lawyer pack](15-lawyer-pack.md)
- [Instagram connection](19-instagram.md)
- [Play Store release checklist](20-play-store-twa.md)
- [UI reset plan](ui-reset/PLAN.md)
- [Handoff](HANDOFF.md)
- [Phase 0 Plan (approved)](PHASE-0-PLAN.md)
- Proposals: [PR shortlist](proposals/16-pr-shortlist-proposal.md), [Circles](proposals/17-circles-proposal.md), [Passport and tools](proposals/18-passport-tools-proposal.md)
- [Handoff history](archive/HANDOFF-history.md)

## Core decisions already made

- Build a hybrid product: campaign marketplace first, campaign communities for retention.
- Start hyperlocal in Coimbatore; do not launch across India immediately.
- Build one responsive website with separate desktop, tablet and mobile layouts.
- Make the website a PWA before building a Play Store app.
- Use Next.js, React and TypeScript for the web application.
- Use a modular-monolith backend, not microservices.
- Use PostgreSQL; start with Supabase free tier for the MVP.
- Store media in Cloudflare R2 rather than PostgreSQL.
- Create and approve the complete UI kit before building product screens.
- Every future screen must reuse UI-kit tokens and components for consistency.
- Use Claude Opus 5.6 for architecture/foundation and Claude Sonnet 5.6 for most feature development, or the latest equivalent Opus/Sonnet models available in the user's Claude plan.

## Related design artifact

A visual, interactive **Fusio UI Kit v1.1** has been created as the design-system reference (the HTML file was removed in UI reset 5c-6). These Markdown files are the written source of truth for product, design and engineering decisions. If the visual kit and these documents ever disagree, update both in the same change.

## How to maintain these documents

Documentation maintenance is part of every code change, not optional cleanup. Claude Code and any other developer must update affected documents in the same change/commit as the code they describe.

- Record every major product or architecture decision in `10-decisions-and-open-questions.md` and the decision log.
- Update the PRD before changing user flows or MVP scope.
- Add new UI elements to the UI kit before using them in a product screen, then document them here.
- Update the data model and API document before implementing schema or endpoint changes.
- Update roadmap, backlog and acceptance-criteria status after every phase/feature.
- Maintain `CHANGELOG.md`, repository `README.md` and `.env.example` alongside code changes.
- Never mark mocked, stubbed or feature-flagged work as complete; state limitations plainly.
- When a decision changes, correct the old statement instead of adding a contradictory note elsewhere.
- Mark estimates as estimates. Pricing, free-tier limits and model availability must be rechecked before launch or purchase decisions.
- Keep secrets, passwords, API keys and private user data out of these files.
