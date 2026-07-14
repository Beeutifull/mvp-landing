import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track || prefersReducedMotion) return;

  // track sadrži 6 identičnih spanova; pomeramo za polovinu širine u loopu
  gsap.to(track, {
    xPercent: -50,
    duration: 18,
    ease: 'none',
    repeat: -1,
  });
}
