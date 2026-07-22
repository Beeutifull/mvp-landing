import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

// px vrednost provučena kroz UI skalu (rem sistem u tokens.css): na
// referenci 1512 vraća n, na većim ekranima raste istim faktorom kao
// CSS. Čita se pri build-u timeline-ova — resize usred sesije daje
// tačne ofsete posle reload-a (CSS reaguje odmah, JS pri sledećem
// build-u; prihvaćen kompromis).
export const rem = (n) =>
  (n * parseFloat(getComputedStyle(document.documentElement).fontSize)) / 10;

// label uvertira (zajednički potpis pinovanih sekcija): zagradice se
// pojave skupljene u sredini, razmaknu se da naprave mesto, pa tekst
// uđe u otvoren prostor. Vraća timeline fragment za tl.add(..., pos).
export function labelReveal(label) {
  const text = label.querySelector('span');
  gsap.set(label, { autoAlpha: 0, '--label-spread': 0 });
  gsap.set(text, { display: 'inline-block', autoAlpha: 0, y: rem(8) });
  return gsap
    .timeline()
    .to(label, { autoAlpha: 1, duration: 0.25, ease: 'power2.out' })
    .to(label, { '--label-spread': 1, duration: 0.55, ease: 'power2.inOut' }, 0.1)
    .to(text, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.5);
}

// obrnuta uvertira za rewind izlaze: tekst ode, zagradice se skupe u
// sredinu, pa label nestane. Upisuje korake u prosleđeni timeline od
// pozicije `at` (ukupno traje ~0.75).
export function labelCollapse(tl, label, at) {
  const text = label.querySelector('span');
  tl.to(text, { autoAlpha: 0, y: rem(8), duration: 0.3, ease: 'power2.in' }, at);
  tl.to(label, { '--label-spread': 0, duration: 0.45, ease: 'power2.inOut' }, at + 0.1);
  tl.to(label, { autoAlpha: 0, duration: 0.25, ease: 'none' }, at + 0.5);
  return tl;
}

// masked slide-up priprema naslova: SplitText seče linije u runtime-u
// (h2 se prelama prirodno), maske klipuju, linije čekaju ispod (130%).
// linesClass daje izlaznim builderima selektor do samih linija (mask
// omotači ne smeju da se zakače — dupli translate).
// SplitText ostaje isečen dok god pin postoji (scrub mora u svakom
// trenutku da može unazad, kao trajne maske hero naslova) — revert ide
// kroz cleanup tek kad matchMedia uslov padne.
export function splitLines(el, linesClass) {
  const split = new SplitText(el, {
    type: 'lines',
    mask: 'lines',
    ...(linesClass ? { linesClass } : {}),
  });
  gsap.set(split.lines, { yPercent: 130 });
  return split;
}
