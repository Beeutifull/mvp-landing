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
          links.forEach((a) => {
            a.classList.remove('is-active');
            a.removeAttribute('aria-current');
          });
          link.classList.add('is-active');
          link.setAttribute('aria-current', 'true');
        } else if (link.classList.contains('is-active')) {
          link.classList.remove('is-active');
          link.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );

  byId.forEach((_, id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  // side-nav se ne prikazuje u hero-u — ulazi tek posle skrola
  const nav = document.querySelector('.side-nav');
  const hero = document.getElementById('hero');
  if (nav && hero) {
    const toggle = () => {
      nav.classList.toggle(
        'is-visible',
        window.scrollY > hero.offsetHeight * 0.5,
      );
    };
    toggle();
    window.addEventListener('scroll', toggle, { passive: true });
  }
}
