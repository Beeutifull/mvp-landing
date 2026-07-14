import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initReveals() {
  if (prefersReducedMotion) return;

  document.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 48,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
}
