import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initTimeline() {
  const path = document.querySelector('.timeline-path');
  const markers = document.querySelectorAll('.timeline-marker');
  if (!path) return;

  if (prefersReducedMotion) {
    markers.forEach((m) => m.classList.add('is-lit'));
    return;
  }

  const length = path.getTotalLength();
  gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: '#process', start: 'top 60%' },
  });

  tl.to(path, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' });

  markers.forEach((marker, i) => {
    tl.add(() => marker.classList.add('is-lit'), 0.2 + i * 0.32);
  });
}
