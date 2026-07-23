# MVP Landing

Single-page conversion site. Vite + vanilla JS + GSAP + Lenis + Spline
(`@splinetool/runtime`). Font: Switzer (self-hosted) + JetBrains Mono.

## Dev

```
npm install
npm run dev
```

## Quality

```
npm run lint          # ESLint
npm run format        # Prettier (write)
npm run format:check  # Prettier (check only)
```

## Deploy

```
npm run build
npx wrangler pages deploy dist --project-name=mvp-landing
```
