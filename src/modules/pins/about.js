import gsap from 'gsap';
import { labelReveal, splitLines, rem } from './lib.js';

// about: "viewfinder" — uglovi fotografije se pojave skupljeni u centru
// pa se rašire da uokvire prostor (ista mehanika kao label zagradice,
// u razmeri fotografije preko --photo-spread), okvir se materijalizuje
// (pozadina + tekst), caption uđe. Desna kolona prati sa malim
// zaostatkom: label uvertira → izjava masked lines → činjenice sa
// dijamantima → bracket linkovi koji se otvore svojim mini spread-om.
// NAPOMENA: kad stigne prava fotografija (img), njen fade dodati ovde.
function buildAboutEnter() {
  const sec = document.querySelector('#about');
  if (!sec) return null;

  const photo = sec.querySelector('.about-photo');
  const caption = sec.querySelector('.about-caption');
  const label = sec.querySelector('.about-label .label');
  const facts = gsap.utils.toArray('#about .about-facts li');
  const links = gsap.utils.toArray('#about .about-links .label');

  const split = splitLines(sec.querySelector('.about-statement'), 'about-line');

  gsap.set(photo, {
    autoAlpha: 0,
    '--photo-spread': 0,
    backgroundColor: 'rgba(255, 255, 255, 0)',
    // placeholder tekst ne sme da stoji u praznom okviru dok se uglovi
    // šire — boja ide iz transparentne
    color: 'rgba(0, 0, 0, 0)',
  });
  gsap.set(caption, { autoAlpha: 0, y: rem(10) });
  gsap.set(facts, { autoAlpha: 0, x: rem(-14) });
  gsap.set(links, { autoAlpha: 0, '--label-spread': 0 });

  const tl = gsap.timeline();
  // levi stub: viewfinder
  tl.to(photo, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 0);
  tl.to(
    photo,
    { '--photo-spread': 1, duration: 0.75, ease: 'power2.inOut' },
    0.15,
  );
  tl.to(
    photo,
    {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      color: 'rgba(160, 160, 160, 1)',
      duration: 0.5,
      ease: 'none',
    },
    0.55,
  );
  tl.to(
    caption,
    { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out' },
    0.95,
  );
  // desni stub, sa malim zaostatkom
  tl.add(labelReveal(label), 0.25);
  tl.to(
    split.lines,
    { yPercent: 0, duration: 1.0, ease: 'power4.out', stagger: 0.13 },
    0.55,
  );
  tl.to(
    facts,
    { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', stagger: 0.1 },
    1.25,
  );
  links.forEach((link, i) => {
    const at = 1.6 + i * 0.15;
    tl.to(link, { autoAlpha: 1, duration: 0.2, ease: 'none' }, at);
    tl.to(
      link,
      { '--label-spread': 1, duration: 0.4, ease: 'power2.inOut' },
      at + 0.05,
    );
  });

  return { tl, cleanup: () => split.revert() };
}

export const aboutPin = {
  section: '#about',
  // asimetrija: pažljiv viewfinder ulaz, ali brz samouveren izlaz (obe
  // kolone se podignu/izblede) umesto rewind-a viewfinder-a
  targets: '.container > *',
  end: '+=125%',
  enter: buildAboutEnter,
  hold: 0.4,
};
