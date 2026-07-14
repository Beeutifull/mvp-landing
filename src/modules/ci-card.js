import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initCiCard() {
  const lines = document.querySelectorAll('.ci-line');
  if (!lines.length) return;

  if (prefersReducedMotion) {
    lines.forEach((l) => l.classList.add('is-done'));
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: { trigger: '.card-ci', start: 'top 80%' },
  });

  lines.forEach((line, i) => {
    tl.add(() => line.classList.add('is-done'), 0.4 + i * 0.5);
  });
}
