import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { labelReveal, splitLines, openConverge, rem } from './pins/lib.js';
import { videoPin } from './pins/video.js';
import { problemPin } from './pins/problem.js';
import { comparePin } from './pins/compare.js';
import { finalPin } from './pins/final.js';

gsap.registerPlugin(ScrollTrigger);

// mobilna "potpis-light" koreografija: TRIGGERED reveal-i bez pina i
// scruba — touch momentum i kolaps address bara čine scrub lošim na
// telefonu, pa se svaki blok odigra sam, JEDNOM, kad uđe u kadar.
// Rečnik je isti kao na desktopu (label zagradice, masked linije,
// kaskade, wipe-ovi), tempo ubrzan (~35%) jer je mobilna pažnja kraća.
//
// Ekonomija: sekcije koje staju u viewport telefona (video, problem,
// compare, final) recikliraju desktop ENTER buildere iz pins/ — build
// odmah postavi početna stanja (sekcija čeka skrivena), trigger pusti
// timeline. Visoke sekcije (package, about, faq) dobijaju sopstvene
// per-blok trigere jer bi im donji delovi animirali van kadra.
// ODRŽAVANJE: te tri (build*) drže sopstvenu per-blok koreografiju —
// izmene desktop ENTER-a (pins/package|about|faq.js) preneti i ovde.

const START = 'top 80%';
const SPEED = 1.35;

function playOnEnter(triggerEl, tl) {
  if (!triggerEl || !tl) return;
  tl.pause(0).timeScale(SPEED);
  ScrollTrigger.create({
    trigger: triggerEl,
    start: START,
    once: true,
    onEnter: () => tl.play(),
  });
}

// reciklaža pin enter buildera: builder postavi početna stanja i vrati
// {tl, cleanup} — tl se pauzira u istom tick-u (pre prvog rAF-a)
function reuseEnter(pin, cleanups) {
  const enter = pin.enter();
  if (!enter) return;
  if (enter.cleanup) cleanups.push(enter.cleanup);
  playOnEnter(document.querySelector(pin.section), enter.tl);
}

function buildPackage(cleanups) {
  const sec = document.querySelector('#package');
  if (!sec) return;

  const label = sec.querySelector('.package-label .label');
  const priceParts = gsap.utils.toArray('#package .package-price > span');
  const split = splitLines(sec.querySelector('h2'));
  cleanups.push(() => split.revert());

  gsap.set(priceParts, { display: 'inline-block', autoAlpha: 0, y: rem(18) });

  playOnEnter(
    sec,
    gsap
      .timeline({ paused: true })
      .add(labelReveal(label), 0)
      .to(
        split.lines,
        { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.15 },
        0.3,
      )
      .to(
        priceParts,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: 'power3.out',
          stagger: 0.14,
        },
        0.7,
      ),
  );

  // svaka kartica svoj trigger — u koloni ulaze jedna po jedna u kadar
  gsap.utils.toArray('#package .bento .card').forEach((card) => {
    const h3 = card.querySelector('h3');
    const items = card.querySelectorAll('.card-list li');
    gsap.set(card, { clipPath: 'inset(0 100% 0 0 round 12px)' });
    gsap.set(h3, { autoAlpha: 0, y: rem(14) });
    gsap.set(items, { autoAlpha: 0, x: rem(-14) });

    playOnEnter(
      card,
      gsap
        .timeline({ paused: true })
        .to(
          card,
          {
            clipPath: 'inset(0 0% 0 0 round 12px)',
            duration: 0.7,
            ease: 'power2.inOut',
          },
          0,
        )
        .to(h3, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.3)
        .to(
          items,
          {
            autoAlpha: 1,
            x: 0,
            duration: 0.4,
            ease: 'power2.out',
            stagger: 0.09,
          },
          0.4,
        ),
    );
  });

  const linkInner = sec.querySelector('.not-included-link > span');
  gsap.set(linkInner, { display: 'inline-block', autoAlpha: 0, y: rem(10) });
  playOnEnter(
    sec.querySelector('.not-included-link'),
    gsap
      .timeline({ paused: true })
      .to(linkInner, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }),
  );
}

function buildAbout(cleanups) {
  const sec = document.querySelector('#about');
  if (!sec) return;

  // viewfinder blok (foto + caption) — manji offseti skupljanja jer je
  // foto na mobilnom uža; CSS var offseti su fiksni pa spread ostaje
  // isti potpis, samo kroz autoAlpha + spread
  const photo = sec.querySelector('.about-photo');
  const caption = sec.querySelector('.about-caption');
  gsap.set(photo, {
    autoAlpha: 0,
    '--photo-spread': 0,
    backgroundColor: 'rgba(255, 255, 255, 0)',
    color: 'rgba(0, 0, 0, 0)',
  });
  gsap.set(caption, { autoAlpha: 0, y: rem(10) });
  playOnEnter(
    sec.querySelector('.about-media'),
    gsap
      .timeline({ paused: true })
      .to(photo, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 0)
      .to(
        photo,
        { '--photo-spread': 1, duration: 0.75, ease: 'power2.inOut' },
        0.15,
      )
      .to(
        photo,
        {
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          color: 'rgba(160, 160, 160, 1)',
          duration: 0.5,
          ease: 'none',
        },
        0.5,
      )
      .to(
        caption,
        { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' },
        0.85,
      ),
  );

  // copy blok
  const label = sec.querySelector('.about-label .label');
  const split = splitLines(sec.querySelector('.about-statement'), 'about-line');
  cleanups.push(() => split.revert());
  const facts = gsap.utils.toArray('#about .about-facts li');
  const links = gsap.utils.toArray('#about .about-links .label');
  gsap.set(facts, { autoAlpha: 0, x: rem(-14) });
  gsap.set(links, { autoAlpha: 0, '--label-spread': 0 });

  const tl = gsap
    .timeline({ paused: true })
    .add(labelReveal(label), 0)
    .to(
      split.lines,
      { yPercent: 0, duration: 1.0, ease: 'power4.out', stagger: 0.13 },
      0.3,
    )
    .to(
      facts,
      { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', stagger: 0.1 },
      1.0,
    );
  links.forEach((link, i) => {
    const at = 1.3 + i * 0.15;
    tl.to(link, { autoAlpha: 1, duration: 0.2, ease: 'none' }, at);
    tl.to(
      link,
      { '--label-spread': 1, duration: 0.4, ease: 'power2.inOut' },
      at + 0.05,
    );
  });
  playOnEnter(sec.querySelector('.about-copy'), tl);
}

function buildFaq() {
  const sec = document.querySelector('#faq');
  if (!sec) return;

  const label = sec.querySelector('.faq-label .label');
  // usklađeno sa desktop-om: naslov dolazi kroz converge (vidi pins/faq.js)
  const head = openConverge(sec.querySelector('h2'));
  const sub = sec.querySelector('.faq-sub');
  const cta = sec.querySelector('.faq-cta .label');
  gsap.set(sub, { autoAlpha: 0, y: rem(14) });
  gsap.set(cta, { autoAlpha: 0, '--label-spread': 0 });

  playOnEnter(
    sec.querySelector('.faq-intro'),
    gsap
      .timeline({ paused: true })
      .add(labelReveal(label), 0)
      .add(head.tl, 0.3)
      .to(sub, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.8)
      .to(cta, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 1.2)
      .to(
        cta,
        { '--label-spread': 1, duration: 0.4, ease: 'power2.inOut' },
        1.25,
      ),
  );

  // svaki red akordeona svoj trigger — liniranje kako ulaze u kadar
  gsap.utils.toArray('#faq .faq-item').forEach((item) => {
    const icon = item.querySelector('.faq-icon');
    gsap.set(item, { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(icon, { display: 'inline-block', scale: 0 });
    playOnEnter(
      item,
      gsap
        .timeline({ paused: true })
        .to(
          item,
          { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'power2.inOut' },
          0,
        )
        .to(icon, { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, 0.4),
    );
  });
}

function buildProcessLabel() {
  // ostatak process sekcije nosi SVG lenjir fallback (timeline.js) —
  // ovde samo potpis uvertira labela
  const label = document.querySelector('#process .process-label .label');
  if (!label) return;
  playOnEnter(
    document.querySelector('#process'),
    gsap.timeline({ paused: true }).add(labelReveal(label)),
  );
}

export function initMobileReveal() {
  // isti razlog kao pin.js: SplitText ne sme da seče fallback fontom
  document.fonts.ready.then(() => {
    const mm = gsap.matchMedia();
    mm.add(
      '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
      () => {
        const cleanups = [];

        reuseEnter(videoPin, cleanups);
        reuseEnter(problemPin, cleanups);
        reuseEnter(comparePin, cleanups);
        reuseEnter(finalPin, cleanups);
        buildPackage(cleanups);
        buildAbout(cleanups);
        buildFaq();
        buildProcessLabel();

        return () => cleanups.forEach((fn) => fn());
      },
    );
  });
}
