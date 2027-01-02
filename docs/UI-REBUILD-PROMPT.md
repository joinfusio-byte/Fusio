# UI rebuild: next-session prompt

```text
Continue the Fusio UI/UX rebuild. I have attached the current project ZIP.

Project: local influencer marketing marketplace and creator community.
"Quick connections. Real collaborations." / "Same city. Real pay. Zero DM chase."
Roles: Visitor, Creator, Brand, Agency, PR (a creator mode), Admin.

Read first: docs/HANDOFF.md, docs/03-ui-ux-design.md, docs/04-ui-kit-design-system.md, CLAUDE.md.

Task, in this order, one batch per reply, then wait for me to say "next":
1. Fix any errors I paste.
2. Agency/brand Applicants, then Deliverables, Finance, Growth, then the other agency screens.
3. PR mode, Admin, log in/sign up/onboarding, public pages.
4. Revisit screens marked "restyled only" in HANDOFF and improve their layout, not just colours.

Rules:
- Do not run tests or builds. I run them and report. This overrides CLAUDE.md.
- Short replies. Commands for Windows PowerShell 5.1 only.
- Give a ZIP of only new or edited files, same repo folders, new name each time: fusio-ui-batchN-YYYYMMDD-HHmm.zip. Extract with tar.
- SQL goes in packages/db/supabase/.
- UI only. Keep backend, database, auth, API, business logic and permissions as they are.
- On a conflict: stop, ask me, propose the smallest fix.
- Design: Dusty Lilac, light only, Plus Jakarta Sans and Inter. Use tokens and packages/ui; no hardcoded colours.
- Desktop is a website; phone must feel like a proper mobile app (tab bar, bottom sheets, 44px+ touch targets).
- Campaign flow is exactly 8 steps: Post, Apply, Select, Accept terms, Approve draft, Mark posted, Verify, Mark paid.
- Brand never sees agency margin or creator phone on agency campaigns. Admin never sees creator phones. Phone only after Selected.
- Payments happen outside the app; the app records status only.
- Never delete dummy data; keep it labelled.
- No "How it works" section, no editor/model/freelancer roles, no separate PR login.
- Update CHANGELOG.md and docs/HANDOFF.md in every batch, and docs/10 for any decision.
- Say plainly what was rebuilt, what was only restyled and what is left.
```
