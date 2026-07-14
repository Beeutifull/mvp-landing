import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initReveals() {
  if (prefersReducedMotion) return;

  // hero: čist fade-in kao na referenci (izmereno na flammini.design:
  // bez pomeranja, opacity 0→1 za ~0.45s, ~0.4s delay), sa blagim
  // staggerom naslov → subline → trust → CTA
  const heroEls = document.querySelectorAll('#hero [data-reveal]');
  if (heroEls.length) {
    gsap.from(heroEls, {
      opacity: 0,
      duration: 0.45,
      ease: 'power1.out',
      delay: 0.4,
      stagger: 0.15,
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
