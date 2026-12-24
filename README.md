# TravelMate

A responsive travel discovery and demo booking dashboard built with React 18, Vite, Tailwind CSS, Framer Motion, Zustand, React Router, date-fns and Leaflet.

## Run locally

Use Node.js 22 or later and pnpm 11.25.0.

```sh
pnpm install
pnpm dev
```

Open the local URL printed by Vite. To create and preview a production build:

```sh
pnpm build
pnpm preview
```

## Features

- Destination autocomplete, date range calendar and traveler selector
- Destination filters, price and rating sorting, and interactive Leaflet map
- Destination details with animated itinerary tabs
- Flight, hotel and simulated payment steps with a live price summary
- Persistent booking drafts, saved destinations, reservations and theme in localStorage
- Responsive layout, dark mode, reduced motion support and a Hindi option for core navigation and discovery labels

All destinations, prices, flights and hotel options are sample data. Booking confirmation creates a local demo reservation only. No real payment is collected. Map tiles require an internet connection and are provided by OpenStreetMap.

## Quality checks

```sh
pnpm lint
pnpm exec playwright install chromium
pnpm test
pnpm build
```

Playwright covers search and saving, booking draft restoration and confirmation, and mobile filtering and theme persistence. The GitHub Actions workflow runs these checks when this directory is used as the repository root.

## Architecture

```text
Search form → Zustand search state → Explore grid / Leaflet map
                                      ↓
                              Destination details
                                      ↓
                         Flight → Hotel → Payment
                                      ↓
                          localStorage → My trips
```

- `src/data.js`: sample destination catalog
- `src/store.js`: persistent application state
- `src/Search.jsx`: search controls and calendar
- `src/Map.jsx`: lazy loaded map
- `src/main.jsx`: routes, detail views, booking and dashboard
- `src/style.css`: responsive design and themes

## Deployment

Deploy the `dist` directory after `pnpm build`. Configure the host to serve `index.html` for application routes such as `/explore` and `/trips`. For example, on Netlify use build command `pnpm build` and publish directory `dist`.

Destination photographs are from Unsplash; source photo IDs are listed in `ASSETS.md`. See `QUALITY.md` for accessibility and performance notes.
