import gsap from 'gsap';
import { splitLines, rem } from './lib.js';

// final-cta: crescendo bez izlaza — posle sekcije nema ničega, pa pin
// drži pojavu do kraja stranice. Naslov masked lines → CTA dugme pop
// (preko omotača — inline transform na samom dugmetu bi pregazio hover
// lift) → Calendly okvir se otvara wipe-om nadole (motiv video prozora)
// → fusnota.
function buildFinalEnter() {
  const sec = document.querySelector('#final-cta');
  if (!sec) return null;

  const ctaWrap = sec.querySelector('.cta-wrap');
  const slot = sec.querySelector('.calendly-slot');
  const note = sec.querySelector('.cta-fallback');

  const split = splitLines(sec.querySelector('h2'), 'cta-line');

  gsap.set(ctaWrap, { autoAlpha: 0, y: rem(24), scale: 0.94 });
  gsap.set(slot, { clipPath: 'inset(0 0 100% 0 round 12px)' });
  gsap.set(note, { autoAlpha: 0, y: rem(12) });

  const tl = gsap.timeline();
  tl.to(
    split.lines,
    { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.15 },
    0,
  );
  tl.to(
    ctaWrap,
    { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.6)' },
    1.05,
  );
  tl.to(
    slot,
    {
      clipPath: 'inset(0 0 0% 0 round 12px)',
      duration: 0.8,
      ease: 'power2.inOut',
    },
    1.35,
  );
  tl.to(note, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 2.05);

  return { tl, cleanup: () => split.revert() };
}

export const finalPin = {
  section: '#final-cta',
  // INTERAKTIVNA: Calendly embed + CTA moraju biti stabilni — bez
  // pina/scrub-a. Ulaz se odigra jednom kad sekcija uđe u kadar.
  enter: buildFinalEnter,
  interactive: true,
};
