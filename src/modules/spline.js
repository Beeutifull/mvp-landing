// Spline embeds — lazy posle `load` eventa da ne blokiraju LCP.
// Pozadina: Markova scena (grain + glow koji reaguju na scroll/mis).
// Hero: Retrofuturism remix — URL stiže od korisnika (Remix → Export → Code).

import { prefersReducedMotion, isDesktop } from './motion.js';

const BG_SCENE = 'https://prod.spline.design/kSAf3vOQ6vxw0iYz/scene.splinecode';
// [PLACEHOLDER] zameni kada korisnik izveze svoj remix Retrofuturism scene:
const HERO_SCENE = '';

function mountViewer(container, url) {
  const viewer = document.createElement('spline-viewer');
  viewer.setAttribute('url', url);
  viewer.setAttribute('loading-anim-type', 'none');
  container.appendChild(viewer);
  return viewer;
}

export function initSpline() {
  if (prefersReducedMotion || !isDesktop) {
    document.documentElement.classList.add('no-spline');
    return;
  }

  window.addEventListener(
    'load',
    async () => {
      await import('@splinetool/viewer');

      const bg = document.querySelector('.bg-spline');
      if (bg) mountViewer(bg, BG_SCENE);

      const hero = document.getElementById('hero-spline');
      if (hero && HERO_SCENE) mountViewer(hero, HERO_SCENE);
    },
    { once: true },
  );
}
