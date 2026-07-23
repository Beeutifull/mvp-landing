# Calendly inline embed — design

## Cilj
Inline Calendly kalendar u `#final-cta` `.calendly-slot`, brendiran (dark +
lime), lazy-loaded da ne pokvari brzi početni load.

## Pristup (odabrano: A — zvanični widget, lazy)
- Novi modul `src/modules/calendly.js`, `initCalendly()`.
- IntersectionObserver na `#final-cta` (rootMargin ~400px). Kad priđe:
  1. injektuj `https://assets.calendly.com/assets/external/widget.js` jednom
     (guard protiv duplog load-a),
  2. po `load` skripte pozovi `Calendly.initInlineWidget({ url, parentElement })`
     sa `.calendly-slot` kao parentom.
- Guard: init samo jednom; ako skript padne (mreža), slot ostaje sa
  `.cta-fallback` (email) — degradira gracefully.
- Poštuje `no-spline`/reduced-motion irelevantno (embed nije animacija).

## Konfiguracija
- `CALENDLY_URL = 'https://calendly.com/your-handle/30min'` — jasan placeholder,
  menja se na JEDNOM mestu.
- Brend param-i na URL-u: `background_color=050505`, `text_color=ffffff`,
  `primary_color=52d827`, `hide_gdpr_banner=1`.

## CSS (`final-cta.css`)
- `.calendly-slot` visina ~700px (Calendly traži ~630px+). Sekcija je
  non-pinned (`min-height:100vh`, raste) pa staje bez preklapanja.
- Dashed placeholder stil se skida kad je widget aktivan (klasa `is-loaded`).

## CTA dugme
- `.btn-cta` u `.cta-wrap` ostaje kao jak vizuelni CTA; klik **skroluje do
  kalendara** (Lenis `scrollTo` na `.calendly-slot`), umesto `href="#"`.

## Fail-safe / a11y
- Ako widget ne stigne, vidljiv je fallback email red (postoji).
- Iframe koji Calendly pravi nosi svoj `title`; ne diramo ga.

## Van opsega
- Pravi Calendly nalog/URL (korisnik ubacuje kasnije).
- Event tracking (`calendly.event_scheduled`) — hook mesto ostavljeno, ali
  analitika nije deo ovog posla.
