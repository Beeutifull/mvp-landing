import gsap from 'gsap';
import { labelReveal, labelCollapse, splitLines, rem } from './lib.js';

// faq: levi intro kaskadom (label uvertira → naslov masked lines → sub →
// CTA bracket link mini spread-om), a desni akordeon se "linira" na
// stranicu: svaki red se otkriva clip-wipe-om sleva nadesno (linija
// razdelnika se iscrta sa frontom, pitanje izroni ispod nje), pa mu [+]
// ikonica iskoči kao interpunkcija — sekvencijalno od vrha. Akordeon
// ostaje interaktivan tokom hold-a (faq.js drži klikove).
function buildFaqEnter() {
  const sec = document.querySelector('#faq');
  if (!sec) return null;

  const label = sec.querySelector('.faq-label .label');
  const sub = sec.querySelector('.faq-sub');
  const cta = sec.querySelector('.faq-cta .label');
  const items = gsap.utils.toArray('#faq .faq-item');

  const split = splitLines(sec.querySelector('h2'), 'faq-line');

  gsap.set(sub, { autoAlpha: 0, y: rem(14) });
  gsap.set(cta, { autoAlpha: 0, '--label-spread': 0 });

  const tl = gsap.timeline().add(labelReveal(label), 0);
  tl.to(
    split.lines,
    { yPercent: 0, duration: 1.0, ease: 'power4.out', stagger: 0.13 },
    0.3,
  );
  tl.to(sub, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.9);
  tl.to(cta, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 1.7);
  tl.to(cta, { '--label-spread': 1, duration: 0.4, ease: 'power2.inOut' }, 1.75);

  items.forEach((item, i) => {
    const icon = item.querySelector('.faq-icon');
    gsap.set(item, { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(icon, { display: 'inline-block', scale: 0 });

    const at = 0.8 + i * 0.26;
    tl.to(
      item,
      { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'power2.inOut' },
      at,
    );
    tl.to(
      icon,
      { scale: 1, duration: 0.35, ease: 'back.out(2.5)' },
      at + 0.4,
    );
  });

  return { tl, cleanup: () => split.revert() };
}

// izlaz faq sekcije — rewind: redovi akordeona se zatvaraju wipe-om
// unazad (front zdesna nalevo) obrnutim redom odozdo, pa levi stub:
// CTA se sklopi, sub ode, naslov nazad u maske, label kolaps.
function buildFaqExit() {
  const sec = document.querySelector('#faq');
  if (!sec) return gsap.timeline();

  const label = sec.querySelector('.faq-label .label');
  const sub = sec.querySelector('.faq-sub');
  const cta = sec.querySelector('.faq-cta .label');
  const items = gsap.utils.toArray('#faq .faq-item').reverse();

  const tl = gsap.timeline();
  items.forEach((item, i) => {
    tl.to(
      item,
      { clipPath: 'inset(0 100% 0 0)', duration: 0.4, ease: 'power2.inOut' },
      i * 0.14,
    );
  });
  tl.to(cta, { '--label-spread': 0, duration: 0.3, ease: 'power2.inOut' }, 0.8);
  tl.to(cta, { autoAlpha: 0, duration: 0.2, ease: 'none' }, 1.0);
  tl.to(sub, { autoAlpha: 0, y: rem(14), duration: 0.35, ease: 'power2.in' }, 0.95);
  tl.to(
    sec.querySelectorAll('.faq-line'),
    { yPercent: 130, duration: 0.55, ease: 'power3.in' },
    1.1,
  );
  labelCollapse(tl, label, 1.3);
  return tl;
}

export const faqPin = {
  section: '#faq',
  end: '+=170%',
  enter: buildFaqEnter,
  hold: 0.5,
  exit: buildFaqExit,
};
