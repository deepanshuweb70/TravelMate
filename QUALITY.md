# Performance and accessibility notes

## Automated results

The Chromium suite passed 10 checks on December 24, 2026. Six checks used axe with WCAG 2 A/AA and 2.1 A/AA rules across discovery, exploration, details, checkout, dashboard, and the dark calendar. The audits reported no violations in those sampled states. Four checks covered search and saving, booking persistence, mobile filters and theme, and calendar and map interaction.

The production build and ESLint also passed. These checks do not cover every state or replace manual assistive technology testing.

## Performance

The map and its styles are loaded only when the map view is opened. Destination card images use native lazy loading. Images are bundled locally, so the discovery page does not depend on a photo service. Vite produces minified assets and separates the map chunk.

## Accessibility

Controls have visible labels or accessible names, interactive elements support keyboard activation, focus indicators are visible, and saved states use pressed or selected semantics. A skip link is available. Animations respect reduced motion preferences. The layout adapts to narrow screens.

## Manual review

For a release, check the calendar and booking flow with a keyboard and screen reader, review contrast in both themes, and run a browser accessibility audit and Lighthouse on the deployed site. Automated flow checks do not establish complete accessibility compliance.
