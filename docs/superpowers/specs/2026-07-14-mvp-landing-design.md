# MVP Landing Page — Design Spec

**Datum:** 2026-07-14
**Cilj:** Single-page konverziona stranica za productized dev servis ("The MVP Package").
Jedina konverzija: zapadni, netehnički startup founder zakazuje 30-min intro poziv.
**Dizajn referenca:** flammini.design — preuzimamo kompletan vizuelni identitet, motion
sistem i signature elemente, sa sopstvenim sadržajem i 3D hero objektom koji prodaje.

## 1. Stack

- Vite + vanilla HTML/CSS/JS (bez framework-a)
- GSAP 3 + ScrollTrigger (reveal animacije, scroll-driven efekti)
- Lenis (smooth scroll)
- Three.js (3D hero — lazy-load posle LCP)
- Hosting: Cloudflare Pages
- Bez CMS-a; Calendly embed + Loom embed kao placeholderi do dobijanja linkova

## 2. Design tokeni

| Token | Dark sekcije | Light sekcije |
|---|---|---|
| Pozadina | `#050505` | `#F2F3EE` |
| Tekst | `#FFFFFF` | `#0A0A0A` |
| Akcenat (lime) | `#BDFF00` | `#9BD400` |
| Sekundarni tekst | `#767676` | `#6B6E64` |

- **Fontovi:** Sora Variable (display + body), JetBrains Mono ili Inconsolata (mono:
  labele, trust strip, add-ons, timeline, CI kartica)
- **Skala:** hero H1 `clamp(48px, 8vw, 96px)`; sekcijski naslovi uppercase bold;
  body 18–20px; mono labele 13–14px uppercase letter-spaced
- **Grainy glow:** difuzno lime svetlo sa ivica ekrana u dark sekcijama —
  CSS radial gradienti + SVG feTurbulence noise overlay (bez rasterskih slika)

## 3. Signature elementi (preuzeti sa flammini.design)

1. **Corner brackets** — uglaste zagrade oko sekcijskih labela, fotografije u About,
   CTA dugmadi na hover
2. **Custom cursor** — lime tačka u bracket okviru, `mix-blend-mode: difference`,
   lag (lerp) za mišem; desktop only
3. **Neon marquee** — italic lime traka pred finalni CTA: "Ship in 21 days ·"
4. **Mono bottom strip** (fixed) — ime — "MVP IN 21 DAYS" — "BASED IN BELGRADE (CET)"
5. **Side-nav** — diamond bulleti (Problem / Package / Process / Compare / About / FAQ),
   aktivna sekcija svetli lime pri skrolu

## 4. Struktura i copy (final, engleski)

### HERO (dark)
- H1: "A production-grade MVP in 21 days."
- Subline: "Your prototype is your spec. Fixed price: $15,000. Fixed scope.
  You own the repo from day one."
- Trust strip (mono): `fixed scope · repo yours from day 1 · 50/50 payment`
- CTA (lime): "Book a 30-min intro call"
- Desno: **3D floating terminal/browser** (Three.js): staklasti prozor, mono kod koji
  se ispisuje, lime glow, spora rotacija + mouse parallax (desktop only)

### VIDEO (dark)
- "I built this production SaaS in 5 days. Watch how." + Loom embed placeholder
- Link: "or click around the live demo yourself"
- Frame: browser-frame sa lime glow

### PROBLEM (light)
- 3 linije koje ogledaju kupca: validated idea / AI-built prototype; auth, payments
  i security su gde AI alati tiho padaju; agencije traže $40–60k i četvrtinu runway-a
- Svaka linija se otkriva na scroll

### PACKAGE (light, bento grid)
- Naslov: "The MVP Package — $15,000, 21 days"
- Kartice: 3 core features · real auth · Stripe payments · **tests + CI**
  (mini terminal: `typecheck ✓ → lint ✓ → tests ✓` pale se sekvencijalno u lime
  kad kartica uđe u viewport) · deploy + monitoring · 30 days of support
- "What's NOT included" lista (vidljiva, gradi poverenje)
- Add-ons u mono: S $1,000–1,500 / M $2,000–3,000 / L $3,500–5,000 —
  "delivered post-launch as Phase 2"

### PROCESS (light)
- Horizontalna mono timeline: Sign → Kickoff day 1 (repo access) →
  weekly Friday demo → Launch day 21 → 30-day support
- SVG linija se **crta na scroll** (stroke-dashoffset), markeri se pale redom

### COMPARISON (light)
- 3 kolone: Me ($15k fixed, 21 days, senior directly) / Typical agency ($40–60k,
  3+ months, junior team + PM layer) / DIY AI tools (cheap, but auth/security/scale gaps)
- "Me" kolona uokvirena lime bracket okvirom; činjenično, bez omalovažavanja

### ABOUT (light)
- Fotografija u corner brackets (placeholder)
- 3 linije: senior engineer, ex-Sportradar (real-time systems for millions of users),
  based in Belgrade, registered business
- LinkedIn + GitHub linkovi

### FAQ (light, accordion)
- Smooth height animacija, mono `[+]`/`[−]` indikatori
- Pitanja: scope bigger than 3 features? · what do you need from me? ·
  what happens after launch? · why Belgrade and why is that good for me?
  (odgovor: same engineering you'd pay $200/hr for in the US — that's exactly why
  fixed-price works) · how do payments work? (50% to start, 50% on delivery,
  contract + invoice)

### FINAL CTA (dark)
- Marquee strip iznad ("Ship in 21 days ·")
- H2: "Ready to turn your prototype into a product?"
- Lime dugme + Calendly embed placeholder
- Ispod, manje: "Not ready for a call? Email me your prototype link —
  I'll send back a free 3-point assessment."

## 5. Motion sistem

- **Lenis** smooth scroll na celoj stranici
- **GSAP + ScrollTrigger:** section reveals (y + opacity, stagger), timeline draw,
  CI terminal sekvenca, marquee loop
- Mouse-tilt na 3D heroju i browser-frame-ovima (desktop only)
- **`prefers-reduced-motion: reduce`** — sve animacije isključene, sadržaj odmah vidljiv
- **Mobile (<1024px):** bez custom cursora, bez tilt-a; 3D hero zamenjen statičnim
  renderom (PNG/WebP export iste scene)

## 6. Arhitektura

```
mvp-landing/
├── index.html          # sav sadržaj, semantički HTML — radi i bez JS
├── src/
│   ├── main.js         # init: Lenis, GSAP, cursor, lazy 3D
│   ├── styles/
│   │   ├── tokens.css  # custom properties (dark/light preko data-theme na sekciji)
│   │   ├── base.css
│   │   └── sections/*.css
│   ├── modules/
│   │   ├── cursor.js
│   │   ├── marquee.js
│   │   ├── reveal.js
│   │   ├── timeline.js
│   │   ├── ci-card.js
│   │   ├── faq.js
│   │   └── hero3d.js   # Three.js, dynamic import posle load eventa
│   └── assets/
└── vite.config.js
```

## 7. Performanse i pristupačnost

- LCP target < 1.5s: hero tekst + CTA su čist HTML/CSS; Three.js dynamic import
  posle `load` eventa; fontovi preload + `font-display: swap`
- Ukupan JS budžet: < 250KB gzip (GSAP ~70KB + Lenis ~10KB + Three.js ~150KB lazy)
- Semantički HTML: sekcije su `<section>` sa naslovima, FAQ je `<details>`-based
  ili ARIA accordion, kontrast AA na oba režima (lime na crnom: AAA; tamniji lime
  #9BD400 na svetlom proveren za AA na large text / grafičke elemente)
- Custom cursor ne uklanja native cursor funkcionalnost (samo vizuelni sloj)

## 8. Otvorena pitanja (placeholderi do dobijanja materijala)

- Naziv brenda / ime koje ide u bottom strip i logo
- Calendly/Cal.com link · Loom video link · live demo link
- Fotografija za About · LinkedIn/GitHub URL-ovi
- Sadržaj koda koji se ispisuje u 3D hero terminalu (do tada generički mono-kod vizual)
