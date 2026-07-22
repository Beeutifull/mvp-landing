import gsap from 'gsap';
import { rem } from './pins/lib.js';
import { prefersReducedMotion } from './motion.js';

export function initReveals() {
  if (prefersReducedMotion) return;

  // hero: masked slide-up — linije klize odozdo u svoje "prozore"
  // (overflow hidden maske), BEZ fade-a; stagger naslov → subline →
  // trust → CTA. Posle animacije maske se otvaraju (overflow visible)
  // da ne seku hover glow CTA dugmeta.
  const heroLines = document.querySelectorAll('#hero .reveal-line');
  if (heroLines.length) {
    // CSS hover tranzicija na .btn-cta (transform) se tuče sa GSAP
    // upisima i ostavi dugme zaglavljeno u sred slajda — gasi se dok
    // intro traje, vraća po završetku
    const cta = document.querySelector('#hero .btn-cta');
    if (cta) cta.style.transition = 'none';
    gsap.from(heroLines, {
      yPercent: 130,
      duration: 1.35,
      ease: 'power4.out',
      delay: 0.35,
      stagger: 0.15,
      onComplete: () => {
        // clip-path se skida (ne menja layout, za razliku od overflow-a)
        // da maska ne seče hover glow CTA dugmeta
        document.querySelectorAll('#hero .reveal-mask').forEach((m) => {
          m.style.clipPath = 'none';
        });
        if (cta) cta.style.transition = '';
      },
    });
  }

  // ostale sekcije: reveal na scroll (y + fade). clearProps po završetku:
  // zaostali inline transform (makar i identitet) pravi stacking context
  // koji izoluje mix-blend-mode potomaka (npr. Spline traka u #process)
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    if (el.closest('#hero')) return;
    gsap.from(el, {
      y: rem(48),
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
}
