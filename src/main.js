import '@fontsource-variable/sora';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections/hero.css';
import './styles/sections/hero3d.css';
import './styles/sections/video.css';
import './styles/sections/problem.css';
import './styles/sections/package.css';
import './styles/sections/process.css';
import './styles/sections/comparison.css';
import './styles/sections/about.css';
import './styles/sections/faq.css';
import './styles/sections/final-cta.css';
import './styles/chrome.css';
import './styles/cursor.css';
import { initNav } from './modules/nav.js';
import { initMotion, prefersReducedMotion, isDesktop } from './modules/motion.js';
import { initReveals } from './modules/reveal.js';
import { initCursor } from './modules/cursor.js';
import { initTimeline } from './modules/timeline.js';
import { initCiCard } from './modules/ci-card.js';
import { initTilt } from './modules/tilt.js';
import { initMarquee } from './modules/marquee.js';
import { initFaq } from './modules/faq.js';
import { initBackground } from './modules/background.js';

// WebGL pozadina se diže odmah — ona JE izgled stranice
const bgCanvas = document.querySelector('.bg-canvas');
if (bgCanvas) {
  const ok = initBackground(bgCanvas, {
    animate: !prefersReducedMotion && isDesktop,
  });
  if (!ok) document.documentElement.classList.add('no-webgl');
}

initNav();
initMotion();
initReveals();
initCursor();
initTimeline();
initCiCard();
initTilt();
initMarquee();
initFaq();

const hero3dEl = document.getElementById('hero-3d');
if (hero3dEl) {
  if (prefersReducedMotion || !isDesktop) {
    hero3dEl.classList.add('is-static');
  } else {
    window.addEventListener(
      'load',
      () => import('./modules/hero3d.js').then((m) => m.default(hero3dEl)),
      { once: true },
    );
  }
}
