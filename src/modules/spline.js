// Spline embeds — lazy posle `load` eventa da ne blokiraju LCP.
// Pozadina: Markova scena (grain + glow koji reaguju na scroll/mis).
// Hero: Retrofuturism remix — URL stiže od korisnika (Remix → Export → Code).

import { prefersReducedMotion, isDesktop } from './motion.js';

const BG_SCENE = 'https://prod.spline.design/kSAf3vOQ6vxw0iYz/scene.splinecode';
// Retrofuturism remix (CC0) — korisnikov javni export, self-hosted lokalno
const HERO_SCENE = '/retro-hero.splinecode';

// scene u bento karticama (korisnikovi remix exporti, self-hosted);
// filter farba original (čelik/plava) u naš lime, hide skida tekstove
const CARD_SCENES = [
  {
    sel: '[data-scene="ring"]',
    url: '/card-ring.splinecode',
    hide: ['Text', 'Text 2', 'Text 3'],
    filter: 'sepia(1) saturate(2.6) hue-rotate(55deg) brightness(1.05)',
    zoom: 0.65,
  },
  {
    // "zvezda" od glossy cilindara (Group 2 iz scene; Cube/Sphere okolina
    // se gasi) — crno telo, sivi odsjaji koje sepia+hue farba u lime
    sel: '[data-scene="gears"]',
    url: '/card-gears.splinecode',
    hide: ['Cube', 'Sphere'],
    filter: 'sepia(1) saturate(3.2) hue-rotate(55deg) brightness(1.35)',
    // scale 1.18 pokriva slot uprkos pomaku od -8% (bez njega desna
    // ivica canvasa ulazi u kadar); zoom spušten da veličina ostane ista
    zoom: 0.42,
    transform: 'translateX(-8%) scale(1.18)',
  },
  {
    sel: '[data-scene="orb"]',
    url: '/card-orb.splinecode',
    hide: [],
    filter: 'hue-rotate(-125deg) saturate(1.3)',
    zoom: 0.4,
    // kamera scene je objekat sa animacijom (pomeranje se vraća), pa se
    // kadar sređuje CSS transformom canvasa: horizontalni flip (blob je
    // apstraktan, ogledalo se ne vidi) prebacuje orb desno -> levo, uz
    // pomak koji ga drži na levoj trećini a canvas preko celog slota
    transform: 'translateX(22%) scale(-1.45, 1.45)',
  },
];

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
    // scena ima ugrađenu scroll choreografiju (zumira orb dok se
    // skroluje) — tempirana je za flammini sadržaj, kod nas orb naraste
    // preko cele stranice. Gasimo globalne evente: grain zadržava svoje
    // unutrašnje kretanje, ali pozadina više ne reaguje na scroll/miš.
    if (app.setGlobalEvents) app.setGlobalEvents(false);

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
    const heroSection = document.getElementById('hero');
    if (!sphere || !heroSection) return;

    // scroll choreografija scene vozi KAMERU (izmereno: sa vrha
    // (0,934,1178, zoom 0.54) doleti do (-5,1350,-1, zoom 7.06) na ~2vh
    // i tu ostaje) — tranzitna zona pokazuje orb kao golu krofnu, a
    // setGlobalEvents je NE gasi. Kamera se zato svaki frejm drži u
    // krajnjem stanju: ambijentalni edge-glow na svim pozicijama.
    const cam = app._camera;
    // y podignut sa izmerenih 1350: ortho kamera se time samo translira,
    // pa silueta blob-a (koja se talasa) tone ispod donje ivice kadra i
    // ne može da upadne kao "brdo" ni u najvišoj fazi morfovanja
    const CAM_END = { x: -5, y: 1500, z: -1, zoom: 7.0603 };
    const pinCamera = () => {
      if (!cam) return;
      cam.position.x = CAM_END.x;
      cam.position.y = CAM_END.y;
      cam.position.z = CAM_END.z;
      if (cam.zoom !== CAM_END.zoom) {
        cam.zoom = CAM_END.zoom;
        if (cam.updateProjectionMatrix) cam.updateProjectionMatrix();
      }
    };

    // orb je od starta u punoj veličini i NIKAD se ne skalira — svaka
    // animacija skale prolazi kroz srednje veličine gde silueta upada u
    // kadar kao "brdo". Sa pinovanom kamerom puna veličina = mekan
    // edge-glow, pa je pozadina identična u hero-u i svim sekcijama.
    sphere.visible = true;

    const tick = () => {
      pinCamera();
      requestAnimationFrame(tick);
    };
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
        // hero NE koristi <spline-viewer> nego runtime direktno: kod
        // viewera se timeline pokreće tokom učitavanja i intro odigra
        // pre nego što je _spline uopšte dostupan. Sa runtime-om MI
        // posedujemo load promise — stop() u istom tick-u po load-u
        // zamrzava scenu pre prvog renderovanog frejma (faza ~0), pa
        // play() na reveal pušta PRAVI intro scene pred posetiocem.
        // rAF se suspenduje tokom load-a: runtime pokreće render petlju
        // (i time animacioni sat) još u toku učitavanja — bez ovoga intro
        // odigra pre nego što load() resolve-uje. Sat je frame-delta
        // (ne wall-clock), pa bez otkucanih frejmova faza ostaje na t=0.
        // Tuđi callbackovi (GSAP, bg scena) se baferuju i puštaju posle,
        // inače bi im se petlje ugasile (rAF se ponovo naoružava svaki frejm).
        const nativeRaf = window.requestAnimationFrame.bind(window);
        const parked = [];
        window.requestAnimationFrame = (cb) => parked.push(cb) && 0;
        const { Application } = await import('@splinetool/runtime');
        const canvas = document.createElement('canvas');
        hero.appendChild(canvas);
        const app = new Application(canvas);
        await app.load(HERO_SCENE);
        window.requestAnimationFrame = nativeRaf;
        app.stop(); // pre flusha — parkiran runtime tick ne sme da pokrene sat
        parked.forEach((cb) => nativeRaf(cb));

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
        app.setBackgroundColor('rgba(0,0,0,0)');

        // reveal: canvas se otkriva i tek TADA timeline kreće od početka —
        // svetlo klizi iz ugla (pravi intro scene). Rampa scale-a svetla
        // (~30% → 100%, scale NIJE animiran u sceni pa je bezbedan) čini
        // ulazak vidljivim: pruge se pojačavaju dok ulaze u kadar.
        const sphere = app
          .getAllObjects()
          .find((o) => o.name === 'Sphere');
        const base = sphere
          ? { x: sphere.scale.x, y: sphere.scale.y, z: sphere.scale.z }
          : null;
        const REVEAL_DELAY_MS = 500;
        const RAMP_MS = 3000;
        const reveal = () => {
          hero.classList.add('is-live');
          app.play();
          if (!sphere) return;
          const t0 = performance.now();
          const ramp = (now) => {
            const t = Math.min((now - t0) / RAMP_MS, 1);
            const k = 0.3 + 0.7 * (1 - Math.pow(1 - t, 3)); // ease-out cubic
            sphere.scale.x = base.x * k;
            sphere.scale.y = base.y * k;
            sphere.scale.z = base.z * k;
            if (t < 1) requestAnimationFrame(ramp);
          };
          requestAnimationFrame(ramp);
        };

        if (window.location.hash === '#debug-intro') {
          // ručni okidač + app instanca iz konzole radi verifikacije intro-a
          window.__heroReveal = reveal;
          window.__heroApp = app;
        } else {
          setTimeout(reveal, REVEAL_DELAY_MS);
        }
      }

      // bento kartice: scena se učitava tek kad kartica priđe viewportu
      // (lazy), pauzira se čim izađe — tri WebGL scene ne smeju da troše
      // GPU dok ih niko ne gleda
      const { Application: CardApp } = await import('@splinetool/runtime');
      for (const cfg of CARD_SCENES) {
        const slot = document.querySelector(cfg.sel);
        if (!slot) continue;
        const io = new IntersectionObserver(
          async ([entry]) => {
            if (!entry.isIntersecting) {
              if (slot._app) slot._app.stop();
              return;
            }
            if (slot._app) {
              slot._app.play();
              return;
            }
            slot._app = true; // guard protiv duplog mount-a dok load traje
            const canvas = document.createElement('canvas');
            canvas.style.filter = cfg.filter;
            if (cfg.transform) canvas.style.transform = cfg.transform;
            slot.appendChild(canvas);
            const app = new CardApp(canvas);
            await app.load(cfg.url);
            // gasi SVE objekte datog imena (scene znaju da imaju više
            // objekata istog imena, npr. 2x Cube + 5x Sphere)
            app
              .getAllObjects()
              .filter((o) => cfg.hide.includes(o.name))
              .forEach((o) => {
                o.visible = false;
              });
            if (cfg.zoom) app.setZoom(cfg.zoom);
            if (app.setGlobalEvents) app.setGlobalEvents(false);
            app.setBackgroundColor('rgba(0,0,0,0)');
            try {
              // "Built with Spline" overlay pass — interni API, kao i
              // #logo removal kod viewera
              app._renderer.pipeline.setWatermark(null);
            } catch {
              /* interni API se promenio — bedž ostaje, ništa ne puca */
            }
            slot._app = app;
          },
          { rootMargin: '200px' },
        );
        io.observe(slot);
      }
    },
    { once: true },
  );
}
