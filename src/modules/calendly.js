// Calendly inline embed — lazy-loaded: widget.js se povlači tek kad
// #final-cta priđe viewportu, da ne pokvari brzi početni load. Kalendar se
// montira u .calendly-slot, brendiran kroz URL param-e (dark + lime).
// Ako skript ne stigne (mreža), slot ostaje a .cta-fallback (email) nosi
// konverziju — degradira gracefully.

// Calendly event link (jedino mesto za izmenu ako se promeni nalog/event)
const CALENDLY_URL = 'https://calendly.com/nemanjacvetojevic/30min';
// NAPOMENA o dark izgledu: Calendly-jevi color param-i (background_color/
// text_color/primary_color) rade SAMO na plaćenom planu. Na besplatnom se
// ignorišu, pa dark postižemo CSS invert-filterom na iframe-u (final-cta.css).
// AKO PREĐEŠ NA PLAĆENI: skini invert filter (final-cta.css .calendly-slot
// iframe) i ovde dodaj color param-e — dobićeš native dark + lime akcente.
const BRAND_PARAMS = 'hide_gdpr_banner=1';
const WIDGET_JS = 'https://assets.calendly.com/assets/external/widget.js';
const WIDGET_CSS = 'https://assets.calendly.com/assets/external/widget.css';

// jednokratno učitavanje skripte (+ njenog CSS-a); vraća isti promise
let scriptPromise = null;
function loadWidgetScript() {
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${WIDGET_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = WIDGET_CSS;
      document.head.appendChild(link);
    }
    const s = document.createElement('script');
    s.src = WIDGET_JS;
    s.async = true;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export function initCalendly() {
  const section = document.getElementById('final-cta');
  const slot = document.querySelector('.calendly-slot');
  if (!section || !slot) return;

  let mounted = false;
  const mount = async () => {
    if (mounted) return;
    mounted = true;
    try {
      await loadWidgetScript();
    } catch {
      mounted = false; // dozvoli ponovni pokušaj pri sledećem ulasku u kadar
      return;
    }
    if (!window.Calendly) {
      mounted = false;
      return;
    }
    slot.textContent = ''; // skini "Loading…" placeholder
    slot.classList.add('is-loaded');
    window.Calendly.initInlineWidget({
      url: `${CALENDLY_URL}?${BRAND_PARAMS}`,
      parentElement: slot,
    });
  };

  // lazy: montiraj tek kad se sekcija približi (rootMargin) — pa raskini IO
  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        mount();
        io.disconnect();
      }
    },
    { rootMargin: '400px' },
  );
  io.observe(section);
}
