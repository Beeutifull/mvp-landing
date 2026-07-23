import gsap from 'gsap';
import { labelReveal, openConverge, rem } from './lib.js';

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

  // naslov: converge (scale+fade) — drugačiji downbeat od susednih sekcija
  const head = openConverge(sec.querySelector('h2'));

  gsap.set(sub, { autoAlpha: 0, y: rem(14) });
  gsap.set(cta, { autoAlpha: 0, '--label-spread': 0 });

  const tl = gsap.timeline().add(labelReveal(label), 0);
  tl.add(head.tl, 0.3);
  tl.to(sub, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.9);
  tl.to(cta, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 1.7);
  tl.to(
    cta,
    { '--label-spread': 1, duration: 0.4, ease: 'power2.inOut' },
    1.75,
  );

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
    tl.to(icon, { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }, at + 0.4);
  });

  return { tl };
}

export const faqPin = {
  section: '#faq',
  // INTERAKTIVNA: akordeon mora biti stabilan — bez pina/scrub-a. Ulaz se
  // odigra jednom kad sekcija uđe u kadar (vidi pin.js interactive granu).
  enter: buildFaqEnter,
  interactive: true,
};
