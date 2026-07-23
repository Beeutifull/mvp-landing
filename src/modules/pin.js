import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lenis } from './motion.js';
import { heroPin } from './pins/hero.js';
import { videoPin } from './pins/video.js';
import { problemPin } from './pins/problem.js';
import { packagePin } from './pins/package.js';
import { processPin } from './pins/process.js';
import { comparePin } from './pins/compare.js';
import { aboutPin } from './pins/about.js';
import { faqPin } from './pins/faq.js';
import { finalPin } from './pins/final.js';

gsap.registerPlugin(ScrollTrigger);

// pinned smena sekcija — sve vodi JEDAN scrub timeline po pinu:
// [pojava] [hold] [izlaz]. Progres skrola direktno crta stanje, pa brz
// skrol samo brže odigra iste faze, povratak nagore pušta sve unazad, a
// sletanje/refresh usred stranice renderuje tačno stanje za tu poziciju.
//
// INVARIJANTA za sekcije sa podrazumevanim izlazom (isto pravilo kao
// hero intro u reveal.js): pojava vozi isključivo UNUTRAŠNJE elemente,
// izlaz isključivo SPOLJNE blokove (targets). U jednom timeline-u
// forward render prvo dovrši pojavu pa tek onda init-uje izlazni fromTo
// — njegov startAt snapshot je zato uvek čisto "sve vidljivo" stanje.
// Sekcije sa sopstvenim exit builderom smeju da dele targete (sve je
// jedan timeline, sekvencijalni tweenovi su deterministički).
//
// Konfiguracija pina (pins/*.js): { section, end, enter?, hold?,
// exit?, targets? } — enter builder vraća { tl, cleanup? }; bez exit i
// targets sekcija nema izlaz (final-cta drži pojavu do kraja stranice).
const PINS = [
  heroPin,
  videoPin,
  problemPin,
  packagePin,
  processPin,
  comparePin,
  aboutPin,
  faqPin,
  finalPin,
];

export function initPin() {
  // ceo setup čeka fontove: SplitText koji seče sa fallback fontom
  // zamrzne pogrešne prelome i inline širine maski (20ch se računa
  // drugim glifovima). fonts.ready se razreši za par stotina ms — pre
  // nego što korisnik stigne da doskroluje do prvog pina.
  document.fonts.ready.then(() => {
    // mobilni i reduced-motion ostaju na klasičnom skrolu — matchMedia
    // sam počisti pin, spacer, početna stanja i transformacije kad
    // uslov prestane da važi
    const mm = gsap.matchMedia();
    mm.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const cleanups = [];

        PINS.forEach(
          ({
            section,
            targets,
            end,
            enter: buildEnter,
            hold,
            exit: buildExit,
            interactive,
          }) => {
            const enter = buildEnter ? buildEnter() : null;
            // builder ume da odbije (nema sekcije / no-spline) — bez pina
            if (buildEnter && !enter) return;
            if (enter?.cleanup) cleanups.push(enter.cleanup);

            // INTERAKTIVNE sekcije (FAQ akordeon, video embed) se NE pinuju i
            // NE scrub-uju: scrub vezuje vidljivost za tačku skrola, pa čim
            // korisnik mrdne skrol dok klikće (ili focus-scroll od klika)
            // izlazna faza izbledi sav sadržaj — potvrđen uzrok FAQ
            // "nestajanja". Umesto toga: enter se odigra JEDNOM kad sekcija
            // uđe u kadar, pa sadržaj ostane stabilan i normalno se skroluje.
            if (interactive) {
              if (enter) {
                enter.tl.pause(0); // sakriven dok ne uđe u kadar
                enter.tl.timeScale(1.5); // one-shot: brže od scroll-tempa
                ScrollTrigger.create({
                  trigger: section,
                  start: 'top 72%',
                  once: true,
                  onEnter: () => enter.tl.play(),
                });
              }
              return;
            }

            const tl = gsap.timeline();

            if (enter) tl.add(enter.tl);
            if (hold) tl.to({}, { duration: hold });

            if (buildExit) {
              // sekcija sa sopstvenom izlaznom koreografijom
              tl.add(buildExit());
            } else if (targets) {
              // podrazumevani izlaz (Faza 2): samouveren i BRZ — sadržaj se
              // podigne i izbledi u tesnom stagger-u. Kraći/snapniji od
              // ranijih rewind-ova: manje skrola potrošenog na rastavljanje.
              const els = gsap.utils.toArray(`${section} ${targets}`);
              if (els.length) {
                tl.fromTo(
                  els,
                  { y: 0, autoAlpha: 1 },
                  {
                    y: -56,
                    autoAlpha: 0,
                    ease: 'power2.in',
                    // tešnji stagger = brži, odlučniji odlazak
                    stagger: 0.07,
                    immediateRender: false,
                  },
                );
              }
            }

            // snap tačke = granice faza u progress prostoru: korisnik
            // koji stane usred faze doklizi do najbliže smislene tačke
            // (sadržaj pun / kraj hold-a / kraj pina) umesto da ostane
            // nasukan sa pola otvorene koreografije
            const total = tl.duration();
            const enterEnd = enter ? enter.tl.duration() / total : 0;
            const holdEnd = enterEnd + (hold || 0) / total;
            const snapTo = [...new Set([0, enterEnd, holdEnd, 1])].filter(
              (p) => p >= 0 && p <= 1,
            );

            ScrollTrigger.create({
              animation: tl,
              trigger: section,
              start: 'top top',
              end,
              pin: true,
              // blago sustizanje umesto zalepljenog scrub-a: stepenice
              // točkića se glačaju, animacija "juri" poziciju ~0.7s
              scrub: 0.7,
              anticipatePin: 1,
              snap: {
                snapTo,
                duration: { min: 0.25, max: 0.7 },
                ease: 'power2.inOut',
                delay: 0.1,
              },
            });
          },
        );

        // velocity skew: sadržaj se blago iskosi proporcionalno brzini
        // skrola i slegne kad se stane — utisak mase (GreenSock recept).
        // Ide na .container-e, ne na sekcije: transform na pretku
        // pinovane sekcije bi slomio position:fixed pina. #process je
        // izuzet — transform na containeru pravi stacking context koji
        // izoluje mix-blend-mode trake (dokumentovana zamka).
        const skewSetters = gsap.utils
          .toArray('main section .container')
          .filter((c) => !c.closest('#process'))
          .map((c) =>
            gsap.quickTo(c, 'skewY', { duration: 0.5, ease: 'power3' }),
          );
        const onVelocity = (e) => {
          const skew = gsap.utils.clamp(-1.5, 1.5, e.velocity * 0.02);
          skewSetters.forEach((set) => set(skew));
        };
        lenis?.on('scroll', onVelocity);

        return () => {
          lenis?.off('scroll', onVelocity);
          skewSetters.forEach((set) => set(0));
          cleanups.forEach((fn) => fn());
        };
      },
    );
  });
}
