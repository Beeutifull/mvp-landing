import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
).matches;

export const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

gsap.registerPlugin(ScrollTrigger);

// deljena referenca — modal preko nje pauzira smooth scroll dok je otvoren
export let lenis = null;

export function initMotion() {
  if (prefersReducedMotion) return null;

  // dva profila skrola: točkić miša šalje krupne diskretne skokove
  // (~100-120px po zupcu) pa scrub koreografije preskaču pola faze po
  // flick-u — njemu treba manji multiplier + više inercije. Trackpad
  // daje kontinuiran mlaz sitnih delti i najbolje radi sa defaultima.
  const PROFILE = {
    mouse: { lerp: 0.065, wheelMultiplier: 0.55 },
    trackpad: { lerp: 0.1, wheelMultiplier: 1 },
  };

  lenis = new Lenis({ ...PROFILE.trackpad });
  window.__lenis = lenis; // debug pristup, isti obrazac kao slot._app

  // prepoznavanje ulaza po potpisu delte: browser ne govori koji je
  // uređaj. Miš = deltaMode LINE (Firefox) ili krupna CELOBROJNA
  // vertikalna delta bez horizontalne komponente; trackpad = sitne,
  // često razlomljene delte. Pogrešna klasifikacija (brz trackpad flick
  // ume da liči na zubac) košta jedan event i ispravi se na sledećem.
  // capture faza: profil se upiše PRE nego što Lenis obradi isti event.
  window.addEventListener(
    'wheel',
    (e) => {
      const isMouse =
        e.deltaMode !== 0 ||
        (Math.abs(e.deltaY) >= 80 &&
          Number.isInteger(e.deltaY) &&
          e.deltaX === 0);
      const p = isMouse ? PROFILE.mouse : PROFILE.trackpad;
      lenis.options.wheelMultiplier = p.wheelMultiplier;
      lenis.options.lerp = p.lerp;
    },
    { capture: true, passive: true },
  );

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Faza 4 — ambijentalna paralaksa: depth sloj lagano drifta sa progresom
  // skrola (±90px preko cele stranice) → dubina + kontinuitet. quickTo je
  // jeftin (samo transform); inset -25% u CSS-u pokriva drift bez ivica.
  const ambient = document.querySelector('.ambient');
  if (ambient) {
    const yTo = gsap.quickTo(ambient, 'y', { duration: 0.6, ease: 'power2' });
    lenis.on('scroll', (e) => {
      const p = e.progress ?? (e.limit ? e.scroll / e.limit : 0);
      yTo((0.5 - p) * 180);
    });
  }

  document.fonts.ready.then(() => ScrollTrigger.refresh());

  return lenis;
}
