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
    //
    // Orb: od trigger momenta kreće VREMENSKI fade-in (1.2s ease-out) —
    // dešava se iza frejma pa se vidi samo kako bleed mekano izrasta.
    // Nagore preko praga: trenutno gašenje (orb je tada iza frejma, pa se
    // ne vidi) — nema zaostale kugle u praznom prostoru.
    const orbBase = { x: sphere.scale.x, y: sphere.scale.y, z: sphere.scale.z };
    const FADE_MS = 1200;
    let orbOn = false;
    let fadeStart = 0;

    const setOrbScale = (k) => {
      const s = Math.max(k, 0.0001);
      sphere.scale.x = orbBase.x * s;
      sphere.scale.y = orbBase.y * s;
      sphere.scale.z = orbBase.z * s;
      sphere.visible = k > 0.01;
    };

    // backdrop zadržava blagi lerp (njegov glow u hero-u lepo bledi)
    let backdropCurrent = 1;
    const backdropBase = backdrop
      ? { x: backdrop.scale.x, y: backdrop.scale.y, z: backdrop.scale.z }
      : null;

    const tick = (now) => {
      const shouldShow =
        frame.getBoundingClientRect().top < window.innerHeight * 0.25;

      if (shouldShow && !orbOn) {
        orbOn = true;
        fadeStart = now;
      } else if (!shouldShow && orbOn) {
        orbOn = false;
        setOrbScale(0);
      }

      if (orbOn) {
        const t = Math.min((now - fadeStart) / FADE_MS, 1);
        setOrbScale(1 - Math.pow(1 - t, 3)); // ease-out cubic
      }

      if (backdrop) {
        const target = window.scrollY < hero.offsetHeight * 0.5 ? 1 : 0;
        backdropCurrent += (target - backdropCurrent) * 0.08;
        const k = Math.max(backdropCurrent, 0.0001);
        backdrop.scale.x = backdropBase.x * k;
        backdrop.scale.y = backdropBase.y * k;
        backdrop.scale.z = backdropBase.z * k;
        backdrop.visible = backdropCurrent > 0.01;
      }

      requestAnimationFrame(tick);
    };
    setOrbScale(0);
    requestAnimationFrame(tick);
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
