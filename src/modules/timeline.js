import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

// lenjir: glavni (lime) tickovi stoje TAČNO iznad dijamanta svake kolone —
// pozicije se mere iz layouta, ne računaju unapred (grid gap pomera kolone
// u odnosu na čistu petinu širine). Između njih sitni tickovi daju dnevni
// ritam (4 po segmentu, ravnomerno).
const MINORS_PER_SEGMENT = 4;

function buildTicks(svg, markers) {
  const ns = 'http://www.w3.org/2000/svg';
  const svgRect = svg.getBoundingClientRect();
  // +6px ≈ pola širine dijamant glifa — tick cilja centar dijamanta
  const majorXs = [...markers].map((m) => {
    const r = m.getBoundingClientRect();
    return ((r.left + 6 - svgRect.left) / svgRect.width) * 1200;
  });

  const ticks = [];
  const addTick = (x, major) => {
    const tick = document.createElementNS(ns, 'line');
    tick.setAttribute('x1', x);
    tick.setAttribute('x2', x);
    tick.setAttribute('y1', 40 - (major ? 12 : 7));
    tick.setAttribute('y2', 40 + (major ? 12 : 7));
    tick.setAttribute(
      'class',
      major ? 'timeline-tick is-major' : 'timeline-tick',
    );
    tick.dataset.x = x;
    svg.appendChild(tick);
    ticks.push(tick);
  };

  majorXs.forEach((x, i) => {
    addTick(x, true);
    const next = majorXs[i + 1] ?? 1200;
    for (let j = 1; j <= MINORS_PER_SEGMENT; j++) {
      addTick(x + ((next - x) * j) / (MINORS_PER_SEGMENT + 1), false);
    }
  });
  return ticks;
}

// inverz power2.inOut easinga: za poziciju p na liniji vraća trenutak (0-1)
// u kom vrh linije stiže do nje — tickovi izranjaju tačno pod vrhom
function invPower2InOut(p) {
  return p < 0.5 ? Math.sqrt(p / 2) : 1 - Math.sqrt((1 - p) / 2);
}

export function initTimeline() {
  const path = document.querySelector('.timeline-path');
  const svg = document.getElementById('process-svg');
  const markers = document.querySelectorAll('.timeline-marker');
  if (!path || !svg) return;

  if (prefersReducedMotion) {
    markers.forEach((m) => m.classList.add('is-lit'));
    return;
  }

  // kad Spline traka menja SVG (desktop): orkestrirani ulazak sekcije —
  // naslov (masked slide-up kao hero) → traka se otkriva sleva nadesno
  // (light-sweep maskom) → kolone izrastaju redom dok ih front prolazi.
  // Animiraju se samo transform/opacity/mask-position; maska se skida sa
  // canvasa čim odigra, pa posle ulaska nema trajnog render troška.
  if (!document.documentElement.classList.contains('no-spline')) {
    const scene = document.querySelector('.timeline-scene');
    const h2Line = document.querySelector('#process h2 .reveal-line');

    // mekana ivica sweep-a: gradijent 3x širine elementa, pomera se samo
    // mask-position (100% → 0% = front putuje sleva nadesno)
    const GRAD = 'linear-gradient(90deg, #000 35%, transparent 65%)';
    const MASK_PROPS =
      'webkitMaskImage,maskImage,webkitMaskSize,maskSize,' +
      'webkitMaskRepeat,maskRepeat,webkitMaskPosition,maskPosition';
    gsap.set(scene, {
      webkitMaskImage: GRAD,
      maskImage: GRAD,
      webkitMaskSize: '300% 100%',
      maskSize: '300% 100%',
      webkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      webkitMaskPosition: '100% 0%',
      maskPosition: '100% 0%',
    });
    if (h2Line) gsap.set(h2Line, { yPercent: 130 });
    gsap.set(markers, { y: 24, autoAlpha: 0 });

    const tl = gsap.timeline({
      scrollTrigger: { trigger: '#process', start: 'top 60%' },
    });
    if (h2Line) {
      tl.to(h2Line, { yPercent: 0, duration: 0.9, ease: 'power4.out' }, 0);
    }
    tl.to(
      scene,
      {
        webkitMaskPosition: '0% 0%',
        maskPosition: '0% 0%',
        duration: 1.6,
        ease: 'power2.inOut',
        onComplete: () => gsap.set(scene, { clearProps: MASK_PROPS }),
      },
      0.4,
    );
    markers.forEach((marker, i) => {
      tl.to(
        marker,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.5,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        },
        0.7 + i * 0.22,
      );
      tl.add(() => marker.classList.add('is-lit'), 0.9 + i * 0.22);
    });
    return;
  }

  const ticks = buildTicks(svg, markers);

  const length = path.getTotalLength();
  gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
  gsap.set(ticks, { opacity: 0 });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: '#process', start: 'top 60%' },
  });

  // naslov je izgubio generički data-reveal (desktop grana ga vozi kroz
  // svoju koreografiju) — SVG fallback dobija isti masked slide-up
  const fallbackH2 = document.querySelector('#process h2 .reveal-line');
  if (fallbackH2) {
    tl.from(
      fallbackH2,
      { yPercent: 130, duration: 0.9, ease: 'power4.out' },
      0,
    );
  }

  const DRAW_S = 1.6;
  tl.to(path, { strokeDashoffset: 0, duration: DRAW_S, ease: 'power2.inOut' });

  ticks.forEach((tick) => {
    const progress = Number(tick.dataset.x) / 1200;
    tl.to(
      tick,
      { opacity: 1, duration: 0.25 },
      DRAW_S * invPower2InOut(progress),
    );
  });

  markers.forEach((marker, i) => {
    tl.add(() => marker.classList.add('is-lit'), 0.2 + i * 0.32);
  });
}
