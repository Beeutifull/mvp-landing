import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initFaq() {
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    const icon = item.querySelector('.faq-icon');

    q.addEventListener('click', () => {
      const open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', String(!open));
      icon.textContent = open ? '[+]' : '[−]';

      if (prefersReducedMotion) {
        a.style.height = open ? '0' : 'auto';
        return;
      }

      gsap.to(a, {
        height: open ? 0 : 'auto',
        duration: 0.45,
        ease: 'power2.inOut',
      });
    });
  });
}
