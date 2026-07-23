// "What's not included" modal — sadržaj je izmešten iz package sekcije da
// ona stane u viewport; otvara ga tekstualni link ispod bento grida.
// Zatvaranje: Close dugme, klik na backdrop, Escape. Dok je otvoren, Lenis
// se pauzira (inače bi wheel i dalje skrolovao stranicu ispod modala) i
// fokus je zarobljen unutar modala (aria-modal + Tab trap).

import { lenis } from './motion.js';

export function initModal() {
  const modal = document.getElementById('not-included-modal');
  const trigger = document.querySelector('.not-included-link');
  if (!modal || !trigger) return;

  const closeBtn = modal.querySelector('.modal-close');
  const backdrop = modal.querySelector('.modal-backdrop');
  let lastFocused = null;
  let closeTimer = null;

  // sakrij modal iz DOM toka tek kad koreografija zatvaranja odigra —
  // ali samo ako u međuvremenu nije ponovo otvoren
  const finalize = () => {
    clearTimeout(closeTimer);
    if (!modal.classList.contains('is-open')) modal.hidden = true;
  };

  const focusable = () =>
    [
      ...modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ].filter((el) => !el.disabled && el.offsetParent !== null);

  const onKeydown = (e) => {
    if (e.key === 'Escape') {
      close();
      return;
    }
    // focus trap: Tab/Shift+Tab kruže unutar modala (ne beže na pozadinu)
    if (e.key !== 'Tab') return;
    const list = focusable();
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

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
    // sadržaj → panel → backdrop). display: none tek kad ona odigra —
    // backdrop je poslednji (najduži) transition, pa čekamo njegov kraj.
    modal.classList.remove('is-open');
    clearTimeout(closeTimer);
    // transitionend je pouzdan kad tranzicije postoje; fallback timer hvata
    // reduced-motion (transition: none → event ne okida) i propuštene evente
    backdrop.addEventListener('transitionend', finalize, { once: true });
    closeTimer = setTimeout(finalize, 1200);
    if (lenis) lenis.start();
    document.removeEventListener('keydown', onKeydown);
    if (lastFocused) lastFocused.focus();
  };

  trigger.addEventListener('click', open);
  modal.querySelectorAll('[data-modal-close]').forEach((el) => {
    el.addEventListener('click', close);
  });
}
