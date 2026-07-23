import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initFaq() {
  const items = [...document.querySelectorAll('.faq-item')];

  const setState = (item, open, animate) => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    item.querySelector('.faq-icon').textContent = open ? '[−]' : '[+]';
    q.setAttribute('aria-expanded', String(open));
    // zatvoren odgovor van a11y stabla — inače čitač ekrana čita SVE
    // odgovore bez obzira na aria-expanded (height:0 ga ne skriva od AT)
    a.inert = !open;
    a.setAttribute('aria-hidden', String(!open));
    if (!animate || prefersReducedMotion) {
      gsap.killTweensOf(a);
      a.style.height = open ? 'auto' : '0';
      return;
    }
    gsap.to(a, {
      height: open ? 'auto' : 0,
      duration: 0.45,
      ease: 'power2.inOut',
    });
  };

  // prvo pitanje otvoreno od starta — poziv na interakciju i dokaz da su
  // odgovori kratki; bez animacije, ovo je početno stanje a ne događaj
  if (items[0]) setState(items[0], true, false);

  items.forEach((item) => {
    item.querySelector('.faq-q').addEventListener('click', () => {
      const isOpen =
        item.querySelector('.faq-q').getAttribute('aria-expanded') === 'true';
      // jedan po jedan: otvaranje novog zatvara prethodno otvoren item
      if (!isOpen) {
        items
          .filter(
            (other) =>
              other !== item &&
              other.querySelector('.faq-q').getAttribute('aria-expanded') ===
                'true',
          )
          .forEach((other) => setState(other, false, true));
      }
      setState(item, !isOpen, true);
    });
  });
}
