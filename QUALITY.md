# Performance and accessibility notes

## Automated results

The Chromium suite passed 10 checks on December 24, 2026. Six checks used axe with WCAG 2 A/AA and 2.1 A/AA rules across discovery, exploration, details, checkout, dashboard, and the dark calendar. The audits reported no violations in those sampled states. Four checks covered search and saving, booking persistence, mobile filters and theme, and calendar and map interaction.

The production build and ESLint also passed. These checks do not cover every state or replace manual assistive technology testing.

## Performance

The map and its styles are loaded only when the map view is opened. Destination card images use native lazy loading. Locally bundled WebP images and responsive hero sources reduce image transfer. The hero has high fetch priority. Vite produces minified assets and separates the map chunk.

## Production Lighthouse check

On December 26, 2026, Lighthouse 13.9.1 tested the production homepage using its mobile preset. Performance scored 93/100 and accessibility scored 100/100. First Contentful Paint was 1.5 s, Largest Contentful Paint was 3.0 s, Total Blocking Time was 50 ms, and Cumulative Layout Shift was 0. The previous mobile run scored 67 and 98 respectively. Scores vary by run and network conditions.

## Accessibility

Controls have visible labels or accessible names, interactive elements support keyboard activation, focus indicators are visible, and saved states use pressed or selected semantics. A skip link is available. Animations respect reduced motion preferences. The layout adapts to narrow screens.

## Manual review

Keyboard smoke checks verified the skip link, calendar Escape behavior, and progression through hotel and payment review. Chrome's accessibility tree exposed booking labels and controls. Actual VoiceOver testing and a full manual contrast review remain outstanding. Automated flow checks do not establish complete accessibility compliance.
