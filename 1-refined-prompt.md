# Refined Prompt: AAVAHAN × INNOVOVATE 2027

> Written before your answers. Use `0-project-brief.md` and `2-website-plan.md` for the current direction.

Paste everything below the line into a design or build tool. Attach the festival logo. Replace each `[NEEDED: …]` with real information, or leave it so the tool shows a visible placeholder.

---

## Role and goal

You are a senior product designer and front-end art director. Design a responsive website for **AAVAHAN × INNOVOVATE 2027**, the annual techno-cultural fest of **SUIIT**. Tagline: **"The Realms Awaken."**

The site has three jobs, in this order:

1. Make a student want to attend within the first screen.
2. Get that student registered and paid, alone or with a team, on a phone.
3. Let organisers run registrations, payments and check-in without spreadsheets.

Primary user: a student on a mid-range Android phone who arrived from an Instagram or WhatsApp link.

## Core idea: the realm is dark until you wake it

The tagline drives the interaction. The site opens on a kingdom before dawn, covered in fog. As the visitor scrolls and explores, beacons light, fog withdraws and the kingdom map wakes region by region. This is the one signature effect. Everything around it stays quiet.

## Two visual modes

| | Realm mode | Chamber mode |
|---|---|---|
| Used on | Home, About, Events, Event details, Schedule, Sponsors, Team, Gallery, Contact | Login, Registration, Payment, Student dashboard, Admin |
| Feel | Dark, cinematic, atmospheric | Light, calm, fast, plain |
| Motion | Fog, parallax, beacon lighting | State feedback only, under 200 ms |
| Medieval detail | Full | Logo, heading font and wax-seal confirmation only |

## Visual direction

- **World:** original medieval fantasy. Obsidian stone, torchlight, cold dawn haze, engraved cartography, carved gates, dragon-scale and wing forms.
- **Originality:** Game of Thrones is a mood reference only. Do not use its name, logo, title lettering, house names, sigils, characters, quotes, music, maps or recognisable locations.
- **Ornament:** build borders, dividers and the map compass from Sambalpuri ikat geometry instead of generic Celtic knots. This ties the kingdom to the fest's home region.
- **Colour, Realm:** obsidian `#0C0D10`, keep `#15171C`, stone `#23262E`, antique gold `#C8A45C`, icy silver `#C9D3DC`, muted silver `#8E98A3`, crimson `#7A1420`, parchment `#E9DFC8`.
- **Colour, Chamber:** paper `#F6F7F8`, white surfaces, obsidian text, slate `#55606B`, error `#B42318`, success `#1B6E45`, warning `#8A5300`.
- **Colour rules:** gold marks the main action and key headings, nothing else. Crimson is a filled surface with white text, used for seals and banners; never use it as text or a thin line on obsidian. Parchment appears only on the map and the registration pass. Never put gold text on a light background.
- **Type:** Cinzel for the festival title, tagline, headings and event names (Roman capitals, close to the Game of Thrones title style). Hanken Grotesk for body, forms, tables and numbers. Type headings in sentence case; Cinzel shows lowercase as small capitals. Body text is at least 16 px.
- **Logo:** use the attached logo unchanged. Take ornament line weight and corner style from it. If it conflicts with the palette, the logo wins.
- **Avoid:** glow on every element, gold gradients on text, heavy textures behind paragraphs, medieval fonts in forms or tables, fake-old spelling in instructions and buttons.

## Homepage, in order

1. **Hero:** full-screen castle at first light in separate depth layers. Logo, title, tagline, dates and venue, countdown, `Register now` (primary), `Explore events` (secondary). All of it is readable without scrolling at 390 × 844.
2. **Kingdom map:** each region is one event category. Regions wake on hover, focus or tap, and show the category name, event count and a link. Include an equivalent plain list.
3. **Featured events:** up to four, chosen in admin.
4. **Schedule preview:** one tab per day, with a link to the full schedule.
5. **About:** a short statement about the fest and SUIIT, with real numbers only.
6. **Gallery:** photographs from past editions.
7. **Sponsors:** logos grouped by tier.
8. **Organising team:** key leads, with a link to the full team.
9. **Footer:** final registration call, navigation, contact, socials, policies and a closing castle silhouette.

## Pages

**Public:** Home, About, Events & competitions, Event details, Schedule, Sponsors, Team, Gallery, Contact, Privacy, Terms, Refund policy, 404.

**Student:** Login, Registration flow, Payment, Confirmation, Dashboard (my events, teams, payments, passes, profile).

**Admin:** Overview, Registrations, Payments, Events, Schedule, Check-in, Content (sponsors, team, gallery), Announcements, Roles.

## Key flows

- **Find an event:** search by name. Filter by category, day, solo or team, fee and availability. Filters live in the URL. Show active filters, result count and a useful empty state.
- **Register alone:** event → sign in → details → review → pay → confirmation with QR pass.
- **Register a team:** the leader creates a team and shares an invite code or link. Members join from their own accounts. Payment unlocks when the team reaches the minimum size.
- **Pay:** design processing, success, failed, cancelled and "we are still confirming your payment" states. Free events skip payment.
- **Check in:** staff scan the QR pass, or search by name. The result is clearly valid, already used, or not valid.

## States to design

- Every interactive component: default, hover, focus, pressed, disabled, loading and error where relevant.
- Every data view: loading, empty, error and populated.
- Every event: opening soon, open, almost full, full, closed, cancelled.
- Every registration: draft, waiting for team, waiting for payment, confirming payment, confirmed, cancelled, refunded.

## Responsive behaviour

Design at **1440**, **768** and **390** px. Recompose rather than shrink:

- The map becomes a tall illustrated map with large tap targets, not a scaled-down desktop map.
- The schedule grid becomes a single list for one day.
- Filters open in a bottom sheet.
- Dashboard and admin tables become stacked rows.
- The main registration button stays pinned to the bottom of event pages.

## Accessibility and performance

- WCAG 2.2 AA contrast, visible focus, full keyboard use, 44 px touch targets, labels on every field.
- With reduced motion on, show the lit kingdom as a still image. All content remains available.
- No autoplay sound and no intro that blocks the page.
- Hero image appears in under 2.5 seconds on a mid-range phone on 4G. Initial mobile page weight stays under 1.5 MB.

## Design system

Build in Figma with variables (Realm and Chamber as modes), text and effect styles, Auto Layout everywhere, component variants, named layers, and separate pages for Foundations, Components, Public, Student, Admin and Prototype.

## Content rules

Never invent events, prizes, fees, dates, sponsors, people, statistics, testimonials or contact details. Show missing content as a clearly labelled placeholder.

- Festival logo: `[NEEDED: SVG]`
- Dates and start time: `[NEEDED]`
- Venue: `[NEEDED]`
- Event categories and event list: `[NEEDED]`
- Fees, team sizes, rules and prizes: `[NEEDED]`
- Sponsors, team, past photographs: `[NEEDED]`
- Contact details and social links: `[NEEDED]`
