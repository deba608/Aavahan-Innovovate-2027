# AAVAHAN × INNOVOVATE 2027

**The Realms Awaken** — the official fest website project for Sambalpur University Institute of Information Technology (SUIIT), Burla, scheduled for March 2027.

AAVAHAN (cultural, SUIIT students only) and INNOVOVATE (innovation, open to students from any college) are two kingdoms joined into one experience, with Sambalpuri ikat ornament, 3D gates, an ember dragon, and a royal pass.

## Repository contents

| Path | What's in it |
|---|---|
| `0-project-brief.md` | Confirmed requirements and decisions — the source of truth |
| `1-refined-prompt.md` | Refined design direction |
| `2-website-plan.md` | Full site plan: pages, flows, design system, tech approach, phases |
| `prototype/` | Working interactive homepage prototype (Vite, Three.js, GSAP) |
| `assets/logo-options/` | Candidate logos and mark variants |
| `.gitignore` | Ignores AI assistant files (`.claude/`, etc.), `node_modules/`, build output |

## Run the prototype

```bash
cd prototype
npm install
npm run dev
```

Open http://localhost:5173. Add `?motion=off` for the reduced-motion version. Event dates, categories, and details live in `prototype/src/config.js`.

## Status

In progress — logo, exact dates, event details, fees, UPI account, and contact information are still being finalised. See "Still needed" in `0-project-brief.md`.

## Tech direction

Next.js + TypeScript, Postgres, React, Three.js, GSAP with Lenis, and Motion. See section 10 of `2-website-plan.md` for the full approach.
