import gsap from 'gsap';
import { labelReveal, splitLines, rem } from './lib.js';

// package: label → naslov masked slide-up → cena segment po segment
// (lime "fixed scope" sleće poslednji kao akcenat) → kartice se
// SEKVENCIJALNO otvaraju clip-path wipe-om sleva nadesno (isti potpis
// kao modal panel ove sekcije), a u svakoj sadržaj kaskadno stiže dok
// se wipe završava: scena (fade + spuštanje scale-a), naslov, pa bulleti
// → link ka modalu na kraju. Modal se ne dira (fixed overlay, isključen
// i iz izlaznih targeta).
function buildPackageEnter() {
  const sec = document.querySelector('#package');
  if (!sec) return null;

  const label = sec.querySelector('.package-label .label');
  const priceParts = gsap.utils.toArray('#package .package-price > span');
  const cards = gsap.utils.toArray('#package .bento .card');
  const linkInner = sec.querySelector('.not-included-link > span');

  const split = splitLines(sec.querySelector('h2'));

  gsap.set(priceParts, { display: 'inline-block', autoAlpha: 0, y: rem(18) });
  gsap.set(linkInner, { display: 'inline-block', autoAlpha: 0, y: rem(10) });

  const tl = gsap.timeline().add(labelReveal(label), 0);

  tl.to(
    split.lines,
    { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.15 },
    0.35,
  );
  tl.to(
    priceParts,
    { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.14 },
    0.8,
  );

  cards.forEach((card, i) => {
    const scene = card.querySelector('.card-scene');
    const h3 = card.querySelector('h3');
    const items = card.querySelectorAll('.card-list li');

    gsap.set(card, { clipPath: 'inset(0 100% 0 0 round 12px)' });
    gsap.set(scene, { autoAlpha: 0, scale: 1.06 });
    gsap.set(h3, { autoAlpha: 0, y: rem(14) });
    gsap.set(items, { autoAlpha: 0, x: rem(-14) });

    // sekvencijalno: sledeća kartica kreće kad je prethodna pri kraju
    // wipe-a; sadržaj ulazi dok se wipe još širi, pa kartica "oživi"
    // u jednom potezu umesto prazna-pa-punjena
    const at = 1.0 + i * 0.62;
    tl.to(
      card,
      { clipPath: 'inset(0 0% 0 0 round 12px)', duration: 0.7, ease: 'power2.inOut' },
      at,
    );
    tl.to(
      scene,
      { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'power2.out' },
      at + 0.35,
    );
    tl.to(
      h3,
      { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' },
      at + 0.45,
    );
    tl.to(
      items,
      { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', stagger: 0.09 },
      at + 0.55,
    );
  });

  tl.to(
    linkInner,
    { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' },
    3.3,
  );

  return { tl, cleanup: () => split.revert() };
}

// izlaz package sekcije — ogledalo ulaza: kartice se zatvaraju istim
// clip-path wipe-om ali unazad (front ide zdesna nalevo) i obrnutim
// redom (3 → 2 → 1, poslednja otvorena prva se zatvara); sadržaj
// kartica odlazi sa wipe-om (clip ga seče). Ostali blokovi izlaze
// standardno nagore. .bento se ne dira — kartice se seku same.
function buildPackageExit() {
  const cards = gsap.utils.toArray('#package .bento .card').reverse();
  const others = gsap.utils.toArray(
    '#package .container > *:not(.bento):not(.modal)',
  );

  const tl = gsap.timeline();
  cards.forEach((card, i) => {
    tl.to(
      card,
      {
        clipPath: 'inset(0 100% 0 0 round 12px)',
        duration: 0.55,
        ease: 'power2.inOut',
      },
      i * 0.38,
    );
  });
  tl.fromTo(
    others,
    { y: 0, autoAlpha: 1 },
    {
      y: rem(-70),
      autoAlpha: 0,
      duration: 0.5,
      ease: 'power2.in',
      stagger: 0.12,
      immediateRender: false,
    },
    0.15,
  );
  return tl;
}

export const packagePin = {
  section: '#package',
  // duži pin: sekvencijalni wipe kartica nosi ~3.8 od ukupne težine
  end: '+=180%',
  enter: buildPackageEnter,
  hold: 0.5,
  exit: buildPackageExit,
};
