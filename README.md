# AAVAHAN × INNOVOVATE 2027

**The Realms Awaken** — the official fest website for Sambalpur University Institute of Information Technology (SUIIT), Burla. Scheduled for March 2027.

AAVAHAN is the cultural kingdom (SUIIT students only). INNOVOVATE is the innovation kingdom (open to all colleges). One site joins them into a single experience.

## Repository

| Path | Contents |
|---|---|
| `0-project-brief.md` | Confirmed requirements and decisions |
| `1-refined-prompt.md` | Refined design direction |
| `2-website-plan.md` | Site plan — pages, flows, design system, phases |
| `prototype/` | Interactive homepage prototype |
| `website/` | The site — events, registration, payments, passes, Fest office |
| `assets/logo-options/` | Candidate logos and mark variants |

## Getting started

```bash
# Prototype → http://localhost:5173
cd prototype
npm install && npm run dev

# Website → demo data on :5175 (real data on :5174 with npm run dev)
cd website
npm install && npm run demo
```

Add `?motion=off` to either address for the reduced-motion version. Deployment and admin setup live in `website/README.md`.

## Interface

- Dark obsidian theme — gold accents for AAVAHAN, ice blue for INNOVOVATE
- Cinzel for titles and numbers, Hanken Grotesk for body text
- Home is a 3D scroll journey (Three.js): gates, the bridge between kingdoms, the dragon finale
- Events grid with search and filters; flipping 3D royal pass with QR check-in
- Student area: email-code sign-in, team invites, UPI payment with proof upload, dashboard, T-shirt orders
- Fest office (`/admin`) for staff: stats, payment review, camera QR check-in
- Accessible by default: skip link, keyboard focus, reduced-motion support

## Status

Built: all public pages, registration, payments, passes, T-shirt orders and the Fest office.

Remaining: sponsors, team and gallery pages (awaiting content), and deployment. Exact dates, fees, UPI account and contacts are still being confirmed.

## Tech stack

React 19 · Vite · wouter · Hono · Postgres (PGlite for demo) · Three.js · GSAP + Lenis · Motion