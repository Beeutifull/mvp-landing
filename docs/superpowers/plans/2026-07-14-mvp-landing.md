# MVP Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Single-page konverziona stranica za "The MVP Package" ($15,000 / 21 days) sa kompletnim flammini.design vizuelnim identitetom, čiji je jedini cilj da founder zakaže 30-min poziv.

**Architecture:** Vanilla HTML/CSS/JS na Vite-u. Sav sadržaj je semantički HTML u `index.html` (radi bez JS-a); motion sloj (Lenis, GSAP, custom cursor) i Three.js 3D hero se inicijalizuju iz `src/main.js`, pri čemu se Three.js lazy-loaduje posle `load` eventa. Dark/light režimi preko `data-theme` atributa na `<section>` i CSS custom properties.

**Tech Stack:** Vite 6, GSAP 3 (+ScrollTrigger), Lenis, Three.js, @fontsource-variable/sora, @fontsource/jetbrains-mono, Cloudflare Pages.

## Global Constraints

- Boje — dark: bg `#050505`, text `#FFFFFF`, accent `#BDFF00`, muted `#767676`; light: bg `#F2F3EE`, text `#0A0A0A`, accent `#9BD400`, muted `#6B6E64` (spec §2, verbatim).
- Fontovi: Sora Variable (display+body), JetBrains Mono (labele/mono) — self-hosted preko @fontsource, bez external request-ova.
- Hero H1: `clamp(48px, 8vw, 96px)`; body 18–20px; mono labele 13–14px uppercase.
- Sav copy na engleskom, tačno kako piše u spec §4 — ne parafrazirati.
- `prefers-reduced-motion: reduce` gasi SVE animacije; sadržaj vidljiv odmah.
- Mobile <1024px: bez custom cursora, bez mouse-tilt-a, 3D zamenjen statičnom slikom.
- JS budžet < 250KB gzip; Three.js isključivo kroz `import()` posle `load` eventa.
- Placeholderi (Calendly, Loom, foto, brend-ime, LinkedIn/GitHub) idu kao vidljivi `[PLACEHOLDER: …]` blokovi — nikad izmišljeni linkovi.
- Verifikacija je browser-bazirana (dev server + screenshot) — projekat nema test framework (YAGNI za statičnu stranicu); svaki task se završava `npm run build` bez grešaka.
- Commit posle svakog taska, poruke na engleskom, `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.

---

### Task 1: Scaffold projekta + design tokeni

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.js`, `src/styles/tokens.css`, `src/styles/base.css`, `.gitignore`

**Interfaces:**
- Produces: CSS custom properties `--bg`, `--text`, `--accent`, `--muted`, `--font-display`, `--font-mono` (koriste ih SVI kasniji taskovi); `section[data-theme="dark"|"light"]` konvencija; `src/main.js` kao jedina JS ulazna tačka.

- [ ] **Step 1: Init projekta i dependency-ji**

```bash
cd /Users/nemanjacvetojevic/Desktop/mvp-landing
npm init -y
npm install vite gsap lenis three @fontsource-variable/sora @fontsource/jetbrains-mono
npm pkg set scripts.dev="vite" scripts.build="vite build" scripts.preview="vite preview" type="module"
printf 'node_modules\ndist\n.DS_Store\n' > .gitignore
```

- [ ] **Step 2: `vite.config.js`**

```js
import { defineConfig } from 'vite';

export default defineConfig({
  build: { target: 'es2020' },
});
```

- [ ] **Step 3: `src/styles/tokens.css`**

```css
:root {
  --font-display: 'Sora Variable', sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  --dark-bg: #050505;
  --dark-text: #ffffff;
  --dark-accent: #bdff00;
  --dark-muted: #767676;

  --light-bg: #f2f3ee;
  --light-text: #0a0a0a;
  --light-accent: #9bd400;
  --light-muted: #6b6e64;

  --step-h1: clamp(48px, 8vw, 96px);
  --step-h2: clamp(36px, 5.5vw, 72px);
  --step-body: clamp(18px, 1.4vw, 20px);
  --step-label: 13px;

  --space-section: clamp(96px, 12vw, 180px);
  --space-gutter: clamp(20px, 4vw, 64px);
}

[data-theme='dark'] {
  --bg: var(--dark-bg);
  --text: var(--dark-text);
  --accent: var(--dark-accent);
  --muted: var(--dark-muted);
}

[data-theme='light'] {
  --bg: var(--light-bg);
  --text: var(--light-text);
  --accent: var(--light-accent);
  --muted: var(--light-muted);
}
```

- [ ] **Step 4: `src/styles/base.css`**

```css
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  scroll-behavior: auto; /* Lenis preuzima */
}

body {
  font-family: var(--font-display);
  font-size: var(--step-body);
  line-height: 1.6;
  background: var(--dark-bg);
  color: var(--dark-text);
}

section {
  background: var(--bg);
  color: var(--text);
  padding: var(--space-section) var(--space-gutter);
  position: relative;
}

img,
svg,
video,
iframe {
  max-width: 100%;
  display: block;
}

a {
  color: inherit;
}

h1,
h2,
h3 {
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.mono {
  font-family: var(--font-mono);
  font-size: var(--step-label);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.container {
  max-width: 1320px;
  margin-inline: auto;
}

/* corner-bracket label — signature element #1 */
.label {
  font-family: var(--font-mono);
  font-size: var(--step-label);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent);
  display: inline-block;
  position: relative;
  padding: 6px 12px;
}

.label::before,
.label::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  border: 1px solid var(--accent);
}

.label::before {
  top: 0;
  left: 0;
  border-right: none;
  border-bottom: none;
}

.label::after {
  bottom: 0;
  right: 0;
  border-left: none;
  border-top: none;
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [ ] **Step 5: Skeleton `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>A production-grade MVP in 21 days</title>
    <meta
      name="description"
      content="Your prototype is your spec. Fixed price: $15,000. Fixed scope. You own the repo from day one."
    />
  </head>
  <body>
    <main id="main"></main>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

- [ ] **Step 6: `src/main.js` (samo stilovi i fontovi za sada)**

```js
import '@fontsource-variable/sora';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/700.css';
import './styles/tokens.css';
import './styles/base.css';
```

- [ ] **Step 7: Verifikacija**

Run: `npm run build`
Expected: `✓ built in …` bez grešaka. Zatim `npm run dev` — stranica se učitava, crna pozadina.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: scaffold Vite project with design tokens and base styles

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 2: HERO sekcija (markup + stil + grainy glow)

**Files:**
- Modify: `index.html` (unutar `<main>`)
- Create: `src/styles/sections/hero.css`
- Modify: `src/main.js` (import CSS-a)

**Interfaces:**
- Consumes: `.label`, `.mono`, tokeni iz Task 1.
- Produces: `<section id="hero" data-theme="dark">`; `#hero-3d` prazan div u koji Task 8 montira Three.js canvas; `.glow-edges` klasa za grainy glow (koristi je i Task 10 za FINAL CTA).

- [ ] **Step 1: Hero markup u `index.html`**

```html
<section id="hero" data-theme="dark" class="glow-edges">
  <div class="container hero-grid">
    <div class="hero-copy">
      <span class="label" data-reveal>Hero</span>
      <h1 data-reveal>A production-grade MVP in 21 days.</h1>
      <p class="hero-sub" data-reveal>
        Your prototype is your spec. Fixed price: $15,000. Fixed scope. You own
        the repo from day one.
      </p>
      <p class="mono hero-trust" data-reveal>
        fixed scope &middot; repo yours from day 1 &middot; 50/50 payment
      </p>
      <a class="btn-cta" href="#final-cta" data-reveal>Book a 30-min intro call</a>
    </div>
    <div class="hero-visual">
      <div id="hero-3d" aria-hidden="true"></div>
    </div>
  </div>
</section>
```

- [ ] **Step 2: `src/styles/sections/hero.css`**

```css
#hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: var(--space-gutter);
  align-items: center;
  width: 100%;
}

.hero-copy h1 {
  font-size: var(--step-h1);
  margin: 24px 0;
}

.hero-sub {
  max-width: 48ch;
  color: var(--muted);
  margin-bottom: 20px;
}

.hero-trust {
  color: var(--accent);
  margin-bottom: 40px;
}

.btn-cta {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 15px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  text-decoration: none;
  color: #050505;
  background: var(--accent);
  padding: 18px 36px;
  border-radius: 4px;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.btn-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 32px rgba(189, 255, 0, 0.45);
}

#hero-3d {
  aspect-ratio: 1;
  width: 100%;
}

/* grainy lime glow sa ivica — signature element #4 */
.glow-edges::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(60% 40% at 0% 50%, rgba(189, 255, 0, 0.16), transparent 70%),
    radial-gradient(50% 35% at 100% 20%, rgba(189, 255, 0, 0.1), transparent 70%);
}

.glow-edges::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.35;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.22'/%3E%3C/svg%3E");
  mix-blend-mode: overlay;
}

@media (max-width: 1023px) {
  .hero-grid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 3: Import u `main.js`**

```js
import './styles/sections/hero.css';
```

- [ ] **Step 4: Verifikacija**

Run: `npm run dev`, screenshot preko Chrome DevTools.
Expected: crn hero, lime glow sa leve ivice sa vidljivim grainom, H1 ~96px, lime CTA dugme, bracket okvir oko "HERO" labele.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: hero section with grainy edge glow and CTA

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 3: Sve content sekcije (markup + stilovi, bez animacija)

**Files:**
- Modify: `index.html`
- Create: `src/styles/sections/video.css`, `src/styles/sections/problem.css`, `src/styles/sections/package.css`, `src/styles/sections/process.css`, `src/styles/sections/comparison.css`, `src/styles/sections/about.css`, `src/styles/sections/faq.css`, `src/styles/sections/final-cta.css`
- Modify: `src/main.js` (importi)

**Interfaces:**
- Consumes: tokeni, `.label`, `.mono`, `.container`, `.btn-cta`, `.glow-edges`.
- Produces: sekcije `#video`, `#problem`, `#package`, `#process`, `#compare`, `#about`, `#faq`, `#final-cta`; hookovi za kasnije taskove: `.ci-line[data-ci-step]` (Task 6), `#process-svg path.timeline-path` + `.timeline-marker` (Task 6), `.faq-item > .faq-q / .faq-a` (Task 7), `.marquee > .marquee-track` (Task 7), `[data-reveal]` na svim blokovima (Task 5).

- [ ] **Step 1: Markup svih 8 sekcija u `index.html`, redom posle hero-a**

```html
<section id="video" data-theme="dark">
  <div class="container">
    <span class="label" data-reveal>Proof</span>
    <h2 data-reveal>I built this production SaaS in 5 days. Watch how.</h2>
    <div class="video-frame" data-reveal>
      <div class="video-chrome mono">
        <span class="dot"></span><span class="dot"></span><span class="dot"></span>
        [PLACEHOLDER: Loom embed]
      </div>
      <div class="video-body"></div>
    </div>
    <a class="mono video-demo-link" href="#" data-reveal
      >or click around the live demo yourself [PLACEHOLDER: demo link]</a
    >
  </div>
</section>

<section id="problem" data-theme="light">
  <div class="container">
    <span class="label" data-reveal>The problem</span>
    <p class="problem-line" data-reveal>
      You have a validated idea — maybe even an AI-built prototype.
    </p>
    <p class="problem-line" data-reveal>
      But auth, payments and security are exactly where AI tools quietly fail.
    </p>
    <p class="problem-line" data-reveal>
      And agencies quote $40&ndash;60k — a quarter of your runway.
    </p>
  </div>
</section>

<section id="package" data-theme="light">
  <div class="container">
    <span class="label" data-reveal>The package</span>
    <h2 data-reveal>The MVP Package — $15,000, 21 days</h2>
    <div class="bento" data-reveal-stagger>
      <div class="card" data-reveal><h3>3 core features</h3><p>Scoped together on the intro call. Fixed, in writing.</p></div>
      <div class="card" data-reveal><h3>Real auth</h3><p>Production-grade sessions, roles and account security.</p></div>
      <div class="card" data-reveal><h3>Stripe payments</h3><p>Subscriptions or one-time — wired, tested, live.</p></div>
      <div class="card card-ci" data-reveal>
        <h3>Tests + CI</h3>
        <div class="ci-terminal mono">
          <p class="ci-line" data-ci-step="1">$ typecheck <span class="ci-check">&#10003;</span></p>
          <p class="ci-line" data-ci-step="2">$ lint <span class="ci-check">&#10003;</span></p>
          <p class="ci-line" data-ci-step="3">$ tests <span class="ci-check">&#10003;</span></p>
        </div>
      </div>
      <div class="card" data-reveal><h3>Deploy + monitoring</h3><p>Live on your infrastructure, with alerts from day one.</p></div>
      <div class="card" data-reveal><h3>30 days of support</h3><p>Bug fixes and guidance after launch, included.</p></div>
    </div>
    <div class="not-included" data-reveal>
      <h3 class="mono">What's NOT included</h3>
      <ul>
        <li>Native mobile apps</li>
        <li>Custom design systems / brand identity</li>
        <li>Ongoing feature development (see add-ons)</li>
        <li>Marketing site or SEO content</li>
      </ul>
    </div>
    <div class="addons mono" data-reveal>
      <p>Add-ons — delivered post-launch as Phase 2:</p>
      <p>S $1,000&ndash;1,500 / M $2,000&ndash;3,000 / L $3,500&ndash;5,000</p>
    </div>
  </div>
</section>

<section id="process" data-theme="light">
  <div class="container">
    <span class="label" data-reveal>Process</span>
    <h2 data-reveal>21 days, start to finish</h2>
    <div class="timeline mono" data-reveal>
      <svg id="process-svg" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">
        <path class="timeline-path" d="M0 40 H1200" />
      </svg>
      <ol class="timeline-steps">
        <li class="timeline-marker">Sign</li>
        <li class="timeline-marker">Kickoff day 1 — repo access</li>
        <li class="timeline-marker">Weekly Friday demo</li>
        <li class="timeline-marker">Launch day 21</li>
        <li class="timeline-marker">30-day support</li>
      </ol>
    </div>
  </div>
</section>

<section id="compare" data-theme="light">
  <div class="container">
    <span class="label" data-reveal>Compare</span>
    <h2 data-reveal>The honest math</h2>
    <div class="compare-scroll" data-reveal>
      <table class="compare-table">
        <thead>
          <tr><th class="me-col">Me</th><th>Typical agency</th><th>DIY AI tools</th></tr>
        </thead>
        <tbody>
          <tr><td class="me-col">$15k fixed</td><td>$40&ndash;60k</td><td>Cheap</td></tr>
          <tr><td class="me-col">21 days</td><td>3+ months</td><td>Days — until it breaks</td></tr>
          <tr><td class="me-col">Senior, directly</td><td>Junior team + PM layer</td><td>You, alone</td></tr>
          <tr><td class="me-col">Auth, payments, security included</td><td>Included, eventually</td><td>Quiet gaps in auth/security/scale</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</section>

<section id="about" data-theme="light">
  <div class="container about-grid">
    <div class="about-photo" data-reveal>[PLACEHOLDER: photo]</div>
    <div>
      <span class="label" data-reveal>About</span>
      <p data-reveal>Senior engineer, ex-Sportradar — real-time systems for millions of users.</p>
      <p data-reveal>Based in Belgrade. Registered business, contract and invoice for every project.</p>
      <p class="mono about-links" data-reveal>
        <a href="#">[PLACEHOLDER: LinkedIn]</a> &middot; <a href="#">[PLACEHOLDER: GitHub]</a>
      </p>
    </div>
  </div>
</section>

<section id="faq" data-theme="light">
  <div class="container">
    <span class="label" data-reveal>FAQ</span>
    <div class="faq-list" data-reveal>
      <div class="faq-item">
        <button class="faq-q" aria-expanded="false"><span>What if my scope is bigger than 3 features?</span><span class="mono faq-icon">[+]</span></button>
        <div class="faq-a"><p>We scope the leanest launchable version on the intro call. Everything else becomes a Phase 2 add-on — delivered post-launch, priced up front.</p></div>
      </div>
      <div class="faq-item">
        <button class="faq-q" aria-expanded="false"><span>What do you need from me?</span><span class="mono faq-icon">[+]</span></button>
        <div class="faq-a"><p>Your prototype (or a written idea), one 60-min kickoff call, and quick answers on Slack/email during the 21 days. That's it.</p></div>
      </div>
      <div class="faq-item">
        <button class="faq-q" aria-expanded="false"><span>What happens after launch?</span><span class="mono faq-icon">[+]</span></button>
        <div class="faq-a"><p>30 days of included support. After that: add-ons as Phase 2, or a monthly retainer if you want ongoing development.</p></div>
      </div>
      <div class="faq-item">
        <button class="faq-q" aria-expanded="false"><span>Why Belgrade — and why is that good for me?</span><span class="mono faq-icon">[+]</span></button>
        <div class="faq-a"><p>Same engineering you'd pay $200/hr for in the US — that's exactly why fixed-price works. You get senior output; the cost structure makes the price possible.</p></div>
      </div>
      <div class="faq-item">
        <button class="faq-q" aria-expanded="false"><span>How do payments work?</span><span class="mono faq-icon">[+]</span></button>
        <div class="faq-a"><p>50% to start, 50% on delivery. Contract + invoice, registered business.</p></div>
      </div>
    </div>
  </div>
</section>

<section id="final-cta" data-theme="dark" class="glow-edges">
  <div class="marquee" aria-hidden="true">
    <div class="marquee-track">
      <span>Ship in 21 days &middot;&nbsp;</span><span>Ship in 21 days &middot;&nbsp;</span>
      <span>Ship in 21 days &middot;&nbsp;</span><span>Ship in 21 days &middot;&nbsp;</span>
      <span>Ship in 21 days &middot;&nbsp;</span><span>Ship in 21 days &middot;&nbsp;</span>
    </div>
  </div>
  <div class="container cta-inner">
    <h2 data-reveal>Ready to turn your prototype into a product?</h2>
    <a class="btn-cta" href="#" data-reveal>Book a 30-min intro call</a>
    <div class="calendly-slot mono" data-reveal>[PLACEHOLDER: Calendly embed]</div>
    <p class="cta-fallback" data-reveal>
      Not ready for a call? Email me your prototype link — I'll send back a free
      3-point assessment.
    </p>
  </div>
</section>
```

- [ ] **Step 2: CSS fajlovi po sekciji**

`src/styles/sections/video.css`:

```css
#video h2 {
  font-size: var(--step-h2);
  max-width: 20ch;
  margin: 24px 0 48px;
}

.video-frame {
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 0 80px rgba(189, 255, 0, 0.12);
}

.video-chrome {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  color: var(--muted);
}

.video-chrome .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
}

.video-body {
  aspect-ratio: 16 / 9;
  background: #0b0b0b;
}

.video-demo-link {
  display: inline-block;
  margin-top: 24px;
  color: var(--accent);
}
```

`src/styles/sections/problem.css`:

```css
#problem .problem-line {
  font-size: var(--step-h2);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  max-width: 24ch;
  margin-top: 40px;
}

#problem .problem-line:nth-child(3) {
  color: var(--accent);
}
```

`src/styles/sections/package.css`:

```css
#package h2 {
  font-size: var(--step-h2);
  margin: 24px 0 56px;
}

.bento {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.card {
  border: 1px solid rgba(10, 10, 10, 0.12);
  border-radius: 12px;
  padding: 28px;
  background: #fff;
}

.card h3 {
  font-size: 20px;
  margin-bottom: 10px;
}

.card p {
  color: var(--muted);
  font-size: 16px;
}

.ci-terminal {
  background: #0a0a0a;
  color: #767676;
  border-radius: 8px;
  padding: 16px;
  margin-top: 12px;
  text-transform: none;
  letter-spacing: 0;
}

.ci-line {
  opacity: 0.25;
}

.ci-line.is-done {
  opacity: 1;
  color: var(--dark-accent);
}

.not-included {
  margin-top: 48px;
  border-left: 2px solid var(--accent);
  padding-left: 24px;
}

.not-included ul {
  list-style: none;
  margin-top: 12px;
  color: var(--muted);
}

.addons {
  margin-top: 32px;
  color: var(--muted);
}

@media (max-width: 1023px) {
  .bento {
    grid-template-columns: 1fr;
  }
}
```

`src/styles/sections/process.css`:

```css
#process h2 {
  font-size: var(--step-h2);
  margin: 24px 0 64px;
}

.timeline {
  position: relative;
}

#process-svg {
  width: 100%;
  height: 80px;
}

.timeline-path {
  stroke: var(--accent);
  stroke-width: 2;
  fill: none;
}

.timeline-steps {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  list-style: none;
  color: var(--muted);
}

.timeline-marker::before {
  content: '\25C7'; /* ◇ */
  display: block;
  color: var(--muted);
  margin-bottom: 8px;
}

.timeline-marker.is-lit {
  color: var(--text);
}

.timeline-marker.is-lit::before {
  content: '\25C6'; /* ◆ */
  color: var(--accent);
}

@media (max-width: 1023px) {
  .timeline-steps {
    grid-template-columns: 1fr;
  }
}
```

`src/styles/sections/comparison.css`:

```css
#compare h2 {
  font-size: var(--step-h2);
  margin: 24px 0 48px;
}

.compare-scroll {
  overflow-x: auto;
}

.compare-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
}

.compare-table th,
.compare-table td {
  text-align: left;
  padding: 18px 20px;
  border-bottom: 1px solid rgba(10, 10, 10, 0.12);
  font-size: 17px;
}

.compare-table th {
  font-family: var(--font-mono);
  font-size: var(--step-label);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}

.compare-table .me-col {
  border-left: 2px solid var(--accent);
  background: rgba(155, 212, 0, 0.07);
  font-weight: 700;
}

.compare-table th.me-col {
  color: var(--text);
}
```

`src/styles/sections/about.css`:

```css
.about-grid {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: var(--space-gutter);
  align-items: start;
}

.about-photo {
  aspect-ratio: 4 / 5;
  display: grid;
  place-items: center;
  color: var(--muted);
  font-family: var(--font-mono);
  font-size: var(--step-label);
  position: relative;
  background: rgba(10, 10, 10, 0.05);
}

.about-photo::before,
.about-photo::after {
  content: '';
  position: absolute;
  width: 22px;
  height: 22px;
  border: 2px solid var(--accent);
}

.about-photo::before {
  top: -6px;
  left: -6px;
  border-right: none;
  border-bottom: none;
}

.about-photo::after {
  bottom: -6px;
  right: -6px;
  border-left: none;
  border-top: none;
}

#about p {
  margin-top: 20px;
  max-width: 52ch;
}

.about-links a {
  color: var(--accent);
}

@media (max-width: 1023px) {
  .about-grid {
    grid-template-columns: 1fr;
  }
}
```

`src/styles/sections/faq.css`:

```css
.faq-list {
  margin-top: 40px;
  max-width: 860px;
}

.faq-item {
  border-bottom: 1px solid rgba(10, 10, 10, 0.12);
}

.faq-q {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  background: none;
  border: none;
  font: inherit;
  color: inherit;
  text-align: left;
  padding: 24px 0;
  cursor: pointer;
  font-weight: 700;
  font-size: 20px;
}

.faq-icon {
  color: var(--accent);
  flex-shrink: 0;
}

.faq-a {
  overflow: hidden;
  height: 0;
}

.faq-a p {
  padding-bottom: 24px;
  color: var(--muted);
  max-width: 60ch;
}
```

`src/styles/sections/final-cta.css`:

```css
#final-cta {
  text-align: center;
  padding-top: 0;
}

.marquee {
  overflow: hidden;
  white-space: nowrap;
  padding: 32px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: var(--space-section);
}

.marquee-track {
  display: inline-flex;
  font-size: var(--step-h2);
  font-style: italic;
  font-weight: 700;
  color: var(--accent);
  will-change: transform;
}

.cta-inner h2 {
  font-size: var(--step-h2);
  max-width: 18ch;
  margin: 0 auto 40px;
}

.calendly-slot {
  margin: 48px auto 0;
  max-width: 720px;
  min-height: 320px;
  display: grid;
  place-items: center;
  border: 1px dashed rgba(255, 255, 255, 0.25);
  border-radius: 12px;
  color: var(--muted);
}

.cta-fallback {
  margin-top: 40px;
  color: var(--muted);
  font-size: 16px;
}
```

- [ ] **Step 3: Importi u `main.js`**

```js
import './styles/sections/video.css';
import './styles/sections/problem.css';
import './styles/sections/package.css';
import './styles/sections/process.css';
import './styles/sections/comparison.css';
import './styles/sections/about.css';
import './styles/sections/faq.css';
import './styles/sections/final-cta.css';
```

- [ ] **Step 4: Verifikacija**

Run: `npm run dev` + full-page screenshot.
Expected: svih 9 sekcija u dark→light→dark ritmu, sav copy prisutan i tačan (uporedi sa spec §4), placeholderi vidljivi, bez horizontal overflow-a na 375px širine.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: all nine content sections with light/dark themes

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 4: Layout chrome — bottom strip, side-nav, logo

**Files:**
- Modify: `index.html` (pre `<main>` i posle)
- Create: `src/styles/chrome.css`, `src/modules/nav.js`
- Modify: `src/main.js`

**Interfaces:**
- Consumes: tokeni, `.mono`.
- Produces: `initNav()` iz `src/modules/nav.js` — scrollspy koji dodaje `.is-active` na `.side-nav a`; fixed `.bottom-strip` i `.side-nav` elementi.

- [ ] **Step 1: Markup (pre zatvaranja `<body>`, van `<main>`)**

```html
<nav class="side-nav mono" aria-label="Section navigation">
  <a href="#problem"><span class="diamond"></span>Problem</a>
  <a href="#package"><span class="diamond"></span>Package</a>
  <a href="#process"><span class="diamond"></span>Process</a>
  <a href="#compare"><span class="diamond"></span>Compare</a>
  <a href="#about"><span class="diamond"></span>About</a>
  <a href="#faq"><span class="diamond"></span>FAQ</a>
</nav>

<footer class="bottom-strip mono">
  <span>[PLACEHOLDER: NAME/BRAND]</span>
  <span>MVP in 21 days</span>
  <span>Based in Belgrade (CET)</span>
</footer>
```

- [ ] **Step 2: `src/styles/chrome.css`**

```css
.bottom-strip {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 14px var(--space-gutter);
  color: rgba(255, 255, 255, 0.55);
  mix-blend-mode: difference;
  z-index: 40;
  pointer-events: none;
}

.side-nav {
  position: fixed;
  left: var(--space-gutter);
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 14px;
  z-index: 40;
  mix-blend-mode: difference;
}

.side-nav a {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: rgba(255, 255, 255, 0.45);
  transition: color 0.2s ease;
}

.side-nav .diamond {
  width: 8px;
  height: 8px;
  border: 1px solid currentColor;
  transform: rotate(45deg);
}

.side-nav a.is-active {
  color: #fff;
}

.side-nav a.is-active .diamond {
  background: var(--dark-accent);
  border-color: var(--dark-accent);
}

@media (max-width: 1023px) {
  .side-nav {
    display: none;
  }

  .bottom-strip {
    font-size: 11px;
  }
}
```

- [ ] **Step 3: `src/modules/nav.js`**

```js
export function initNav() {
  const links = [...document.querySelectorAll('.side-nav a')];
  if (!links.length) return;

  const byId = new Map(
    links.map((a) => [a.getAttribute('href').slice(1), a]),
  );

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const link = byId.get(entry.target.id);
        if (!link) continue;
        if (entry.isIntersecting) {
          links.forEach((a) => a.classList.remove('is-active'));
          link.classList.add('is-active');
        }
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );

  byId.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });
}
```

- [ ] **Step 4: U `main.js`**

```js
import './styles/chrome.css';
import { initNav } from './modules/nav.js';

initNav();
```

- [ ] **Step 5: Verifikacija**

Run: dev server, skroluj kroz stranicu.
Expected: bottom strip fiksiran sa 3 mono stavke (difference blend — čitljiv na obe pozadine); side-nav diamanti se pale lime kako sekcije prolaze; na <1024px side-nav nestaje.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: fixed bottom strip and side-nav with scrollspy

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 5: Motion core — Lenis, GSAP reveals, custom cursor

**Files:**
- Create: `src/modules/motion.js`, `src/modules/reveal.js`, `src/modules/cursor.js`
- Create: `src/styles/cursor.css`
- Modify: `src/main.js`

**Interfaces:**
- Consumes: `[data-reveal]` i `[data-reveal-stagger]` atributi iz Taskova 2–3.
- Produces: `prefersReducedMotion` (boolean export), `isDesktop` (boolean export), `initMotion()` (Lenis+GSAP sync, vraća `lenis` instancu), `initReveals()`, `initCursor()`. Taskovi 6–7 koriste `prefersReducedMotion` i GSAP/ScrollTrigger registrovan ovde.

- [ ] **Step 1: `src/modules/motion.js`**

```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)',
).matches;

export const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

gsap.registerPlugin(ScrollTrigger);

export function initMotion() {
  if (prefersReducedMotion) return null;

  const lenis = new Lenis({ lerp: 0.1 });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  return lenis;
}
```

- [ ] **Step 2: `src/modules/reveal.js`**

```js
import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initReveals() {
  if (prefersReducedMotion) return;

  document.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 48,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });
}
```

- [ ] **Step 3: `src/modules/cursor.js` + `src/styles/cursor.css`**

`cursor.js`:

```js
import gsap from 'gsap';
import { prefersReducedMotion, isDesktop } from './motion.js';

export function initCursor() {
  if (prefersReducedMotion || !isDesktop) return;

  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor-dot"></span>';
  document.body.appendChild(cursor);

  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });

  window.addEventListener('pointermove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  });
}
```

`cursor.css`:

```css
.cursor {
  position: fixed;
  top: -22px;
  left: -22px;
  width: 44px;
  height: 44px;
  pointer-events: none;
  z-index: 100;
  mix-blend-mode: difference;
}

.cursor::before,
.cursor::after {
  content: '';
  position: absolute;
  width: 12px;
  height: 12px;
  border: 1px solid #fff;
}

.cursor::before {
  top: 0;
  left: 0;
  border-right: none;
  border-bottom: none;
}

.cursor::after {
  bottom: 0;
  right: 0;
  border-left: none;
  border-top: none;
}

.cursor-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #bdff00;
  transform: translate(-50%, -50%);
}
```

- [ ] **Step 4: `main.js` orkestracija**

```js
import './styles/cursor.css';
import { initMotion } from './modules/motion.js';
import { initReveals } from './modules/reveal.js';
import { initCursor } from './modules/cursor.js';

initMotion();
initReveals();
initCursor();
```

- [ ] **Step 5: Verifikacija**

Run: dev server.
Expected: scroll je "buttery" (Lenis); svaki `[data-reveal]` ulazi sa y+fade; lime tačka u bracket okviru prati miš sa lagom i invertuje boju preko svetlih sekcija. Test `prefers-reduced-motion` u DevTools (Rendering tab → emulate): sve statično, sadržaj vidljiv.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: Lenis smooth scroll, GSAP reveals, custom bracket cursor

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 6: Scroll-driven efekti — timeline draw, CI kartica, frame tilt

**Files:**
- Create: `src/modules/timeline.js`, `src/modules/ci-card.js`, `src/modules/tilt.js`
- Modify: `src/main.js`

**Interfaces:**
- Consumes: `#process-svg .timeline-path`, `.timeline-marker`, `.ci-line[data-ci-step]`, `.video-frame` iz Taska 3; `prefersReducedMotion`, `isDesktop` iz Taska 5.
- Produces: `initTimeline()`, `initCiCard()`, `initTilt()`.

- [ ] **Step 1: `src/modules/timeline.js`**

```js
import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initTimeline() {
  const path = document.querySelector('.timeline-path');
  const markers = document.querySelectorAll('.timeline-marker');
  if (!path) return;

  if (prefersReducedMotion) {
    markers.forEach((m) => m.classList.add('is-lit'));
    return;
  }

  const length = path.getTotalLength();
  gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

  const tl = gsap.timeline({
    scrollTrigger: { trigger: '#process', start: 'top 60%' },
  });

  tl.to(path, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' });

  markers.forEach((marker, i) => {
    tl.add(() => marker.classList.add('is-lit'), 0.2 + i * 0.32);
  });
}
```

- [ ] **Step 2: `src/modules/ci-card.js`**

```js
import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initCiCard() {
  const lines = document.querySelectorAll('.ci-line');
  if (!lines.length) return;

  if (prefersReducedMotion) {
    lines.forEach((l) => l.classList.add('is-done'));
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: { trigger: '.card-ci', start: 'top 80%' },
  });

  lines.forEach((line, i) => {
    tl.add(() => line.classList.add('is-done'), 0.4 + i * 0.5);
  });
}
```

- [ ] **Step 3: `src/modules/tilt.js` — mouse-tilt za browser-frame-ove (spec §5)**

```js
import gsap from 'gsap';
import { prefersReducedMotion, isDesktop } from './motion.js';

export function initTilt() {
  if (prefersReducedMotion || !isDesktop) return;

  document.querySelectorAll('.video-frame').forEach((frame) => {
    const rx = gsap.quickTo(frame, 'rotationX', { duration: 0.6, ease: 'power3' });
    const ry = gsap.quickTo(frame, 'rotationY', { duration: 0.6, ease: 'power3' });
    gsap.set(frame, { transformPerspective: 900 });

    frame.addEventListener('pointermove', (e) => {
      const rect = frame.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      ry(px * 6);
      rx(py * -6);
    });

    frame.addEventListener('pointerleave', () => {
      rx(0);
      ry(0);
    });
  });
}
```

- [ ] **Step 4: U `main.js`**

```js
import { initTimeline } from './modules/timeline.js';
import { initCiCard } from './modules/ci-card.js';
import { initTilt } from './modules/tilt.js';

initTimeline();
initCiCard();
initTilt();
```

- [ ] **Step 5: Verifikacija**

Run: dev server, skroluj do VIDEO, PACKAGE i PROCESS.
Expected za VIDEO: frame se blago naginje ka mišu (max ~6°), vraća se na pointerleave.
Expected: CI linije se pale redom (typecheck → lint → tests) u lime; timeline linija se crta sleva nadesno, markeri prelaze ◇→◆ redom. Sa emulated reduced-motion: sve odmah "završeno".

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: scroll-driven timeline draw, CI sequence and frame tilt

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 7: Marquee + FAQ accordion

**Files:**
- Create: `src/modules/marquee.js`, `src/modules/faq.js`
- Modify: `src/main.js`

**Interfaces:**
- Consumes: `.marquee-track` i `.faq-item/.faq-q/.faq-a/.faq-icon` iz Taska 3; `prefersReducedMotion` iz Taska 5.
- Produces: `initMarquee()`, `initFaq()`.

- [ ] **Step 1: `src/modules/marquee.js`**

```js
import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track || prefersReducedMotion) return;

  // track sadrži 6 identičnih spanova; pomeramo za polovinu širine u loopu
  gsap.to(track, {
    xPercent: -50,
    duration: 18,
    ease: 'none',
    repeat: -1,
  });
}
```

- [ ] **Step 2: `src/modules/faq.js`**

```js
import gsap from 'gsap';
import { prefersReducedMotion } from './motion.js';

export function initFaq() {
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    const icon = item.querySelector('.faq-icon');

    q.addEventListener('click', () => {
      const open = q.getAttribute('aria-expanded') === 'true';
      q.setAttribute('aria-expanded', String(!open));
      icon.textContent = open ? '[+]' : '[−]';

      if (prefersReducedMotion) {
        a.style.height = open ? '0' : 'auto';
        return;
      }

      gsap.to(a, {
        height: open ? 0 : 'auto',
        duration: 0.45,
        ease: 'power2.inOut',
      });
    });
  });
}
```

- [ ] **Step 3: U `main.js`**

```js
import { initMarquee } from './modules/marquee.js';
import { initFaq } from './modules/faq.js';

initMarquee();
initFaq();
```

- [ ] **Step 4: Verifikacija**

Run: dev server.
Expected: marquee teče kontinuirano bez "skoka" na loop granici; FAQ se otvara/zatvara smooth, ikona se menja [+]/[−], `aria-expanded` tačan. Keyboard: Tab + Enter rade.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: neon marquee loop and animated FAQ accordion

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 8: 3D hero terminal (Three.js, lazy)

**Files:**
- Create: `src/modules/hero3d.js`
- Modify: `src/main.js`
- Create: `src/styles/sections/hero3d.css` (fallback slika za mobile)

**Interfaces:**
- Consumes: `#hero-3d` container iz Taska 2; `prefersReducedMotion`, `isDesktop` iz Taska 5.
- Produces: default export `initHero3d(container)` — montira canvas, vraća cleanup funkciju. Učitava se isključivo `import('./modules/hero3d.js')` posle `load` eventa.

- [ ] **Step 1: `src/modules/hero3d.js`**

```js
import {
  Scene,
  PerspectiveCamera,
  WebGLRenderer,
  Group,
  Mesh,
  BoxGeometry,
  PlaneGeometry,
  MeshPhysicalMaterial,
  MeshBasicMaterial,
  PointLight,
  AmbientLight,
  CanvasTexture,
} from 'three';

const LIME = 0xbdff00;

function makeCodeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, 512, 384);
  ctx.font = '16px monospace';
  const lines = [
    '$ npm run deploy',
    '✓ typecheck',
    '✓ lint',
    '✓ tests (142 passed)',
    '✓ build 1.2s',
    '→ live at prod.your-mvp.com',
  ];
  lines.forEach((line, i) => {
    ctx.fillStyle = line.startsWith('$') ? '#ffffff' : '#bdff00';
    ctx.fillText(line, 24, 48 + i * 32);
  });
  return new CanvasTexture(canvas);
}

export default function initHero3d(container) {
  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.z = 6;

  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const group = new Group();

  // staklasti "terminal" panel
  const glass = new Mesh(
    new BoxGeometry(3.4, 2.5, 0.12),
    new MeshPhysicalMaterial({
      color: 0x111111,
      transmission: 0.6,
      roughness: 0.25,
      metalness: 0.1,
      emissive: LIME,
      emissiveIntensity: 0.06,
    }),
  );
  group.add(glass);

  // ekran sa "kodom"
  const screen = new Mesh(
    new PlaneGeometry(3.1, 2.2),
    new MeshBasicMaterial({ map: makeCodeTexture() }),
  );
  screen.position.z = 0.08;
  group.add(screen);

  scene.add(group);
  scene.add(new AmbientLight(0xffffff, 0.5));

  const keyLight = new PointLight(LIME, 60);
  keyLight.position.set(-4, 2, 4);
  scene.add(keyLight);

  let mouseX = 0;
  let mouseY = 0;
  const onMove = (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onMove);

  const resize = () => {
    const size = container.clientWidth;
    renderer.setSize(size, size);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  let rafId;
  const tick = (t) => {
    group.rotation.y = Math.sin(t / 4000) * 0.35 + mouseX * 0.18;
    group.rotation.x = Math.cos(t / 5000) * 0.15 + mouseY * 0.12;
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('resize', resize);
    renderer.dispose();
    container.innerHTML = '';
  };
}
```

- [ ] **Step 2: `src/styles/sections/hero3d.css` — statični fallback**

```css
/* mobile/reduced-motion fallback: stilizovani CSS "terminal" umesto WebGL-a */
#hero-3d.is-static {
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  background: #0a0a0a;
  box-shadow: 0 0 80px rgba(189, 255, 0, 0.18);
  padding: 24px;
  font-family: var(--font-mono);
  font-size: 14px;
  color: var(--dark-accent);
  aspect-ratio: 4 / 3;
}

#hero-3d.is-static::before {
  content: '$ npm run deploy\A \2713 typecheck\A \2713 lint\A \2713 tests (142 passed)\A \2192 live at prod.your-mvp.com';
  white-space: pre;
}
```

- [ ] **Step 3: Lazy-load u `main.js`**

```js
import './styles/sections/hero3d.css';
import { prefersReducedMotion, isDesktop } from './modules/motion.js';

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
```

- [ ] **Step 4: Verifikacija**

Run: dev server na desktop viewportu.
Expected: posle load-a, staklasti terminal sa lime glow-om se lagano rotira i naginje ka mišu. Na 375px viewportu: statični CSS terminal, bez WebGL-a. Network tab: Three.js chunk se učitava tek POSLE load eventa.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: lazy-loaded Three.js hero terminal with static fallback

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 9: Vizuelna verifikacija prema referenci + fina podešavanja

**Files:**
- Modify: po potrebi CSS fajlovi iz prethodnih taskova (bez novih fajlova)

**Interfaces:**
- Consumes: kompletna stranica iz Taskova 1–8.
- Produces: verifikovan vizuelni kvalitet; ovo je QA gate pre deploy-a.

- [ ] **Step 1: Side-by-side poređenje sa flammini.design**

Otvori obe stranice u Chrome DevTools MCP, napravi screenshotove hero + CTA sekcija na 1440px. Proveri: gustina graina, intenzitet glow-a, kontrast mono labela, "težina" tipografije. Korekcije direktno u CSS-u.

- [ ] **Step 2: Responsive sweep**

Screenshotovi na 375 / 768 / 1024 / 1440 / 1920 px. Expected: bez horizontal overflow-a, bento 1 kolona na mobile, timeline vertikalna, side-nav skriven <1024px.

- [ ] **Step 3: Lighthouse audit**

Run: Chrome DevTools MCP `lighthouse_audit` na dev build-u (`npm run build && npm run preview`).
Expected: Performance ≥ 90, Accessibility ≥ 95, LCP < 1.5s. Ako LCP kasni: proveri da fontovi imaju `font-display: swap` (fontsource default) i da Three.js NIJE u početnom bundle-u (`npm run build` → chunk lista).

- [ ] **Step 4: Commit korekcija**

```bash
git add -A && git commit -m "polish: visual parity pass and responsive/perf fixes

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 10: Production build + Cloudflare Pages deploy

**Files:**
- Create: `public/_headers`
- Modify: `README.md` (create)

**Interfaces:**
- Consumes: kompletan verifikovan projekat.
- Produces: live URL na `*.pages.dev`.

- [ ] **Step 1: `public/_headers` (cache za assets)**

```
/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

- [ ] **Step 2: `README.md`**

```markdown
# MVP Landing

Single-page conversion site. Vite + vanilla JS + GSAP + Lenis + Three.js.

## Dev
npm install && npm run dev

## Deploy
npm run build && npx wrangler pages deploy dist --project-name=mvp-landing
```

- [ ] **Step 3: Build + deploy**

```bash
npm run build
npx wrangler pages deploy dist --project-name=mvp-landing
```

Expected: URL oblika `https://mvp-landing.pages.dev`. NAPOMENA: deploy izvršiti tek uz eksplicitnu potvrdu korisnika (outward-facing akcija).

- [ ] **Step 4: Smoke test na live URL-u**

Otvori live URL, proveri: hero 3D radi, sve animacije, FAQ, marquee, Lighthouse na produkciji.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: production headers, README and deploy setup

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```
