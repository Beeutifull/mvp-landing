import { rem } from './lib.js';
import gsap from 'gsap';
import { heroBridge } from '../spline.js';

// izlaz hero sekcije: copy blokovi nagore + ogledalo Spline intro-a.
// Vidljivi "enter" scene = rampa svetla (Sphere scale 30% → 100%,
// JS-vođena u spline.js) uz play() timeline-a — pa je ogledalo: svetlo
// se prigušuje nazad na 30% (pruge se gase obrnuto od paljenja), zatim
// canvas izbledi i sekcija ode prazna. Svetlo se vozi preko proxy
// vrednosti + heroBridge (scena stiže async posle load-a; dok je nema,
// onUpdate ćuti). Fade ide na canvas, ne na #hero-spline — container
// ima CSS transition na opacity koja bi glačala scrub.
function buildHeroExit() {
  const els = gsap.utils.toArray('#hero .hero-copy > *');

  const light = { k: 1 };
  const tl = gsap.timeline();
  tl.fromTo(
    els,
    { y: 0, autoAlpha: 1 },
    {
      y: rem(-70),
      autoAlpha: 0,
      ease: 'power2.in',
      stagger: 0.15,
      immediateRender: false,
    },
    0,
  );
  tl.to(
    light,
    {
      k: 0.3,
      duration: 0.9,
      ease: 'power2.in',
      onStart: () => {
        heroBridge.cancelRamp = true;
      },
      onUpdate: () => {
        const { sphere, base } = heroBridge;
        if (!sphere || !base) return;
        sphere.scale.x = base.x * light.k;
        sphere.scale.y = base.y * light.k;
        sphere.scale.z = base.z * light.k;
      },
    },
    0.2,
  );
  // canvas stiže async posle load-a — ne može biti GSAP target pri
  // građenju timeline-a, pa fade ide preko proxy vrednosti
  const fade = { o: 1 };
  tl.to(
    fade,
    {
      o: 0,
      duration: 0.45,
      ease: 'none',
      onUpdate: () => {
        const c = document.querySelector('#hero-spline canvas');
        if (c) c.style.opacity = fade.o;
      },
    },
    0.8,
  );
  return tl;
}

export const heroPin = {
  section: '#hero',
  // hero nema pojavu (intro na load-u u reveal.js) ni hold — ceo pin
  // je izlaz; produžen da ogledalo svetla ima prostora posle copy-ja
  end: '+=70%',
  exit: buildHeroExit,
};
