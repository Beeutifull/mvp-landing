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

  lenis = new Lenis({ lerp: 0.1 });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  document.fonts.ready.then(() => ScrollTrigger.refresh());

  return lenis;
}
