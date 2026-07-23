# Video sekcija — "prozor se otvara" ulaz

**Datum:** 2026-07-16 · **Status:** odobreno · **NE COMMIT-OVATI** (lokalni radni fajl)

## Cilj

Ulazna koreografija za `#video` (PROOF) umesto generičkog y+fade reveal-a.
Triggered (odigra se sama kad sekcija uđe, `top 65%`), ne scrub — bez novog
pina odmah posle hero pina.

## Koreografija (~2s, faze se preklapaju)

1. Label "Proof": fade + mali y.
2. Naslov: SplitText na linije (mask: 'lines'), masked slide-up
   `yPercent: 130 → 0`, `power4.out`, stagger — isti potpis kao hero intro.
   Posle završetka `split.revert()` da resize ne zatekne isečen HTML.
3. Chrome traka: uklizi odozgo unutar frejma (frame ima overflow: hidden),
   tačkice iskoče `scale 0 → 1` sa `back.out`, stagger 1-2-3.
4. Telo prozora: wipe nadole `clip-path: inset(0 0 100% 0) → inset(0)`.
5. Demo link: fade.

## Implementacija

- Blok u `reveal.js` (obrazac fajla: section-specific blokovi), posle hero
  bloka. SplitText import + registerPlugin.
- `index.html`: skinuti `data-reveal` sa elemenata `#video` sekcije da ih
  generička petlja ne dira.
- Početna stanja kroz `gsap.set` u istom bloku (ne CSS) — no-JS i
  reduced-motion (rani return u initReveals) vide normalnu sekciju.

## Verifikacija (Chrome DevTools MCP)

1. Skrol do sekcije — screenshotovi usred koreografije i na kraju.
2. Provera da su svi elementi na kraju u finalnom stanju (opacity 1, bez
   transforma, clip-path skinut/pun).
3. Reduced-motion / no-JS logika: initReveals rani return pokriva.
4. Konzola bez novih grešaka.
