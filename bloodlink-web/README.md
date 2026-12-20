# Blood Link — Web

The web front end for **Blood Link**, matching the Flutter mobile app's brand and
language. Built with Next.js (App Router), TypeScript and Tailwind CSS v4.

Ships the public landing page plus the full signed-in product: auth, dashboard,
blood requests, donor directory, donation tracking, history and profile.

## Connecting the backend

The app runs on an in-memory mock by default so every screen is usable without
a server. Point it at the real Node backend with one variable:

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:5050
```

`shared/api/client.ts` then calls the documented `/api` routes
(`/auth/login`, `/request`, `/user/donors`, …) with a bearer token instead of
the mock. Nothing else changes.

Also set the canonical origin, or share links and social previews will point
at localhost:

```bash
NEXT_PUBLIC_SITE_URL=https://bloodlink.com.np
```

See `.env.example`. Two endpoints the web app expects that the mobile README
does not list yet:

| Endpoint | Used by |
| --- | --- |
| `PATCH /api/user/availability` | the donor availability switch |
| `GET /api/request/:id` (unauthenticated, redacted) | public share pages |

> Mock state lives in `localStorage`, so accepting and finishing a donation
> survives a refresh. Clear site data to reset it.

## Routes

| Route | Mobile screen |
| --- | --- |
| `/` | — (web landing page) |
| `/login` | Login |
| `/signup` | Sign Up + phone verification |
| `/forgot-password` | Password Recovery |
| `/dashboard` | Home |
| `/dashboard/requests` | Requests → split, see below |
| `/dashboard/find-donors` | Requests → Top donors tab |
| `/dashboard/requests/new` | Request Blood |
| `/dashboard/requests/[id]/edit` | Edit Request |
| `/dashboard/history` | History (Ongoing / Received / Donated) |
| `/dashboard/donation` | Current Donation |
| `/dashboard/account` | Account / Profile |
| `/dashboard/account/edit` | Edit Profile |
| `/dashboard/donors/[id]` | — (donor profile with reviews, web only) |
| `/dashboard/admin` | administrator hospital / blood-group management |
| `/r/[id]` | — (public share page, web only) |
| `/privacy`, `/help`, `/contact` | the mobile app's "coming soon" items |
| `/blood-compatibility` | — (public reference chart, web only) |

### Two intents, two destinations

The mobile app puts the donor directory as a third tab inside the Requests
screen. On the web that buried the one page a person *seeking* blood needs
inside a page built for donors, and Home's "Find donors" card opened the
request *form* rather than any donor list.

So the two intents each get a top-level destination:

| Intent | Page |
| --- | --- |
| I want to donate | `/dashboard/requests` — "Donate blood", browse and accept |
| I need blood | `/dashboard/find-donors` — search donors, ask one directly |
| I need blood | `/dashboard/requests/new` — post a request to all matching donors |

Two gaps that came with the mobile design are also closed:

- **Donor cards now have an action.** Previously you could read a donor's name
  and rating with no way to reach them. "Ask <name> for blood" opens the
  request form addressed to them — and the request still goes to every matching
  donor, so nobody waits on one person. Contact details stay hidden until
  someone accepts.
- **Donors can opt in.** An availability switch on Account lets a willing donor
  say so without waiting for a matching request to appear, and makes the
  Available/Busy badges mean something the user controls.
  Needs `PATCH /api/user/availability` on the backend.

### Shareable request links

Blood requests already spread through WhatsApp and Facebook groups. `/r/[id]`
is a public page anyone can open without an account, so a request can be
forwarded into those groups and still lead back into the matching flow.

What it shows: blood group, hospital, reason, how long ago it was posted.
What it never shows: names, phone numbers, email addresses, patient details.
`shared/api/public-request.ts` defines that redacted shape — **do not add
identifying fields to it.**

Each link carries its own Open Graph tags, so a pasted link previews as
"O+ blood needed at Bir Hospital" rather than a bare URL. The pages are
`noindex` — they point at real medical situations and should not be
searchable.

Owners get a **Share** button on their pending requests in History. Clipboard
access fails in ordinary situations (insecure origins, sandboxed frames), so
the button falls back to showing the link in a selectable field — never
`window.prompt`, which throws outright in sandboxed contexts.

Deliberately not ported: **Splash** (replaced by a session check in
`SessionProvider`), **Onboarding** (the landing page does that job on web), and
**biometric login** (no web equivalent — passkeys would be the route).

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 — CSS-first `@theme` config |
| Fonts | Bricolage Grotesque via `next/font` (self-hosted, no layout shift) |
| Icons | `lucide-react` (SVG, never emoji) |
| Output | Fully static prerender |

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

```bash
npm run build     # production build
npm run lint      # eslint
npm test          # vitest
npm run test:watch
npx tsc --noEmit  # type check
```

## Ratings and reviews

After a completed donation, both participants can leave one review of the
other: a star score plus optional words, in the shape people already know from
ride-hailing apps and app stores.

- `features/reviews/` — the star picker, the distribution bars, the list, and
  the form
- Donor profiles at `/dashboard/donors/[id]` show the average, the breakdown
  per star value, and every written review
- Comments are **optional**. Requiring them costs most of your ratings
- A profile's average and count are derived from the reviews actually shown,
  so the headline figure, the bars and the list can never disagree
- Donations completed and reviews received are tracked separately: not
  everyone leaves one

Needs `POST /api/request/:id/rating` to accept `{ stars, comment }` and a
`GET /api/user/donors/:id` returning the profile with its reviews.

## Location

`shared/lib/use-location.ts` asks the browser for a position **only when the
user clicks to allow it**. A permission prompt fired on page load gets refused,
and a refusal is sticky, which would cost the feature permanently.

Distances are then computed in the browser with the haversine formula against
each hospital's coordinates (`shared/lib/geo.ts`). The position is cached in
`localStorage` and never sent to the server. Without it, the distance row is
simply omitted rather than showing a number we cannot stand behind.

> Straight-line distance is a sorting aid, not a travel time.

## Admin

`/dashboard/admin` manages hospitals and shows the fixed blood groups. It is
hidden from non-admins by `user.isAdmin`, **which is convenience only** — the
backend must enforce this on every write, since anyone can change what the
browser does.

Hospitals are deactivated rather than deleted: existing requests point at them,
and removing one would orphan a patient's record.

## Urgency, eligibility and expiry

Three rules in `shared/config/donation-rules.ts` and `urgency.ts`. **Verify the
intervals against your local blood service** — they are the app's working
values, not medical advice.

- **Urgency** (critical / urgent / planned) sorts the donate list, so a road
  accident sits above a scheduled operation. Colour is always paired with the
  word, never carrying the meaning alone.
- **Donation interval** (`DONATION_INTERVAL_DAYS`, currently 90) *blocks*
  acceptance, not just warns. Donating too soon is unsafe and the hospital
  would turn them away. Finishing a donation starts the clock.
- **Expiry** (`REQUEST_EXPIRY_DAYS`, currently 14) drops stale pending requests
  from the lists, so what remains is trustworthy.

Note these are two separate gates: finishing a donation clears the
active-donation lock *and* starts the waiting period.

## Blood compatibility

`/blood-compatibility` is a public reference chart — and `shared/config/
compatibility.ts` is tested against itself for consistency, for Rh safety
(no positive blood to a negative recipient) and for ABO safety. A typo in a
published medical reference is worse than a bug.

It is labelled a reference, not a clinical decision: hospitals crossmatch every
unit. Plasma compatibility runs the opposite way and is deliberately omitted.

## Authentication

The session token is **never** readable by page JavaScript. It lives in an
httpOnly cookie, so an XSS on any page cannot steal it.

```text
browser ──fetch /api/session──► route handler ──► Node backend
            (cookie rides along)   (adds Bearer, sets cookie)
```

- `app/api/session/route.ts` — log in, log out, and read the current user.
  The backend's token is sealed into the cookie here; only the user object
  is returned to the browser.
- `app/api/bl/[...path]/route.ts` — authenticated passthrough. The browser
  calls `/api/bl/request`, the server attaches the Bearer header. A side
  benefit: the backend is never called cross-origin, so there is no CORS to
  configure.
- `shared/api/client.ts` holds **no token at all**. Do not reintroduce
  `localStorage` for it.

`localStorage` is still used, but only for things that are not sensitive:
the mock request store and the donor-availability preference.

## Tests

```bash
npm test
```

Vitest + jsdom, run on every push by `.github/workflows/ci.yml` (type check,
lint, test, build). The suite deliberately covers the parts that can cause harm
rather than chasing coverage:

| File | What it protects |
| --- | --- |
| `shared/api/public-request.test.ts` | Share links never leak a name, phone or email — fails loudly if an identifying field is added to the public shape |
| `shared/api/client.test.ts` | The donation lifecycle: accepting locks, a second accept is refused, finishing releases, history records it. Also donor ranking and contact redaction |
| `shared/lib/utils.test.ts` | Relative time, distance units, and never rendering "Invalid Date" |
| `shared/lib/geo.test.ts` | Haversine distance against real Nepal coordinates |
| `features/reviews/components/review-form.test.tsx` | The form refuses to submit without stars, surfaces a rejected review, and counts characters |
| `features/requests/components/location-prompt.test.tsx` | Location is never requested unprompted, and a blocked permission explains the way back |

## Design tokens

Brand values mirror the mobile app's `app_colors.dart` and `theme_data.dart`.
Everything lives in `app/globals.css` under `@theme` — change it there, never
hardcode a hex in a component.

| Token | Value | Use |
| --- | --- | --- |
| `--color-brand-600` | `#A72636` | Primary. 7.06:1 on white (AAA) |
| `--color-brand-700` | `#8E1F2D` | Hover, dark bands |
| `--color-heart` | `#EF3B47` | The heart red from the logo |
| `--color-ink` | `#1B1113` | Body text, warm near-black |
| `--color-ink-soft` | `#645155` | Secondary text. 7.37:1 on white |
| `--color-cream` | `#FDF8F8` | Alternating section background |
| `--radius-control` | `12px` | Buttons and inputs — matches mobile |
| `--radius-card` / `--radius-blob` | `24px` / `40px` | Cards and soft shapes |

`--shadow-clay*` are warm-tinted soft shadows that give the "clay" depth of the
logo characters. Avoid plain black shadows.

> **Contrast rule:** `brand-400` is decorative only — it lands near 3:1 on white
> and fails AA for normal text. Use `brand-500` or darker for anything readable.

## Structure

Feature-based ("package by feature"), mirroring the mobile app's `lib/features`
layout. Code is grouped by what it is *for*, not by what kind of file it is.

```text
app/                              # routing layer only — no UI logic
├── layout.tsx                    # fonts, metadata, skip link
├── page.tsx                      # composes the landing feature
└── globals.css                   # design tokens + base styles

features/                         # each owns its screens + data
├── landing/                      # hero, problem, how-it-works, facts, CTA
├── auth/                         # login, signup, recovery, SessionProvider
├── dashboard/                    # home, requests, history, profile, donation
├── requests/                     # request card, details dialog, create/edit
└── donors/                       # donor directory

shared/                           # used by two or more features
├── api/
│   ├── client.ts                 # the only place that talks to the backend
│   ├── types.ts                  # domain types — fix field names here
│   └── mock-data.ts              # fictional seed data for mock mode
├── components/
│   ├── layout/                   # site-header, site-footer
│   └── ui/                       # button, form, display, modal, tabs, …
├── config/                       # navigation, blood-groups
└── lib/                          # utils, use-async-data
```

### The two rules that keep it clean

1. **Import features through their barrel.** Routes do
   `import { Hero } from "@/features/landing"`, never reach into
   `features/landing/components/hero`. Internals stay free to move.
2. **Code goes in `shared/` only when a second feature needs it.** Something
   used by one feature belongs inside that feature. Premature sharing is how
   this structure rots.

Page copy lives in `features/landing/content.ts`, not inside components — edit
text there.

### Adding a feature

Create `features/<name>/` with the same shape as the others — `components/`
and an `index.ts` barrel — then render it from a route in `app/`. Put anything
only that feature uses inside it; promote to `shared/` only when a second
feature needs it.

## Accessibility

Built in, and worth preserving when you extend it:

- Skip-to-content link, visible branded focus rings
- All interactive targets at least 44px tall
- `prefers-reduced-motion` disables the floating and reveal animations
- Scroll reveals only hide under `@media (scripting: enabled)`, so content is
  never stranded invisible with JavaScript off
- Decorative art (`Blobs`, repeated logos) is `aria-hidden` with empty `alt`

## Content notes

- The figures in the "Why one donor matters" band are **general blood-donation
  facts, not Blood Link metrics**, and are labelled as such on the page. Verify
  and cite a source before publishing, or replace them with real platform
  numbers once you have them.
- There is deliberately no testimonials section — add one only with real,
  consented donor stories.
- This is a **web application** — there is deliberately no "get the app" or
  app-store framing anywhere in the copy.
- Header actions are **Log in** and **Become a donor**. They currently anchor to
  the join section so they never dead-end; repoint them at real `/login` and
  `/register` routes once the authenticated app exists (see the TODO in
  `components/site-header.tsx`).
- The header switches to a hamburger below `lg`, not `md` — the nav plus two
  actions wraps at tablet widths otherwise.

## Next steps

Wire the site to the existing Node.js + SQLite backend that serves the mobile
app, so web and mobile share one account system and one database. Point a typed
API client at `API_SERVER_URL` and build donor search against
`GET /api/user/donors` and requests against `/api/request`.
