import gsap from 'gsap';
import { prefersReducedMotion, isDesktop } from './motion.js';

export function initTilt() {
  if (prefersReducedMotion || !isDesktop) return;

  document.querySelectorAll('.video-frame').forEach((frame) => {
    const rx = gsap.quickTo(frame, 'rotationX', {
      duration: 0.6,
      ease: 'power3',
    });
    const ry = gsap.quickTo(frame, 'rotationY', {
      duration: 0.6,
      ease: 'power3',
    });
    gsap.set(frame, { transformPerspective: 900 });

    frame.addEventListener('pointermove', (e) => {
      const rect = frame.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      ry(px * 6);
      rx(py * -6);
    });

    frame.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
    });
  });
}
