import gsap from 'gsap';
import { labelReveal, splitLines, rem } from './lib.js';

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

  const split = splitLines(video.querySelector('h2'));

  gsap.set(frame, { borderColor: 'rgba(255, 255, 255, 0)' });
  gsap.set(chrome, { yPercent: -110 });
  gsap.set(dots, { scale: 0 });
  gsap.set(body, { clipPath: 'inset(0 0 100% 0)' });
  gsap.set(linkInner, { display: 'inline-block', autoAlpha: 0, y: rem(12) });

  const tl = gsap
    .timeline()
    .add(labelReveal(label), 0)
    .to(
      split.lines,
      { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.15 },
      0.35,
    )
    .to(
      frame,
      { borderColor: 'rgba(255, 255, 255, 0.14)', duration: 0.35, ease: 'none' },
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

  return { tl, cleanup: () => split.revert() };
}

export const videoPin = {
  section: '#video',
  targets: '.container > *',
  // duži pin: nosi pojavu (~2.2) + hold (0.6) + izlaz (~0.95), pa
  // scrub rasporedi faze po tim težinama (~59% / 16% / 25% pina)
  end: '+=150%',
  enter: buildVideoEnter,
  hold: 0.6,
};
