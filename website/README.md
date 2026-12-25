# AAVAHAN × INNOVOVATE 2027 website

The whole site: home page, event pages, sign-in, registration, teams, UPI payment, passes, T-shirt orders and the Fest office for staff.

    npm install
    npm run demo     # http://localhost:5175  sample data, erased when it stops
    npm run dev      # http://localhost:5174  real data, kept in ./data
    npm test

On this computer sign-in codes appear on screen, and `admin@fest.test` is an admin. Neither is true in production.

## The interface

**Home** (`/`) — a single scroll journey. One fixed Three.js canvas paints every scene behind the page: the castle wall and gates, the bridge between the kingdoms, the dragon at the end. Embers drift. The hero shows both title logos, the dates and a countdown; scrolling flies the camera, and choosing a kingdom flies into it and opens that kingdom's panel. Then the events grid, the royal pass (a CSS 3D card that flips to a QR code), the T-shirt section, and the dragon finale with the footer.

**Everywhere** — dark obsidian background, Cinzel for titles and numbers, Hanken Grotesk for text. Gold is the accent for AAVAHAN; INNOVOVATE switches the accent to ice blue. Buttons are cut-corner gold or ghost dark; touch targets are at least 44 px.

**Student pages** — a quiet centred column (wider where needed) over a scene banner: sign-in by email code, details, team invites by link, payment (UPI ID, transaction ID, screenshot), dashboard, T-shirt order. Status is always a badge: green for confirmed and paid, amber for due and forming, blue for checking, red for rejected.

**Fest office** (`/admin`) — a sidebar layout for staff: overview stats, check-in with a camera QR scanner, payment review with the screenshot beside the facts, registrations, events, T-shirt orders, staff and settings.

**Motion and access** — `?motion=off` on the home address draws the scenes once and keeps them still; `prefers-reduced-motion` does the same automatically. Skip link, visible keyboard focus, and alt text throughout. The canvas lowers its own resolution if the device cannot hold about 40 frames per second, and stops drawing when the tab is hidden or content covers it.

## Before opening registration

In the Fest office (`/admin`):

1. **Settings:** add the UPI ID and account name. Pay a small real amount once to check it.
2. **Events:** set team size, fees, seats, rules and coordinators, then change each status to Open.
3. **Settings:** add contact details, terms and refund rules. Fix the date.
4. **Staff:** give access to coordinators and the registration desk.
5. **Settings:** turn on "Registration is open".

## Putting it online

It needs a server that runs Node 22 or newer all the time, a Postgres database, an email (SMTP) account and a domain with HTTPS. The camera scanner works only over HTTPS.

1. Set the values listed in `.env.example` on the server.
2. Run `npm ci`, `npm run build`, then `npm start`. Tables are created on the first start.
3. Turn on daily database backups. Payment screenshots are stored in the database.

`SUIIT_DOMAINS` decides who counts as a SUIIT student. It is `suiit.ac.in`, confirmed by the fest team.

Set `TRUST_PROXY=1` only when a hosting proxy sits in front of the site.

## Where things are

| To change | Edit |
|---|---|
| Events, fees, dates, payment, T-shirt, contacts | Fest office, not code |
| Kingdoms, groups and their labels on the scenes | `src/data.js` |
| Colours, spacing, fonts | `src/style.css`, `src/chamber.css` |
| 3D scenes | `src/stage` |
| Student pages, staff pages | `src/pages` |
| Rules for registration and payment | `server/app.js`, tests in `test` |
| Database tables | `server/schema.sql` |
| Scene pictures | Replace the JPG (3072 px wide) in `../assets/scenes`, then run `node scenes.mjs` |
| Logos | Replace the JPG (3072 px wide) in `../assets/logos`, then run `node prep.mjs` |

Add `?motion=off` to the home address to see the version without scroll scenes.

