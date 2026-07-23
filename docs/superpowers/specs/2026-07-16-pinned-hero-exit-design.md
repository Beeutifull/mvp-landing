# Pinned hero exit — dizajn

**Datum:** 2026-07-16 · **Status:** odobreno · **NE COMMIT-OVATI** (lokalni radni fajl)

## Cilj

Premium scroll-triggered prelaz hero → video: hero se pinuje preko celog
viewporta, skrol (scrub) vodi izlaz copy-ja nagore (kontra od ulaza), Spline
scena ostaje kao vizuelno sidro, pa se sekcija otkači i skrol nastavlja
normalno — video ulazi postojećim reveal-om. Probni obim: samo hero; ako se
dopadne, ostale sekcije idu iterativno.

## Odluke (iz brainstorminga)

- **Pin, ne obična izlazna koreografija** — sekcija stoji dok sadržaj izlazi.
- **Scrub** — animacija vezana za progres skrola, potpuno reverzibilna.
- **Unpin pa normalan tok** — bez curtain overlap-a.
- **Spline ostaje** do kraja pina; copy levo izlazi.
- **Opcija 2**: novi modul `pin.js`; `exits.js` ostaje za buduće ne-pinovane
  sekcije, ali hero unos se briše iz `EXITS` (da dva modula ne voze iste
  elemente).

## Arhitektura

- `src/modules/pin.js` → `initPin()`, registrovan u `main.js`.
- Konfiguracioni niz `PINS`: `{ section, targets, end }` — za sada samo
  `#hero` / `.hero-copy > *` / `'+=60%'`.
- Sve unutar `gsap.matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)')`.
- ScrollTrigger: `start: 'top top'`, `end: '+=60%'`, `pin: true`,
  `scrub: true`, `pinSpacing` default.
- Timeline: `targets` → `y: -70, autoAlpha: 0`, stagger po elementu
  (scrub raspoređuje po progresu: naslov prvi, CTA poslednji).

## Zašto nema konflikta sa ulazom

Hero entry (`reveal.js`) animira unutrašnje `#hero .reveal-line` elemente u
maskama; izlaz vozi spoljne blokove `.hero-copy > *` — različiti elementi,
transformacije se ne sudaraju. Lenis animira nativni skrol pa ScrollTrigger
pin radi bez `scrollerProxy`.

## Fallbacks

- Mobilni (<1024px) i reduced-motion: bez pina i izlaza, klasičan skrol
  (matchMedia čisti sve automatski).
- No-JS: normalan tok dokumenta.

## Verifikacija (Chrome DevTools MCP)

1. Skrol napred preko prelaza — screenshotovi na više pozicija (copy izlazi
   sa stagger-om, Spline stoji, pa unpin).
2. Skrol nazad — sadržaj se vraća (reverzibilnost scrub-a).
3. Mobilni viewport — pin odsutan, klasičan skrol.
4. Konzola bez novih grešaka.

## Prvo mesto za tjuniranje

`end: '+=60%'` (dužina pina) i stagger/y vrednosti u timeline-u.
