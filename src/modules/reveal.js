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
  // Posle ulaska linija NASTAVLJA da klizi u istom smeru, jedva
  // primetno (~2.5px/s) — kinetika ne staje, samo se smiri. Drift ide
  // na spoljni element (maska putuje sa tekstom), pa ništa ne seče.
  document.querySelectorAll('#problem .problem-line').forEach((line, i) => {
    const slide = line.querySelector('.problem-slide');
    if (!slide) return;
    const dir = i % 2 === 1 ? 1 : -1;
    gsap.from(slide, {
      xPercent: dir * 105,
      duration: 1.2,
      ease: 'power4.out',
      scrollTrigger: { trigger: line, start: 'top 80%' },
    });
    gsap.to(line, {
      x: -dir * 70,
      duration: 28,
      ease: 'none',
      scrollTrigger: { trigger: line, start: 'top 80%' },
    });
  });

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
