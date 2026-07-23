import gsap from 'gsap';
import { labelReveal, openConverge, rem } from './lib.js';

// video: "prozor se otvara" — zagradice labela se pojave skupljene pa se
// razmaknu da naprave mesto tekstu; naslov masked slide-up potpisom kao
// hero; frame se gradi kao browser prozor: border izbledi unutra, chrome
// traka uklizi odozgo (frame overflow: hidden je maskira), tačkice iskoče
// 1-2-3, telo se otvori wipe-om nadole, demo link fade na kraju.
// Izlaz je podrazumevani (spoljni blokovi nagore preko `targets`).
function buildVideoEnter() {
  const video = document.querySelector('#video');
  if (!video) return null;

  const label = video.querySelector('.video-label .label');
  const frame = video.querySelector('.video-frame');
  const chrome = video.querySelector('.video-chrome');
  const dots = video.querySelectorAll('.video-chrome .dot');
  const body = video.querySelector('.video-body');
  const linkInner = video.querySelector('.video-demo-link > span');

  // dolazak naslova: converge (scale+fade iz blage daljine) — drugačiji
  // downbeat od masked slide-up-a susednih sekcija
  const head = openConverge(video.querySelector('h2'));

  gsap.set(frame, { borderColor: 'rgba(255, 255, 255, 0)' });
  gsap.set(chrome, { yPercent: -110 });
  gsap.set(dots, { scale: 0 });
  gsap.set(body, { clipPath: 'inset(0 0 100% 0)' });
  gsap.set(linkInner, { display: 'inline-block', autoAlpha: 0, y: rem(12) });

  const tl = gsap
    .timeline()
    .add(labelReveal(label), 0)
    .add(head.tl, 0.35)
    .to(
      frame,
      {
        borderColor: 'rgba(255, 255, 255, 0.14)',
        duration: 0.35,
        ease: 'none',
      },
      0.7,
    )
    .to(chrome, { yPercent: 0, duration: 0.5, ease: 'power3.out' }, 0.75)
    .to(
      dots,
      { scale: 1, duration: 0.4, ease: 'back.out(2.5)', stagger: 0.12 },
      1.05,
    )
    .to(
      body,
      { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power2.inOut' },
      1.15,
    )
    .to(
      linkInner,
      { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' },
      1.7,
    );

  return { tl };
}

export const videoPin = {
  section: '#video',
  // INTERAKTIVNA: Loom embed + demo link moraju biti stabilni — bez
  // pina/scrub-a. Ulaz se odigra jednom kad sekcija uđe u kadar.
  enter: buildVideoEnter,
  interactive: true,
};
