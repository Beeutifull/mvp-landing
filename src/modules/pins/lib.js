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
    .to(
      label,
      { '--label-spread': 1, duration: 0.55, ease: 'power2.inOut' },
      0.1,
    )
    .to(text, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.5);
}

// obrnuta uvertira za rewind izlaze: tekst ode, zagradice se skupe u
// sredinu, pa label nestane. Upisuje korake u prosleđeni timeline od
// pozicije `at` (ukupno traje ~0.75).
export function labelCollapse(tl, label, at) {
  const text = label.querySelector('span');
  tl.to(
    text,
    { autoAlpha: 0, y: rem(8), duration: 0.3, ease: 'power2.in' },
    at,
  );
  tl.to(
    label,
    { '--label-spread': 0, duration: 0.45, ease: 'power2.inOut' },
    at + 0.1,
  );
  tl.to(label, { autoAlpha: 0, duration: 0.25, ease: 'none' }, at + 0.5);
  return tl;
}

// ── Motion sistem (Faza 0) ───────────────────────────────────────────
// Jedan vokabular za sve sekcije: variramo KOJI arhetip nosi dolazak
// naslova (da downbeat ne bude isti 9×), ali easing/trajanje crpe iz
// istog seta — pa ceo sajt zvuči kao jedan instrument, ne kao 9 različitih.
export const EASE = {
  enter: 'power4.out', // pažljiv, crafted ulazak
  exit: 'power2.in', // samouveren, brz izlazak
  soft: 'power2.inOut',
  pop: 'back.out(1.6)',
};
export const DUR = { line: 1.0, head: 0.9, content: 0.5, exit: 0.5 };

// depth cue: sadržaj stiže blago "udaljen" (scale < 1) pa se primakne —
// dimenzionalnost bez blur-a (blur je skup na 4K kompoziciji, izbegavamo).
export const DEPTH_SCALE = 0.965;

// ── Arhetipovi dolaska naslova ────────────────────────────────────────
// Svaki vraća { tl, cleanup? } da se doda u sekcijski timeline na poziciju.
// Sekcije biraju RAZLIČITE da dve uzastopne ne otvaraju isto.

// rise: masked slide-up (potpis; čuvamo ga za ključne sekcije)
export function openRise(el, linesClass) {
  const split = splitLines(el, linesClass);
  const tl = gsap.timeline().to(split.lines, {
    yPercent: 0,
    duration: DUR.line,
    ease: EASE.enter,
    stagger: 0.15,
  });
  return { tl, split, cleanup: () => split.revert() };
}

// converge: ceo naslov iz blage daljine (scale + fade + mali y) — depth
export function openConverge(el, opts = {}) {
  gsap.set(el, {
    autoAlpha: 0,
    scale: DEPTH_SCALE,
    y: rem(opts.y ?? 14),
    transformOrigin: '0% 50%',
  });
  const tl = gsap.timeline().to(el, {
    autoAlpha: 1,
    scale: 1,
    y: 0,
    duration: opts.duration ?? DUR.head,
    ease: EASE.enter,
  });
  return { tl };
}

// wipe: naslov se otkriva clip-om sleva nadesno (motiv kartica/akordeona)
export function openWipe(el, opts = {}) {
  gsap.set(el, { clipPath: 'inset(0 100% 0 0)' });
  const tl = gsap.timeline().to(el, {
    clipPath: 'inset(0 0% 0 0)',
    duration: opts.duration ?? DUR.head,
    ease: EASE.soft,
  });
  return { tl };
}

// ── Brzi, samouveren izlaz (Faza 2) ───────────────────────────────────
// Zamena za razrađene rewind-ove: sav sadržaj se podigne i izbledi u
// tesnom stagger-u. Kraće trajanje = manji udeo scrub-a = manje skrola
// potrošenog na rastavljanje. Reverzibilno (fromTo + immediateRender:false).
export function quickExit(targets, opts = {}) {
  const els = gsap.utils.toArray(targets);
  const tl = gsap.timeline();
  if (els.length) {
    tl.fromTo(
      els,
      { y: 0, autoAlpha: 1 },
      {
        y: rem(opts.y ?? -56),
        autoAlpha: 0,
        duration: opts.duration ?? DUR.exit,
        ease: EASE.exit,
        stagger: opts.stagger ?? 0.07,
        immediateRender: false,
      },
    );
  }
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
