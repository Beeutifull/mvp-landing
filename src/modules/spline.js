// Spline embeds — lazy posle `load` eventa da ne blokiraju LCP.
// Sve scene idu kroz @splinetool/runtime direktno (bez <spline-viewer>):
// viewer u sebi nosi svoju kopiju runtime-a, pa bi njegov import duplirao
// ~2MB engine-a u bundle-u. Runtime nam uz to daje pravi load() promise
// (nema polling internog _spline kao kod viewera).
// Pozadina: Markova scena (grain + glow), self-hosted kao i ostale.
// Hero: Retrofuturism remix — URL stiže od korisnika (Remix → Export → Code).

import { prefersReducedMotion, isDesktop } from './motion.js';

const BG_SCENE = '/bg-grain.splinecode';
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

// scene su exportovane sa pixelRatio=device (retina 2x = 4x piksela po
// frejmu). Meko-fokusni sadržaj (grain, glow, staklo, blob) ne gubi vidljivu
// oštrinu na nižem ratio-u, a GPU posao pada kvadratno sa njim.
// _renderer je interni API — verzija runtime-a je zakucana u package.json,
// pa je pristup stabilan (isti ugovor kao setWatermark ispod).
function capPixelRatio(app, max) {
  try {
    const ratio = Math.min(window.devicePixelRatio, max);
    // setPixelRatio samo upiše vrednost (koriste je kasniji resize-ovi);
    // setDrawingBufferSize je jedini poziv koji buffer smanji ODMAH —
    // sam setPixelRatio ne dira canvas dok ne dođe spoljni resize
    app._renderer.setPixelRatio(ratio);
    const c = app.canvas;
    app._renderer.setDrawingBufferSize(c.clientWidth, c.clientHeight, ratio);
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

// u bg sceni krijemo staklaste latice dijamanta (Top/Bottom grupe), a jezgro
// (Sphere) ostavljamo ŽIVO jer njegovo svetlo hrani grain — grain je
// post-processing pa ostaje uvek.
async function mountBackground(Application) {
  const slot = document.querySelector('.bg-spline');
  if (!slot) return;
  const canvas = document.createElement('canvas');
  slot.appendChild(canvas);
  const app = new Application(canvas);
  await app.load(BG_SCENE);
  slot._app = app; // debug pristup, isti obrazac kao kartice

  // scena ima ugrađenu scroll choreografiju (zumira orb dok se
  // skroluje) — tempirana je za flammini sadržaj, kod nas orb naraste
  // preko cele stranice. Gasimo globalne evente: grain zadržava svoje
  // unutrašnje kretanje, ali pozadina više ne reaguje na scroll/miš.
  if (app.setGlobalEvents) app.setGlobalEvents(false);

  const objects = app.getAllObjects();
  // latice dijamanta + osvetljeni backdrop (spotlight "pod") — trajno ugašeni
  objects
    .filter(
      (o) => o.name === 'Top' || o.name === 'Bottom' || o.name === 'Rectangle',
    )
    .forEach((o) => {
      o.visible = false;
    });

  // grain + glow su bez ivica i detalja — pun retina DPR je čist gubitak,
  // ratio 1 je vizuelno identičan a prepolovljuje broj piksela po osi
  capPixelRatio(app, 1);
  stripWatermark(app);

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
  // ne može da upadne kao "brdo" ni u najvišoj fazi morfovanja.
  // zoom × uiScale: ambijent (grain/glow) drži isti relativni kadar na
  // svim rezolucijama — pin ide svaki frejm pa resize hvata usput.
  const CAM_END = { x: -5, y: 1500, z: -1, zoom: 7.0603 };
  const pinCamera = () => {
    if (!cam) return;
    cam.position.x = CAM_END.x;
    cam.position.y = CAM_END.y;
    cam.position.z = CAM_END.z;
    const targetZoom = CAM_END.zoom * uiScale();
    if (cam.zoom !== targetZoom) {
      cam.zoom = targetZoom;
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

      // bg se NE čeka — učitava se paralelno sa hero scenom; njeni rAF
      // tickovi tokom hero load-a završe u parked baferu (vidi dole) i
      // puste se posle flusha
      mountBackground(Application);

      const hero = document.getElementById('hero-spline');
      if (hero && HERO_SCENE) {
        // hero mora da se zamrzne PRE prvog renderovanog frejma: stop() u
        // istom tick-u po load-u drži timeline na fazi ~0, pa play() na
        // reveal pušta PRAVI intro scene pred posetiocem.
        // rAF se suspenduje tokom load-a: runtime pokreće render petlju
        // (i time animacioni sat) još u toku učitavanja — bez ovoga intro
        // odigra pre nego što load() resolve-uje. Sat je frame-delta
        // (ne wall-clock), pa bez otkucanih frejmova faza ostaje na t=0.
        // Tuđi callbackovi (GSAP, bg scena) se baferuju i puštaju posle,
        // inače bi im se petlje ugasile (rAF se ponovo naoružava svaki frejm).
        const nativeRaf = window.requestAnimationFrame.bind(window);
        const parked = [];
        window.requestAnimationFrame = (cb) => parked.push(cb) && 0;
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
        const sphere = app
          .getAllObjects()
          .find((o) => o.name === 'Sphere');
        const base = sphere
          ? { x: sphere.scale.x, y: sphere.scale.y, z: sphere.scale.z }
          : null;
        heroBridge.sphere = sphere;
        heroBridge.base = base;
        const REVEAL_DELAY_MS = 500;
        const RAMP_MS = 3000;
        const reveal = () => {
          hero.classList.add('is-live');
          app.play();
          // van viewporta hero ne sme da troši GPU (isti obrazac kao
          // kartice); IO se armira tek po reveal-u da stop() ne
          // preduhitri intro. stop()/play() pauzira i sat scene, pa se
          // animacija po povratku nastavlja tačno gde je stala.
          const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) app.play();
            else app.stop();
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
      }

      // bento kartice: scena se učitava tek kad kartica priđe viewportu
      // (lazy), pauzira se čim izađe — tri WebGL scene ne smeju da troše
      // GPU dok ih niko ne gleda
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
            const app = new Application(canvas);
            await app.load(cfg.url);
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
          },
          { rootMargin: '200px' },
        );
        io.observe(slot);
      }
    },
    { once: true },
  );
}
