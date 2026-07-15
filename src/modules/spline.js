// Spline embeds — lazy posle `load` eventa da ne blokiraju LCP.
// Pozadina: Markova scena (grain + glow koji reaguju na scroll/mis).
// Hero: Retrofuturism remix — URL stiže od korisnika (Remix → Export → Code).

import { prefersReducedMotion, isDesktop } from './motion.js';

const BG_SCENE = 'https://prod.spline.design/kSAf3vOQ6vxw0iYz/scene.splinecode';
// Retrofuturism remix (CC0) — korisnikov javni export, self-hosted lokalno
const HERO_SCENE = '/retro-hero.splinecode';

function mountViewer(container, url) {
  const viewer = document.createElement('spline-viewer');
  viewer.setAttribute('url', url);
  viewer.setAttribute('loading-anim-type', 'none');
  container.appendChild(viewer);
  return viewer;
}

// 'load-complete' event ume da izostane, a fiksni timeout zna da bude
// prerano (scena još nije učitala objekte) — zato polling do spremnosti.
// Kratak interval: hero intro treba da krene što pre po učitavanju.
function whenSceneReady(viewer, fn) {
  let tries = 0;
  let done = false;
  const attempt = () => {
    if (done) return;
    const app = viewer._spline;
    if (app && app.getAllObjects && app.getAllObjects().length > 0) {
      done = true;
      fn(app);
      return;
    }
    if (tries++ < 250) setTimeout(attempt, 120);
  };
  viewer.addEventListener('load-complete', attempt, { once: true });
  attempt();
}

// u bg sceni krijemo staklaste latice dijamanta (Top/Bottom grupe), a jezgro
// (Sphere) ostavljamo ŽIVO jer njegovo svetlo hrani grain — samo ga krijemo
// dok je korisnik u hero sekciji, pa ga palimo dalje niz stranicu.
// grain je post-processing pa ostaje uvek. _spline je interni API viewera —
// verzija je zakucana u package.json, pa je pristup stabilan.
function configureScene(viewer) {
  whenSceneReady(viewer, (app) => {
    const objects = app.getAllObjects();
    // latice dijamanta + osvetljeni backdrop (spotlight "pod") — trajno ugašeni
    objects
      .filter(
        (o) =>
          o.name === 'Top' || o.name === 'Bottom' || o.name === 'Rectangle',
      )
      .forEach((o) => {
        o.visible = false;
      });

    const sphere = objects.find((o) => o.name === 'Sphere');
    const frame = document.querySelector('.video-frame');
    if (!sphere || !frame) return;

    // prag izmeren sa korisnikom (14.07.2026): orb se pali kad vrh Loom
    // frejma pređe iznad 25% visine viewporta (frame tada prekriva orb pa
    // se vidi samo grain bleed), ostaje nadole.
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

      requestAnimationFrame(tick);
    };
    setOrbScale(0);
    requestAnimationFrame(tick);
  });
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
      if (hero && HERO_SCENE) {
        const hv = mountViewer(hero, HERO_SCENE);
        // scena ne sme da prekrije hero copy neprozirnom pozadinom
        hv.setAttribute('background', 'rgba(0,0,0,0)');
        whenSceneReady(hv, (app) => {
          // scena nosi svoj naslov/tekst — mi imamo svoj copy u HTML-u;
          // Cube je sivi backdrop panel iza pruga — ne treba nam
          app
            .getAllObjects()
            .filter((o) =>
              ['Tittle', 'Body', 'CTA container', 'Cube'].includes(o.name),
            )
            .forEach((o) => {
              o.visible = false;
            });
          // originalni ugao kamere se NE dira (pomeranje otkriva bočne
          // krajeve staklenih traka); jedino zoom-out da cela formacija
          // stane u kadar — vrednost kalibrisana vizuelno sa korisnikom
          app.setZoom(0.42);
          // bez globalnog mouse trackinga — kadar identičan za sve posete
          if (app.setGlobalEvents) app.setGlobalEvents(false);
          const logo = hv.shadowRoot && hv.shadowRoot.querySelector('#logo');
          if (logo) logo.remove();

          // INTRO (izmereno na sceni): jedino što se u njoj animira je
          // Sphere — svetlo iza staklene ploče čijom refrakcijom nastaju
          // pruge. Poziciju prepisuje animacija svaki frejm, ali scale NIJE
          // animiran — svetlo krene od 0 i izraste do pune veličine, pa
          // pruge organski "izrastu" kroz staklo (isti mehanizam kao na
          // originalu, gde svetlo doleti u opseg petlje).
          const sphere = app.getAllObjects().find((o) => o.name === 'Sphere');
          const base = sphere
            ? { x: sphere.scale.x, y: sphere.scale.y, z: sphere.scale.z }
            : null;
          const INTRO_MS = 1600;
          const setLight = (k) => {
            const s = Math.max(k, 0.0001);
            sphere.scale.x = base.x * s;
            sphere.scale.y = base.y * s;
            sphere.scale.z = base.z * s;
          };
          const reveal = () => {
            hero.classList.add('is-live');
            if (!sphere) return;
            const t0 = performance.now();
            const grow = (now) => {
              const t = Math.min((now - t0) / INTRO_MS, 1);
              setLight(1 - Math.pow(1 - t, 3)); // ease-out cubic
              if (t < 1) requestAnimationFrame(grow);
            };
            requestAnimationFrame(grow);
          };
          if (sphere) setLight(0);

          if (window.location.hash === '#debug-intro') {
            // ručni okidač iz konzole radi vizuelne verifikacije intro-a
            window.__heroReveal = reveal;
            return;
          }
          requestAnimationFrame(reveal);
        });
      }
    },
    { once: true },
  );
}
