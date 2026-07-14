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

// u bg sceni krijemo staklaste latice dijamanta (Top/Bottom grupe), a jezgro
// (Sphere) ostavljamo ŽIVO jer njegovo svetlo hrani grain — samo ga krijemo
// dok je korisnik u hero sekciji, pa ga palimo dalje niz stranicu.
// grain je post-processing pa ostaje uvek. _spline je interni API viewera —
// verzija je zakucana u package.json, pa je pristup stabilan.
function configureScene(viewer) {
  let done = false;
  const setup = () => {
    if (done) return;
    const app = viewer._spline;
    if (!app || !app.getAllObjects) return;
    done = true;

    const objects = app.getAllObjects();
    objects
      .filter((o) => o.name === 'Top' || o.name === 'Bottom')
      .forEach((o) => {
        o.visible = false;
      });

    const sphere = objects.find((o) => o.name === 'Sphere');
    const backdrop = objects.find((o) => o.name === 'Rectangle');
    const frame = document.querySelector('.video-frame');
    const hero = document.getElementById('hero');
    if (!sphere || !frame || !hero) return;

    // pragovi izmereni sa korisnikom (14.07.2026):
    // - orb se pali kad vrh Loom frejma pređe iznad 25% visine viewporta
    //   (frame tada prekriva orb pa se vidi samo grain bleed), ostaje nadole
    // - osvetljeni backdrop (Rectangle, spotlight "pod" iz hero-a) se gasi
    //   čim se izađe iz hero-a — međuprostor pre orba je potpuno taman
    // Umesto naglog pali/gasi, oba objekta se skaliraju ka cilju (lerp) pa
    // svetlo i grain postepeno izranjaju/nestaju.
    const fades = [
      {
        obj: sphere,
        test: () =>
          frame.getBoundingClientRect().top < window.innerHeight * 0.25,
      },
      backdrop && {
        obj: backdrop,
        test: () => window.scrollY < hero.offsetHeight * 0.5,
      },
    ]
      .filter(Boolean)
      .map((f) => ({
        ...f,
        base: { x: f.obj.scale.x, y: f.obj.scale.y, z: f.obj.scale.z },
        current: f.test() ? 1 : 0,
      }));

    const EASE = 0.06;
    const tick = () => {
      for (const f of fades) {
        const target = f.test() ? 1 : 0;
        f.current += (target - f.current) * EASE;
        const k = Math.max(f.current, 0.0001);
        f.obj.scale.x = f.base.x * k;
        f.obj.scale.y = f.base.y * k;
        f.obj.scale.z = f.base.z * k;
        f.obj.visible = f.current > 0.01;
      }
      requestAnimationFrame(tick);
    };
    tick();
  };
  viewer.addEventListener('load-complete', setup, { once: true });
  // fallback ako je event već prošao pre attach-a
  setTimeout(setup, 4000);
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
      if (bg) configureScene(mountViewer(bg, BG_SCENE));

      const hero = document.getElementById('hero-spline');
      if (hero && HERO_SCENE) mountViewer(hero, HERO_SCENE);
    },
    { once: true },
  );
}
