import gsap from 'gsap';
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

  // problem: masked horizontalni slide (isti princip kao hero, samo po
  // x osi) — bele linije uklizavaju sleva, zelena (srednja) zdesna.
  // JEDAN timeline sa JEDNIM triggerom: sve tri linije kreću u ISTOM
  // trenutku, mekim startom (S-kriva, bez eksplozivnog početka). Posle
  // ulaska svaka nastavlja blagi drift u svom smeru (~3.5px/s).
  // Drift ide na spoljni element (maska putuje sa tekstom), ne seče se.
  const problemLines = document.querySelectorAll('#problem .problem-line');
  if (problemLines.length) {
    const ENTRY_S = 2.2;
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '#problem', start: 'top 65%' },
    });
    problemLines.forEach((line, i) => {
      const slide = line.querySelector('.problem-slide');
      if (!slide) return;
      const dir = i % 2 === 1 ? 1 : -1;
      tl.from(
        slide,
        { xPercent: dir * 105, duration: ENTRY_S, ease: 'power2.inOut' },
        0,
      );
      tl.to(line, { x: -dir * 70, duration: 20, ease: 'none' }, ENTRY_S);
    });
  }

  // ostale sekcije: reveal na scroll (y + fade)
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    if (el.closest('#hero')) return;
    gsap.from(el, {
      y: 48,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
}
