// "What's not included" modal — sadržaj je izmešten iz package sekcije da
// ona stane u viewport; otvara ga tekstualni link ispod bento grida.
// Zatvaranje: Close dugme, klik na backdrop, Escape. Dok je otvoren, Lenis
// se pauzira (inače bi wheel i dalje skrolovao stranicu ispod modala).

import { lenis } from './motion.js';

export function initModal() {
  const modal = document.getElementById('not-included-modal');
  const trigger = document.querySelector('.not-included-link');
  if (!modal || !trigger) return;

  const closeBtn = modal.querySelector('.modal-close');
  let lastFocused = null;
  let closeTimer = null;

  const open = () => {
    // mouse klik ne fokusira dugme u svim browserima — fallback na trigger
    // da fokus po zatvaranju uvek ima smisleno odredište
    lastFocused =
      document.activeElement && document.activeElement !== document.body
        ? document.activeElement
        : trigger;
    clearTimeout(closeTimer);
    modal.hidden = false;
    // reflow pre .is-open — bez njega browser spoji unhide i klasu u isti
    // frejm pa tranzicije (koreografija otvaranja) uopšte ne odigraju
    void modal.offsetHeight;
    modal.classList.add('is-open');
    if (lenis) lenis.stop();
    closeBtn.focus();
    document.addEventListener('keydown', onKeydown);
  };

  const close = () => {
    // skidanje .is-open pušta obrnutu koreografiju (bazne tranzicije:
    // sadržaj → panel → backdrop); display: none tek kad ona odigra
    modal.classList.remove('is-open');
    closeTimer = setTimeout(() => {
      modal.hidden = true;
    }, 1000);
    if (lenis) lenis.start();
    document.removeEventListener('keydown', onKeydown);
    if (lastFocused) lastFocused.focus();
  };

  const onKeydown = (e) => {
    if (e.key === 'Escape') close();
  };

  trigger.addEventListener('click', open);
  modal.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', close);
  });
}
