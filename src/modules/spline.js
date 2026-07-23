// Spline embeds — lazy posle `load` eventa da ne blokiraju LCP.
// Sve scene idu kroz @splinetool/runtime direktno (bez <spline-viewer>):
// viewer u sebi nosi svoju kopiju runtime-a, pa bi njegov import duplirao
// ~2MB engine-a u bundle-u. Runtime nam uz to daje pravi load() promise
// (nema polling internog _spline kao kod viewera).
// Hero: Retrofuturism remix — URL stiže od korisnika (Remix → Export → Code).
// Pozadinska grain+glow scena je uklonjena: izmereno je da je ona (pun-
// viewport WebGL render svaki frejm) obarala skrol sa ~116 na ~56fps i
// nosila ~20% jank frejmova — jedini stalni GPU trošak stranice. Ambijentalni
// lime glow sada daje statični CSS gradijent (.glow-edges::before, nula
// per-frame cene) na hero i final-cta.

import { prefersReducedMotion, isDesktop } from './motion.js';

const HERO_SCENE = '/retro-hero.splinecode';

// most ka pin.js: hero izlazni scrub vozi ogledalo intro rampe svetla
// (sphere/base se upišu kad scena stigne; cancelRamp gasi intro rampu
// ako izlaz preuzme svetlo dok ona još traje)
export const heroBridge = { sphere: null, base: null, cancelRamp: false };

// UI skala (rem sistem u tokens.css): 1 na referenci 1512, raste sa
// ekranom. Ortografske kamere scena ne znaju za CSS skalu — veći canvas
// znači ŠIRI kadar (objekti relativno sitniji), pa se svaki zoom množi
// skalom da kadar ostane identičan referentnom. Resize reprimeni sve.
let cachedUiScale = 1;
const syncUiScale = () => {
  cachedUiScale =
    parseFloat(getComputedStyle(document.documentElement).fontSize) / 10;
};
const uiScale = () => cachedUiScale;

const scaledZooms = [];
function applyScaledZoom(app, base) {
  app.setZoom(base * uiScale());
  scaledZooms.push({ app, base });
}

let zoomRaf = 0;
window.addEventListener('resize', () => {
  cancelAnimationFrame(zoomRaf);
  zoomRaf = requestAnimationFrame(() => {
    syncUiScale();
    scaledZooms.forEach(({ app, base }) => app.setZoom(base * uiScale()));
    // buffer-cap zavisi od clientWidth (menja se sa veličinom prozora), pa
    // se preračunava posle Spline-ovog internog resize-a; try jer scena
    // može biti u toku dispose-a/reload-a
    bufferCapped.forEach(({ app, maxDpr }) => {
      try {
        applyBufferCap(app, maxDpr);
      } catch {
        /* interni API se promenio ili scena nije spremna — preskoči */
      }
    });
  });
});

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
  {
    // 3D traka u process sekciji (menja SVG lenjir na desktopu) — isti
    // lazy/IO životni ciklus kao kartice. Floor je tamno "tlo" ispod trake,
    // Borders/Shot pomoćni kadar-objekti — sve troje pravi crne ploče u
    // kadru. TopPanel/SidePanel su TELO trake i ne smeju da se diraju.
    sel: '[data-scene="belt"]',
    url: '/process-belt.splinecode',
    hide: ['Floor', 'Borders', 'Shot'],
    // zoom + pomak ulevo: levi rep trake počinje iznad DAY 0 kolone (bez
    // pomaka kamera gura traku udesno pa prva kolona ostane prazna);
    // vertikalni prostor za spuštajući rep daje visina slota u CSS-u
    zoom: 3.8,
    transform: 'translateX(-10%)',
    // mek glow sadržaj bez oštrih ivica — 0.75 je vizuelno identičan
    // (upscale se ne vidi na blur/bloom sadržaju), a bloom post-processing
    // pada superlinearno sa rezolucijom: obe scene zajedno 46 → 72fps
    dpr: 0.75,
    // originalna scena je teal/narandžasta — svetla, kockice i bounce
    // kockice (aljkava imena u sceni: bounce/BOUNCE2/Bouce3...) u lime
    tune(app) {
      app
        .getAllObjects()
        .filter(
          (o) =>
            /^(SidePoint|TopPoint|MainLight|Cube)$/.test(o.name) ||
            /^Spot Light/.test(o.name) ||
            /bounce|bouce/i.test(o.name),
        )
        .forEach((o) => {
          try {
            o.color = '#52d827';
          } catch {
            /* objekat bez color sloja — preskoči */
          }
        });
    },
  },
];

// Apsolutni budžet buffera po ivici. Layout je rem-skaliran (tokens.css):
// na većem ekranu isti kadar samo VEĆI, pa hero/belt canvas u CSS px raste
// sa ekranom (na 4K native ~4080px). DPR cap ispod NE pomaže na 4K jer je
// tamo DPR već 1 — buffer ispadne 12MP i hero padne sa ~82 na ~46fps.
// Meko-fokusni sadržaj (glow, staklo, pruge) ne dobija ništa preko ovog
// budžeta, a fill-rate (i FPS) raste linearno sa brojem piksela. Cap drži
// buffer na ~5MP => konstantan FPS na svim ekranima. 2560 je vizuelno čist
// na blur/bloom sadržaju (izmereno: identično referentnom 2395px bufferu).
const MAX_BUFFER_EDGE = 2560;

// efektivni ratio = najniže od tri ograničenja: fizički DPR uređaja, željeni
// kvalitetni max (maxDpr), i budžet buffera. Na malim ekranima maxDpr/DPR
// pobede (cap ne menja ništa); na 4K budžet stegne fill.
function effectiveRatio(canvas, maxDpr) {
  const edge = Math.max(canvas.clientWidth, canvas.clientHeight) || 1;
  return Math.min(window.devicePixelRatio, maxDpr, MAX_BUFFER_EDGE / edge);
}

// scene su exportovane sa pixelRatio=device (retina 2x = 4x piksela po
// frejmu). _renderer je interni API — verzija runtime-a je zakucana u
// package.json, pa je pristup stabilan (isti ugovor kao setWatermark ispod).
const bufferCapped = [];
function applyBufferCap(app, maxDpr) {
  const c = app.canvas;
  const ratio = effectiveRatio(c, maxDpr);
  // setPixelRatio samo upiše vrednost (koriste je kasniji resize-ovi);
  // setDrawingBufferSize je jedini poziv koji buffer smanji ODMAH —
  // sam setPixelRatio ne dira canvas dok ne dođe spoljni resize
  app._renderer.setPixelRatio(ratio);
  app._renderer.setDrawingBufferSize(c.clientWidth, c.clientHeight, ratio);
}
function capPixelRatio(app, maxDpr) {
  try {
    applyBufferCap(app, maxDpr);
    // resize može da promeni clientWidth (npr. laptop -> 4K monitor), pa se
    // efektivni ratio mora preračunati — inače bi stari ratio na novoj
    // veličini opet napravio prebujan buffer
    bufferCapped.push({ app, maxDpr });
  } catch {
    /* interni API se promenio — scena ostaje na punom DPR, ništa ne puca */
  }
}

function stripWatermark(app) {
  try {
    // "Built with Spline" overlay pass — interni API
    app._renderer.pipeline.setWatermark(null);
  } catch {
    /* interni API se promenio — bedž ostaje, ništa ne puca */
  }
}

export function initSpline() {
  if (prefersReducedMotion || !isDesktop) {
    document.documentElement.classList.add('no-spline');
    return;
  }

  syncUiScale();

  window.addEventListener(
    'load',
    async () => {
      const { Application } = await import('@splinetool/runtime');

      const hero = document.getElementById('hero-spline');
      if (hero && HERO_SCENE) {
        // hero mora da se zamrzne PRE prvog renderovanog frejma: stop() u
        // istom tick-u po load-u drži timeline na fazi ~0, pa play() na
        // reveal pušta PRAVI intro scene pred posetiocem.
        // rAF se suspenduje tokom load-a: runtime pokreće render petlju
        // (i time animacioni sat) još u toku učitavanja — bez ovoga intro
        // odigra pre nego što load() resolve-uje. Sat je frame-delta
        // (ne wall-clock), pa bez otkucanih frejmova faza ostaje na t=0.
        // Tuđi callbackovi (GSAP i sl.) se baferuju i puštaju posle, inače
        // bi im se petlje ugasile (rAF se ponovo naoružava svaki frejm).
        const nativeRaf = window.requestAnimationFrame.bind(window);
        const parked = [];
        window.requestAnimationFrame = (cb) => parked.push(cb) && 0;
        const canvas = document.createElement('canvas');
        hero.appendChild(canvas);
        const app = new Application(canvas);
        let heroLoaded = false;
        try {
          await app.load(HERO_SCENE);
          heroLoaded = true;
        } catch {
          /* hero scena nedostupna (mreža/korumpiran fajl) — stranica radi
             dalje bez hero animacije */
        }
        // rAF se UVEK vraća, i kad load padne — inače parking stub ostane
        // aktivan i zamrzne GSAP/Lenis/kursor na CELOJ stranici
        window.requestAnimationFrame = nativeRaf;
        parked.forEach((cb) => nativeRaf(cb));

        // ceo hero setup ide samo ako je scena stigla (app inače nije spreman)
        if (heroLoaded) {
          app.stop(); // parkiran runtime tick ne sme da pokrene sat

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
          applyScaledZoom(app, 0.42);
          // bez globalnog mouse trackinga — kadar identičan za sve posete
          if (app.setGlobalEvents) app.setGlobalEvents(false);
          app.setBackgroundColor('rgba(0,0,0,0)');
          // staklene trake su mek gradijentni sadržaj — 1.5 umesto retina 2
          // se ne vidi, a skida ~44% piksela po frejmu
          capPixelRatio(app, 1.5);

          // reveal: canvas se otkriva i tek TADA timeline kreće od početka —
          // svetlo klizi iz ugla (pravi intro scene). Rampa scale-a svetla
          // (~30% → 100%, scale NIJE animiran u sceni pa je bezbedan) čini
          // ulazak vidljivim: pruge se pojačavaju dok ulaze u kadar.
          const sphere = app.getAllObjects().find((o) => o.name === 'Sphere');
          const base = sphere
            ? { x: sphere.scale.x, y: sphere.scale.y, z: sphere.scale.z }
            : null;
          heroBridge.sphere = sphere;
          heroBridge.base = base;
          const REVEAL_DELAY_MS = 500;
          const RAMP_MS = 3000;

          // Kompozicija hero canvasa košta O(CSS DISPLAY površine), ne buffera:
          // scena se redcrta svaki frejm (ima kontinuiranu animaciju), pa
          // kompozitor svaki frejm iznova iscrta ceo sloj preko svoje CSS
          // veličine. Na 4K native je canvas ~4080×3020 ≈ 12MP i hero padne sa
          // ~82 na ~45fps (izmereno; buffer-cap i CSS filter/blend NISU krivci
          // — display:none canvasa vrati 144fps, a smanjenje samo buffera ne
          // pomaže). Na velikim ekranima zato scenu vozimo na ~30fps kroz
          // manual renderMode: animacija ostaje živa, a stranici/skrolu ostaje
          // pun budžet (izmereno: 45 -> 60+fps). Prag je u CSS megapikselima
          // canvasa; ispod njega (laptop, retina, čak i retina-4K ~3MP) nema
          // capa i hero ide pun 60fps. requestRender guard: stariji runtime bez
          // njega ostaje na punom fps-u umesto da zamrzne scenu.
          const HEAVY_COMPOSITE_MP = 5;
          const canvasCssMp =
            (app.canvas.clientWidth * app.canvas.clientHeight) / 1e6;
          const capHeroFps =
            canvasCssMp > HEAVY_COMPOSITE_MP &&
            typeof app.requestRender === 'function';
          const HERO_FRAME_MS = 33; // ~30fps

          // render governor (samo capHeroFps): manual mode + requestRender na
          // ~30fps dok je hero vidljiv. Vozi i intro rampu i izlazni scrub
          // (pin.js) — oboje menjaju scenu pa im governor renderuje promene.
          let govOn = false;
          let govLast = 0;
          const govTick = (now) => {
            if (!govOn) return;
            if (now - govLast >= HERO_FRAME_MS) {
              app.requestRender();
              govLast = now;
            }
            requestAnimationFrame(govTick);
          };
          const heroPlay = () => {
            app.play();
            if (capHeroFps && !govOn) {
              govOn = true;
              govLast = 0;
              requestAnimationFrame(govTick);
            }
          };
          const heroPause = () => {
            govOn = false;
            app.stop();
          };

          const reveal = () => {
            hero.classList.add('is-live');
            if (capHeroFps) app.renderMode = 'manual';
            heroPlay();
            // van viewporta hero ne sme da troši GPU (isti obrazac kao
            // kartice); IO se armira tek po reveal-u da stop() ne
            // preduhitri intro. stop()/play() pauzira i sat scene, pa se
            // animacija po povratku nastavlja tačno gde je stala.
            const io = new IntersectionObserver(([entry]) => {
              if (entry.isIntersecting) heroPlay();
              else heroPause();
            });
            io.observe(hero);
            if (!sphere) return;
            const t0 = performance.now();
            const ramp = (now) => {
              // izlazni scrub (pin.js) je preuzeo svetlo — rampa se povlači
              if (heroBridge.cancelRamp) return;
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
        } // if (heroLoaded)
      }

      // bento kartice: scena se učitava tek kad kartica priđe viewportu
      // (lazy), pauzira se čim izađe — tri WebGL scene ne smeju da troše
      // GPU dok ih niko ne gleda
      for (const cfg of CARD_SCENES) {
        const slot = document.querySelector(cfg.sel);
        if (!slot) continue;
        let visible = false;
        const io = new IntersectionObserver(
          async ([entry]) => {
            visible = entry.isIntersecting;
            // slot._app: undefined = nikad mount-ovan, true = load U TOKU
            // (sentinel), Application = spremna scena. stop()/play() smeju
            // SAMO na spremnu — inače je "true.stop()" TypeError (uncaught
            // in promise) kad kartica izađe iz kadra dok load još traje.
            const ready = slot._app && slot._app !== true;
            if (!visible) {
              if (ready) slot._app.stop();
              return;
            }
            if (slot._app) {
              if (ready) slot._app.play(); // sentinel: mount guard već drži
              return;
            }
            slot._app = true; // guard protiv duplog mount-a dok load traje
            const canvas = document.createElement('canvas');
            canvas.style.filter = cfg.filter;
            if (cfg.transform) canvas.style.transform = cfg.transform;
            slot.appendChild(canvas);
            const app = new Application(canvas);
            try {
              await app.load(cfg.url);
            } catch {
              // load pao (mreža/abort pri brzom skrolu) — očisti guard i
              // canvas da kasniji ulazak u kadar pokuša ponovo
              canvas.remove();
              slot._app = null;
              return;
            }
            // gasi SVE objekte datog imena (scene znaju da imaju više
            // objekata istog imena, npr. 2x Cube + 5x Sphere)
            app
              .getAllObjects()
              .filter((o) => cfg.hide.includes(o.name))
              .forEach((o) => {
                o.visible = false;
              });
            if (cfg.zoom) applyScaledZoom(app, cfg.zoom);
            if (cfg.tune) cfg.tune(app);
            if (app.setGlobalEvents) app.setGlobalEvents(false);
            app.setBackgroundColor('rgba(0,0,0,0)');
            capPixelRatio(app, cfg.dpr ?? 1.5);
            stripWatermark(app);
            slot._app = app;
            // ako je kartica izašla iz kadra dok je load trajao — ne troši
            // GPU (Spline auto-play-uje po load-u)
            if (!visible) app.stop();
          },
          { rootMargin: '200px' },
        );
        io.observe(slot);
      }
    },
    { once: true },
  );
}
