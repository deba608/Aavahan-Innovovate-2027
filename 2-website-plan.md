# Website Plan: AAVAHAN × INNOVOVATE 2027

Status: draft for approval, 25 December 2026. Items marked **Proposed** are design calls you can change.

## 1. What changed from the rough prompt

| Rough prompt | Problem | Refined |
|---|---|---|
| "Game of Thrones-inspired" | Copying its names, sigils or lettering risks a takedown and looks like fan art | Same mood, original world |
| The first tagline, "The Realms Awaken" (now replaced by "Beyond the Wall of Ordinary") | The theme would be decoration | It becomes the interaction: a dark kingdom lights up as you explore |
| Cinematic everywhere, but clean dashboards | Two opposite styles with no rule | Two named modes, Realm and Chamber, sharing one component set |
| Gold, crimson, silver and parchment | No jobs assigned, so everything competes | Each colour has one job |
| 12 pages | Missing policies, check-in, confirmation and 404 | Added |
| "Payment flow" | Only the happy path | Failed, cancelled and delayed payments are designed too |
| Three screen sizes | Risk of shrinking the desktop | Map, schedule, filters and tables are recomposed for mobile |

## 2. Decisions

All decisions are recorded in `0-project-brief.md`, which wins over this plan if they differ. The production route is Figma page designs plus a working coded homepage, because Figma cannot show GSAP or 3D.

## 3. Site structure

```text
PUBLIC (Realm mode)
/                     Home
/aavahan              Cultural kingdom: 4 groups, 18 events
/innovovate           Innovation kingdom: 14 events, more games later
/events               Search and filter across both kingdoms
/events/[event]       Event details
/schedule  /about  /gallery  /team  /sponsors  /contact
/shop                 T-shirts
/privacy  /terms  /refunds

STUDENT (Chamber mode)
/login
/register/[event]     Eligibility, details, team, review, pay if charged
/pay/[order]          UPI QR, transaction ID, screenshot
/pass/[id]            3D royal pass with QR
/dashboard            Events, teams, payments, passes, shop orders
/join/[code]          Accept a team invite

ADMIN (Chamber mode)
/admin                Overview
/admin/payments       Screenshot review queue
/admin/orders         T-shirt orders by size, pickup scan
/admin/events         Add events, fees, limits, who can join
/admin/registrations  /schedule  /check-in  /content  /announcements  /roles
```

**Navigation, desktop:** AAVAHAN, INNOVOVATE, Schedule, Shop, About, then Login and Register.

**Navigation, mobile:** logo, Register and menu. The menu lists every page.

## 4. Homepage storyboard

One continuous journey. Only one heavy scene is drawn at a time, so phones stay smooth.

```text
1  THE WALL       A giant wall, half firelit, half frozen. Your logos,
                  tagline, "March 2027", Register. The gates swing open.
2  THROUGH        The camera flies through to a dark, sleeping bridge.
3  THE CLASH      Fire sweeps in from the left, ice from the right.
                  They meet at the beacon in the middle.
4  CHOOSE         Pick a kingdom and fly into it. Its event groups are
                  marked on the city.
5  EVENTS         Nine large picture tiles with all 32 events. Search and filter.
6  ROYAL PASS     3D pass that turns with the cursor and shows your name.
7  T-SHIRT        Short notice until the design exists.
8  FINALE         Embers form the AAVAHAN crown, then the INNOVOVATE
                  dragon, then a living dragon that breathes fire above
                  the last Register button.
```

A "Skip to events" link is always available, so nobody has to scroll through the show to register.

## 5. The two kingdoms

| | AAVAHAN | INNOVOVATE |
|---|---|---|
| Side | Cultural | Innovation |
| Light | Fire gold `#C8A45C` with crimson | Ice blue `#A9CFE2` with silver |
| Setting | Red-stone temple city at sunset, inspired by Kalinga towers | Frozen mountain citadel with great bronze rings |
| Weather | Drifting embers | Light snow |
| Sound | Low drum, fire | Wind, metal chimes |
| Who can join | SUIIT students | Students from any college |

- Gold stays the colour of main buttons in both kingdoms, so Register always looks the same.
- Every event shows "SUIIT only" or "Open to all" on its card, before a student starts the form.
- New innovation events added in admin appear as new tiles without code changes.
- Plain buttons and a list do everything the 3D map does.

## 6. Core flows

### Registration

```text
Event page → Sign in → Can I join? → Details → [Team] → Review → [Pay] → Pass
                         │                     │                 │
                  SUIIT or outside        invite code      free events skip this
```

**Proposed rules**

- Browsing never needs an account. Sign-in is by email code, so there is no password to forget.
- Profile details are asked once and reused for every later event.
- The leader creates the team and pays once for it. Payment unlocks at the minimum team size.
- For charged events, a seat is held for 24 hours while the payment is sent and checked.
- Outside students see AAVAHAN events but cannot register for them. The page says why and points to INNOVOVATE.
- One student cannot join two teams for the same event.
- The student sees a warning when two chosen events overlap.
- Only an admin approval confirms a payment. Uploading a screenshot never does.

### Payment by UPI QR

```text
STUDENT  sees amount, QR and order number → pays in any UPI app
         → enters transaction ID and uploads screenshot → "Checking payment"
ADMIN    sees screenshot, amount and ID side by side → Approve or Reject with a reason
STUDENT  gets the pass by email, or the reason and a way to send it again
```

- A transaction ID that was already used is blocked.
- Admin checks the payment in the bank or UPI app, not only in the screenshot, because screenshots can be faked.
- The same flow and screens serve events and T-shirts.

### T-shirt order

`Choose size → Review → Pay by QR → Payment checked → Ready to collect → Collected`

### Registration states

`Draft → Waiting for team → Waiting for payment → Checking payment → Confirmed`

Side exits: `Cancelled`, `Expired`, `Refunded`. The same names appear in the dashboard, admin and emails.

### Check-in

Staff open Check-in on a phone and scan the student's pass. A full-screen result says Valid, Already used (with the time) or Not valid. Name search is the backup for a dead phone or bad camera.

## 7. Page notes

| Page | Must do | Main action |
|---|---|---|
| About | Explain the fest, its history and SUIIT | Explore events |
| Events | Search, filters, count, empty state | Open an event |
| Event details | Fee, team size, date, venue, seats, rules, prizes, coordinator | Register, pinned on mobile |
| Schedule | By day, filter by category, mark a personal plan | Open an event |
| Sponsors | Tiers, links, enquiry route | Become a sponsor |
| Team | Grouped by department | None |
| Gallery | Filter by edition, full-screen viewer with keyboard support | View photo |
| Contact | Topic-based form, map, coordinators | Send message |
| Dashboard | Next event, pending tasks first, passes | Finish pending task |
| Admin overview | Registrations, revenue, seats, items needing attention | Resolve attention items |

## 8. Admin roles

| Role | Can do |
|---|---|
| Admin | Everything, including roles and refund records |
| Event coordinator | Edit and export only their own events |
| Registration desk | Search registrations and check in; cannot edit events or see revenue |

Exports, refunds, cancellations and role changes ask for confirmation and are written to an activity log.

## 9. Design system

### Colour jobs and checked contrast

| Pair | Ratio | Use |
|---|---|---|
| Gold on obsidian | 8.3 | Main action, key headings |
| Silver on obsidian | 12.8 | Body text |
| Muted silver on stone | 5.2 | Secondary text |
| White on crimson | 10.8 | Seals, banners |
| Crimson on obsidian | 1.8 | **Fails.** Never text or a thin line |
| Gold on paper | 2.2 | **Fails.** Never text in Chamber mode |
| Slate on paper | 6.0 | Secondary text in Chamber mode |

Chamber mode uses an obsidian main button. Error red always has an icon and text, so it is not confused with brand crimson.

### Type

| Role | Font | Desktop / mobile |
|---|---|---|
| Festival title | Your logo artwork; headings use the supplied Game of Thrones font, with Cinzel for numbers and punctuation | 680 / 304 px wide |
| Display | Cinzel Bold | 88 / 44 px |
| H1 | Cinzel Bold | 54 / 32 px |
| H2 | Cinzel Bold | 38 / 26 px |
| Tagline | Cinzel Regular | 30 / 21 px |
| Card title | Cinzel Bold | 22 / 22 px |
| H3 | Hanken Grotesk semibold | 22 / 20 px |
| Body | Hanken Grotesk | 17 / 16 px |
| Label | Hanken Grotesk medium | 14 / 14 px |

Final sizes are adjusted after testing the full festival title beside the real logo.

### Layout

- 8 px spacing base.
- 12 columns at 1440, 8 at 768, 4 at 390.
- Corners are nearly square in Realm mode (2 px) and slightly softer in Chamber mode (6 px).

### Components

- **Actions:** button, icon button, link, filter chip
- **Navigation:** header, mobile menu, tabs, breadcrumbs, admin sidebar, footer
- **Forms:** text, select, search, checkbox, radio, file upload, code input, stepper
- **Fest:** event card, map region, countdown, schedule row, sponsor tile, person card, gallery tile, QR pass, wax seal
- **Feedback:** modal, bottom sheet, toast, inline alert, status badge, skeleton, empty state
- **Data:** stat tile, table, stacked row, pagination, bulk action bar

### Motion

| Moment | Behaviour |
|---|---|
| Hero load | The beacon lights the castle outward, then the 3D title rises letter by letter |
| Scroll from hero | The camera flies through the splitting title and into fog, arriving above the 3D map |
| Kingdoms | Fire and ice light meet across the bridge while scrolling; choosing a kingdom flies the camera into it |
| Choosing a realm | The camera flies to it, 1.3 s |
| Event card | Tilts towards the cursor and its motif lights |
| Confirmation | Wax seal presses onto the pass, 600 ms, once |
| Everything else | 120–200 ms state changes |

With reduced motion on, the scenes are drawn once and stay still. Without WebGL, the painted castle and normal buttons remain.

## 10. Technical approach

- **One Next.js application** in TypeScript for public, student and admin areas. A separate admin app would duplicate login and components.
- **Postgres database** with access rules per role, so a coordinator cannot read another event's data even through a direct request.
- **Hosted services** for sign-in codes, email, images and payments. Exact providers are chosen at the start of build, once decision 2 is settled.
- **Public pages are cached**, so a social media spike does not reach the database. Seat counts load live.
- **React** for the whole site.
- **Three.js** shows each scene picture flat and still, and draws the opening gates, dragon fire, light snow and embers. The pass uses CSS 3D.
- **GSAP with Lenis** for scroll scenes and smooth scrolling. **Motion** for page changes, pop-ups and buttons.
- **React Bits** for a few effects, restyled to fit. **AutoAnimate** for filtered lists.
- **Not used:** React Spring and Anime.js. They repeat what GSAP and Motion already do.

**Main records:** Profile, Category, Event, Schedule slot, Team, Team member, Registration, Payment, Check-in, Sponsor, Organiser, Gallery item, Announcement, Activity log.

**Safeguards:** collect only needed student data, rate-limit sign-in and forms, keep payment screenshots private to admins and delete them after the fest, and put an unguessable code in the QR pass instead of personal data.

## 11. Scope

**First release:** every page and flow above.

**Later, only if needed:** certificates, live results, accommodation booking, T-shirt delivery, payment gateway, mobile app, multiple languages.

**Must not happen:** a beautiful site where phones stutter, a student who paid but sees no confirmation, or invented content going live.

## 12. Work phases

| Phase | Output | Done when |
|---|---|---|
| 0. Inputs | Logo choice, exact dates, event details | No blocker remains for Home or registration |
| 1. Look | Hero and one event card at desktop and mobile | You approve the visual direction |
| 2. System | Colours, type, components, both modes | All states exist and contrast passes |
| 3. Public pages in Figma | Home, About, Events, Event details, Schedule, Sponsors, Team, Gallery, Contact, policies, 404 at three sizes | You approve every page |
| 4. Student and admin in Figma | Login, registration, payment, confirmation, dashboard and all admin screens at three sizes, with their states | Clickable prototype approved |
| 5. Build public site | All public pages with real content | Works at 390, 768 and 1440 |
| 6. Build registration | Login, teams, payment, passes, emails | Test payments succeed, fail and arrive late correctly |
| 7. Build admin | Management, exports, roles, check-in | Coordinators complete real tasks unaided |
| 8. Launch | Speed, accessibility, security and load checks | Checklist passes and a pilot event registers real students |

Phase 1 comes before the design system on purpose. Changing the look is cheap there and expensive after 30 components.

If time is short, launch phase 5 first with "Registration opens soon", then open registration after phase 6.

## 13. What I need from you

See "Still needed" in `0-project-brief.md`.

## 14. Main risks

| Risk | Response |
|---|---|
| Checking screenshots by hand gets slow | Queue sorted oldest first, clear waiting time for students, two people assigned; a gateway can be added later |
| Fake or reused screenshots | Unique transaction ID, and approval only after checking the account |
| Event list arrives late | Build with labelled placeholders; admin can add events without code |
| Cinematic hero is slow on phones | Set the page weight limit now and test on a real mid-range phone in phase 1 |
| Venue internet fails during check-in | Export a printed list per event each morning |

## Build status, 25 December 2026

Built: home, event pages, sign-in by email code, details, teams with invite links, UPI payment with checking, passes, T-shirt orders, schedule, about, contact, terms, refunds, and the Fest office (overview, check-in, payments, registrations, events, orders, staff, settings).

Not built: sponsors, team and gallery pages (no content yet), warning for overlapping events, one-tap refunds (refunds are sent by hand and recorded).

Not online yet. The steps are in `website/README.md`.
