import gsap from 'gsap';
import { labelReveal, rem } from './lib.js';

// problem: masked horizontalni slide — bele linije uklizavaju sleva,
// zelena (srednja) zdesna, sve tri u ISTOM trenutku mekim S-startom.
// Zatim se tokom skrola blago razdvoje: svaka nastavi drift u svom
// smeru putovanja. Granica sečenja je EKRAN (overflow na sekciji), ne
// div — putanje se računaju u px od prirodne pozicije do iza ivice.
function buildProblemEnter() {
  const sec = document.querySelector('#problem');
  if (!sec) return null;

  const label = sec.querySelector('.problem-label .label');
  const lines = gsap.utils.toArray('#problem .problem-line');

  const tl = gsap.timeline().add(labelReveal(label), 0);
  lines.forEach((line, i) => {
    const slide = line.querySelector('.problem-slide');
    const dir = i % 2 === 1 ? 1 : -1;
    // put počinje IZA ivice ekrana (ne diva): izmeri prirodnu poziciju
    // pre transformacija i pošalji element ceo van viewporta + rezerva
    const rect = slide.getBoundingClientRect();
    const fromX = dir === -1 ? -(rect.right + 40) : innerWidth - rect.left + 40;
    gsap.set(slide, { x: fromX });
    tl.to(slide, { x: 0, duration: 2.2, ease: 'power2.inOut' }, 0.2);
    // razdvajanje kroz scrub — nekadašnji vremenski drift, sada faza pina
    tl.to(line, { x: -dir * 55, duration: 1.1, ease: 'none' }, 2.4);
  });

  return { tl };
}

// izlaz nastavlja smer putovanja: linija koja je došla sleva ode desno
// preko ivice ekrana (i obrnuto) — u jednom scrub timeline-u
// sekvencijalni tweenovi na istim targetima su bezbedni (forward render
// ih odigra redom), pa invarijanta unutrašnji/spoljni ovde nije potrebna
function buildProblemExit() {
  const sec = document.querySelector('#problem');
  const labelWrap = sec.querySelector('.problem-label');
  const lines = gsap.utils.toArray('#problem .problem-line');

  const tl = gsap.timeline();
  lines.forEach((line, i) => {
    const slide = line.querySelector('.problem-slide');
    const dir = i % 2 === 1 ? 1 : -1;
    tl.to(
      slide,
      {
        // meta se računa pri init-u (slide je tada na x:0, plus drift
        // linije): ceo element iza suprotne ivice ekrana + rezerva
        x: () => {
          const rect = slide.getBoundingClientRect();
          return dir === -1 ? innerWidth - rect.left + 40 : -(rect.right + 40);
        },
        duration: 1.2,
        ease: 'power2.in',
      },
      i * 0.12,
    );
  });
  tl.to(
    labelWrap,
    { autoAlpha: 0, y: rem(-50), duration: 0.8, ease: 'power2.in' },
    0,
  );
  return tl;
}

export const problemPin = {
  section: '#problem',
  // pojava (~2.4) + drift razdvajanja (1.1) + hold + direkcioni izlaz
  // (izlaz je već brz/tematski — linije nastavljaju smer; end skraćen za pacing)
  end: '+=140%',
  enter: buildProblemEnter,
  hold: 0.35,
  exit: buildProblemExit,
};
