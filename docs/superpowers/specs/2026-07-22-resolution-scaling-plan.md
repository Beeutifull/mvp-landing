# Proporcionalno skaliranje za sve desktop rezolucije — plan

**Datum:** 2026-07-22 · **Status:** odobren pristup (rem scale-to-fit) · **NE COMMIT-OVATI**

Cilj: na 14" MBP (1512 logičkih px širine), 16" MBP (1728), 1080p, 2K i 4K
sajt izgleda IDENTIČNO kao danas na 14" — sve se množi jednim faktorom.

## Nalaz skena

- ~210 px vrednosti u 14 CSS fajlova (package 54, about 27, hero 21,
  final-cta/base 14, ostali <14).
- Fluid tipografija centralizovana u `tokens.css` (--step-h1/h2/body,
  --space-section/gutter, clamp+vw) + 2 zalutala clamp/vw (base.css
  padding-inline 13vw, chrome.css left clamp).
- JS: ~20 sitnih px ofseta u `pins/*.js` (y: 8–70, x: ±14), reveal.js
  y:48, clipPath `round 12px` stringovi, problem.js rezerve +40px
  (putanje se već mere u runtime-u ✓).
- Spline: fiksni zoomovi (hero 0.42, ring 0.65, gears 0.42, orb 0.4,
  belt 3.8; bg kamera 7.06), canvas CSS transformi u px
  (translate(-150px,...), inset -220px..., timeline-scene 400/-160px).
- Pin distance u % viewporta ✓, snap u progress prostoru ✓ — ne diraju se.

## Faza 0 — infrastruktura skale

`tokens.css`:
```css
html { font-size: 10px; }              /* mobilni: fiksno, ništa se ne menja */
@media (min-width: 1024px) {
  /* 1rem = 10px na referenci 1512×~800 (visinski imenilac se kalibriše
     merenjem najniže visine na kojoj sadržaj staje pri skali 1);
     max() = zamrzavanje ispod ~1280 širine */
  html { font-size: max(8.5px, min(100vw / 151.2, 100vh / 80)); }
}
```
- min(širina, visina): 16:9 ekrani dobijaju šire margine, sadržaj nikad
  ne prelije visinski budžet 100vh sekcija.
- JS helper u `pins/lib.js`: `rem(n)` = n × (html font-size / 10),
  čita se pri build-u timeline-ova.

## Faza 1 — tokens (zaključavanje na izmerene vrednosti @1512)

clamp/vw → rem po IZMERENOJ vrednosti na 1512 (referentni izgled):
--step-h1: 8rem (5.3vw@1512=80.1) · --step-h2: 7.2rem (cap 72) ·
--step-body: 2rem · --step-label: 1.3rem · --space-section: 18rem ·
--space-gutter: 6.05rem. Plus base.css padding-inline 13vw → 19.7rem,
chrome.css clamp → 2.7rem.

## Faza 2 — CSS px → rem (fajl po fajl, uz proveru na referenci)

Sve layout px → rem (÷10), uključujući bordere (1px → 0.1rem — odluka:
hairline skalira). IZUZECI: media query granice (1024px, 1023px) ostaju
px; calc sa vh zadržava vh deo (video frame: 100vh - 44rem).
Posebna mesta: container 132rem, tabela min-width 72rem, foto 32rem,
card-scene 20rem, timeline-scene 40rem/-16rem, spline.css inset/translate,
--label-spread konstante (2.4rem/0.7rem), --photo-spread (15.5rem/19.5rem).
Redosled: tokens → base → chrome/cursor → sekcije (hero, video, problem,
package, process, comparison, about, faq, final-cta, spline).

## Faza 3 — JS konstante kroz rem()

pins/*.js + reveal.js: y/x ofseti → rem(n); clipPath round 12px →
template sa rem(12); problem.js rezerve rem(40). Napomena: vrednosti se
čitaju pri build-u — resize usred sesije daje tačan CSS odmah, a JS
ofsete tačne posle reload-a (prihvaćeno; stretch: invalidateOnRefresh).

## Faza 4 — Spline

- Svi setZoom × skala (hero 0.42s, kartice, belt); resize listener
  ažurira zoom (jeftin poziv).
- bg scena (grain, pinovana kamera 7.06): ambijent preko celog ekrana —
  prvo vizuelna procena, skalirati samo ako kadar vidno odstupa.
- DPR na 4K: postojeći capovi (bg 1, hero 1.5, kartice 1.5, belt 0.75)
  — izmeriti fps na 3840×2160; po potrebi spustiti hero/kartice na
  velikim viewportima.

## Faza 5 — verifikacija (programska, preko resize/emulacije)

Matrica: 1512×982 (referenca — MORA biti piksel-identično pre/posle),
1728×1117, 1920×1080, 2560×1440, 3840×2160.
Provere: screenshot po rezoluciji (hero, package, faq); invarijante —
odnos širine naslova prema viewportu konstantan, sekcija visina ==
viewport, faktor skale == min formula; konzola čista; perf trace na 4K.

## Disciplina

Posle svake faze: provera na referentnoj rezoluciji — na 1512 se NIŠTA
ne sme promeniti. Tek na kraju poređenje preko matrice.
