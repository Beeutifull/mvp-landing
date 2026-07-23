import gsap from 'gsap';
import { labelReveal, labelCollapse, rem } from './lib.js';

// process: naslov masked slide-up (ručne maske u HTML-u, kao hero) →
// 3D traka se otkriva light-sweep maskom sleva nadesno (smer vremena) →
// kolone izrastaju redom dok ih front prolazi, svaka se "upali" (is-lit:
// ◇→◆ + lime) čim izraste. Paljenje je binarno stanje sa CSS tranzicijom
// pa ne može u scrub — toggluje se scrub-bezbednim callback parom
// (onComplete napred / onReverseComplete nazad), kao brojači.
const SWEEP_GRAD = 'linear-gradient(90deg, #000 35%, transparent 65%)';

function buildProcessEnter() {
  const sec = document.querySelector('#process');
  if (!sec || document.documentElement.classList.contains('no-spline')) {
    return null;
  }

  const label = sec.querySelector('.process-label .label');
  const h2Line = sec.querySelector('h2 .reveal-line');
  const scene = sec.querySelector('.timeline-scene');
  const markers = gsap.utils.toArray('#process .timeline-marker');

  // mekana ivica sweep-a: gradijent 3x širine elementa, pomera se samo
  // mask-position (100% → 0% = front putuje sleva nadesno). Maska ostaje
  // na elementu trajno — scrub mora u svakom trenutku da može unazad.
  gsap.set(scene, {
    webkitMaskImage: SWEEP_GRAD,
    maskImage: SWEEP_GRAD,
    webkitMaskSize: '300% 100%',
    maskSize: '300% 100%',
    webkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    webkitMaskPosition: '100% 0%',
    maskPosition: '100% 0%',
  });
  gsap.set(h2Line, { yPercent: 130 });

  const tl = gsap.timeline().add(labelReveal(label), 0);
  tl.to(h2Line, { yPercent: 0, duration: 0.9, ease: 'power4.out' }, 0.3);
  tl.to(
    scene,
    {
      webkitMaskPosition: '0% 0%',
      maskPosition: '0% 0%',
      duration: 1.6,
      ease: 'power2.inOut',
    },
    0.6,
  );

  markers.forEach((marker, i) => {
    const spans = marker.querySelectorAll(':scope > span');
    gsap.set(marker, { autoAlpha: 0 });
    gsap.set(spans, { y: rem(22), autoAlpha: 0 });

    const at = 0.9 + i * 0.24;
    tl.to(marker, { autoAlpha: 1, duration: 0.3, ease: 'none' }, at);
    tl.to(
      spans,
      { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', stagger: 0.07 },
      at,
    );
    tl.to(
      {},
      {
        duration: 0.01,
        onComplete: () => marker.classList.add('is-lit'),
        onReverseComplete: () => marker.classList.remove('is-lit'),
      },
      at + 0.3,
    );
  });

  return { tl };
}

// izlaz process sekcije — rewind: milestone-i gasnu i tonu OBRNUTIM
// redom (Support prvi, kao premotavanje vremena unazad), traka se
// povlači istim sweep-om samo unazad (front zdesna nalevo), naslov se
// spusti nazad u svoju masku, a label se sklopi obrnutom uvertirom.
function buildProcessExit() {
  const sec = document.querySelector('#process');
  if (!sec || document.documentElement.classList.contains('no-spline')) {
    return gsap.timeline();
  }

  const label = sec.querySelector('.process-label .label');
  const h2Line = sec.querySelector('h2 .reveal-line');
  const scene = sec.querySelector('.timeline-scene');
  const markers = gsap.utils.toArray('#process .timeline-marker').reverse();

  const tl = gsap.timeline();
  markers.forEach((marker, i) => {
    const spans = marker.querySelectorAll(':scope > span');
    const at = i * 0.18;
    tl.to(
      {},
      {
        duration: 0.01,
        onComplete: () => marker.classList.remove('is-lit'),
        onReverseComplete: () => marker.classList.add('is-lit'),
      },
      at,
    );
    tl.to(
      spans,
      {
        y: rem(22),
        autoAlpha: 0,
        duration: 0.4,
        ease: 'power2.in',
        stagger: 0.06,
      },
      at + 0.05,
    );
    tl.to(marker, { autoAlpha: 0, duration: 0.2, ease: 'none' }, at + 0.35);
  });
  tl.to(
    scene,
    {
      webkitMaskPosition: '100% 0%',
      maskPosition: '100% 0%',
      duration: 1.4,
      ease: 'power2.inOut',
    },
    0.4,
  );
  tl.to(h2Line, { yPercent: 130, duration: 0.7, ease: 'power3.in' }, 1.2);
  labelCollapse(tl, label, 1.4);
  return tl;
}

export const processPin = {
  section: '#process',
  // zadržava tematski rewind ("vreme unazad") — jedini pun rewind koji
  // ostaje; end blago skraćen za pacing
  end: '+=150%',
  enter: buildProcessEnter,
  hold: 0.4,
  exit: buildProcessExit,
};
