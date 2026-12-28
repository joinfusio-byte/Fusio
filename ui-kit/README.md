# Fusio UI Kit v1.1

Open `fusio-ui-kit.html` in a browser. It is a self-contained interactive reference for foundations, generic components, Fusio domain patterns, states, accessibility/motion rules, themes, responsive previews and copyable tokens.

## Implementation rule

Do not ship this HTML file as the product UI and do not copy it blindly. Rebuild the kit as typed, accessible, reusable React components in `packages/ui`, expose a development showcase at `/ui-kit`, and use those components for every product screen.

The written specification is `../docs/04-ui-kit-design-system.md`. The component-completeness audit is `../docs/12-uikit-reference-gap-analysis.md`.

## v1.1 scope

v1.1 adds the useful missing components identified from the UIkit reference and Fusio audit, including media/gallery/lightbox, carousel/slideshow navigation, countdown, sortable drag-and-drop, map markers, print/scrollspy/back-to-top, context menu, additional charts, date-range and combobox patterns, tablet preview, admin/moderation, settings/team permissions, polls/member management, map/search patterns and billing management.

Dropbar/mega menu, dotted Leader and Parallax were intentionally excluded unless a future approved screen needs them.

## Consistency rule

No screen may invent a new style when a token/component exists. If an element is missing, add it to `packages/ui`, showcase it, test it, document it in doc 04, update the changelog/decision log if relevant, then use it.
