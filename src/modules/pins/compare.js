import gsap from 'gsap';
import { labelReveal, openWipe, rem, DEPTH_SCALE } from './lib.js';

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

  // naslov: wipe (clip sleva nadesno) — treći različit downbeat u nizu
  const head = openWipe(sec.querySelector('h2'));

  const tl = gsap.timeline().add(labelReveal(label), 0);
  tl.add(head.tl, 0.3);

  mathLines.forEach((line, i) => {
    const terms = gsap.utils.toArray(line.children);
    gsap.set(terms, {
      display: 'inline-block',
      autoAlpha: 0,
      y: rem(14),
      scale: DEPTH_SCALE,
      transformOrigin: '0% 50%',
    });

    const at = 0.7 + i * 0.6;
    tl.to(
      terms,
      {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: 0.35,
        ease: 'power2.out',
        stagger: 0.18,
      },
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

  return { tl };
}

export const comparePin = {
  section: '#compare',
  // asimetrija: pažljiv "izračunavajući" ulaz, ali brz samouveren izlaz
  // (default quickExit preko targets) umesto rewind-a kolona/jednačina
  targets: '.container > *',
  end: '+=140%',
  enter: buildCompareEnter,
  hold: 0.4,
};
