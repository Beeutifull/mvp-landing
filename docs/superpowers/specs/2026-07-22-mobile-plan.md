# Mobilna adaptacija — plan

**Datum:** 2026-07-22 · **Status:** čeka odobrenje · **NE COMMIT-OVATI**

## Nalazi audita (emulacija 390×844, iPhone klasa)

1. **Nema animacija na 7 sekcija** — pin migracija je skinula data-reveal
   atribute, pin sistem je desktop-only. Radi samo: hero text intro +
   process SVG lenjir fallback (i on je triggered — dobar uzor).
2. **Hero h1 lomi "production-grade" usred reči** — ručni reveal-line
   spanovi se interno prelamaju na 390px (3 reda, siroče "grade").
3. **Package card-scene = prazni slotovi** (Spline ugašen): 3 × ~200px
   mrtvog prostora sa samo radial gradientom.
4. **Bottom-strip (fixed) gazi sadržaj** na gušćim mestima (uočeno preko
   process kolona) — na desktopu sekcije imaju veće paddinge pa se ne
   sudara.
5. **Compare tabela** se seče na desnoj ivici (overflow-x scroll radi,
   ali nema vizuelnog nagoveštaja da se skroluje).
6. **Hero interni overflow-x** (bezopasan, verovatno prazna .hero-visual
   kolona — proveriti usput).
7. Zdravo: nema overflow-a dokumenta, layouti se slažu u kolonu, Lenis
   ne otima touch, no-spline + reduced-motion guardovi rade, rem sistem
   drži mobilni na fiksnih 10px sa starim fluid tokenima.

## Odluke (predlozi — potvrditi)

- Animacije: **triggered, jednom po load-u** (once) — bez pina i scruba
  na telefonu (touch momentum + address bar; industrijski standard).
- Hero vizuel: **CSS glow fallback ostaje** (već postoji); poster slika
  pruga kao opcioni upgrade kad user exportuje asset iz Spline-a.

## Faza M1 — higijena layouta

- `#hero { min-height: 100vh; min-height: 100svh; }` (vh fallback pa
  svh) — CTA uvek iznad folda na iOS-u.
- Hero h1 mobilni prelom: na <1024 dozvoliti prirodan prelom bez
  ručnih linija (reveal-line spanovi → inline na mobilnom, ili manji
  font step za h1 da "A production-grade" stane u red).
- Package card-scene na mobilnom: `display: none` (ili 80px dekorativna
  traka sa gradientom) — vraća ~600px visine.
- Bottom-strip: sakriti na <1024 (side-nav je već sakriven; strip je
  desktop chrome) ILI translirati u statičan footer red na dnu.
- Compare tabela: fade nagoveštaj na desnoj ivici (gradient maska) +
  eventualno "swipe" mikro-hint.
- Hero overflow-x: naći i ukloniti uzrok.

## Faza M2 — mobile-reveal.js (potpis-light koreografije)

Novi modul, `matchMedia (max-width: 1023px) and (prefers-reduced-motion:
no-preference)`, ScrollTrigger triggered (start 'top 80%', once: true),
trajanja ~60% desktop verzija. Redosled unutar sekcije uvek: label
uvertira → naslov masked lines (SplitText/postojeće maske) → sadržaj.

Karakter minijature po sekciji (postojeći rečnik, reuse pins/lib):
- video: frame border fade + chrome slide + tačkice pop + body wipe
- problem: linije uklizavaju sa svojih strana (kraći put, ~40vw)
- package: kartica-po-kartica clip wipe kad uđe u kadar + bulleti
- process: SVG fallback OSTAJE (već dobar) — samo label uvertira dodati
- compare: jednačine kucaju članove + brojači (callback par postoji)
- about: viewfinder uglovi (manji offseti — foto je uža) + kaskada
- faq: redovi se liniraju + [+] pop; akordeon interakcija netaknuta
- final-cta: naslov masked + CTA pop + calendly wipe
- reveal.js generička petlja ostaje za ostatke sa data-reveal

Napomena: enter builderi iz pins/ su vezani za pin lifecycle (cleanup,
scrub semantika) — mobile-reveal gradi SVOJE lakše timeline-ove, ali
koristi labelReveal/splitLines/rem iz pins/lib.js.

## Faza M3 — verifikacija

- Emulacija 390×844 + 430×932 + tablet 768 (ni desktop ni telefon —
  proveriti koji režim dobija; <1024 = mobilni tretman).
- Provera: svaka sekcija animira jednom, bez layout shift-a, bez
  overflow-a; reduced-motion = sve statično; desktop NETAKNUT
  (regresiona provera na referenci 1512).
- Preporuka: pravi telefon preko `npm run dev -- --host` (iOS Safari
  se ne da emulirati verno).

## Van obima (za kasnije)

Poster slika za hero na mobilnom (čeka asset), meta/OG sloj, deploy.
