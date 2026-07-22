import gsap from 'gsap';
import { labelReveal, labelCollapse, splitLines, rem } from './lib.js';

// compare: jednačine se "izračunavaju" — članovi ukucavaju jedan po
// jedan ($40–60k → − → $15k fixed → = → rezultat), a brojač u rezultatu
// odbroji do vrednosti čim se rezultat pojavi (real-time preko callback
// para kao is-lit: scrub unazad ga resetuje na 0 pa se računanje ponovi).
// Tabela se zatim gradi PO KOLONAMA u smeru čitanja poređenja: ME (lime
// ivica) → Typical agency → DIY, sa top→bottom stagger-om unutar kolone.
function buildCompareEnter() {
  const sec = document.querySelector('#compare');
  if (!sec) return null;

  const label = sec.querySelector('.compare-label .label');
  const mathLines = gsap.utils.toArray('#compare .math-line');
  const rows = gsap.utils.toArray('#compare .compare-table tr');
  const cols = [0, 1, 2].map((c) => rows.map((r) => r.children[c]));

  const split = splitLines(sec.querySelector('h2'), 'compare-h2-line');

  const tl = gsap.timeline().add(labelReveal(label), 0);
  tl.to(
    split.lines,
    { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.15 },
    0.3,
  );

  mathLines.forEach((line, i) => {
    const terms = gsap.utils.toArray(line.children);
    gsap.set(terms, { display: 'inline-block', autoAlpha: 0, y: rem(14) });

    const at = 0.7 + i * 0.6;
    tl.to(
      terms,
      { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', stagger: 0.18 },
      at,
    );

    // brojač: HTML nosi finalni tekst (no-JS/reduced-motion ga vide) —
    // resetuje se na 0 ovde, gde animacija stvarno postoji
    const count = line.querySelector('.count');
    if (count) {
      const to = Number(count.dataset.countTo);
      const prefix = count.dataset.countPrefix || '';
      count.textContent = prefix + '0';
      let run = null;
      tl.to(
        {},
        {
          duration: 0.01,
          onComplete: () => {
            const state = { v: 0 };
            run = gsap.to(state, {
              v: to,
              duration: 1.2,
              ease: 'power2.out',
              onUpdate: () => {
                count.textContent = prefix + Math.round(state.v);
              },
            });
          },
          onReverseComplete: () => {
            run?.kill();
            count.textContent = prefix + '0';
          },
        },
        at + 4 * 0.18 + 0.1,
      );
    }
  });

  // border-collapse crta ivice ćelija i kad su ćelije visibility:hidden,
  // pa bi skelet tabele "curio" pre kolona — omotač se zato pojavljuje
  // kao celina (okvir se nacrta, pa ga kolone pune)
  const scrollWrap = sec.querySelector('.compare-scroll');
  gsap.set(scrollWrap, { autoAlpha: 0 });
  tl.to(scrollWrap, { autoAlpha: 1, duration: 0.25, ease: 'none' }, 1.85);

  cols.forEach((cells, c) => {
    gsap.set(cells, { autoAlpha: 0, y: rem(16) });
    tl.to(
      cells,
      { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out', stagger: 0.08 },
      1.9 + c * 0.3,
    );
  });

  return { tl, cleanup: () => split.revert() };
}

// izlaz compare sekcije — rewind: kolone tabele se povlače obrnutim
// redom (DIY prva, ME sa lime ivicom poslednja), jednačine odlaze cele
// kao linije (druga pa prva), naslov nazad u masku, label se sklopi.
function buildCompareExit() {
  const sec = document.querySelector('#compare');
  if (!sec) return gsap.timeline();

  const label = sec.querySelector('.compare-label .label');
  const mathLines = gsap.utils.toArray('#compare .math-line').reverse();
  const rows = gsap.utils.toArray('#compare .compare-table tr');
  const cols = [2, 1, 0].map((c) => rows.map((r) => r.children[c]));

  const tl = gsap.timeline();
  cols.forEach((cells, c) => {
    tl.to(
      cells,
      { autoAlpha: 0, y: rem(-16), duration: 0.4, ease: 'power2.in', stagger: 0.06 },
      c * 0.25,
    );
  });
  // skelet (ivice) odlazi sa poslednjom kolonom — vidi napomenu u enteru
  tl.to(
    sec.querySelector('.compare-scroll'),
    { autoAlpha: 0, duration: 0.25, ease: 'none' },
    0.85,
  );
  mathLines.forEach((line, i) => {
    tl.to(
      line,
      { autoAlpha: 0, y: rem(-40), duration: 0.5, ease: 'power2.in' },
      0.5 + i * 0.15,
    );
  });
  tl.to(
    sec.querySelectorAll('.compare-h2-line'),
    { yPercent: 130, duration: 0.6, ease: 'power3.in' },
    0.9,
  );
  labelCollapse(tl, label, 1.15);
  return tl;
}

export const comparePin = {
  section: '#compare',
  end: '+=170%',
  enter: buildCompareEnter,
  hold: 0.4,
  exit: buildCompareExit,
};
