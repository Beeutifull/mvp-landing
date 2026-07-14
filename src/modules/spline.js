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

// u bg sceni krijemo dijamant (root grupa "Group" sa Top/Bottom polovinama);
// grain je post-processing pa ostaje. _spline je interni API viewera —
// verzija je zakucana u package.json, pa je pristup stabilan.
function hideDiamond(viewer) {
  const hide = () => {
    const app = viewer._spline;
    if (!app || !app.getAllObjects) return;
    const diamond = app.getAllObjects().find((o) => o.name === 'Group');
    if (diamond) diamond.visible = false;
  };
  viewer.addEventListener('load-complete', hide, { once: true });
  // fallback ako je event već prošao pre attach-a
  setTimeout(hide, 4000);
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
      if (bg) hideDiamond(mountViewer(bg, BG_SCENE));

      const hero = document.getElementById('hero-spline');
      if (hero && HERO_SCENE) mountViewer(hero, HERO_SCENE);
    },
    { once: true },
  );
}
