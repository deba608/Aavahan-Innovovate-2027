# AAVAHAN × INNOVOVATE 2027 website

The whole site: home page, event pages, sign-in, registration, teams, UPI payment, passes, T-shirt orders and the Fest office for staff.

    npm install
    npm run demo     # http://localhost:5175  sample data, erased when it stops
    npm run dev      # http://localhost:5174  real data, kept in ./data
    npm test

On this computer sign-in codes appear on screen, and `admin@fest.test` is an admin. Neither is true in production.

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
| Scene pictures | Replace the PNG in `../assets/scenes`, then run `node scenes.mjs` |
| Logos | Replace the PNG in `../assets/logos`, then run `node prep.mjs` |

Add `?motion=off` to the home address to see the version without scroll scenes.

`src/reactbits` comes from React Bits (MIT + Commons Clause, see its licence file).
