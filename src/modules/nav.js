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

  // side-nav prati temu sekcije u visini svog centra (difference blend
  // pravi ljubičasti akcenat na svetloj pozadini, pa boje menjamo klasom)
  const nav = document.querySelector('.side-nav');
  const themeObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          nav.classList.toggle(
            'on-light',
            entry.target.dataset.theme === 'light',
          );
        }
      }
    },
    { rootMargin: '-49% 0px -49% 0px' },
  );
  document
    .querySelectorAll('section[data-theme]')
    .forEach((s) => themeObserver.observe(s));
}
